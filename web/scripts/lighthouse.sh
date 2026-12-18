#!/bin/zsh
# Lighthouse on every kind of page, phone and desktop.  scripts/lighthouse.sh <base-url> <out-dir>
# Uses the browser that Playwright installed. Prints the four scores for each run.
set -e
BASE=$1; OUT=$2; mkdir -p "$OUT"
export CHROME_PATH=$(node -e "import('playwright').then(p=>console.log(p.chromium.executablePath()))")
for P in / /speakers/ /speakers/S11/ /topics/ /topics/capacity/ /groups/ /fault-lines/ /asks/ /ledger/ /alignments/ /long-view/ /method/; do
  for MODE in mobile desktop; do
    F="$OUT/$(echo $P | tr '/' '_')$MODE.json"
    if [ "$MODE" = desktop ]; then PRESET=(--preset=desktop); else PRESET=(); fi
    npx -y lighthouse@12 "$BASE$P" --quiet --chrome-flags="--headless=new" $PRESET --output=json --output-path="$F" --only-categories=performance,accessibility,best-practices,seo >/dev/null 2>&1 || echo "run failed: $P $MODE"
    python3 -c "
import json,sys
d=json.load(open('$F'))
s={k:round(v['score']*100) for k,v in d['categories'].items()}
print('$P'.ljust(22),'$MODE'.ljust(8),s['performance'],s['accessibility'],s['best-practices'],s['seo'])"
  done
done
