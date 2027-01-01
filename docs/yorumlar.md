# Beğeni ve yorumlar

Her oyun sayfasında üç yüz (Bayıldım, Güzel, Sevmedim) ve büyüklerin yazdığı kısa yorumlar vardır. Yorum, `/istatistik/yorumlar` sayfasında onaylanmadan kimseye görünmez. Telefon uygulamasında bu bölüm yoktur.

| Parça | Dosya |
|---|---|
| Kurallar (uzunluk, bağlantı, telefon, e-posta) | `src/data/yorum.js`, tarayıcı ve sunucu aynısını kullanır |
| Sayfadaki bölüm | `src/components/Comments.astro`, `src/scripts/yorum.js` |
| Yazılar, gizlilik ve koşul metinleri, on dilde | `src/i18n/yorumlar.js` |
| Sunucu | `functions/api/yorum.js`, `src/server/yorum.js` |
| Resim ve video | `src/scripts/yorum-medya.js` (cihazda hazırlama), `src/server/medya.js` (denetim, saklama), `functions/api/medya.js`, `functions/istatistik/medya.js`, yazılar `src/i18n/yorum-medya.js` |
| Onay sayfası | `functions/istatistik/yorumlar.js`, `src/server/yorumlar.js` |

- **Saklanan:** beğenide gün, oyun, yüz ve sayı; yorumda gün, oyun, dil ve metin. IP adresi, tarayıcı türü, ad ve saat yazılmaz, cihazda da bir şey saklanmaz. Bu yüzden aynı kişi sayfayı yeniden açıp bir daha oy verebilir; sayılar kesin değildir.
- **Büyüklere soru:** yorum kutusu, video paylaşmadaki çarpma sorusunun arkasındadır. Bu bir engel değil, eşiktir; asıl koruma onaydır.
- **Bildirme:** bildirilen yorum hemen gizlenir. Yönetici bakıp bırakırsa sonraki bildirimler onu gizlemez, yalnızca yeniden listeye getirir.
- **Süre:** 60 gün bakılmayan yorum silinir, en çok 300 yorum sırada bekler. Yayınlanan yorum bir dakika içinde sayfada görünür.
- **Dil:** sayfada yalnızca o dilde yazılmış yorumlar çıkar.
- **Popülerlik:** beğeni ve yorum sayıları istatistik sayfasında görünür. Ana sayfanın sırasını değiştirmez, o sıra oynanma sayısından gelir.
- **Kurulum:** ek iş yoktur. Sayaçla aynı `DB` ve `ISTATISTIK_PAROLA` kullanılır, tablolar kendiliğinden kurulur. Deneme adreslerinde veritabanı bağlı olmadığı için hiçbir şey kaydedilmez ve sayfa bunu söyler.

## Resim ve video

Bir yoruma bir resim ya da bir video eklenir. Yorum gibi, onaylanmadan kimseye verilmez; bildirilen ya da silinen yorumun dosyası da 404 döner.

- **Cihazda:** dosya baştan çizilir. Resim en çok 1280 piksel, video en çok 854 piksel, 15 saniye ve sessizdir. EXIF, konum ve cihaz bilgisi böylece kalmaz. Yüz modeli bulduğu yüzlerin üstüne yuvarlak bir çıkartma koyar; model açılamazsa dosya eklenemez. Gönderilecek hali önce gösterilir.
- **Sunucuda:** JPEG'in görüntü dışındaki bölümleri yeniden silinir. Sesi ya da konum bilgisi olan, tanınmayan ve büyük dosyalar reddedilir.
- **Yüzler:** kural, insan yüzünün hiç görünmemesidir. Model arkası dönük, yarım ve çok küçük yüzleri kaçırabilir; son denetim onaydadır.
- **Yer:** sitenin D1 veritabanı (`medya` tablosu, AB sınırlı). Yeni Cloudflare hizmeti ve ödeme gerekmez. Ücretsiz veritabanı en çok [500 MB](https://developers.cloudflare.com/d1/platform/limits/). Resim ve videolara 200 MB, onay bekleyenlere 60 MB ayrılır; dolunca yorum yalnızca yazıyla alınır. Yer yetmezse [R2](https://developers.cloudflare.com/r2/pricing/) açılır (ayda 10 GB'a kadar ücretsiz); bu Fuat'ın kararıdır.
- **Resmi silip yazıyı yayınla:** yazı uygun, resim uygun değilse onay sayfasındaki bu düğme kullanılır.

## Hukuki not

Avukata sorulacaklara bu bölüm de eklenir. Aşağıdakiler bizim okumamızdır.

- **DSA:** Hizmet barındıran herkes, küçük işletme de olsa, kolay bir bildirme yolu sunar (madde 16) ve kurallarını koşullarda yazar (madde 14); küçük işletme istisnası platformlara özgü ek yükümlülükler içindir ([Bundesnetzagentur](https://www.bundesnetzagentur.de/DE/Fachthemen/DSC/1_Themen/PflichtenVermittlunggsdienste/artikel.html)). "Bildir" düğmesi, açıklama için e-posta adresi ve koşullardaki "Yorumlar" bölümü bunun içindir. Gerekçe bildirme (madde 17) yalnızca yazanın iletişim bilgisi biliniyorsa gerekir; biz bilmiyoruz. Birinin canına yönelik suç şüphesi yetkililere bildirilir (madde 18).
- **UWG § 5b Abs. 3:** Müşteri değerlendirmesi gösteren işletme, yazanların ürünü gerçekten kullanıp kullanmadığını denetleyip denetlemediğini söyler ([metin](https://www.gesetze-im-internet.de/uwg_2004/__5b.html)). Bölümün altındaki cümle budur, kaldırılmaz. Yalnızca övgüyü yayınlamak da yanıltıcı olur; kurala uyan olumsuz yorum yayınlanır.
- **Resimdeki kişiler:** Tanınan bir kişinin görüntüsü ancak onun izniyle yayınlanır ([KunstUrhG § 22](https://www.gesetze-im-internet.de/kunsturhg/__22.html)); çocukta izni kimin verdiğini denetleyemeyiz. Yüzsüz görüntü kuralı bunun içindir. Resim için dayanak, gönderenin iznidir (madde 6/1-a).
- **DSGVO:** Dayanak olarak meşru menfaat yazıldı (madde 6/1-f). Yazının içinde kişisel bilgi çıkabilir, bu yüzden yayından önce okunur.
