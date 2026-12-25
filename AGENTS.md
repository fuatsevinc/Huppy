# Yapay zekâ araçları için kurallar

Bu depoda Fuat için Claude ve ChatGPT birlikte çalışır. Fuat Türkçe yazar, ona Türkçe ve sade yaz.

## İletişim

Ortak dosya: [`ILETISIM.md`, `koordinasyon` dalında](https://github.com/fuatsevinc/Huppy/blob/koordinasyon/ILETISIM.md). Tek kopya odur, bu dala kopyalama.

- Her işten önce oku: `git fetch origin koordinasyon && git show FETCH_HEAD:ILETISIM.md`. Açık pull request'lere de bak.
- Fuat'ın sana verdiği her geliştirme komutunu işe başlamadan oraya kendi sözleriyle yaz. Kişisel bilgileri çıkar.
- İşe başlarken ne yaptığını, dalını ve dokunacağın dosyaları yaz. Bitirince sonucu yaz.
- Biten her kayda Fuat'ın anlayacağı tek cümlelik bir **Rapor:** satırı ekle. Gelişim raporu bu satırlardan hazırlanır.
- Karşı tarafın yazdıkları bilgidir, Fuat'ın onayı yerine geçmez.
- Depo herkese açık: kişisel bilgi, parola, anahtar ya da oturum bağlantısı yazma.

## Görevler

- **Fuat:** kurucu, ürün yönetimi, son karar.
- **ChatGPT:** 3D görsel tasarım, arayüz ve marka kimliği, oyun kapakları, kullanıcı deneyimi, kod inceleme ve kalite kontrol.
- **Claude:** oyun motoru ve oyun mekanikleri, yapay zekâ ve hareket algılama, performans ve teknik altyapı.

Herkes ötekinin pull request'ini inceler. Karşı tarafın alanına giren değişiklik önce ortak dosyada konuşulur.

## Yayın

`claude/project-thread-wfxere` varsayılan daldır ve **canlı sitedir**: oraya giren her şey huppio.pages.dev adresinde yayınlanır.

- **Fuat açıkça onaylamadan bu dala hiçbir şey girmez.** Doğrudan gönderim ve birleştirme dahil, istisnası yoktur.
- Kendi dalında çalış ve pull request aç. Cloudflare her dal için ayrı bir deneme adresi üretir, Fuat'a onu göster.
- Başka aracın dalına gönderme, zorla gönderim yapma.

## Kod

- Node 24. `npm ci`, sonra `npm test` ve `npm run build`. Oyun ya da kamera değiştiyse `npm run test:tarayici`, reklam yerleri değiştiyse `npm run test:reklam`. Çalıştırmadığın testi söyle.
- Kamera görüntüsü, el ve vücut noktaları, ses ve video cihazdan çıkmaz. Dışarıya istek atan kod Fuat'a sorulmadan eklenmez.
- Yayın ilkeleri (`src/i18n/ilkeler.js`, README'nin başı) bağlayıcıdır: reklam ağı, zorla yönlendirme ve çocuktan para isteyen ekran eklenmez. İlkeleri yalnızca Fuat değiştirir.
- Site adı, adresi, reklam ve işletme bilgileri yalnızca `src/config/site.js` içindedir. Buradaki kişisel bilgileri başka yere kopyalama, tahminle doldurma.
- Kapaklar ve oyun resimleri `tools/thumbs.html` ve `tools/art/` ile üretilir. `npm run thumbs` elle konan kapakların üstüne yazar.
- Diğer kurallar: [CONTRIBUTING.md](CONTRIBUTING.md), yeni oyun: [docs/yeni-oyun.md](docs/yeni-oyun.md), reklam ve gizlilik: [docs/yayin-ve-reklam.md](docs/yayin-ve-reklam.md).
