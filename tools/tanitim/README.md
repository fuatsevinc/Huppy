# Oyunların 30 saniyelik tanıtım videoları

Oyun sayfasındaki "Paylaş" düğmesi (`src/components/Share.astro`) bu videoları paylaşır. Maskot oyunu adıyla tanıtır, oyun gerçekten oynanırken anlatır, sonunda huppio.com'a çağırır. Videolarda çocuk görüntüsü, kişi adı ve sponsor yoktur.

Yeni oyun ekleyince, `npm run build` sonrasında:

1. `bash tools/tanitim/sec.sh <parça> <kaç parça>` kural testlerini dener, oyunu en iyi oynayan testi bulur. Sonra `node tools/tanitim/birlestir.mjs /tmp/secim-*.json` bunları `secim.json` içine yazar. Testi görüntüye uygun değilse `ek.js` içine kısa bir oynayış ekle.
2. `node tools/tanitim/cek.mjs tr <ham> <oyun> 1` oyunun kendi görüntüsünü ve sesini çeker. Üç boyutlu oyun 8 dakika kadar sürer. Birkaç oyunu ayrı süreçlerde çek, hepsi tek tarayıcıda yavaşlar.
3. `node tools/tanitim/maskot.mjs <maskot>` konuşan maskotun resimlerini bir kez çizer.
4. `node tools/tanitim/soz.mjs tr <söz.json>` sözleri sitedeki yazılardan kurar. Sesleri `bash tools/ses/soyle.sh <ses kurulumu> <söz.json> <ses>/ tr` üretir (maskotun sesi, `tools/ses`).
5. `node tools/tanitim/kurgu.mjs tr <ham> <ses> <maskot> <çıktı> <oyun>` videoyu birleştirir. `KARE=30,300` ile yalnızca o kareler yazılır, denetlemesi kolaydır.
6. Videolar depoya konmaz. Yayındaki videolar `src/data/tanitim.js` içinde yazar; listede olmayan oyunda düğme yalnızca bağlantıyı paylaşır.

Ses denetimi: üretilen her cümle geri dinlenir, sonuç `<ses>/tr-0.jsonl` içindedir. 0,93'ün altında kalan cümleyi yeniden söylet; aynı cümlenin iki kez duyulması ses kısaysa dinleyen programın hatasıdır. "Bir hikâye seç." anlaşılmıyor, "Bir hikaye seç!" diye söyletilir.

Kapağı ya da görünümü değişen oyunun videosu eskir: çekimini ve videosunu silip 2. adımdan yeniden başla (yalnızca kapak değiştiyse 5. adım yeter).

Tek komutla bakılacak liste: `secim.json` içinde olmayan oyunun videosu yoktur. Çekimi `DIST=<derlenmiş site>` ile sabit bir kopyadan yap ki site bu arada yeniden derlenince bozulmasın. Çekim ve ses üretimi aynı anda çalışınca ikisi de çok yavaşlar, önce çekimleri bitir.
