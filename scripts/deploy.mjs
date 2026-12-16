// Builds the site and publishes it to Firebase Hosting (Google Cloud project temovida-site),
// which serves https://www.temovida.pt.
//
//   GCLOUD_TOKEN=$(gcloud auth print-access-token) node scripts/deploy.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, renameSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const PROJECT = 'temovida-site';
const API = 'https://firebasehosting.googleapis.com/v1beta1';
const token = process.env.GCLOUD_TOKEN;
if (!token) throw new Error('Set GCLOUD_TOKEN to the output of `gcloud auth print-access-token`.');

process.chdir(join(import.meta.dirname, '..'));
const run = (command, ...args) => execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
run('npm', 'run', 'build');
const out = 'dist/temovida/browser';
run('bash', 'scripts/check-build.sh', out);
// The build writes every page as HTML; unknown addresses get the empty app, with status 404.
if (existsSync(`${out}/index.csr.html`)) renameSync(`${out}/index.csr.html`, `${out}/404.html`);

async function call(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, 'x-goog-user-project': PROJECT, 'Content-Type': 'application/json', ...options.headers },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${options.method ?? 'GET'} ${url}: ${response.status} ${text}`);
  return text ? JSON.parse(text) : {};
}
const post = (path, body = {}) => call(`${API}/${path}`, { method: 'POST', body: JSON.stringify(body) });

const files = {};
const contents = new Map();
for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  const content = gzipSync(readFileSync(path), { level: 9 });
  const hash = createHash('sha256').update(content).digest('hex');
  files[`/${relative(out, path)}`] = hash;
  contents.set(hash, content);
}

const cache = (regex, value) => ({ regex, headers: { 'Cache-Control': value } });
const { name: version } = await post(`sites/${PROJECT}/versions`, {
  config: {
    trailingSlashBehavior: 'REMOVE', // the canonical addresses have no slash at the end
    headers: [
      // Without `includeSubDomains`, which would close webmail.temovida.pt and cpanel.temovida.pt to browsers.
      { glob: '**', headers: { 'Strict-Transport-Security': 'max-age=31556926', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' } },
      // The expressions must match the whole path. Pages and texts are checked for changes on every visit; files with a hash in the name never change.
      cache('/([^.]*|.*\\.(html|json|xml|txt))', 'no-cache'),
      cache('/([^/]+-[A-Z0-9]{8}\\.(js|css)|media/.*)', 'public, max-age=31536000, immutable'),
      cache('/assets/.*', 'public, max-age=86400'),
    ],
  },
});
const { uploadRequiredHashes = [], uploadUrl } = await post(`${version}:populateFiles`, { files });
for (const hash of uploadRequiredHashes) {
  await call(`${uploadUrl}/${hash}`, { method: 'POST', body: contents.get(hash), headers: { 'Content-Type': 'application/octet-stream' } });
}
await call(`${API}/${version}?update_mask=status`, { method: 'PATCH', body: JSON.stringify({ status: 'FINALIZED' }) });
const commit = run('git', 'describe', '--always', '--dirty');
await post(`sites/${PROJECT}/releases?versionName=${version}`, { message: `Site from ${commit}` });
console.log(`Published ${commit}: ${Object.keys(files).length} files, ${uploadRequiredHashes.length} new.`);
