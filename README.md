# Huppio

Ön kamerayla, elle oynanan tarayıcı oyunları platformu. El takibi cihazda çalışır, kamera görüntüsü sunucuya gitmez.

## Yayın ilkelerimiz

Huppio küçük çocuklar ve aileleri içindir. Siteyi bu kurallarla yayınlarız.

1. **Önce çocuklar ve aileler.** Bir karar verirken önce bunun çocuklar ve aileleri için iyi olup olmadığına bakarız.
2. **Kimseyi başka bir siteye sürüklemeyiz.** Huppio seni kendiliğinden başka bir siteye götürmez. Dışarıya giden bir bağlantı ancak sen dokununca açılır.
3. **İstemediğin görüntüleri önüne çıkarmayız.** Reklam ağı kullanmayız. Oyunun önüne, arasına ya da üstüne reklam koymayız.
4. **Oyunlar herkese açıktır.** Oyunlar ücretsizdir. Ödeme yapan da yapmayan da aynı oyunları oynar.
5. **Ödeme gönüllüdür.** Huppio’yu gönüllü ödemeler ve sponsorlukla yaşatmak istiyoruz. Gönüllü ödeme henüz açık değil. Açılınca tutarı ödeyen kişi seçer. Kimseye bir rakam dayatmayız, oyunun içinde para istemeyiz, çağrıyı çocuklara değil yetişkinlere yaparız.
6. **Gelen parayı açıkça anlatırız.** Huppio bir hayır kurumu değil, bir işletmedir. Gönüllü ödeme bağış sayılmaz. Ödeme için fatura veririz ve geliri vergi kurallarına göre beyan ederiz.
7. **Sponsor açıkça yazılır.** Sponsorumuz olursa adını oyunların dışında, “Sponsor” diye yazarız. Sponsor oyunların içeriğine karar veremez ve ziyaretçiler hakkında bilgi alamaz. Çocuklara uygun olmayan ürünlerin sponsorluğunu kabul etmeyiz.
8. **Kamera görüntüsü cihazda kalır.** Kameranın görüntüsünü almayız ve kimseye göndermeyiz. Çektiğin videoyu paylaşıp paylaşmamak senin kararındır. Bir yetişkin isterse yorumuna kendi seçtiği bir resmi ya da kısa videoyu ekleyip bize gönderebilir; onu incelemeden yayınlamayız. Üyelik ve sohbet yoktur.
9. **Değişikliği saklamayız.** Bu ilkeler değişirse yenisini ve tarihini burada yazarız.

Sayfası: [huppio.com/tr/ilkeler](https://huppio.com/tr/ilkeler/). English: [Our principles](https://huppio.com/en/ilkeler/).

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
- [Gönüllü ödeme ve sponsorluk](docs/gonullu-odeme.md)
- [Sponsor sayfası](docs/sponsorlar.md)
- [Televizyon yol haritası](docs/televizyon.md)
- [Birlikte çalışma](CONTRIBUTING.md)
- [Kullanılan açık kaynak parçalar](THIRD_PARTY.md)

Kodun ve çizimlerin tüm hakları saklıdır. Site adı değişirse bu dosyanın başlığı ve `package.json` da güncellenmeli.
