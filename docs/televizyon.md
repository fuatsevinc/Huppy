# Televizyon yol haritası

## Bugün

`/tv/` sayfası büyük yazılarla açılır, ok tuşları, Enter ve Geri ile ya da havada beklenen parmakla kullanılır. Kameralı bir bilgisayar HDMI ile televizyona bağlanınca çalışır.

Sınır: el takibi görüntüyü küçülterek arar, bu yüzden el uzaklaştıkça zayıflar. Sayfa bir metreyi öneriyor. Koltuk mesafesi (2-3 metre) henüz gerçek kamerayla denenmedi.

## Adımlar

1. **Uzaktan oynama.** Gerçek kamerayla 1, 2 ve 3 metrede ölçüm yap. Yetmezse bütün bedeni izleyen MediaPipe Pose Landmarker'a geç: omuz, bilek ve diz noktaları uzaktan da büyük kalır.
2. **Hareketli oyunlar.** Bedenle oynanan ilk üç oyun: kaleci, engelden kaçma, dans pozu. `Game` sınıfına eller yerine beden noktaları verilir, ekran ve menü aynı kalır.
3. **İki kişi.** Yan yana iki oyuncu, ayrı puan.
4. **Televizyon uygulaması.** Çoğu televizyonun tarayıcısı kamera açamaz. İki yol var: USB kameralı Android TV uygulaması ya da telefonu kamera yapıp televizyonu ekran olarak kullanmak. İkincisinde telefon yalnızca nokta bilgisini aynı ev ağından gönderir, görüntüyü göndermez.

Birinci adımın sonucu ikinciyi belirler, bu yüzden önce o yapılmalı.
