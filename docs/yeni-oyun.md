# Yeni oyun ekleme

Bir oyun dört parçadan oluşur. Örnek: `kaleci`.

1. **Tanım.** `src/engine/more.js` içindeki `GAMES.push(...)` listesine ekle:
   `{ id: 'keeper', name: 'Kaleci', how: 'Topları ellerinle kurtar', icon: 'top', lives: 3 }`.
   `time` süreli, `lives` canlı, `free` serbest oyundur. `tips: true` parmak uçlarını sarı noktayla gösterir.
2. **Kural.** `Game.prototype` nesnesine `keeper(dt, hands)` yöntemi ekle. `dt` saniyedir. Her elde `l` şimdiki, `p` önceki 21 nokta, `hs` el boyu, `c` avuç ortasıdır. Ölçüleri piksel değil `this.U` (ekranın kısa kenarı) cinsinden yaz. Puan `this.gain()`, can kaybı `this.lose()`, ses `this.say()`.
3. **Çizim.** Gerekirse `keeperDraw(x)`. `this.items` listesindekiler kendiliğinden çizilir. Yeni resimler `SPRITES` içine, 200x200 alana.
4. **Sayfa.** `src/data/catalog.js` içine anlatımı, `tools/thumbs.html` içindeki `ART` listesine kapağı ekle ve `npm run thumbs` çalıştır.

Sayfa, menü, site haritası ve kural testi kendiliğinden oluşur. Eksik içerik `npm test` ve `npm run build` sırasında hata verir.
