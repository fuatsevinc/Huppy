// Oyun bölümü sayfaları (/tr/oyunlar/muzik/): hangi oyunlar girer ve bütün dillerdeki yazıları.
// Her sayfa gerçekten işe yarayan ayrı bir seçki olmalı. Yalnızca arama sözcüğü için birbirine benzeyen sayfa açma, Google bunu spam sayar.
// Yazıların içindeki {kimlik} o oyunun o dildeki adıyla, {touch} kamerasız oynama düğmesinin yazısıyla dolar.
// name: bağlantılarda, head: sayfa başlığında ve aramada, qa: soru ve cevaplar. Yeni yazı bütün dillere eklenir (npm test eksikleri söyler).

import { texts } from './index.js';

// pick: elle seçilmiş sıra. match: o bölümdeki bütün oyunlar, yeni oyun kendiliğinden girer.
const GROUPS = {
  el: { slug: 'el-hareketiyle', color: '#1e7bff', match: g => g.category === 'hizli' || g.category === 'zihin' },
  beden: { slug: 'butun-vucutla', color: '#17a05c', match: g => g.category === 'beden' },
  muzik: { slug: 'muzik', color: '#6a22c0', match: g => g.category === 'muzik' },
  kucukler: { slug: 'kucukler', color: '#c2410c', pick: ['foam', 'pop', 'catch', 'drums', 'piano', 'wave'] },
  sinif: { slug: 'sinifta-hareket-molasi', color: '#0b7a72', pick: ['pose', 'statue', 'dodge', 'keeper', 'kick', 'pop', 'simon'] },
  matematik: { slug: 'matematik', color: '#a8431a', pick: ['quiz', 'count', 'shapes', 'train', 'hours', 'cashier', 'scale', 'pizza', 'tug', 'treasure', 'angles', 'graph', 'cubes', 'panes'] },
  fen: { slug: 'fen-ve-doga', color: '#1d6fa8', pick: ['globe', 'solar', 'facts', 'brew', 'float', 'grow', 'dig', 'recycle', 'homes', 'weather', 'chain', 'circuit', 'split', 'molecule', 'atom', 'acid', 'lever', 'orbit', 'bridge', 'magnet', 'periodic', 'equation', 'matter', 'germs', 'organs', 'station', 'eyes'] },
  zeka: { slug: 'zeka-ve-bulmaca', color: '#5b3bb8', pick: ['globe', 'iq', 'decoy', 'nosay', 'hamlet', 'hilltop', 'caravan', 'warden', 'maze', 'rooms', 'route', 'boxes', 'sleuth', 'prism', 'gears', 'pairs', 'simon', 'differ', 'shade', 'seek', 'story', 'typo', 'timetrip', 'depot', 'snake', 'cubes', 'harvest', 'four', 'sudoku', 'blocks', 'tower', 'cargo', 'merge', 'pour', 'vines', 'hoses', 'hogs', 'lantern', 'yarn', 'panes', 'jigsaw', 'tiles', 'seasons', 'parade', 'quay', 'nook', 'lido', 'posy', 'rill', 'clover', 'cirrus', 'fog', 'daynight', 'gelato', 'brew', 'homeward', 'boing', 'catwalk', 'floe', 'sow', 'whirl', 'stitch', 'ladybug', 'cookie', 'chick', 'frogs', 'chess', 'checkers', 'row'] },
  hayvan: { slug: 'hayvan-oyunlari', color: '#2f7d32', pick: ['fox', 'cat', 'lion', 'dolphin', 'wolf', 'rabbit', 'bear', 'squirrel', 'flight', 'elephant', 'penguin', 'eagle', 'hedgehog', 'deer', 'kangaroo', 'turtle', 'octopus', 'owl', 'duck', 'ant', 'bee', 'eyes', 'homes', 'lamp'] },
  uzay: { slug: 'uzay-oyunlari', color: '#3949ab', pick: ['solar', 'lander', 'meteor', 'patrol', 'orbit', 'station', 'merge'] },
  spor: { slug: 'top-ve-spor', color: '#00796b', pick: ['keeper', 'twang', 'penalty', 'kick', 'hoops', 'bowling', 'golf', 'pong', 'hockey', 'billiard', 'archer', 'ball', 'angler'] },
  yaris: { slug: 'araba-ve-yaris', color: '#c62828', pick: ['racer', 'surf', 'climber', 'trial', 'bike', 'sled', 'park', 'dash'] },
  macera: { slug: 'macera-ve-ziplama', color: '#b45309', pick: ['runner', 'mammoth', 'isles', 'hilltop', 'beacon', 'hopper', 'swing', 'jetpack', 'copter', 'hedge', 'strider', 'leap', 'barrel', 'soar', 'rhythm', 'halo', 'park', 'dash'] },
  kelime: { slug: 'harf-ve-kelime', color: '#7b1fa2', pick: ['words', 'nosay', 'trace', 'onset', 'syllables', 'lantern', 'yarn', 'typo', 'story', 'lingo'] },
  yaratici: { slug: 'yarat-ve-susle', color: '#ad1457', pick: ['bistro', 'cottage', 'voxel', 'pamper', 'orchard', 'color', 'mask', 'slime', 'free', 'sketch'] },
  // Yalnızca aynı ekranda iki kişilik sürümü olan oyunlar.
  ikili: { slug: 'iki-kisilik', color: '#b02a6b', pick: ['hockey', 'pong', 'row', 'chess', 'checkers', 'daynight', 'gelato', 'brew', 'boxes', 'depot', 'pairs', 'facts', 'tug', 'maze', 'beam', 'compass', 'cashier', 'treasure', 'route', 'sleuth', 'lingo'] },
};

