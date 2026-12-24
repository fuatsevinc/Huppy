# Projektörle oynama (deneme)

`/tr/projektor/` sayfası oyunları duvara ya da yere yansıtılan görüntünün üstünde oynatır. Yalnızca Türkçedir; menüde, site haritasında ve aramada yoktur.

## Nasıl çalışır

1. Ekran sırayla siyah, beyaz, yarım beyaz olur. Kameranın gördüğü farktan yansıyan görüntünün dört köşesi ve yönü bulunur. Kamera yan ya da ters durabilir. Bulunamazsa köşeler elle sürüklenir.
2. Beden takibi (MediaPipe Pose Landmarker) duvarda işaret parmaklarını, yerde ayak uçlarını verir. Kol aşağı sarkarken el sayılmaz.
3. Bu noktalar oyuna fare olayı olarak gider, yani "Kamerasız oyna" yolu kullanılır. Oyunlara ayrıca bir şey eklenmez, yeni oyunlar da kendiliğinden çalışır.

Kamera elin duvara değdiğini göremez, bu yüzden dokunuş **durmaktan** anlaşılır: el 0,28 saniye durunca basar, kımıldamazsa 0,6 saniye sonra bırakır, basılıyken taşınırsa durunca bırakır. Düğmelerde bekleme bir saniyedir. Süreler `src/engine/projektor.js` içinde (`PRESS`, `TAP`, `DROP`).

Kamera görüntüsü cihazdan çıkmaz ve kaydedilmez.

## Denenen ve denenmeyen

Denenen: köşe bulma çizilmiş kamera kareleriyle, oynama yerleştirilmiş el ve ayak noktalarıyla (`tests/projektor.test.mjs`, `node tests/browser.mjs projektörde`).

Denenmeyen: gerçek projektör, gerçek kamera ve gerçek oyuncu. Özellikle bakılacaklar:

- Karanlık odada, üstüne renkli ışık düşen oyuncunun takibi.
- Beden takibinin, oyunda çizilen insan ya da robotu oyuncu sanması.
- Beklemenin hızlı oyunlarda (davul, piyano, köstebek) yavaş gelmesi.
- Tek oyuncu izlenir (`numPoses: 1`), iki kişilik oyunlar iki elle oynanır.
