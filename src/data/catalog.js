// Oyunların site içeriği. Ad ve kısa açıklama motordan gelir (src/engine), burada tekrarlanmaz.
import { GAMES } from '../engine/games.js';
import '../engine/more.js';
import '../engine/music.js';
import '../engine/body.js';

export const CATEGORIES = [
  { id: 'beden', name: 'Bütün vücudunla', note: 'Ayağa kalk, iki üç metre geri çekil' },
  { id: 'hizli', name: 'Hızlı oyunlar', note: 'Süre ve can peşinde' },
  { id: 'muzik', name: 'Havada müzik', note: 'Dokunmadan çal' },
  { id: 'zihin', name: 'Düşün ve yarat', note: 'Hatırla, tahmin et, havaya çiz' },
];

// Ana sayfada en önde, büyük karelerde duran oyunlar. Seçim bizim; ziyaret sayısı ölçülmüyor.
export const FEATURED = ['pop', 'kick', 'keeper', 'drums', 'slice', 'dodge'];

const CONTENT = {
  kick: {
    slug: 'ayakla-top-sektir', category: 'beden', color: '#17a05c',
    about: 'Top yukarıdan iner, sen ayağınla, dizinle ya da başınla vurup havada tutarsın. Her sekme 1, kafa vuruşu 2 puan. Üç kez yere düşerse oyun biter.',
    steps: ['Baştan ayağa görününceye kadar geri çekil.', 'Top inerken ayağını kaldırıp altına gir.', 'Topu yere düşürmeden sektirmeye devam et.'],
    tips: ['Ayağını hafifçe kaldırman yeter, sert vurmana gerek yok.', 'Top nereye düşüyorsa oraya bir adım at.', 'Duran ayak topu ancak zayıf sektirir ve puan vermez.'],
  },
  keeper: {
    slug: 'kaleci', category: 'beden', color: '#1e7bff',
    about: 'Kaledesin ve toplar üstüne geliyor. Halkanın olduğu yere elini, ayağını ya da gövdeni uzat, topu kurtar. Üç gol yersen oyun biter.',
    steps: ['Kalenin ortasında dur.', 'Topun geleceği yeri gösteren halkaya bak.', 'Halka daralmadan kolunla ya da bacağınla oraya uzan.'],
    tips: ['Halka kırmızıya dönünce top varmak üzeredir.', 'Kurtarıştan sonra ortaya dön.', 'Alçak toplara eğilmek yerine ayağını uzat.'],
  },
  dodge: {
    slug: 'zipla-ve-egil', category: 'beden', color: '#0c94a6',
    about: 'Engeller üstüne doğru gelir. Turuncu alçaktır, zıplarsın. Mavi yüksektir, eğilirsin. Mor duvar gelince boş tarafa geçersin.',
    steps: ['Ekrandaki yazıyı izle: Zıpla, Eğil, Sağa geç, Sola geç.', 'Engel tam önüne gelince hareketi yap.', 'Üç kez çarparsan oyun biter.'],
    tips: ['Erken davranma, engel büyüyünce zıpla.', 'Eğilirken dizlerini kır, belini değil.', 'Kaymayan bir zeminde ve ayakkabıyla oyna.'],
  },
  fight: {
    slug: 'yumruk-ve-tekme', category: 'beden', color: '#2a1f4a',
    about: 'Çevrende hedefler belirir. Kırmızıya yumruk, maviye tekme atarsın. 60 saniyede kaç hedef vurabilirsin?',
    steps: ['Kırmızı hedefe elinle hızlıca vur.', 'Mavi hedefe ayağınla vur.', 'Sarı çember bitmeden yetiş.'],
    tips: ['Hızlı vurduğun hedef 2 puan verir. Peş peşe her beşinci vuruş 3 puan ekler.', 'Yavaş dokunuş sayılmaz.', 'Önündeki eşyaları kaldır, çevrende bir kol boyu boşluk bırak.'],
  },
  pose: {
    slug: 'poz-ver', category: 'beden', color: '#b14bff',
    about: 'Yandaki figür bir duruş gösterir, sen aynısını yaparsın. Doğru duran kolun ve bacağın yeşile döner. Hepsi yeşil olunca puan gelir.',
    steps: ['Figürün duruşuna bak.', 'Ayna gibi düşün: figürün sağ yandaki kolu, senin ekranda sağda görünen kolun.', 'Bütün parçalar yeşil olunca yarım saniye öyle kal.'],
    tips: ['Hızlı bulursan 3 puan alırsın.', 'Yeşile dönmeyen parçaya bak, yalnızca onu düzelt.', 'Kollarını tam uzat.'],
  },
  pop: {
    slug: 'balon-patlat', category: 'hizli', color: '#1e7bff',
    about: 'Balonlar ekranın altından yükselir, sen parmak uçlarınla dokunup patlatırsın. 45 saniyen var ve balonlar gittikçe hızlanır.',
    steps: ['Kameranın karşısına geç, ellerin görüntüde olsun.', 'Yükselen balona herhangi bir parmağının ucuyla dokun.', 'Süre bitmeden olabildiğince çok balon patlat.'],
    tips: ['Üstünde +5 yazan altın balonlar daha hızlı kaçar, önce onlara uzan.', 'Ara vermeden patlattığın her beşinci balon 3 puan ekler.', 'Beş parmağın da sayılır: elini açık tutarsan daha geniş alana yetişirsin.', 'İki elini birden kullan, ekranın bir yarısını her ele bırak.'],
  },
  catch: {
    slug: 'yakala', category: 'hizli', color: '#17b169',
    about: 'Yukarıdan meyve yağar, ellerinle havada yakalarsın. Aralarına bomba da karışır: ona dokunursan 5 puan gider.',
    steps: ['İki elini de kameraya göster.', 'Düşen meyvelere elinle dokun, her biri 1 puan.', 'Bombaların altından elini çek.'],
    tips: ['Yıldız 5 puandır. Ara vermeden yakaladığın her beşinci parça 3 puan ekler.', 'Oyun 60 saniye boyunca hızlanır, sonlara doğru ekranın ortasında bekle.', 'Avucun da sayılır, yalnızca parmak ucuna güvenme.'],
  },
  slice: {
    slug: 'meyve-kes', category: 'hizli', color: '#7a3cff',
    about: 'Meyveler havaya fırlar, işaret parmağını kılıç gibi savurup ikiye bölersin. Kaçan her meyve bir can götürür, üç canın var.',
    steps: ['İşaret parmağını uzat.', 'Meyvenin üstünden hızlı bir hareketle geç. Yavaş dokunuş kesmez.', 'Bombaya değme, o da can götürür.'],
    tips: ['Peş peşe kestiğin meyveler 2 puan sayılır.', 'Meyve en tepedeyken neredeyse durur, kesmenin en kolay anı odur.', 'Kolunu değil bileğini savur, daha az yorulursun.'],
  },
  mole: {
    slug: 'kostebek', category: 'hizli', color: '#ff8a14',
    about: 'Altı delikten birinde köstebek belirir ve hemen saklanır. Kaybolmadan parmağınla vur, ama kirpiye dokunma.',
    steps: ['Ellerini deliklerin üstünde hazır tut.', 'Çıkan köstebeğe parmak ucunla vur, 1 puan.', 'Kirpi 3 puan götürür, onu görünce bekle.'],
    tips: ['Altın köstebek 5 puandır. Ara vermeden vurduğun her beşinci köstebek 3 puan ekler.', 'Elini deliğin içinde bekletme, vuruş elin deliğe girerken sayılır.', '45 saniyenin sonuna doğru köstebekler daha kısa görünür.'],
  },
  ball: {
    slug: 'top-sektir', category: 'hizli', color: '#00a6c8',
    about: 'Top yukarıdan bırakılır, parmaklarınla alttan vurup havada tutarsın. Her sekme 1 puan, üç kez düşerse oyun biter.',
    steps: ['Elini topun altına getir.', 'Parmak uçlarınla topa alttan ya da yandan dokun.', 'Yere düşmeden bir daha yetiş.'],
    tips: ['Topun tam altına gir, yandan vurursan kaçar.', 'Yukarı doğru hızlı vuruş topu daha yükseğe atar ve sana zaman kazandırır.', 'Puanın arttıkça top daha hızlı düşer.'],
  },
  pong: {
    slug: 'hava-tenisi', category: 'hizli', color: '#12632b',
    about: 'Raketin elini izler. Topu karşıla, köşeye yolla ve bilgisayarın raketini geç.',
    steps: ['Elini sağa sola götür, sarı raket seni izler.', 'Topu her karşılayışın 1 puan.', 'Top rakibi geçerse 5 puan alırsın.'],
    tips: ['Raketin kenarıyla vurursan top daha açılı gider.', 'Vururken elini kaydır, topa yön verirsin.', 'Her vuruşta top hızlanır, ortaya dönmeyi unutma.'],
  },
  sax: {
    slug: 'saksafon', category: 'muzik', color: '#b3541e',
    about: 'Üç boyutlu saksafon iki elinin arasında durur, ellerinle birlikte döner ve eğilir. Parmağını kapatınca altındaki tuş iner ve ses çıkar.',
    steps: ['Kameradan bir kol boyu uzakta dur, iki elini üst üste tut. Üstteki el üst tuşlarda, alttaki el alt tuşlarda.', 'İşaret, orta ve yüzük parmaklarını tek tek kapat. Her parmak bir tuştur.', 'Sürüm düğmesinden serbest çalmayı, gerçek parmak düzenini ya da bir ezgiyi seç.'],
    tips: ['Ezgi sürümlerinde hangi parmağı kapattığın önemli değil: her basış sıradaki notayı çalar.', 'Parmağını sonuna kadar kapat, yarım kapanan parmak her zaman algılanmaz.', 'Parmağını kapalı tutarsan nota uzar.'],
  },
  trumpet: {
    slug: 'trompet', category: 'muzik', color: '#1a5fc0',
    about: 'Üç boyutlu trompeti iki elinle tutarsın. Soldaki elinin üç parmağı üç pistona basar, boruyu yukarı kaldırınca ses incelir.',
    steps: ['İki elini yan yana göster, trompet aralarına yerleşir.', 'Soldaki elinin işaret, orta ve yüzük parmağını kapatarak pistonlara bas.', 'Sağdaki elini kaldır, boru yukarı baksın ve ses incelsin.'],
    tips: ['Serbest sürümde parmakların yedi farklı birleşimi yedi nota verir.', 'Gerçek pistonlar sürümünde üflemek için sağdaki elini yumruk yap.', 'Ezgi sürümlerinde hangi parmakla bastığın önemli değil.'],
  },
  guitar: {
    slug: 'hava-gitari', category: 'muzik', color: '#6a22c0',
    about: 'Akustik gitar, elektro gitar, bağlama ya da ukulele seç. Bir elin sapta kayarak akoru seçer, öbür elin tellere vurur.',
    steps: ['İki elini göster, çalgı aralarına yerleşir.', 'Soldaki elini sap boyunca kaydır, renkli noktalar hangi akorda olduğunu gösterir.', 'Sağdaki elini tellerin üstünden aşağı yukarı geçir.'],
    tips: ['Hızlı vuruş daha gür ses çıkarır.', 'Ezgi sürümlerinde her vuruş sıradaki notayı çalar.', 'Telleri tek tek çalmak için o sürümü seç ve elini yavaş geçir.'],
  },
  violin: {
    slug: 'keman', category: 'muzik', color: '#0b7a72',
    about: 'Keman soldaki elinde, yay sağdaki elinde durur. Yayı çektikçe ses çıkar, hızlandıkça gürleşir. Saptaki parmakların notayı değiştirir.',
    steps: ['Soldaki elini kaldır, keman eline yerleşir.', 'Sağdaki elini ileri geri götür, yay tellerin üstünde kayar.', 'Soldaki elinin parmaklarını tek tek kapat, nota değişsin.'],
    tips: ['Yayı durdurursan ses kesilir.', 'Ezgi sürümlerinde yayın her yön değiştirişi sıradaki notayı çalar.', 'Uzun ve düzgün yay hareketi en güzel sesi verir.'],
  },
  beat: {
    slug: 'ritim-yagmuru', category: 'muzik', color: '#b81a6b',
    about: 'Toplar müzikle birlikte dört halkaya düşer. Top halkaya vardığı anda elinle vurursan ezginin notası çalar. Sekiz ezgi ve üç zorluk var.',
    steps: ['Ezgini ve zorluğu seç.', 'Topun hangi halkaya düştüğünü izle.', 'Top halkanın içine girince halkaya vur. Tam zamanında vuruş 2, yakın vuruş 1 puan.'],
    tips: ['Elini halkanın dışında tut, vuruş el halkaya girince sayılır.', 'Müziği dinle, toplar vuruşlara denk gelir.', 'Ara vermeden beşinci isabet 3 puan ekler.'],
  },
  drums: {
    slug: 'bateri', category: 'muzik', color: '#e5263c',
    about: 'Trampet, tomlar, bas davul ve ziller havada önünde durur. Bagete gerek yok, parmaklarınla vurursun.',
    steps: ['Kameradan biraz uzaklaş, iki elin de rahat hareket etsin.', 'Bir davula ya da zile parmaklarını indir.', 'Kayıt düğmesine bas, çaldığını videoya al.'],
    tips: ['Hızlı vuruş daha gür ses çıkarır.', 'Basit başla: bas davul, zil, trampet, zil.', 'Aynı davula art arda vurmak için elini hafifçe kaldırıp indir.'],
  },
  piano: {
    slug: 'piyano', category: 'muzik', color: '#1c1430',
    about: 'Renkli tuşlar ekranda dizilir, parmak ucunla dokununca nota çalar. Telefonu yan çevirirsen tuş sayısı yediden ona çıkar.',
    steps: ['Elini tuşların üstünde tut.', 'Parmağını bir tuşun içine indir.', 'Notaların adı tuşların üstünde yazar.'],
    tips: ['Tek parmakla başla, sonra öbür elini ekle.', 'İlk ezgi: Do Do Sol Sol La La Sol.', 'Tuştan tuşa kayarak da çalabilirsin.'],
  },
  wave: {
    slug: 'sihirli-ses', category: 'muzik', color: '#241a4d',
    about: 'Elinin yüksekliği notayı, baş ve işaret parmağının arası sesin gücünü belirler. İki elinle iki ayrı ses çıkarırsın.',
    steps: ['Bir elini kameraya göster.', 'Yukarı kaldır ses incelsin, indir kalınlaşsın.', 'Başparmağınla işaret parmağını aç, ses yükselsin. Birleştirince susar.'],
    tips: ['Notalar her zaman birbirine uyar, yanlış ses çıkarman zor.', 'Bir elinle uzun bir ses tut, öbürüyle ezgi çal.', 'Yavaş hareket daha güzel duyulur.'],
  },
  simon: {
    slug: 'renk-hafizasi', category: 'zihin', color: '#4b2a8c',
    about: 'Dört renk sırayla yanar, aynı sırayı ellerinle tekrarlarsın. Her turda diziye bir renk daha eklenir.',
    steps: ['Yanan renkleri izle ve sırasını aklında tut.', '"Sıra sende" yazınca renklere aynı sırayla dokun.', 'Doğru bitirdiğin her tur, dizinin uzunluğu kadar puan verir.'],
    tips: ['Renklerin ayrı sesleri var, sırayı ezgi gibi ezberle.', 'Renkleri içinden sesli say.', '7 saniye beklersen tur yanlış sayılır.'],
  },
  rps: {
    slug: 'tas-kagit-makas', category: 'zihin', color: '#ff3d5a',
    about: 'Bildiğin taş kağıt makas, rakibin bilgisayar. Üçe kadar sayılır ve kamera elinin şeklini tanır.',
    steps: ['Elini kameraya tut.', 'Sayım bitince taş, kağıt ya da makas yap.', 'Kazandığın her tur 1 puan. Üç kez kaybedersen oyun biter.'],
    tips: ['Alttaki küçük resim, kameranın elini şu an ne gördüğünü gösterir.', 'Makasta yalnızca iki parmağını aç, ötekileri iyice kapat.', 'Berabere biten tur can götürmez.'],
  },
  free: {
    slug: 'tel-ve-boya', category: 'zihin', color: '#241a4d',
    about: 'İki elinle havada parlayan teller çeker ve parmağınla çalarsın. İstersen odandaki bir nesneyi gösterip rengini ve boyutunu değiştirirsin.',
    steps: ['İki elinle çimdik yap, ellerini ayır ve bırak: havada bir tel kalır.', 'Parmağınla tele vur, ses çıkarsın.', 'Bir nesneyi işaret parmağınla göster ve bekle. Sağdaki skala rengini, soldaki boyutunu değiştirir.'],
    tips: ['Kısa tel ince, uzun tel kalın ses verir.', 'Tek renkli ve arka plandan ayrılan nesneler daha iyi seçilir: bardak, yastık, top.', 'Nesne tanıma dosyası ilk açılışta iner, birkaç saniye sürebilir.'],
  },
};

const ORDER = Object.keys(CONTENT);
for (const g of GAMES) if (!CONTENT[g.id]) throw new Error(`"${g.id}" oyununun içeriği src/data/catalog.js içinde yok`);

export const CATALOG = GAMES.map(g => ({
  id: g.id, name: g.name, how: g.how, fingers: !!g.fingers,   // fingers: parmaklar yakından görünmeli
  goal: g.free ? 'Serbest oyun' : g.time ? `${g.time} saniye` : `${g.lives} can`,
  ...CONTENT[g.id],
})).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
