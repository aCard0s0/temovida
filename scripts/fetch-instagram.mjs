#!/usr/bin/env node
// Saves the latest Instagram posts of the clinic's account into the site:
// the list in db/instagram.json and one picture per post in public/assets/images/instagram/.
// The site only ever serves those local copies, so visitors never contact Instagram.
//
//   INSTAGRAM_TOKEN=<long-lived token> node scripts/fetch-instagram.mjs
//
// Run on a schedule by .github/workflows/instagram.yml. Needs Node 20+ and no packages.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const POSTS = 10;
const API = 'https://graph.instagram.com';
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,alt_text';
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const imagesDir = join(root, 'public/assets/images/instagram');
const token = process.env.INSTAGRAM_TOKEN;

if (!token) {
  console.error('INSTAGRAM_TOKEN is not set.');
  process.exit(1);
}

async function api(path, params = {}) {
  const url = new URL(`${API}/${path}`);
  url.search = new URLSearchParams({ ...params, access_token: token }).toString();
  const response = await fetch(url);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    // The URL holds the token, so only the API's own message is reported.
    throw new Error(`Instagram API ${response.status} on /${path}: ${body.error?.message ?? 'no details'}`);
  }
  return body;
}

/** Drops the block of hashtags at the end of a caption and tidies the whitespace. */
function cleanCaption(caption = '') {
  return caption
    .replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// A few more than needed: posts without a usable picture are skipped.
const list = await api('me/media', { fields: FIELDS, limit: String(POSTS + 5) });
const posts = [];
await mkdir(imagesDir, { recursive: true });

for (let media of list.data ?? []) {
  if (posts.length === POSTS) {
    break;
  }
  if (!media.permalink) {
    // The list did not expand the fields: read the post on its own.
    media = await api(media.id, { fields: FIELDS });
  }
  const isVideo = media.media_type === 'VIDEO';
  // For a video the cover; for an album the first picture.
  const pictureUrl = isVideo ? media.thumbnail_url : media.media_url;
  if (!pictureUrl || !media.permalink) {
    console.warn(`Skipped ${media.id}: no picture available.`);
    continue;
  }
  const picture = await fetch(pictureUrl);
  const extension = EXTENSIONS[picture.headers.get('content-type')?.split(';')[0] ?? ''];
  if (!picture.ok || !extension) {
    console.warn(`Skipped ${media.id}: picture could not be downloaded (${picture.status}).`);
    continue;
  }
  const file = `${media.id}.${extension}`;
  await writeFile(join(imagesDir, file), Buffer.from(await picture.arrayBuffer()));
  posts.push({
    id: media.id,
    type: isVideo ? 'video' : 'image',
    image: `assets/images/instagram/${file}`,
    caption: cleanCaption(media.caption),
    alt: media.alt_text || null,
    link: media.permalink,
  });
}

if (!posts.length) {
  // Keep what the site already has rather than empty the section.
  console.error('No posts could be read; nothing was changed.');
  process.exit(1);
}

const keep = new Set(posts.map((post) => post.image.split('/').pop()));
for (const file of await readdir(imagesDir)) {
  if (!keep.has(file)) {
    await rm(join(imagesDir, file));
  }
}
await writeFile(join(root, 'db/instagram.json'), JSON.stringify(posts, null, 2) + '\n');
console.log(`Saved ${posts.length} posts.`);
