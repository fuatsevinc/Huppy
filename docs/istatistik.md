# Oyun sayacı ve istatistik

Hangi oyunun ne kadar oynandığını telefon, bilgisayar, televizyon ve tablet için ayrı sayar. Yalnızca huppio.com ve Cloudflare deneme adreslerinde çalışır; geliştirme, testler ve telefon uygulaması saymaz.

| Parça | Dosya |
|---|---|
| Tarayıcıda sayma | `src/scripts/sayac.js`, `src/engine/player.js` içinde `counter` |
| Kayıt | `functions/api/sayac.js`, `src/server/sayac.js` |
| İstatistik sayfası (`/istatistik/`) | `functions/istatistik/index.js`, `src/server/istatistik.js` |
| Bağlantıyla gelenler | `src/data/kaynaklar.js` (adlar), `src/scripts/kaynak.js`, `src/scripts/ziyaret.js` |
| Sayfa açılışı | `src/scripts/ziyaret.js`, `sayfa` tablosu |
| Herkese açık özet (`/api/ozet`) | `functions/api/ozet.js` |
| Beğeni ve yorum | [yorumlar.md](yorumlar.md) |
| Rekor tablosu | [rekor.md](rekor.md) |
| Popüler sıra | `functions/api/populer.js`, `src/data/populer.js` |

- **Tur:** en az 5 saniye gerçekten oynanan her oyun. Tekrar oynamak yeni turdur.
- **Saklanan:** gün, oyun, cihaz türü, kamerayla mı dokunarak mı, tur ve saniye toplamı. Kişiye ait satır, IP adresi, tarayıcı türü, kimlik ya da çerez yoktur. Bu yüzden kişi sayısı da bilinmez.
- **Sayfa açılışı:** her sayfa açılışı günün toplamına eklenir. Hangi sayfa olduğu yazılmaz.
- **Herkese açık özet:** `/api/ozet` son 28 günün sayfa, tur ve süre toplamlarını, son 7 günün en çok oynanan 10 oyununu parolasız verir; telefon widget'ı bunu okur. Beş dakika önbellekte kalır. Cihaz ve kaynak bilgisi eklenmez.
- **Bağlantıyla gelenler:** video, reklam ve tanıtım bağlantısının sonuna `?k=ad` eklenir, örneğin `https://huppio.com/tr/?k=tiktok`. O adla kaç kez gelindiği, kaçında oyuna başlandığı, tur ve süre günlük toplanır. Yalnızca `src/data/kaynaklar.js` içindeki adlar sayılır, yeni kampanya oraya bir satırdır. Ad sayfadan sayfaya adreste taşınır (`tiktok.2` geziyor, `tiktok.3` oyuna başladı), cihazda saklanmaz. Hangi oyunun oynandığı kaynakla birlikte tutulmaz.
- **Reklam verirken:** Google Ads'te otomatik etiketleme kapatılır, yoksa adrese tıklama numarası (`gclid`) eklenir.
- **Eklenmeyecek:** ziyaretçiyi tanıyan numara, tarayıcı parmak izi, dış ölçüm hizmeti. Bunlar izin kutusu ister ve çocuklar için uygun değildir. Ölçüm genişlerse gizlilik metinleri de değişir.
- **Yeni oyun:** ek iş yoktur, `src/data/catalog.js` içindeki her oyun kendiliğinden sayılır.
- **Ana sayfa:** son 28 günde toplam 200 tur olunca, en az 20 tur oynanan oyunlar popülerlik sırasıyla `FEATURED` listesinin önüne geçer. Ön sıralarda bunlar, yeni oyunlar ve online oyunlar birer birer karışır (`src/data/populer.js`). Sıra derleme sırasında okunur, yani her yayında yenilenir. Öndeki oyun daha çok tıklandığı için sıra kendini besler; yeni oyunları değerlendirirken tur başına süreye de bakın.
- **Güven:** sayaç adresi herkese açıktır, isteyen sahte sayı gönderebilir. Uymayan iletiler atılır ama sayılar kesin kabul edilmemeli.
- **Sınır:** D1 ücretsiz planı günde 100.000 satır yazar ([fiyatlar](https://developers.cloudflare.com/d1/platform/pricing/)). Dolarsa o gün sayım durur, oyunlar çalışmaya devam eder.

## Cloudflare kurulumu (bir kez)

1. **Storage & Databases > D1**: `huppio` adında veritabanı aç. Tablo kendiliğinden kurulur.
2. **Workers & Pages > huppio > Settings > Bindings > Add > D1 database**: değişken adı `DB`, veritabanı `huppio` (Production).
3. Aynı sayfada **Variables and Secrets > Add**: ad `ISTATISTIK_PAROLA`, değer uzun bir parola, **Encrypt** seçili. Parola depoya, sohbete ya da `ILETISIM.md` dosyasına yazılmaz.
4. Siteyi yeniden yayınla. Sonra `https://huppio.com/istatistik/` adresini aç, kullanıcı adını boş bırak, parolayı yaz.

Bunlar yapılana kadar sayaç sessizce boş geçer, site aynı çalışır.

## Hukuki not

Sayaç cihazda bir şey saklamaz ve cihaz özelliği okumaz; cihaz türü, tarayıcının her istekte gönderdiği başlıktan sunucuda bulunur. Alman veri koruma kurumlarının kılavuzu basit ziyaretçi sayımının bile kendiliğinden izinsiz sayılmadığını, kuruluma göre değerlendirildiğini yazıyor ([kılavuz](https://datenschutzkonferenz-online.de/media/oh/OH_Digitale_Dienste.pdf), Rz. 87-90). Gizlilik metinleri avukata okutulurken bu bölüm de sorulmalı.

## Cloudflare Web Analytics

Cloudflare bu ölçümü siteye kendisi ekler (`static.cloudflareinsights.com`), kodu depoda yoktur ve oyun sayacından ayrıdır. Fuat 26 Aralık 2026'da açık kalmasına karar verdi. Yukarıdaki "dış ölçüm hizmeti eklenmeyecek" kuralının tek istisnası budur; oyunlara ait bilgi ona gönderilmez.

- Gizlilik metnindeki bölüm `src/i18n/olcum.js` içindedir, Cloudflare'in [açıklamasına](https://developers.cloudflare.com/speed/observatory/rum-beacon/) dayanır. Ölçüm panelden kapatılırsa bölüm de kaldırılır.
- Ücretsiz planda ölçüm kendiliğinden açılır ve Avrupa'dan gelenleri dışarıda bırakır. Bizdeki ayara panelde bakılmadı: **Web Analytics > Manage Site** ([ayar](https://developers.cloudflare.com/changelog/post/2025-02-25-rum-exclude-eu/)).
- Program tarayıcıdan yükleme sürelerini ve bellek kullanımını okur. Bunun Almanya'da izin isteyip istemediği (§ 25 TDDDG) avukata sorulmalı. Avrupa dışarıda bırakılırsa bu soru büyük ölçüde kalkar.
