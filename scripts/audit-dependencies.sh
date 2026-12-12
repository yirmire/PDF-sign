#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
npm init -y >/dev/null
npm install --package-lock-only --ignore-scripts --no-audit --no-fund --save-exact pdfjs-dist@6.5.438 tesseract.js@6.0.1 tesseract.js-core@6.0.0 @tesseract.js-data/por@1.0.0 pdf-lib@1.17.1
mkdir -p "$root/audit"
cp package-lock.json "$root/audit/dependencies-lock.json"
npm audit --json --audit-level=high > "$root/audit/npm-audit.json"
