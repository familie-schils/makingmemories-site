#!/bin/sh
# Bouwopdracht voor Cloudflare Pages: kopieert de publieke bestanden naar dist/.
# Instelling in Cloudflare: build command "sh _cloudflare/bouw.sh", uitvoermap "dist".
# Nieuwe kanaalmappen gaan vanzelf mee. Niet mee: *.md, CNAME, verborgen bestanden en mappen
# of bestanden die met _ beginnen (behalve _headers en _redirects in de hoofdmap).
# GitHub Pages gebruikt dit script niet en slaat de map _cloudflare over.
set -eu
cd "$(dirname "$0")/.."
rm -rf dist
mkdir dist

find . -type d \( -name '.?*' -o -name '_*' -o -name node_modules -o -path ./dist -o -path ./functions \) -prune -o \
  -type f ! -name '.*' ! -name '_*' ! -iname '*.md' ! -name CNAME -print |
while IFS= read -r f; do
  # Een blok --- bovenaan is voor GitHub Pages (Jekyll). Cloudflare zou het als tekst tonen.
  case "$f" in *.html|*.txt|*.xml|*.css|*.js)
    if [ "$(head -n 1 "$f" | tr -d '\r')" = "---" ]; then
      echo "FOUT: $f begint met ---; dat werkt niet op Cloudflare Pages." >&2
      exit 1
    fi ;;
  esac
  mkdir -p "dist/$(dirname "$f")"
  cp "$f" "dist/$f"
done

for f in _headers _redirects; do
  if [ -f "$f" ]; then cp "$f" dist/; fi
done

for f in index.html 404.html _headers; do
  [ -f "dist/$f" ] || { echo "FOUT: $f ontbreekt in dist/." >&2; exit 1; }
done
echo "Klaar: $(find dist -type f | wc -l | tr -d ' ') bestanden in dist/."
