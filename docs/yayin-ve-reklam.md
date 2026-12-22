# Yayınlama, reklam ve gizlilik

Kurallar 22 Aralık 2026'da okunan kaynaklara dayanır. Bu belge hukuki görüş değildir; reklam açılmadan önce gizlilik metinlerini bir avukat okumalı.

## 1. Yayınlama

Site düz dosyalardan oluşur. Önerilen yer Cloudflare Pages: depoyu bağla, komut `npm run build`, çıktı klasörü `dist`. Dosya başına sınırı 25 MiB, bizim en büyük dosyamız 11 MB ([sınırlar](https://developers.cloudflare.com/pages/platform/limits)). `public/_headers` dosyasını kendiliğinden kullanır.

GitHub Pages kullanılmamalı: çevrimiçi iş yürütmek için izin vermiyor ve ayda 100 GB esnek trafik sınırı var ([kaynak](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Her yeni oyuncu yaklaşık 19 MB indirdiği için bu sınır kabaca 5.000 yeni oyuncuda dolar.

Yayından önce `src/config/site.js` içinde `SITE.url`, `LEGAL.owner` ve `LEGAL.email` doldurulur, sonra `npm run yayin-kontrol` çalıştırılır.

## 2. Reklam

| Reklam | Nerede | Ne gerekiyor |
|---|---|---|
| Sayfa içi | Ana sayfada bölüm arası, oyun sayfasında anlatımın yanı | Onaylı AdSense hesabı, `publisherId` ve `slots` |
| Oyun arası tam ekran | "Tekrar oyna" ya da başka oyuna geçerken, en sık 3 dakikada bir | Ayrıca [H5 Games Ads başvurusu](https://developers.google.com/ad-placement/docs/signup) ve onayı, sonra `h5Games: true` |

- H5 başvurusu onaylı bir AdSense hesabı ister ve kabul garantisi yoktur.
- Oyun oynanırken reklam çıkmaz. Google tam ekran reklamı yalnızca doğal geçişlerde kabul ediyor ([kural](https://support.google.com/adsense/answer/9959170?hl=en)).
- `ads.txt` kimlik girilince kendiliğinden dolar.
- Reklam yerlerini hesap olmadan görmek için: `PUBLIC_REKLAM_ONIZLEME=1 npm run dev`.
- Televizyon sayfasında reklam yoktur.

## 3. Çerez izni

Ziyaretçi "Kabul et" demeden Google'a hiçbir istek gitmez. İki düğme aynı görünür, seçim sayfanın altından değiştirilebilir. KVKK rehberi reklam çerezleri için açık rıza ve eşit görünen kabul ve ret düğmeleri istiyor ([rehber](https://kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber)).

Avrupa Ekonomik Alanı, Birleşik Krallık ve İsviçre'de **kişiselleştirilmiş** reklam için Google onaylı bir izin aracı şart ([kural](https://support.google.com/adsense/answer/13554116?hl=en)). Biz kişiselleştirilmemiş reklam istiyoruz; bu trafik için reklam yine çıkabilir ama garanti değildir. Bu ülkeler önemli hale gelirse AdSense panelindeki "Gizlilik ve mesajlaşma" aracı açılmalı.

## 4. Çocuklar

Siteyi çocuklar da kullanabilir. Bu yüzden:

- `ageTreatment: 1` her reklam isteğini çocuklara uygun olarak işaretler ([Google açıklaması](https://support.google.com/adsense/answer/3248194?hl=en)). Site, Search Console'dan da aynı biçimde işaretlenmeli. Bu ayar geliri düşürebilir ama korumayı bırakmadan değiştirilmemeli.
- ABD'nin COPPA kuralı genişledi ve uyum süresi 22 Nisan 2026'da doldu: biyometrik veriler kapsamda, çocuk verisini üçüncü kişilere vermek için ayrı ebeveyn izni gerekiyor ([özet](https://www.finnegan.com/en/insights/articles/coppas-amended-rule-is-now-in-full-effect-what-operators-need-to-know.html)).
- El noktaları cihazdan çıkmadığı için toplanmıyor. Üyelik, sıralama tablosu, sohbet ya da ölçüm eklenirse bu değerlendirme baştan yapılmalı.

## 5. Hesap sahibinin yapacakları

1. Alan adını almak.
2. Barındırma hesabını açıp depoyu bağlamak.
3. AdSense hesabını açmak, siteyi eklemek, ödeme ve vergi bilgisini girmek.
4. İşletenin adını ve iletişim adresini belirlemek.
5. Gizlilik metinlerini bir avukata okutmak.
