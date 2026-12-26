# Hazır konuşma sesleri

"Taraftarı güldür" oyununda robotun sözleri önceden üretilir ve sitede dosya olarak durur (`public/ses/taraftar/<dil>.bin`). Oyuncunun cihazından hiçbir şey gönderilmez. Bir söz değişirse sesi de yenilenmelidir; `tests/taraftar.test.mjs` unutulanı bulur.

1. `pip install sherpa-onnx scipy soundfile`, ayrıca ffmpeg.
2. Modelleri indir: [konuşma](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2) `/tmp/tts/m/` içine, [dinleyip denetleme](https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2) `/tmp/tts/asr/` içine açılır. Başka yer için `SES_MODEL` ortam değişkeni.
3. `node tools/ses/sozler.mjs > /tmp/sozler.json`
4. `python3 tools/ses/oku.py /tmp/sozler.json /tmp/sesler 0 1` (dört çekirdekte `0 4`, `1 4`, `2 4`, `3 4` ile yan yana). Var olan sesler yeniden üretilmez; metni değişen sözün eski `.json` ve `.wav` dosyasını sil. Yanındaki `.json` dosyasında `v` geri dinlemenin benzerliğidir, .8 altını kulakla dinle.
5. `python3 tools/ses/paketle.py /tmp/sesler`
6. `src/engine/fans.js` içindeki `?v=` sayısını bir artır.

Ses yapay zekâyla üretilmiştir ve bu oyun sayfasında yazar. Gerçek bir kişinin sesi taklit edilmez.
