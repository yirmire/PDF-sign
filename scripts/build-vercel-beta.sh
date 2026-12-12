#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
npm install --prefix "$tmp" --ignore-scripts --no-audit --no-fund @resvg/resvg-js@2.6.2
node - "$tmp" <<'JS'
const fs=require('fs');
const {Resvg}=require(process.argv[2]+'/node_modules/@resvg/resvg-js');
const svg=fs.readFileSync('docs/brand.svg');
for(const size of [192,512])fs.writeFileSync('docs/icon-'+size+'.png',new Resvg(svg,{fitTo:{mode:'width',value:size}}).render().asPng());
const nested=svg.toString().replace(/^\s*<\?xml[^>]*\?>\s*/,'').replace(/<svg\b([^>]*)>/,(_,attrs)=>'<svg '+attrs.replace(/\b(?:width|height|x|y)="[^"]*"/g,'')+' x="76" y="76" width="360" height="360">');
fs.writeFileSync('docs/icon-maskable.png',new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#123c46"/>'+nested+'</svg>').render().asPng());
JS
bash scripts/install-ocr.sh
bash scripts/install-pdf-engine.sh
bash scripts/package-beta.sh
