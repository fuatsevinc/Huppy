# Sponsorlar

Fuat'ın kararı (26 Aralık 2026): üst menüden gidilen, yalnızca logolardan ve bağlantılardan oluşan tam bir sayfa. Alan kare kare satılır, yalnızca etik ilkelere uyan markalar alınır. İlk sponsor Sarebaby.

## Nasıl çalışır

- Sayfa `/sponsorlar/`. Bilgisayarda bir satır 12 kare, tablette 8, telefonda 4. Sayfa doldukça aşağı uzar.
- Bir sponsor `w` × `h` kare kaplar. Sıra, `src/config/site.js` içindeki `SPONSORS` listesinin sırasıdır, boşluklar küçük olanlarla doldurulur.
- Alan `w` satırdan genişse tablette ve telefonda satır genişliğine iner.

## Sponsor eklemek

1. Markayı [yayın ilkeleri](../README.md#yayın-ilkelerimiz) ile karşılaştır: çocuklara uygun mu? Son karar Fuat'ındır.
2. Logoyu kullanma iznini yazılı al. Logoyu `public/sponsor-logo/` içine koy (svg, webp ya da png). Sponsorun sunucusundan çağırma: ziyaretçinin bilgisi ona gider. `public/sponsorlar/` olmaz: o adresler dil yönlendirmesine girer ve resim açılmaz.
3. `SPONSORS` listesine ekle: `{ name, url, w, h, logo: '/sponsor-logo/ad.svg' }`. Logo yoksa ad düz yazıyla görünür. Logonun zemini beyaz değilse kutuya aynı rengi ver: `bg: '#10100e'`.

## Başvuru formu

- Sayfanın altında iletişim bilgileri (`LEGAL`, künyeyle aynı) ve form var. Kurallar `src/data/sponsor.js`, sunucu `functions/api/sponsor.js` ve `src/server/sponsor.js`.
- Başvurular `/istatistik/sponsorlar` sayfasında, istatistikle aynı parolayla okunur ve silinir. E-posta bildirimi yoktur; istatistik sayfasının başında kaç başvuru olduğu yazar.
- Marka, site, ad, e-posta, mesaj, dil ve gün saklanır. 180 gün sonra kendiliğinden silinir (günün ilk sayfa açılışında da çalışır), en çok 100 başvuru durur. Süre değişirse gizlilik metni `KEEP` değerinden kendiliğinden yenilenir.
- Deneme adreslerinde veritabanı bağlı olmadığı için hiçbir şey kaydedilmez.

## Ödeme

Fuat'ın kararı (26 Aralık 2026): sponsorlar PayPal ile ödesin. Yol: başvuru, ilkelere uygunluk, anlaşma, PayPal faturası, ödeme, yayın.

- Ödeme başvuru anında alınmaz: kabul edilmeyen markaya iade gerekmesin. İadede PayPal alıcıya tutarın tamamını döndürür, işlemin sabit ücretini satıcıdan keser ([ücretler](https://www.paypalobjects.com/marketing/ua/pdf/DE/de/de-de-merchant-fees-04-Nov-2026.pdf)).
- Fatura PayPal'dan başvurandaki e-postaya gönderilir; ödeyenin PayPal hesabı olması gerekmez ([PayPal](https://www.paypal.com/de/business/accept-payments/invoice)). Siteye PayPal kodu, hesap adresi ve ödeme düğmesi konmaz.
- Hesabı ağırlıkla satış için kullanan, işletme hesabı (Geschäftskonto) açmak zorundadır ([kullanım koşulları](https://www.paypal.com/de/legalhub/paypal/useragreement-full)).
- Açık soru: faturadaki KDV ve zorunlu bilgiler vergi danışmanına sorulacak ([gonullu-odeme.md](gonullu-odeme.md)).

## Fiyat

Claude'un önerisi, Fuat "en ideal nasılsa öyle" dedi (26 Aralık 2026). Tutar `src/config/site.js` `SPONSOR_PRICE` içinde.

- Bir kare yılda 25 €. Küçük 2 × 2: 100 €, orta 4 × 2: 200 €, büyük 6 × 3: 450 €. Süre bir yıl, kendiliğinden uzamaz.
- Dayanak, yerel spor kulüplerinin sitesinde bir yıllık logo: [200 €](https://www.svgols.at/der-verein/sponsoren/) ile [1.000 €](https://fc-altdorf.de/sponsoring/) arası. Kare satan ilk site 10 × 10 pikseli en az beş yıl için [100 dolara](https://en.wikipedia.org/wiki/The_Million_Dollar_Homepage) verdi. Çok ziyaretli yazılım siteleri [ayda 100 ile 2.000 dolar](https://pixijs.com/sponsor) alıyor. Huppio yeni ve ziyaretçisi az, bu yüzden aralığın altında başlar.
- Artış önerisi, yeni sponsorlar için: ayda 10.000 sayfa açılışında kare 50 €, 50.000'de 100 €, 200.000'de 200 €. Eski sponsor, yılı bitene kadar kendi fiyatında kalır. Sayı `/istatistik/` sayfasındadır.
- Öneri: logoyu biz erken kaldırırsak kalan aylar iade edilir. Bu, sponsorla yapılacak yazışmada yazılmalıdır.

## Kurallar

- Sayfada "Reklam" işareti durur. Almanya'da ticari iletişimin böyle olduğu ve kimin adına yapıldığı açıkça anlaşılmalıdır ([§ 6 DDG](https://www.gesetze-im-internet.de/ddg/__6.html)); "sponsored" gibi sözler tek başına mahkemede yetersiz bulundu ([özet](https://www.ra-plutte.de/2015/10/schleichwerbung-sponsored-hinweis-reicht-nicht-aus)). Hukuk danışmanlığı değildir.
- Bağlantılar `rel="sponsored noopener noreferrer"` taşır: arama motoruna ücretli olduğu söylenir, sponsora ziyaretin nereden geldiği gitmez.
- Sponsor oyunlarda ve Android ile iOS uygulamasında görünmez.
