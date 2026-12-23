# Huppio uygulaması (Android ve iOS)

Site ve uygulama aynı kaynaktan çıkar. `hazirla.mjs` siteyi `PUBLIC_UYGULAMA=1` ile derler, bağlantıları internetsiz çalışacak hale getirir ve `www/` klasörüne koyar. Capacitor bunu Android ve iOS uygulamasının içine alır. Uygulama hiçbir adrese istek atmaz.

## Komutlar

Node 24 gerekir. Önce kökte `npm ci`, sonra burada `npm ci`.

- `npm run hazirla`: uygulamanın içeriğini yeniler. Yeni oyun canlıya çıkınca bunu çalıştırıp yeni sürüm yüklemek yeter.
- `npm run simge`: simgeleri `public/favicon.svg` dosyasından üretir.
- `node magaza.mjs klasör`: mağaza ekran görüntülerini üretir.

Derleme ve sanal telefon denemeleri GitHub'da `Uygulama` iş akışında yapılır. Çıkan `android` paketinde deneme APK'sı ve imzasız AAB vardır.

## Yeni sürüm

1. `package.json` içinde `version`, iOS için `project.pbxproj` içinde `MARKETING_VERSION` değerini artır.
2. İş akışı geçince AAB'yi yükleme anahtarıyla imzala: `jarsigner -keystore … app-release.aab huppio`. Anahtar ve parolası depoya konmaz, Fuat'tadır.
3. Android derleme numarası iş akışının sıra numarasıdır, kendiliğinden artar.

iOS'ta mağazaya gönderme adımı henüz yok: Apple hesabı ve App Store Connect anahtarı gerekir.

## Kurallar

- Uygulama kimliği `com.huppio.app` yayından sonra değişmez.
- Reklam açılırsa (`ADS.publisherId`) `hazirla.mjs` durur. AdSense uygulamada kullanılamaz ve mağaza formları "reklam yok, veri toplanmıyor" diyor.
- Dışarı giden bağlantı uygulamaya girmez: çocuk oyundan çıkmasın.
- Uygulamaya özel yazılar `src/i18n/uygulama.js`, telefon tarafı kodu `HuppioPlugin.java` ve `HuppioPlugin.swift` içindedir.
