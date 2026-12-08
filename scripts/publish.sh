#!/usr/bin/env bash
# Builds the site and publishes it to GitHub Pages, which serves the gh-pages branch
# at https://acard0s0.github.io/temovida/.
#
#   bash scripts/publish.sh
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build -- --base-href "${BASE_HREF:-/temovida/}"
out=dist/temovida/browser
cp "$out/index.html" "$out/404.html" # GitHub Pages answers unknown addresses with this page
# A copy of the app at every page of the sitemap, so those addresses answer 200 rather than 404.
for path in $(sed -n 's#.*<loc>https\?://[^/]*/\(..*\)</loc>.*#\1#p' public/sitemap.xml); do
  mkdir -p "$out/$path"
  cp "$out/index.html" "$out/$path/index.html"
done
touch "$out/.nojekyll"

tree=$(mktemp -d)
trap 'git worktree remove --force "$tree"' EXIT
git fetch --quiet origin gh-pages
git worktree add --quiet --detach "$tree" origin/gh-pages
rsync -a --delete --exclude .git "$out"/ "$tree"/
git -C "$tree" add -A
if git -C "$tree" diff --cached --quiet; then
  echo "Nothing new to publish."
  exit 0
fi
git -C "$tree" commit --quiet -m "Publish site from main $(git rev-parse --short HEAD)"
git -C "$tree" push --quiet origin HEAD:gh-pages
echo "Published $(git rev-parse --short HEAD)."
