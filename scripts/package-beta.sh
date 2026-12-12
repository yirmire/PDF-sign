#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Publish only runtime files; keep operational Markdown in the repository.
rm -rf -- beta
mkdir -p beta/docs
cp docs/*.html docs/*.css docs/*.js docs/brand.svg docs/manifest.webmanifest docs/icon-192.png docs/icon-512.png docs/icon-maskable.png beta/docs/
cp -r docs/pdf-engine docs/ocr-assets beta/docs/
cp index.html editor-bootstrap.mjs app.js styles.css sw.js manifest.webmanifest icon-192.png icon-512.png pdf-lib.min.js pdf-lib-MIT.txt beta/
for file in editor-bootstrap.mjs docs/icon-192.png docs/icon-512.png docs/icon-maskable.png docs/pdf-engine/pdf.min.mjs docs/pdf-engine/pdf.worker.min.mjs docs/ocr-assets/lang/por.traineddata.gz; do
  test -s "beta/$file"
done
# Prefer the actual build commit; support hosts that omit the Git checkout metadata.
revision="$(git rev-parse HEAD 2>/dev/null || printf '%s' "${COMMIT_REF:-${VERCEL_GIT_COMMIT_SHA:-unknown}}")"
if [[ ! "$revision" =~ ^[0-9a-f]{40}$ ]]; then revision=unknown; fi
printf '{"product":"Yirmire Docs 3.0","channel":"experimental","revision":"%s"}\n' "$revision" > beta/version.json
touch beta/.nojekyll
