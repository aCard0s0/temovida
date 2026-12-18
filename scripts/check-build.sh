#!/usr/bin/env bash
# Checks that the build wrote every page of the sitemap with its texts in the HTML, for search
# engines, and that no page is missing from the sitemap; an empty page does not fail the build.
#
#   bash scripts/check-build.sh [folder]
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:-dist/temovida/browser}

paths=$(sed -n 's|.*<loc>https://[^/]*/\(.*\)</loc>.*|/\1|p' public/sitemap.xml)
fail=0
for path in $paths; do
  file="$out${path%/}/index.html"
  [ "$(grep -o '<h1' "$file" 2>/dev/null | wc -l)" -eq 1 ] || { echo "$path: missing, or without one <h1>." >&2; fail=1; }
  grep -q "<link rel=\"canonical\" href=\"https://www.temovida.pt$path\"" "$file" 2>/dev/null || { echo "$path: wrong canonical address." >&2; fail=1; }
done
# `/home` only redirects to `/`.
built=$(find "$out" -name index.html -not -path "$out/home/*" | wc -l)
[ "$built" -eq "$(wc -w <<<"$paths")" ] || { echo "$((built)) pages built, $(($(wc -w <<<"$paths"))) in the sitemap." >&2; fail=1; }
exit $fail
