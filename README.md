# Huppio

Ön kamerayla, elle oynanan tarayıcı oyunları platformu. El takibi cihazda çalışır, kamera görüntüsü sunucuya gitmez.

## Çalıştırma

Node 22.23 veya üstü gerekir.

```bash
npm install
npm run dev              # http://localhost:4321
npm run build            # yayınlanacak site dist/ klasörüne yazılır
npm test                 # oyun kuralları (yarım saniye)
npm run test:tarayici    # sahte kamerayla gerçek tarayıcı denemesi, önce build
npm run test:reklam      # reklam yerleri: uzaklık ve oyun arası, örnek kutularla
npm run thumbs           # kapak resimlerini yeniden üretir
npm run yayin-kontrol    # yayından önce eksik kalanları listeler
```

Kamera yalnızca `localhost` ya da `https` adreslerde açılır.

## Klasörler

| Yer | İçinde ne var |
|---|---|
| `src/config/site.js` | Sitenin adı, adresi, reklam ve işletme bilgileri. İsim yalnızca burada değişir. |
| `src/data/catalog.js` | Oyunların adresi, bölümü, rengi ve sırası |
| `src/i18n/` | Sitenin ve oyunların bütün yazıları, dil dil; ülkeye göre dil seçimi |
| `functions/` | Cloudflare'de çalışan dil yönlendirmesi |
| `src/engine/` | Oyun motoru: kamera ve ekran (`player.js`), el takibi (`vision.js`), oyunlar (`games.js`, `more.js`), ses (`strings.js`), nesne boyama (`render.js`) |
| `src/scripts/` | Reklam, çerez izni, kumandayla gezinme, ana sayfadaki tanıtım |
| `src/pages/`, `src/components/` | Sayfalar ve ortak parçalar (Astro) |
| `public/mp/` | El takibi ve nesne tanıma dosyaları (MediaPipe) |

## Belgeler

- [Diller ve çeviri](docs/diller.md)
- [Yeni oyun ekleme](docs/yeni-oyun.md)
- [Yayınlama, reklam ve gizlilik](docs/yayin-ve-reklam.md)
- [Televizyon yol haritası](docs/televizyon.md)
- [Birlikte çalışma](CONTRIBUTING.md)
- [Kullanılan açık kaynak parçalar](THIRD_PARTY.md)

Kodun ve çizimlerin tüm hakları saklıdır. Site adı değişirse bu dosyanın başlığı ve `package.json` da güncellenmeli.
