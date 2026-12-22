// Oyun bölümü sayfaları (/tr/oyunlar/muzik/): hangi oyunlar girer ve bütün dillerdeki yazıları.
// Her sayfa gerçekten işe yarayan ayrı bir seçki olmalı. Yalnızca arama sözcüğü için birbirine benzeyen sayfa açma, Google bunu spam sayar.
// name: bağlantılarda, head: sayfa başlığında ve aramada, qa: soru ve cevaplar. Yeni yazı bütün dillere eklenir (npm test eksikleri söyler).

// pick: elle seçilmiş sıra. match: o bölümdeki bütün oyunlar, yeni oyun kendiliğinden girer.
const GROUPS = {
  el: { slug: 'el-hareketiyle', color: '#1e7bff', match: g => g.category === 'hizli' || g.category === 'zihin' },
  beden: { slug: 'butun-vucutla', color: '#17a05c', match: g => g.category === 'beden' },
  muzik: { slug: 'muzik', color: '#6a22c0', match: g => g.category === 'muzik' },
  kucukler: { slug: 'kucukler', color: '#c2410c', pick: ['foam', 'pop', 'catch', 'drums', 'piano', 'wave'] },
  sinif: { slug: 'sinifta-hareket-molasi', color: '#0b7a72', pick: ['pose', 'dodge', 'keeper', 'kick', 'pop', 'simon'] },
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
  },
};

export const GROUP_IDS = Object.keys(GROUPS);
const link = (id, lang) => ({ id, slug: GROUPS[id].slug, color: GROUPS[id].color, url: `/${lang}/oyunlar/${GROUPS[id].slug}/`, ...TEXTS[lang][id] });
export const groups = lang => GROUP_IDS.map(id => link(id, lang));
export const groupGames = (id, games) => { const { pick, match } = GROUPS[id]; return pick ? pick.map(p => games.find(g => g.id === p)) : games.filter(match); };
// Oyun sayfasının üstündeki yol için: oyunun asıl bölümü.
export const homeGroup = (game, lang) => link(['beden', 'muzik'].includes(game.category) ? game.category : 'el', lang);
// Arama motorlarına sayfanın yerini anlatır: Huppio › Müzik › Bateri
export const crumbs = (site, list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + url })) });
