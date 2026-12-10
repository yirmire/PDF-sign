#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p beta
cp -r docs beta/
cp index.html editor-bootstrap.mjs app.js styles.css sw.js manifest.webmanifest icon-192.png icon-512.png pdf-lib.min.js pdf-lib-MIT.txt beta/
for file in editor-bootstrap.mjs docs/icon-192.png docs/icon-512.png docs/icon-maskable.png docs/pdf-engine/pdf.min.mjs docs/pdf-engine/pdf.worker.min.mjs docs/ocr-assets/lang/por.traineddata.gz; do
  test -s "beta/$file"
done
touch beta/.nojekyll
