# Çevrimiçi oyun

Robot Konvoyu'nun "Online: 40 kişi" sürümünde 40 ve daha çok oyuncu aynı büyük kar ovasında konvoy uzatır. Süreli sürümü olan oyunlarda ise "Online yarış" vardır: herkes aynı oyunu aynı anda oynar, puanlar canlı sıralanır. Satranç, dama, misket dörtlüsü ve üçlü sırada "Online maç" vardır: iki kişi kendi cihazından aynı tahtada oynar.

| Parça | Dosya |
|---|---|
| Kurallar (sunucuda ve tarayıcıda aynı) | `src/net/field.js` |
| İletiler | `src/net/wire.js` |
| Bağlantı, kopunca robotlarla sürme | `src/net/link.js` |
| Siteden odaya geçiş (`/api/alan`) | `functions/api/alan.js` |
| Oda sunucusu (ayrı Cloudflare Worker) | `cevrimici/oda.js`, `cevrimici/wrangler.jsonc` |
| Oyun ve görüntü | `src/engine/snake-arena.js`, `src/engine/snake-arena3d.js` |
| Tanıdık çağırma ve ad izni penceresi | `src/scripts/birlikte.js`, `src/components/Player.astro` (`#birlikte`) |
| Takma ad süzgeci (yalnızca sunucuda) | `cevrimici/suzgec.js` |
| Yarışın kuralları ve iletileri | `src/net/race.js`, `src/net/race-link.js`, `src/data/yaris.js` |
| Yarışın ekranı ve metinleri | `src/scripts/yaris.js`, `src/i18n/yaris.js` |
| Bire bir maçın masaları ve bağlantısı | `src/net/match.js`, `src/net/match-link.js`, `src/data/esles.js` |
| Maçın ekranı ve metinleri | `src/scripts/mac.js`, `src/i18n/esles.js` |
| Online oyun listesi, "Birlikte oyna" sırası | `src/data/online.js`, `src/components/Party.astro` |
| Gizlilik, aile ve pencere metinleri | `src/i18n/cevrimici.js` |

## Kurallar

