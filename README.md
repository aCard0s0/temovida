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

- Texts and data are JSON files in `db/` (Portuguese) and `db/en/` (English). A text changed in one
  language must be changed in the other; `npm test` fails when the two get out of step.
- Images are in `public/assets/images/`.

## Publishing

The site is served by GitHub Pages from the `gh-pages` branch, at <https://acard0s0.github.io/temovida/>.
To publish what is checked out:

```bash
bash scripts/publish.sh
```

## Instagram posts

The "O dia a dia no Instagram" row shows the posts listed in `db/instagram.json`, with their pictures
in `public/assets/images/instagram/`. Both are rewritten by `scripts/fetch-instagram.mjs`, which the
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
