# Televizyon yol haritası

## Bugün

`/tv/` sayfası büyük yazılarla açılır, ok tuşları, Enter ve Geri ile ya da havada beklenen parmakla kullanılır. Kameralı bir bilgisayar HDMI ile televizyona bağlanınca çalışır.

Televizyon görünümünde kamera bütün vücudu izler (MediaPipe Pose Landmarker, 33 nokta). Beş vücut oyunu bununla oynanır. El oyunlarında gerçek parmaklar uzaktan seçilemediği için bileğin yerine çizilmiş bir el konur; parmak isteyen dört oyun (piyano, sihirli ses, taş kağıt makas, tel ve boya) televizyon menüsünde görünmez.

Denenen: el takibi yerine beden takibi, 1280x720 görüntünün yaklaşık dörtte biri boyundaki bir insan fotoğrafında bütün eklemleri buldu. Gerçek kamerayla, salonda ve hareket ederken henüz denenmedi. Zorluk ayarları da gerçek oyuncuyla yapılmadı.

## Adımlar

1. **Salonda deneme.** 2 ve 3 metrede, akşam ışığında, farklı boyda oyuncularla. Ayarlar `src/engine/body.js` içinde, boy birimi `this.S`.
2. **Yeni vücut oyunları.** Dans, engelli koşu, dengede durma. `body: true` ile eklenir.
3. **İki kişi.** Yan yana iki oyuncu, ayrı puan (`numPoses: 2`).
4. **Televizyon uygulaması.** Çoğu televizyonun tarayıcısı kamera açamaz. İki yol var: USB kameralı Android TV uygulaması ya da telefonu kamera yapıp televizyonu ekran olarak kullanmak. İkincisinde telefon yalnızca nokta bilgisini aynı ev ağından gönderir, görüntüyü göndermez.
