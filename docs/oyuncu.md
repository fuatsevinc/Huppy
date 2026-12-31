# Oyuncu kartı, puan ve bölümler

İsteyen oyuncu takma adla bir kart açar; oyunlarda kazandığı puan, yıldız ve geçtiği bölümler kartta birikir. Kart açmadan oynamak aynen sürer.

| Parça | Dosya |
|---|---|
| Kayıt, puan, seviye ve rozet kuralları | `src/scripts/oyuncu.js` |
| Bölümlü oyunların listesi ve hedefleri | `src/data/hedefler.js` |
| Kart sayfası (`/tr/oyuncu/`) | `src/pages/[lang]/oyuncu.astro`, `src/scripts/kart.js` |
| Üst menüdeki düğme, oyun sayfasındaki bölümler | `src/components/CardLink.astro`, `src/components/Stages.astro` |
| Oyun sonundaki kazanç kutusu | `src/components/Player.astro` (`#kazanc`), `src/engine/player.js` (`settle`) |
| Yazılar, on dilde | `src/i18n/oyuncu.js` |

- **Puan:** biten her tur 5, turdaki her yıldız 10, ilk kez alınan her yıldız 20, geçilen her bölüm 30 puan. Puanı sıfır kalan tur sayılmaz. Seviye n için toplam 50 · n · (n − 1) puan gerekir.
- **Bölümler:** puanı açık uçlu oyunların klasik sürümünde on hedef vardır, hedefler oyunun yıldız eşiklerinden hesaplanır. Oyun eklemek için kimliğini `STAGED` listesine yaz. Oynarken geçerli hedef `game.target`, bölüm numarası `game.stage` alanındadır.
- **Kardeşler:** bir cihazda en çok altı kart olur.
- **Sıralama:** dünya, ülke ve şehir tablosu ayrıdır, isteyen katılır ([rekor.md](rekor.md)). Karttaki takma ad oraya gitmez.
- **Çevrimiçi oyun:** takma ad ancak bir büyük izin verirse öbür oyunculara görünür ([cevrimici.md](cevrimici.md)).
- **Bilerek konmayanlar:** gün serisi, süresi dolan ödül, bildirim ve satın alınan puan. Avrupa Komisyonu'nun küçükleri koruma kılavuzu, aşırı kullanıma iten seri gibi özelliklerin kapalı olmasını önerir ([özet](https://www.taylorwessing.com/en/insights-and-events/insights/2025/07/rd-european-commission-guidelines-on-protection-of-minors-under-the-digital-services-act)); mikro ve küçük işletmeler kapsam dışıdır, yine de buna uyuyoruz.

## Neden sunucuda hesap yok

Kart yalnızca cihazın yerel deposundadır (`oyuncular`). Tek istisna, izin verilen takma adın çevrimiçi oyun odasına gitmesidir; orada da saklanmaz. Oyuncu kart açmadan hiçbir şey yazılmaz (§ 25 TDDDG, [yayin-ve-reklam.md](yayin-ve-reklam.md)).

Sunucuda hesap, başka cihazda devam etmeyi sağlar ama çocukların kişisel verisini saklamak demektir. Rızaya dayanan çevrimiçi hizmette 16 yaşından küçükler için ebeveyn onayı gerekir (DSGVO madde 8, [açıklama](https://www.dr-datenschutz.de/anforderungen-an-die-einwilligung-von-kindern-nach-der-dsgvo/)). "Üyelik yoktur" yayın ilkesi de değişir. Bu yüzden ancak Fuat karar verirse ve avukat bakarsa yapılır.