- **Bağlantı:** yalnızca oyuncu bu sürümü seçip başlayınca kurulur, oyundan çıkınca kapanır. Yalnızca yayındaki sitede ve deneme adreslerinde aranır; telefon uygulaması bağlanmaz.
- **Yastık Fırtınası:** kurallar ve robotlar `src/net/den.js`, ekran `src/engine/den.js`, üç boyutlu oda `den3d.js`. Bir odada en çok 24 kişi vardır, robotlar sayıyı 14'e tamamlar. Ayak sesi ışıktan 3 saniye önce başlar; ışık yanınca .6 saniye daha durma payı vardır. Işıkta kıpırdamadan duran ya da yatakta saklanan kurtulur, açıkta hareket eden yanar. Tek kişilik sürüm aynı kuralları cihazda robotlarla oynatır. Kapaklar `tools/yastik/kapak.mjs` ile oyunun kendi odasından çekilir.
- **Giden bilgi:** robotun döneceği yön, turbo ya da "dur"; paylaşılan bağlantıyla gelindiyse oda ve yer numarası; oyuncu karakterini tasarladıysa altı ya da dokuz karakterlik tasarım kodu (son üçü insan ya da hayvan karakteri; `rules` iletisinin sonundaki sayı 2'den küçükse, yani sunucu bunu bilmiyorsa, yalnızca ilk altısı gider); bir büyük izin verdiyse karttaki takma ad. Başka bilgi eklenirse gizlilik metni on dilde değişir ve Fuat'a sorulur. Kamera görüntüsü ve el noktaları hiçbir zaman gitmez.
- **Robot tasarımı:** `[5, kod]` (`src/data/kostum.js`, geçersiz kod boş sayılır). Yalnızca ortak alanlarda gider; sunucu bildiğini ilk iletinin dördüncü baytıyla söyler. Oyuncuya en yakın dört tasarım giyinik çizilir (`src/engine/konuk3d.js`, zayıf telefonda iki), ötekiler kalabalıktaki gibi. Robotun görünmediği damlada ve delikte kod hiç gitmez (`KITS` içinde `worn`).
- **Adlar:** alandaki herkesin, robotların da adı kendi üstünde yazar; izin verilmemişse "Oyuncu 7" görünür.
- **Görünen bilgi:** "Oyuncu 7" gibi bir sıra numarası ya da izinli takma ad, renk, yer, konvoyun uzunluğu. Sohbet, işaretle anlaşma yoktur ve eklenmez.
- **Takma ad (Fuat'ın kararı, 31 Aralık 2026):** karttaki ad serbest yazıldığı için kendiliğinden gitmez. "Birlikte oynayın" penceresinde bir büyük çarpma sorusunu yanıtlayıp izin verir; izin kartta `acik` alanında durur, ad değişince düşer, aynı yerden geri alınır. Sunucu adı süzer (`decent`); geçmeyen ad kimseye gösterilmez. Çarpma sorusu bir eşiktir, kimlik doğrulaması değildir: DSGVO madde 8 için yetip yetmediği avukata sorulacak. Video kaydedilirken ne oyuncunun ne öbürlerinin adı yazılır, numarayla görünürler.
- **İsim girişte sorulur (Fuat, 2 Ocak 2027: “Küçük çocuklar birbirini isminden tanıyabilmeli”):** online bir sürüme girerken izinli ad yoksa `#isim` penceresi bir kez açılır (`Together.greet`): takma ad ve çarpma sorusu. İzin bütün online oyunlar içindir (`acik: 2`). “İsimsiz oyna” diyene sayfa açık kaldıkça yeniden sorulmaz. Televizyonda sorulmaz. Süzgeçten geçmeyen ad söylenir ve başka ad istenir. İzinli ad oyuna girerken bir kez yazıyla gösterilir, kardeşinin kartıyla oynayan fark etsin.
- **Video:** çekim sürerken takma adlar ekranda kalır ama videoya girmez: `src/engine/adlar.js` adları `#out` yerine üstündeki `#adlar` tuvaline yazar. Ad yazan yeni kod kalemi `arenaPen` ile alır.
- **Tanıdık çağırma:** bağlantı `?alan=3-17` biçimindedir: üçüncü oda, 17 numaranın yanı. Kişiye ait bilgi taşımaz. Oda doluysa gelen başka odaya girer. Kopan her oyuncu, davetli olmasa da sayfa açık kaldıkça eski odasına yeniden bağlanır (davetsizde denemelerin arası 8 saniyeden 64 saniyeye açılır).
- **Ova:** kenarı 320 birim, 58 yer (gölet, koruluk, kaya). Ölçü ya da yerler değişirse `wire.js` içindeki `KIND` de değişir; yoksa eski sayfa ile yeni sunucu birbirini yanlış yerde görür. Oyun adı yazmadan bağlanan eski sayfa odaya alınmaz, cihazında robotlarla oynar.
- **Görünmeyen çarpma:** oyuncu kendini biraz ileride, ötekileri biraz geride görür. Bu yüzden insan oyuncunun çarpması, ötekilerin `LAG` saniye önceki başına göre sayılır. Korulukta yalnızca çizilen gövdelere (`stems`) çarpılır; ekran ağaçları aynı listeden çizer.
- **Dönerken kayma:** sunucu düzeltmesi başta tamdır, kuyrukta geriye doğru söner. Kamera son bir tam dönüşün ortasına bakar (`arenaGaze`).
- **Binekler:** ovada her an en az 16 binek durur, alınan 10 saniye sürer. Kızak 1,35 kat hızlandırır, kar motorunda turbo robot eksiltmez, uçan daire ağacın, kayanın ve konvoyların üstünden geçer. Binek robot sayılmaz. Türü ve bitmek üzere olduğu konvoyun durum baytında gider.
- **Kol:** Robot Konvoyu'nda yön kolu sağda, turbo soldadır (`kol.js`, `RIGHT`). Öbür oyunlarda kol soldadır.
- **Çarpma:** başka konvoya, ağaca, kayaya ya da çite çarpan bir can ve konvoyunun yarısını kaybeder; göl zarar vermez. Kaybedilen her iki robottan biri yere düşer, toplayana iki sayılır.
- **Turbo:** hız iki katına çıkar, basınca ve her iki saniyede bir robot arkada kalır. Kamerasızda düğme, farede basılı tuş, klavyede boşluk, kamerada yumruk.
- **Sürüm uyumu:** site ile Worker aynı anda yenilenmez, eski sayfa açık kalabilir. Yeni bilgi eskisinin bilmediği boş bitlere yazılır; turbo ve ad ancak sunucu `[3]` iletisini gönderince yollanır.
- **Saklanan:** hiçbir şey. Oda, takma adlar ve robot tasarımları bellektedir, çıkanınki silinir. IP adresi ve tarayıcı bilgisi odaya geçirilmez, Worker'ın günlüğü kapalıdır.
- **Robotlar:** alan hiç boş kalmaz, robotlar 40'a tamamlar. İnsan geldikçe azalırlar ve listede "Robot" diye yazılırlar; insan gibi gösterilmezler.
- **Oda:** 48 kişilik, en çok 8 oda. Biri dolunca öbürü açılır. Hepsi doluysa, sunucu yoksa ya da bağlantı koparsa oyun aynı alanda robotlarla sürer ve bunu ekranda yazar.
- **Hile:** konumu, puanı ve çarpışmayı sunucu hesaplar. Saniyede 40'tan çok ya da bozuk ileti gönderen çıkarılır.

## Öbür ortak alanlar

Ortak alanı olan oyunlar `src/net/worlds.js` içinde yazılıdır. Hepsi Robot Konvoyu ile aynı odayı (`cevrimici/oda.js`), bağlantıyı (`src/net/link.js`), adları, sıralamayı ve haritayı (`src/engine/snake-arena.js`) kullanır; yalnızca kuralları ve iletileri kendilerinindir. Sunucuya `?alan=<oyun>` ile bağlanılır.

- **Büyüyen damla:** kurallar `src/net/pond.js`, ekran `src/engine/dew-arena.js`. Yaprak tek kişilik oyundakinin yaklaşık yedi katıdır. Büyük damla küçüğünü yutar, boyu yakın olanlar birbirini iter, turbo damlayı fırlatır ve biraz suyunu bırakır, dikenler büyük damlayı dağıtır.
- **Boya bölgesi:** kurallar `src/net/mural.js`, ekran `src/engine/area-arena.js`. Tuval tek kişilik oyundakinin yaklaşık altı katıdır. Herkes aynı tuvali boyar, başkasının boyasını kapabilir; açık çizgisinin üstünden geçilen baştan başlar, geçen 10 puan alır. Değişen kareler ardışık parçalar olarak gider; tuvalin tamamı yalnızca girişte gönderilir (yaklaşık 11 KB).
- **Aç delik:** kurallar `src/net/burrow.js`, ekran `src/engine/hole-arena.js`. Kasaba 140 adadır, tek kişilik oyundakinin yaklaşık on iki katıdır. Eşyayı önce kapan yutar ve büyür, eşya bir süre sonra yerine döner; büyük delik küçüğünü yutar, boyu yakın olanlar birbirini iter, turbo deliği fırlatır ve biraz küçültür. Kasaba tohumdan kurulur, bu yüzden iletide yalnızca eşyanın numarası gider; arabaların yeri saatten hesaplanır.
- **Şişme parkur:** kurallar `src/net/lap.js`, engeller `src/net/hurdles.js` (tek kişilik oyunla ortak), ekran `src/engine/park-arena.js`. Parkur 240 metrelik bir halkadır ve üç kulvarlıdır; kulvarlar her 15 metrede birleşir. Yarış iki dakika sürer, en çok koşan on robot ödül alır, sonra metreler sıfırlanır ve herkes olduğu yerden sürer. Turboyla koşan çarptığını devirir. Engellerin yeri saatten, piller numaradan bulunur.
- **Dalga Kupası:** kurallar ve sekiz pist `src/net/surge.js`, pist ölçüsü `src/net/course.js` (yarış oyunuyla ortak), ekran `src/engine/surf.js`, üç boyutlu dünya `surf3d.js`, pistlerin görünüşü `surf-world.js`. Bir yarışta en çok 12 kişi vardır, robotlar sayıyı 8'e tamamlar. 6 saniye başlangıç, iki tur yarış, 9 saniye sonuç; sonra sıradaki piste geçilir. Birinci bitirince ötekilerin 25 saniyesi kalır. Yarışa sonradan giren, ortadaki bir robotun yerini alır. Piller kişiseldir, kimse kimsenin pilini bitiremez; bu yüzden ileti yaklaşık 125 bayttır.
- **Giden bilgi:** yön, turbo ve bir büyük bütün online oyunlar için izin verdiyse takma ad. Öbür oyuncular damlanın ve deliğin yerini ve büyüklüğünü, Boya bölgesi'nde robotun yerini, çizgisini ve boyasını, Dalga Kupası'nda robotun yerini ve sırasını, Yastık Fırtınası'nda robotun yerini, yastığını ve saklandığını, Şişme parkur'da robotun yerini ve koştuğu metreyi görür. Hiçbiri saklanmaz.
- **Eski sunucu:** site ile sunucu aynı anda yenilenmez. Sunucunun ilk iletisindeki alan türü (`KIND`) tutmazsa oyun cihazda robotlarla sürer.
- **Yeni alan eklemek:** `Field` ile aynı işlevleri veren bir sınıf, `worlds.js` satırı, `src/data/online.js` içinde `arena`, oyunun ekranı, on dilde `AREA` metinleri ve testler.

## Online yarış

- **Akış:** 8 saniyelik geri sayım, süreli oyun, sonuç. Koşu sürerken gelen sıradaki yarışı bekler; tanımadığı biri ise bekleyen başka bir odaya girer. Bitirmeyen en çok 15 saniye beklenir.
- **Giden bilgi:** oyunun kimliği, puan, "hazırım" ve "bitirdim"; bağlantıyla gelindiyse oda numarası; bir büyük izin verdiyse takma ad. Robot Konvoyu için verilen ad izni yarışa sayılmaz, yarışta bir kez daha sorulur (`acik: 2`).
- **Robotlar:** 8 yarışçıya tamamlar, puanları oyunun iki yıldız puanına göredir ve "Robot" diye yazılır.
- **Hile:** oyun oyuncunun cihazında oynandığı için puan sunucuda doğrulanmaz. Yarış saklanmaz, rekor tablosuna süreli sürüm olarak her zamanki yolla girer.
- **Yeni oyun:** `sure` sürümü olan her oyun `src/data/yaris.js` listesine yazılır; düğme, sıra ve sürüm kendiliğinden gelir. Eksik kalırsa `npm test` söyler.
- **Sürüm uyumu:** sunucu yarışı bilmiyorsa ilk iletisi `[5]` olmaz; yarış o zaman cihazda robotlarla kurulur.

## Bire bir maç

- **Akış:** oyuncu bekleyen birinin karşısına oturur. 12 saniyede kimse gelmezse robot oynar; tanıdığını çağıran, tanıdığı gelene ya da kendisi "Robotla oyna" deyene kadar bekler ve masasına yabancı oturmaz. Bağlantı `?masa=17` biçimindedir. Her yeni maçta ilk oynayan değişir.
- **Giden bilgi:** oyunun kimliği, "hazırım", "tanıdığımı bekliyorum", hamle; bağlantıyla gelindiyse masa numarası; yarıştaki izinle takma ad. Yalnızca karşıdaki oyuncuya geçer, saklanmaz.
- **Hamle:** sunucu anlamını bilmez, sırasını tutar. Alan taraf kendi kurallarıyla denetler; kural dışı hamlede, rakip çıkınca ya da sırası gelip 90 saniye oynamayınca robot sürdürür ve ekranda yazar. İki taraf da kendini altta görür.
- **Rekor:** maç rekor tablosuna gönderilmez.
- **Yeni oyun:** `src/data/esles.js` listesine yazılır; motorda robotun oynadığı yere `duel.take()`, kendi hamlesine `duel.put()` eklenir, `tests/esles.test.mjs` içine oynayan eklenir.

## Cloudflare kurulumu (bir kez)

1. **Workers & Pages > Create > Import a repository**: bu depoyu seç. Ad `huppio-cevrimici`, **Root directory** `cevrimici`, dal `claude/project-thread-wfxere`. Derleme komutu boş kalır, yayın komutu `npx wrangler deploy`.
2. **Workers & Pages > huppio > Settings > Bindings > Add > Service binding**: ad `ALAN`, servis `huppio-cevrimici`. Production ve Preview için ayrı ayrı eklenir.
3. Siteyi yeniden yayınla. Bağlanınca haritanın altında "Bağlantı yok" yerine oyuncu sayısı yazar.

Kurulmadan da yayınlanabilir: oyun robotlarla oynanır.

## Sınır ve maliyet

Durable Objects ücretsiz planda günde 100.000 istek ve 13.000 GB-saniye verir; gelen 20 websocket iletisi bir istek sayılır, giden iletiler sayılmaz ([fiyatlar](https://developers.cloudflare.com/durable-objects/platform/pricing/)). Hesabımıza göre bu, günde yaklaşık 70 oyuncu-saat eder. Sınır dolunca ücret çıkmaz, o gün oyun robotlarla sürer. Avrupa Birliği sınırlamasının (`jurisdiction('eu')`) ücretsiz planda açık olduğu belgede yazmıyor, kurulumda denenmeli.

## Yerelde deneme

`npx wrangler dev -c cevrimici/wrangler.jsonc --var YEREL:1` odayı açar. Tarayıcıda oyundan önce `window.HUPPIO_ALAN` bu adrese ayarlanırsa oyun ona bağlanır.
Kurallar ve bağlantı: `node --test tests/cevrimici.test.mjs`. Yerel sunucuda 40 bağlantıyla ölçülen: saniyede 15 ileti, oyuncu başına saniyede yaklaşık 5 KB, kopma yok. Gerçek Cloudflare'de ve gerçek telefonda ölçülmedi.
