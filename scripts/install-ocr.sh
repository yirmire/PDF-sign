#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
npm install --prefix "$tmp" --ignore-scripts --no-audit --no-fund tesseract.js@6.0.1 tesseract.js-core@6.0.0 @tesseract.js-data/por@1.0.0
mkdir -p docs/ocr-assets/{core,lang,licenses}
cp "$tmp/node_modules/tesseract.js/dist/"{tesseract.min.js,worker.min.js} docs/ocr-assets/
cp "$tmp/node_modules/tesseract.js-core/"*.wasm* docs/ocr-assets/core/
cp "$tmp/node_modules/@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz" docs/ocr-assets/lang/
for package in tesseract.js tesseract.js-core @tesseract.js-data/por; do
  name="$(basename "$package")"
  cp "$tmp/node_modules/$package/package.json" "docs/ocr-assets/licenses/$name-package.json"
  for license in "$tmp/node_modules/$package"/LICENSE*; do
    if [ -f "$license" ]; then cp "$license" "docs/ocr-assets/licenses/$name-$(basename "$license")"; fi
  done
done
