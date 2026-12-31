---
name: dugme-denetimi
description: Huppio'da bir düğme ya da ekran beklendiği gibi davranmıyor ama tek tek işlevler doğru görünüyorsa, ya da player.js durum akışı değiştiyse, tıklamayı baştan sona izle.
---

# Düğme denetimi

Tek tek doğru çalışan işlevler birbirinin işini geri alabilir. Örnek: ilk çağrı ekranı açar, ikinci çağrı yan etkisiyle kapatır; düğme "hiçbir şey yapmaz".

Yalnızca şikâyet edilen ya da değişen düğmeleri izle. Bütün siteyi tarama.

1. **Durumu yaz.** Dosyadaki ortak değişkenleri ve onları değiştiren işlevleri çıkar. `src/engine/player.js` için: `mode`, `game`, `running`, `menuOpen`, `choosing`, `waiting`, `loading`, `trouble`, `look`, `touch`, `stream`, `rec`, `clip`. Her işlev neyi kurar, neyi sıfırlar? Kendisine ait olmayanı sıfırlayanı işaretle.
2. **Düğmeyi izle.** `onclick` içindeki çağrıları sırayla yürüt, her adımdan sonra durumu yaz.
3. **Karşılaştır.** Son durum düğmenin yazısının söz verdiği şey mi?

## Hata kalıpları

- Sonraki çağrı öncekini geri alıyor.
- İki bekleyen iş farklı sırada bitince sonuç değişiyor.
- Bekleme sırasında oyuncu başka oyuna geçti, sonuç yanlış oyuna yazılıyor.
- Koşul bu noktada hiç doğru olamıyor, asıl iş yapılmıyor.
- `disabled` ya da `hidden` yapılan şey hata yolunda geri açılmıyor.
- Aynı düğmeye iki kez basılınca iş iki kez yapılıyor.

## Araya giren durumlar

Şüpheli düğmeyi bunlarla birlikte de izle: kayıt sürerken, menü ya da sürüm seçimi açıkken, dosya inerken, kamera kesilince, sekme gizlenip dönünce, ekran dönünce, televizyon kumandasında Geri tuşuyla.

## Sonuç

Koddan okunan hata bir tahmindir. `tests/browser.mjs` içine yalnızca o adımları yapan bir deneme yaz, kaldığını gör, düzelt, geçtiğini gör: `node tests/browser.mjs <denemenin adından bir parça>`.

Rapor: düğme, adımlar, beklenen, olan, düzeltme.
