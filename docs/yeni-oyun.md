# Yeni oyun ekleme

Bir oyun dört parçadan oluşur. Örnek: `kaleci`.

1. **Tanım.** `src/engine/more.js` içindeki `GAMES.push(...)` listesine ekle:
   `{ id: 'keeper', icon: 'top', lives: 3 }`.
   `time` süreli, `lives` canlı, `free` serbest oyundur. `tips: true` parmak uçlarını sarı noktayla gösterir.
2. **Kural.** `Game.prototype` nesnesine `keeper(dt, hands)` yöntemi ekle. `dt` saniyedir. Her elde `l` şimdiki, `p` önceki 21 nokta, `hs` el boyu, `c` avuç ortasıdır. Ölçüleri piksel değil `this.U` (ekranın kısa kenarı) cinsinden yaz. Puan `this.gain()`, can kaybı `this.lose()`, ses `this.say()`, peş peşe isabet `this.streak(x, y)`. Alana vuruş `this.strikes()` ile bulunur. Elin görünmesini bekleme, geri sayım ve sonuç ekranı kendiliğinden çalışır; yıldız eşiklerini `src/engine/games.js` içindeki `STARS` listesine yaz.
3. **Çizim.** Gerekirse `keeperDraw(x)`. `this.items` listesindekiler kendiliğinden çizilir. Yeni resim `tools/art/props.js` içindeki `PROPS` listesinde 3B kurulur (200 birimlik kare, yarıçap 80), adı `SPRITES` listesine eklenir, `npm run thumbs -- ad` ile üretilir.
4. **Sayfa.** `src/data/catalog.js` içine adresi, bölümü ve rengi, `src/i18n/diller/` içindeki her dile adı, kısa açıklamayı ve anlatımı (`games`) ekle. Oyun içi yazılar `play` bölümündedir, kodda `T.anahtar` diye kullanılır. Kapağı `tools/art/scenes.js` içindeki `ART` listesine ekle ve `npm run thumbs -- kimlik` çalıştır.

