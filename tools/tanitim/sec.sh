#!/bin/bash
# sec.sh <parça> <kaç parça>: sec.mjs'i bitene kadar sürdürür; 25 saniye aynı testte kalırsa o testi atlar.
cd "$(dirname "$0")"; O=/tmp/secim-$1; rm -f $O.bitti $O.at $O.json
while [ ! -f $O.bitti ]; do node sec.mjs $1 $2 > $O.log 2>&1 & P=$!; L=x; while kill -0 $P 2>/dev/null; do sleep 25; N=$(cat $O.at 2>/dev/null); [ "$N" = "$L" ] && kill -9 $P; L=$N; done; wait $P 2>/dev/null; done
