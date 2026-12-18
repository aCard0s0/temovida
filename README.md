# Temovida

Website of the Temovida physiotherapy and wellness clinic: clinical areas, the space, team, reviews and
contacts, in Portuguese (`/`) and English (`/en`). Angular 20, Bootstrap 5; all content is in `db/`.

## Commands

```bash
npm start
```

```bash
npm run build
```

```bash
npm test
```

## Content

- Texts and data are JSON files in `db/pt/` (Portuguese) and `db/en/` (English); files directly in `db/` are shared. A text changed in one
  language must be changed in the other; `npm test` fails when the two get out of step.
- A clinical area has its own page (`/areas/...`, `/en/areas/...`) when its entry in `clinical-areas.json` has a `page`: the address in
  each language (the same in both files), the title and the meta description. Add the addresses to `public/sitemap.xml` too.
- Images and videos are in `public/assets/media/`. Everything in `public/` is published as it is, so save
  web-sized copies there (photos about 1350 px on the long side, H.264 videos of a few MB), not the originals.

## Publishing

The site is served by Firebase Hosting, in the Google Cloud project `temovida-site`, at <https://www.temovida.pt>
(also <https://temovida-site.web.app>). The domain and the mail are at dominios.pt (cPanel); only the web records point to Firebase.
The build writes every page as a complete HTML file (prerendering), so search engines get the texts without
running JavaScript; a new page needs its address in `public/sitemap.xml` too. `scripts/check-build.sh`
checks that every page of the sitemap was built with its texts, and both publish scripts run it. To publish what is checked out,
signed in to `gcloud` with an account that can edit the project:

```bash
GCLOUD_TOKEN=$(gcloud auth print-access-token) node scripts/deploy.mjs
```

The older copy at <https://acard0s0.github.io/temovida/> (GitHub Pages, `gh-pages` branch) is published with `bash scripts/publish.sh`.

## Google

What the owner must do in Search Console and Google Business Profile is in [docs/google.md](docs/google.md), in
Portuguese. Verification is by DNS, so it needs no code here.

## Instagram posts

The "O dia a dia no Instagram" row shows the posts listed in `db/instagram.json`, with their pictures
in `public/assets/media/instagram/`. Both are rewritten by `scripts/fetch-instagram.mjs`, which the
`Instagram posts` GitHub workflow runs four times a day; when there is something new it commits it
and publishes the site.

Setup, once:

1. The Instagram account must be a professional (business or creator) account.
2. Create an app at [developers.facebook.com](https://developers.facebook.com/apps) with the Instagram product,
   add the account under "API setup with Instagram login" and press "Generate token" (it needs the
   `instagram_business_basic` permission).
3. Save that token as the `INSTAGRAM_TOKEN` secret of the GitHub repository.
4. The token lasts 60 days. To have the workflow renew it every week, also add a `SECRETS_PAT` secret:
   a fine-grained personal access token with "Secrets: read and write" on this repository.

To run it by hand:

```bash
INSTAGRAM_TOKEN=... node scripts/fetch-instagram.mjs
```
