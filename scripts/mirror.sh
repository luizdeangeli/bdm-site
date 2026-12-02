#!/usr/bin/env bash
set -euo pipefail

BASE_URL="https://bdmperformance.com.br"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
TMP="$ROOT/.mirror-tmp"

mkdir -p "$TMP" "$ROOT/assets/css" "$ROOT/assets/js" "$ROOT/assets/images" "$ROOT/Lib/css" "$ROOT/Lib/Js"

echo "==> Baixando sitemap..."
curl -sL "$BASE_URL/sitemap.xml" -o "$TMP/sitemap.xml"
URLS=$(grep -oP '(?<=<loc>)[^<]+' "$TMP/sitemap.xml" | sort -u)

echo "==> Baixando ${URL_COUNT:-} paginas..."
URL_COUNT=0
while IFS= read -r url; do
  [ -z "$url" ] && continue
  URL_COUNT=$((URL_COUNT + 1))
  path="${url#$BASE_URL}"
  path="${path#/}"
  if [ -z "$path" ]; then
    dest="$ROOT/index.html"
  else
    dest="$ROOT/$path/index.html"
  fi
  mkdir -p "$(dirname "$dest")"
  echo "  [$URL_COUNT] $url"
  curl -sL "$url" -o "$dest" || echo "    AVISO: falha em $url"
done <<< "$URLS"

# Paginas extras fora do sitemap
EXTRA_URLS=(
  "$BASE_URL/politica-de-privacidade"
  "$BASE_URL/onde-estamos/contato"
  "$BASE_URL/contato-sucesso"
)
for url in "${EXTRA_URLS[@]}"; do
  path="${url#$BASE_URL}"
  path="${path#/}"
  dest="$ROOT/$path/index.html"
  mkdir -p "$(dirname "$dest")"
  echo "  [extra] $url"
  curl -sL "$url" -o "$dest" || true
done

echo "==> Baixando assets globais..."
curl -sL "$BASE_URL/build/css/main-5016330ed5.css" -o "$ROOT/assets/css/main.css"
curl -sL "$BASE_URL/build/js/main-0028c03da6.js" -o "$ROOT/assets/js/main.js"
curl -sL "$BASE_URL/Lib/css/form.css" -o "$ROOT/Lib/css/form.css"
curl -sL "$BASE_URL/Lib/Js/form.js" -o "$ROOT/Lib/Js/form.js"

IMAGES=(
  "logo-verde.png"
  "logo-prestige.png"
  "marker__active.png"
)
for img in "${IMAGES[@]}"; do
  curl -sL "$BASE_URL/images/$img" -o "$ROOT/assets/images/$img" || true
done

echo "==> Baixando slides..."
SLIDES=(
  "-618c4cad0725a.webp"
  "-618c4cc48d114.webp"
  "-618c4cd6976d8.webp"
  "-618c4ce552525.webp"
  "-62195cdf57323.webp"
  "-618c4d04d43a1.webp"
)
for slide in "${SLIDES[@]}"; do
  curl -sL "$BASE_URL/images/slides/$slide" -o "$ROOT/assets/images/slides/$slide" 2>/dev/null || \
    mkdir -p "$ROOT/assets/images/slides" && curl -sL "$BASE_URL/images/slides/$slide" -o "$ROOT/assets/images/slides/$slide" || true
done

echo "==> Extraindo imagens referenciadas nas paginas..."
grep -rohE 'https://bdmperformance\.com\.br/images/[^"'\'' )]+' "$ROOT" 2>/dev/null | sort -u | while read -r img_url; do
  rel="${img_url#$BASE_URL/images/}"
  dest="$ROOT/assets/images/$rel"
  mkdir -p "$(dirname "$dest")"
  [ -f "$dest" ] || curl -sL "$img_url" -o "$dest" || true
done

echo "==> Pos-processamento de caminhos..."
python3 "$SCRIPTS/fix-paths.py" "$ROOT"

echo "==> Concluido. Paginas em $ROOT"