export const TEXTS = {
  tr: {
    more: 'Oyun bölümleri',
    el: {
      name: 'El hareketiyle', head: 'El hareketiyle oynanan oyunlar', description: 'Kameran elini görür, sen havada oynarsın: balon patlat, meyve kes, köstebeğe vur. Ücretsiz, tarayıcıda, indirme yok.',
      intro: 'Bu oyunlarda fare de kumanda da elindir. Kamera parmaklarını izler, ekrandaki balona ya da meyveye havada dokunursun.',
      qa: [['Ne kadar uzakta durmalıyım?', 'Kameradan bir kol boyu uzakta otur ya da ayakta dur. Elinin tamamı görüntüye girsin, ışık arkandan değil önünden gelsin.'], ['Hangi cihazda çalışır?', 'Kamerası olan telefon, tablet ve bilgisayarda, güncel bir tarayıcıyla. Bir şey kurman gerekmez, hareket takibi ilk oyunda bir kez iner.']],
    },
    beden: {
      name: 'Bütün vücutla', head: 'Bütün vücutla oynanan hareket oyunları', description: 'Zıpla, eğil, topa vur, kaleyi koru. Kamera hareketini izler, oyun konsolu gerekmez. Ücretsiz ve tarayıcıda.',
      intro: 'Ayağa kalk ve ekranın karşısına geç. Kamera başından ayağına kadar seni izler, oyundaki top ve engeller senin hareketine karşılık verir.',
      qa: [['Ne kadar yer gerekir?', 'Kameradan iki üç metre geri çekil, çevrende bir kol boyu boşluk kalsın. Yerdeki eşyaları kaldır, kaymayan bir zeminde oyna.'], ['Büyük ekranda oynayabilir miyim?', 'Evet. Kameralı bilgisayarını kabloyla televizyona bağla, kamerayı sana baksın diye ekranın altına ya da üstüne koy.']],
    },
    muzik: {
      name: 'Müzik', head: 'Havada çalınan müzik oyunları', description: 'Saksafon, trompet, gitar, keman, bateri ve piyanoyu havada çal. Çalgı gerekmez, kamera parmaklarını izler. Ücretsiz.',
      intro: 'Çalgı ekranda, tuşları senin parmaklarının altında. Serbest çalabilir ya da bilinen bir ezgiyi adım adım izleyebilirsin.',
      qa: [['Nota bilmem gerekir mi?', 'Hayır. Bateri ve piyanoyla başla, dokunduğun yerden ses çıkar. Ritim yağmurunda ne zaman vuracağını halkalar gösterir.'], ['Ses gelmiyorsa ne yapmalıyım?', 'Cihazın sesini aç ve telefonun sessiz modunu kapat. Oyun ekranındaki ses düğmesinin de açık olduğuna bak.']],
    },
    kucukler: {
      name: 'Küçükler için', head: 'Küçük çocuklar için kolay oyunlar', description: 'Köpük patlat, balonlara dokun, davul çal. Okuma gerektirmeyen, bir büyükle birlikte oynanacak kolay oyunlar. Ücretsiz.',
      intro: 'Okuma bilmeden anlaşılan oyunları seçtik: dokun, patlasın ya da ses çıksın. En kolayı Köpük patlat, onda süre de puan da yok.',
      qa: [['Çocuğum tek başına oynayabilir mi?', 'İlk açılışta yanında ol: kamera iznini sen ver, cihazı sabit bir yere koy. Oyun sırasında da yakınında kal.'], ['Kameranın görüntüsü kaydediliyor mu?', 'Görüntü cihazdan çıkmaz ve bize gönderilmez. Video yalnızca kayıt düğmesine basılırsa çekilir ve cihazda kalır.']],
    },
    sinif: {
      name: 'Sınıfta hareket molası', head: 'Sınıf için hareket molası oyunları', description: 'Ders arasında birkaç dakikalık hareket: poz ver, zıpla, eğil, kaleyi koru. Tek bilgisayar ve kamera yeter. Üyelik yok, ücretsiz.',
      intro: 'Akıllı tahtaya ya da projeksiyona bağlı, kameralı tek bir bilgisayar yeter. Bir öğrenci kameranın karşısında oynar, ötekiler yerlerinde aynı hareketi yapar.',
      qa: [['Molayı nasıl düzenlerim?', 'Poz ver ile başla, çünkü bütün sınıf aynı duruşu yerinde yapabilir. Kamera bir oyuncuyu izler, bu yüzden her turda oyuncuyu değiştir.'], ['Öğrencilerin görüntüsü bir yere gider mi?', 'Hayır, hareket takibi tarayıcının içinde yapılır ve üyelik istenmez. Video kaydını açma ve okulunun kamera kurallarına uy.'], ['Önceden ne hazırlamalıyım?', 'Oyunu dersten önce bir kez aç, takip dosyaları insin. Oyuncunun çevresinde boş yer aç ve ayakta görünüp görünmediğini dene.']],
    },
    matematik: {
      name: 'Matematik', head: 'Çocuklar için matematik oyunları', description: 'Say, topla, çarp, kesirleri pizzayla öğren, saati kur, para üstü ver. Ücretsiz matematik oyunları, kamerayla ya da dokunarak, üyelik yok.',
      intro: 'Saymadan çarpım tablosuna, kesirlerden koordinatlara kadar her oyunun ayrı bir konusu var. Cevabı parmağınla gösterirsin, yanlış yapınca doğrusunu görür ya da yeniden denersin.',
      qa: [['Hangi oyunla başlamalı?', 'Saymayı öğrenenler {count} ile başlasın. Toplama ve çıkarma için {quiz}, kesirler için {pizza}, çarpım tablosu için {tug} uygundur.'], ['Kamera olmadan oynanır mı?', 'Evet. Her oyunda “{touch}” düğmesi vardır, sonra dokunarak ya da fareyle oynarsın.']],
    },
    fen: {
      name: 'Fen ve doğa', head: 'Çocuklar için fen ve doğa oyunları', description: 'Gezegenleri sırala, devre kur, molekül yap, yüzeni batanı bul. Ücretsiz fen oyunları, kamerayla ya da dokunarak, tarayıcıda.',
      intro: 'Uzay, elektrik, maddeler, hayvanlar ve bitkiler: her oyunda bir konuyu deneyerek öğrenirsin. Yanlış denemeler de oyunun parçasıdır.',
      qa: [['Hangi konular var?', '{solar} gezegenleri, {circuit} elektriği, {float} yüzmeyi ve batmayı, {molecule} molekülleri konu alır. Geri dönüşüm, besin zinciri ve bitkilerin büyümesi de var.'], ['Deney malzemesi gerekir mi?', 'Hayır, bütün deneyler ekrandadır. Evde gerçek bir deney yapmak isterseniz yanınızda bir yetişkin olsun.']],
    },
    zeka: {
      name: 'Zekâ ve bulmaca', head: 'Zekâ, mantık ve bulmaca oyunları', description: 'Labirent kur, şifre çöz, farkı bul, kart eşleştir, robotu programla. Ücretsiz zekâ oyunları, kamerayla ya da dokunarak, indirme yok.',
      intro: 'Bu oyunlarda hızlı olmak değil düşünmek kazandırır: yolu bul, sırayı çöz, aklında tut. Çoğunda kolay ve zor sürüm vardır.',
      qa: [['Hangisi daha kolay?', '{shade} ve {seek} kolay başlar. {rooms} ve {maze} daha çok düşünmek ister.'], ['Tek başıma oynayabilir miyim?', 'Evet, hepsi tek başına oynanır. {maze}, {row} ve {pairs} iki kişiyle de oynanır.']],
    },
    ikili: {
      name: 'İki kişilik', head: 'Aynı ekranda iki kişilik oyunlar', description: 'Arkadaşınla ya da ailenle aynı ekranda oyna: hava hokeyi, üçlü sıra, kart eşleştirme, çarpım yarışı. Ücretsiz, üyelik ve indirme yok.',
      intro: 'Tek ekran iki oyuncuya yeter. Kiminde yarışır, kiminde birlikte çözersiniz.',
      qa: [['İki kişilik oyun nasıl açılır?', 'Oyunu başlatınca sürümler arasından iki kişilik olanı seçin. Bazı oyunlarda sırayla, bazılarında aynı anda oynarsınız.'], ['İnternetten başkalarıyla oynanır mı?', 'Bu sayfadaki sürümlerde hayır: iki oyuncu da aynı ekranın başındadır, yabancılarla eşleşme yoktur. İnternetten birlikte oynanan sürümlerin adında “Online” yazar; onlarda da sohbet yoktur, takma ad ancak bir büyük izin verirse görünür.']],
    },
    hayvan: {
      name: 'Hayvanlar', head: 'Hayvan oyunları: aslan, kedi, yunus ve ötekiler', description: 'Tilki, aslan, kedi, yunus ya da kartal ol, ormanda, denizde ve gökyüzünde gez, yavrularını koru. Ücretsiz hayvan oyunları, kamerayla ya da dokunarak.',
      intro: 'Dünyaya bir hayvanın gözünden bak: yiyecek ara, saklan, uç ya da yüz ve yavrularına bak. Her hayvanın ayrı bir oyunu var.',
      qa: [['Hangi hayvanlar var?', 'Ormandan tilki, sincap, ayı ve kurt, sıcak ülkelerden aslan, fil ve kanguru, denizden yunus, ahtapot ve kaplumbağa, gökten kartal, baykuş ve arı var.'], ['Hayvanlar hakkında ne öğrenilir?', '{eyes} hayvanların dünyayı nasıl gördüğünü, {homes} hangi hayvanın nerede yaşadığını anlatır.']],
    },
    uzay: {
      name: 'Uzay', head: 'Çocuklar için uzay oyunları', description: 'Gezegenleri sırala, Ay’a in, uydu fırlat, uzay istasyonu kur, göktaşlarını dağıt. Ücretsiz uzay oyunları, kamerayla ya da dokunarak, tarayıcıda.',
      intro: 'Burada hem uzayı öğrenir hem gemi kullanırsın. Bazı oyunlar bilgi ister, bazıları hızlı bir el.',
      qa: [['Uzayı öğreten oyunlar hangileri?', '{solar} gezegenlerin sırasını, {orbit} uyduların nasıl döndüğünü, {station} bir uzay istasyonunun parçalarını konu alır.'], ['Hangi oyunlarda gemi kullanılır?', '{meteor} ve {patrol} oyunlarında göktaşlarını dağıtırsın, {lander} oyununda Ay’a yumuşak iniş yaparsın.']],
    },
    spor: {
      name: 'Top ve spor', head: 'Spor oyunları: futbol, basket, bovling, tenis', description: 'Kaleyi koru, penaltı at, potaya at, bovling, mini golf, tenis ve bilardo oyna. Ücretsiz spor oyunları, kamerayla ya da dokunarak, indirme yok.',
      intro: 'Topu elinle atar, ayağınla sektirir ya da bütün vücudunla kurtarırsın. Hepsi tarayıcıda açılır.',
      qa: [['Hangi oyunlarda gerçekten hareket ederim?', '{kick} ve {keeper} bütün vücudunu izler, ayağa kalkman gerekir. Ötekilerde elin yeter.'], ['İki kişiyle oynanan var mı?', 'Evet, {pong} ve {hockey} aynı ekranda iki kişiyle de oynanır.']],
    },
    yaris: {
      name: 'Araba ve yarış', head: 'Araba, bisiklet ve yarış oyunları', description: 'Yarış arabası, dev tekerlekli kamyon, bisiklet ve kızak sür, engelleri aş. Ücretsiz yarış oyunları, elini oynatarak ya da dokunarak, indirme yok.',
      intro: 'Direksiyon senin elin. Kiminde rakipleri geçersin, kiminde aracı devirmeden yolun sonuna varırsın.',
      qa: [['Hangi araçlar var?', '{racer} yarış arabası, {climber} arazi arabası, {trial} dev tekerlekli kamyon, {bike} bisiklet, {sled} kızak oyunudur.'], ['Direksiyonum yok, nasıl sürerim?', 'Kamera açıkken elini oynatırsın. Kamerasız oynamak için “{touch}” düğmesine bas, sonra parmağını ya da fareyi kullan.']],
    },
    macera: {
      name: 'Macera ve zıplama', head: 'Zıplama, koşu ve macera oyunları', description: 'Koş, zıpla, iple sallan, roketle uç, labirentten çık, adayı keşfet. Ücretsiz macera oyunları, kamerayla ya da dokunarak, indirme yok.',
      intro: 'Robotu sen yönetirsin: kütüklerin üstünden atla, bulutlara çık, anahtarları bul.',
      qa: [['Benim de zıplamam gerekir mi?', 'Hayır, bu oyunlarda robotu elinle yönetirsin. Kendin zıplamak istersen {dodge} oyununu aç.'], ['Keşfetmeyi sevenlere hangisi uygun?', '{beacon} oyununda anahtar arar, kapı ve köprü açarsın. {hedge} oyununda labirentte yol bulursun.']],
    },
    kelime: {
      name: 'Harf ve kelime', head: 'Harf ve kelime oyunları', description: 'Harf yaz, ilk sesi bul, heceleri birleştir, gizli kelimeyi çöz, yazım yanlışını yakala. Ücretsiz kelime oyunları, kamerayla ya da dokunarak.',
      intro: 'İlk harflerden yazım kurallarına kadar okuma yazmanın her adımı için bir oyun var.',
      qa: [['Okumayı yeni öğrenen hangisiyle başlasın?', '{trace} harflerin yazılışını, {onset} sözcüğün ilk sesini çalıştırır. Sonra {syllables} ve {words} gelir.'], ['İyi okuyanlar ne oynasın?', '{typo}, {yarn} ve {lantern} daha çok dikkat ister. Yabancı dil çalışmak için {lingo} var.']],
    },
    yaratici: {
      name: 'Yarat ve süsle', head: 'Yemek, ev süsleme ve boyama oyunları', description: 'Yemek pişir, evi döşe, bahçe kur, bebek robota bak, resim boya, maske yap. Ücretsiz yaratıcı oyunlar, kamerayla ya da dokunarak, indirme yok.',
      intro: 'Burada kazanmaktan çok yapmak önemli: pişir, süsle, boya, kur.',
      qa: [['Resim yapmayı sevenlere hangisi uygun?', '{color} hazır resimleri boyatır, {free} havada serbest çizdirir, {mask} hayvan maskesi yaptırır.'], ['Ev ve bakım oyunları hangileri?', '{cottage} evi döşetir, {bistro} yemek pişirtir, {orchard} sebze yetiştirtir, {pamper} bebek robota baktırır.']],
    },
  },
  de: {
    more: 'Spielbereiche',
    el: {
      name: 'Mit den Händen', head: 'Spiele mit Handbewegungen', description: 'Die Kamera sieht deine Hand und du spielst in der Luft: Ballons, Früchte, Maulwürfe. Kostenlos im Browser, ohne Download.',
      intro: 'Hier ist deine Hand die Maus und der Controller. Die Kamera folgt deinen Fingern und du berührst Ballons oder Früchte einfach in der Luft.',
      qa: [['Wie weit weg soll ich sein?', 'Etwa eine Armlänge von der Kamera entfernt, im Sitzen oder Stehen. Die ganze Hand sollte im Bild sein und das Licht von vorn kommen.'], ['Auf welchen Geräten läuft das?', 'Auf Handy, Tablet und Computer mit Kamera und aktuellem Browser. Du musst nichts installieren, die Bewegungserkennung wird beim ersten Spiel einmal geladen.']],
    },
    beden: {
      name: 'Mit dem ganzen Körper', head: 'Bewegungsspiele mit dem ganzen Körper', description: 'Springen, ducken, Bälle treffen, das Tor halten. Die Kamera erkennt deine Bewegung, eine Konsole brauchst du nicht. Kostenlos im Browser.',
      intro: 'Steh auf und stell dich vor den Bildschirm. Die Kamera sieht dich von Kopf bis Fuß, und Bälle und Hindernisse reagieren auf deine Bewegung.',
      qa: [['Wie viel Platz brauche ich?', 'Geh zwei bis drei Meter von der Kamera zurück und halte rundum eine Armlänge frei. Räum den Boden frei und spiel auf rutschfestem Untergrund.'], ['Geht das auch auf dem großen Bildschirm?', 'Ja. Verbinde einen Computer mit Kamera per Kabel mit dem Fernseher und stell die Kamera über oder unter den Bildschirm, sodass sie dich sieht.']],
    },
    muzik: {
      name: 'Musik', head: 'Musikspiele zum Spielen in der Luft', description: 'Saxofon, Trompete, Gitarre, Geige, Schlagzeug und Klavier in der Luft spielen. Ohne Instrument, die Kamera folgt deinen Fingern. Kostenlos.',
      intro: 'Das Instrument ist auf dem Bildschirm, die Tasten liegen unter deinen Fingern. Spiel frei oder folge Schritt für Schritt einer bekannten Melodie.',
      qa: [['Muss ich Noten lesen können?', 'Nein. Fang mit Schlagzeug oder Klavier an, dort klingt alles, was du berührst. Im Rhythmusspiel zeigen dir Ringe, wann du treffen musst.'], ['Was tun, wenn nichts zu hören ist?', 'Dreh die Lautstärke auf und schalte den Stummmodus am Handy aus. Prüf auch den Tonknopf im Spiel.']],
    },
    kucukler: {
      name: 'Für die Kleinen', head: 'Einfache Spiele für kleine Kinder', description: 'Seifenblasen, Ballons, Trommeln: einfache Spiele, für die man nicht lesen muss, zum gemeinsamen Spielen mit Erwachsenen. Kostenlos.',
      intro: 'Diese Spiele versteht man ohne zu lesen: berühren, und es platzt oder klingt. Am einfachsten ist das Schaumspiel, dort gibt es weder Zeit noch Punkte.',
      qa: [['Kann mein Kind allein spielen?', 'Sei beim ersten Start dabei: Erlaube selbst die Kamera und stell das Gerät sicher auf. Bleib auch beim Spielen in der Nähe.'], ['Wird das Kamerabild gespeichert?', 'Das Bild verlässt das Gerät nicht und wird nicht an uns gesendet. Ein Video entsteht nur, wenn jemand auf Aufnahme drückt, und es bleibt auf dem Gerät.']],
    },
    sinif: {
      name: 'Bewegungspause im Unterricht', head: 'Bewegungspausen für den Unterricht', description: 'Ein paar Minuten Bewegung zwischendurch: Posen, springen, ducken, Tor halten. Ein Computer mit Kamera genügt. Kostenlos, ohne Anmeldung.',
      intro: 'Ein einziger Computer mit Kamera an der digitalen Tafel oder am Beamer genügt. Ein Kind spielt vor der Kamera, die anderen machen die Bewegung am Platz mit.',
      qa: [['Wie gestalte ich die Pause?', 'Beginnen Sie mit dem Posenspiel, denn dabei kann die ganze Klasse am Platz mitmachen. Die Kamera verfolgt eine Person, wechseln Sie deshalb nach jeder Runde.'], ['Werden Bilder der Kinder übertragen?', 'Nein, die Bewegungserkennung läuft im Browser und es gibt keine Anmeldung. Lassen Sie die Videoaufnahme aus und beachten Sie die Kameraregeln Ihrer Schule.'], ['Was sollte ich vorbereiten?', 'Öffnen Sie das Spiel einmal vor der Stunde, damit die Dateien geladen sind. Schaffen Sie Platz um das spielende Kind und prüfen Sie, ob es ganz im Bild ist.']],
    },
    matematik: {
      name: 'Mathe', head: 'Mathe-Spiele für Kinder', description: 'Zählen, rechnen, Einmaleins, Brüche mit Pizza, Uhr stellen, Wechselgeld geben. Kostenlose Mathe-Spiele, mit Kamera oder durch Berühren.',
      intro: 'Vom Zählen bis zum Einmaleins, von Brüchen bis zu Koordinaten: Jedes Spiel hat sein eigenes Thema. Du zeigst mit dem Finger auf die Antwort, und wenn sie falsch ist, siehst du die Lösung oder versuchst es noch einmal.',
      qa: [['Mit welchem Spiel fange ich an?', 'Wer gerade zählen lernt, beginnt mit „{count}“. Für Plus und Minus passt „{quiz}“, für Brüche „{pizza}“ und für das Einmaleins „{tug}“.'], ['Geht es auch ohne Kamera?', 'Ja. In jedem Spiel gibt es den Knopf „{touch}“, danach spielst du durch Berühren oder mit der Maus.']],
    },
    fen: {
      name: 'Natur und Technik', head: 'Natur- und Technikspiele für Kinder', description: 'Planeten ordnen, Stromkreise bauen, Moleküle zusammensetzen, testen, was schwimmt. Kostenlos im Browser, mit Kamera oder durch Berühren.',
      intro: 'Weltall, Strom, Stoffe, Tiere und Pflanzen: In jedem Spiel lernst du ein Thema durch Ausprobieren kennen. Fehlversuche gehören dazu.',
      qa: [['Welche Themen gibt es?', 'In „{solar}“ geht es um Planeten, in „{circuit}“ um Strom, in „{float}“ ums Schwimmen und Sinken und in „{molecule}“ um Moleküle. Auch Mülltrennung, Nahrungsketten und das Wachsen von Pflanzen sind dabei.'], ['Braucht man Material zum Experimentieren?', 'Nein, alle Versuche finden auf dem Bildschirm statt. Wenn ihr zu Hause echte Versuche machen wollt, sollte eine erwachsene Person dabei sein.']],
    },
    zeka: {
      name: 'Denken und Knobeln', head: 'Denkspiele und Rätsel für Kinder', description: 'Wege bauen, Codes knacken, Fehler finden, Paare suchen, Roboter programmieren. Kostenlose Denkspiele, mit Kamera oder durch Berühren.',
      intro: 'Hier gewinnt nicht, wer schnell ist, sondern wer nachdenkt: den Weg finden, die Reihe erkennen, sich etwas merken. Die meisten Spiele gibt es leicht und schwer.',
      qa: [['Welche Spiele sind leichter?', '„{shade}“ und „{seek}“ fangen leicht an. Bei „{rooms}“ und „{maze}“ muss man mehr überlegen.'], ['Kann ich allein spielen?', 'Ja, alle Spiele gehen allein. „{maze}“, „{row}“ und „{pairs}“ könnt ihr auch zu zweit spielen.']],
    },
    ikili: {
      name: 'Zu zweit', head: 'Spiele für zwei an einem Bildschirm', description: 'Spielt zu zweit an einem Bildschirm: Airhockey, Drei in einer Reihe, Paare finden, Einmaleins-Duell. Kostenlos, ohne Anmeldung und Download.',
      intro: 'Ein Bildschirm reicht für zwei. Mal tretet ihr gegeneinander an, mal löst ihr etwas gemeinsam.',
      qa: [['Wie starten wir ein Spiel zu zweit?', 'Startet das Spiel und wählt die Variante für zwei. In manchen Spielen seid ihr abwechselnd dran, in anderen gleichzeitig.'], ['Spielt man mit Fremden im Internet?', 'In den Varianten auf dieser Seite nicht: Beide sitzen oder stehen vor demselben Bildschirm, es gibt keine Spielersuche. Varianten fürs Internet haben „Online“ im Namen; auch dort gibt es keinen Chat, und ein Spitzname erscheint nur, wenn ein Erwachsener es erlaubt.']],
    },
    hayvan: {
      name: 'Tiere', head: 'Tierspiele: Löwe, Katze, Delfin und mehr', description: 'Sei Fuchs, Löwe, Katze, Delfin oder Adler, streife durch Wald, Meer und Himmel und beschütze deine Jungen. Kostenlos, mit Kamera oder per Touch.',
      intro: 'Sieh die Welt mit den Augen eines Tieres: Such Futter, versteck dich, flieg oder schwimm und kümmere dich um die Jungen. Jedes Tier hat sein eigenes Spiel.',
      qa: [['Welche Tiere gibt es?', 'Aus dem Wald Fuchs, Eichhörnchen, Bär und Wolf, aus warmen Ländern Löwe, Elefant und Känguru, aus dem Meer Delfin, Krake und Schildkröte, aus der Luft Adler, Eule und Biene.'], ['Was lernt man über Tiere?', '„{eyes}“ zeigt, wie Tiere die Welt sehen, und „{homes}“, welches Tier wo lebt.']],
    },
    uzay: {
      name: 'Weltraum', head: 'Weltraumspiele für Kinder', description: 'Planeten ordnen, auf dem Mond landen, Satelliten starten, eine Raumstation bauen. Kostenlose Weltraumspiele im Browser, mit Kamera oder per Touch.',
      intro: 'Hier lernst du das Weltall kennen und steuerst selbst ein Raumschiff. Manche Spiele brauchen Wissen, andere eine schnelle Hand.',
      qa: [['Welche Spiele erklären den Weltraum?', 'In „{solar}“ geht es um die Reihenfolge der Planeten, in „{orbit}“ um Satelliten und in „{station}“ um die Teile einer Raumstation.'], ['Wo steuere ich ein Raumschiff?', 'In „{meteor}“ und „{patrol}“ räumst du Felsbrocken aus dem Weg, in „{lander}“ landest du sanft auf dem Mond.']],
    },
    spor: {
      name: 'Ball und Sport', head: 'Sportspiele: Fußball, Basketball, Bowling, Tennis', description: 'Halt das Tor, schieß Elfmeter, wirf Körbe, spiel Bowling, Minigolf, Tennis und Billard. Kostenlose Sportspiele, mit Kamera oder per Touch.',
      intro: 'Du wirfst den Ball mit der Hand, hältst ihn mit dem Fuß hoch oder wehrst ihn mit dem ganzen Körper ab. Alles läuft im Browser.',
      qa: [['Bei welchen Spielen bewege ich mich richtig?', '„{kick}“ und „{keeper}“ folgen deinem ganzen Körper, dafür stehst du auf. Bei den anderen reicht deine Hand.'], ['Gibt es Spiele für zwei?', 'Ja, „{pong}“ und „{hockey}“ könnt ihr auch zu zweit an einem Bildschirm spielen.']],
    },
    yaris: {
      name: 'Autos und Rennen', head: 'Autospiele, Fahrradspiele und Rennspiele', description: 'Fahr Rennauto, Truck mit Riesenrädern, Fahrrad und Schlitten und meistere Hindernisse. Kostenlose Rennspiele, mit der Hand oder per Touch gesteuert.',
      intro: 'Deine Hand ist das Lenkrad. Mal überholst du andere, mal kommst du ans Ziel, ohne umzukippen.',
      qa: [['Welche Fahrzeuge gibt es?', 'In „{racer}“ fährst du ein Rennauto, in „{climber}“ einen Geländewagen, in „{trial}“ einen Truck mit Riesenrädern, in „{bike}“ ein Fahrrad und in „{sled}“ einen Schlitten.'], ['Wie lenke ich ohne Lenkrad?', 'Mit Kamera bewegst du deine Hand. Ohne Kamera tippst du auf „{touch}“ und steuerst mit dem Finger oder der Maus.']],
    },
    macera: {
      name: 'Abenteuer und Springen', head: 'Jump-and-Run-Spiele und Abenteuerspiele', description: 'Lauf, spring, schwing am Seil, flieg mit dem Raketenrucksack und erkunde eine Insel. Kostenlose Abenteuerspiele, mit Kamera oder per Touch.',
      intro: 'Du steuerst den Roboter: Spring über Baumstämme, hüpf auf Wolken und finde die Schlüssel.',
      qa: [['Muss ich selbst springen?', 'Nein, hier steuerst du den Roboter mit der Hand. Wenn du selbst springen willst, starte „{dodge}“.'], ['Was passt, wenn ich gern entdecke?', 'In „{beacon}“ suchst du Schlüssel und öffnest Tore und Brücken. In „{hedge}“ findest du den Weg durchs Labyrinth.']],
    },
    kelime: {
      name: 'Buchstaben und Wörter', head: 'Buchstabenspiele und Wortspiele für Kinder', description: 'Buchstaben schreiben, Anlaute hören, Silben verbinden, geheime Wörter erraten, Fehler finden. Kostenlos, mit Kamera oder per Touch.',
      intro: 'Vom ersten Buchstaben bis zur Rechtschreibung gibt es für jeden Schritt beim Lesen und Schreiben ein Spiel.',
      qa: [['Womit fangen Leseanfänger an?', '„{trace}“ übt das Schreiben der Buchstaben, „{onset}“ den ersten Laut eines Wortes. Danach kommen „{syllables}“ und „{words}“.'], ['Was passt für gute Leser?', '„{typo}“, „{yarn}“ und „{lantern}“ brauchen mehr Aufmerksamkeit. Für Fremdsprachen gibt es „{lingo}“.']],
    },
    yaratici: {
      name: 'Kochen und Gestalten', head: 'Kochspiele, Einrichtungsspiele und Malspiele', description: 'Koch Gerichte, richte ein Haus ein, leg einen Garten an, pflege ein Roboterbaby, male Bilder aus. Kostenlos, mit Kamera oder per Touch.',
      intro: 'Hier zählt das Machen mehr als das Gewinnen: kochen, schmücken, malen, bauen.',
      qa: [['Was passt für Kinder, die gern malen?', 'In „{color}“ malst du Bilder aus, in „{free}“ zeichnest du frei in der Luft und in „{mask}“ bastelst du Tiermasken.'], ['Welche Spiele drehen sich um Haus und Pflege?', 'In „{cottage}“ richtest du ein Haus ein, in „{bistro}“ kochst du, in „{orchard}“ ziehst du Gemüse und in „{pamper}“ versorgst du ein Roboterbaby.']],
    },
  },
  en: {
    more: 'Game collections',
    el: {
      name: 'Hand tracking', head: 'Hand tracking games', description: 'Your camera sees your hand and you play in the air: pop balloons, slice fruit, bop moles. Free in your browser, no download.',
      intro: 'In these games your hand is the mouse and the controller. The camera follows your fingers, so you touch balloons and fruit in mid-air.',
      qa: [['How far away should I be?', 'About an arm’s length from the camera, sitting or standing. Keep your whole hand in the picture, with light in front of you and not behind.'], ['Which devices does it work on?', 'Phones, tablets and computers with a camera and an up-to-date browser. There is nothing to install, and motion tracking downloads once with your first game.']],
    },
    beden: {
      name: 'Whole body', head: 'Whole-body motion games', description: 'Jump, duck, kick the ball, guard the goal. Your webcam follows your moves, so you need no console. Free in your browser.',
      intro: 'Stand up and face the screen. The camera sees you from head to toe, and the balls and obstacles respond to how you move.',
      qa: [['How much space do I need?', 'Step back two or three metres from the camera and keep an arm’s length clear all around. Clear the floor and play on a surface that isn’t slippery.'], ['Can I play on a big screen?', 'Yes. Connect a computer with a camera to your TV with a cable, and place the camera above or below the screen so it faces you.']],
    },
    muzik: {
      name: 'Music', head: 'Air instrument music games', description: 'Play saxophone, trumpet, guitar, violin, drums and piano in the air. No instrument needed, the camera follows your fingers. Free.',
      intro: 'The instrument is on the screen and its keys are under your fingers. Play freely, or follow a well-known tune step by step.',
      qa: [['Do I need to read music?', 'No. Start with the drums or the piano, where everything you touch makes a sound. In the rhythm game, rings show you when to hit.'], ['What if I hear nothing?', 'Turn up the volume and switch off silent mode on your phone. Check the sound button on the game screen too.']],
    },
    kucukler: {
      name: 'For little ones', head: 'Easy games for young children', description: 'Pop foam bubbles, touch balloons, play drums. Easy games with no reading needed, to play together with a grown-up. Free.',
      intro: 'We picked games that make sense without reading: touch it, and it pops or makes a sound. The foam game is the easiest, with no timer and no score.',
      qa: [['Can my child play alone?', 'Be there for the first start: allow the camera yourself and put the device somewhere steady. Stay close while they play.'], ['Is the camera picture saved?', 'The picture never leaves the device and is not sent to us. A video is made only if someone presses record, and it stays on the device.']],
    },
    sinif: {
      name: 'Classroom movement breaks', head: 'Classroom movement break games', description: 'A few minutes of movement between lessons: strike a pose, jump, duck, guard the goal. One computer with a webcam is enough. Free, no sign-up.',
      intro: 'One computer with a camera, connected to a smartboard or projector, is enough. One pupil plays in front of the camera while the others copy the moves at their places.',
      qa: [['How do I run the break?', 'Start with the pose game, because the whole class can copy each pose on the spot. The camera follows one player, so swap players after each round.'], ['Are pictures of pupils sent anywhere?', 'No, motion tracking runs inside the browser and there is no sign-up. Leave video recording off and follow your school’s camera rules.'], ['What should I prepare?', 'Open the game once before the lesson so the tracking files are downloaded. Clear space around the player and check that they fit in the picture from head to toe.']],
    },
    matematik: {
      name: 'Math', head: 'Math games for kids', description: 'Count, add, multiply, learn fractions with pizza, set the clock, give change. Free maths games, played by camera or touch, no sign-up.',
      intro: 'From counting to times tables, from fractions to coordinates, each game has its own topic. You point at the answer, and if it is wrong you see the right one or try again.',
      qa: [['Which game should we start with?', 'If you are learning to count, start with {count}. {quiz} is good for adding and subtracting, {pizza} for fractions and {tug} for times tables.'], ['Can I play without a camera?', 'Yes. Every game has a “{touch}” button, and then you play by touch or with a mouse.']],
    },
    fen: {
      name: 'Science and nature', head: 'Science and nature games for kids', description: 'Put the planets in order, build a circuit, make molecules, test what floats. Free science games in your browser, by camera or touch.',
      intro: 'Space, electricity, materials, animals and plants: each game lets you learn one topic by trying things out. Wrong guesses are part of the fun.',
      qa: [['What topics are there?', '{solar} is about planets, {circuit} about electricity, {float} about floating and sinking, and {molecule} about molecules. There is also recycling, food chains and how plants grow.'], ['Do we need any lab materials?', 'No, every experiment happens on the screen. If you want to try a real experiment at home, have a grown-up with you.']],
    },
    zeka: {
      name: 'Puzzles and logic', head: 'Puzzle and logic games for kids', description: 'Build paths, crack codes, spot the difference, match cards, program a robot. Free puzzle games, by camera or touch, no download.',
      intro: 'Here thinking beats speed: find the path, work out the pattern, remember where things are. Most games have an easy and a hard version.',
      qa: [['Which ones are easier?', '{shade} and {seek} start off easy. {rooms} and {maze} need more thinking.'], ['Can I play on my own?', 'Yes, you can play them all alone. {maze}, {row} and {pairs} also work with two players.']],
    },
    ikili: {
      name: 'Two players', head: 'Two player games on one screen', description: 'Play with a friend or your family on one screen: air hockey, three in a row, matching pairs, a times table duel. Free, no sign-up, no download.',
      intro: 'One screen is enough for two. In some games you compete, in others you solve things together.',
      qa: [['How do we start a two player game?', 'Start the game and choose the version for two players. In some games you take turns, in others you both play at once.'], ['Do we play with strangers online?', 'Not in the versions on this page: both players are at the same screen and there is no matchmaking. Versions played over the internet have “Online” in their name, and those have no chat either; a nickname is shown only if a grown-up allows it.']],
    },
    hayvan: {
      name: 'Animals', head: 'Animal games: lion, cat, dolphin and more', description: 'Be a fox, lion, cat, dolphin or eagle, explore forest, sea and sky and protect your young. Free animal games, by camera or touch.',
      intro: 'See the world through an animal’s eyes: look for food, hide, fly or swim and care for your young. Every animal has its own game.',
      qa: [['Which animals can I play?', 'Fox, squirrel, bear and wolf from the forest, lion, elephant and kangaroo from warm lands, dolphin, octopus and turtle from the sea, and eagle, owl and bee from the air.'], ['What can you learn about animals?', '{eyes} shows how animals see the world, and {homes} is about which animal lives where.']],
    },
    uzay: {
      name: 'Space', head: 'Space games for kids', description: 'Put the planets in order, land on the moon, launch satellites, build a space station. Free space games in your browser, by camera or touch.',
      intro: 'Learn about space and fly a ship yourself. Some games need knowledge, others a quick hand.',
      qa: [['Which games teach about space?', '{solar} is about the order of the planets, {orbit} about how satellites circle, and {station} about the parts of a space station.'], ['Where do I fly a ship?', 'In {meteor} and {patrol} you clear rocks out of the way, and in {lander} you land softly on the moon.']],
    },
    spor: {
      name: 'Ball and sports', head: 'Sports games: soccer, basketball, bowling, tennis', description: 'Guard the goal, take penalties, shoot hoops, play bowling, mini golf, tennis and pool. Free sports games, by camera or touch, no download.',
      intro: 'Throw the ball with your hand, keep it up with your foot or save it with your whole body. Everything runs in your browser.',
      qa: [['Which games really get me moving?', '{kick} and {keeper} follow your whole body, so you stand up for them. For the others your hand is enough.'], ['Are there games for two?', 'Yes, {pong} and {hockey} also work with two players on one screen.']],
    },
    yaris: {
      name: 'Cars and racing', head: 'Car games, bike games and racing games', description: 'Drive a race car, a big-wheel truck, a bike and a sled and get past the obstacles. Free racing games, steered by hand or touch, no download.',
      intro: 'Your hand is the steering wheel. Sometimes you overtake others, sometimes you just need to reach the end without tipping over.',
      qa: [['What can I drive?', '{racer} has a race car, {climber} an off-road buggy, {trial} a truck on giant wheels, {bike} a bike and {sled} a sled.'], ['How do I steer without a wheel?', 'With the camera on, you move your hand. Without a camera, press “{touch}” and use your finger or the mouse.']],
    },
    macera: {
      name: 'Adventure and jumping', head: 'Running, jumping and adventure games', description: 'Run, jump, swing on a rope, fly with a jetpack, find the way out of a maze, explore an island. Free adventure games, by camera or touch.',
      intro: 'You guide the robot: leap over logs, hop up the clouds and find the keys.',
      qa: [['Do I have to jump myself?', 'No, in these games you guide the robot with your hand. If you want to jump yourself, open {dodge}.'], ['Which one is good for explorers?', 'In {beacon} you look for keys and open gates and bridges. In {hedge} you find your way through a maze.']],
    },
    kelime: {
      name: 'Letters and words', head: 'Letter games and word games for kids', description: 'Trace letters, find first sounds, join syllables, guess the hidden word, spot spelling mistakes. Free word games, by camera or touch.',
      intro: 'From the first letters to spelling, there is a game for each step of learning to read and write.',
      qa: [['Where should new readers start?', '{trace} practises writing letters and {onset} the first sound of a word. {syllables} and {words} come next.'], ['What suits good readers?', '{typo}, {yarn} and {lantern} need more attention. For learning another language there is {lingo}.']],
    },
    yaratici: {
      name: 'Create and decorate', head: 'Cooking, decorating and coloring games', description: 'Cook a meal, decorate a house, grow a garden, care for a baby robot, color pictures, make masks. Free creative games, by camera or touch.',
      intro: 'Here making things matters more than winning: cook, decorate, color and build.',
      qa: [['Which are good for children who love drawing?', '{color} has pictures to fill in, {free} lets you draw freely in the air, and in {mask} you make animal masks.'], ['Which games are about home and care?', 'In {cottage} you decorate a house, in {bistro} you cook, in {orchard} you grow vegetables and in {pamper} you look after a baby robot.']],
    },
  },
  fr: {
    more: 'Collections de jeux',
    el: {
      name: 'Avec les mains', head: 'Jeux contrôlés par les mains', description: 'La caméra voit ta main et tu joues dans les airs : ballons, fruits, taupes. Gratuit dans le navigateur, sans téléchargement.',
      intro: 'Ici, ta main remplace la souris et la manette. La caméra suit tes doigts et tu touches les ballons ou les fruits dans les airs.',
      qa: [['À quelle distance dois-je me mettre ?', 'À environ une longueur de bras de la caméra, assis ou debout. Garde toute ta main dans l’image, avec la lumière devant toi et non derrière.'], ['Sur quels appareils ça marche ?', 'Sur téléphone, tablette et ordinateur avec une caméra et un navigateur à jour. Rien à installer : le suivi des mouvements se charge une fois, au premier jeu.']],
    },
    beden: {
      name: 'Avec tout le corps', head: 'Jeux de mouvement avec tout le corps', description: 'Saute, baisse-toi, frappe le ballon, garde le but. La caméra suit tes mouvements, sans console. Gratuit dans le navigateur.',
      intro: 'Lève-toi et place-toi face à l’écran. La caméra te voit de la tête aux pieds, et les ballons et obstacles réagissent à tes mouvements.',
      qa: [['Combien de place faut-il ?', 'Recule de deux ou trois mètres et garde une longueur de bras libre autour de toi. Dégage le sol et joue sur une surface qui ne glisse pas.'], ['Puis-je jouer sur un grand écran ?', 'Oui. Relie un ordinateur avec caméra à la télévision par un câble et place la caméra au-dessus ou en dessous de l’écran, tournée vers toi.']],
    },
    muzik: {
      name: 'Musique', head: 'Jeux de musique à jouer dans les airs', description: 'Joue du saxophone, de la trompette, de la guitare, du violon, de la batterie et du piano dans les airs. Sans instrument, gratuit.',
      intro: 'L’instrument est à l’écran et ses touches sont sous tes doigts. Joue librement ou suis pas à pas un air connu.',
      qa: [['Faut-il savoir lire la musique ?', 'Non. Commence par la batterie ou le piano : tout ce que tu touches fait un son. Dans le jeu de rythme, des anneaux montrent quand frapper.'], ['Et si je n’entends rien ?', 'Monte le volume et désactive le mode silencieux du téléphone. Vérifie aussi le bouton du son dans le jeu.']],
    },
    kucukler: {
      name: 'Pour les petits', head: 'Jeux faciles pour les jeunes enfants', description: 'Bulles de mousse, ballons, batterie : des jeux faciles, sans lecture, à partager avec un adulte. Gratuit.',
      intro: 'Nous avons choisi des jeux qui se comprennent sans lire : on touche, ça éclate ou ça sonne. Le jeu de la mousse est le plus simple, sans chronomètre ni score.',
      qa: [['Mon enfant peut-il jouer seul ?', 'Soyez présent au premier lancement : autorisez vous-même la caméra et posez l’appareil sur un support stable. Restez à côté pendant le jeu.'], ['L’image de la caméra est-elle enregistrée ?', 'L’image ne quitte pas l’appareil et ne nous est pas envoyée. Une vidéo n’est créée que si quelqu’un lance l’enregistrement, et elle reste sur l’appareil.']],
    },
    sinif: {
      name: 'Pause active en classe', head: 'Jeux de pause active pour la classe', description: 'Quelques minutes de mouvement entre deux leçons : poses, sauts, but à garder. Un ordinateur avec caméra suffit. Gratuit, sans inscription.',
      intro: 'Un seul ordinateur avec caméra, relié au tableau numérique ou au vidéoprojecteur, suffit. Un élève joue devant la caméra et les autres imitent les gestes à leur place.',
      qa: [['Comment organiser la pause ?', 'Commencez par le jeu des poses, que toute la classe peut imiter sur place. La caméra suit une seule personne : changez de joueur à chaque tour.'], ['Les images des élèves sont-elles envoyées ?', 'Non, le suivi se fait dans le navigateur, sans inscription. Laissez l’enregistrement vidéo désactivé et respectez les règles de votre école sur les caméras.'], ['Que faut-il préparer ?', 'Ouvrez le jeu une fois avant le cours pour charger les fichiers. Dégagez l’espace autour du joueur et vérifiez qu’il apparaît de la tête aux pieds.']],
    },
    matematik: {
      name: 'Maths', head: 'Jeux de maths pour enfants', description: 'Compter, calculer, multiplier, découvrir les fractions avec une pizza, régler l’heure, rendre la monnaie. Gratuit, avec ou sans caméra.',
      intro: 'Du comptage aux tables de multiplication, des fractions aux coordonnées, chaque jeu a son thème. Tu montres la réponse du doigt, et si elle est fausse, tu vois la bonne ou tu réessaies.',
      qa: [['Par quel jeu commencer ?', 'Pour apprendre à compter, commence par « {count} ». « {quiz} » convient aux additions et soustractions, « {pizza} » aux fractions et « {tug} » aux tables de multiplication.'], ['Peut-on jouer sans caméra ?', 'Oui. Chaque jeu a un bouton « {touch} » : tu joues alors en touchant l’écran ou à la souris.']],
    },
    fen: {
      name: 'Sciences et nature', head: 'Jeux de sciences et nature pour enfants', description: 'Range les planètes, monte un circuit, construis des molécules, teste ce qui flotte. Gratuit dans le navigateur, avec ou sans caméra.',
      intro: 'L’espace, l’électricité, la matière, les animaux et les plantes : chaque jeu fait découvrir un thème en essayant. Se tromper fait partie du jeu.',
      qa: [['Quels thèmes y a-t-il ?', '« {solar} » parle des planètes, « {circuit} » de l’électricité, « {float} » de ce qui flotte et « {molecule} » des molécules. Il y a aussi le tri des déchets, les chaînes alimentaires et la croissance des plantes.'], ['Faut-il du matériel d’expérience ?', 'Non, toutes les expériences se passent à l’écran. Pour une vraie expérience à la maison, demandez à un adulte d’être présent.']],
    },
    zeka: {
      name: 'Réflexion et énigmes', head: 'Jeux de réflexion et de logique', description: 'Construis des chemins, perce des codes, trouve les différences, programme un robot. Jeux de logique gratuits, avec ou sans caméra.',
      intro: 'Ici, réfléchir compte plus qu’aller vite : trouve le chemin, devine la suite, retiens où sont les choses. La plupart des jeux ont une version facile et une difficile.',
      qa: [['Lesquels sont les plus faciles ?', '« {shade} » et « {seek} » commencent en douceur. « {rooms} » et « {maze} » demandent plus de réflexion.'], ['Puis-je jouer seul ?', 'Oui, tous se jouent seul. « {maze} », « {row} » et « {pairs} » se jouent aussi à deux.']],
    },
    ikili: {
      name: 'À deux', head: 'Jeux à deux sur le même écran', description: 'Jouez à deux sur un seul écran : air hockey, trois en ligne, paires, duel de tables de multiplication. Gratuit, sans inscription.',
      intro: 'Un seul écran suffit pour deux. Parfois vous vous affrontez, parfois vous cherchez ensemble.',
      qa: [['Comment lancer une partie à deux ?', 'Démarrez le jeu et choisissez la version pour deux joueurs. Dans certains jeux vous jouez à tour de rôle, dans d’autres en même temps.'], ['Joue-t-on avec des inconnus en ligne ?', 'Pas dans les versions de cette page : les deux joueurs sont devant le même écran, sans recherche d’adversaire. Les versions jouées par internet portent la mention « En ligne » ; elles n’ont pas de chat non plus, et un surnom n’apparaît que si un adulte l’autorise.']],
    },
    hayvan: {
      name: 'Animaux', head: 'Jeux d’animaux : lion, chat, dauphin et autres', description: 'Deviens renard, lion, chat, dauphin ou aigle, explore la forêt, la mer et le ciel, protège tes petits. Gratuit, avec ou sans caméra.',
      intro: 'Vois le monde avec les yeux d’un animal : cherche à manger, cache-toi, vole ou nage et prends soin de tes petits. Chaque animal a son propre jeu.',
      qa: [['Quels animaux y a-t-il ?', 'De la forêt, le renard, l’écureuil, l’ours et le loup. Des pays chauds, le lion, l’éléphant et le kangourou. De la mer, le dauphin, la pieuvre et la tortue. Du ciel, l’aigle, la chouette et l’abeille.'], ['Qu’apprend-on sur les animaux ?', '« {eyes} » montre comment les animaux voient le monde, et « {homes} » où vit chaque animal.']],
    },
    uzay: {
      name: 'Espace', head: 'Jeux sur l’espace pour enfants', description: 'Range les planètes, pose-toi sur la Lune, lance des satellites, construis une station spatiale. Jeux gratuits en ligne, avec ou sans caméra.',
      intro: 'Ici, tu découvres l’espace et tu pilotes toi-même un vaisseau. Certains jeux demandent des connaissances, d’autres une main rapide.',
      qa: [['Quels jeux expliquent l’espace ?', '« {solar} » parle de l’ordre des planètes, « {orbit} » des satellites et « {station} » des parties d’une station spatiale.'], ['Où peut-on piloter un vaisseau ?', 'Dans « {meteor} » et « {patrol} », tu écartes les rochers. Dans « {lander} », tu te poses en douceur sur la Lune.']],
    },
    spor: {
      name: 'Ballon et sport', head: 'Jeux de sport : foot, basket, bowling, tennis', description: 'Garde le but, tire des penaltys, marque des paniers, joue au bowling, au mini-golf, au tennis et au billard. Gratuit, avec ou sans caméra.',
      intro: 'Tu lances le ballon à la main, tu jongles avec le pied ou tu arrêtes le tir avec tout ton corps. Tout se passe dans le navigateur.',
      qa: [['Quels jeux font vraiment bouger ?', '« {kick} » et « {keeper} » suivent tout ton corps, il faut donc se lever. Pour les autres, la main suffit.'], ['Y a-t-il des jeux à deux ?', 'Oui, « {pong} » et « {hockey} » se jouent aussi à deux sur le même écran.']],
    },
    yaris: {
      name: 'Voitures et courses', head: 'Jeux de voiture, de vélo et de course', description: 'Conduis une voiture de course, un camion à roues géantes, un vélo et une luge. Jeux de course gratuits en ligne, avec ou sans caméra.',
      intro: 'Ta main sert de volant. Parfois tu dépasses les autres, parfois il faut arriver au bout sans se renverser.',
      qa: [['Que peut-on conduire ?', 'Une voiture de course dans « {racer} », un tout-terrain dans « {climber} », un camion à roues géantes dans « {trial} », un vélo dans « {bike} » et une luge dans « {sled} ».'], ['Comment diriger sans volant ?', 'Avec la caméra, tu bouges la main. Sans caméra, appuie sur « {touch} » et utilise ton doigt ou la souris.']],
    },
    macera: {
      name: 'Aventure et sauts', head: 'Jeux d’aventure, de course et de saut', description: 'Cours, saute, balance-toi à une corde, vole en jetpack, sors du labyrinthe, explore une île. Jeux d’aventure gratuits, avec ou sans caméra.',
      intro: 'Tu guides le robot : saute par-dessus les troncs, monte sur les nuages et trouve les clés.',
      qa: [['Dois-je sauter moi-même ?', 'Non, dans ces jeux tu guides le robot avec la main. Pour sauter toi-même, ouvre « {dodge} ».'], ['Lequel choisir si on aime explorer ?', 'Dans « {beacon} », tu cherches des clés et tu ouvres des portes et des ponts. Dans « {hedge} », tu trouves ton chemin dans un labyrinthe.']],
    },
    kelime: {
      name: 'Lettres et mots', head: 'Jeux de lettres et de mots pour enfants', description: 'Trace des lettres, trouve le premier son, assemble des syllabes, devine le mot caché, repère les fautes. Gratuit, avec ou sans caméra.',
      intro: 'Des premières lettres à l’orthographe, il y a un jeu pour chaque étape de la lecture et de l’écriture.',
      qa: [['Par quoi commencer quand on apprend à lire ?', '« {trace} » fait écrire les lettres, « {onset} » fait écouter le premier son d’un mot. Viennent ensuite « {syllables} » et « {words} ».'], ['Et pour ceux qui lisent bien ?', '« {typo} », « {yarn} » et « {lantern} » demandent plus d’attention. Pour une langue étrangère, il y a « {lingo} ».']],
    },
    yaratici: {
      name: 'Créer et décorer', head: 'Jeux de cuisine, de décoration et de coloriage', description: 'Cuisine, décore une maison, cultive un jardin, occupe-toi d’un bébé robot, colorie, fabrique des masques. Gratuit, avec ou sans caméra.',
      intro: 'Ici, faire compte plus que gagner : cuisine, décore, colorie, construis.',
      qa: [['Lesquels choisir quand on aime dessiner ?', '« {color} » propose des images à colorier, « {free} » laisse dessiner librement en l’air, et « {mask} » fait créer des masques d’animaux.'], ['Quels jeux parlent de maison et de soins ?', '« {cottage} » fait décorer une maison, « {bistro} » cuisiner, « {orchard} » cultiver des légumes et « {pamper} » prendre soin d’un bébé robot.']],
    },
  },
  es: {
    more: 'Colecciones de juegos',
    el: {
      name: 'Con las manos', head: 'Juegos que se controlan con las manos', description: 'La cámara ve tu mano y juegas en el aire: globos, frutas, topos. Gratis en el navegador, sin descargas.',
      intro: 'Aquí tu mano es el ratón y el mando. La cámara sigue tus dedos y tocas los globos o las frutas en el aire.',
      qa: [['¿A qué distancia me pongo?', 'A un brazo de distancia de la cámara, sentado o de pie. Que se vea toda la mano y que la luz te llegue de frente, no por detrás.'], ['¿En qué dispositivos funciona?', 'En móviles, tabletas y ordenadores con cámara y un navegador actualizado. No hay que instalar nada: el seguimiento de movimiento se descarga una vez, con el primer juego.']],
    },
    beden: {
      name: 'Con todo el cuerpo', head: 'Juegos de movimiento con todo el cuerpo', description: 'Salta, agáchate, golpea el balón, defiende la portería. La cámara sigue tus movimientos, sin consola. Gratis en el navegador.',
      intro: 'Ponte de pie frente a la pantalla. La cámara te ve de la cabeza a los pies, y los balones y obstáculos responden a tus movimientos.',
      qa: [['¿Cuánto espacio necesito?', 'Aléjate dos o tres metros de la cámara y deja libre un brazo de distancia a tu alrededor. Despeja el suelo y juega donde no resbale.'], ['¿Puedo jugar en una pantalla grande?', 'Sí. Conecta por cable un ordenador con cámara al televisor y coloca la cámara encima o debajo de la pantalla, mirando hacia ti.']],
    },
    muzik: {
      name: 'Música', head: 'Juegos de música para tocar en el aire', description: 'Toca el saxofón, la trompeta, la guitarra, el violín, la batería y el piano en el aire. Sin instrumento y gratis.',
      intro: 'El instrumento está en la pantalla y sus teclas, bajo tus dedos. Toca libremente o sigue paso a paso una melodía conocida.',
      qa: [['¿Necesito saber leer música?', 'No. Empieza con la batería o el piano: todo lo que tocas suena. En el juego de ritmo, unos aros te indican cuándo golpear.'], ['¿Y si no oigo nada?', 'Sube el volumen y quita el modo silencio del móvil. Mira también el botón de sonido del juego.']],
    },
    kucukler: {
      name: 'Para pequeños', head: 'Juegos fáciles para niños pequeños', description: 'Burbujas de espuma, globos, batería: juegos fáciles que no necesitan lectura, para jugar junto a un adulto. Gratis.',
      intro: 'Elegimos juegos que se entienden sin leer: tocas y explota o suena. El de la espuma es el más fácil, sin tiempo ni puntos.',
      qa: [['¿Puede jugar solo mi hijo?', 'Acompáñalo la primera vez: da tú el permiso de la cámara y coloca el dispositivo en un lugar firme. Quédate cerca mientras juega.'], ['¿Se guarda la imagen de la cámara?', 'La imagen no sale del dispositivo ni se nos envía. Solo se crea un vídeo si alguien pulsa grabar, y se queda en el dispositivo.']],
    },
    sinif: {
      name: 'Pausa activa en clase', head: 'Juegos de pausa activa para clase', description: 'Unos minutos de movimiento entre clases: poses, saltos, defender la portería. Basta un ordenador con cámara. Gratis y sin registro.',
      intro: 'Basta un ordenador con cámara conectado a la pizarra digital o al proyector. Un alumno juega ante la cámara y los demás imitan los movimientos en su sitio.',
      qa: [['¿Cómo organizo la pausa?', 'Empieza por el juego de las poses, porque toda la clase puede imitarlas sin moverse del sitio. La cámara sigue a una persona, así que cambia de jugador en cada ronda.'], ['¿Se envían imágenes de los alumnos?', 'No, el seguimiento se hace dentro del navegador y no hay registro. Deja apagada la grabación de vídeo y sigue las normas de tu centro sobre cámaras.'], ['¿Qué debo preparar?', 'Abre el juego una vez antes de la clase para que se descarguen los archivos. Deja espacio alrededor del jugador y comprueba que se le ve de la cabeza a los pies.']],
    },
    matematik: {
      name: 'Matemáticas', head: 'Juegos de matemáticas para niños', description: 'Cuenta, suma, multiplica, aprende fracciones con pizza, pon el reloj en hora, da el cambio. Gratis, con cámara o tocando la pantalla.',
      intro: 'De contar a las tablas de multiplicar, de las fracciones a las coordenadas: cada juego tiene su tema. Señalas la respuesta con el dedo y, si fallas, ves la correcta o lo intentas otra vez.',
      qa: [['¿Con qué juego empezamos?', 'Para aprender a contar, empieza con «{count}». «{quiz}» va bien para sumar y restar, «{pizza}» para las fracciones y «{tug}» para las tablas.'], ['¿Se puede jugar sin cámara?', 'Sí. Cada juego tiene el botón «{touch}», y entonces juegas tocando la pantalla o con el ratón.']],
    },
    fen: {
      name: 'Ciencia y naturaleza', head: 'Juegos de ciencia y naturaleza para niños', description: 'Ordena los planetas, monta un circuito, crea moléculas, prueba qué flota. Juegos de ciencia gratis, con cámara o tocando la pantalla.',
      intro: 'Espacio, electricidad, materiales, animales y plantas: en cada juego descubres un tema probando. Equivocarse también es parte del juego.',
      qa: [['¿Qué temas hay?', '«{solar}» trata de los planetas, «{circuit}» de la electricidad, «{float}» de lo que flota y «{molecule}» de las moléculas. También hay reciclaje, cadenas alimentarias y crecimiento de las plantas.'], ['¿Hace falta material de laboratorio?', 'No, todos los experimentos ocurren en la pantalla. Si queréis hacer uno de verdad en casa, que haya un adulto con vosotros.']],
    },
    zeka: {
      name: 'Ingenio y lógica', head: 'Juegos de ingenio y lógica', description: 'Construye caminos, descifra códigos, encuentra diferencias, programa un robot. Juegos de lógica gratis, con cámara o tocando la pantalla.',
      intro: 'Aquí pensar vale más que correr: encuentra el camino, descubre la serie, recuerda dónde está cada cosa. La mayoría tiene versión fácil y difícil.',
      qa: [['¿Cuáles son más fáciles?', '«{shade}» y «{seek}» empiezan fácil. «{rooms}» y «{maze}» hacen pensar más.'], ['¿Puedo jugar solo?', 'Sí, a todos se puede jugar solo. «{maze}», «{row}» y «{pairs}» también son para dos.']],
    },
    ikili: {
      name: 'Para dos', head: 'Juegos para dos en la misma pantalla', description: 'Jugad dos en una sola pantalla: hockey de aire, tres en línea, parejas, duelo de multiplicar. Gratis, sin registro ni descargas.',
      intro: 'Con una pantalla basta para dos. En unos juegos competís y en otros resolvéis juntos.',
      qa: [['¿Cómo empezamos una partida para dos?', 'Iniciad el juego y elegid la versión para dos jugadores. En unos juegos vais por turnos y en otros jugáis a la vez.'], ['¿Se juega con desconocidos por internet?', 'En las versiones de esta página, no: los dos jugadores están ante la misma pantalla y no hay búsqueda de rivales. Las versiones que se juegan por internet llevan «En línea» en el nombre; tampoco tienen chat, y un apodo solo aparece si una persona adulta lo permite.']],
    },
    hayvan: {
      name: 'Animales', head: 'Juegos de animales: león, gato, delfín y más', description: 'Sé un zorro, un león, un gato, un delfín o un águila, explora bosque, mar y cielo y protege a tus crías. Gratis, con cámara o tocando la pantalla.',
      intro: 'Mira el mundo con los ojos de un animal: busca comida, escóndete, vuela o nada y cuida de tus crías. Cada animal tiene su propio juego.',
      qa: [['¿Qué animales hay?', 'Del bosque, el zorro, la ardilla, el oso y el lobo. De tierras cálidas, el león, el elefante y el canguro. Del mar, el delfín, el pulpo y la tortuga. Del aire, el águila, la lechuza y la abeja.'], ['¿Qué se aprende sobre los animales?', '«{eyes}» muestra cómo ven el mundo los animales y «{homes}», dónde vive cada uno.']],
    },
    uzay: {
      name: 'Espacio', head: 'Juegos del espacio para niños', description: 'Ordena los planetas, aterriza en la Luna, lanza satélites, monta una estación espacial. Juegos gratis online, con cámara o tocando la pantalla.',
      intro: 'Aquí aprendes sobre el espacio y pilotas tu propia nave. Unos juegos piden saber y otros, una mano rápida.',
      qa: [['¿Qué juegos enseñan sobre el espacio?', '«{solar}» trata del orden de los planetas, «{orbit}» de los satélites y «{station}» de las partes de una estación espacial.'], ['¿Dónde se pilota una nave?', 'En «{meteor}» y «{patrol}» apartas las rocas, y en «{lander}» aterrizas con suavidad en la Luna.']],
    },
    spor: {
      name: 'Balón y deportes', head: 'Juegos de deportes: fútbol, baloncesto, bolos', description: 'Para goles, tira penaltis, encesta, juega a los bolos, minigolf, tenis y billar. Juegos de deportes gratis, con cámara o tocando la pantalla.',
      intro: 'Lanzas la pelota con la mano, le das toques con el pie o paras con todo el cuerpo. Todo funciona en el navegador.',
      qa: [['¿Con cuáles me muevo de verdad?', '«{kick}» y «{keeper}» siguen todo tu cuerpo, así que hay que ponerse de pie. En los demás basta la mano.'], ['¿Hay juegos para dos?', 'Sí, a «{pong}» y «{hockey}» también pueden jugar dos en la misma pantalla.']],
    },
    yaris: {
      name: 'Coches y carreras', head: 'Juegos de coches, bicis y carreras', description: 'Conduce un coche de carreras, un camión de ruedas gigantes, una bici y un trineo. Juegos de carreras gratis, con cámara o tocando la pantalla.',
      intro: 'Tu mano es el volante. Unas veces adelantas a los demás y otras tienes que llegar al final sin volcar.',
      qa: [['¿Qué se puede conducir?', 'Un coche de carreras en «{racer}», un todoterreno en «{climber}», un camión de ruedas gigantes en «{trial}», una bici en «{bike}» y un trineo en «{sled}».'], ['¿Cómo conduzco sin volante?', 'Con la cámara, mueves la mano. Sin cámara, pulsa «{touch}» y usa el dedo o el ratón.']],
    },
    macera: {
      name: 'Aventura y saltos', head: 'Juegos de aventuras, correr y saltar', description: 'Corre, salta, balancéate en una cuerda, vuela con cohetes, sal del laberinto, explora una isla. Gratis, con cámara o tocando la pantalla.',
      intro: 'Tú guías al robot: salta troncos, sube por las nubes y encuentra las llaves.',
      qa: [['¿Tengo que saltar yo?', 'No, en estos juegos guías al robot con la mano. Si quieres saltar tú, abre «{dodge}».'], ['¿Cuál va bien si me gusta explorar?', 'En «{beacon}» buscas llaves y abres puertas y puentes. En «{hedge}» encuentras el camino en un laberinto.']],
    },
    kelime: {
      name: 'Letras y palabras', head: 'Juegos de letras y palabras para niños', description: 'Traza letras, busca el primer sonido, une sílabas, adivina la palabra, caza faltas de ortografía. Gratis, con cámara o tocando la pantalla.',
      intro: 'Desde las primeras letras hasta la ortografía, hay un juego para cada paso de leer y escribir.',
      qa: [['¿Por dónde empieza quien aprende a leer?', '«{trace}» practica la escritura de las letras y «{onset}», el primer sonido de la palabra. Después vienen «{syllables}» y «{words}».'], ['¿Y para quien ya lee bien?', '«{typo}», «{yarn}» y «{lantern}» piden más atención. Para otro idioma está «{lingo}».']],
    },
    yaratici: {
      name: 'Crear y decorar', head: 'Juegos de cocina, decorar y colorear', description: 'Cocina, decora una casa, cultiva un huerto, cuida a un robot bebé, colorea y crea máscaras. Gratis, con cámara o tocando la pantalla.',
      intro: 'Aquí importa más hacer que ganar: cocina, decora, colorea y construye.',
      qa: [['¿Cuáles van bien si me gusta dibujar?', 'En «{color}» coloreas dibujos, en «{free}» dibujas libremente en el aire y en «{mask}» creas máscaras de animales.'], ['¿Qué juegos son de casa y cuidados?', 'En «{cottage}» decoras una casa, en «{bistro}» cocinas, en «{orchard}» cultivas verduras y en «{pamper}» cuidas a un robot bebé.']],
    },
  },
  it: {
    more: 'Raccolte di giochi',
    el: {
      name: 'Con le mani', head: 'Giochi da controllare con le mani', description: 'La fotocamera vede la tua mano e giochi nell’aria: palloncini, frutta, talpe. Gratis nel browser, senza scaricare nulla.',
      intro: 'Qui la tua mano è il mouse e il controller. La fotocamera segue le dita e tu tocchi palloncini e frutta nell’aria.',
      qa: [['A che distanza devo stare?', 'A circa un braccio dalla fotocamera, seduto o in piedi. Tieni tutta la mano nell’immagine, con la luce davanti a te e non alle spalle.'], ['Su quali dispositivi funziona?', 'Su telefoni, tablet e computer con fotocamera e un browser aggiornato. Non devi installare nulla: il rilevamento dei movimenti si scarica una volta, al primo gioco.']],
    },
    beden: {
      name: 'Con tutto il corpo', head: 'Giochi di movimento con tutto il corpo', description: 'Salta, abbassati, colpisci la palla, difendi la porta. La fotocamera segue i tuoi movimenti, senza console. Gratis nel browser.',
      intro: 'Alzati e mettiti davanti allo schermo. La fotocamera ti vede dalla testa ai piedi, e palle e ostacoli reagiscono ai tuoi movimenti.',
      qa: [['Quanto spazio serve?', 'Allontanati di due o tre metri dalla fotocamera e lascia libero lo spazio di un braccio intorno a te. Sgombra il pavimento e gioca dove non si scivola.'], ['Posso giocare su un grande schermo?', 'Sì. Collega con un cavo un computer con fotocamera al televisore e metti la fotocamera sopra o sotto lo schermo, rivolta verso di te.']],
    },
    muzik: {
      name: 'Musica', head: 'Giochi musicali da suonare nell’aria', description: 'Suona sassofono, tromba, chitarra, violino, batteria e pianoforte nell’aria. Senza strumento, la fotocamera segue le dita. Gratis.',
      intro: 'Lo strumento è sullo schermo e i tasti sono sotto le tue dita. Suona liberamente o segui passo passo una melodia famosa.',
      qa: [['Devo saper leggere la musica?', 'No. Comincia con la batteria o il pianoforte: tutto ciò che tocchi suona. Nel gioco di ritmo, gli anelli ti mostrano quando colpire.'], ['E se non sento nulla?', 'Alza il volume e disattiva la modalità silenziosa del telefono. Controlla anche il pulsante dell’audio nel gioco.']],
    },
    kucukler: {
      name: 'Per i più piccoli', head: 'Giochi facili per bambini piccoli', description: 'Bolle di schiuma, palloncini, batteria: giochi facili, senza bisogno di leggere, da fare insieme a un adulto. Gratis.',
      intro: 'Abbiamo scelto giochi che si capiscono senza leggere: tocchi, e qualcosa scoppia o suona. Il gioco della schiuma è il più facile, senza tempo né punti.',
      qa: [['Mio figlio può giocare da solo?', 'Resta con lui al primo avvio: dai tu il permesso alla fotocamera e appoggia il dispositivo in modo stabile. Stagli vicino mentre gioca.'], ['L’immagine della fotocamera viene salvata?', 'L’immagine non lascia il dispositivo e non ci viene inviata. Un video si crea solo se qualcuno preme registra, e resta sul dispositivo.']],
    },
    sinif: {
      name: 'Pausa attiva in classe', head: 'Giochi per la pausa attiva in classe', description: 'Qualche minuto di movimento tra una lezione e l’altra: pose, salti, porta da difendere. Basta un computer con fotocamera. Gratis, senza registrazione.',
      intro: 'Basta un solo computer con fotocamera collegato alla lavagna digitale o al proiettore. Un alunno gioca davanti alla fotocamera e gli altri imitano i movimenti al loro posto.',
      qa: [['Come organizzo la pausa?', 'Inizia dal gioco delle pose, perché tutta la classe può imitarle sul posto. La fotocamera segue una persona, quindi cambia giocatore a ogni turno.'], ['Le immagini degli alunni vengono inviate?', 'No, il rilevamento avviene nel browser e non serve registrarsi. Lascia spenta la registrazione video e rispetta le regole della scuola sulle fotocamere.'], ['Che cosa devo preparare?', 'Apri il gioco una volta prima della lezione, così i file si scaricano. Libera lo spazio intorno a chi gioca e controlla che si veda dalla testa ai piedi.']],
    },
    matematik: {
      name: 'Matematica', head: 'Giochi di matematica per bambini', description: 'Conta, somma, moltiplica, impara le frazioni con la pizza, regola l’orologio, dai il resto. Gratis, con la fotocamera o toccando lo schermo.',
      intro: 'Dal contare alle tabelline, dalle frazioni alle coordinate: ogni gioco ha il suo argomento. Indichi la risposta con il dito e, se sbagli, vedi quella giusta o riprovi.',
      qa: [['Da quale gioco cominciare?', 'Chi impara a contare può iniziare da “{count}”. “{quiz}” va bene per addizioni e sottrazioni, “{pizza}” per le frazioni e “{tug}” per le tabelline.'], ['Si può giocare senza fotocamera?', 'Sì. Ogni gioco ha il pulsante “{touch}”, poi giochi toccando lo schermo o con il mouse.']],
    },
    fen: {
      name: 'Scienze e natura', head: 'Giochi di scienze e natura per bambini', description: 'Ordina i pianeti, costruisci un circuito, crea molecole, scopri che cosa galleggia. Gratis nel browser, con fotocamera o tocco.',
      intro: 'Spazio, elettricità, materiali, animali e piante: ogni gioco fa scoprire un argomento provando. Anche sbagliare fa parte del gioco.',
      qa: [['Quali argomenti ci sono?', '“{solar}” parla dei pianeti, “{circuit}” dell’elettricità, “{float}” di ciò che galleggia e “{molecule}” delle molecole. Ci sono anche il riciclo, le catene alimentari e la crescita delle piante.'], ['Serve materiale per gli esperimenti?', 'No, tutti gli esperimenti avvengono sullo schermo. Se volete farne uno vero a casa, fatelo insieme a un adulto.']],
    },
    zeka: {
      name: 'Logica e rompicapo', head: 'Giochi di logica e rompicapo', description: 'Costruisci percorsi, decifra codici, trova le differenze, programma un robot. Giochi di logica gratis, con fotocamera o tocco.',
      intro: 'Qui conta pensare, non correre: trova la strada, scopri la sequenza, ricorda dove sono le cose. Quasi tutti hanno una versione facile e una difficile.',
      qa: [['Quali sono i più facili?', '“{shade}” e “{seek}” iniziano in modo semplice. “{rooms}” e “{maze}” fanno pensare di più.'], ['Posso giocare da solo?', 'Sì, si può giocare da soli a tutti. “{maze}”, “{row}” e “{pairs}” si giocano anche in due.']],
    },
    ikili: {
      name: 'In due', head: 'Giochi per due sullo stesso schermo', description: 'Giocate in due su un solo schermo: air hockey, tre in fila, coppie, duello di tabelline. Gratis, senza registrazione né download.',
      intro: 'Uno schermo basta per due. In alcuni giochi vi sfidate, in altri risolvete insieme.',
      qa: [['Come si avvia una partita in due?', 'Avviate il gioco e scegliete la versione per due giocatori. In alcuni giochi si va a turni, in altri si gioca insieme.'], ['Si gioca con sconosciuti su internet?', 'Nelle versioni di questa pagina no: i due giocatori sono davanti allo stesso schermo, senza ricerca di avversari. Le versioni giocate via internet hanno “Online” nel nome; anche lì non c’è chat, e un soprannome appare solo se un adulto lo permette.']],
    },
    hayvan: {
      name: 'Animali', head: 'Giochi di animali: leone, gatto, delfino e altri', description: 'Diventa volpe, leone, gatto, delfino o aquila, esplora bosco, mare e cielo e proteggi i tuoi cuccioli. Gratis, con fotocamera o tocco.',
      intro: 'Guarda il mondo con gli occhi di un animale: cerca cibo, nasconditi, vola o nuota e prenditi cura dei piccoli. Ogni animale ha il suo gioco.',
      qa: [['Quali animali ci sono?', 'Dal bosco volpe, scoiattolo, orso e lupo, dai paesi caldi leone, elefante e canguro, dal mare delfino, polpo e tartaruga, dal cielo aquila, barbagianni e ape.'], ['Che cosa si impara sugli animali?', '“{eyes}” mostra come gli animali vedono il mondo, “{homes}” dove vive ognuno.']],
    },
    uzay: {
      name: 'Spazio', head: 'Giochi sullo spazio per bambini', description: 'Ordina i pianeti, atterra sulla Luna, lancia satelliti, costruisci una stazione spaziale. Giochi gratis online, con fotocamera o tocco.',
      intro: 'Qui scopri lo spazio e piloti una navicella. Alcuni giochi chiedono conoscenze, altri una mano veloce.',
      qa: [['Quali giochi spiegano lo spazio?', '“{solar}” parla dell’ordine dei pianeti, “{orbit}” dei satelliti e “{station}” delle parti di una stazione spaziale.'], ['Dove si pilota una navicella?', 'In “{meteor}” e “{patrol}” togli di mezzo le rocce, in “{lander}” atterri piano sulla Luna.']],
    },
    spor: {
      name: 'Palla e sport', head: 'Giochi di sport: calcio, basket, bowling, tennis', description: 'Para i tiri, calcia i rigori, fai canestro, gioca a bowling, minigolf, tennis e biliardo. Giochi sportivi gratis, con fotocamera o tocco.',
      intro: 'Lanci la palla con la mano, palleggi con il piede o pari con tutto il corpo. Tutto funziona nel browser.',
      qa: [['Con quali giochi mi muovo davvero?', '“{kick}” e “{keeper}” seguono tutto il corpo, quindi bisogna alzarsi in piedi. Per gli altri basta la mano.'], ['Ci sono giochi per due?', 'Sì, “{pong}” e “{hockey}” si giocano anche in due sullo stesso schermo.']],
    },
    yaris: {
      name: 'Auto e corse', head: 'Giochi di auto, bici e corse', description: 'Guida un’auto da corsa, un camion dalle ruote giganti, una bici e una slitta. Giochi di corse gratis, con fotocamera o tocco.',
      intro: 'La tua mano è il volante. A volte superi gli altri, a volte devi arrivare in fondo senza ribaltarti.',
      qa: [['Che cosa si può guidare?', 'Un’auto da corsa in “{racer}”, un fuoristrada in “{climber}”, un camion dalle ruote giganti in “{trial}”, una bici in “{bike}” e una slitta in “{sled}”.'], ['Come si guida senza volante?', 'Con la fotocamera muovi la mano. Senza, premi “{touch}” e usa il dito o il mouse.']],
    },
    macera: {
      name: 'Avventura e salti', head: 'Giochi di avventura, corsa e salti', description: 'Corri, salta, dondola su una corda, vola con il jetpack, esci dal labirinto, esplora un’isola. Giochi gratis, con fotocamera o tocco.',
      intro: 'Guidi tu il robot: salta i tronchi, sali sulle nuvole e trova le chiavi.',
      qa: [['Devo saltare anch’io?', 'No, in questi giochi guidi il robot con la mano. Se vuoi saltare tu, apri “{dodge}”.'], ['Quale va bene per chi ama esplorare?', 'In “{beacon}” cerchi chiavi e apri cancelli e ponti. In “{hedge}” trovi la strada in un labirinto.']],
    },
    kelime: {
      name: 'Lettere e parole', head: 'Giochi di lettere e parole per bambini', description: 'Traccia le lettere, trova il primo suono, unisci le sillabe, indovina la parola nascosta, scova gli errori. Gratis, con fotocamera o tocco.',
      intro: 'Dalle prime lettere all’ortografia, c’è un gioco per ogni passo della lettura e della scrittura.',
      qa: [['Da dove comincia chi impara a leggere?', '“{trace}” allena a scrivere le lettere, “{onset}” il primo suono della parola. Poi vengono “{syllables}” e “{words}”.'], ['E per chi legge già bene?', '“{typo}”, “{yarn}” e “{lantern}” chiedono più attenzione. Per una lingua straniera c’è “{lingo}”.']],
    },
    yaratici: {
      name: 'Crea e decora', head: 'Giochi di cucina, arredamento e colorare', description: 'Cucina, arreda una casa, coltiva un orto, accudisci un robot bebè, colora disegni e crea maschere. Gratis, con fotocamera o tocco.',
      intro: 'Qui conta più fare che vincere: cucina, decora, colora e costruisci.',
      qa: [['Quali vanno bene per chi ama disegnare?', 'In “{color}” colori i disegni, in “{free}” disegni liberamente in aria e in “{mask}” crei maschere di animali.'], ['Quali giochi parlano di casa e cura?', 'In “{cottage}” arredi una casa, in “{bistro}” cucini, in “{orchard}” coltivi verdure e in “{pamper}” accudisci un robot bebè.']],
    },
  },
  nl: {
    more: 'Spelcollecties',
    el: {
      name: 'Met je handen', head: 'Spelletjes die je met je handen bestuurt', description: 'De camera ziet je hand en jij speelt in de lucht: ballonnen, fruit, mollen. Gratis in je browser, zonder download.',
      intro: 'Hier is je hand de muis en de controller. De camera volgt je vingers en je raakt ballonnen en fruit gewoon in de lucht aan.',
      qa: [['Hoe ver moet ik weg staan?', 'Ongeveer een armlengte van de camera, zittend of staand. Houd je hele hand in beeld, met het licht voor je en niet achter je.'], ['Op welke apparaten werkt het?', 'Op telefoons, tablets en computers met een camera en een recente browser. Je hoeft niets te installeren: de bewegingsherkenning wordt bij je eerste spel één keer geladen.']],
    },
    beden: {
      name: 'Met je hele lichaam', head: 'Bewegingsspelletjes met je hele lichaam', description: 'Spring, buk, raak de bal, verdedig het doel. De camera volgt je bewegingen, een console is niet nodig. Gratis in je browser.',
      intro: 'Sta op en ga voor het scherm staan. De camera ziet je van top tot teen, en ballen en obstakels reageren op hoe je beweegt.',
      qa: [['Hoeveel ruimte heb ik nodig?', 'Ga twee tot drie meter van de camera staan en houd rondom een armlengte vrij. Maak de vloer leeg en speel op een ondergrond die niet glad is.'], ['Kan ik op een groot scherm spelen?', 'Ja. Sluit een computer met camera met een kabel aan op de tv en zet de camera boven of onder het scherm, naar jou gericht.']],
    },
    muzik: {
      name: 'Muziek', head: 'Muziekspelletjes die je in de lucht speelt', description: 'Speel saxofoon, trompet, gitaar, viool, drums en piano in de lucht. Zonder instrument, de camera volgt je vingers. Gratis.',
      intro: 'Het instrument staat op het scherm en de toetsen zitten onder je vingers. Speel vrij of volg stap voor stap een bekende melodie.',
      qa: [['Moet ik noten kunnen lezen?', 'Nee. Begin met de drums of de piano: alles wat je aanraakt, maakt geluid. In het ritmespel laten ringen zien wanneer je moet slaan.'], ['Wat als ik niets hoor?', 'Zet het volume hoger en schakel de stille modus van je telefoon uit. Kijk ook naar de geluidsknop in het spel.']],
    },
    kucukler: {
      name: 'Voor de kleintjes', head: 'Makkelijke spelletjes voor jonge kinderen', description: 'Schuimbellen, ballonnen, drums: makkelijke spelletjes zonder lezen, om samen met een volwassene te spelen. Gratis.',
      intro: 'We kozen spelletjes die je zonder lezen begrijpt: raak iets aan en het knapt of maakt geluid. Het schuimspel is het makkelijkst, zonder tijd en zonder punten.',
      qa: [['Kan mijn kind alleen spelen?', 'Wees er de eerste keer bij: geef zelf toestemming voor de camera en zet het apparaat stevig neer. Blijf tijdens het spelen in de buurt.'], ['Wordt het camerabeeld opgeslagen?', 'Het beeld verlaat het apparaat niet en wordt niet naar ons gestuurd. Er komt alleen een video als iemand op opnemen drukt, en die blijft op het apparaat.']],
    },
    sinif: {
      name: 'Beweegpauze in de klas', head: 'Beweegpauzes voor in de klas', description: 'Een paar minuten bewegen tussen de lessen: poses, springen, bukken, het doel verdedigen. Eén computer met camera is genoeg. Gratis, zonder account.',
      intro: 'Eén computer met camera, aangesloten op het digibord of de beamer, is genoeg. Eén leerling speelt voor de camera en de anderen doen de bewegingen op hun plek na.',
      qa: [['Hoe pak ik de pauze aan?', 'Begin met het posespel, want de hele klas kan de poses op de plek nadoen. De camera volgt één speler, dus wissel na elke ronde.'], ['Worden beelden van leerlingen verstuurd?', 'Nee, de bewegingsherkenning werkt in de browser en er is geen account nodig. Laat de video-opname uit en houd je aan de cameraregels van je school.'], ['Wat moet ik voorbereiden?', 'Open het spel een keer voor de les, zodat de bestanden geladen zijn. Maak ruimte rond de speler en kijk of die van top tot teen in beeld is.']],
    },
    matematik: {
      name: 'Rekenen', head: 'Rekenspelletjes voor kinderen', description: 'Tellen, optellen, tafels oefenen, breuken leren met pizza, klokkijken, wisselgeld geven. Gratis, met de camera of door aan te raken.',
      intro: 'Van tellen tot tafels, van breuken tot coördinaten: elk spel heeft een eigen onderwerp. Je wijst het antwoord aan, en als het fout is, zie je het goede of probeer je het opnieuw.',
      qa: [['Met welk spel beginnen we?', 'Leer je tellen, begin dan met ‘{count}’. ‘{quiz}’ past bij plus en min, ‘{pizza}’ bij breuken en ‘{tug}’ bij de tafels.'], ['Kan het ook zonder camera?', 'Ja. Elk spel heeft de knop ‘{touch}’, daarna speel je door aan te raken of met de muis.']],
    },
    fen: {
      name: 'Natuur en techniek', head: 'Natuur- en techniekspelletjes voor kinderen', description: 'Zet planeten op volgorde, bouw een stroomkring, maak moleculen, test wat drijft. Gratis in je browser, met camera of aanraken.',
      intro: 'Ruimte, stroom, stoffen, dieren en planten: in elk spel leer je een onderwerp door te proberen. Foute pogingen horen erbij.',
      qa: [['Welke onderwerpen zijn er?', '‘{solar}’ gaat over planeten, ‘{circuit}’ over stroom, ‘{float}’ over drijven en zinken en ‘{molecule}’ over moleculen. Ook afval scheiden, voedselketens en groeiende planten komen langs.'], ['Heb je proefjesmateriaal nodig?', 'Nee, alle proefjes gebeuren op het scherm. Wil je thuis een echt proefje doen, doe dat dan samen met een volwassene.']],
    },
    zeka: {
      name: 'Puzzels en logica', head: 'Denkspelletjes en puzzels voor kinderen', description: 'Bouw paden, kraak codes, zoek de verschillen, programmeer een robot. Gratis denkspelletjes, met camera of aanraken, zonder download.',
      intro: 'Hier wint nadenken van snelheid: vind de weg, ontdek de reeks, onthoud waar alles ligt. De meeste spellen hebben een makkelijke en een moeilijke versie.',
      qa: [['Welke zijn makkelijker?', '‘{shade}’ en ‘{seek}’ beginnen makkelijk. Bij ‘{rooms}’ en ‘{maze}’ moet je meer nadenken.'], ['Kan ik alleen spelen?', 'Ja, je kunt ze allemaal alleen spelen. ‘{maze}’, ‘{row}’ en ‘{pairs}’ kunnen ook met zijn tweeën.']],
    },
    ikili: {
      name: 'Met zijn tweeën', head: 'Spelletjes voor twee op één scherm', description: 'Speel samen op één scherm: airhockey, drie op een rij, paren zoeken, tafelduel. Gratis, zonder account en zonder download.',
      intro: 'Eén scherm is genoeg voor twee. Soms speel je tegen elkaar, soms los je samen iets op.',
      qa: [['Hoe starten we een spel voor twee?', 'Start het spel en kies de versie voor twee spelers. In sommige spellen ben je om de beurt, in andere speel je tegelijk.'], ['Speel je met vreemden op internet?', 'In de versies op deze pagina niet: beide spelers zitten of staan voor hetzelfde scherm en er worden geen tegenstanders gezocht. Versies via internet hebben ‘Online’ in de naam; ook daar is geen chat, en een bijnaam verschijnt alleen als een volwassene dat toestaat.']],
    },
    hayvan: {
      name: 'Dieren', head: 'Dierenspelletjes: leeuw, kat, dolfijn en meer', description: 'Wees een vos, leeuw, kat, dolfijn of adelaar, ontdek bos, zee en lucht en bescherm je jongen. Gratis dierenspelletjes, met camera of aanraken.',
      intro: 'Bekijk de wereld door de ogen van een dier: zoek eten, verstop je, vlieg of zwem en zorg voor je jongen. Elk dier heeft een eigen spel.',
      qa: [['Welke dieren zijn er?', 'Uit het bos de vos, eekhoorn, beer en wolf, uit warme landen de leeuw, olifant en kangoeroe, uit zee de dolfijn, octopus en schildpad, en uit de lucht de adelaar, uil en bij.'], ['Wat leer je over dieren?', '‘{eyes}’ laat zien hoe dieren de wereld zien en ‘{homes}’ waar elk dier woont.']],
    },
    uzay: {
      name: 'Ruimte', head: 'Ruimtespelletjes voor kinderen', description: 'Zet planeten op volgorde, land op de maan, lanceer satellieten, bouw een ruimtestation. Gratis online spelletjes, met camera of aanraken.',
      intro: 'Hier leer je over de ruimte en bestuur je zelf een schip. Het ene spel vraagt kennis, het andere een snelle hand.',
      qa: [['Welke spellen leren je iets over de ruimte?', '‘{solar}’ gaat over de volgorde van de planeten, ‘{orbit}’ over satellieten en ‘{station}’ over de delen van een ruimtestation.'], ['Waar bestuur ik een ruimteschip?', 'In ‘{meteor}’ en ‘{patrol}’ ruim je rotsen op, in ‘{lander}’ land je zacht op de maan.']],
    },
    spor: {
      name: 'Bal en sport', head: 'Sportspelletjes: voetbal, basketbal, bowlen, tennis', description: 'Verdedig het doel, neem penalty’s, gooi ballen in de basket, speel bowlen, minigolf, tennis en biljart. Gratis, met camera of aanraken.',
      intro: 'Je gooit de bal met je hand, houdt hem hoog met je voet of stopt hem met je hele lichaam. Alles werkt in je browser.',
      qa: [['Bij welke spellen beweeg ik echt?', '‘{kick}’ en ‘{keeper}’ volgen je hele lichaam, dus daarvoor sta je op. Bij de andere is je hand genoeg.'], ['Zijn er spellen voor twee?', 'Ja, ‘{pong}’ en ‘{hockey}’ kun je ook met zijn tweeën op één scherm spelen.']],
    },
    yaris: {
      name: 'Auto’s en racen', head: 'Autospelletjes, fietsspelletjes en racespelletjes', description: 'Rijd in een raceauto, een truck met reuzenwielen, op een fiets en een slee. Gratis racespelletjes, met camera of aanraken, zonder download.',
      intro: 'Je hand is het stuur. Soms haal je anderen in, soms moet je het einde halen zonder om te vallen.',
      qa: [['Waarin kun je rijden?', 'In ‘{racer}’ in een raceauto, in ‘{climber}’ in een terreinwagen, in ‘{trial}’ in een truck met reuzenwielen, in ‘{bike}’ op een fiets en in ‘{sled}’ op een slee.'], ['Hoe stuur ik zonder stuur?', 'Met de camera beweeg je je hand. Zonder camera druk je op ‘{touch}’ en gebruik je je vinger of de muis.']],
    },
    macera: {
      name: 'Avontuur en springen', head: 'Spelletjes met rennen, springen en avontuur', description: 'Ren, spring, slinger aan een touw, vlieg met een jetpack, vind de weg uit het doolhof, verken een eiland. Gratis, met camera of aanraken.',
      intro: 'Jij stuurt de robot: spring over boomstammen, hup over de wolken en vind de sleutels.',
      qa: [['Moet ik zelf springen?', 'Nee, hier stuur je de robot met je hand. Wil je zelf springen, open dan ‘{dodge}’.'], ['Wat past bij wie graag ontdekt?', 'In ‘{beacon}’ zoek je sleutels en open je poorten en bruggen. In ‘{hedge}’ vind je de weg in een doolhof.']],
    },
    kelime: {
      name: 'Letters en woorden', head: 'Letterspelletjes en woordspelletjes', description: 'Schrijf letters, vind de eerste klank, maak woorden van lettergrepen, raad het woord, zoek spelfouten. Gratis, met camera of aanraken.',
      intro: 'Van de eerste letters tot spelling: voor elke stap van leren lezen en schrijven is er een spel.',
      qa: [['Waar begint wie net leert lezen?', '‘{trace}’ oefent letters schrijven, ‘{onset}’ de eerste klank van een woord. Daarna komen ‘{syllables}’ en ‘{words}’.'], ['En voor wie al goed leest?', '‘{typo}’, ‘{yarn}’ en ‘{lantern}’ vragen meer aandacht. Voor een andere taal is er ‘{lingo}’.']],
    },
    yaratici: {
      name: 'Maken en versieren', head: 'Kookspelletjes, inrichten en kleuren', description: 'Kook, richt een huis in, maak een moestuin, verzorg een babyrobot, kleur platen en maak maskers. Gratis, met camera of aanraken.',
      intro: 'Hier telt maken meer dan winnen: koken, versieren, kleuren en bouwen.',
      qa: [['Wat past bij kinderen die graag tekenen?', 'In ‘{color}’ kleur je platen in, in ‘{free}’ teken je vrij in de lucht en in ‘{mask}’ maak je dierenmaskers.'], ['Welke spellen gaan over huis en verzorgen?', 'In ‘{cottage}’ richt je een huis in, in ‘{bistro}’ kook je, in ‘{orchard}’ kweek je groente en in ‘{pamper}’ verzorg je een babyrobot.']],
    },
  },
  pt: {
    more: 'Coleções de jogos',
    el: {
      name: 'Com as mãos', head: 'Jogos controlados com as mãos', description: 'A câmera vê sua mão e você joga no ar: balões, frutas, toupeiras. Grátis no navegador, sem baixar nada.',
      intro: 'Aqui sua mão é o mouse e o controle. A câmera acompanha seus dedos e você toca nos balões e nas frutas no ar.',
      qa: [['A que distância devo ficar?', 'A cerca de um braço da câmera, sentado ou em pé. Mantenha a mão inteira na imagem, com a luz na sua frente e não atrás.'], ['Em quais aparelhos funciona?', 'Em celulares, tablets e computadores com câmera e um navegador atualizado. Não precisa instalar nada: o rastreamento de movimento é baixado uma vez, no primeiro jogo.']],
    },
    beden: {
      name: 'Com o corpo todo', head: 'Jogos de movimento com o corpo todo', description: 'Pule, abaixe, chute a bola, defenda o gol. A câmera acompanha seus movimentos, sem console. Grátis no navegador.',
      intro: 'Levante e fique de frente para a tela. A câmera vê você da cabeça aos pés, e as bolas e os obstáculos reagem aos seus movimentos.',
      qa: [['De quanto espaço preciso?', 'Afaste-se dois ou três metros da câmera e deixe um braço de distância livre ao redor. Tire as coisas do chão e jogue onde não escorregue.'], ['Posso jogar em uma tela grande?', 'Sim. Ligue por cabo um computador com câmera à televisão e coloque a câmera acima ou abaixo da tela, virada para você.']],
    },
    muzik: {
      name: 'Música', head: 'Jogos de música para tocar no ar', description: 'Toque saxofone, trompete, guitarra, violino, bateria e piano no ar. Sem instrumento, a câmera acompanha seus dedos. Grátis.',
      intro: 'O instrumento está na tela e as teclas ficam sob seus dedos. Toque livremente ou siga passo a passo uma melodia conhecida.',
      qa: [['Preciso saber ler partitura?', 'Não. Comece pela bateria ou pelo piano: tudo o que você toca faz som. No jogo de ritmo, anéis mostram quando bater.'], ['E se eu não ouvir nada?', 'Aumente o volume e desligue o modo silencioso do celular. Veja também o botão de som na tela do jogo.']],
    },
    kucukler: {
      name: 'Para os pequenos', head: 'Jogos fáceis para crianças pequenas', description: 'Bolhas de espuma, balões, bateria: jogos fáceis que não exigem leitura, para jogar junto com um adulto. Grátis.',
      intro: 'Escolhemos jogos que dá para entender sem ler: tocou, estoura ou faz som. O jogo da espuma é o mais fácil, sem tempo e sem pontos.',
      qa: [['Meu filho pode jogar sozinho?', 'Esteja junto na primeira vez: dê você a permissão da câmera e apoie o aparelho em um lugar firme. Fique por perto durante o jogo.'], ['A imagem da câmera fica gravada?', 'A imagem não sai do aparelho e não é enviada para nós. Um vídeo só é feito se alguém apertar gravar, e ele fica no aparelho.']],
    },
    sinif: {
      name: 'Pausa ativa na sala de aula', head: 'Jogos de pausa ativa para a sala de aula', description: 'Alguns minutos de movimento entre as aulas: poses, pulos, defender o gol. Basta um computador com câmera. Grátis, sem cadastro.',
      intro: 'Basta um computador com câmera ligado à lousa digital ou ao projetor. Um aluno joga na frente da câmera e os outros imitam os movimentos no lugar.',
      qa: [['Como organizo a pausa?', 'Comece pelo jogo de poses, porque a turma toda pode imitar cada pose no lugar. A câmera acompanha uma pessoa, então troque de jogador a cada rodada.'], ['As imagens dos alunos são enviadas?', 'Não, o rastreamento funciona dentro do navegador e não há cadastro. Deixe a gravação de vídeo desligada e siga as regras da escola sobre câmeras.'], ['O que devo preparar?', 'Abra o jogo uma vez antes da aula para baixar os arquivos. Libere espaço em volta do jogador e confira se ele aparece da cabeça aos pés.']],
    },
    matematik: {
      name: 'Matemática', head: 'Jogos de matemática para crianças', description: 'Conte, some, multiplique, aprenda frações com pizza, acerte o relógio, dê o troco. Grátis, com a câmera ou tocando na tela.',
      intro: 'De contar à tabuada, das frações às coordenadas: cada jogo tem seu assunto. Você aponta a resposta com o dedo e, se errar, vê a certa ou tenta de novo.',
      qa: [['Por qual jogo começar?', 'Quem está aprendendo a contar pode começar por “{count}”. “{quiz}” serve para somar e subtrair, “{pizza}” para frações e “{tug}” para a tabuada.'], ['Dá para jogar sem câmera?', 'Sim. Todo jogo tem o botão “{touch}”, e aí você joga tocando na tela ou com o mouse.']],
    },
    fen: {
      name: 'Ciências e natureza', head: 'Jogos de ciências e natureza para crianças', description: 'Ordene os planetas, monte um circuito, crie moléculas, teste o que flutua. Jogos de ciências grátis, com a câmera ou tocando na tela.',
      intro: 'Espaço, eletricidade, materiais, animais e plantas: em cada jogo você descobre um assunto experimentando. Errar também faz parte.',
      qa: [['Quais assuntos existem?', '“{solar}” fala dos planetas, “{circuit}” da eletricidade, “{float}” do que flutua e “{molecule}” das moléculas. Também há reciclagem, cadeias alimentares e o crescimento das plantas.'], ['Precisa de material de laboratório?', 'Não, todas as experiências acontecem na tela. Se quiserem fazer uma de verdade em casa, chamem um adulto.']],
    },
    zeka: {
      name: 'Lógica e desafios', head: 'Jogos de lógica e raciocínio', description: 'Construa caminhos, decifre códigos, ache as diferenças, programe um robô. Jogos de lógica grátis, com a câmera ou tocando na tela.',
      intro: 'Aqui pensar vale mais do que correr: ache o caminho, descubra a sequência, lembre onde está cada coisa. A maioria tem versão fácil e difícil.',
      qa: [['Quais são mais fáceis?', '“{shade}” e “{seek}” começam fáceis. “{rooms}” e “{maze}” exigem mais raciocínio.'], ['Posso jogar sozinho?', 'Sim, dá para jogar todos sozinho. “{maze}”, “{row}” e “{pairs}” também funcionam em dupla.']],
    },
    ikili: {
      name: 'Para dois', head: 'Jogos para dois na mesma tela', description: 'Joguem em dupla em uma só tela: hóquei de ar, três em linha, pares, duelo da tabuada. Grátis, sem cadastro e sem baixar nada.',
      intro: 'Uma tela basta para dois. Em alguns jogos vocês competem, em outros resolvem juntos.',
      qa: [['Como começar um jogo para dois?', 'Iniciem o jogo e escolham a versão para dois jogadores. Em alguns jogos vocês se revezam, em outros jogam ao mesmo tempo.'], ['Joga-se com estranhos pela internet?', 'Nas versões desta página, não: os dois jogadores ficam diante da mesma tela, sem busca de adversários. As versões jogadas pela internet têm “Online” no nome; nelas também não há chat, e um apelido só aparece se um adulto permitir.']],
    },
    hayvan: {
      name: 'Animais', head: 'Jogos de animais: leão, gato, golfinho e mais', description: 'Seja raposa, leão, gato, golfinho ou águia, explore floresta, mar e céu e proteja seus filhotes. Jogos grátis, com câmera ou toque.',
      intro: 'Veja o mundo com os olhos de um animal: procure comida, esconda-se, voe ou nade e cuide dos filhotes. Cada animal tem o seu jogo.',
      qa: [['Quais animais existem?', 'Da floresta, raposa, esquilo, urso e lobo. De terras quentes, leão, elefante e canguru. Do mar, golfinho, polvo e tartaruga. Do céu, águia, coruja e abelha.'], ['O que se aprende sobre os animais?', '“{eyes}” mostra como os animais enxergam o mundo e “{homes}”, onde cada um vive.']],
    },
    uzay: {
      name: 'Espaço', head: 'Jogos do espaço para crianças', description: 'Ordene os planetas, pouse na Lua, lance satélites, monte uma estação espacial. Jogos grátis online, com câmera ou toque.',
      intro: 'Aqui você aprende sobre o espaço e pilota a sua nave. Alguns jogos pedem conhecimento, outros uma mão rápida.',
      qa: [['Quais jogos ensinam sobre o espaço?', '“{solar}” fala da ordem dos planetas, “{orbit}” dos satélites e “{station}” das partes de uma estação espacial.'], ['Onde se pilota uma nave?', 'Em “{meteor}” e “{patrol}” você tira as rochas do caminho, e em “{lander}” pousa com calma na Lua.']],
    },
    spor: {
      name: 'Bola e esporte', head: 'Jogos de esporte: futebol, basquete, boliche', description: 'Defenda o gol, bata pênaltis, faça cestas, jogue boliche, minigolfe, tênis e bilhar. Jogos de esporte grátis, com câmera ou toque.',
      intro: 'Você lança a bola com a mão, faz embaixadinha com o pé ou defende com o corpo todo. Tudo funciona no navegador.',
      qa: [['Com quais eu me mexo de verdade?', '“{kick}” e “{keeper}” seguem o corpo todo, então é preciso ficar de pé. Nos outros basta a mão.'], ['Há jogos para dois?', 'Sim, “{pong}” e “{hockey}” também podem ser jogados em dupla na mesma tela.']],
    },
    yaris: {
      name: 'Carros e corridas', head: 'Jogos de carros, bicicleta e corrida', description: 'Dirija um carro de corrida, um caminhão de rodas gigantes, uma bicicleta e um trenó. Jogos de corrida grátis, com câmera ou toque.',
      intro: 'A sua mão é o volante. Às vezes você ultrapassa os outros, às vezes precisa chegar ao fim sem tombar.',
      qa: [['O que dá para dirigir?', 'Um carro de corrida em “{racer}”, um buggy em “{climber}”, um caminhão de rodas gigantes em “{trial}”, uma bicicleta em “{bike}” e um trenó em “{sled}”.'], ['Como dirijo sem volante?', 'Com a câmera, você move a mão. Sem câmera, toque em “{touch}” e use o dedo ou o mouse.']],
    },
    macera: {
      name: 'Aventura e pulos', head: 'Jogos de aventura, corrida e pulos', description: 'Corra, pule, balance na corda, voe com mochila a jato, saia do labirinto, explore uma ilha. Jogos grátis, com câmera ou toque.',
      intro: 'Você guia o robô: pule troncos, suba pelas nuvens e ache as chaves.',
      qa: [['Eu também preciso pular?', 'Não, nestes jogos você guia o robô com a mão. Se quiser pular de verdade, abra “{dodge}”.'], ['Qual é bom para quem gosta de explorar?', 'Em “{beacon}” você procura chaves e abre portões e pontes. Em “{hedge}” acha o caminho em um labirinto.']],
    },
    kelime: {
      name: 'Letras e palavras', head: 'Jogos de letras e palavras para crianças', description: 'Trace letras, ache o primeiro som, junte sílabas, descubra a palavra escondida, encontre erros. Jogos grátis, com câmera ou toque.',
      intro: 'Das primeiras letras à ortografia, há um jogo para cada passo da leitura e da escrita.',
      qa: [['Por onde começa quem está aprendendo a ler?', '“{trace}” treina a escrita das letras e “{onset}”, o primeiro som da palavra. Depois vêm “{syllables}” e “{words}”.'], ['E para quem já lê bem?', '“{typo}”, “{yarn}” e “{lantern}” pedem mais atenção. Para outra língua há “{lingo}”.']],
    },
    yaratici: {
      name: 'Criar e decorar', head: 'Jogos de cozinhar, decorar e colorir', description: 'Cozinhe, decore uma casa, cuide de uma horta e de um robô bebê, pinte desenhos e crie máscaras. Jogos grátis, com câmera ou toque.',
      intro: 'Aqui fazer vale mais do que ganhar: cozinhe, decore, pinte e construa.',
      qa: [['Quais são bons para quem gosta de desenhar?', 'Em “{color}” você pinta desenhos, em “{free}” desenha livremente no ar e em “{mask}” cria máscaras de animais.'], ['Quais jogos são de casa e cuidados?', 'Em “{cottage}” você decora uma casa, em “{bistro}” cozinha, em “{orchard}” cultiva legumes e em “{pamper}” cuida de um robô bebê.']],
    },
  },
  vi: {
    more: 'Bộ sưu tập trò chơi',
    el: {
      name: 'Điều khiển bằng tay', head: 'Trò chơi điều khiển bằng tay', description: 'Camera thấy bàn tay bạn và bạn chơi giữa không trung: nổ bóng bay, chém trái cây, đập chuột chũi. Miễn phí trên trình duyệt, không cần tải.',
      intro: 'Trong các trò chơi này, bàn tay bạn vừa là chuột vừa là tay cầm. Camera theo dõi các ngón tay, nên bạn chạm được vào bóng bay và trái cây trên không.',
      qa: [['Nên đứng cách bao xa?', 'Cách camera khoảng một cánh tay, ngồi hay đứng đều được. Giữ cả bàn tay trong khung hình, ánh sáng ở phía trước chứ không ở phía sau.'], ['Chơi được trên thiết bị nào?', 'Điện thoại, máy tính bảng và máy tính có camera với trình duyệt bản mới. Không cần cài đặt gì, phần theo dõi chuyển động chỉ tải một lần ở trò đầu tiên.']],
    },
    beden: {
      name: 'Toàn thân', head: 'Trò chơi vận động toàn thân', description: 'Nhảy, cúi, đá bóng, giữ khung thành. Webcam theo dõi động tác của bạn nên không cần máy chơi game. Miễn phí trên trình duyệt.',
      intro: 'Hãy đứng dậy và quay mặt về màn hình. Camera thấy bạn từ đầu đến chân, còn bóng và chướng ngại vật phản ứng theo cử động của bạn.',
      qa: [['Cần bao nhiêu chỗ trống?', 'Lùi xa camera hai hoặc ba mét và chừa khoảng trống bằng một cánh tay ở mọi phía. Dọn sàn nhà và chơi trên mặt sàn không trơn.'], ['Có chơi được trên màn hình lớn không?', 'Có. Nối máy tính có camera với TV bằng dây cáp, đặt camera phía trên hoặc phía dưới màn hình và hướng về phía bạn.']],
    },
    muzik: {
      name: 'Âm nhạc', head: 'Trò chơi nhạc cụ trên không', description: 'Chơi saxophone, trumpet, guitar, violin, trống và piano trong không trung. Không cần nhạc cụ, camera theo dõi ngón tay bạn. Miễn phí.',
      intro: 'Nhạc cụ ở trên màn hình, còn phím đàn ở dưới ngón tay bạn. Hãy chơi tự do, hoặc theo từng bước một giai điệu quen thuộc.',
      qa: [['Có cần biết đọc nốt nhạc không?', 'Không. Hãy bắt đầu với trống hoặc piano, chạm vào đâu cũng có tiếng. Trong trò nhịp điệu, các vòng tròn cho bạn biết lúc nào cần đánh.'], ['Nếu không nghe thấy gì thì sao?', 'Tăng âm lượng và tắt chế độ im lặng trên điện thoại. Kiểm tra cả nút âm thanh trên màn hình trò chơi.']],
    },
    kucukler: {
      name: 'Cho bé nhỏ', head: 'Trò chơi dễ cho trẻ nhỏ', description: 'Nổ bong bóng, chạm bóng bay, đánh trống. Những trò dễ, không cần biết đọc, để chơi cùng người lớn. Miễn phí.',
      intro: 'Chúng tôi chọn những trò hiểu được mà không cần đọc: chạm vào là nổ hoặc phát ra tiếng. Trò bong bóng dễ nhất, không tính giờ và không tính điểm.',
      qa: [['Bé có thể chơi một mình không?', 'Hãy ở bên bé trong lần đầu: tự bạn cho phép camera và đặt thiết bị ở chỗ chắc chắn. Hãy ở gần trong lúc bé chơi.'], ['Hình ảnh camera có được lưu không?', 'Hình ảnh không rời khỏi thiết bị và không được gửi cho chúng tôi. Video chỉ được tạo khi có người nhấn nút quay, và ở lại trên thiết bị.']],
    },
    sinif: {
      name: 'Vận động giữa giờ học', head: 'Trò chơi vận động giữa giờ cho lớp học', description: 'Vài phút vận động giữa các tiết học: tạo dáng, nhảy, cúi, giữ khung thành. Chỉ cần một máy tính có webcam. Miễn phí, không cần đăng ký.',
      intro: 'Chỉ cần một máy tính có camera nối với bảng thông minh hoặc máy chiếu. Một học sinh chơi trước camera, các bạn khác làm theo động tác tại chỗ.',
      qa: [['Tổ chức giờ giải lao thế nào?', 'Hãy bắt đầu với trò tạo dáng, vì cả lớp có thể làm theo từng tư thế ngay tại chỗ. Camera theo dõi một người chơi, nên hãy đổi người sau mỗi lượt.'], ['Hình ảnh học sinh có bị gửi đi đâu không?', 'Không, việc theo dõi chuyển động chạy trong trình duyệt và không cần đăng ký. Đừng bật quay video và hãy theo quy định về camera của trường.'], ['Cần chuẩn bị gì?', 'Mở trò chơi một lần trước giờ học để các tệp theo dõi được tải xuống. Dọn trống quanh người chơi và kiểm tra khung hình thấy được từ đầu đến chân.']],
    },
    matematik: {
      name: 'Toán', head: 'Trò chơi toán học cho trẻ em', description: 'Đếm, cộng, nhân, học phân số với pizza, chỉnh đồng hồ, trả tiền thừa. Miễn phí, chơi bằng camera hoặc chạm màn hình.',
      intro: 'Từ đếm số đến bảng nhân, từ phân số đến tọa độ, mỗi trò có một chủ đề riêng. Bạn chỉ vào đáp án, nếu sai thì xem đáp án đúng hoặc thử lại.',
      qa: [['Nên bắt đầu với trò nào?', 'Bé đang học đếm nên bắt đầu với “{count}”. “{quiz}” hợp với phép cộng và trừ, “{pizza}” với phân số, “{tug}” với bảng nhân.'], ['Chơi không cần camera được không?', 'Được. Trò nào cũng có nút “{touch}”, sau đó bạn chơi bằng cách chạm hoặc dùng chuột.']],
    },
    fen: {
      name: 'Khoa học và thiên nhiên', head: 'Trò chơi khoa học và thiên nhiên cho trẻ', description: 'Xếp các hành tinh, lắp mạch điện, ghép phân tử, thử xem vật nào nổi. Miễn phí trên trình duyệt, bằng camera hoặc chạm màn hình.',
      intro: 'Vũ trụ, điện, các chất, động vật và cây cối: mỗi trò giúp bạn khám phá một chủ đề bằng cách thử. Đoán sai cũng là một phần của trò chơi.',
      qa: [['Có những chủ đề nào?', '“{solar}” nói về các hành tinh, “{circuit}” về điện, “{float}” về vật nổi và vật chìm, “{molecule}” về phân tử. Còn có tái chế, chuỗi thức ăn và sự lớn lên của cây.'], ['Có cần dụng cụ thí nghiệm không?', 'Không, mọi thí nghiệm đều diễn ra trên màn hình. Nếu muốn làm thí nghiệm thật ở nhà, hãy làm cùng người lớn.']],
    },
    zeka: {
      name: 'Trí tuệ và giải đố', head: 'Trò chơi trí tuệ và giải đố', description: 'Nối đường, giải mật mã, tìm điểm khác nhau, lập trình cho robot. Trò chơi trí tuệ miễn phí, bằng camera hoặc chạm, không cần tải.',
      intro: 'Ở đây suy nghĩ quan trọng hơn tốc độ: tìm đường, đoán quy luật, nhớ vị trí. Phần lớn trò chơi có bản dễ và bản khó.',
      qa: [['Trò nào dễ hơn?', '“{shade}” và “{seek}” bắt đầu dễ. “{rooms}” và “{maze}” cần suy nghĩ nhiều hơn.'], ['Chơi một mình được không?', 'Được, trò nào cũng chơi một mình được. “{maze}”, “{row}” và “{pairs}” còn chơi được hai người.']],
    },
    ikili: {
      name: 'Hai người', head: 'Trò chơi hai người trên cùng màn hình', description: 'Chơi cùng bạn bè hoặc gia đình trên một màn hình: khúc côn cầu, ba quân thẳng hàng, tìm cặp, đấu bảng nhân. Miễn phí, không cần đăng ký.',
      intro: 'Một màn hình là đủ cho hai người. Có trò thi đấu với nhau, có trò cùng nhau giải.',
      qa: [['Mở trò chơi hai người thế nào?', 'Bắt đầu trò chơi rồi chọn bản dành cho hai người. Có trò chơi lần lượt, có trò cả hai chơi cùng lúc.'], ['Có chơi với người lạ trên mạng không?', 'Các phiên bản trên trang này thì không: cả hai người chơi đều ở trước cùng một màn hình, không ghép đối thủ. Phiên bản chơi qua internet có chữ “Trực tuyến” trong tên; ở đó cũng không có trò chuyện, biệt danh chỉ hiện khi người lớn cho phép.']],
    },
    hayvan: {
      name: 'Động vật', head: 'Trò chơi động vật: sư tử, mèo, cá heo', description: 'Hóa thân thành cáo, sư tử, mèo, cá heo hay đại bàng, khám phá rừng, biển, bầu trời và bảo vệ con nhỏ. Miễn phí, bằng camera hoặc chạm.',
      intro: 'Nhìn thế giới qua mắt một con vật: tìm thức ăn, ẩn nấp, bay hoặc bơi và chăm sóc con nhỏ. Mỗi con vật có một trò chơi riêng.',
      qa: [['Có những con vật nào?', 'Trong rừng có cáo, sóc, gấu và sói. Ở xứ nóng có sư tử, voi và chuột túi. Dưới biển có cá heo, bạch tuộc và rùa. Trên trời có đại bàng, cú và ong.'], ['Học được gì về động vật?', '“{eyes}” cho thấy động vật nhìn thế giới ra sao, còn “{homes}” nói về nơi ở của từng con vật.']],
    },
    uzay: {
      name: 'Vũ trụ', head: 'Trò chơi vũ trụ cho trẻ em', description: 'Xếp các hành tinh, đáp xuống Mặt Trăng, phóng vệ tinh, xây trạm vũ trụ. Trò chơi online miễn phí, bằng camera hoặc chạm.',
      intro: 'Ở đây bạn vừa tìm hiểu vũ trụ vừa tự lái tàu. Có trò cần kiến thức, có trò cần bàn tay nhanh.',
      qa: [['Trò nào dạy về vũ trụ?', '“{solar}” nói về thứ tự các hành tinh, “{orbit}” về vệ tinh và “{station}” về các bộ phận của trạm vũ trụ.'], ['Trò nào được lái tàu?', 'Trong “{meteor}” và “{patrol}” bạn dọn các tảng đá, còn trong “{lander}” bạn đáp nhẹ xuống Mặt Trăng.']],
    },
    spor: {
      name: 'Bóng và thể thao', head: 'Trò chơi thể thao: bóng đá, bóng rổ, bowling', description: 'Giữ khung thành, đá phạt đền, ném bóng rổ, chơi bowling, gôn mini, tennis và bi-a. Miễn phí, bằng camera hoặc chạm, không cần tải.',
      intro: 'Bạn ném bóng bằng tay, tâng bóng bằng chân hoặc cản bóng bằng cả cơ thể. Tất cả chạy ngay trên trình duyệt.',
      qa: [['Trò nào giúp vận động thật sự?', '“{kick}” và “{keeper}” theo dõi cả cơ thể nên bạn cần đứng dậy. Các trò khác chỉ cần bàn tay.'], ['Có trò cho hai người không?', 'Có, “{pong}” và “{hockey}” chơi được hai người trên cùng một màn hình.']],
    },
    yaris: {
      name: 'Xe và đua', head: 'Trò chơi đua xe, lái xe và xe đạp', description: 'Lái xe đua, xe tải bánh khổng lồ, xe đạp và xe trượt tuyết, vượt chướng ngại vật. Trò chơi đua xe miễn phí, bằng camera hoặc chạm.',
      intro: 'Bàn tay bạn chính là vô lăng. Có trò phải vượt đối thủ, có trò phải về đích mà không bị lật.',
      qa: [['Lái được những xe nào?', '“{racer}” có xe đua, “{climber}” có xe địa hình, “{trial}” có xe tải bánh khổng lồ, “{bike}” có xe đạp và “{sled}” có xe trượt tuyết.'], ['Không có vô lăng thì lái thế nào?', 'Khi bật camera, bạn di chuyển bàn tay. Không dùng camera thì nhấn “{touch}” rồi dùng ngón tay hoặc chuột.']],
    },
    macera: {
      name: 'Phiêu lưu và nhảy', head: 'Trò chơi chạy, nhảy và phiêu lưu', description: 'Chạy, nhảy, đu dây, bay bằng ba lô tên lửa, thoát mê cung, khám phá đảo. Trò chơi phiêu lưu miễn phí, bằng camera hoặc chạm.',
      intro: 'Bạn điều khiển robot: nhảy qua khúc gỗ, leo lên mây và tìm chìa khóa.',
      qa: [['Tôi có phải nhảy thật không?', 'Không, trong các trò này bạn điều khiển robot bằng tay. Nếu muốn tự nhảy, hãy mở “{dodge}”.'], ['Trò nào hợp với người thích khám phá?', 'Trong “{beacon}” bạn tìm chìa khóa, mở cổng và cầu. Trong “{hedge}” bạn tìm đường trong mê cung.']],
    },
    kelime: {
      name: 'Chữ và từ', head: 'Trò chơi chữ cái và từ ngữ cho trẻ', description: 'Viết chữ cái, tìm âm đầu, ghép tiếng, đoán từ bí mật, tìm lỗi chính tả. Trò chơi chữ miễn phí, bằng camera hoặc chạm.',
      intro: 'Từ những chữ cái đầu tiên đến chính tả, mỗi bước học đọc và viết đều có một trò chơi.',
      qa: [['Bé mới học đọc nên bắt đầu với trò nào?', '“{trace}” luyện viết chữ cái, “{onset}” luyện âm đầu của từ. Sau đó là “{syllables}” và “{words}”.'], ['Bé đọc tốt thì chơi gì?', '“{typo}”, “{yarn}” và “{lantern}” cần chú ý nhiều hơn. Để học ngoại ngữ thì có “{lingo}”.']],
    },
    yaratici: {
      name: 'Sáng tạo và trang trí', head: 'Trò chơi nấu ăn, trang trí nhà và tô màu', description: 'Nấu ăn, trang trí nhà, làm vườn, chăm robot em bé, tô màu tranh, làm mặt nạ. Miễn phí, bằng camera hoặc chạm, không cần tải.',
      intro: 'Ở đây, làm ra thứ gì đó quan trọng hơn chiến thắng: nấu, trang trí, tô màu và xây dựng.',
      qa: [['Bé thích vẽ nên chơi trò nào?', '“{color}” có tranh để tô màu, “{free}” cho vẽ tự do trong không trung, còn “{mask}” để làm mặt nạ con vật.'], ['Trò nào về nhà cửa và chăm sóc?', '“{cottage}” để trang trí nhà, “{bistro}” để nấu ăn, “{orchard}” để trồng rau và “{pamper}” để chăm robot em bé.']],
    },
  },
  ja: {
    more: 'ゲームのコーナー',
    el: {
      name: '手であそぶ', head: '手の動きであそぶゲーム', description: 'カメラが手を見つけるので、空中であそべます。風船を割ったり、くだものを切ったり、もぐらをたたいたり。ブラウザで無料、ダウンロードなし。',
      intro: 'ここのゲームでは、手がマウスとコントローラーになります。カメラが指を追いかけるので、空中の風船やくだものにさわれます。',
      qa: [['どのくらいはなれればいいですか？', 'カメラから腕の長さくらいです。すわっても立ってもあそべます。手全体が画面に入るようにして、光は後ろではなく前から当ててください。'], ['どの端末で使えますか？', 'カメラと新しいブラウザがあるスマホ、タブレット、パソコンで使えます。インストールは不要で、動きの読み取り用ファイルは最初のゲームで1回だけダウンロードします。']],
    },
    beden: {
      name: '全身であそぶ', head: '全身を動かす体感ゲーム', description: 'ジャンプ、しゃがむ、リフティング、ゴールを守る。ウェブカメラが動きを追うので、ゲーム機はいりません。ブラウザで無料。',
      intro: '立って画面のほうを向きましょう。カメラが頭から足までを見て、ボールや障害物が体の動きに反応します。',
      qa: [['どのくらいの広さが必要ですか？', 'カメラから2〜3メートルはなれ、まわりに腕の長さくらいのすき間をあけてください。床を片づけて、すべらない場所であそびましょう。'], ['大きな画面でもあそべますか？', 'はい。カメラ付きのパソコンをケーブルでテレビにつなぎ、カメラを画面の上か下に、自分のほうへ向けて置いてください。']],
    },
    muzik: {
      name: '音楽', head: '空中で楽器をひく音楽ゲーム', description: 'サックス、トランペット、ギター、バイオリン、ドラム、ピアノを空中で演奏。カメラが指を追うので、楽器はいりません。無料。',
      intro: '楽器は画面の中にあり、指の下にキーがあります。自由に演奏しても、よく知っている曲を1音ずつ追ってもかまいません。',
      qa: [['楽譜が読めなくても大丈夫ですか？', '大丈夫です。ドラムかピアノから始めましょう。どこにさわっても音が出ます。リズムゲームでは、輪がたたくタイミングを教えてくれます。'], ['音が聞こえないときは？', '音量を上げ、スマホのマナーモードを切ってください。ゲーム画面の音のボタンもたしかめましょう。']],
    },
    kucukler: {
      name: '小さい子向け', head: '小さい子どものかんたんゲーム', description: 'あわを割ったり、風船にさわったり、ドラムをたたいたり。字が読めなくてもわかる、大人といっしょにあそぶかんたんなゲーム。無料。',
      intro: '字を読まなくてもわかるゲームを選びました。さわると、割れたり音が出たりします。いちばんかんたんなのは、時間も点数もないあわのゲームです。',
      qa: [['子どもだけであそべますか？', '最初はそばにいて、カメラの許可は大人がしてください。端末は安定した場所に置き、あそんでいる間も近くにいてください。'], ['カメラの映像は保存されますか？', '映像は端末の外に出ず、わたしたちに送られることもありません。動画は、だれかが録画ボタンを押したときだけ作られ、端末の中に残ります。']],
    },
    sinif: {
      name: '教室の運動ブレイク', head: '教室で体を動かす休けいゲーム', description: '授業の合間に数分の運動を。ポーズ、ジャンプ、しゃがむ、ゴールを守る。ウェブカメラ付きのパソコン1台でOK。無料、登録なし。',
      intro: 'カメラ付きのパソコン1台を、電子黒板やプロジェクターにつなぐだけです。1人がカメラの前であそび、ほかの子は自分の場所で動きをまねします。',
      qa: [['どう進めればいいですか？', 'まずはポーズのゲームがおすすめです。クラス全員がその場でまねできます。カメラが追うのは1人なので、1回ごとに交代しましょう。'], ['子どもたちの映像はどこかに送られますか？', '送られません。動きの読み取りはブラウザの中で行われ、登録もいりません。録画は使わず、カメラについての学校の決まりを守ってください。'], ['準備するものは？', '授業の前に一度ゲームを開いて、読み取り用ファイルをダウンロードしておきます。あそぶ人のまわりを片づけ、頭から足までうつるかたしかめてください。']],
    },
    matematik: {
      name: '算数', head: '子ども向けの算数ゲーム', description: '数える、足す、かける、ピザで分数、時計合わせ、おつりの計算。無料の算数ゲームを、カメラでもタッチでもあそべます。登録なし。',
      intro: '数えることから九九まで、分数から座標まで、ゲームごとにテーマがちがいます。答えを指でさし、まちがえたら正しい答えを見るか、もう一度ためせます。',
      qa: [['どのゲームから始めればいいですか？', '数え方を習っている子は「{count}」から始めましょう。足し算と引き算には「{quiz}」、分数には「{pizza}」、九九には「{tug}」が向いています。'], ['カメラなしでもあそべますか？', 'はい。どのゲームにも「{touch}」ボタンがあり、タッチやマウスであそべます。']],
    },
    fen: {
      name: '理科と自然', head: '子ども向けの理科と自然のゲーム', description: '惑星をならべる、回路をつなぐ、分子を作る、うくものを調べる。無料の理科ゲームをブラウザで。カメラでもタッチでもあそべます。',
      intro: '宇宙、電気、物質、動物、植物。ゲームごとに1つのテーマを、ためしながら学べます。まちがえるのもあそびのうちです。',
      qa: [['どんなテーマがありますか？', '「{solar}」は惑星、「{circuit}」は電気、「{float}」はうくものとしずむもの、「{molecule}」は分子のゲームです。リサイクル、食物連鎖、植物の成長もあります。'], ['実験の道具は必要ですか？', 'いいえ、実験はすべて画面の中で行います。家で本物の実験をするときは、大人といっしょにしてください。']],
    },
    zeka: {
      name: 'パズルと考えるゲーム', head: '考える力を使うパズルゲーム', description: '道をつなぐ、暗号をとく、間違いをさがす、ロボットに命令する。無料のパズルゲームを、カメラでもタッチでも。ダウンロードなし。',
      intro: '速さより、考えることが大切なゲームです。道を見つけ、ならび方のきまりを見ぬき、場所をおぼえましょう。多くのゲームに、やさしい版とむずかしい版があります。',
      qa: [['やさしいのはどれですか？', '「{shade}」と「{seek}」はやさしく始まります。「{rooms}」と「{maze}」は、もっとよく考えるゲームです。'], ['1人でもあそべますか？', 'はい、どれも1人であそべます。「{maze}」「{row}」「{pairs}」は2人でもあそべます。']],
    },
    ikili: {
      name: '2人であそぶ', head: '同じ画面であそべる2人用ゲーム', description: '友だちや家族と1つの画面で。エアホッケー、3つならべ、ペアさがし、九九の対決。無料、登録もダウンロードもなし。',
      intro: '画面が1つあれば2人であそべます。競争するゲームも、力を合わせるゲームもあります。',
      qa: [['2人用はどうやって始めますか？', 'ゲームを始めて、2人用の版を選んでください。順番にあそぶゲームと、同時にあそぶゲームがあります。'], ['ネットで知らない人とあそびますか？', 'このページの版ではあそびません。2人とも同じ画面の前であそび、対戦相手をさがす機能もありません。インターネットであそぶ版には、名前に「オンライン」と書いてあります。そこにもチャットはなく、ニックネームはおとなが許可したときだけ表示されます。']],
    },
    hayvan: {
      name: 'どうぶつ', head: '動物ゲーム：ライオン、ネコ、イルカなど', description: 'キツネ、ライオン、ネコ、イルカ、ワシになって、森や海や空をめぐり、子どもを守ろう。無料の動物ゲーム、カメラでもタッチでも。',
      intro: '動物の目で世界を見てみましょう。食べものをさがし、かくれ、飛んだり泳いだりして子どもの世話をします。動物ごとに1つのゲームがあります。',
      qa: [['どんな動物がいますか？', '森のキツネ、リス、クマ、オオカミ、あたたかい国のライオン、ゾウ、カンガルー、海のイルカ、タコ、ウミガメ、空のワシ、フクロウ、ハチがいます。'], ['動物について何が学べますか？', '「{eyes}」では動物に世界がどう見えるか、「{homes}」ではどの動物がどこにすむかがわかります。']],
    },
    uzay: {
      name: 'うちゅう', head: '子ども向けの宇宙ゲーム', description: '惑星をならべる、月に着陸する、人工衛星を打ち上げる、宇宙ステーションを作る。無料の宇宙ゲーム、カメラでもタッチでも。',
      intro: '宇宙について学びながら、自分で宇宙船も動かせます。知識を使うゲームも、すばやい手が大切なゲームもあります。',
      qa: [['宇宙のことが学べるのはどれですか？', '「{solar}」は惑星の順番、「{orbit}」は人工衛星、「{station}」は宇宙ステーションの部品のゲームです。'], ['宇宙船を動かせるのはどれですか？', '「{meteor}」と「{patrol}」では岩をどかし、「{lander}」では月にそっと着陸します。']],
    },
    spor: {
      name: 'ボールとスポーツ', head: 'スポーツゲーム：サッカー、バスケ、ボウリング', description: 'ゴールを守る、PKをける、シュートを決める。ボウリング、ミニゴルフ、テニス、ビリヤードも。無料、カメラでもタッチでも。',
      intro: '手で投げたり、足でリフティングしたり、体全体で止めたり。すべてブラウザで動きます。',
      qa: [['本当に体を動かせるのはどれですか？', '「{kick}」と「{keeper}」は体全体の動きを見るので、立ってあそびます。ほかのゲームは手だけで大丈夫です。'], ['2人であそべるものはありますか？', 'はい。「{pong}」と「{hockey}」は同じ画面で2人でもあそべます。']],
    },
    yaris: {
      name: '車とレース', head: '車、自転車、レースのゲーム', description: 'レースカー、大きなタイヤのトラック、自転車、ソリを運転して障害物をこえよう。無料のレースゲーム、カメラでもタッチでも。',
      intro: 'あなたの手がハンドルです。相手を追いぬくゲームも、たおれずにゴールをめざすゲームもあります。',
      qa: [['どんな乗りものがありますか？', '「{racer}」はレースカー、「{climber}」はオフロードカー、「{trial}」は大きなタイヤのトラック、「{bike}」は自転車、「{sled}」はソリです。'], ['ハンドルなしでどう運転しますか？', 'カメラを使うときは手を動かします。カメラなしなら「{touch}」を押して、指かマウスで動かします。']],
    },
    macera: {
      name: '冒険とジャンプ', head: '走る、とぶ、冒険するアクションゲーム', description: '走る、ジャンプする、ロープでゆれる、ロケットで飛ぶ、迷路をぬける、島を探検する。無料の冒険ゲーム、カメラでもタッチでも。',
      intro: 'ロボットを動かすのはあなたです。丸太をとびこえ、雲にのぼり、かぎを見つけましょう。',
      qa: [['自分もジャンプしますか？', 'いいえ、これらのゲームでは手でロボットを動かします。自分でジャンプしたいときは「{dodge}」を開いてください。'], ['探検が好きな子にはどれがいいですか？', '「{beacon}」ではかぎをさがし、門や橋を開きます。「{hedge}」では迷路の道を見つけます。']],
    },
    kelime: {
      name: '文字とことば', head: '子ども向けの文字とことばのゲーム', description: '文字をなぞる、はじめの音を見つける、音をつなぐ、かくれたことばを当てる。無料のことばゲーム、カメラでもタッチでも。',
      intro: 'はじめての文字から正しい書き方まで、読み書きの段階ごとにゲームがあります。',
      qa: [['読み始めた子はどれから始めますか？', '「{trace}」は文字の書き方、「{onset}」はことばのはじめの音の練習です。次は「{syllables}」と「{words}」です。'], ['よく読める子にはどれがいいですか？', '「{typo}」「{yarn}」「{lantern}」はもっと注意がいります。外国語には「{lingo}」があります。']],
    },
    yaratici: {
      name: 'つくる・かざる', head: '料理、もようがえ、ぬりえのゲーム', description: '料理をする、家をかざる、畑を育てる、赤ちゃんロボットの世話をする、ぬりえをする。無料、カメラでもタッチでもあそべます。',
      intro: '勝つことより、作ることを楽しむゲームです。料理して、かざって、ぬって、組み立てましょう。',
      qa: [['絵が好きな子にはどれがいいですか？', '「{color}」はぬりえ、「{free}」は空中で自由にお絵かき、「{mask}」は動物のお面づくりです。'], ['家やお世話のゲームはどれですか？', '「{cottage}」は家のかざりつけ、「{bistro}」は料理、「{orchard}」は野菜づくり、「{pamper}」は赤ちゃんロボットのお世話です。']],
    },
  },
};

