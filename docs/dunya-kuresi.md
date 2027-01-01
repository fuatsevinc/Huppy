# Dünya Küresi

Elle çevrilen ve büyütülen dünyada yer bulma oyunu (`globe`). Kurallar `src/engine/globe.js`, veri ve sorular `globe-data.js`, görüntü `globe3d.js` içindedir.

- **Dışarıya istek gitmez.** Haritanın hepsi `public/dunya` içindedir (yaklaşık 112 MB, 2.333 dosya). Oyuncu yalnızca baktığı yerin parçalarını indirir.
- **Köyler:** 1,6 milyon yer sorulabilir, her ülkeden. Önce ülke, sonra o ülkenin bir parçası, sonra köy seçilir; üçte biri oyunun dilinin konuşulduğu ülkelerdendir.
- **Sokaklar:** 48 şehirde, şehrin ortasındaki 8 x 8 km. Yeni şehir `tools/dunya/sehirler.py` içindeki listeye eklenir, `globe-data.js` içindeki `TOWNS` listesine de yazılır.
- **Tartışmalı yerler** ülke sorusunda sorulmaz.
- **Meydan okuma:** `?meydan=` bağlantısında yalnızca soruların yeri ve puan vardır. Bu turlar rekor tablosuna girmez, çünkü sorular önceden bilinebilir.
- **Online yarış:** süreli sürüm, `src/data/yaris.js`.

## Haritayı yeniden üretmek

`tools/dunya/` içindeki betikler Overture Maps, Natural Earth, ESA WorldCover ve NASA Blue Marble verisinden `public/dunya` klasörünü üretir. Sıra: `yerler.py`, `parca.py` (yol, su), `sehirler.py`, `foto.py`, `kareler.py`. Yarıda kalan `kareler.py`, `KALAN=1` ile sürer. Dosyalar değişince `globe-data.js` ve `globe3d.js` içindeki `V` sürümü artırılır. Kaynak ve lisanslar: [THIRD_PARTY.md](../THIRD_PARTY.md). Veri sahiplerinin adı haritanın üstünde ve oyun sayfasında görünür, kaldırılmaz.
