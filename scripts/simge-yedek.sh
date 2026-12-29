#!/bin/sh
# Cihazda bulunmayabilen yeni simgelerin küçük yazı tipi (SORULAR 165). Gerekli: pip install fonttools brotli
# Yeni simge: kodunu buraya ve style.css'teki unicode-range satırına ekle, sonra çalıştır.
set -e
KOK=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); cd "$T"
npm pack twemoji-colr-font@15.0.3 >/dev/null 2>&1; tar xzf ./*.tgz
pyftsubset package/twemoji.woff2 --unicodes=1F6D6,1F6DD,1FA99,1FA9C,1FAA3,1FAA8,1FAB5,1FABA,1FAD6 --flavor=woff2 --layout-features= --output-file="$KOK/src/ui/simge-yedek.woff2"
