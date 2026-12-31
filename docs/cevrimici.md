# Çevrimiçi oyun

Robot Konvoyu'nun "Online: 40 kişi" sürümünde 40 ve daha çok oyuncu aynı büyük kar ovasında konvoy uzatır. Başka oyunlar eklenirken aynı parçalar kullanılır.

| Parça | Dosya |
|---|---|
| Kurallar (sunucuda ve tarayıcıda aynı) | `src/net/field.js` |
| İletiler | `src/net/wire.js` |
| Bağlantı, kopunca robotlarla sürme | `src/net/link.js` |
| Siteden odaya geçiş (`/api/alan`) | `functions/api/alan.js` |
| Oda sunucusu (ayrı Cloudflare Worker) | `cevrimici/oda.js`, `cevrimici/wrangler.jsonc` |
| Oyun ve görüntü | `src/engine/snake-arena.js`, `src/engine/snake-arena3d.js` |
| Gizlilik ve aile metinleri | `src/i18n/cevrimici.js` |

## Kurallar

- **Bağlantı:** yalnızca oyuncu bu sürümü seçip başlayınca kurulur, oyundan çıkınca kapanır. Yalnızca yayındaki sitede ve deneme adreslerinde aranır; telefon uygulaması bağlanmaz.
- **Giden bilgi:** robotun döneceği yön ya da "dur". Başka bilgi eklenirse gizlilik metni on dilde değişir ve Fuat'a sorulur. Kamera görüntüsü ve el noktaları hiçbir zaman gitmez.
- **Görünen bilgi:** "Oyuncu 7" gibi bir sıra numarası, renk, yer, konvoyun uzunluğu. Ad, sohbet, işaretle anlaşma yoktur ve eklenmez.
- **Saklanan:** hiçbir şey. Oda bellektedir. IP adresi ve tarayıcı bilgisi odaya geçirilmez, Worker'ın günlüğü kapalıdır.
- **Robotlar:** alan hiç boş kalmaz, robotlar 40'a tamamlar. İnsan geldikçe azalırlar ve listede "Robot" diye yazılırlar; insan gibi gösterilmezler.
- **Oda:** 48 kişilik, en çok 8 oda. Biri dolunca öbürü açılır. Hepsi doluysa, sunucu yoksa ya da bağlantı koparsa oyun aynı alanda robotlarla sürer ve bunu ekranda yazar.
- **Hile:** konumu, puanı ve çarpışmayı sunucu hesaplar. Saniyede 40'tan çok ya da bozuk ileti gönderen çıkarılır.

## Cloudflare kurulumu (bir kez)

1. **Workers & Pages > Create > Import a repository**: bu depoyu seç. Ad `huppio-cevrimici`, **Root directory** `cevrimici`, dal `claude/project-thread-wfxere`. Derleme komutu boş kalır, yayın komutu `npx wrangler deploy`.
2. **Workers & Pages > huppio > Settings > Bindings > Add > Service binding**: ad `ALAN`, servis `huppio-cevrimici`. Production ve Preview için ayrı ayrı eklenir.
3. Siteyi yeniden yayınla. Bağlanınca haritanın altında "Bağlantı yok" yerine oyuncu sayısı yazar.

Kurulmadan da yayınlanabilir: oyun robotlarla oynanır.

## Sınır ve maliyet

Durable Objects ücretsiz planda günde 100.000 istek ve 13.000 GB-saniye verir; gelen 20 websocket iletisi bir istek sayılır, giden iletiler sayılmaz ([fiyatlar](https://developers.cloudflare.com/durable-objects/platform/pricing/)). Hesabımıza göre bu, günde yaklaşık 70 oyuncu-saat eder. Sınır dolunca ücret çıkmaz, o gün oyun robotlarla sürer. Avrupa Birliği sınırlamasının (`jurisdiction('eu')`) ücretsiz planda açık olduğu belgede yazmıyor, kurulumda denenmeli.

## Yerelde deneme

`npx wrangler dev -c cevrimici/wrangler.jsonc --var YEREL:1` odayı açar. Tarayıcıda oyundan önce `window.HUPPIO_ALAN` bu adrese ayarlanırsa oyun ona bağlanır.
Kurallar ve bağlantı: `node --test tests/cevrimici.test.mjs`. Yerel sunucuda 40 bağlantıyla ölçülen: saniyede 15 ileti, oyuncu başına saniyede yaklaşık 5 KB, kopma yok. Gerçek Cloudflare'de ve gerçek telefonda ölçülmedi.
