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

## Robotunu tasarla

Oyuncu kartında robotunun renklerini seçer, onu giydirir. Tasarım bütün oyunlarda maskotun yerine görünür.

| Parça | Dosya |
|---|---|
| Parça listeleri, fiyatlar, hazır kostümler, tasarım kodu | `src/data/kostum.js` |
| Üç boyutlu parçalar | `src/engine/kostum3d.js` |
| Tasarım ekranı, küçük resimler, oyunlar için resimler | `src/engine/atolye3d.js`, `src/scripts/kart.js` |
| Kartın altındaki kıyafet mağazasının resimleri | `tools/kostum/resim.mjs` → `public/kostum/` |
| Resimlerin cihazda saklanması | `src/scripts/robotum.js` |
| Yazılar, on dilde | `src/i18n/kostum.js` |

- **Puanla alınır:** harcanabilen puan = toplam puan − harcanan. Seviye ve rozet toplam puana baktığı için alışverişle düşmez. Gerçek para, rastgele kutu, süreli indirim yoktur ve eklenmez. Renkler, kasket, bere ve atkı bedavadır.
- **Mağaza:** hazır kostümler kartın hemen altında resmi, fiyatı ve kilidiyle durur; dokununca tasarım ekranı o kostümle açılır. Oyun sonundaki puan kutusu, yalnızca o turun puanıyla yeni bir parça alınabilir olduysa mağazayı gösterir (`fresh`).
- **Uzaktan tanınma:** her kıyafet gövdeyle birlikte kolları, bacakları, elleri ve ayakları da boyar (`kostum3d.js`, `SKIN`), yeni başlıklar kafayı arkadan da sarar (`hood`). Çocuklar online oyunda birbirini arkadan ve uzaktan tanımalı.
- **Seviyeler:** her kıyafet ve ekipmanın bir seviyesi vardır (`kostum.js`, üçüncü sayı). Oyuncu o seviyeye gelmeden kilitlidir, puanı yetse de alınmaz. Fiyat, o seviyeye yeni gelen ve puanını harcamamış oyuncunun alabileceği kadardır. En üstte 8. seviyede ejderha kanadı ve taç, 10. seviyede (4.500 puan) altın zırh vardır. Kostüm yalnızca görünüştür, oyunda üstünlük vermez.
- **Karakterler:** oyuncu robot yerine 10 insan ya da 14 hayvandan birini seçebilir (kartın altındaki "Kim olmak istersin?"). Hepsi bedavadır, varsayılan robottur. Kafanın ölçüsü robotunkiyle aynıdır, bu yüzden bütün kostümler hepsine oturur. Yeni karakter: `kostum.js` içinde `PEOPLE` ya da `ANIMALS` sonuna değil, `WHO` listesinin sonuna gelecek biçimde ekle (kodlar sıraya bağlıdır), `CAST` satırı, `karakter3d.js` içine aynı adlı çizim, on dilde `who` adı, sonra `node tools/kostum/resim.mjs`. Gerçek bir kişiye ya da bilinen bir çizgi karaktere benzetme.
- **Tasarım kodu:** altı karakter (gövde, renk, ışık, baş, kıyafet, sırt); insan ve hayvanda üç karakter daha (karakter, ten ya da tüy, saç). İnsanda gövde pantolonun, renk tişörtün, ışık gözün rengidir. Kartlarda saklandığı için listelere yalnızca sona eklenir. Yeni parça: `kostum.js` listesine satır, `kostum3d.js` içine aynı adlı işlev, `src/i18n/kostum.js` içine on dilde ad; kıyafetse `SKIN` satırı. Yeni hazır kostümde `node tools/kostum/resim.mjs` çalıştır.
- **Üç boyutlu oyunda:** `new Maskot()` ve `dressed()` seçili karttaki karakteri verir. Rakip, hırsız ya da kalabalık için `new Maskot('')` yaz, yoksa o da oyuncunun kostümünü giyer. Oyun robota kendi şapkasını ya da sırt eşyasını takıyorsa önce `man.bare('bas')` ya da `man.bare('sirt')` çağır.
- **Düz çizimli oyunda:** `robot-*` ve `maskot-cocuk` resimlerinin yerine kaydederken bir kez çizilen resimler gelir. Tarayıcı bunları silerse oyun bildiğimiz maskotu gösterir. Hava nasıl? oyununda giysileri oyun giydirdiği için robot hep sadedir.

## Neden sunucuda hesap yok

Kart yalnızca cihazın yerel deposundadır (`oyuncular`). Tek istisna, izin verilen takma adın çevrimiçi oyun odasına gitmesidir; orada da saklanmaz. Oyuncu kart açmadan hiçbir şey yazılmaz (§ 25 TDDDG, [yayin-ve-reklam.md](yayin-ve-reklam.md)).

Sunucuda hesap, başka cihazda devam etmeyi sağlar ama çocukların kişisel verisini saklamak demektir. Rızaya dayanan çevrimiçi hizmette 16 yaşından küçükler için ebeveyn onayı gerekir (DSGVO madde 8, [açıklama](https://www.dr-datenschutz.de/anforderungen-an-die-einwilligung-von-kindern-nach-der-dsgvo/)). "Üyelik yoktur" yayın ilkesi de değişir. Bu yüzden ancak Fuat karar verirse ve avukat bakarsa yapılır.
