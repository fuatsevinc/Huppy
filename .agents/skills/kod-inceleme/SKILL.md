---
name: kod-inceleme
description: Huppio'da bir pull request'i ya da biten kod değişikliğini birleştirmeden önce gözden geçir. Yalnızca resim, kapak ya da belge değiştiyse kullanma.
---

# Kod inceleme

Kodu yazan araç kendi varsayımlarını incelemeye de taşır. Bu yüzden önce testler, sonra okuma; "doğru görünüyor" kanıt değildir.

1. Farkı oku: `git fetch origin claude/project-thread-wfxere && git diff FETCH_HEAD...HEAD`. Yalnızca değişen satırı değil, onu çağıran yeri ve testini de oku.
2. AGENTS.md içindeki testlerin bu dalın son hâlinde geçtiğine bak. Kod değişmediyse yeniden çalıştırma.
3. Aşağıdakileri ara, sonra yaz.

## Ne aranır

- **İki yoldan biri unutulmuş.** Bu projede her şeyin eşi vardır: kamerayla ve kamerasız, dik ve yan ekran, üç boyutlu sahne ve açılamayınca düz çizim, site ve uygulama (`window.huppioApp`), canlı adres ve veritabanı bağlı olmayan deneme adresi. Değişiklik birinde yapıldıysa ötekine de bak.
- **Liste unutulmuş.** Yeni motor dosyası hem `src/data/catalog.js` hem `src/engine/player.js` içinde olmalı; ikincisi eksikse kural testleri geçer ama oyun açılmaz. Öteki listeler: `docs/yeni-oyun.md`.
- **Sessiz hata.** Boş `catch`, hatayı boş listeye ya da `null` değerine çeviren kod, cevabın `ok` olup olmadığına bakmayan `fetch`. Oyuncunun fark edeceği bir şey bozuluyorsa ekranda söylenmeli, en azından `console.error` yazılmalı. `play()`, ses açma ve yazı tipi beklemedeki boş `catch` bilerek öyledir.
- **Eski iş yenisini bozuyor.** `await` bitince oyuncu başka oyuna geçmiş, çıkmış ya da kameradan dokunmaya dönmüş olabilir. Beklemeden sonra durum yeniden denetlenmeli.
- **Geride kalan.** Oyundan çıkınca durmayan ses, kamera, mikrofon, zamanlayıcı; silinmeyen WebGL dokusu ya da geometrisi; her karede kurulan yeni nesne.
- **Gölgelenen ad.** `T` yazıların nesnesidir. Yazı kullanan yerde `T` adıyla yerel değişken açılmaz.
- **Yalnızca Chromium'da denenmiş.** Fuat iPhone kullanıyor. Safari'de farklı davranan ses, video, tam ekran ve paylaşma kodu denenmediyse raporda söylenir.

## Yazmadan önce

Her bulgu için dördü de "evet" olmalı, değilse bulguyu at:

1. Dosyayı ve satırı gösterebiliyor muyum?
2. Hangi girdide ya da durumda, ne bozuluyor, söyleyebiliyor muyum?
3. Çağıran yerde ya da testte zaten karşılanmıyor mu?
4. Önem derecesi savunulabilir mi?

Yazım biçimi, uzun satır, kısa değişken adı, tür eksikliği ve "şunu da düşünün" bulgu değildir; bu deponun biçemi böyledir. Hiç bulgu çıkmaması geçerli bir sonuçtur, boşluk doldurmak için bulgu üretme.

## Sonuç

Her bulgu tek satır: `dosya:satır`, ne zaman ne bozulur, önerilen düzeltme. Önce yayını durduranlar. Bulgu yoksa "Bulgu yok" ve neye bakılmadığı.

Gerçek bir hata düzeltilince, o hatayı yakalayan küçük bir test ekle ve düzeltmeden önceki kodda kaldığını gör. Hiç hata çıkmamış kod için test yazma.
