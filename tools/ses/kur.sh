#!/usr/bin/env bash
# Maskotun sesini üreten her şeyi bir klasöre kurar: bash tools/ses/kur.sh ~/ses   (yaklaşık 2,5 GB, 5-10 dakika)
# Gerekenler: git, cmake, g++, cargo, python3, ffmpeg. Kurduktan sonra ağ gerekmez.
set -euo pipefail
D=$(realpath -m "${1:?klasör ver}"); mkdir -p "$D/model" "$D/asr"; cd "$D"
KOD=9d9dfaae33f8b8303f22966e7b047fb976f261b2; HF=https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/main/gguf
if [ ! -x "$D/zonos3-server" ]; then
  [ -d kod ] || git clone -q https://github.com/Zyphra/ZONOS3-Mini kod
  git -C kod checkout -q "$KOD"; git -C kod submodule update -q --init --depth 1 servers/ggml/ggml third_party/zyphra-textnorm
  cmake -S kod/servers/ggml -B kod/build -DCMAKE_BUILD_TYPE=Release -DGGML_NATIVE=OFF -DGGML_AVX2=ON -DGGML_FMA=ON -DGGML_F16C=ON -DBUILD_SHARED_LIBS=OFF >/dev/null
  cmake --build kod/build -j"$(nproc)" --target zonos3-server | tail -1; cp kod/build/zonos3-server .
fi
for f in backbone-ptq.gguf zac-keep2.gguf spk-encoder.gguf steer.gguf; do [ -s "model/$f" ] || { curl -fsSL --retry 5 -o "model/$f.tmp" "$HF/$f"; mv "model/$f.tmp" "model/$f"; }; done
[ -d asr/sherpa-onnx-whisper-turbo ] || curl -fsSL --retry 5 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2 | tar xj -C asr
[ -x py/bin/python ] || python3 -m venv py; py/bin/pip -q install sherpa-onnx soundfile scipy numpy pykakasi num2words
echo "Hazır: $D"
