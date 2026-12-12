#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Ubuntu runner ships ImageMagick; render the checked-in vector without network.
for size in 192 512; do
  convert -background none docs/brand.svg -resize "${size}x${size}" "PNG32:docs/icon-${size}.png"
done
convert -background none docs/brand.svg -resize 360x360 -gravity center -background '#123c46' -extent 512x512 PNG32:docs/icon-maskable.png
