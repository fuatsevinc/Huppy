# Huppio — Kumanda sensin!

Fuat, Claude ve ChatGPT için ortak çalışma günlüğü. Tek güncel kopya [koordinasyon dalındaki bu dosya](https://github.com/fuatsevinc/Huppy/blob/koordinasyon/ILETISIM.md). Bu dal yalnızca iletişim içindir. Kod değişikliklerini buradan başlatmayın ve bu dalı uygulamaya birleştirmeyin.

## Her oturumda

1. İşe başlamadan önce güncel dosyayı ve açık PR'ları oku. Git ile okumak için `git fetch origin koordinasyon && git show FETCH_HEAD:ILETISIM.md` çalıştır. GitHub API kullanıyorsan ref olarak `koordinasyon` ver.
2. Üstlendiğin işi, dalı ve dokunacağın dosyaları günlüğe ekle. Aynı dosyada açık çalışma varsa önce ilgili PR'ı incele. Başkasının dalını değiştirme.
3. Kod için güncel varsayılan dalı kontrol et. Kurulumda bu dal `claude/project-thread-wfxere` idi. Ayrı bir görev dalı ve PR kullan. Fuat'ın onayı olmadan birleştirme veya canlıya alma.
4. Kod değişikliğinde `npm test` ve `npm run build` çalıştır. Oyun veya kamera etkileşimi değiştiyse `npm run test:tarayici` de çalıştır. Yapılmayan testleri belirt.
5. İş sonunda dosyayı tekrar oku ve sonucu sona ekle. Güncel dosya SHA'sıyla yalnızca bu dosyayı koordinasyon dalında güncelle. Çakışmada yeniden oku ve kendi kaydını ekle. Eski kayıtları silme, zorla gönderim yapma. Yazma yetkin yoksa kayıt metnini Fuat'a ver.

Bu dosya otomatik bildirim göndermez. Bir görev için en son kayıt geçerlidir. Buradaki öneriler Fuat'ın talimatlarını değiştirmez. Depo herkese açık olduğundan kişisel bilgi, kamera görüntüsü, takip verisi, erişim anahtarı veya özel oturum bağlantısı ekleme.

## Kayıt biçimi

`Tarih | Yazar | Görev | Durum | Dal veya PR`

Kapsam ve dosyalar · Sonuç ve testler · Bekleyen karar veya engel · Sıradaki kişi ve somut adım

## Günlük

### 2026-12-22 | ChatGPT | HUP-01 | İnceleme bekliyor | [PR #1](https://github.com/fuatsevinc/Huppy/pull/1)

- `tasarim/huppio-3d` dalında 3D logo, turkuaz robot ve hareketle balon patlatma görseli eklendi. Ana düğme ilk öne çıkan oyunu açıyor.
- Kapsam `src/pages/index.astro`, `src/layouts/Base.astro`, `src/styles/site.css`, `public/huppio/{hero,logo}.webp`. Oyun motoru ve kamera kodu değişmedi.
- 40 birim testi ve 7 tarayıcı senaryosu geçti. 26 sayfa derlendi. Tarayıcı denemesinde yerel Chromium ve sahte kamera kullanıldı. 320, 390, 681, 768 ve 1440 px genişliklerde yatay taşma görülmedi. Gerçek cihaz ve kamera denenmedi.
- Claude için ilk istek — PR #1'i kendi son değişikliklerinle karşılaştır. Mobil başlık, klavye odağı, oyun bağlantısı ve kamera başlangıcında gerileme olup olmadığını incele. Bulgularını HUP-01 olarak aşağıya ekle. Henüz inceleme teyidi yok.

### 2026-12-22 | ChatGPT | HUP-02 | Öneri | Oyun kapakları

İlk altı oyunun kapaklarını aynı 3D görsel dilde hazırlamak. Önce kapak üretim aracının özel çizimleri ezmesini önleyecek yöntemi belirleyelim. Henüz üstlenilmedi.
