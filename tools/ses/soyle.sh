#!/usr/bin/env bash
# Maskota söyletir. Önce kur.sh çalışmış olmalı.
#   bash tools/ses/soyle.sh ~/ses --soyle tr "Merhaba, ben Huppio!" cikti.wav
#   bash tools/ses/soyle.sh ~/ses sozler.json klasor/ tr,de
set -euo pipefail
S=$(realpath "$1"); shift; B=$(cd "$(dirname "$0")" && pwd); export SES_ASR="$S/asr/sherpa-onnx-whisper-turbo"
if ! curl -fs http://127.0.0.1:1919/v2/capabilities >/dev/null; then
  "$S/zonos3-server" "$S/model/backbone-ptq.gguf" --zac "$S/model/zac-keep2.gguf" --port 1919 >"$S/sunucu.log" 2>&1 & P=$!; trap 'kill $P 2>/dev/null || true' EXIT
  for _ in $(seq 90); do curl -fs http://127.0.0.1:1919/v2/capabilities >/dev/null && break; sleep 1; done
fi
"$S/py/bin/python" "$B/uret.py" "$@"
