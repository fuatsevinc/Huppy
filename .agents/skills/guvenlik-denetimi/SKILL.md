---
name: guvenlik-denetimi
description: Huppio'da functions/, src/server/, form, yorum, ödeme, çerez ya da dışarıya istek atan kod eklenince veya değişince güvenlik ve çocuk gizliliğini denetle.
---

# Güvenlik ve gizlilik denetimi

Site çocuklar içindir, depo herkese açıktır. Aşağıdakileri değişen dosyalarda denetle. Uymayan madde yayını durdurur; paket uyarısı yalnızca siteye ya da sunucuya ulaşıyorsa.

**Sunucu ucu (`functions/api/`)**
- POST isteği `Origin` başlığını denetler, robotları geri çevirir. `functions/api/yorum.js` örnektir.
- Gövdenin boyu hem `content-length` ile hem okunduktan sonra sınırlanır; başlık yalan söyleyebilir.
- Gelen her alan tür, uzunluk ve izin verilen değerler listesiyle denetlenir. Nesnede ararken `Object.hasOwn` kullanılır. Tarayıcıdaki denetim yetmez, sunucuda aynısı vardır.
- SQL yalnızca `?` yer tutucularıyla. Metne yalnızca koddaki sabitler gömülür.
- Tablonun büyümesi sınırlıdır: en çok satır, silinme günü.
- Hata cevabı iç ayrıntıyı vermez, ayrıntı `console.error` ile yazılır.

**Yönetici sayfası (`functions/istatistik/`)**
- GET ve POST ikisi de önce `guard` çağırır. POST ayrıca `Origin` denetler, çünkü tarayıcı parolayı kendiliğinden ekler.
- Ekrana yazılan her değer `esc` içinden geçer.

**Sayfa**
- Kullanıcı yazısı `textContent` ile yazılır, `innerHTML` ile değil.
- Adres alanı yalnızca `http` ve `https` kabul eder. Yeni sekmede açılan bağlantıda `rel="noopener noreferrer"` vardır.

**Çocuk ve gizlilik**
- Kamera görüntüsü, el, yüz ve vücut noktaları, ses ve video hiçbir isteğin içinde yoktur.
- Yeni dış adres, çerez ya da cihazda saklanan yeni bilgi Fuat'a sorulmadan eklenmez; onaylanırsa gizlilik ve çerez metni aynı pull request'te, on dilde değişir.
- Saklanan bilgi gizlilik metninde yazandan fazla değildir. Metinde yazan silme süresi kodda gerçekten uygulanır.
- Video paylaşma ve yorum yazma, büyüklere sorulan çarpma sorusunun arkasındadır. Bu soru bir eşiktir, güvenlik önlemi sayılmaz. Çocuktan para isteyen ekran eklenmez.

**Depo**
- Farkta parola, anahtar, e-posta, özel bağlantı ya da kişisel bilgi yoktur. Bulursan değeri rapora yazma, yalnızca dosyayı ve satırı söyle. Gönderilmiş bir anahtar silinmekle kurtulmaz, yenilenir.
- `package.json` değiştiyse yeni paket gerçekten gerekli mi, `npm audit --omit=dev` yeni bir uyarı veriyor mu? Yalnızca derlemede çalışan paketin uyarısı (ör. Astro'nun `svgo` zinciri) ziyaretçiye ulaşmaz. `npm audit fix --force` çalıştırma, Astro'yu eski sürüme indirir.

Canlı siteye saldırı denemesi yapma; denemeler yerelde, `node:sqlite` ile kurulan veritabanında yapılır (`tests/yorum.test.mjs`).

Sonuç: `dosya:satır`, kim neyi yapabilir, düzeltme. Bulgu yoksa bunu ve denetlenen dosyaları yaz.
