#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
npm install --prefix "$tmp" --ignore-scripts --no-audit --no-fund pdfjs-dist@6.5.438
mkdir -p docs/pdf-engine
cp "$tmp/node_modules/pdfjs-dist/legacy/build/"*.mjs docs/pdf-engine/
cp "$tmp/node_modules/pdfjs-dist/LICENSE" docs/pdf-engine/LICENSE
cp "$tmp/node_modules/pdfjs-dist/package.json" docs/pdf-engine/package.json
