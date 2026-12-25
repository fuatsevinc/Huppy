# Maskot oyuncu

Bedenle oynanan oyunlarda görünen maskotun parçaları burada üretilir: çocuk hali oyuncudur, büyük hali Poz ver'de pozu gösterir.

- `robot.js`: maskotun three.js modeli (HUP-124 ile aynı).
- `kukla.html`: kollar, bacaklar, gövde ve ayakkabı; ölçüler `BUILD` içinde.
- `node tools/maskot/kukla.mjs`: `public/sprites/maskot-{cocuk,buyuk}.webp` ve `src/engine/kukla-data.js` dosyalarını yazar.

Çizim `src/engine/kukla.js` içindedir. Resim değişince `src/engine/games.js` içindeki `?v=` sayısını artır.
