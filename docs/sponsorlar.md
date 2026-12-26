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

## Kurallar

- Sayfada "Reklam" işareti durur. Almanya'da ticari iletişimin böyle olduğu ve kimin adına yapıldığı açıkça anlaşılmalıdır ([§ 6 DDG](https://www.gesetze-im-internet.de/ddg/__6.html)); "sponsored" gibi sözler tek başına mahkemede yetersiz bulundu ([özet](https://www.ra-plutte.de/2015/10/schleichwerbung-sponsored-hinweis-reicht-nicht-aus)). Hukuk danışmanlığı değildir.
- Bağlantılar `rel="sponsored noopener noreferrer"` taşır: arama motoruna ücretli olduğu söylenir, sponsora ziyaretin nereden geldiği gitmez.
- Sponsor oyunlarda ve Android ile iOS uygulamasında görünmez.
