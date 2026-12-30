---
name: ceviri-denetimi
description: Huppio'da Türkçe metin değişince ya da yeni yazı veya dil eklenince öbür dillerin anlamca güncel kaldığını denetle.
---

# Çeviri denetimi

`npm test` eksik anahtarı, bozuk yer tutucuyu ve unutulan Türkçe yazıyı bulur. Şunları **bulamaz**: Türkçesi değişip çevirisi eski kalan cümle, yerine uymayan sözcük, düğmeye sığmayan yazı. Bu denetim onlar içindir. Kurallar: `docs/diller.md`.

1. **Listeyi çıkar.** `git fetch origin claude/project-thread-wfxere && git diff FETCH_HEAD...HEAD -- src/i18n`. Türkçesi değişen her anahtar için öbür dokuz dilde de değişiklik var mı? Yoksa çeviri eski kalmış olabilir; yalnızca yazım düzeltmesiyse gerekmez, bunu yaz.
2. **Yerini bul.** Anahtarı kodda ara. Düğme mi, başlık mı, ekran okuyucu yazısı mı, cümle parçası mı? `{n}` yerine ne geliyor, 1 olunca cümle doğru mu?
3. **Çevir.** Çocuğa ve ailesine seslenen kısa, sıcak dil. Aynı şey aynı dilde hep aynı sözcükle anılır; önce o dil dosyasında nasıl geçtiğine bak. "Huppio" çevrilmez. Başka oyunun ya da markanın adı yazılmaz.
4. **Yalnızca ilgili anahtarı değiştir.** Dosyayı baştan yazma, sırayı ve öbür çevirileri bozma.
5. **Ekranda gör.** Yazı bir düğmede ya da oyunun içindeyse 390×844 ve 844×390 ekranda en uzun dile (çoğu zaman Almanca) ve Japoncaya bak.
6. `npm test`.

Hukuki metinlerin (gizlilik, koşullar, çerez) çevirisi taslaktır; değiştiyse raporda ayrıca söyle.

Sonuç: değişen anahtarlar, emin olunmayan cümleler, ekranda bakılan diller.
