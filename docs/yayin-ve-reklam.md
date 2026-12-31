# Yayınlama, reklam ve gizlilik

Kurallar 22 Aralık 2026'da okunan kaynaklara dayanır. Bu belge hukuki görüş değildir; reklam açılmadan önce gizlilik metinlerini bir avukat okumalı.

**Karar (Fuat, 25 Aralık 2026):** Gelir reklamdan değil, gönüllü ödeme ve sponsorluktan sağlanacak. [Yayın ilkeleri](../README.md#yayın-ilkelerimiz) reklam ağını dışarıda bırakır, bu yüzden aşağıdaki 2. ve 3. bölümler uygulanmaz. Reklam kodu duruyor ama kapalı, `tests/ilkeler.test.mjs` açılmasını engeller. Yeni gelir planı: [gönüllü ödeme ve sponsorluk](gonullu-odeme.md).

## 1. Yayınlama

Site düz dosyalardan ve iki küçük sunucu işinden (dil yönlendirme, [oyun sayacı](istatistik.md)) oluşur. Önerilen yer Cloudflare Pages: depoyu bağla, komut `npm run build`, çıktı klasörü `dist`. Dosya başına sınırı 25 MiB, bizim en büyük dosyamız 11 MB ([sınırlar](https://developers.cloudflare.com/pages/platform/limits)). `public/_headers` dosyasını kendiliğinden kullanır.

GitHub Pages kullanılmamalı: çevrimiçi iş yürütmek için izin vermiyor ve ayda 100 GB esnek trafik sınırı var ([kaynak](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Her yeni oyuncu yaklaşık 19 MB indirdiği için bu sınır kabaca 5.000 yeni oyuncuda dolar.

Yayından önce `src/config/site.js` içinde `SITE.url`, `LEGAL.owner`, `LEGAL.city` ve `LEGAL.email` doldurulur, sonra `npm run yayin-kontrol` çalıştırılır.

## 2. Reklam

| Reklam | Nerede | Ne gerekiyor |
|---|---|---|
| Sayfa içi, beş yer | Ana sayfada öne çıkanların altı ve son şeridin altı, oyun sayfasında anlatımın yanı ve sıradaki oyunların altı, Nasıl çalışır sayfasının sonu | Onaylı AdSense hesabı, `publisherId` ve `slots` |
| Oyun arası tam ekran | "Tekrar oyna" ya da başka oyuna geçerken, en sık 3 dakikada bir | Ayrıca [H5 Games Ads başvurusu](https://developers.google.com/ad-placement/docs/signup) ve onayı, sonra `h5Games: true` |

- H5 başvurusu onaylı bir AdSense hesabı ister ve kabul garantisi yoktur.
- Oyun oynanırken reklam çıkmaz. Google tam ekran reklamı yalnızca doğal geçişlerde kabul ediyor ([kural](https://support.google.com/adsense/answer/9959170?hl=en)).
- Reklam kutusu oyuna giriş düğmesinden en az 150 piksel uzakta durur. Google oyunlar için [bu uzaklığı öneriyor](https://support.google.com/adsense/answer/2768340?hl=en). `npm run test:reklam` bunu ölçer.
- Başlık yalnızca "Reklamlar" olabilir ([kural](https://support.google.com/adsense/answer/1346295?hl=en)). Hukuki sayfalarda ve oyun ekranının içinde reklam kutusu yoktur.
- `ads.txt` kimlik girilince kendiliğinden dolar.
- Reklam yerlerini hesap olmadan görmek için: `PUBLIC_REKLAM_ONIZLEME=1 npm run dev`.
- Televizyon sayfasında reklam yoktur.

## 3. Çerez izni

Ziyaretçi "Kabul et" demeden Google'a hiçbir istek gitmez. İki düğme aynı görünür, seçim sayfanın altından değiştirilebilir. Site Almanya'dan işletildiği için temel kural § 25 TDDDG ve GDPR'dir. Alman veri koruma kurumları, reddetmenin kabul etmekten daha fazla tıklama istememesini ve yerel deponun da çerez gibi sayılmasını bekliyor ([kılavuz](https://datenschutzkonferenz-online.de/media/oh/OH_Digitale_Dienste.pdf)). Türkiye'den gelen ziyaretçiler için KVKK rehberi de reklam çerezleri için açık rıza ve eşit görünen kabul ve ret düğmeleri istiyor ([rehber](https://kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber)).

Avrupa Ekonomik Alanı, Birleşik Krallık ve İsviçre'de **kişiselleştirilmiş** reklam için Google onaylı bir izin aracı şart ([kural](https://support.google.com/adsense/answer/13554116?hl=en)). Biz kişiselleştirilmemiş reklam istiyoruz; bu trafik için reklam yine çıkabilir ama garanti değildir. Bu ülkeler önemli hale gelirse AdSense panelindeki "Gizlilik ve mesajlaşma" aracı açılmalı.

**Hatırlanan oyunlar** (`src/scripts/hatirla.js`): en çok oynanan oyunları öne almak ek bir işlevdir. Aynı kılavuz (Rz. 76, 80, 95) ek işlevin ancak ziyaretçi onu kendisi kullanınca istenmiş sayılacağını, kaydın da o andan önce başlayamayacağını yazıyor. Bu yüzden "Evet, hatırla" düğmesine basılmadan cihaza hiçbir şey yazılmaz, "Unut" her şeyi siler. "Favori oyunum yap" yalnızca seçilen oyunun kimliğini yazar, süre kaydını başlatmaz. Yalnızca oyunun kimliği, yaklaşık saniye ve son gün durur; liste sunucuya gönderilmez ve reklam ya da ölçüm için kullanılmaz. Bunlardan biri değişirse izin gerekir. Gizlilik metinlerini okuyan avukata bu bölüm de sorulmalı.

## 4. Çocuklar

Siteyi çocuklar da kullanabilir. Bu yüzden:

- `ageTreatment: 1` her reklam isteğini çocuklara uygun olarak işaretler ([Google açıklaması](https://support.google.com/adsense/answer/3248194?hl=en)). **Zorunlu adım:** reklam açılmadan önce bütün site Search Console'dan da aynı biçimde işaretlenir, çünkü kod içindeki işaretin oyun arası reklamlara uygulandığı doğrulanmadı. Bu ayar geliri düşürebilir ama korumayı bırakmadan değiştirilmemeli.
- ABD'nin COPPA kuralı genişledi ve uyum süresi 22 Nisan 2026'da doldu: biyometrik veriler kapsamda, çocuk verisini üçüncü kişilere vermek için ayrı ebeveyn izni gerekiyor ([özet](https://www.finnegan.com/en/insights/articles/coppas-amended-rule-is-now-in-full-effect-what-operators-need-to-know.html)).
- El noktaları cihazdan çıkmadığı için toplanmıyor. Online oyunda sunucuya yalnızca robotun yönü gider, hiçbir şey saklanmaz ([cevrimici.md](cevrimici.md)). Oyun sayacı yalnızca kimliksiz günlük toplam tutar ([istatistik.md](istatistik.md)). Yorumlar yalnızca büyüklere açıktır, ad istemez ve onaylanmadan görünmez ([yorumlar.md](yorumlar.md)). Üyelik, sıralama tablosu, sohbet ya da ziyaretçiyi tanıyan bir ölçüm eklenirse bu değerlendirme baştan yapılmalı.

## 5. Almanya'dan işletmek

- **Impressum zorunlu.** § 5 DDG ad, açık adres ve e-posta ister; varsa sicil kaydı ve USt-IdNr. ya da W-IdNr. de yazılır ([yasa](https://www.gesetze-im-internet.de/ddg/__5.html)). Sayfa hazır: `/impressum/`.
- **Gewerbe kaydı.** Düzenli reklam geliri hedefleniyorsa en geç ilk gelirle birlikte yapılmalı ([açıklama](https://www.gewerbeanmeldung.de/node/776)).
- **16 yaş.** Almanya'da 16 yaşından küçüklerin reklam çerezi izni için ebeveyn onayı gerekir. İzin kutusu bunu yazıyor ama yaşı doğrulamıyor. Bunun yeterli olup olmadığı avukata sorulmalı.
- **Marka.** İsim patentle değil marka tesciliyle korunur. DPMA'da çevrimiçi başvuru üç sınıfa kadar 290 € ([ücretler](https://www.dpma.de/service/gebuehren/gebuehren-fuer-marken)), bütün AB için EUIPO'da bir sınıf 850 €. DPMA benzer eski markaları kendisi araştırmaz, sahipleri üç ay içinde itiraz edebilir ([IHK Köln](https://www.ihk.de/koeln/hauptnavigation/recht-steuern/recht/markenrecht-5223920)). Aday sınıflar: 9 (oyun yazılımı), 41 (çevrimiçi oyun sunma), 35 (reklam).

## 6. Hesap sahibinin yapacakları

1. Alan adını almak.
2. Barındırma hesabını açıp depoyu bağlamak.
3. AdSense hesabını açmak, siteyi eklemek, ödeme ve vergi bilgisini girmek.
4. Impressum için posta kodu ve şehri bildirmek (ad, sokak ve e-posta girildi).
5. Gizlilik metinlerini bir avukata okutmak.
