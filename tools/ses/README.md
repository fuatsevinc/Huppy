# Maskotun sesi

Oyunların okuduğu cümleler robotun sesiyle önceden kaydedilir: `public/ses/<dil>/<ad>.mp3`. Dosyanın adı cümlenin kendisinden çıkar (`src/engine/clips.js`), bu yüzden ayrı bir liste yoktur. Kaydı olmayan cümleyi cihazın kendi sesi okur.

## Yeni oyun ya da değişen cümle

1. Oyun `speak()` ile okuyorsa cümlelerini `sozler.mjs` içine ekle. Hayvan hikâyeleri (`src/i18n/yaban/`) kendiliğinden girer.
2. `node tools/ses/sozler.mjs --eksik > sozler.json` kaydı olmayanları yazar.
3. Azsa kendi makinende üret: `bash tools/ses/kur.sh ~/ses`, sonra `bash tools/ses/soyle.sh ~/ses sozler.json cikti tr` (her dil ayrı çalıştırılır). Çoksa dalında `istek.txt` dosyasını değiştirip gönder: GitHub'daki "Maskotun sesi" işi hepsini üretir, paketleri bırakır.
4. `python3 tools/ses/al.py cikti...` geçen kayıtları `public/ses/` içine koyar, zayıfları yazar. GitHub'da üretildiyse bunu elle yapma: işin numarasını `topla.txt` içine yazıp gönder, geçenler dalına kendiliğinden eklenir, zayıflar `zayif.txt` içinde listelenir.

Heyecanla söylenecek cümle `sozler.mjs` içinde `coskulu` ile eklenir (Kaleci'nin sözleri gibi). "Gooool!" gibi uzayan söz: model bunu kısa söylüyor, `uzat.py` kısa kaydın ünlüsünü uzatır. Çıktısını da `al.py` alır.

Tek cümle, örneğin video için: `bash tools/ses/soyle.sh ~/ses --soyle tr "Merhaba, ben Huppio!" cikti.wav`

## Nasıl çalışır

- Ses kimliği `maskot-ses.npy`: ZONOS3-Mini ile gelen hazır "Leonor" sesi (Apache 2.0). Kaydı kimin okuduğu belirtilmemiş; bu yüzden sesin yapay zekâ ile üretildiği sitede ve videolarda yazar. Bütün dillerde aynıdır. `uret.py` içindeki `TON` sesi 1,1 kat inceltir.
- Her kayıt Whisper ile geri dinlenir; yazıya uymuyorsa yeniden söyletilir. Uzun duraklar 0,42 saniyeye iner, ses düzeyi eşitlenir.
- Tek kelimeler kısa bir girişten sonra söyletilip kesilir; model yalnız kelimede bazen söz uydurur.
- Sesin yapay zekâ ile üretildiği sitede (Sık sorulan sorular) ve videoların sonunda yazar. Bu, lisansın şartıdır.