**Kamerasız oynama** her oyunda zorunludur (Fuat'ın kararı, testi var). Kimliği `src/engine/touch.js` içindeki `TOUCH` listesine, kısa anlatımı her dilde `play.touch` içine ekle. Dokunuş çoğu oyunda el ya da beden noktasına kendiliğinden çevrilir. Çalgılar için `src/engine/handsfree.js`, tuval için `src/engine/studio.js` örnektir.

**Vücut oyunu** için tanıma `body: true` yaz ve `src/engine/body.js` içine ekle. `hands` boş gelir; 33 nokta `this.body.p`, boy birimi `this.S`, ayakta duruş ölçüsü `this.base` içindedir. Oyuncu tam görünmeden kural çalışmaz.

**Sürümlü oyun** için tanıma `modes: [{ id: 'serbest' }, { id: 'jingle', song: 'jingle' }]`, istersen üst sıra için `kinds` yaz. Adları her dilde `play.versions.<oyun>` ve `play.songs` içindedir. Oyunda `this.mode` ve `this.kind` ile okunur, rekor sürüme göre tutulur. Ezgiler `src/engine/music.js` içindeki `SONGS` listesindedir; yalnızca telifi bitmiş ya da bize ait ezgi ekle.

**Elde tutulan çalgı** için `held: true, music: true` yaz, modeli `src/engine/stage3d.js` içindeki `MODELS` listesine ekle. Video çekerken bütün oyunlarda ortam sesi de kaydedilir; yankı engelleme hoparlörden çıkan sesi mikrofondan siler. Her yeni oyundan sonra `npm run test:video -- kimlik` ile videoyu dene.

**Kendi üç boyutlu sahnesi olan oyun** için tanıma `load: kök => import('./sahne.js').then(m => m.open(kök))` yaz. Sahne oyun ilk açılırken iner, çizimde `this.view.scene` ile kullanılır, açılamazsa boştur ve oyun düz çizimle sürmelidir. Başka oyuna geçilince `sleep()` çağrılır, büyük resimleri orada bırak. Örnek: `src/engine/germs3d.js`; elin resimleri `tools/el/` ile üretilir.

**Hızlı açılış.** Oyun ekranı yalnızca o oyunun resimlerini bekler, takip dosyaları arkada iner. Oyunda kullandığın her resmi tanımdaki `art` listesine yaz; simge, `yıldız` ve `el` kendiliğinden gelir. Listede olmayan resim ilk kullanıldığında iner, o ana kadar yerinde renkli daire görünür.

**Sıra.** Yeni oyunun kimliğini `src/data/yeni.js` içindeki `ADDED` listesinin **başına** yaz: en yeni on iki oyun her listede öne geçer, "Yeni" etiketi alır ve ana sayfada kendi şeridinde durur. Tutacak oyunlar `src/data/catalog.js` içindeki `FEATURED` listesidir; yeterince oynanma sayılınca başlarına en çok oynananlar geçer ([istatistik.md](istatistik.md)). Online oyunlar `src/data/online.js` listesinden kendiliğinden öne gelir. Üçünü karıştıran kural: `src/data/populer.js`.

Sayfa, menü, site haritası ve kural testi kendiliğinden oluşur. Eksik içerik `npm test` ve `npm run build` sırasında hata verir.

Oyunun arama kutusuna yazılan adını `src/i18n/aramalar.js` içine bütün dillerde ekle (ör. "Balon patlatma oyunu"). Başlıkta ve sayfada görünür. Başka bir oyunun ya da markanın adını yazma. Oyun hayvan, uzay, spor, yarış, macera, harf ve kelime, yaratıcı, matematik, fen, zekâ ya da aynı ekranda iki kişilikse kimliğini `src/i18n/bolumler.js` içindeki uygun `pick` listesine de ekle.

## Yakından bak

Üç boyutlu resmi olan nesneler büyütülüp elle çevrilebilir (`src/engine/closeup.js`). Oyunda bunu açmak için `<kimlik>Closeups()` yöntemi yeter: o anda bakılabilecek nesnelerin listesini döndürür, `[{ name: 'h-kopek', label: 'Köpek' }]`. `name`, `tools/art/props.js` içindeki resim adıdır; `label` boş kalabilir. Bakmak cevabı ele verecekse boş liste döndür. Liste doluysa büyüteç düğmesi kendiliğinden çıkar, bakarken oyun bekler. Oyun doğrudan bir nesneyi açmak isterse `this.look = 'h-kopek'` yazar.

## Hayvan hikâyeleri

Sincabın hikâyeleri gibi oyunların hepsi aynı motoru kullanır: kurallar `src/engine/wild.js`, üç boyutlu görüntü `src/engine/wild3d.js`, hayvanların listesi `src/engine/wild-animals.js`. Her hayvanda on hikâye vardır, numaraları 1-1'den 2-5'e gider. Hikâye bitince sıradaki kendiliğinden gelir, canlar biterse avcı yakalar ve yalnızca o hikâye baştan başlar.

Yeni hayvan için:

1. `wild-animals.js` içindeki `ANIMALS` listesine resimlerini ve on hikâyesini yaz. `kind` oynanıştır (topla, kaç, atla, bul, koru, kur, fırtına, kaz, saklan, son, yakala, tünel, çit, kıvrıl, balık, ulu, kuyruk, kukre, sula), `air` hava ve mevsimdir; akşam ve geceler gündüz resimlerini boyar, yeni resim istemez. `place` yerdir: `yer` (orman), `dal`, `cayir` (açık, çiçekli) ya da `tunel` (yer altı). `how` oynanışın yazısını, `sense: 'ses'` karın altını koklamayı dinlemeye değiştirir.
2. Hikâyelerin başını ve sonunu on dilde `src/i18n/yaban/<dosya>.js` içine, adlarını `play.versions.<kimlik>` içine ekle. Yazılar yalnızca o oyun açılınca iner.
3. Sayfa, arama adı, dokunma yazısı, kart ve kapak öbür oyunlardaki gibidir. Dokunma listelerine kendiliğinden girer.
4. Resimler Blender ile üretilir: `pip install bpy scikit-image scipy pillow`, sonra `python3 tools/yaban/yap.py [ad ...]`. Çıktı `public/yaban` içine gider. Var olan resim değişirse `wild3d.js` içindeki `?v=` sayısını artır.

Kamera hayvanın arkasındadır (`run: true`): hayvan bütün bedeniyle koşar, zıplar. On iki koşu karesini `python3 tools/yaban/kos.py <ad> 12 400 <klasör>` çizer, `python3 tools/yaban/kos_paketle.py <klasör> <ad>` tek dosyaya dizer (`kos-<ad>.webp`). Yeni hayvanın ölçüleri `kos.py` içindeki `KINDS` listesine yazılır.

Üstteki sayaç toplanan şeyin resmini ve hedefini gösterir (`wildIcon`, `goal`). Yiyecek toplanan hikâyeler `wild.js` içindeki `FEAST` listesindedir; orada yalnızca yiyecek sayılır. Yola `wildHunter` avcı koyar: `hunters` listesinden biri, gökte ve denizde `hawk` ya da `flier`. Avcıya çarpan can yitirir, 1-1'de de. Can bitince beş saniyelik, kansız yakalanma sahnesi oynar (`wild.js` `wildCaught`, `wild3d.js` `caught`), sonra hikâye baştan başlar. Kuşun kapamayacağı kadar ağır hayvana `heavy: true` yaz.

Her hikâyenin sonunda `src/engine/wild-end.js` on üç saniyelik bir sahne oynatır: anne ya da baba yuvaya yürür, topladığını yavrularına verir, sonra sarılırlar. Gerekenler: `<ad>-yuva`, `<ad>-yemek` ve `<ad>-kucak` resimleri (1536×1024), bunlardaki yüzlerin yeri (`cubs`, `eyes`, `feed`, `hug`, `feedEyes`) ve yürüme kareleri (`kos.py <ad> 8 380 <klasör> "" yuru`, sonra `kos_paketle.py --son <klasör> <ad>`). Resimler kesilmez, bükülerek canlanır.

`tests/yaban.test.mjs` her hikâyeyi yapay oyuncuyla, kamerayla ve dokunarak, dik ve yatık ekranda bitirir.

## Gerçekçi doğa görüntüsü

Örnek oyun Robot Konvoyu'dur (`src/engine/snake3d.js`): oyunun kuralları düz alanda kalır, sahne yerleri `see` (alandan ekrana) ve `aim` (parmaktan alana) ile çevirir. Çam, kaya ve dağ resimleri Blender ile üretilir: `pip install bpy numpy scipy pillow`, sonra `python3 tools/doga/kis.py <klasör>` ve `python3 tools/doga/paket.py <klasör>`. Çıktı `public/doga` içine gider. Resim değişirse `snake3d.js` içindeki `?v=` sayısını artır, `paket.py`'nin yazdığı yerleri `TREES` ve `ROCKS` satırlarına geçir.

Telli Hayvanlar oyununun uzun hayvanları da Blender ile üretilir: `python3 tools/yaban/telli.py [ad ...]`. Çıktı `public/sprites/uzun-<ad>.webp` olur. Hayvan düz ve yandan çizilir, üst sıralar yürüyüş adımları, alt sıralar aynı adımların ağzı açık hâlidir. Oyun (`src/engine/crawl.js`) resmi dilimleyip gövdeyi hareket ettirir; kuyruk, orta ve baş genişlikleri `BEASTS` listesiyle aynı olmalıdır.

## Maskotlu üç boyutlu oyun

İlk örnek Robot koşusudur. Kurallar `src/engine/runner.js` içindedir ve görüntüyü bilmez; sahne `src/engine/runner3d.js` içindedir ve yalnızca bu oyun açılınca iner. Sahne açılamazsa oyun düz çizimle sürer.

- Maskot: `src/engine/maskot3d.js`. `move(duruş, k)` gövdeyi yumuşakça o duruşa götürür, `stride(u, big)` koşu adımıdır, `face(ad)` yüzüdür. Yeni duruş `POSES` listesine yazılır.
- Karlı dağ resimleri: `python3 tools/dag/yap.py [ad ...]`, çıktı `public/dag`. Çam, kaya, kütük ve kemer başka oyunda da kullanılabilir. Var olan resim değişirse `runner3d.js` içindeki `?v=` sayısını artır.
- Yandan görünen oyunlar için iki örnek var: `copter3d.js` (karlı vadide uçuş) ve `isles3d.js` (havada duran adalarda zıplama). İkisi de `runner3d.js` içindeki `Mountain` sınıfından türer; ışık, maskot, piller ve son renk işi oradan gelir.
- Çimenli ada ve bulut resimleri: `python3 tools/ada/yap.py [ad ...]`, çıktı `public/ada`. Ada resminin ölçüsü `olcu.json` dosyasına yazılır, aynısı `isles3d.js` içindeki `SIZE` satırına geçirilir.
- Yukarıdan eğik bakılan oyunlar için örnek `hedge3d.js` (çit labirenti): duvar haritasından gerçek zamanlı çit, çakıl yol ve çimen kurar. Döşemeler, dal uçları, çiçekler ve yuvarlak bulut: `python3 tools/cit/yap.py [ad ...]`, çıktı `public/cit`.
- Yukarı doğru çıkılan oyunlar için örnek `hopper3d.js`: basılan yerler kendi düzleminde, uzak bulutlar arkada kayar, yükseldikçe ufuk aşağıda kalır ve saat ilerler. `isles3d.js` içindeki `Isles` sınıfından türer. Bulutların üretimi: `python3 tools/yay/yap.py [ad ...]`, çıktı `public/yay`.
- Kule çevresinde oynanan oyunlar için örnek `helix3d.js`: katlar kurallardaki açılardan gerçek zamanlı kurulur, taş, çimen ve lav dokuları yüzeyin kendi yerinden okunur, kırılan kat parçalara ayrılıp uçar. Dokular: `python3 tools/sarmal/yap.py [ad ...]`, çıktı `public/sarmal`.
- Engebeli yolda yandan izlenen oyunlar için örnek `climber3d.js`: arazi 24 metrelik parçalarla kurallardaki yükseklikten kurulur, geride kalan silinir; ot öbekleri ayrı yapraklardandır. Tekerlekler kurallardaki yayla iner kalkar. Arazi arabası: `python3 tools/arazi/yap.py [araba|simge]`, çıktı `public/arazi`.
- Uzayda geçen oyunlar için örnek `meteor3d.js`: bulutsulu gökyüzü, güneşin aydınlattığı gezegen, kraterli kayalar (`boulder`), ışık kalkanı ve motor ateşi. Dar ekranda kamera kendiliğinden geri çekilir. Gemi, gökyüzü ve gezegen: `python3 tools/uzay/yap.py [gemi|gok|gezegen|simge]`, çıktı `public/uzay`.
- Vadi, ırmak ve gökyüzünde geçen oyunlar için örnek `swing3d.js`: peribacaları (`chimney`), katmanlı kaya (`rock`), yansıtan su (`river`), sıcak hava balonları (`balloons`), nilüfer. Vadi iki parça olarak bir kez kurulur ve kamerayla öne taşınır. Kaya dokusu ve simge: `python3 tools/kanyon/yap.py [tuf|simge]`, çıktı `public/kanyon`.
- Kapalı yerde ya da su altında geçen oyunlar için örnek `jetpack3d.js`: camlı metal koridor 12 metrelik tek parçanın tekrarıdır (`hall`), pencerenin ardında kum, mercan, su yosunu (`floorbed`), yüzen balıklar ve balina (`fishes`) kodla kurulur, su ışığı `CAUSTIC` ile oynar. Metal, kum ve simge: `python3 tools/tesis/yap.py [metal|kum|simge]`, çıktı `public/tesis`.
- Müziğin vuruşuna göre oynanan oyunlar için örnek `rhythm.js`: `this.sound.heard('ritim', hız)` o an duyulan müziğin yerini sekizlik olarak verir, oyun kendi vuruşunu ona yavaşça uydurur; `g.pace` müziğin hızıdır. Gece konseri `rhythm3d.js` içindedir: ışıklı zemin (`deck`), ekolayzır duvarı (`wall`), huzmeler (`rays`), robot kalabalığı (`crowd`), pencereli binalar (`city`). Simge: `python3 tools/sahne/yap.py`.
- Çaprazdan, yukarıdan bakılan oyunlar için örnek `leap3d.js`: güneş alan çocuk odası. Oyuncaklar kodla kurulur (`toys`, `litter`), yerdekiler kare kare hesaplanır ve yolun üstüne gelmez. Parke, halı ve ahşap `tools/oda/yap.py` ile üretilir (`public/oda`).
- Parlak zemin için örnek `bowling3d.js`: yansıma, nesnelerin yolun altına çizilen ters eşidir (`pins2`, `under`), yol yarı saydamdır; perdenin ve lambaların yansıması küçük bir gölgelendiricidir. Labutların çarpışması `bowling.js` içindeki `roll` işlevidir. Yol dokusu `tools/bovling/yap.py` ile üretilir (`public/bovling`).
- Açık hava sahası için örnek `hoops3d.js`: boyalı asfalt ve çimen tuvalde üretilir, ağaçlar ve gökyüzü `public/ralli` resimleridir, file (`net`) her karede hesaplanan iplerden oluşur. Elin yukarı itişini sezen kod `hoops.js` içindedir (`Q.path`).
- Haritadan kurulan saha için örnek `golf.js` ve `golf3d.js`: bölümler harflerle yazılır (`COURSE`), `lay` bunları duvar ve engele çevirir, `whole` bütün sahayı görecek kamera uzaklığını bulur. Yeni saha eklemek için listeye bir harita yazmak yeter; testler yolunun açık olduğunu ve topun hep durduğunu denetler.
- Stadyum ve ikinci maskot için örnek `penalty3d.js`: seyirciler iki `InstancedMesh` ile çizilir, rakip `new Maskot()` ile kurulup `bot.M.teal` rengiyle ayrılır; gölge çizimi pahalı olduğu için ikinci maskotun gölgesi tek bir lekedir (`shade3`).
- Yandan görünen kar yamacı için örnek `sled3d.js`: arazi parça parça kurulur, `runner3d.js` içindeki kar yüzeyi geometrinin normaliyle kullanılır; buz yarığı aynı parçanın derine inen yeridir, `ice` değeri kar ile buzu ayırır.
- Hızla akan çimenli tepeler için örnek `soar3d.js`: `climber3d.js` içindeki `Hills` sınıfından türer, araziyi ve bitkileri kendi `land` işleviyle kurar; kovalayan fırtına bulut resimlerinin koyu boyanmış hâlidir.
- Denizin üstünden geçen yol, halka ve ada için örnek `dash3d.js`: dalgalı deniz ve gökyüzü gölgelendiriciyle çizilir, yol `sweep` ile herhangi bir eğri boyunca kurulur (halka da böyledir). Palmiye ve ada resimleri `tools/sahil/yap.py` ile üretilir.
- Yukarı doğru çıkan, ucu olmayan dünya için örnek `barrel3d.js`: kayalık ve bitkiler dikeyde tekrar eder ve kamerayla birlikte taşınır, şelale gölgelendiriciyle akar, tahta kule ve variller tek seferde (InstancedMesh) çizilir. Bitki resimleri `tools/kule/yap.py` ile üretilir.
- Kısa bölümler hâlinde kurulan yol için örnek `trial3d.js`: her parkur `lay` ile bir kez kurulur, eskisi silinir; yol bir kırık çizgidir, `slab` onun altını dolduran dilimi çizer. Kamyonet `tools/liman/yap.py` ile yontulur, deniz ve gökyüzü `dash3d.js` içindeki `Coast` sınıfından gelir.
- Kalabalık rakipli yarış için örnek `park3d.js`: `rivals` maskotun parçalarını eklem eklem birleştirir ve sadeleştirir, `others` bütün rakipleri aynı anda çizer (robot başına yaklaşık 3.300 üçgen). Engellerin yeri yalnızca saate bağlıdır; `plan` ileriyi deneyerek hem rakipleri hem testteki yapay oyuncuyu yönetir.
- Dikey yükselen ve itilen eşyalı oyun için örnek `escort.js` ve `escort3d.js`: her eşya dairelerden kurulur (`OBJ`), itme ve dönme `escortPush` ile `escortTouch` içindedir, kalkan ağırdır ve itilmez. Yeni bir küme `SETS` içine tek satırla eklenir. Görüntü sahilin gökyüzünü kullanır, bulutlar `sky3` ile aşağı kayar.
- Yukarıdan bakılan, yeri delinen oyun için örnek `hole.js` ve `hole3d.js`: `open3` zeminin deliklere gelen yerini çizmez, kuyu ve kenar `wells` içindedir. Kamera `holeCam` ile hem kurallarda hem görüntüde aynıdır. Kasabanın oyuncakları `toys` içinde kodla kurulur (araba, ev, saat kulesi, değirmen, kale) ve başka oyunda da kullanılabilir.
- Su, cam gibi ışığı kıran nesne için örnek `dew3d.js`: yaprağın rengi tek bir `leaf(vec2)` işlevindedir, zemin de damla da onu okur; damla kırılan ışını zemine kadar izleyip aynı işlevi çağırır, ek çizim geçişi gerekmez. Hücre dokusu açılışta bir kez ekran kartında çizilir (`cells3`).
- Zemini oyun sırasında değişen oyun (boya, iz) için örnek `area.js` ve `area3d.js`: kurallar kareli bir dizide tutulur, sahne bunu küçük bir dokuya yazar, gölgelendirici yumuşatıp kabartır. `park3d.js` içindeki `Park.prototype.rivals` rakip robotları başka sahnede de kurar.
- Her yönde sürüp giden uzay ya da deniz için örnek `patrol.js`: ana karakterin yeri sınırsız artar, ondan çok uzaklaşan nesne karşı yandan geri gelir. Uzay göğü, kaya ve gemi `meteor3d.js` içindeki `Space` sınıfında, gölgelendiricide çizilen halkalı gezegen `patrol3d.js` içindedir.
- Yandan görünen oyunda derinlikli arazi için örnek `lander3d.js`: kurallar tek boyutlu bir yükseklik dizisi kullanır, sahne onu öne eğimli, arkaya tepeli bir yüzeye açar. Küçük kraterler gölgelendiricide, büyükleri yüzeyin kendisindedir.
- Suyu kesit gibi gösteren oyun için örnek `angler3d.js`: yüzey `FRONT` düzleminde biter, altında kendi alt yüzü ve derinlik rengi vardır. Suyun içindeki maddeler `wet()` ile puslanır, balık gövdeleri `sea3d.js` içindeki `breed` ile kurulur.
- Nişan alınan ya da elinde alet tutan maskot için örnek `archer3d.js`: `reach()` kolu verilen dünya noktasına uzatır, `V.s` ufku kaydırırken 2B yazılarla 3B sahneyi aynı noktada tutar.
- Masa üstü ve oda için örnek `billiard3d.js`: masa dik ekranda döner, `frame()` hepsini görüntüye sığdırır, topların üç lambalı yansıması `lamps()` içindeki çevreden gelir.
- Işıklı salon ve cam top için örnek `pinball3d.js`: `halo()` parlayan nesnenin ışığını çizer, `orb()` maskotu cam topun içine koyar.
- Yüzlerce eşyalı açık alan için örnek `clump3d.js`: `bit()` parçaları renkleriyle birleştirir, `lay()` bir türün bütün örneklerini tek seferde çizer; toprak ve yol gölgelendiriciyle boyanır.
- Sürücünün gözünden yol ve dağ manzarası için örnek `bike3d.js`: `LOOK` tablosuna yeni yol eklenir, yamaçlar `tools/vadi` ile bir kez çizilip derinliğiyle birlikte kurulur, ıslak yol `reflect()` ile sahneyi yansıtır. Hız bulanıklığının değmeyeceği parçalar saydamlığı 0 yazar.
- Işıklı mağara, asılı yol ve cam bilye için örnek `marble3d.js`: `crystals()` kristal öbeği kurar, göl ve ışık huzmeleri gölgelendiriciyle çizilir, her bölümde eski yolun parçaları bellekten silinir.
- Kareli bahçe, çiçek ve pamuk gibi bulut için örnek `shield3d.js`: `dye()` rengi köşelere yazar, `part()` parçayı çoğaltılabilir yapar, `lay()` her karede dizer; `seat()` kamerayı tahta her ekrana sığacak kadar uzaklaştırır.
- Kumsal ve haritaya göre kazılan yol için örnek `sprinkler3d.js`: `carve()` yolu kumun içine gerçekten oyar ve kenarına çakıl dizer, `sand()` kıyıya vuran köpüğü çizer; harita dik ekranda yan döner.
- Sonu olmayan bahçe için örnek `halo3d.js`: robot dünyanın ortasında kalır, bahçe altından kayar; `loop()` ot ve çiçekleri ekran kartında sarar, `fur()` tüylü yaratık kurar, `shine()` parlama koyar.
- Küplerle kurulan dünya için örnek `voxel3d.js`: küp yüzleri tuvale çizilir, `cube()` bir küp koyar, `ray()` ekrandaki noktayı küplere ışın yapar (`voxel.js` içindeki `strike()`), kamera adanın çevresinde döner.
- Harita harflerinden kurulan ada için örnek `beacon3d.js`: `land()` tek yüzeyi kıyıya göre alçaltıp boyar ve derinlik resmini çıkarır, `water3()` suyu ve köpüğü bu resimden çizer, `dress3()` süsleri dizer; çözülür ada kurmak için `beacon.js` içindeki `island()`.
- Yan tutulan telefonda, arkadan izlenen karakterle oynanan strateji oyunları için `vale.js` (yürüme, kamyonet, su balonu, yol bulma, küçük harita, düğmeler) ve `vale3d.js` (vadi) ortaktır; örnekler `hilltop.js`, `caravan.js`, `warden.js`. Tanımda `vale: true` düğmeleri ve yön kolunu, `yatay: true` dik telefona çıkan "Telefonu yan çevir" kartını açar.
- Tüylü yaratıklar için örnek `glimmer3d.js`: `shades3()` içindeki `fur()` gövdeyi, `more` listesi kulak, kanat ve kuyrukları kurar; göz ve ağız ayrı parçadır, duruma göre değişir. `halo3d.js` içindeki gece bahçesini yürüyen robota göre aydınlatmak için `follow()`.
- Bahçe ve tezgâh için örnek `orchard3d.js`: `crops3()` her sebzenin bitkisini ve kendisini, `stall3()` tezgâhı kurar; `thin()` çok üçgenli bir robotu arkada duranlar için sadeleştirir. İki boyutlu sebze resmi: `orchard.js` içindeki `drawCrop()`.
- Önü açık ev ve oda için örnek `cottage3d.js`: `house()` katları, pencereleri ve çatıyı yerleşime göre kurar, `papers3()` duvar kâğıtlarını tuvalde çizer, `goods3()` on sekiz ev eşyasını tutar. Boş yerin silüeti aynı geometrinin yarı saydam hâlidir.
- Mutfak ve yemek için örnek `bistro3d.js`: `foods3()` on malzemeyi ve yemek parçalarını, `kitchen3()` kapları ve tuğla fırını tutar. `dish()` pizza, burger ve salatayı konan malzemeye göre büyütür, pişme rengini verir.
- Çocuk odası için örnek `pamper3d.js`: `tools3()` altı bakım eşyasını, `room3()` küvetli ve yataklı odayı tutar. Robot uyuyunca ışıklar `dark3` ile geceye döner, `party()` doğum günü pastasını ve balonları kurar.
- Taş duvar, vitray cam ve yere düşen renkli ışık için örnek `panes3d.js`: kamera duvara tam karşıdan baktığı için kurallar üç boyutu hiç bilmez; `deal()` düzensiz camları ve kurşun çıtaları kurar, `patch` pencerenin ışığını yere izler. Gizli resimler `panes.js` içindeki `PICTURES` listesinde kodla çizilir, yeni resim eklemek için oraya bir işlev yazmak yeter.
- Soru ve cevap kartlı oyun için örnek `iq.js`: sorular düz nesnedir (`iq-sorular.js`), resimleri `iq-cizim.js` çizer, `iq3d.js` odanın duvarına tahta, raf ve kartları `iqPlace()` ölçülerine göre kurar. Yeni soru türü eklenince `tests/iq.test.mjs` içindeki `solve()` de onu yalnızca ekranda görünenden çözmelidir; iki doğru cevabı olan soru orada yakalanır. Sonuçta IQ sayısı yazılmaz.
- Yeni motor dosyası hem `src/data/catalog.js` hem `src/engine/player.js` içine eklenir; ikincisi unutulursa testler geçer ama oyun sayfada açılmaz.
- Pistte dönülen, arkadan izlenen oyunlar için örnek `racer3d.js`: pist birkaç noktadan geçen kapalı bir eğridir (`racer.js`, `measure` ve `where`), arazi, yol şeridi, ağaçlar ve gölgeleri pist değişince bir kez kurulur. Araba kodla yontulmuş gerçek bir üç boyutlu gövdedir. Üretimi: `python3 tools/ralli/yap.py [ad ...]`, çıktı `public/ralli`.
- Sıra sıra ilerleyen, çok araçlı oyunlar için örnek `strider3d.js` (yol, dere, ray): zemin tek yüzeydir ve sıraların türünü küçük bir dokudan okur; araçlar, tren ve ağaçlar kameranın eğiminden çizilmiş resimlerdir. Resimler: `python3 tools/yol/yap.py [ad ...]`, çıktı `public/yol`; ölçüleri `olcu.json` dosyasından `strider3d.js` içindeki `SIZE` satırına geçirilir. Araçların boyası kırmızı çizilir, oyun istediği renge çevirir.
- Resimlerdeki güneş soldan ve ileriden gelir (`SUN`). Sahnenin ışığı ve gölgeleri aynı yöne bakmalıdır.
- Sahne ağır cihazda çözünürlüğünü ve gölgesini kendiliğinden düşürür.
- Hedef: puanın altında sıradaki yıldızın puanı kendiliğinden yazar (`games.js` içinde `aimStar`). Kendi hedefini çizen oyun GAMES kaydına `goal: false` yazar. Sol üstte canların altı (`U * .25` yüksekliğine kadar) boş bırakılmalıdır.
- Yakalanma sahnesi: `runner3d.js` içindeki Mountain sınıfından türeyen canlı oyun GAMES kaydına `ownEnd: true` yazarsa can bitince `caught3d.js` sahnesi kendi dünyasında oynar.
- Tahtası ekranda kare kalması gereken ama çevresi derin görünen oyun için örnek `cargo3d.js`: kamera tahtaya tam karşıdan bakar, `setViewOffset` merceği aşağı kaydırır; böylece güverte ve deniz yukarıdan görünürken gözler hiç eğilmez. `parcel()` hücrelerden kurulan paketi, desenini, kurdelesini ve fiyongunu tek seferde çizilen kalıplarla dizer.
