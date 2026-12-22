# Maskot ve tanıtım videosu

Robotun üç boyutlu modeli `robot.js`, halleri `pozlar.js`, videonun sahneleri `video.js`, yazıları `metin.js`, müziği ve sesleri `muzik.py` içindedir. Müzik ve sesler burada hesaplanır, hazır kayıt kullanılmaz. Siteye girmez.

```sh
npm run build
node tools/maskot/dene.mjs hepsi 2048 /tmp/png yok            # saydam resimler (klasör önceden açılmalı)
node tools/maskot/cek.mjs /tmp/oyun                           # oyunların gerçek görüntüsü
echo '{"drums":-0.1}' > /tmp/oyun/kayma.json                  # bateriyi müziğin vuruşuna oturtur
python3 tools/maskot/muzik.py /tmp/oyun /tmp/ses.wav          # numpy ister
for a in 0 1 2 3; do node tools/maskot/kare.mjs /tmp/oyun /tmp/kare hepsi $a 4 & done; wait
ffmpeg -framerate 30 -i /tmp/kare/%04d.jpg -i /tmp/ses.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -af loudnorm=I=-15:TP=-1.5 -ar 48000 -t 60 tanitim.mp4
```

Başka dil için `metin.js` çevrilir; oyun görüntülerinin dili `cek.mjs` içindeki `/tr/` adresinden gelir.
