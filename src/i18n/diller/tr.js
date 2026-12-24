// Türkçe metinler. Kaynak dil budur: yeni yazı önce buraya, sonra aynı anahtarla öbür dillere eklenir (npm test eksikleri söyler).
export default {
  site: {
    tagline: 'Kumanda sensin',
    title: 'kamerayla oynanan oyunlar',
    description: 'Ön kameranla, ellerini oynatarak oynadığın ücretsiz tarayıcı oyunları. İndirme yok, kumanda yok.',
  },
  // Sayfaların ortak yazıları
  ui: {
    skip: 'İçeriğe geç', mainMenu: 'Ana menü', language: 'Dil',
    games: 'Oyunlar', tv: 'Televizyon', how: 'Nasıl çalışır',
    footCount: '{n} oyun, kamerayla ya da kamerasız, ücretsiz', footNote: 'Kameranın görüntüsü cihazından çıkmaz. El takibi tarayıcının içinde yapılır.',
    allGames: 'Bütün oyunlar', playOnTv: 'Televizyonda oyna', about: 'Hakkında ve iletişim',
    imprint: 'Impressum', privacy: 'Gizlilik', cookies: 'Çerezler', terms: 'Kullanım koşulları', cookiePrefs: 'Çerez tercihleri',
    consent: 'Çerez izni', consentText: 'Oyunlar ücretsiz, geliri reklamdan geliyor. Kabul edersen Google reklam göstermek için çerez kullanır. Reddedersen reklam yüklenmez, oyunlar aynen çalışır. 16 yaşından küçüksen bu seçimi ailen yapmalı.',
    consentMore: 'Ayrıntılar', reject: 'Reddet', accept: 'Kabul et',
    ad: 'Reklam', ads: 'Reklamlar', adSample: 'Örnek: reklam burada görünecek',
    hero: 'Kameranı aç, elinle ya da bütün vücudunla oyna. Ücretsiz, indirme yok.',
    motionStop: 'Hareketi durdur', motionStart: 'Hareketi başlat',
    featured: 'Öne çıkan oyunlar', featuredNote: 'Başlamak için en iyileri', back: 'Geri kaydır', forward: 'İleri kaydır',
    tvBand: 'Televizyonun karşısında bütün vücudunla oyna', tvBandText: 'Kameralı bilgisayarını televizyona bağla, geriye çekil. Oyunları uzaktan elinle ya da ok tuşlarıyla seçersin.', tvBandButton: 'Televizyon görünümü',
    start: 'Kamerayı aç ve oyna', startTouch: 'Kamerasız oyna', playName: '{name} oyna', free: 'Serbest oyun', seconds: '{n} saniye', lives: '{n} can', wholeBody: 'Bütün vücudun görünmeli',
    safe: 'Görüntün cihazından çıkmaz, bize gönderilmez.', howTo: 'Nasıl oynanır', tips: 'İpuçları', unseen: 'Kamera seni görmüyorsa',
    unseenBody: 'Kamerayı bel hizasına koy ve iki üç metre geri çekil. Başın ve ayakların görüntünün içinde olmalı. Işık arkandan değil önünden gelsin.',
    unseenHand: 'Işığı arkana değil önüne al ve kameradan bir kol boyu uzakta dur. Elin görüntünün içinde olmalı.',
    moreHelp: 'Daha fazla yardım', nextGame: 'Sıradaki oyun', platform: 'Web tarayıcısı',
    lost: 'Sayfa bulunamadı', lostHead: 'Bu sayfa yok', lostText: 'Adres değişmiş olabilir. Şunlardan birini dene:',
  },
  tv: {
    description: 'Kameralı oyunları televizyon ekranında, uzaktan elinle ya da kumandayla oyna.',
    head: 'Ayağa kalk, geriye çekil', lead: 'İki üç metre geride dur, bütün vücudun görünsün. Resme basınca o oyun başlar. Kamerayı açıp uzaktan elinle de seçebilirsin.',
    open: 'Kamerayı aç', far: 'Uzaktan oynananlar', near: 'Kameraya yakın oynananlar', connect: 'Televizyona nasıl bağlarım?',
    steps: ['Kameralı bilgisayarını HDMI kablosuyla televizyona bağla.', 'Tarayıcıda bu sayfayı aç ve tam ekran yap.', 'Kamerayı sana baksın diye televizyonun altına ya da üstüne koy.'],
    note: 'Televizyonun kendi tarayıcısı çoğu modelde kamera açamaz.',
  },
  // Oyun ekranı ve oyunların içi. Bu bölüm tarayıcıya gider, kısa tut.
  play: {
    again: 'Tekrar oyna', other: 'Başka oyun', clear: 'Temizle', recStart: 'Kaydı başlat', recStop: 'Kaydı bitir',
    linesOn: 'Çizgiler videoda', linesOff: 'Çizgiler gizli', linesOnNote: 'El çizgileri ve skala videoda da görünür.', linesOffNote: 'El çizgilerini ve skalayı yalnızca sen görürsün.',
    pick: 'Oyun seç', pickNote: 'Dokun, kumandayla seç ya da parmağını oyunun üstünde beklet.', games: 'Oyunlar', close: 'Kapat', best: 'Rekorun {n}',
    mute: 'Sesi kapat', unmute: 'Sesi aç', full: 'Tam ekran', exit: 'Oyundan çık',
    share: 'Paylaş', save: 'Videoyu indir', back: 'Oyuna dön', social: 'Sosyal medyada paylaş', upload: 'Buradan yükle:',
    camAsk: 'Kamera izni isteniyor…', camNone: 'Bu cihazda kamera bulunamadı. Kameralı bir telefon, tablet ya da bilgisayarla dene.', camBusy: 'Kamerayı başka bir uygulama kullanıyor. Onu kapatıp tekrar dene.',
    camFail: 'Kamera açılamadı. Tarayıcının adres çubuğundan kameraya izin ver. Bağlantıyı bir uygulamanın içinde açtıysan Safari ya da Chrome’da aç.',
    camLost: 'Kamera kapandı', camLostNote: 'Kamerayı başka bir uygulama almış ya da kablosu çıkmış olabilir. Puanın duruyor.', camAgain: 'Kamerayı yeniden aç', netLost: 'Oyun yüklenemedi', netLostNote: 'İnternet bağlantını kontrol edip yeniden dene.', retry: 'Yeniden dene', adult: 'Büyükler için: paylaş', adultAsk: 'Burayı bir büyük açmalı. Çarpmanın sonucunu yaz.', adultOk: 'Tamam', adultNo: '{n} doğru değil. {a} ile {b} sayısını çarp, sonucu yaz.', gateBack: 'Videoya dön',
    trackFirst: 'Hareket takibi yükleniyor (yalnızca ilk seferde)…', preparing: 'Hazırlanıyor…', trackFail: 'Hareket takibi yüklenemedi. Bağlantını kontrol edip tekrar dene.', trackWait: 'Hareket takibi yükleniyor…',
    objFail: 'Nesne tanıma yüklenemedi. Tel çizmeye devam edebilirsin.', paintFail: 'Bu cihazda nesne boyama çalışmıyor, tel çizebilirsin.', objWait: 'Nesne tanıma yükleniyor, birazdan tekrar dene.', objMiss: 'Nesneyi ayıramadım. Biraz yaklaştırıp ortasını göster.', objGone: 'Nesne görüntüden çıktı.', sizeSet: 'Boyut sabitlendi.',
    hintPoint: 'Bir nesneyi işaret parmağınla göster ve bekle', hintPinch: 'İki elinle çimdikle, ellerini ayır ve bırak: havada tel çiz', hintScale: 'Sağdan rengini, soldan boyutunu parmağınla seç', hintString: 'Parmağınla tellere vur; skala için nesneyi ya da teli göster', percent: '%{n}',
    noRec: 'Bu tarayıcı video kaydını desteklemiyor.', permit: 'Videoda başkası varsa paylaşmadan önce izin al.', webm: 'Bu tarayıcı WebM video çeker, bazı sosyal medya siteleri bunu kabul etmez. Güncel Safari ya da Chrome ile çekersen MP4 olur.',
    shareFail: 'Paylaşma ekranı açılamadı, video indirildi. Uygulamadan videoyu seçerek paylaşabilirsin.', saved: 'Video indirildi. İndirilenler klasöründe bulabilirsin.', savedIos: 'Tarayıcı sorarsa indirmeyi onayla. Video, Dosyalar uygulamasında İndirilenler klasörüne gider.', savePhotos: 'Fotoğraflar’a kaydet', photosHint: 'Açılan ekranda “Videoyu Kaydet”i seç, video Fotoğraflar’a gider.', savedApp: 'Video galeriye kaydedildi.', shareHint: 'Paylaş düğmesine bas. Açılan ekranda WhatsApp, Instagram ve telefonundaki diğer uygulamalar çıkar.', savedOpen: 'Video indirildi. {name} yeni sekmede açıldı, oradan İndirilenler klasöründeki videoyu seç.',
    adBreak: 'Örnek: oyunlar arasındaki tam ekran reklam burada görünecek', adGo: 'Devam et',
    handShow: 'Elini kameraya göster', handWait: 'Elini göster, oyun seni bekliyor', level: 'Seviye {n}', missed: 'Kaçtı', series: '{n} seri!',
    record: 'Yeni rekor!', over: 'Oyun bitti', toStar: '{p} puan daha: {n} yıldız', allStars: 'Üç yıldızın üçü de senin', longest: 'En uzun seri {n}',
    notes: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
    // Kamerasız oynarken gösterilen kısa anlatım
    touch: {
      catch: 'Düşen meyvelere dokun, bombaya dokunma',
      pop: 'Balonlara dokun, patlat',
      aim: 'Bas, nişan al, bırak. Alttaki balona dokununca renk değişir',
      slice: 'Parmağını meyvelerin üstünden hızla kaydır',
      ball: 'Topa alttan dokun, yere düşürme',
      mole: 'Çıkan köstebeğe dokun, kirpiye dokunma',
      pong: 'Raketi parmağınla ya da ok tuşlarıyla götür',
      quiz: 'Doğru cevabı taşıyan balona dokun',
      trace: 'Noktadan başla, parmağını kaldırmadan çizginin üstünden git',
      seek: 'Karttaki oyuncağı odada bul ve ona dokun',
      pairs: 'İki kart aç, aynıysa senin olur',
      row: 'Boş bir kareye dokun, üç taşını yan yana getir',
      hockey: 'Tokmağını sürükle, diski karşı kaleye at',
      color: 'Bir renk seç, boyamak istediğin yere dokun',
      rooms: 'Her renkli odaya bir robot koy',
      count: 'Nesneleri say, o kadar parmağa dokun',
      circuit: 'Kabloya dokun, dönsün; ampulü yak',
      differ: 'Farklı olan yere dokun',
      beam: 'Sol yarı soldaki denizaltıyı, sağ yarı sağdakini oynatır',
      scale: 'Ağırlığı sürükle, sağ kefeye bırak',
      pizza: 'Dilimleri tabağa taşı, sonra zile dokun',
      sling: 'Robotu tut, geri çek, bırak',
      xray: 'Parmağını sürükle, pencereyi ailenin üstünde aç',
      hours: 'Kolun topuzunu tut, doğru sayıya çevir',
      train: 'Eksik parçayı boş vagona taşı',
      float: 'Eşyayı “Yüzer” ya da “Batar” tarafına bırak',
      molecule: 'Atomu boş yerine taşı ya da önce atoma, sonra yerine dokun',
      homes: 'Hayvanı evine sürükle ya da evine dokun',
      recycle: 'Atığı kutusuna sürükle ya da önce atığa, sonra kutuya dokun',
      words: 'Harfe dokun ya da yerine sürükle',
      sea: 'Balıkları parmağınla kaçır, sonra karttaki hazineye dokun',
      shade: 'Nesneyi tut, kendi gölgesinin üstüne bırak',
      maze: 'Bir karoya dokun, dönsün; evinden fenerine yol kur',
      brick: 'Çubuğu sağa sola sürükle, topu tünele yolla',
      compass: 'İbre şamandıranın yönünü gösterince dümene dokun',
      puppet: 'Karttaki hayvanı yapan ele dokun, sonra hayvanı yemeğine götür',
      route: 'Oklara dokunup yolu diz, sonra yeşil düğmeye bas; robot yıldıza gitsin',
      cashier: 'Paralara dokunup tutarı tablaya koy, sonra yeşil düğmeyle müşteriye ver',
      treasure: 'İpucundaki noktaya dokun: ilk sayı sağa sola, ikinci sayı yukarı aşağı',
      tug: 'Çarpımın sonucunu taşıyan karta rakibinden önce dokun',
      prism: 'Aynalara dokunup çevir, ışığı kristale ulaştır',
      gears: 'Deliklere dokunup dişli tak, altın çarkı ok yönünde döndür',
      atom: 'Toplara dokunup parçacık ekle, karttaki atomu kur',
      acid: 'İki tüpe sırayla dokun, yerleri değişsin; asitten baza diz',
      split: 'Karışıma bak, onu ayıracak araca dokun',
      echo: 'Robot çalınca davullara aynı ritimle dokun',
      chain: 'Sıradaki canlıyı kim yiyorsa ona dokun',
      solar: 'Gezegeni sürükleyip yörüngesine bırak',
      atlas: 'Haritada adı yazan yere dokun',
      grow: 'Resmi tut, sıradaki yerine götür',
      weather: 'Havaya uygun giysiye dokun',
      onset: 'Aynı sesle başlayan resme dokun',
      lingo: 'Sözcüğün eşine dokun',
      simon: 'Yanan renklere aynı sırayla dokun',
      rps: 'Taşa, kağıda ya da makasa dokun',
      beat: 'Top halkaya gelince halkaya dokun',
      drums: 'Davullara dokun',
      piano: 'Tuşlara dokun, parmağını kaydırarak da çal',
      sketch: 'Parmağını sürükle ve çiz: yukarısı ince, aşağısı kalın ses',
      wave: 'Parmağını basılı tutup gezdir: yukarısı ince, aşağısı kalın ses',
      kick: 'Top inerken altına dokun, ayağın oraya gider',
      keeper: 'Halkaya dokun, kaleci oraya uzanır',
      dodge: 'Yukarı, aşağı, sağa ya da sola kaydır; ok tuşları da olur',
      fight: 'Hedeflere sarı çember bitmeden dokun',
      foam: 'Köpüklere dokun',
      shapes: 'Şekli aynı biçimdeki yuvaya sürükle',
      slime: 'Basılı tut, çek ve bırak; iki parmakla uzat',
      sax: 'Renkli tuşlara dokun, basılı tut',
      trumpet: 'Renkli tuşlara dokun, basılı tut',
      guitar: 'Akor seç, parmağını tellerin üstünden geçir',
      violin: 'Bir tuşa basılı tut ya da yayı parmağınla sür',
      pose: 'Ellerini ve ayaklarını sürükle, pozu yap',
      free: 'Resme dokunup boya, boş yerden çekip tel ger',
    },
    watch: 'İzle', turn: 'Sıra sende', rewatch: 'Tekrar izle', bravo: 'Bravo!',
    rpsCount: ['Taş', 'Kağıt', 'Makas', 'Göster!'], rpsResult: ['Berabere', 'Kazandın!', 'Kaybettin'], rpsHand: 'Elini göster', you: 'Sen', computer: 'Bilgisayar',
    bodyLost: 'Seni göremiyorum, ekrana dön', bodyFront: 'Kameranın karşısına geç', bodyFeet: 'Geri çekil, ayakların görünsün', bodyHead: 'Geri çekil, başın görünsün', bodyRight: 'Biraz sağa gel', bodyLeft: 'Biraz sola gel', bodyNear: 'Biraz yaklaş', bodyGood: 'Harika, öyle kal',
    robots: 'Robotları yakala!', roomsRule: ['Her satır, sütun ve renkte tek robot', 'Robotlar yan yana ve çapraz duramaz'],
    slingTips: { ku: 'Uçarken yeniden çimdikle: üçe bölünür', kr: 'Uçarken yeniden çimdikle: hızlanır', tu: 'Uçarken dokun: üçe bölünür', tr: 'Uçarken dokun: hızlanır' }, slingAgain: 'Bir daha dene!',
    xrayParts: ['Başparmak', 'İşaret parmağı', 'Orta parmak', 'Yüzük parmağı', 'Serçe parmak', 'Bilek', 'Avuç'], xrayOnly: 'Pencerede yalnız bu görünsün: {part}', xrayHa: 'Ha ha ha!', xrayNote: 'Bu bir çizim, gerçek röntgen değil',
    xrayTasks: { el: 'Bütün bir eli pencereye sığdır', kafa: 'Bir kafayı pencereye sığdır', gozler: 'Yalnız gözler görünsün, ağız dışarıda kalsın', disler: 'Yalnız dişler görünsün, gözler dışarıda kalsın', agiz: 'Pencerenin içinde ağzını kocaman aç', elkafa: 'Bir kafa ve bir el aynı pencerede olsun', kafalar: 'İki kafa tek pencereye sığsın', gulus: 'Herkes pencerede ağzını kocaman açsın' },
    xrayFacts: ['Bir elinde 27 kemik var.', 'Başparmağında 2, öbür parmaklarında 3 kemik var.', 'Bileğinde 8 küçük kemik var.', 'Avucunun içinde 5 uzun kemik var.', 'Kemiklerinin yarısından fazlası ellerinde ve ayaklarındadır.', 'Bebeklerin kemikleri büyüklerden fazladır. Büyürken bazıları birleşir.', 'En küçük kemiğin kulağının içindedir.'],
    minutes: '{n} dk', elements: ['Hidrojen', 'Helyum', 'Lityum', 'Berilyum', 'Bor', 'Karbon', 'Azot', 'Oksijen', 'Flor', 'Neon', 'Sodyum', 'Magnezyum'], particles: ['proton', 'nötron', 'elektron'], liquids: ['Mide asidi', 'Limon suyu', 'Sirke', 'Portakal suyu', 'Domates suyu', 'Kahve', 'Süt', 'Saf su', 'Deniz suyu', 'Sabunlu su', 'Amonyaklı su', 'Kireç suyu'], acidic: 'asit', basic: 'baz', stuff: ['Demir tozu', 'Kum', 'Çakıl', 'Tuz', 'Su', 'Yağ'], splitTools: ['Mıknatıs', 'Elek', 'Süzgeç kâğıdı', 'Isıt', 'Ayırma hunisi', 'Su ekle'], echoWords: ['Dinle!', 'Sıra sende!', 'Başka davuldu, yeniden dinle', 'Tam ritminde!', 'Davullar doğru, ritme dikkat'], beings: ['Ot', 'Çekirge', 'Tırtıl', 'Tavşan', 'Fare', 'Kurbağa', 'Kuş', 'Yılan', 'Tilki', 'Kartal', 'Yosun', 'Karides', 'Balık', 'Penguen', 'Fok', 'Orka'], chainWords: ['Zincir bitkiyle başlar', '{x}: Bunu kim yer?', 'Önce bitkiyi bul', 'O bunu yemez', 'Yer ama zincir yarım kalır', 'Zincir tamam!'], planets: ['Merkür', 'Venüs', 'Dünya', 'Mars', 'Jüpiter', 'Satürn', 'Uranüs', 'Neptün'], solarWords: ['Gezegenleri yörüngesine koy', '{x} Güneş’ten daha uzakta', '{x} Güneş’e daha yakın', 'Doğru gezegeni bul', 'Bu değil, bir daha bak', 'Güneş sistemi tamam!'], solarFacts: ['En büyük gezegen hangisi?', 'En küçük gezegen hangisi?', 'En sıcak gezegen hangisi?', 'Biz hangi gezegende yaşıyoruz?', 'Kızıl Gezegen denen hangisi?', 'Geniş ve parlak halkaları olan hangisi?', 'Yan yatmış gibi dönen gezegen hangisi?', 'Güneş’e en uzak gezegen hangisi?', 'Büyük Kırmızı Leke hangi gezegende?', 'Güneş’e en yakın gezegen hangisi?', 'Boyu Dünya’ya en çok benzeyen hangisi?', 'Olimpos Dağı adlı dev yanardağ hangi gezegende?', 'En hızlı rüzgârlar hangi gezegende eser?', 'Yüzeyinde sıvı su okyanusları olan hangisi?'], countries: {"TR": "Türkiye", "DE": "Almanya", "FR": "Fransa", "ES": "İspanya", "IT": "İtalya", "GB": "Birleşik Krallık", "PL": "Polonya", "SE": "İsveç", "NO": "Norveç", "FI": "Finlandiya", "RO": "Romanya", "GR": "Yunanistan", "PT": "Portekiz", "IE": "İrlanda", "AT": "Avusturya", "HU": "Macaristan", "BG": "Bulgaristan", "CZ": "Çekya", "US": "Amerika Birleşik Devletleri", "CA": "Kanada", "MX": "Meksika", "CU": "Küba", "BR": "Brezilya", "AR": "Arjantin", "CL": "Şili", "PE": "Peru", "CO": "Kolombiya", "BO": "Bolivya", "PY": "Paraguay", "UY": "Uruguay", "EC": "Ekvador", "EG": "Mısır", "DZ": "Cezayir", "LY": "Libya", "ZA": "Güney Afrika", "MG": "Madagaskar", "NG": "Nijerya", "KE": "Kenya", "TZ": "Tanzanya", "AO": "Angola", "ML": "Mali", "NE": "Nijer", "TD": "Çad", "NA": "Namibya", "ZM": "Zambiya", "MZ": "Mozambik", "BW": "Botsvana", "SA": "Suudi Arabistan", "IR": "İran", "KZ": "Kazakistan", "MN": "Moğolistan", "TH": "Tayland", "VN": "Vietnam", "ID": "Endonezya", "JP": "Japonya", "PH": "Filipinler", "UZ": "Özbekistan", "AF": "Afganistan", "YE": "Yemen", "AU": "Avustralya"}, cities: ['İstanbul', 'Londra', 'Paris', 'Berlin', 'Roma', 'Madrid', 'Atina', 'Stockholm', 'Varşova', 'Lizbon', 'Moskova', 'Viyana', 'Tokyo', 'Pekin', 'Yeni Delhi', 'Bangkok', 'Cakarta', 'Riyad', 'Seul', 'Tahran', 'Manila', 'Hanoi', 'Kahire', 'Nairobi', 'Lagos', 'Cape Town', 'Cezayir', 'Dakar', 'Addis Ababa', 'New York', 'Los Angeles', 'Meksiko', 'Rio de Janeiro', 'Buenos Aires', 'Lima', 'Bogota', 'Havana', 'Toronto', 'Santiago'], atlasWords: ['Bul: {x}', 'Burası: {x}', 'Evet! {x}'], growNames: ['Ayçiçeği', 'Elma ağacı', 'Balkabağı', 'Domates', 'Kelebek', 'Kurbağa', 'Tavuk'], growWords: ['Büyüme sırasına diz', 'Bu daha önce olur', 'Bu daha sonra olur', 'Büyüdü! {x}'], weatherWords: ['Yağmur yağıyor! Ne giyelim?', 'Kar yağıyor! Ne giyelim?', 'Güneş çok sıcak! Ne giyelim?', 'Bununla ıslanırsın!', 'Bununla üşürsün!', 'Bununla terlersin!', 'Dışarı çıkmaya hazırsın!'], onsetWords: ['Aynı sesle başlayan hangisi?', 'Aynı sesle başlayan {n} resim daha bul', '{x} başka bir sesle başlıyor', 'Aynı ses: {x}'], lingoWords: ['Bu hangi resim?', 'Bu ne demek?', '{l} adı hangisi?', 'Doğru resmi ilk bulan puanı alır!'], molecules: ['Hidrojen', 'Oksijen', 'Azot', 'Su', 'Karbondioksit', 'Amonyak', 'Metan', 'Hidrojen peroksit', 'Asetilen', 'Etilen', 'Etan', 'Üre', 'Karbonik asit', 'Asetik asit', 'Propan'], floats: 'Yüzer', sinks: 'Batar', goal: 'Gol!', hit: 'Çarptın!', jump: 'Zıpla', duck: 'Eğil', goRight: 'Sağa geç', goLeft: 'Sola geç', punch: 'Yumruk', kick: 'Tekme',
    bins: { paper: 'Kâğıt', plastic: 'Plastik', metal: 'Metal', pack: 'Ambalaj', mix: 'Kâğıt ve ambalaj', glass: 'Cam', bio: 'Yemek artığı', rest: 'Diğer' },
    pullCorner: 'Kırmızı köşeyi tut ve çek, istenen alanı bul', withAdult: 'Bir büyüğünle oyna', makeArea: 'Alanı {n} kare yap', area: 'Alan {n}', edge: 'Çevre {n}', sameEdge: 'Çevre aynı, alan farklı!',
    modes: 'Nasıl oynayalım?', version: 'Sürüm: {name}', film: 'Videoya çekerek oyna', filmEnd: 'Videoyu bitir ve paylaş', bothHands: 'İki elini göster, çalgıyı tut', otherHand: 'Öbür elini de göster', tuneDone: 'Bravo, baştan çalabilirsin', perfect: 'Harika', good: 'Güzel',
    songs: { jingle: 'Jingle Bells', nese: 'Neşeye övgü', yildiz: 'Küçük yıldız', saints: 'When the Saints', elise: 'Für Elise', turk: 'Türk Marşı', cancan: 'Kankan', jacques: 'Frère Jacques' },
    compass: ['K', 'D', 'G', 'B'],
    alphabet: 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',
    versions: {
      lingo: { title: 'Öğrenilecek dil', en: 'İngilizce', de: 'Almanca', fr: 'Fransızca', es: 'İspanyolca', it: 'İtalyanca', tr: 'Türkçe', nl: 'Felemenkçe', pt: 'Portekizce', vi: 'Vietnamca', ja: 'Japonca', resim: 'Resmini bul: 7 yaş üstü', ceviri: 'Anlamını bul: 8 yaş üstü', sozcuk: 'Adını bul: 9 yaş üstü', iki: 'İki kişi yarış' },
      onset: { kolay: 'İki resim: 4 yaş üstü', zor: 'Dört resim: 5 yaş üstü', usta: 'Hepsini bul: 6 yaş üstü' },
      weather: { kolay: 'İki giysi: 3 yaş üstü', zor: 'Dört giysi: 4 yaş üstü', usta: 'Altı giysi: 6 yaş üstü' },
      grow: { kolay: 'Üç resim: 3 yaş üstü', zor: 'Dört resim: 5 yaş üstü', usta: 'Beş resim: 7 yaş üstü' },
      atlas: { kolay: 'Dört ülke: 9 yaş üstü', zor: 'Altı ülke: 11 yaş üstü', usta: 'Şehirler: 13 yaş üstü' },
      solar: { kolay: 'Soluk izlerle: 6 yaş üstü', zor: 'Sıra ve sorular: 8 yaş üstü', usta: 'Adsız gezegenler: 10 yaş üstü' },
      chain: { kolay: 'Üç dört halka: 8 yaş üstü', zor: 'Beş halka: 10 yaş üstü', usta: 'Uzun zincir: 12 yaş üstü' },
      echo: { kolay: 'İki davul: 5 yaş üstü', zor: 'Üç davul: 8 yaş üstü', usta: 'Kulaktan çal: 10 yaş üstü' },
      split: { kolay: 'Tek adım: 9 yaş üstü', zor: 'Birkaç adım: 11 yaş üstü', usta: 'Uzman: 13 yaş üstü' },
      acid: { kolay: 'Renge bak: 10 yaş üstü', zor: 'Maddeyi tanı: 12 yaş üstü', usta: 'H⁺ derişimi: 14 yaş üstü' },
      atom: { kolay: 'Sayılar belli: 11 yaş üstü', zor: 'Kartı oku: 13 yaş üstü', iyon: 'İyonlar: 14 yaş üstü' },
      gears: { kolay: 'Tek çark: 7 yaş üstü', zor: 'İki çark: 10 yaş üstü', iki: 'Birlikte: 2 oyuncu' },
      prism: { kolay: 'Tek ışık: 7 yaş üstü', zor: 'Bölünen ışık: 10 yaş üstü', iki: 'İki ışık: birlikte' },
      tug: { kolay: 'Kolay tablolar: 7 yaş üstü', zor: 'Zor tablolar: 9 yaş üstü', iki: 'İki kişi' },
      treasure: { kolay: 'Kum adası: 8 yaş üstü', zor: 'Dört bölge: 11 yaş üstü', iki: 'İki kişi: gizli hazine' },
      cashier: { kolay: 'Tam para: 6 yaş üstü', zor: 'Para üstü: 8 yaş üstü', iki: 'İki kişi' },
      route: { kolay: 'Dört yön: 6 yaş üstü', zor: 'Dönüşler: 8 yaş üstü', iki: 'İki kişi' },
      puppet: { kolay: 'Kolay gölgeler: 4 yaş üstü', usta: 'Gölge ustası: 6 yaş üstü', dizi: 'Gölge dizisi: 7 yaş üstü' },
      compass: { kolay: 'Tek başına: 7 yaş üstü', robot: 'Robotla yarış: 9 yaş üstü', iki: 'İki kişi' },
      maze: { kolay: 'Kolay robot: 7 yaş üstü', zor: 'Zor robot: 9 yaş üstü', iki: 'İki kişi' },
      shade: { kolay: 'Kolay gölgeler: 3 yaş üstü', benzer: 'Benzer gölgeler: 5 yaş üstü', donuk: 'Dönmüş gölgeler: 7 yaş üstü' },
      brick: { kolay: 'Kolay: 5 yaş üstü', usta: 'Usta: dar tüneller' },
      sea: { koy: 'Sakin koy: 4 yaş üstü', suru: 'Balık sürüsü: 6 yaş üstü', liste: 'Kaptanın listesi: 8 yaş üstü' },
      words: { golge: 'Gölgeli harfler: 5 yaş üstü', harf: 'Harfleri sırala: 6 yaş üstü', uzun: 'Uzun kelimeler: 8 yaş üstü' },
      recycle: { iki: 'İki kutu: 4 yaş üstü', uc: 'Üç kutu: 5 yaş üstü', dort: 'Dört kutu: 7 yaş üstü' },
      homes: { minik: 'İki ev: 2 yaş üstü', uclu: 'Üç ev: 3 yaş üstü', dortlu: 'Dört ev: 4 yaş üstü' },
      molecule: { resim: 'Resme bak', formul: 'Formülü oku', buyuk: 'Büyük moleküller' },
      float: { kolay: 'Bildik eşyalar: 4 yaş üstü', sasirtan: 'Şaşırtan eşyalar', uclu: 'Üçü birden' },
      train: { renk: 'Renkler: 4 yaş üstü', sekil: 'Şekiller', ikisi: 'Renk ve şekil', sayi: 'Sayılar: 6 yaş üstü' },
      sling: { kolay: 'Kolay: 5 yaş üstü', usta: 'Usta: 3 can' },
      xray: { serbest: 'Serbest: ailece eğlen', gorev: 'Görevli: 90 saniye' },
      hours: { tam: 'Tam saatler: 6 yaş üstü', bucuk: 'Buçuk ve çeyrek', dakika: 'Beşer dakika', sonra: 'Kaç dakika sonra?' },
      pizza: { kolay: 'Kolay: 7 yaş üstü', denk: 'Denk kesirler', topla: 'Toplama', karisik: 'Karışık dilimler' },
      scale: { kolay: 'Kolay: 7 yaş üstü', gizli: 'Gizli ağırlık', iki: 'İki kefe', zor: 'Zor' },
      beam: { minik: 'Minik: 4–5 yaş', kolay: 'Kolay: 6 yaş üstü', zor: 'Zor', robot: 'Robotla' },
      differ: { kolay: 'Kolay: 6–7 yaş', orta: 'Orta: 8 yaş üstü', zor: 'Zor', ayna: 'Ayna' },
      circuit: { kolay: 'Kolay: 6–8 yaş', orta: 'Orta: 9 yaş üstü', zor: 'Zor', usta: 'Usta' },
      count: { bes: '1’den 5’e: 3–4 yaş', on: '1’den 10’a: 5–6 yaş', topla: 'Toplama', cikar: 'Çıkarma' },
      rooms: { minik: 'Kolay: 2–4 yaş', kolay: 'Kolay: 5–7 yaş', zor: 'Zor: 7 yaş üstü', usta: 'Usta' },
      color: { hayvan: 'Hayvanlar', tasit: 'Taşıtlar', doga: 'Doğa', sayi: 'Sayıyla boya' },
      hockey: { kolay: 'Kolay robot', zor: 'Zor robot', cift: 'İki disk', iki: 'İki kişi' },
      row: { kolay: 'Kolay robot', zor: 'Zor robot', kayan: 'Kayan taşlar', iki: 'İki kişi' },
      pairs: { resim: 'Resimler', sayi: 'Sayılar', robot: 'Robota karşı', iki: 'İki kişi' },
      seek: { bul: 'Bul', golge: 'Gölgesinden bul', dolap: 'Dolapları aç', fener: 'El feneri' },
      trace: { yol: 'Yollar', buyuk: 'ABC', kucuk: 'abc', rakam: '123' },
      quiz: { say: 'Say', topla: 'Topla', cikar: 'Çıkar', carp: 'Çarp' },
      aim: { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' },
      sax: { title: 'Saksafonun', alto: 'Altın', soprano: 'Gümüş, ince ses', bariton: 'Mor, kalın ses', serbest: 'Serbest çal', gercek: 'Gerçek parmaklar' },
      trumpet: { title: 'Trompetin', altin: 'Altın', gumus: 'Gümüş, yumuşak ses', kirmizi: 'Kırmızı, parlak ses', serbest: 'Serbest çal', gercek: 'Gerçek pistonlar' },
      guitar: { title: 'Çalgın', akustik: 'Akustik gitar', elektro: 'Elektro gitar', baglama: 'Bağlama', ukulele: 'Ukulele', serbest: 'Akor çal', tek: 'Telleri tek tek çal' },
      violin: { title: 'Kemanın', klasik: 'Klasik', elektro: 'Elektro', cocuk: 'Pembe, ince ses', neseli: 'Neşeli sesler', duygulu: 'Duygulu sesler', dogu: 'Doğu sesleri' },
      beat: { title: 'Zorluk', kolay: 'Kolay', orta: 'Orta', zor: 'Zor' },
      drums: { rock: 'Rock', elektronik: 'Elektronik', dunya: 'Darbuka ve def' },
      piano: { piyano: 'Piyano', kutu: 'Müzik kutusu', org: 'Org', marimba: 'Marimba', ogren: 'Küçük yıldızı öğren' },
      wave: { sihir: 'Sihirli', flut: 'Flüt', uzay: 'Uzay', koro: 'Koro' },
      shapes: { ilk: 'İlk şekiller', karisik: 'Karışık şekiller', benzer: 'Birbirine benzeyenler', alan: 'Aynı çevre, farklı alan' },
      slime: { title: 'Rengi', yesil: 'Yeşil jöle', galaksi: 'Galaksi', gokkusagi: 'Gökkuşağı', altin: 'Altın', sunen: 'Sünen', akiskan: 'Akışkan', ziplayan: 'Zıplayan' },
    },
  },
  categories: {
    beden: { name: 'Bütün vücudunla', note: 'Ayağa kalk, iki üç metre geri çekil' },
    hizli: { name: 'Hızlı oyunlar', note: 'Süre ve can peşinde' },
    muzik: { name: 'Havada müzik', note: 'Dokunmadan çal' },
    zihin: { name: 'Düşün ve yarat', note: 'Hatırla, tahmin et, havaya çiz' },
  },
  games: {
    kick: {
      name: 'Ayakla top sektir', how: 'Topu ayağınla, dizinle ve başınla havada tut',
      about: 'Top yukarıdan iner, sen ayağınla, dizinle ya da başınla vurup havada tutarsın. Her sekme 1, kafa vuruşu 2 puan. Üç kez yere düşerse oyun biter.',
      steps: ['Baştan ayağa görününceye kadar geri çekil.', 'Top inerken ayağını kaldırıp altına gir.', 'Topu yere düşürmeden sektirmeye devam et.'],
      tips: ['Ayağını hafifçe kaldırman yeter, sert vurmana gerek yok.', 'Top nereye düşüyorsa oraya bir adım at.', 'Duran ayak topu ancak zayıf sektirir ve puan vermez.'],
    },
    keeper: {
      name: 'Kaleci', how: 'Kaleye gelen topları elinle, ayağınla, gövdenle kurtar',
      about: 'Kaledesin ve toplar üstüne geliyor. Halkanın olduğu yere elini, ayağını ya da gövdeni uzat, topu kurtar. Üç gol yersen oyun biter.',
      steps: ['Kalenin ortasında dur.', 'Topun geleceği yeri gösteren halkaya bak.', 'Halka daralmadan kolunla ya da bacağınla oraya uzan.'],
      tips: ['Halka kırmızıya dönünce top varmak üzeredir.', 'Kurtarıştan sonra ortaya dön.', 'Alçak toplara eğilmek yerine ayağını uzat.'],
    },
    dodge: {
      name: 'Zıpla ve eğil', how: 'Alçak engelden zıpla, yüksek engelin altından eğil',
      about: 'Engeller üstüne doğru gelir. Turuncu alçaktır, zıplarsın. Mavi yüksektir, eğilirsin. Mor duvar gelince boş tarafa geçersin.',
      steps: ['Ekrandaki yazıyı izle: Zıpla, Eğil, Sağa geç, Sola geç.', 'Engel tam önüne gelince hareketi yap.', 'Üç kez çarparsan oyun biter.'],
      tips: ['Erken davranma, engel büyüyünce zıpla.', 'Eğilirken dizlerini kır, belini değil.', 'Kaymayan bir zeminde ve ayakkabıyla oyna.'],
    },
    fight: {
      name: 'Yumruk ve tekme', how: 'Kırmızı hedefe yumruk, mavi hedefe tekme at',
      about: 'Çevrende hedefler belirir. Kırmızıya yumruk, maviye tekme atarsın. 60 saniyede kaç hedef vurabilirsin?',
      steps: ['Kırmızı hedefe elinle hızlıca vur.', 'Mavi hedefe ayağınla vur.', 'Sarı çember bitmeden yetiş.'],
      tips: ['Hızlı vurduğun hedef 2 puan verir. Peş peşe her beşinci vuruş 3 puan ekler.', 'Yavaş dokunuş sayılmaz.', 'Önündeki eşyaları kaldır, çevrende bir kol boyu boşluk bırak.'],
    },
    pose: {
      name: 'Poz ver', how: 'Ekrandaki figürle aynı duruşu yap',
      about: 'Yandaki figür bir duruş gösterir, sen aynısını yaparsın. Doğru duran kolun ve bacağın yeşile döner. Hepsi yeşil olunca puan gelir.',
      steps: ['Figürün duruşuna bak.', 'Ayna gibi düşün: figürün sağ yandaki kolu, senin ekranda sağda görünen kolun.', 'Bütün parçalar yeşil olunca yarım saniye öyle kal.'],
      tips: ['Hızlı bulursan 3 puan alırsın.', 'Yeşile dönmeyen parçaya bak, yalnızca onu düzelt.', 'Kollarını tam uzat.'],
    },
    pop: {
      name: 'Balon patlat', how: 'Balonlara parmak uçlarınla dokun',
      about: 'Balonlar ekranın altından yükselir, sen parmak uçlarınla dokunup patlatırsın. 45 saniyen var ve balonlar gittikçe hızlanır.',
      steps: ['Kameranın karşısına geç, ellerin görüntüde olsun.', 'Yükselen balona herhangi bir parmağının ucuyla dokun.', 'Süre bitmeden olabildiğince çok balon patlat.'],
      tips: ['Üstünde +5 yazan altın balonlar daha hızlı kaçar, önce onlara uzan.', 'Ara vermeden patlattığın her beşinci balon 3 puan ekler.', 'Beş parmağın da sayılır: elini açık tutarsan daha geniş alana yetişirsin.', 'İki elini birden kullan, ekranın bir yarısını her ele bırak.'],
    },
    aim: {
      name: 'Renkli balon atışı', how: 'Parmağınla nişan al, aynı renkten üç balonu buluştur',
      about: 'Renkli balonlar yukarıda dizilir, sen alttan bir balon daha atarsın. Aynı renkten en az üç balon yan yana gelince hepsi patlar, onlara tutunanlar da düşer.',
      steps: ['Bir zorluk seç: kolayda üç renk, zorda beş renk vardır.', 'Parmağını kaldırıp atmak istediğin yeri göster. Çizgi, balonun nereye gideceğini gösterir.', 'Parmağını kısa süre sabit tut, halka dolunca balon atılır. Kamerasız oynarken parmağını bırakman yeter.', 'Aynı renkten üç balonu buluştur. Balonlar kesik çizgiyi geçerse bir can gider.'],
      tips: ['Balonu yan duvardan sektirerek arkadaki boşluklara ulaşabilirsin.', 'Yukarıdaki bir kümeyi patlatırsan altında asılı kalan bütün balonlar düşer ve her biri 2 puan verir.', 'Alttaki beyaz noktalar bitince yukarıdan yeni bir sıra iner.', 'Kamerasız oynarken atıcıya dokun, sıradaki balonla yer değiştirir.', 'Her balonun üstünde ayrı bir biçim var, renkleri karıştırırsan biçimlere bak.'],
    },
    catch: {
      name: 'Yakala', how: 'Düşen meyveleri elinle yakala, bombaya dokunma',
      about: 'Yukarıdan meyve yağar, ellerinle havada yakalarsın. Aralarına bomba da karışır: ona dokunursan 5 puan gider.',
      steps: ['İki elini de kameraya göster.', 'Düşen meyvelere elinle dokun, her biri 1 puan.', 'Bombaların altından elini çek.'],
      tips: ['Yıldız 5 puandır. Ara vermeden yakaladığın her beşinci parça 3 puan ekler.', 'Oyun 60 saniye boyunca hızlanır, sonlara doğru ekranın ortasında bekle.', 'Avucun da sayılır, yalnızca parmak ucuna güvenme.'],
    },
    slice: {
      name: 'Meyve kes', how: 'Parmağını hızla savurup meyveleri ikiye böl',
      about: 'Meyveler havaya fırlar, işaret parmağını kılıç gibi savurup ikiye bölersin. Kaçan her meyve bir can götürür, üç canın var.',
      steps: ['İşaret parmağını uzat.', 'Meyvenin üstünden hızlı bir hareketle geç. Yavaş dokunuş kesmez.', 'Bombaya değme, o da can götürür.'],
      tips: ['Peş peşe kestiğin meyveler 2 puan sayılır.', 'Meyve en tepedeyken neredeyse durur, kesmenin en kolay anı odur.', 'Kolunu değil bileğini savur, daha az yorulursun.'],
    },
    mole: {
      name: 'Köstebek', how: 'Çıkan köstebeğe vur, kirpiye dokunma',
      about: 'Altı delikten birinde köstebek belirir ve hemen saklanır. Kaybolmadan parmağınla vur, ama kirpiye dokunma.',
      steps: ['Ellerini deliklerin üstünde hazır tut.', 'Çıkan köstebeğe parmak ucunla vur, 1 puan.', 'Kirpi 3 puan götürür, onu görünce bekle.'],
      tips: ['Altın köstebek 5 puandır. Ara vermeden vurduğun her beşinci köstebek 3 puan ekler.', 'Elini deliğin içinde bekletme, vuruş elin deliğe girerken sayılır.', '45 saniyenin sonuna doğru köstebekler daha kısa görünür.'],
    },
    ball: {
      name: 'Top sektir', how: 'Topu parmak uçlarınla havada tut, yere düşürme',
      about: 'Top yukarıdan bırakılır, parmaklarınla alttan vurup havada tutarsın. Her sekme 1 puan, üç kez düşerse oyun biter.',
      steps: ['Elini topun altına getir.', 'Parmak uçlarınla topa alttan ya da yandan dokun.', 'Yere düşmeden bir daha yetiş.'],
      tips: ['Topun tam altına gir, yandan vurursan kaçar.', 'Yukarı doğru hızlı vuruş topu daha yükseğe atar ve sana zaman kazandırır.', 'Puanın arttıkça top daha hızlı düşer.'],
    },
    pong: {
      name: 'Hava tenisi', how: 'Raketi elinle sağa sola götür, topu kaçırma',
      about: 'Raketin elini izler. Topu karşıla, köşeye yolla ve bilgisayarın raketini geç.',
      steps: ['Elini sağa sola götür, sarı raket seni izler.', 'Topu her karşılayışın 1 puan.', 'Top rakibi geçerse 5 puan alırsın.'],
      tips: ['Raketin kenarıyla vurursan top daha açılı gider.', 'Vururken elini kaydır, topa yön verirsin.', 'Her vuruşta top hızlanır, ortaya dönmeyi unutma.'],
    },
    sketch: {
      name: 'Müzik çiz', how: 'İki parmağını birleştir, havaya çiz ve çizgini dinle',
      about: 'Havaya çizdiğin her çizgi müziğe dönüşür. Başparmağınla işaret parmağını birleştirince elinden parlak yeşil bir boru çıkar. Pembe ışık ekranı soldan sağa tarar ve çizgine değdiği yerde ses verir: yukarısı ince, aşağısı kalın. Ezgi durmadan döner, her yeni çizgi ona katılır.',
      steps: ['Elini kameraya göster. Parmak uçlarında iki küçük kare belirir.', 'Başparmağınla işaret parmağını birleştir ve elini gezdir. Parmaklarını açınca çizgi biter.', 'Pembe ışığı izle ve çizdiğini dinle. Üstüne yeni çizgiler ekle.', 'Baştan başlamak için Temizle düğmesine bas.'],
      tips: ['Notalar her zaman birbirine uyar, yanlış ses çıkarman zor.', 'Kısa bir dokunuş tek nota olur; sağa doğru noktalar dizersen ritim çıkar.', 'Yatay bir çizgi uzun bir ses, dalgalı bir çizgi ezgi olur.', 'Bir halka çiz: aynı anda iki ses duyarsın.', 'Adını yaz ve nasıl duyulduğunu dinle, sonra videosunu çek.'],
    },
    sax: {
      name: 'Saksafon', how: 'Saksafonu iki elinle tut, parmaklarını kapatıp tuşlara bas',
      about: 'Üç boyutlu saksafon iki elinin arasında durur, ellerinle birlikte döner ve eğilir. Parmağını kapatınca altındaki tuş iner ve ses çıkar.',
      steps: ['Kameradan bir kol boyu uzakta dur, iki elini üst üste tut. Üstteki el üst tuşlarda, alttaki el alt tuşlarda.', 'İşaret, orta ve yüzük parmaklarını tek tek kapat. Her parmak bir tuştur.', 'Sürüm düğmesinden serbest çalmayı, gerçek parmak düzenini ya da bir ezgiyi seç.'],
      tips: ['Ezgi sürümlerinde hangi parmağı kapattığın önemli değil: her basış sıradaki notayı çalar.', 'Parmağını sonuna kadar kapat, yarım kapanan parmak her zaman algılanmaz.', 'Parmağını kapalı tutarsan nota uzar.'],
    },
    trumpet: {
      name: 'Trompet', how: 'Trompeti iki elinle tut, üç parmağınla pistonlara bas',
      about: 'Üç boyutlu trompeti iki elinle tutarsın. Soldaki elinin üç parmağı üç pistona basar, boruyu yukarı kaldırınca ses incelir.',
      steps: ['İki elini yan yana göster, trompet aralarına yerleşir.', 'Soldaki elinin işaret, orta ve yüzük parmağını kapatarak pistonlara bas.', 'Sağdaki elini kaldır, boru yukarı baksın ve ses incelsin.'],
      tips: ['Serbest sürümde parmakların yedi farklı birleşimi yedi nota verir.', 'Gerçek pistonlar sürümünde üflemek için sağdaki elini yumruk yap.', 'Ezgi sürümlerinde hangi parmakla bastığın önemli değil.'],
    },
    guitar: {
      name: 'Hava gitarı', how: 'Bir elinle sapı tut, öbür elini tellerin üstünden geçir',
      about: 'Akustik gitar, elektro gitar, bağlama ya da ukulele seç. Bir elin sapta kayarak akoru seçer, öbür elin tellere vurur.',
      steps: ['İki elini göster, çalgı aralarına yerleşir.', 'Soldaki elini sap boyunca kaydır, renkli noktalar hangi akorda olduğunu gösterir.', 'Sağdaki elini tellerin üstünden aşağı yukarı geçir.'],
      tips: ['Hızlı vuruş daha gür ses çıkarır.', 'Ezgi sürümlerinde her vuruş sıradaki notayı çalar.', 'Telleri tek tek çalmak için o sürümü seç ve elini yavaş geçir.'],
    },
    violin: {
      name: 'Keman', how: 'Bir elinle sapı tut, öbür elinle yayı ileri geri çek',
      about: 'Keman soldaki elinde, yay sağdaki elinde durur. Yayı çektikçe ses çıkar, hızlandıkça gürleşir. Saptaki parmakların notayı değiştirir.',
      steps: ['Soldaki elini kaldır, keman eline yerleşir.', 'Sağdaki elini ileri geri götür, yay tellerin üstünde kayar.', 'Soldaki elinin parmaklarını tek tek kapat, nota değişsin.'],
      tips: ['Yayı durdurursan ses kesilir.', 'Ezgi sürümlerinde yayın her yön değiştirişi sıradaki notayı çalar.', 'Uzun ve düzgün yay hareketi en güzel sesi verir.'],
    },
    beat: {
      name: 'Ritim yağmuru', how: 'Top halkaya varınca elinle halkaya vur',
      about: 'Toplar müzikle birlikte dört halkaya düşer. Top halkaya vardığı anda elinle vurursan ezginin notası çalar. Sekiz ezgi ve üç zorluk var.',
      steps: ['Ezgini ve zorluğu seç.', 'Topun hangi halkaya düştüğünü izle.', 'Top halkanın içine girince halkaya vur. Tam zamanında vuruş 2, yakın vuruş 1 puan.'],
      tips: ['Elini halkanın dışında tut, vuruş el halkaya girince sayılır.', 'Müziği dinle, toplar vuruşlara denk gelir.', 'Ara vermeden beşinci isabet 3 puan ekler.'],
    },
    drums: {
      name: 'Bateri', how: 'Davullara ve zillere parmaklarınla vur',
      about: 'Trampet, tomlar, bas davul ve ziller havada önünde durur. Bagete gerek yok, parmaklarınla vurursun.',
      steps: ['Kameradan biraz uzaklaş, iki elin de rahat hareket etsin.', 'Bir davula ya da zile parmaklarını indir.', 'Kayıt düğmesine bas, çaldığını videoya al.'],
      tips: ['Hızlı vuruş daha gür ses çıkarır.', 'Basit başla: bas davul, zil, trampet, zil.', 'Aynı davula art arda vurmak için elini hafifçe kaldırıp indir.'],
    },
    piano: {
      name: 'Piyano', how: 'Tuşlara parmak uçlarınla dokun',
      about: 'Üstten görünen gerçek bir piyano: siyah ve beyaz tuşlar, iki el, bütün parmaklar. Bastığın tuş mavi yanar ve parmağını kaldırana kadar basılı kalır. Telefonu yan çevirirsen tuşlar çoğalır.',
      steps: ['Elini tuşların üstünde tut, parmaklarını aç.', 'Parmağını bir tuşa indir, sonra kaldır.', 'Notaların adı beyaz tuşların ucunda yazar.'],
      tips: ['Tek parmakla başla, sonra öbür elini ekle.', 'İlk ezgi: Do Do Sol Sol La La Sol.', 'Tuştan tuşa kayarak da çalabilirsin.', 'Elini indirmeden parmağını tek tek de vurabilirsin.'],
    },
    wave: {
      name: 'Sihirli ses', how: 'Elini kaldır ses incelsin, parmaklarını aç ses yükselsin',
      about: 'Elinin yüksekliği notayı, baş ve işaret parmağının arası sesin gücünü belirler. İki elinle iki ayrı ses çıkarırsın.',
      steps: ['Bir elini kameraya göster.', 'Yukarı kaldır ses incelsin, indir kalınlaşsın.', 'Başparmağınla işaret parmağını aç, ses yükselsin. Birleştirince susar.'],
      tips: ['Notalar her zaman birbirine uyar, yanlış ses çıkarman zor.', 'Bir elinle uzun bir ses tut, öbürüyle ezgi çal.', 'Yavaş hareket daha güzel duyulur.'],
    },
    foam: {
      name: 'Köpük patlat', how: 'Köpüklere dokun, içinden ne çıkacak bak',
      about: 'En küçükler için sakin bir oyun. Kocaman köpükler yavaşça süzülür, dokununca çınlayarak patlar, bazılarının içinden sürpriz çıkar. Süre, puan ve kaybetmek yok.',
      steps: ['Elini kameraya göster ya da kamerasız oyna.', 'Bir köpüğe elinle dokun.', 'İçinden çıkan sürprizi izle, sonra yenisini patlat.'],
      tips: ['Her köpük ayrı bir ses çıkarır, ne kadar patlatırsan o kadar uzun bir ezgi olur.', 'On iki köpükte bir küçük köpükler yağar.', 'Çocuğun küçükse yanında otur, sırayla patlatın.'],
    },
    shapes: {
      name: 'Şekil yerleştir', how: 'Şekli tut, aynı biçimdeki yuvaya bırak',
      about: 'Renkli şekilleri havada tut, taşı ve kendi yuvasına oturt. En küçükler iki kocaman şekille başlar, büyükler birbirine benzeyen şekilleri ayırır ve aynı iple farklı alanlar kurar. Süre, puan ve kaybetmek yok.',
      steps: ['Bir şeklin üstünde parmaklarını birleştir, şekil eline gelsin.', 'Elini aynı biçimdeki yuvanın üstüne götür.', 'Parmaklarını aç, şekil yerine otursun.'],
      tips: ['Parmaklarını birleştirmek zor geliyorsa elini şeklin üstünde biraz beklet.', 'Şekil yanlış yuvadaysa yerine döner, yeniden dene.', 'Sekiz yaş ve üstü için "Aynı çevre, farklı alan" sürümünü seç.'],
    },
    slime: {
      name: 'Slime', how: 'Yumruğunla tut, çek, fırlat; elini aç, üstünden aksın',
      about: 'Ekranda gerçek gibi davranan bir slime. İki elinle çekip uzat, avucunla yay, yumruğunla topla, havaya fırlat. Açık elinin üstüne bırakırsan parmaklarının arasından yavaş yavaş akar. Süre, puan ve kaybetmek yok.',
      steps: ['Elini slime’ın üstüne getir ve yumruğunu kapat, slime eline yapışır.', 'İki elinle tutup ellerini ayır, slime uzar. Hızlı savurup elini açarsan uçar.', 'Slime’ı kaldır, öbür elini altında açık tut ve bırak. Elinin üstünden yavaşça akar.'],
      tips: ['Başparmağınla işaret parmağını birleştirirsen küçük bir parça da çekebilirsin.', 'Kenara fırlattığın slime orada yapışır, sonra ağır ağır aşağı kayar.', 'Sünen slime ip gibi uzar, akışkan olan su gibi yayılır, zıplayan top gibi seker.'],
    },
    quiz: {
      name: 'Sayı balonları', how: 'Sorunun cevabını taşıyan balonu patlat',
      about: 'Yukarıda bir soru çıkar, balonlar sayılarla yükselir. Doğru sayıyı bulup o balonu patlatırsın. Küçükler meyveleri sayar, büyükler toplar, çıkarır ya da çarpar.',
      steps: ['Ne yapmak istediğini seç: say, topla, çıkar ya da çarp.', 'Yukarıdaki soruya bak, cevabı aklından bul.', 'İşaret parmağını doğru balonun üstünde kısa süre tut, halka dolunca patlar. Kamerasız oynarken dokunman yeter.', '60 saniye dolmadan olabildiğince çok soruyu bil.'],
      tips: ['Acele etme: balonlar kaçmaz, tepeye varan alttan yeniden gelir.', 'Yanlış balona dokunursan puanın gitmez, doğru cevabı görürsün.', 'Her beş doğru cevapta sorular biraz zorlaşır.', 'Üst üste beş doğru cevap 2 puan ekler.'],
    },
    trace: {
      name: 'Havada harf çiz', how: 'Çizginin üstünden giderek harfi parmağınla çiz',
      about: 'Ekranda büyük bir harf durur. Parmağını sarı noktaya götürür, okun gösterdiği yönde çizginin üstünden gidersin. Önce kolay yollar, sonra harfler ve rakamlar vardır.',
      steps: ['Ne çizmek istediğini seç: yollar, büyük harfler, küçük harfler ya da rakamlar.', 'İşaret parmağını sarı noktaya götür.', 'Okun yönünde çizginin üstünden git. Kamerasız oynarken parmağını ya da fareyi basılı tut.', 'Beş çizimi bitir ve yıldızlarını topla.'],
      tips: ['Çizgiden çıkarsan bir şey kaybetmezsin, sarı noktaya dönüp sürdür.', 'Çizginin tam ortasından gidersen üç yıldız alırsın.', 'Yeni turda harfler kaldığın yerden sürer.', 'Klavyede ok tuşlarıyla da çizebilirsin.'],
    },
    seek: {
      name: 'Kayıp oyuncaklar', how: 'Kartta gösterilen oyuncağı odada bul',
      about: 'Çocuk odasında oyuncaklar kaybolmuş. Üstteki kartta hangi oyuncak varsa onu odada bulursun. İstersen gölgesinden tanır, dolapları açar ya da karanlıkta el feneriyle ararsın.',
      steps: ['Nasıl arayacağını seç: bul, gölgesinden bul, dolapları aç ya da el feneri.', 'Üstteki karta bak, aranan oyuncağı tanı.', 'İşaret parmağını oyuncağın üstünde kısa süre tut. Kamerasız oynarken dokunman yeter, el fenerinde parmağını basılı tut.', '60 saniye dolmadan olabildiğince çok oyuncak bul.'],
      tips: ['Yanlış oyuncağa dokunursan puanın gitmez.', 'Dolapları açarken nerede ne gördüğünü aklında tut, sonra işine yarar.', 'Oda her toplandığında biraz daha kalabalıklaşır.', 'Kamerayla oynarken duvardaki aynada kendini görürsün.'],
    },
    pairs: {
      name: 'Eşini bul', how: 'Kapalı kartlardan aynı olan ikisini bul',
      about: 'Kartlar kapalı durur. Her seferinde iki kart açarsın, aynı çıkarsa eşi bulmuş olursun. Neyin nerede olduğunu aklında tut; tek başına, robota karşı ya da bir arkadaşınla sırayla oyna.',
      steps: ['Nasıl oynayacağını seç: resimler, sayılar, robota karşı ya da iki kişi.', 'İşaret parmağını bir kartın üstünde kısa süre tut, kart açılır. Kamerasız oynarken dokunman yeter.', 'İkinci kartı aç. Aynıysa eş senin olur, değilse ikisi de kapanır.', 'Bütün eşleri bul.'],
      tips: ['Tek başına oynarken kartlar başta kısa süre açık durur, iyi bak.', 'Sayılar sürümünde rakamı, o kadar elma olan kartla eşleştir.', 'Az yanlışla bitirdiğin masa daha çok puan verir.', 'İki kişi oynarken eş bulan bir kez daha oynar.'],
    },
    row: {
      name: 'Üçlü sıra', how: 'Üç taşını yan yana, alt alta ya da çapraz diz',
      about: 'Dokuz kareli tahtaya sırayla taş konur. Üç taşını aynı sıraya dizen eli kazanır. Robota karşı ya da bir arkadaşınla oyna; kayan taşlarda herkesin en çok üç taşı olur.',
      steps: ['Rakibini seç: kolay robot, zor robot, kayan taşlar ya da iki kişi.', 'Sıra sendeyken işaret parmağını boş bir karenin üstünde kısa süre tut. Kamerasız oynarken dokunman yeter.', 'Üç taşını yan yana, alt alta ya da çapraz diz.', 'Üç el kazanan maçı bitirir, en çok beş el oynanır.'],
      tips: ['Rakibin iki taşı yan yanaysa üçüncü kareyi kapat.', 'Ortadaki kare en çok sıraya girer, boşsa orayı düşün.', 'Kayan taşlarda dördüncü taşı koyunca en eski taşın kalkar; yanıp sönen taşa dikkat et.', 'Zor robot da arada bir yanılır, fırsatı kaçırma.'],
    },
    hockey: {
      name: 'Hava hokeyi', how: 'Elinle diski karşı kaleye yolla',
      about: 'Masanın üstünde kayan diske tokmağınla vur, karşı kaleye sok ve kendi kaleni koru. Robota karşı ya da aynı ekranda bir arkadaşınla oyna. Beş gol atan maçı kazanır.',
      steps: ['Sürümü seç: kolay robot, zor robot, iki disk ya da iki kişi.', 'Elini gezdir, mavi tokmak seni izler. Kamerasız oynarken tokmağı parmağınla, fareyle ya da ok tuşlarıyla götür.', 'Diske vur ve karşı kaleye sok. Tokmağın kendi yarından çıkamaz.', 'İki kişi oynarken her oyuncu kendi yarısındaki tokmağı tutar.'],
      tips: ['Gol yememek için kalenin biraz önünde bekle.', 'Diski kenara çarptırarak robotun arkasına yolla.', 'Hızlı vurursan disk de hızlı gider.', 'Aynı klavyede iki kişi: soldaki W, A, S, D, sağdaki ok tuşları.'],
    },
    color: {
      name: 'Boyama kitabı', how: 'Renk seç, resmin alanlarını parmağınla doldur',
      about: 'On iki resmi istediğin renklerle boya. Boya dokunduğun yerden yayılır, çizgiyi taşırmaz. Süre ve yanlış yoktur; sayıyla boyamada her sayının rengini bulursun.',
      steps: ['Resim türünü seç: hayvanlar, taşıtlar, doğa ya da sayıyla boya.', 'Parmağını bir rengin üstünde kısa süre tut. Kamerasız oynarken dokunman yeter.', 'Sonra boyamak istediğin alanı aynı biçimde göster, boya oraya yayılır.', 'Oka dokun, yeni resme geç. Boyadığın resimler oyun açıkken durur.'],
      tips: ['Rengi beğenmediysen aynı yeri başka renkle boya.', 'Beyaz, silgi gibi çalışır.', 'Dokunmatik ekranda parmağını kaldırmadan gezdirirsen boş alanlar art arda dolar.', 'Sayıyla boyarken parlak duran renkler o resimde kullanılanlardır.'],
    },
    rooms: {
      name: 'Robot odaları', how: 'Her odaya bir robot yerleştir, sonra uçan robotları yakala',
      about: 'Tahta renkli odalara ayrılmıştır ve her odada bir robot oturur. Küçükler yalnızca odaları doldurur; büyükler her satıra ve sütuna tek robot koyar, robotlar birbirine değmez. Tahta bitince robotlar havalanır, ellerini oynatıp onları yakalarsın.',
      steps: ['Yaşına uygun sürümü seç.', 'Parmağını bir karenin üstünde kısa süre tut, robot oraya uçar. Kamerasız oynarken dokunman yeter.', '5 yaş ve üstünde her satırda, her sütunda ve her renkte tek robot olur; robotlar çaprazdan da değmez.', 'Bütün odalar dolunca robotlar uçar. Süre bitmeden hepsine elinle değ.'],
      tips: ['En küçük odadan başla, orada seçenek azdır.', 'Çarpı olan karelere robot konmaz.', 'Zor sürümde çarpı düğmesiyle kendi işaretini koyabilirsin.', 'Takılınca ampule dokun, doğru kare parlar.'],
    },
    count: {
      name: 'Kaç parmak?', how: 'Ekrandaki nesneleri say, o kadar parmağını göster',
      about: 'Robot sana elmalar, ördekler ve arabalar gösterir. Kaç tane olduklarını say ve o kadar parmağını kaldır. Kamera iki elindeki parmakları sayar, robot da gördüğü sayıyı söyler. Yanlış sayı oyunu bitirmez, süre de yoktur. Büyükler toplama ve çıkarma sorularını parmaklarıyla cevaplar.',
      steps: ['Yaşına uygun sürümü seç.', 'Beyaz karttaki nesneleri say.', 'O kadar parmağını kaldır ve elini kısa süre sabit tut. Kamerasız oynarken çizilmiş parmaklara dokun.', 'Sayı doğruysa nesneler sırayla zıplar ve birlikte sayılır. On soru var.'],
      tips: ['Avucunu kameraya çevir, parmaklarını birbirinden ayır.', 'Beşten büyük sayılarda iki elini birlikte göster.', 'Takılırsan bekle: nesneler kendini saymaya başlar.', 'Hangi parmağı kaldırdığın önemli değil, sayısı önemli.'],
    },
    circuit: {
      name: 'Devre kur', how: 'Kabloları döndür, pil ile ampulü bağla, ışığı yak',
      about: 'Panoda bir pil, ampuller ve yanlış duran kablolar var. Kabloları döndürüp pilin bir ucundan ampule, ampulden de pilin öbür ucuna kapalı bir yol kur. Akım gerçek kurallarla hesaplanır: yol kapanınca ampul yanar, pilin iki ucu doğrudan birleşirse kısa devre olur. Zor sürümlerde anahtar ve yan yana kollar vardır.',
      steps: ['Sana uygun sürümü seç.', 'Parmağını bir kablonun üstünde kısa süre tut, kablo döner. Kamerasız oynarken dokunman yeter.', 'Pilin artı ucundan çıkan yol ampulden geçip eksi ucuna dönsün.', 'Bütün ampuller yanınca sıradaki devre gelir. Dört devre var.'],
      tips: ['Kırmızı kablo pilin artı ucuna, mavi kablo eksi ucuna bağlıdır.', 'Kırmızı şimşek kısa devre demektir: akım ampulden geçmeden dönüyor.', 'Anahtar açıksa akım geçmez, üstünde bekleyip kapat.', 'Aynı yolda arka arkaya duran ampuller daha az parlar.'],
    },
    differ: {
      name: 'Farkı bul', how: 'İki resme bak, aralarındaki farkları parmağınla göster',
      about: 'İki resim ilk bakışta aynı görünür, ama birinde bir şey eksik, başka renkte ya da başka boydadır. Bahçede, denizde, uzayda ve şehirde bütün farkları bul. Resimler her oyunda yeniden kurulur, bu yüzden farklar hep değişir. Ayna sürümünde ikinci resim ters durur.',
      steps: ['Sana uygun sürümü seç.', 'İki resmi karşılaştır.', 'Farkı görünce parmağını üstünde kısa süre tut. Kamerasız oynarken dokunman yeter. Hangi resimde gösterdiğin fark etmez.', 'Bütün farkları bulunca sıradaki resim gelir. Dört resim var.'],
      tips: ['Resme soldan sağa, sıra sıra bak.', 'Pencereleri, elmaları ve çiçek yapraklarını say.', 'Takılırsan soru işareti bir farkın yerini gösterir, ama o resmin puanı biraz azalır.', 'Rastgele göstermek de puanı azaltır, önce iyice bak.'],
    },
    beam: {
      name: 'Işık Pası', how: 'İki denizaltıyı yükselt, alçalt ve ışık halkasını birbirine yolla',
      about: 'Deniz kapkaranlık ve iki denizaltının tek bir ışık halkası var. Halkayı birbirine yolla, yıldızdan geçir, karşıda yakala. Her yakalayışta deniz biraz daha aydınlanır ve balıklar ortaya çıkar. Yanındakiyle birlikte, tek başına iki elinle ya da robotla oynayabilirsin. Kaybeden yoktur, ikiniz aynı takımdasınız.',
      steps: ['Sana uygun sürümü seç.', 'Ekranın sol yarısında tuttuğun parmak soldaki denizaltıyı, sağ yarısındaki parmak sağdakini götürür. Robotla oynarken yalnızca soldaki senindir.', 'Halka kendiliğinden yola çıkar. Noktalar gideceği yolu gösterir.', 'Karşıdaki denizaltıyı yolun sonuna getir ve halkayı yakala. On altı pas var.'],
      tips: ['Yollamadan önce denizaltını oynat, noktalar yıldızdan geçsin.', 'İki kişi oynarken biri solda, biri sağda dursun.', 'Denizanasına çarpan halka söner, yolunu ondan uzak tut.', 'Klavyede soldaki için W ve S, sağdaki için yukarı ve aşağı oklar var.'],
    },
    scale: {
      name: 'Terazi', how: 'Ağırlıkları kefeye koy, iki tarafı eşitle',
      about: 'Sol kefede bir oyuncak var. Tepsideki ağırlıklardan doğru olanları seçip sağ kefeye koy, terazi dengeye gelsin. Terazi farkı gösterir: fark büyüdükçe kol daha çok yatar. Gizli ağırlıkta oyuncağın kaç geldiğini tartarak sen bulursun. İki kefeli sürümde oyuncağın yanına da ağırlık koyman gerekir.',
      steps: ['Sana uygun sürümü seç.', 'Ağırlığı parmaklarınla tut, kefenin üstünde elini aç. Kamerasız oynarken sürükle ya da önce ağırlığa, sonra kefeye dokun.', 'Ortadaki işarete bak: büyük, küçük ya da eşit.', 'İki taraf eşit olunca sıradaki oyuncak gelir. Sekiz oyuncak var.'],
      tips: ['Önce toplayıp düşün, sonra koy: az hamleyle çözmek daha çok puan verir.', 'Fazla geldiyse ağırlığı kefeden alıp tepsiye bırak.', 'İki kefede oyuncağın yanına konan ağırlık çıkarma gibi çalışır: 9 = 6 + 3.', 'Takılırsan soru işareti bir ağırlığın yerini gösterir, ama puanı azaltır.'],
    },
    pizza: {
      name: 'Pizza kesirleri', how: 'Siparişteki kesir kadar dilimi tabağa koy',
      about: 'Robot pizza sipariş ediyor, ama siparişi kesirle yazıyor. Pizzadan o kadar dilimi tabağa taşı ve zile bas. Kolay sürümde kesrin resmi de var. Denk kesirlerde yarımı dört ya da sekiz dilimli pizzadan çıkarırsın. Toplamada iki kesri birleştirirsin. Karışık dilimlerde her dilimin boyu başkadır.',
      steps: ['Sana uygun sürümü seç.', 'Dilimi parmaklarınla tut, tabağın üstünde elini aç. Kamerasız oynarken sürükle ya da dilime bir kez dokun.', 'Tabak tamam olunca zile bas. Kamerada parmağını zilin üstünde biraz tut.', 'Sipariş doğruysa sıradaki gelir. Sekiz sipariş var.'],
      tips: ['Alttaki sayı pizzanın kaç eş parçaya bölündüğünü, üstteki kaç parça istendiğini söyler.', 'Önce düşün, sonra zile bas: ilk denemede bilmek üç puan verir.', 'Fazla koyduysan dilimi tabaktan geri al.', 'Takılırsan soru işareti tabağın nereye kadar dolacağını gösterir, ama puanı azaltır.'],
    },
    brick: {
      name: 'Tuğla tüneli', how: 'Topu tünelden geçir, bütün tuğlaları kır',
      about: 'Yüzlerce küçük tuğla gri duvarların arkasında duruyor. Çubuğunla topu dar tünele yolla. Top içeri girince tuğlaların arasında sekip hepsini döker.',
      steps: ['Sürümü seç. Kolayda çubuk geniş, top yavaştır. Ustada tüneller dar, kapı bekçileri büyüktür.', 'Elini sağa sola götür, kırmızı çubuk seni izler. Kamerasız oynarken parmağını, fareyi ya da ok tuşlarını kullan.', 'Top çubuğun üstünde beklerken tünelin altına geç. Halka dolunca top yukarı fırlar.', 'Altı bölüm var. Tuğlaların çoğu kırılınca kalanlar kendiliğinden dökülür ve yeni bölüm başlar.'],
      tips: ['Topa çubuğun kenarıyla vurursan yana, ortasıyla vurursan yukarı gider.', 'Yıldızlı altın tuğla topu üçe çıkarır.', 'Kırmızı kapı bekçisi gidip gelir, top ona çarparsa geri döner.', 'Birkaç top varken biri düşse de oyun sürer. Son top düşünce bir can gider.'],
    },
    sling: {
      name: 'Robot sapanı', how: 'Robotu tut, geri çek, parmaklarını aç',
      about: 'Havada kocaman bir sapan duruyor. Robotu parmaklarınla tut, lastiği geri çek ve bırak: robot uçar, renkli kuleleri devirir ve uyuyan yıldızları uyandırır. Mor robot havada üçe bölünür, turuncu robot birden hızlanır. Her bölümde kuleler başka türlü kurulur.',
      steps: ['Elini sapandaki robota götür, başparmağınla işaret parmağını birleştir ya da yumruk yap.', 'Elini geri çek. Noktalar robotun nereye uçacağını gösterir.', 'Parmaklarını aç, robot fırlasın. Bütün yıldızlar uyanınca sonraki bölüme geçersin.'],
      tips: ['Ne kadar çok çekersen robot o kadar uzağa gider.', 'Elini aşağı indirirsen robot yukarı doğru uçar.', 'Mor ya da turuncu robot uçarken parmaklarını bir daha birleştir, gücü çalışır.', 'Artan her robot 5 puan getirir.', 'Kamerasız oynarken robotu sürükleyip bırak. Klavyede oklarla nişan al, Enter ile at.'],
    },
    xray: {
      name: 'Röntgen merceği', how: 'Parmaklarını birleştir, çek, pencereden kemiklere bak',
      about: 'İki parmağını havada birleştirip çek: önünde sihirli bir pencere açılır. Pencereye giren eller gülen kemiklere, yüzler neşeli bir kafatasına dönüşür. Ağzını açarsan o da açar. Annen, baban, kardeşin de yanına gelsin: aynı anda dört kişi oynayabilir. Kemikler çizimdir, gerçek röntgen değildir.',
      steps: ['Ailece kameranın karşısına geçin, yüzünüz ve elleriniz görünsün.', 'Başparmağınla işaret parmağını birleştir, elini çapraz çek, sonra parmaklarını aç. Pencere havada kalır.', 'Serbest sürümde istediğin kadar eğlen, görevli sürümde yazıda isteneni pencereye sığdır.'],
      tips: ['Pencereyi köşesinden tutup büyütebilir, kenarından tutup taşıyabilirsin.', 'Pencereyi iyice küçültürsen kapanır.', 'Pencereyi biri açsın, öbürleri içine girsin: iki kafa bir pencereye sığar mı?', 'Kamerasız oynarken parmağınla ya da fareyle çizgi ailenin üstünde pencere aç.'],
    },
    hours: {
      name: 'Saati kur', how: 'Akrep ve yelkovanı karttaki saate getir',
      about: 'Karttaki saati oku, büyük saatin kollarını tutup oraya çevir. Kısa kırmızı kol akrep, saati gösterir. Uzun mavi kol yelkovan, dakikayı gösterir. Yelkovan dönünce akrep de gerçek saatteki gibi yavaşça ilerler. En zor sürümde saatin üstüne dakika ekler ya da ondan dakika çıkarırsın.',
      steps: ['Sana uygun sürümü seç.', 'Kolun ucundaki topuzu parmaklarınla tut, çevir, elini açıp bırak. Kamerasız oynarken sürükle ya da önce kola, sonra sayıya dokun.', 'Karttaki saate gelince saat çalar ve sıradaki gelir. Sekiz saat var.'],
      tips: ['Önce yelkovanı, sonra akrebi kur: az hamleyle çözmek daha çok puan verir.', 'Buçukta akrep iki sayının tam ortasında durur.', 'Yelkovan 3 üstündeyken on beş, 6 üstündeyken otuz dakika geçmiştir.', 'Takılırsan soru işareti kolların yerini gösterir, ama puanı azaltır.'],
    },
    train: {
      name: 'Örüntü treni', how: 'Vagonlardaki sırayı bul, eksik parçayı yerine koy',
      about: 'Trenin vagonlarında bir sıra var: kırmızı, sarı, kırmızı, sarı… Bir vagon boş kalmış. Sırayı bul, tepsiden doğru parçayı alıp boş vagona koy. Dizi tamamlanınca vagonlar sırayla zıplar, sıra müzik gibi çalar ve tren yola çıkar.',
      steps: ['Sana uygun sürümü seç.', 'Parçayı elinle al, boş vagonun üstüne götür. Kamerasız oynarken sürükle ya da parçaya dokun.', 'İki vagon boşsa parçaya, sonra gideceği vagona dokun.', 'Sekiz tren var. Her birini yolcu et.'],
      tips: ['Sırayı yüksek sesle söyle: kırmızı, sarı, kırmızı… Sıradakini kulağın bulur.', 'Renk ve şekil sürümünde önce rengi, sonra şekli bul.', 'Sayılarda her vagonda ne kadar arttığına ya da azaldığına bak.', 'Takılırsan soru işareti doğru parçayı gösterir, ama puanı azaltır.'],
    },
    float: {
      name: 'Yüzer mi, batar mı?', how: 'Tahmin et, eşyayı suya bırak, ne olduğunu gör',
      about: 'Ördek yüzer mi? Peki ya karpuz? Önce tahmin et: eşyayı havuzun “Yüzer” ya da “Batar” tarafına bırak. Doğrusunu su gösterir. Suya göre hafif olan yüzer, ağır olan batar. Bu yüzden kocaman bir kütük yüzer, küçücük bir para ise dibe iner.',
      steps: ['Sana uygun sürümü seç.', 'Eşyayı elinle al, havuzun bir tarafının üstünde biraz bekle. Kamerasız oynarken sürükle ya da o tarafa dokun.', 'Mavi tabela “Yüzer”, mor tabela “Batar” demektir.', 'Sekiz tur var. Yanılsan da bir puan alırsın.'],
      tips: ['Büyük olan hep batmaz: karpuz yüzer.', 'Hamur topu batar, aynı hamurdan yapılan tekne yüzer. Çünkü teknenin içi havayla doludur.', 'Soru işareti, eşyayı aynı büyüklükte bir su topuyla tartar. Su ağır gelirse eşya yüzer.', 'Evde bir büyüğünle bir kap suda dene: portakal kabuğuyla yüzer, soyulunca batar.'],
    },
    molecule: {
      name: 'Molekül fabrikası', how: 'Atomları birleştir, siparişteki molekülü kur',
      about: 'Fabrikaya sipariş geldi: su! Kartta molekülün adı ve formülü yazar. Kutulardan doğru atomları al, tezgâhtaki boş yerlerine tak. Her atomun kolu, kurabileceği bağ sayısı kadardır: hidrojen bir, oksijen iki, azot üç, karbon dört. Son atom takılınca molekül canlanır.',
      steps: ['Sana uygun sürümü seç. İlk sürümde boş yerlerde harfler yazar.', 'Atomu elinle al, yerinin üstüne götür. Kamerasız oynarken sürükle ya da önce atoma, sonra yerine dokun.', 'Formüldeki küçük rakam, o atomdan kaç tane olduğunu söyler: H₂O’da iki hidrojen, bir oksijen vardır.', 'Sekiz sipariş var. Hepsini hazırla.'],
      tips: ['Boş yere gelen çizgileri say: iki çizgi varsa oraya iki kollu atom, yani oksijen gelir.', 'Çift çizgi iki bağ, üç çizgi üç bağ demektir.', 'Önce ortadaki atomu, sonra hidrojenleri tak.', 'Takılırsan soru işareti sıradaki atomu gösterir, ama puanı azaltır.'],
    },
    homes: {
      name: 'Hayvanı evine götür', how: 'Hayvanı tut, kendi evine bırak',
      about: 'Hayvanlar evlerini arıyor! Köpek kulübesine, arı kovanına, örümcek ağına, penguen buzuna gitmek istiyor. Hayvanı elinle tut, evine götür. Doğru yere gelince sevinçle zıplar.',
      steps: ['Sana uygun sürümü seç. İki evli sürümde evin içinde hayvanın gölgesi durur.', 'Hayvanı elinle al, evinin üstüne götür. Kamerasız oynarken parmağınla sürükle.', 'Yanlış eve götürürsen hayvan geri döner, yeniden dene.', 'Sekiz tur var. Bütün hayvanları evine kavuştur.'],
      tips: ['Küçük çocuk bir büyüğünün kucağında oynayabilir: hayvanı birlikte taşıyın.', 'Oynarken hayvanların sesini çıkarın: köpek nasıl havlar, arı nasıl vızıldar?', '“Bu kimin evi?” diye sorun, çocuk adını söylesin.', 'Takılırsan soru işareti hayvanın evini gösterir.'],
    },
    recycle: {
      name: 'Geri dönüşüm', how: 'Atığı tut, doğru kutuya at',
      about: 'Banttan atıklar geliyor: gazete, kavanoz, muz kabuğu, konserve kutusu! Her birini elinle tut, doğru kutuya at. Kutular canlıdır: yaklaşınca kapağını açar, doğru atığı yer, yanlışı geri verir.',
      steps: ['Sana uygun sürümü seç: iki, üç ya da dört kutu.', 'Atığı elinle al, kutunun üstüne götür. Kamerasız oynarken parmağınla sürükle.', 'Kutunun üstündeki resimlere ve yazıya bak. Yanlış kutu atığı geri verir, yeniden dene.', 'Üç postada on sekiz atık var. Her postada kutular değişir.'],
      tips: ['İlk seferde doğru atarsan iki, sonradan bulursan bir puan alırsın.', 'Diş fırçası ve sünger ambalaj değildir, geri kalan çöpe gider.', 'Kutuların rengi ülkeden ülkeye, hatta şehirden şehre değişir. Evinizin yakınındaki kutulara birlikte bakın.', 'Takılırsan soru işareti doğru kutuyu gösterir.'],
    },
    words: {
      name: 'Kelime kur', how: 'Harfleri diz, resmin adını yaz',
      about: 'Kartta bir resim var, altında harfler karışık duruyor. Harfi elinle tut, doğru yerine koy. Son harf yerine gelince kelime zıplar, resim sevinir. Okumayı yeni öğrenenler de büyükler de oynar.',
      steps: ['Sana uygun sürümü seç. İlk sürümde boş yerlerde harflerin gölgesi durur.', 'Resme bak ve adını söyle. İlk harfi bul, ilk yere koy.', 'Kamerasız oynarken harfe dokunman yeter, sıradaki yere gider. İstersen sürükle.', 'Sekiz kelime var. Son sürümde iki harf fazladır, onlara kanma.'],
      tips: ['Kelimeyi yavaşça, ses ses söyle: hangi sesi duyuyorsun?', 'Hiç yanlış yapmadan yazarsan üç puan alırsın.', 'Biten kelimeyi birlikte yüksek sesle okuyun.', 'Takılırsan soru işareti sıradaki harfi gösterir.'],
    },
    sea: {
      name: 'Su altı hazinesi', how: 'Balıkları kaçır, saklanan hazineyi bul',
      about: 'Denizin dibi hazine dolu: inci, taç, sandık, altın! Ama balıklar üstlerinde yüzüyor. Elini uzat, balıklar kaçışsın; karttaki hazineyi bul. Kamerada kendini denizin içinde görürsün.',
      steps: ['Sana uygun sürümü seç. Sakin koyda balık az, sürüde çok. Kaptanın listesinde kart dört saniye sonra kapanır.', 'Üstteki karta bak: hangi hazineler aranıyor?', 'Elini balıklara yaklaştır, kaçışsınlar. Aradığın hazinenin üstünde parmağını kısa süre tut. Kamerasız oynarken önce balığa, sonra hazineye dokun.', 'Sekiz dalış var. Karttaki bütün hazineleri bulunca yeni dalış başlar.'],
      tips: ['Balıklar az sonra geri gelir, elini çabuk tut.', 'Hiç yanlış yapmadan bulursan üç puan alırsın.', 'Kaptanın listesinde hazinelerin adını yüksek sesle söyle, aklında daha iyi kalır.', 'Takılırsan soru işareti bir hazinenin yerini gösterir.'],
    },
    shade: {
      name: 'Gölgenin eşi', how: 'Nesneyi kendi gölgesinin üstüne bırak',
      about: 'Işıkların içinde gölgeler var ama sahipleri aşağıda bekliyor. Ördeği, treni ya da gitarı tut ve kendi gölgesinin üstüne bırak. Doğruysa gölge renklenir.',
      steps: ['Sana uygun sürümü seç. Kolay sürümde üç gölge var. Benzer gölgelerde hepsi birbirine yakın, dönmüş gölgelerde ise yan yatmış ya da baş aşağı.', 'Işıkların içindeki gölgelere bak: hangisi kimin?', 'Aşağıdaki nesneyi parmaklarınla tut, gölgesinin üstüne götür. Kamerasız oynarken sürükle ya da önce nesneye, sonra gölgeye dokun.', 'Sekiz tur var. Bütün nesneler gölgesini bulunca yeni tur başlar.'],
      tips: ['Kulaklara, kuyruğa ve kulplara bak, gölgeyi en çok onlar ele verir.', 'İki zor sürümde bir gölgenin sahibi yoktur.', 'Hiç yanlış yapmadan bitirirsen üç puan alırsın.', 'Takılırsan soru işareti bir nesnenin gölgesini gösterir.'],
    },
    maze: {
      name: 'Labirent Mimarı', how: 'Yolları çevir, fenerine rakibinden önce ulaş',
      about: 'Tahtadaki her karoda bir yol parçası var. Sırayla birer karoyu çevirin ve kendi evinizden kendi fenerinize kesintisiz bir yol kurun. Işığın evinden yola çıkar ve bağlanan her karoda ilerler. Robota karşı ya da bir arkadaşınla oynayabilirsin.',
      steps: ['Sürümü seç: kolay robot, zor robot ya da iki kişi.', 'Mavi senin rengin. Işığın hangi karoya kadar geldi, bak.', 'Sıra sendeyken parmağını bir karonun üstünde kısa süre tut, karo çeyrek tur döner. Kamerasız oynarken dokunman yeter.', 'Feneri önce yakan eli kazanır. İki el kazanan maçı alır.'],
      tips: ['Rakibin ışığının ulaştığı karoyu çeviremezsin. Yalnızca kendi evinin ve fenerinin önündeki karo hep senindir.', 'Işığının geçtiği öbür karolar güvendedir, rakibin onları bozamaz.', 'Yalnız kendi yoluna değil, rakibinin yoluna da bak.', 'Üstteki çubuk bitince feneri daha yakın olan kazanır.'],
    },
    compass: {
      name: 'Pusula Kaptanı', how: 'İbre doğru yönü gösterince dümene bas',
      about: 'Geminin üç şamandıradan sırayla geçmesi gerekiyor. Pusulanın ibresi döner. Sıradaki şamandıranın yönünü gösterdiği anda dümene bas, gemi o yöne açılsın. Tek başına, robota karşı ya da bir arkadaşınla oynayabilirsin.',
      steps: ['Sürümü seç: tek başına, robotla yarış ya da iki kişi.', 'Haritada parlayan şamandırayı bul. Gemiden ona hangi yöne gidilir? K kuzey, D doğu, G güney, B batıdır.', 'İbre o yönü gösterince parmağını dümenin üstüne götür. Sonraki basış için parmağını önce dümenden çek. Kamerasız oynarken dümene dokun ya da boşluk tuşuna bas.', 'Tek başına üç haritayı bitir. Yarışta üç şamandırayı önce geçen haritayı, iki harita alan yarışı kazanır.'],
      tips: ['Haritanın kenarındaki harfler pusuladaki harflerle aynıdır.', 'Yanlış yöne açılırsan gemi geri döner ve pusulada doğru yön sarı görünür.', 'Yarışta yön ne kadar tutarsa o kadar yıldız gelir. Eşitlikte yıldızı çok olan kazanır.', 'İbreyi bekle, acele etme: her turda aynı yönden yeniden geçer.'],
    },
    puppet: {
      name: 'Gölge kuklası', how: 'Elinle gölge hayvanlar yap, canlansınlar',
      about: 'Işık yandı, elin duvarda bir gölge oldu. Parmaklarınla tavşan, kuş, kirpi, köpek ya da zürafa yap. Doğru biçimi tutunca gölge canlanır ve elini izler. Onu sevdiği şeye götür.',
      steps: ['Sürümü seç: kolay gölgeler, gölge ustası ya da gölge dizisi.', 'Tavşan için iki parmağını kaldır, kuş için elini aç, kirpi için yumruk yap. Zürafa tek parmaktır. Köpek için elini yana çevir, başparmağın yukarıda kalsın.', 'Elini halka dolana kadar öyle tut. Hayvan canlanınca elini gezdir ve onu yemeğine ya da topuna götür. Kamerasız oynarken doğru el resmine dokun, sonra hayvanı parmağınla götür.', 'Gölge dizisinde hayvanları sırasıyla izle, sonra aynı sırayla kendin yap.'],
      tips: ['Elini kameraya açıkça göster, parmakların üst üste gelmesin.', 'Gölge ustasında el resmi biraz sonra çıkar. Ondan önce yaparsan daha çok puan alırsın.', 'Dizide yanlış yaparsan hayvanlar baştan gösterilir.', 'Ailece oynayın: biri hayvanın adını söylesin, öbürü gölgesini yapsın.'],
    },
    route: {
      name: 'Robotun yolu', how: 'Komutları diz, robot yıldıza ulaşsın',
      about: 'Robot yalnızca senin dizdiğin komutları yapar. Okları doğru sıraya koy, yeşil düğmeye bas ve robotun yıldıza gidişini izle. Sonra yıldız yer değiştirir. Bütün yolu yeniden kurman gerekmez, tek komutu düzeltmen yeter.',
      steps: ['Sürümü seç: dört yön, dönüşler ya da iki kişi.', 'Robotun yıldıza hangi karelerden gideceğini bul. Kayaların içinden geçemez.', 'Parmağını sırayla okların üstünde kısa süre tut, komutlar kutulara dizilir. Sonra yeşil düğmeye git. Kamerasız oynarken dokunman yeter.', 'Yıldız yer değiştirince değişecek kutuyu seç, yeni oku koy ve yeniden çalıştır.'],
      tips: ['Robot çarparsa o komut kırmızı görünür, yerine başka bir ok koy.', 'Dönüşler sürümünde robot baktığı yöne yürür. Yan oklar onu olduğu yerde döndürür.', 'İki kişi oynarken biri yolu dizer, öbürü yıldızın yeni yerini seçer. Sonra yer değiştirirsiniz.', 'İlk denemede doğru olan yol üç puan getirir.'],
    },
    cashier: {
      name: 'Küçük kasiyer', how: 'Paraları say, müşteriye doğru tutarı ver',
      about: 'Dükkâna hayvan müşteriler geliyor ve kasada sen varsın. Fişteki fiyata bak, paraları tablaya koy ve yeşil düğmeyle ver. Büyüklerin sürümünde müşteri fazla para uzatır, sen de para üstünü hesaplarsın. Oyundaki paralar gerçek para değildir, üstlerinde yalnızca sayılar vardır.',
      steps: ['Sürümü seç: tam para, para üstü ya da iki kişi.', 'Fişe bak. Üstte oyuncağın fiyatı, para üstü sürümünde altta müşterinin verdiği para yazar.', 'Parmağını paranın üstünde kısa süre tut, para tablaya geçer. Kamerasız oynarken dokunman yeter. Fazla koyduğun parayı geri almak için ona git.', 'Tutar tamamsa yeşil düğmeye git. Müşteri oyuncağını alıp sevinçle gider.'],
      tips: ['Olmadıysa oka bak: yukarı ok daha çok, aşağı ok daha az para demektir.', 'Para üstünü fiyattan başlayıp yukarı sayarak bulabilirsin: 7’den 10’a 3 eder.', 'Tutarı en az sayıda parayla verirsen bir puan fazla alırsın.', 'İki kişi oynarken biri müşteri olup oyuncak seçer, öbürü kasada durur. Sonra yer değiştirirsiniz.'],
    },
    treasure: {
      name: 'Koordinat hazinesi', how: 'Noktayı ızgarada bul, hazineyi çıkar',
      about: 'Kumun altında hazineler var ve robot sana yerlerini iki sayıyla söylüyor. Kırmızı sayı sağa sola, mavi sayı yukarı aşağı kaç adım gideceğini gösterir. Noktayı ızgarada bul ve kaz. Son hazinelerde noktadan sonra oklarla da yürümen gerekir.',
      steps: ['Sürümü seç: kum adası, eksi sayıların da olduğu dört bölge ya da iki kişi.', 'İpucuna bak. Önce kırmızı sayı kadar yana, sonra mavi sayı kadar yukarı ya da aşağı git.', 'Parmağını noktanın üstünde kısa süre tut, orası kazılır. Kamerasız oynarken dokunman yeter.', 'İpucunda oklar da varsa önce noktayı bul, sonra oklar kadar ilerleyip orayı kaz.'],
      tips: ['Yanlış yeri kazarsan o yerin sayıları görünür. İpucuyla karşılaştır.', 'Sayıların sırası önemlidir: (3, 1) ile (1, 3) aynı yer değildir.', 'İki kişi oynarken hazinenin yeri gizlidir. Kazdığın yerde yazan sayı, hazineye kaç adım kaldığını söyler.', 'İlk denemede bulduğun hazine üç puan getirir.'],
    },
    tug: {
      name: 'Çarpım düellosu', how: 'Çarpımı önce bil, halatı kendine çek',
      about: 'Bu bir halat çekme yarışı, ama gücün kafanda. Çarpma sorusunun cevabını rakibinden önce bulursan halat sana doğru gelir. Dört adım çeken raundu alır, öbürü çamura düşer. Robota karşı ya da bir arkadaşınla yarışabilirsin.',
      steps: ['Sürümü seç: kolay tablolar, zor tablolar ya da iki kişi.', 'Yukarıdaki çarpma sorusuna bak ve sonucu bul.', 'Parmağını doğru kartın üstünde kısa süre tut. Kamerasız oynarken dokunman yeter.', 'Üç raunt oynanır. İki kişi oynarken soldaki kartlar bir oyuncunun, sağdakiler öbürünündür.'],
      tips: ['Yanlış karta dokunursan kısa süre beklersin, acele etme.', 'Bilemediğin çarpım biraz sonra yeniden gelir.', 'Robot da bazen yanılır, üstünde soru işareti çıkar.', 'İki kişi klavyeyle de oynar: soldaki oyuncu 1, 2, 3, sağdaki 4, 5, 6 tuşlarını kullanır.'],
    },
    prism: {
      name: 'Işık ve ayna', how: 'Aynaları çevir, ışık kristale ulaşsın',
      about: 'Karanlık mağarada bir fener yanıyor. Işık düz gider, aynaya çarpınca döner. Aynaları doğru yöne çevirirsen ışık kristale ulaşır ve kristal parlar. Ne kadar az çevirirsen o kadar çok yıldız kalır.',
      steps: ['Sürümü seç: tek ışık, bölünen ışık ya da birlikte oynanan iki ışık.', 'Fenerden çıkan ışığı gözünle izle: hangi aynaya çarpıyor, oradan nereye gidiyor?', 'Parmağını bir aynanın üstünde kısa süre tut, ayna döner. Kamerasız oynarken dokunman yeter.', 'Bütün kristaller yanınca harita biter. Sekiz harita var.'],
      tips: ['Kaya ışığı durdurur, etrafından dolaştırman gerekir.', 'Pembe cam ayna ışığı ikiye böler: bir kısmı düz geçer, bir kısmı döner.', 'İki ışıkta her kristal kendi rengini ister. Biriniz sarıyı, biriniz maviyi izleyin.', 'Takılırsan biraz bekle, çevirmen gereken bir ayna parlar.'],
    },
    gears: {
      name: 'Dişli çarklar', how: 'Dişlileri diz, altın çark ok yönünde dönsün',
      about: 'Turuncu motor dönüyor, altın çark ise bekliyor. Araya dişli takarak dönüşü altın çarka ulaştır. Yan yana iki dişli ters yöne döner, bu yüzden kaç dişli koyduğun önemlidir. Altın çark okun gösterdiği yöne dönünce makine çalışır.',
      steps: ['Sürümü seç: tek çark, iki çark ya da birlikte kurulan makine.', 'Turuncu motora ve altın çarktaki oka bak.', 'Parmağını boş bir deliğin üstünde kısa süre tut, dişli takılır. Takılı dişlide tutarsan çıkar. Kamerasız oynarken dokunman yeter.', 'Altın çark yeşil olunca makine tamamdır. Sekiz makine var.'],
      tips: ['Altın çark kırmızıysa ters yöne dönüyor demektir. Yolu bir dişli uzatmayı dene.', 'Üç dişli birbirine değerse makine sıkışır, birini çıkar.', 'Ne kadar az dişli kullanırsan o kadar çok yıldız kalır.', 'Takılırsan biraz bekle, doğru yer parlar.'],
    },
    atom: {
      name: 'Atom kur', how: 'Proton, nötron ve elektron ekleyip atomu kur',
      about: 'Her şey atomlardan oluşur. Karttaki atomu kurmak için proton, nötron ve elektron ekle. Proton ile nötron çekirdeğe gider, elektronlar çevredeki kabuklara dizilir. Proton sayısı değiştikçe elementin adı da değişir.',
      steps: ['Sürümü seç: sayıların yazdığı kolay sürüm, kartı okuduğun sürüm ya da iyonlar.', 'Karta bak: sağ üstteki sayı proton sayısı, sol üstteki sayı proton ile nötronun toplamıdır.', 'Parmağını bir topun üstünde tut, durdukça parçacık eklenir. Eksi düğmesi bir tanesini geri alır. Kamerasız oynarken dokunman yeter.', 'Üç sayı da doğru olunca atom tamamlanır. Altı atom var.'],
      tips: ['Nötron sayısını bulmak için soldaki sayıdan sağdakini çıkar.', 'Yüksüz atomda elektron sayısı proton sayısına eşittir.', 'İyonda artı işareti eksik elektronu, eksi işareti fazla elektronu gösterir.', 'İlk kabuk iki, ikinci kabuk sekiz elektron alır. Geri almadan kurarsan üç yıldız kalır.'],
    },
    acid: {
      name: 'pH renkleri', how: 'Sıvıları en asitten en baza doğru sırala',
      about: 'Limon ekşidir, çünkü asittir. Sabunlu su ise kaygandır, çünkü bazdır. Tüplere damlatılan ayıraç asitte kırmızı, saf suda yeşil, bazda mor olur. Tüpleri en asitten en baza doğru sırala.',
      steps: ['Sürümü seç: renge bak, maddeyi adından tanı ya da H⁺ derişimini oku.', 'Parmağını bir tüpün üstünde kısa süre tut, tüp seçilir. Sonra ikinci tüpün üstünde tut, yerleri değişir. Kamerasız oynarken dokunman yeter.', 'En asit sıvı başta, en baz sıvı sonda durmalı. Renk cetveli sırayı gösterir.', 'Sıra doğru olunca pH sayıları görünür. Sekiz raf var.'],
      tips: ['Kırmızı ve turuncu asit, yeşil nötr, mavi ve mor bazdır.', 'Adlardan bulamazsan mor damlaya dokun: renkler görünür ama bir yıldız gider.', 'Derişimde 10⁻² sayısı 10⁻⁵ sayısından büyüktür, yani daha asittir.', 'Bu oyun sanaldır. Gerçek temizlik maddelerini tatma, koklama ve karıştırma.'],
    },
    split: {
      name: 'Karışımı ayır', how: 'Doğru aracı seç, karışımı maddelerine ayır',
      about: 'Kum ile demir tozu karışmış, tuz da suda kaybolmuş. Mıknatıs, elek, süzgeç kâğıdı ve ısıtıcı ile her şeyi yeniden ayır. Her maddenin bir özelliği vardır: demir mıknatısa gelir, çakıl elekten geçmez, tuz suda çözünür. Doğru özelliği bulunca karışım çözülür.',
      steps: ['Sürümü seç: tek adımlık karışımlar, birkaç adımlık karışımlar ya da uzman.', 'Listeye bak: kapta hangi maddeler var?', 'Parmağını bir aracın üstünde kısa süre tut, araç çalışır. Kamerasız oynarken dokunman yeter.', 'Her madde kendi kavanozuna girince karışım çözülür. Sekiz karışım var.'],
      tips: ['Süzgeç kâğıdı kumu tutar ama suda çözünmüş tuzu tutmaz. Tuz için suyu buharlaştır.', 'Yağ suyun üstünde kalır, ayırma hunisi ikisini ayırır.', 'Kuru kum ile tuzu ayırmak için önce su ekle.', 'Bu oyun sanaldır. Isıtma deneylerini yalnızca bir yetişkinle yap.'],
    },
    echo: {
      name: 'Ritmi tekrarla', how: 'Robotun çaldığı ritmi davullarda aynen çal',
      about: 'Robot davullarda kısa bir ritim çalar, sonra sıra sana gelir. Aynı davullara aynı sırayla ve aynı aralıklarla vur. Renkli şeritteki notalar ritmi gösterir: yakın duran notalar hızlı, uzak duranlar yavaş gelir. Her turda ritim biraz uzar.',
      steps: ['Sürümü seç: iki davul, üç davul ya da notaları görmeden kulaktan çalma.', 'Robotu dinle ve hangi davulların yandığını izle.', 'Sıra sana gelince davullara yukarıdan aşağı vur. Kamerasız oynarken dokunman yeter.', 'Bitince şeritte yeşil çizgi ritimde, turuncu çizgi kaçık vuruşu gösterir. Sekiz ritim var.'],
      tips: ['Robot çalarken ayağınla tempo tut.', 'Biraz hızlı ya da yavaş çalabilirsin, önemli olan vuruşların arası.', 'Ritmi unutursan vurmadan bekle, robot yeniden çalar.', 'Üst üste gelen vuruşları iki elinle sırayla çal.'],
    },
    chain: {
      name: 'Besin zinciri', how: 'Canlıları kim kimi yer sırasına diz',
      about: 'Güneş otu büyütür, çekirge otu yer, kurbağa çekirgeyi, yılan da kurbağayı yer. Çayırdaki ve denizdeki canlıları doğru sıraya diz, zinciri tamamla. Oklar yenenden yiyene gider, yani enerjinin yolunu gösterir. Bazı kartlar zincire uymaz, dikkat et.',
      steps: ['Sürümü seç: kısa zincirler, beş halkalı zincirler ya da uzun zincirler.', 'Zincir bitkiyle başlar: çayırda ot, denizde yosun.', 'Son canlıyı kimin yediğini bul ve parmağını kartının üstünde kısa süre tut. Kamerasız oynarken dokunman yeter.', 'Bütün halkalar dolunca zincir tamamlanır. Sekiz zincir var.'],
      tips: ['Doğru cevabı seçmeden önce bütün kartlara bak, bazıları zinciri yarım bırakır.', 'Kutup denizinde küçük karidesler çok önemlidir, onları balıklar, penguenler ve foklar yer.', 'Zincirin en üstündeki canlıyı doğada çok az hayvan avlar.', 'Gerçek doğada zincirler birleşip besin ağı olur, bir hayvan birçok şey yiyebilir.'],
    },
    solar: {
      name: 'Güneş sistemi', how: 'Gezegenleri yörüngelerine taşı',
      about: 'Sekiz gezegen yörüngelerinden çıkmış! Her birini parmağınla tut, Güneş’e uzaklık sırasına göre yerine taşı. Yanlış yere koyarsan gezegen, Güneş’e daha yakın mı yoksa daha uzak mı durduğunu söyler. Büyük sürümlerde arada gezegen soruları da gelir.',
      steps: ['Sürümü seç: soluk izlerle, sıra ve sorularla ya da adsız gezegenlerle.', 'Gezegenin üstünde parmağını kısa süre tut, gezegen parmağına gelir. Kamerasız oynarken sürükle.', 'Onu doğru yörüngeye götür ve orada biraz bekle. Kamerasız oynarken bırakman yeter.', 'Soru gelirse doğru gezegenin üstünde dur ya da ona dokun. Sekiz tur var.'],
      tips: ['Sıra şöyle: Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün.', 'İlk dört gezegen kayalıktır, öteki dördü çok daha büyüktür.', 'Güneş’e yakın gezegenler çevresini daha çabuk dolaşır. Tur bitince izle.', 'Resimdeki boylar ve uzaklıklar gerçek oranlarda değildir, yoksa ekrana sığmazdı.'],
    },
    atlas: {
      name: 'Haritada bul', how: 'Adı yazan ülkeyi ya da şehri haritada göster',
      about: 'Japonya nerede? Peki Kenya? Ekranda bir ülkenin ya da şehrin adı yazar, sen onu haritada bulup parmağınla gösterirsin. Harita Avrupa’dan Asya’ya, Afrika’dan Amerika’ya kayar. Yanlış yeri seçersen oranın adı haritaya yazılır, böylece bir yer daha öğrenirsin.',
      steps: ['Sürümü seç: dört ülke, altı ülke ya da şehirler.', 'Yukarıda yazan adı oku ve renkli ülkelere ya da kırmızı noktalara bak.', 'Parmağını doğru yerin üstünde kısa süre tut. Kamerasız oynarken dokunman yeter.', 'İlk denemede iki puan, sonrasında bir puan alırsın. On iki soru var.'],
      tips: ['Önce ülkenin hangi kıtada olduğunu düşün, sonra kıyısı var mı diye bak.', 'Yazılan yanlış adları aklında tut, sonraki sorularda işine yarar.', 'Büyük ülke her zaman büyük görünmez: yuvarlak Dünya düz haritaya çizilince biçimler biraz değişir.', 'Haritada yalnızca o soruda geçen ülkelerin sınırı çizilir.'],
    },
    grow: {
      name: 'Tohumdan çiçeğe', how: 'Büyüme resimlerini sıraya diz',
      about: 'Küçücük bir tohum nasıl koca bir ayçiçeği olur? Tırtıl nasıl kelebeğe dönüşür? Büyüme resimlerini parmağınla taşıyıp doğru sıraya koyarsın. Sıra tamamlanınca bitki ya da hayvan gözünün önünde büyür. Ayçiçeği, elma ağacı, balkabağı, domates, kelebek, kurbağa ve tavuk seni bekliyor.',
      steps: ['Sürümü seç: üç, dört ya da beş resim.', 'Parmağını bir resmin üstünde tut, resim eline gelsin. Kamerasız oynarken sürükle ya da önce resme, sonra yerine dokun.', 'Resmi sırasındaki numaraya götür ve orada kısa süre bekle.', 'Bütün resimler yerine oturunca büyümeyi izle. Hatasız sıra üç yıldız kazandırır.'],
      tips: ['Önce en baştaki resmi ara: tohum ya da yumurta.', 'Sonra en sondakini bul, aradakiler kolaylaşır.', 'Çiçek meyveden önce gelir: elma, çiçeğin yerinde büyür.', 'Küçüklerle oynarken “Sonra ne olur?” diye sorup birlikte düşünün.'],
    },
    weather: {
      name: 'Hava nasıl?', how: 'Yağmura, kara ya da güneşe göre giyin',
      about: 'Dışarıda yağmur mu yağıyor, kar mı, yoksa güneş mi var? Havaya bak ve uygun giysiye uzan. Seçtiğin yağmurluk, bere ya da güneş gözlüğü kameradaki kendi üstüne gelir ve sen kıpırdadıkça seninle birlikte hareket eder. Kamerasız oynarken Huppio’nun robotunu giydirirsin.',
      steps: ['Sürümü seç: iki, dört ya da altı giysi.', 'Yüzün ve omuzların görünecek şekilde kameranın karşısına geç. Kamerasız oynarken dokunman yeter.', 'Havaya bak ve parmağını uygun giysinin üstünde kısa süre tut.', 'Bütün giysiler tamam olunca aynada kendine bak. Hatasız giyinen üç yıldız alır.'],
      tips: ['Kameradan bir kol boyu uzakta durursan mont da görünür.', 'Eldivenler ellerini kaldırınca eline geçer.', 'Küçüklerle oynarken “Bunu ne zaman giyeriz?” diye sorun.', 'Sabah evden çıkmadan önce pencereden havaya birlikte bakın.'],
    },
    onset: {
      name: 'İlk ses', how: 'Aynı sesle başlayan resmi bul',
      about: 'Arı “a” sesiyle başlar. Peki başka hangisi? Karttaki resmin adını söyle, ilk sesini dinle ve aynı sesle başlayan resme uzan. Cihazında bu dilde bir ses varsa kelimeler sesli okunur, yoksa adları birlikte söylersiniz. Okumaya hazırlanan çocuklar kelimelerin seslerini burada duyarak ayırır.',
      steps: ['Sürümü seç: iki resim, dört resim ya da hepsini bul.', 'Karttaki resmin adını yüksek sesle söyle.', 'Parmağını aynı sesle başlayan resmin üstünde kısa süre tut. Kamerasız oynarken resme dokun.', 'Yanılırsan resmin adı yazılır, yeniden denersin. Hatasız biten tur üç yıldız verir.'],
      tips: ['Harfin adını değil sesini söyleyin: “be” değil, “b”.', 'İlk sesi uzatın: “sss-saat” gibi.', 'Karta dokununca kelime bir daha okunur.', 'Oyundan sonra evde aynı sesle başlayan eşyaları arayın.'],
    },
    lingo: {
      name: 'Sözcük eşleri', how: 'Yeni bir dilin sözcüklerini resimleriyle eşle',
      about: '“Apple” hangisi? Öğrenmek istediğin dili seç, ekrana gelen sözcüğü oku ve resmine uzan. Dokuz dil var. Cihazında o dilin sesi varsa sözcük sesli de okunur. Yanıldığın sözcükler sonda yeniden sorulur, böylece aklında kalır. İki kişi de yarışabilir: doğru resmi ilk bulan puanı alır.',
      steps: ['Öğrenmek istediğin dili ve sürümü seç.', 'Sözcüğü oku. Sesi varsa karta dokunup yeniden dinle.', 'Parmağını doğru resmin ya da sözcüğün üstünde kısa süre tut. Kamerasız oynarken dokun.', 'Altı yeni sözcükten sonra dördü yeniden sorulur. Hatasız cevap üç yıldız verir.'],
      tips: ['Sözcüğü bulunca yüksek sesle bir kez de sen söyle.', 'Önce “Resmini bul” ile başla, sonra “Adını bul” sürümüne geç.', 'İki kişi oynarken herkes ekranın kendi yarısını kullanır.', 'Öğrendiğin sözcükleri evdeki eşyalarda ara.'],
    },
    simon: {
      name: 'Renk hafızası', how: 'Yanan renkleri aynı sırayla tekrarla',
      about: 'Dört renk sırayla yanar, aynı sırayı ellerinle tekrarlarsın. Her turda diziye bir renk daha eklenir.',
      steps: ['Yanan renkleri izle ve sırasını aklında tut.', '"Sıra sende" yazınca renklere aynı sırayla dokun.', 'Doğru bitirdiğin her tur, dizinin uzunluğu kadar puan verir.'],
      tips: ['Renklerin ayrı sesleri var, sırayı ezgi gibi ezberle.', 'Renkleri içinden sesli say.', '7 saniye beklersen tur yanlış sayılır.'],
    },
    rps: {
      name: 'Taş kağıt makas', how: 'Üçe kadar say, elini göster, bilgisayarı yen',
      about: 'Bildiğin taş kağıt makas, rakibin bilgisayar. Üçe kadar sayılır ve kamera elinin şeklini tanır.',
      steps: ['Elini kameraya tut.', 'Sayım bitince taş, kağıt ya da makas yap.', 'Kazandığın her tur 1 puan. Üç kez kaybedersen oyun biter.'],
      tips: ['Alttaki küçük resim, kameranın elini şu an ne gördüğünü gösterir.', 'Makasta yalnızca iki parmağını aç, ötekileri iyice kapat.', 'Berabere biten tur can götürmez.'],
    },
    free: {
      name: 'Tel ve boya', how: 'Havada tel çiz, nesneleri boya',
      about: 'İki elinle havada parlayan teller çeker ve parmağınla çalarsın. İstersen odandaki bir nesneyi gösterip rengini ve boyutunu değiştirirsin.',
      steps: ['İki elinle çimdik yap, ellerini ayır ve bırak: havada bir tel kalır.', 'Parmağınla tele vur, ses çıkarsın.', 'Bir nesneyi işaret parmağınla göster ve bekle. Sağdaki skala rengini, soldaki boyutunu değiştirir.'],
      tips: ['Kısa tel ince, uzun tel kalın ses verir.', 'Tek renkli ve arka plandan ayrılan nesneler daha iyi seçilir: bardak, yastık, top.', 'Nesne tanıma dosyası ilk açılışta iner, birkaç saniye sürebilir.'],
    },
  },
  // Bilgi sayfaları HTML'dir. /…/ bağlantıları sayfanın diline çevrilir; {owner} {email} {updated} {site} {ads} yerleri doldurulur.
  pages: {
    how: {
      title: 'Nasıl çalışır', description: 'Kameralı oyunlar nasıl çalışır, hangi cihazlarda oynanır, kamera açılmazsa ne yapılır.',
      html: `<p>Bir oyun seçip kameranı açarsın. Tarayıcı, görüntüde elini ve parmaklarının 21 noktasını, vücut oyunlarında ise vücudunun 33 noktasını bulur, oyun da bu noktaları izler. Bu iş bütünüyle senin cihazında yapılır, kamera görüntüsü internete gönderilmez.</p>
<h2>Başlamadan önce</h2>
<ul><li>Işık yüzüne ve ellerine gelsin, arkanda parlak pencere olmasın.</li><li>Telefonu bir yere daya, elinde tutma.</li><li>El oyunlarında kameradan bir kol boyu ile bir metre arasında dur.</li><li>Vücut oyunlarında ve televizyonda iki üç metre geri çekil. Başın ve ayakların görünmeli.</li><li>Çevrende kolunu çarpacağın bir şey olmasın.</li></ul>
<h2>Hangi cihazlarda çalışır</h2>
<p>Ön kamerası olan telefon, tablet ve bilgisayarların güncel Safari, Chrome ve Edge tarayıcılarında. İlk oyunda yaklaşık 19 MB hareket takibi dosyası iner, sonraki oyunlar hemen açılır.</p>
<h2>Kamera açılmıyorsa</h2>
<ul><li><strong>İzin vermediysen:</strong> adres çubuğundaki kilit ya da ayar simgesine dokun, kameraya izin ver ve sayfayı yenile.</li><li><strong>Bağlantıyı başka bir uygulamanın içinde açtıysan:</strong> sosyal medya uygulamalarının iç tarayıcısı çoğu zaman kamera açmaz. Bağlantıyı kopyalayıp Safari ya da Chrome'da aç.</li><li><strong>Kamerayı başka bir program kullanıyorsa:</strong> görüntülü görüşme uygulamasını kapat.</li></ul>
<h2>Video çekmek</h2>
<p>Oyundayken kırmızı düğmeye bas. İlk kayıtta mikrofon izni istenir. İzin vermezsen video yalnızca oyunun sesiyle çekilir. Video sen paylaşana kadar cihazında kalır. Müzik oyunlarında mikrofon açılmaz. iPhone ve iPad’de mikrofon hiç açılmaz, video oyunun sesiyle çekilir; açılsaydı telefon oyunun sesini kısardı.</p>
<h2>Videoyu sosyal medyada paylaşmak</h2>
<ul><li><strong>Telefonda:</strong> Paylaş'a bas ve açılan listeden Instagram, TikTok ya da WhatsApp gibi yüklü bir uygulamayı seç.</li><li><strong>Bilgisayarda:</strong> sitenin adına bas. Video iner, site yeni sekmede açılır. Yüklemek için indirilen videoyu seç.</li></ul>
<h2>Çocuklar için</h2>
<p>Küçük çocuklar bir yetişkinin yanında oynamalı. Çekilen videoda çocuğun yüzü görünebilir, paylaşmadan önce buna dikkat et.</p>`,
    },
    about: {
      title: 'Hakkında', description: 'Siteyi kim yapıyor, bize nasıl ulaşırsın.',
      html: `<p>{site}, kumandasız ve klavyesiz oynanan tarayıcı oyunları yapar. Oyunu ellerin ve vücudun oynar, kamera seni izler.</p>
<p>Telefonda parmaklarınla, televizyonun karşısında bütün vücudunla oynarsın. Hedefimiz salonları oyun alanına çevirmek.</p>
<h2>İletişim</h2>
<p>Öneri, hata bildirimi ve iş birliği için: {email}</p>
<p>Siteyi işletenin açık bilgileri <a href="/impressum/">Impressum</a> sayfasında.</p>`,
    },
    imprint: {
      title: 'Impressum', description: 'Künye: siteyi işletenin adı, adresi ve iletişim bilgileri.', intro: 'Siteyi işletenin kimlik ve iletişim bilgileri.',
      rows: { owner: 'İşleten', address: 'Adres', email: 'E-posta', representative: 'Temsilci', phone: 'Telefon', register: 'Sicil kaydı', vat: 'KDV ya da işletme numarası' },
    },
    privacy: {
      title: 'Gizlilik', description: 'Kamera görüntüsüne ne olur, hangi veriler işlenir, haklarını nasıl kullanırsın.',
      html: `<p>Son güncelleme: {updated}</p>
<p><strong>Kısaca:</strong> kamera görüntün, el, vücut ve yüz noktaların, sesin ve çektiğin videolar cihazından çıkmaz. Üyelik yok, senden ad ya da e-posta istemeyiz.</p>
<h2>Siteyi kim işletiyor</h2>
<p>Veri sorumlusu: {owner}. İletişim: {email}. Açık adres <a href="/impressum/">Impressum</a> sayfasında.</p>
<h2>Kamera ve hareket takibi</h2>
<p>Kamera yalnızca sen oyunu başlatınca ve izin verince açılır, oyundan çıkınca kapanır. Görüntüden elinin 21 noktası, vücut oyunlarında vücudunun 33 noktası bulunur ve oyunda kullanılır. Röntgen merceği oyununda kameradaki yüzlerin de göz, ağız ve çene gibi 478 noktası bulunur; bunlarla yalnızca çizgi kafatası yerleştirilir. Bu işlem tarayıcının içinde yapılır. Görüntü ve noktalar kaydedilmez, bize ya da başkasına gönderilmez, kimlik tespiti ve yüz tanıma için kullanılmaz.</p>
<h2>Mikrofon ve videolar</h2>
<p>Mikrofon yalnızca video kaydı başlatınca istenir. Çekilen video cihazında oluşur. Onu kaydetmek ya da paylaşmak senin seçimindir. Paylaşırsan video bizden geçmez, seçtiğin uygulamaya ya da siteye sen verirsin. O andan sonra onların gizlilik kuralları geçerlidir.</p>
<h2>Sitenin dili</h2>
<p>Site, bulunduğun ülkenin diliyle açılır. Bunun için sunucu, IP adresinden bulunan ülke kodunu, birden çok resmi dili olan ülkelerde tarayıcının dil ayarını da kullanır. Bu bilgiyi kaydetmeyiz. Dili menüden kendin seçersen seçimin "dil" adlı çerezde bir yıl saklanır. Hukuki dayanağı siteyi anlayacağın dilde sunmaktaki meşru menfaattir (GDPR madde 6/1-f), çerez istediğin işlev için gereklidir (§ 25 Abs. 2 Nr. 2 TDDDG).</p>
<h2>Cihazında saklananlar</h2>
<p>Oyun rekorların, ses seçimin ve çerez seçimin tarayıcının yerel deposunda durur. Rekor ancak bir oyunu bitirince, ses ve çerez seçimin ancak seçim yapınca yazılır. Hiçbiri seni tanıtacak bir numara içermez; istediğin işlev için gereklidir (§ 25 Abs. 2 Nr. 2 TDDDG). Tarayıcı verilerini silince onlar da silinir.</p>
<h2>Sunucu kayıtları</h2>
<p>Site, Cloudflare, Inc. (ABD) sunucularından yayınlanır. Cloudflare, güvenlik ve hata takibi için IP adresi ve tarayıcı türü gibi teknik kayıtları kısa süre tutabilir. Hukuki dayanağı sitenin güvenle çalışmasındaki meşru menfaattir (GDPR madde 6/1-f). Ayrıntılar: <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare gizlilik metni</a>.</p>
<h2>Oyun sayacı</h2>
<p>Hangi oyunların sevildiğini görmek için oynanan oyunları sayarız. Bir oyunu en az 5 saniye oynarsan site, sunucumuza oyunun adını, kaç tur ve kaç saniye oynandığını, kamerayla mı dokunarak mı ve televizyon sayfasında mı oynandığını gönderir. Sunucu, tarayıcının her istekte kendiliğinden gönderdiği tarayıcı türüne bakıp cihazı telefon, tablet, bilgisayar ya da televizyon olarak ayırır. Yalnızca günlük toplamlar saklanır, bunlar Cloudflare'de durur. IP adresini, tarayıcı türünü ya da seni tanıtacak bir numarayı kaydetmeyiz, bunun için çerez kullanmayız. Hukuki dayanağı siteyi geliştirmekteki meşru menfaattir (GDPR madde 6/1-f). Tarayıcın "Global Privacy Control" ya da "Do Not Track" sinyali gönderiyorsa oyunun sayılmaz.</p>
<p>Bir videodan, reklamdan ya da tanıtım yazısından geldiysen adresin sonunda o bağlantının adı olabilir, örneğin <code>?k=tiktok</code>. O zaman hangi bağlantıdan kaç kez gelindiğini, kaçında oyuna başlandığını ve ne kadar oynandığını da günlük toplam olarak sayarız. Bu ad sitede gezerken yalnızca adreste taşınır, cihazına bir şey kaydedilmez. Aynı kurallar burada da geçerlidir.</p>
<p>Sitede açılan sayfaları da sayarız: sayfa açılınca site, sunucumuza yalnızca bir sayfanın açıldığını bildirir, hangi sayfa olduğunu göndermez. Bundan da yalnızca günlük toplam saklanır. Günlük toplamları ve en çok oynanan oyunları herkese açık gösterebiliriz, bunlar kimseyi tanıtmaz. Aynı kurallar burada da geçerlidir.</p>
<h2>Reklamlar</h2>
{ads}
<h2>Çocuklar</h2>
<p>Almanya'da 16 yaşından küçükler reklam çerezlerine kendi başına izin veremez, bu seçimi ailesi yapmalıdır. Çocuklardan bilerek kişisel bilgi toplamayız. Çocuğunun bize bilgi gönderdiğini düşünüyorsan yaz, sileriz.</p>
<h2>Hakların</h2>
<p>GDPR (Almanya'da DSGVO) uyarınca verine erişme, düzeltme, silme, işlemeyi kısıtlama, taşıma ve işlemeye itiraz etme hakkın var. Başvurularını yukarıdaki iletişim adresine gönderebilirsin. Yaşadığın yerin veri koruma kurumuna şikâyette de bulunabilirsin. Türkiye'de yaşıyorsan KVKK'nın 11. maddesindeki haklar da geçerlidir.</p>`,
      adsOn: `<p>Çerez iznini verirsen Google AdSense reklam gösterir. Google bunun için çerez, IP adresi ve cihaz bilgisi kullanabilir. Reklamlar ilgi alanlarına göre kişiselleştirilmez ve çocuklara uygun reklam olarak işaretlenir. Hukuki dayanağı iznindir (GDPR madde 6/1-a ve § 25 Abs. 1 TDDDG), istediğin an geri alabilirsin. Google verileri ABD'de de işleyebilir. İzin vermezsen reklam kodu yüklenmez. Ayrıntılar: <a href="/cerezler/">Çerezler</a> ve <a href="https://policies.google.com/technologies/partner-sites?hl={lang}">Google'ın verileri kullanma biçimi</a>. Kamera görüntüsü reklam için kullanılmaz.</p><p>Google ve diğer reklam satıcıları, bu siteye ya da başka sitelere önceki ziyaretlerine göre reklam göstermek için çerez kullanabilir. Biz Google'dan yalnızca kişiselleştirilmemiş reklam isteriz. Kişiselleştirmeyi kendi hesabın ve tarayıcın için <a href="https://adssettings.google.com/">Google Reklam Ayarları</a> ve <a href="https://www.aboutads.info/choices/">aboutads.info</a> üzerinden de kapatabilirsin.</p>`,
      adsOff: '<p>Sitede şu an reklam yok.</p>',
    },
    cookies: {
      title: 'Çerezler', description: 'Sitede kullanılan çerezler ve yerel depolama.',
      html: `<p>Son güncelleme: {updated}</p>
<h2>Her zaman kullanılanlar</h2>
<p>Bunlar çerez değil, tarayıcının yerel deposundaki kayıtlardır ve bize gönderilmez.</p>
<ul><li><strong>rekor-…</strong> Her oyundaki en yüksek puanın.</li><li><strong>ses</strong> Oyun sesini kapattıysan ya da açtıysan seçimin.</li><li><strong>reklam-izni</strong> Reklam çerezleri için yaptığın seçim.</li></ul>
<h2>Dili kendin seçersen</h2>
<ul><li><strong>dil</strong> Menüden seçtiğin dil. Bu bir çerezdir, bir yıl kalır ve siteyi yeniden açtığında aynı dilin gelmesi için sunucumuza gönderilir.</li></ul>
<h2>İzin verirsen kullanılanlar</h2>
{ads}`,
      adsOn: `<p>Google AdSense, reklam göstermek, aynı reklamı çok sık göstermemek ve sahte tıklamaları önlemek için çerez kullanır. Güncel liste: <a href="https://policies.google.com/technologies/cookies?hl={lang}">Google çerezleri</a>. Seçimini sayfanın altındaki "Çerez tercihleri" düğmesinden istediğin an değiştirebilirsin.</p>`,
      adsOff: '<p>Şu an izin gerektiren çerez kullanmıyoruz.</p>',
    },
    terms: {
      title: 'Kullanım koşulları', description: 'Oyunları kullanırken geçerli kurallar.',
      html: `<p>Son güncelleme: {updated}</p>
<h2>Oyunlar</h2><p>{site} oyunlarını ücretsiz oynayabilirsin. Oyunların, resimlerin ve sitenin hakları sahiplerine aittir. İzin almadan kopyalayıp başka yerde yayınlayamazsın.</p>
<h2>Güvenli oyna</h2><p>Hareketli oyunlardan önce çevreni boşalt. Ağrı, baş dönmesi ya da yorgunluk hissedersen dur. Bazı oyunlarda renkler hızlı değişir, ışığa duyarlılığın varsa dikkatli ol.</p>
<h2>Çektiğin videolar</h2><p>Videolar sana aittir. Görüntüde başkası varsa paylaşmadan önce ondan, çocuksa ailesinden izin al.</p>
<h2>Çocuklar</h2><p>18 yaşından küçükler siteyi ailesinin bilgisiyle kullanmalıdır.</p>
<h2>Sorumluluk</h2><p>Siteyi kesintisiz ve hatasız tutmaya çalışırız ama garanti veremeyiz. Yasaların izin verdiği ölçüde, kullanımdan doğan dolaylı zararlardan sorumlu değiliz.</p>`,
    },
  },
};