export const GROUP_IDS = Object.keys(GROUPS);
const named = (s, lang) => { const { games, ui } = texts(lang); return s.replace(/\{(\w+)\}/g, (_, id) => id === 'touch' ? ui.startTouch : games[id].name); };
const link = (id, lang) => { const t = TEXTS[lang][id]; return { id, slug: GROUPS[id].slug, color: GROUPS[id].color, url: `/${lang}/oyunlar/${GROUPS[id].slug}/`, ...t, qa: t.qa.map(p => p.map(s => named(s, lang))) }; };
export const groups = lang => GROUP_IDS.map(id => link(id, lang));
export const groupGames = (id, games) => { const { pick, match } = GROUPS[id]; return pick ? pick.map(p => games.find(g => g.id === p)) : games.filter(match); };
// Oyun sayfasının üstündeki yol için: oyunun asıl bölümü.
export const homeGroup = (game, lang) => link(['beden', 'muzik'].includes(game.category) ? game.category : ['hayvan', 'uzay', 'matematik', 'fen', 'kelime', 'spor', 'yaris', 'macera', 'yaratici', 'zeka'].find(id => GROUPS[id].pick.includes(game.id)) || 'el', lang);
// Oyun sayfasının altındaki öneriler: aynı bölümde bu oyundan sonra gelenler, yetmezse sıradaki öteki oyunlar. Sıra döner, böylece her oyuna başka oyunlardan bağlantı gelir.
export function neighbours(game, games, n) {
  const after = list => { const i = list.indexOf(game); return [...list.slice(i + 1), ...list.slice(0, i)]; };
  const home = g => homeGroup(g, 'tr').id, mine = home(game);
  return [...new Set([...after(games.filter(g => home(g) === mine)), ...after(games)])].slice(0, n);
}
// Arama motorlarına sayfanın yerini anlatır: Huppio › Müzik › Bateri
export const crumbs = (site, list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + url })) });
