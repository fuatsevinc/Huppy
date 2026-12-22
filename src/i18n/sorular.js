// Soru cevap sayfası (/tr/sorular/) ve ana sayfanın aramada görünen başlığı, sekiz dilde.
// Her cevap tek başına okununca da doğru ve tam olmalı: arama motorları ve yapay zekâ yardımcıları cevabı sayfadan ayrı gösterebilir.
// Site değişince (reklam, üyelik, yeni cihaz) buradaki cevaplar da güncellenir.
export const QUESTIONS = {
  tr: {
    home: 'Ücretsiz oyunlar: kamerayla ya da dokunarak oyna', homeText: 'Tarayıcıda açılan ücretsiz oyunlar. Kameranla elini ve vücudunu oynat ya da kamerasız, dokunarak oyna. İndirme yok, üyelik yok.',
    title: 'Sık sorulan sorular', description: 'Huppio nedir, ücretsiz mi, kamera şart mı, çocuklar için güvenli mi? Kısa ve açık cevaplar.',
    qa: [
      ['Huppio nedir?', 'Huppio, tarayıcıda açılan ücretsiz bir oyun sitesidir. Oyunlar cihazın kamerasıyla elini ya da bütün vücudunu izler, böylece kumanda olmadan hareket ederek oynarsın.'],
      ['Oynamak için kamera şart mı?', 'Hayır. Bütün oyunlar kamerasız da oynanır: “Kamerasız oyna” düğmesine bas, dokunarak, fareyle ya da klavyeyle oyna.'],
      ['Ücretli mi, üye olmak gerekir mi?', 'Huppio ücretsizdir ve üyelik istemez. Oyunu seçip hemen başlarsın.'],
      ['Uygulama indirmem gerekir mi?', 'Hayır, oyunlar güncel Safari, Chrome ve Edge içinde açılır. Kamerayla oynanan ilk oyunda yaklaşık 19 MB hareket takibi dosyası bir kez iner.'],
      ['Kameramın görüntüsü bir yere gönderiliyor mu?', 'Hayır. Görüntü cihazında işlenir, internete gönderilmez ve kaydedilmez. Video yalnızca kayıt düğmesine basarsan çekilir ve sen paylaşmadıkça cihazında kalır.'],
      ['Çocuklar oynayabilir mi?', 'Evet, bir büyüğün bilgisiyle. Küçük çocukların yanında bir yetişkin olsun, hareketli oyunlardan önce çevreyi boşaltın. Videoyu siteden paylaşma adımı bir büyüğe sorulan soruyla açılır.'],
      ['Televizyonda oynanır mı?', 'Evet. Kameralı bir bilgisayarı HDMI kablosuyla televizyona bağla ve iki üç metre geri çekil. Televizyonun kendi tarayıcısı çoğu modelde kamera açamaz.'],
    ],
  },
  de: {
    home: 'Kostenlose Spiele: mit Kamera oder per Touch', homeText: 'Kostenlose Spiele direkt im Browser. Spiel mit Hand und Körper vor der Kamera oder ohne Kamera per Touch. Kein Download, keine Anmeldung.',
    title: 'Häufige Fragen', description: 'Was ist Huppio, was kostet es, brauche ich eine Kamera, ist es für Kinder geeignet? Kurze, klare Antworten.',
    qa: [
      ['Was ist Huppio?', 'Huppio ist eine kostenlose Spieleseite im Browser. Die Spiele erkennen über die Kamera deine Hand oder deinen ganzen Körper, sodass du ohne Controller durch Bewegung spielst.'],
      ['Brauche ich zum Spielen eine Kamera?', 'Nein. Alle Spiele gehen auch ohne Kamera: Tippe auf „Ohne Kamera spielen“ und spiel per Touch, Maus oder Tastatur.'],
      ['Kostet es etwas, muss ich mich anmelden?', 'Huppio ist kostenlos und braucht keine Anmeldung. Du wählst ein Spiel und legst los.'],
      ['Muss ich eine App herunterladen?', 'Nein, die Spiele laufen in aktuellen Versionen von Safari, Chrome und Edge. Beim ersten Spiel mit Kamera werden einmal rund 19 MB für die Bewegungserkennung geladen.'],
      ['Wird mein Kamerabild irgendwohin gesendet?', 'Nein. Das Bild wird auf deinem Gerät verarbeitet, nicht ins Internet gesendet und nicht gespeichert. Ein Video entsteht nur, wenn du auf Aufnahme drückst, und bleibt auf dem Gerät, bis du es teilst.'],
      ['Dürfen Kinder spielen?', 'Ja, mit Wissen der Eltern. Bei kleinen Kindern sollte ein Erwachsener dabei sein, und vor Bewegungsspielen braucht es freien Platz. Das Teilen von Videos auf der Seite öffnet sich erst nach einer Frage an Erwachsene.'],
      ['Kann ich auf dem Fernseher spielen?', 'Ja. Verbinde einen Computer mit Kamera per HDMI-Kabel mit dem Fernseher und geh zwei bis drei Meter zurück. Der eigene Browser des Fernsehers kann bei den meisten Modellen keine Kamera öffnen.'],
    ],
  },
  en: {
    home: 'Free games to play with your camera or by touch', homeText: 'Free games that open in your browser. Play with your hands and body in front of the camera, or by touch without one. No download, no sign-up.',
    title: 'Frequently asked questions', description: 'What is Huppio, is it free, do I need a camera, is it suitable for children? Short, clear answers.',
    qa: [
      ['What is Huppio?', 'Huppio is a free website with games that run in your browser. The games use your device’s camera to follow your hand or your whole body, so you play by moving, without a controller.'],
      ['Do I need a camera to play?', 'No. Every game also works without a camera: press “Play without a camera” and use touch, a mouse or a keyboard.'],
      ['Does it cost anything, do I need an account?', 'Huppio is free and needs no account. You pick a game and start right away.'],
      ['Do I have to download an app?', 'No, the games open in up-to-date versions of Safari, Chrome and Edge. The first game you play with the camera downloads about 19 MB of motion tracking files, once.'],
      ['Is my camera picture sent anywhere?', 'No. The picture is processed on your device, is not sent over the internet and is not saved. A video is made only if you press record, and it stays on your device until you share it.'],
      ['Can children play?', 'Yes, with their parents’ knowledge. Young children should have an adult nearby, and the space should be cleared before active games. Sharing a video from the site opens only after a question meant for grown-ups.'],
      ['Can I play on my TV?', 'Yes. Connect a computer with a camera to the TV with an HDMI cable and step back two or three metres. On most models the TV’s own browser cannot open a camera.'],
    ],
  },
  fr: {
    home: 'Jeux gratuits avec la caméra ou au toucher', homeText: 'Des jeux gratuits dans ton navigateur. Joue avec tes mains et ton corps devant la caméra, ou sans caméra au toucher. Sans téléchargement ni inscription.',
    title: 'Questions fréquentes', description: 'Qu’est-ce que Huppio, est-ce gratuit, faut-il une caméra, est-ce adapté aux enfants ? Des réponses courtes et claires.',
    qa: [
      ['Qu’est-ce que Huppio ?', 'Huppio est un site de jeux gratuits qui s’ouvrent dans le navigateur. La caméra de l’appareil suit ta main ou tout ton corps, et tu joues en bougeant, sans manette.'],
      ['Faut-il une caméra pour jouer ?', 'Non. Tous les jeux marchent aussi sans caméra : appuie sur « Jouer sans caméra » et joue au toucher, à la souris ou au clavier.'],
      ['Est-ce payant, faut-il un compte ?', 'Huppio est gratuit et ne demande aucun compte. Tu choisis un jeu et tu commences tout de suite.'],
      ['Faut-il télécharger une application ?', 'Non, les jeux s’ouvrent dans les versions récentes de Safari, Chrome et Edge. Le premier jeu avec la caméra télécharge une seule fois environ 19 Mo pour le suivi des mouvements.'],
      ['L’image de ma caméra est-elle envoyée quelque part ?', 'Non. L’image est traitée sur ton appareil, n’est pas envoyée sur Internet et n’est pas enregistrée. Une vidéo n’est créée que si tu lances l’enregistrement, et elle reste sur l’appareil tant que tu ne la partages pas.'],
      ['Les enfants peuvent-ils jouer ?', 'Oui, avec l’accord de leurs parents. Un adulte doit rester près des plus jeunes et l’espace doit être dégagé avant les jeux de mouvement. Le partage d’une vidéo depuis le site ne s’ouvre qu’après une question destinée aux adultes.'],
      ['Peut-on jouer sur la télévision ?', 'Oui. Relie un ordinateur avec caméra à la télévision par un câble HDMI et recule de deux ou trois mètres. Sur la plupart des modèles, le navigateur de la télévision ne peut pas ouvrir de caméra.'],
    ],
  },
  es: {
    home: 'Juegos gratis con la cámara o tocando la pantalla', homeText: 'Juegos gratis que se abren en el navegador. Juega con las manos y el cuerpo ante la cámara, o sin cámara y tocando. Sin descargas ni registro.',
    title: 'Preguntas frecuentes', description: '¿Qué es Huppio, es gratis, hace falta una cámara, sirve para niños? Respuestas cortas y claras.',
    qa: [
      ['¿Qué es Huppio?', 'Huppio es una web de juegos gratis que se abren en el navegador. La cámara del dispositivo sigue tu mano o todo tu cuerpo, así que juegas moviéndote, sin mando.'],
      ['¿Necesito una cámara para jugar?', 'No. Todos los juegos funcionan también sin cámara: pulsa «Jugar sin cámara» y juega tocando, con el ratón o con el teclado.'],
      ['¿Cuesta algo, hay que registrarse?', 'Huppio es gratis y no pide registro. Eliges un juego y empiezas al momento.'],
      ['¿Tengo que descargar una aplicación?', 'No, los juegos se abren en versiones actuales de Safari, Chrome y Edge. El primer juego con cámara descarga una sola vez unos 19 MB para seguir el movimiento.'],
      ['¿Se envía la imagen de mi cámara a algún sitio?', 'No. La imagen se procesa en tu dispositivo, no se envía por internet y no se guarda. Solo se crea un vídeo si pulsas grabar, y se queda en el dispositivo hasta que lo compartas.'],
      ['¿Pueden jugar los niños?', 'Sí, con el conocimiento de sus padres. Los más pequeños deben tener cerca a un adulto y hay que despejar el espacio antes de los juegos de movimiento. Compartir un vídeo desde la web solo se abre tras una pregunta para adultos.'],
      ['¿Se puede jugar en la televisión?', 'Sí. Conecta un ordenador con cámara al televisor con un cable HDMI y aléjate dos o tres metros. En la mayoría de los modelos, el navegador del televisor no puede abrir una cámara.'],
    ],
  },
  it: {
    home: 'Giochi gratis con la fotocamera o con il tocco', homeText: 'Giochi gratis che si aprono nel browser. Gioca con le mani e il corpo davanti alla fotocamera, o senza, con il tocco. Niente download né registrazione.',
    title: 'Domande frequenti', description: 'Che cos’è Huppio, è gratis, serve una fotocamera, è adatto ai bambini? Risposte brevi e chiare.',
    qa: [
      ['Che cos’è Huppio?', 'Huppio è un sito di giochi gratis che si aprono nel browser. La fotocamera del dispositivo segue la tua mano o tutto il corpo, così giochi muovendoti, senza controller.'],
      ['Serve una fotocamera per giocare?', 'No. Tutti i giochi funzionano anche senza fotocamera: premi “Gioca senza fotocamera” e usa il tocco, il mouse o la tastiera.'],
      ['Si paga, serve un account?', 'Huppio è gratis e non richiede un account. Scegli un gioco e inizi subito.'],
      ['Devo scaricare un’app?', 'No, i giochi si aprono nelle versioni aggiornate di Safari, Chrome ed Edge. Il primo gioco con la fotocamera scarica una sola volta circa 19 MB per il rilevamento dei movimenti.'],
      ['L’immagine della mia fotocamera viene inviata da qualche parte?', 'No. L’immagine viene elaborata sul tuo dispositivo, non viene inviata su internet e non viene salvata. Un video si crea solo se premi registra, e resta sul dispositivo finché non lo condividi.'],
      ['I bambini possono giocare?', 'Sì, se i genitori lo sanno. I più piccoli devono avere un adulto vicino e bisogna liberare lo spazio prima dei giochi di movimento. La condivisione di un video dal sito si apre solo dopo una domanda per adulti.'],
      ['Si può giocare sulla TV?', 'Sì. Collega un computer con fotocamera alla TV con un cavo HDMI e allontanati di due o tre metri. Nella maggior parte dei modelli il browser della TV non può aprire una fotocamera.'],
    ],
  },
  nl: {
    home: 'Gratis spelletjes met je camera of met aanraken', homeText: 'Gratis spelletjes in je browser. Speel met je handen en lichaam voor de camera, of zonder camera met aanraken. Geen download, geen account.',
    title: 'Veelgestelde vragen', description: 'Wat is Huppio, is het gratis, heb ik een camera nodig, is het geschikt voor kinderen? Korte, duidelijke antwoorden.',
    qa: [
      ['Wat is Huppio?', 'Huppio is een gratis site met spelletjes die in je browser openen. De camera van je apparaat volgt je hand of je hele lichaam, dus je speelt door te bewegen, zonder controller.'],
      ['Heb ik een camera nodig om te spelen?', 'Nee. Alle spelletjes werken ook zonder camera: druk op ‘Speel zonder camera’ en speel met aanraken, muis of toetsenbord.'],
      ['Kost het iets, heb ik een account nodig?', 'Huppio is gratis en vraagt geen account. Je kiest een spel en begint meteen.'],
      ['Moet ik een app downloaden?', 'Nee, de spelletjes openen in recente versies van Safari, Chrome en Edge. Het eerste spel met camera laadt één keer ongeveer 19 MB aan bestanden voor de bewegingsherkenning.'],
      ['Wordt mijn camerabeeld ergens naartoe gestuurd?', 'Nee. Het beeld wordt op je apparaat verwerkt, niet over het internet verstuurd en niet opgeslagen. Er komt alleen een video als je op opnemen drukt, en die blijft op je apparaat tot je hem deelt.'],
      ['Mogen kinderen spelen?', 'Ja, als hun ouders het weten. Bij jonge kinderen hoort een volwassene in de buurt en voor beweegspelletjes moet er ruimte vrij zijn. Een video delen vanaf de site kan pas na een vraag voor volwassenen.'],
      ['Kan ik op de tv spelen?', 'Ja. Sluit een computer met camera met een HDMI-kabel aan op de tv en ga twee tot drie meter achteruit. De browser van de tv zelf kan bij de meeste modellen geen camera openen.'],
    ],
  },
  pt: {
    home: 'Jogos grátis com a câmera ou por toque', homeText: 'Jogos grátis que abrem no navegador. Jogue com as mãos e o corpo na frente da câmera, ou sem câmera, por toque. Sem baixar nada e sem cadastro.',
    title: 'Perguntas frequentes', description: 'O que é o Huppio, é grátis, precisa de câmera, serve para crianças? Respostas curtas e claras.',
    qa: [
      ['O que é o Huppio?', 'O Huppio é um site de jogos grátis que abrem no navegador. A câmera do aparelho acompanha sua mão ou seu corpo todo, e você joga se movimentando, sem controle.'],
      ['Preciso de uma câmera para jogar?', 'Não. Todos os jogos também funcionam sem câmera: aperte “Jogar sem câmera” e jogue por toque, com o mouse ou com o teclado.'],
      ['É pago, precisa de cadastro?', 'O Huppio é grátis e não pede cadastro. Você escolhe um jogo e começa na hora.'],
      ['Preciso baixar um aplicativo?', 'Não, os jogos abrem em versões atualizadas do Safari, Chrome e Edge. O primeiro jogo com câmera baixa uma única vez cerca de 19 MB para o rastreamento de movimento.'],
      ['A imagem da minha câmera é enviada para algum lugar?', 'Não. A imagem é processada no seu aparelho, não é enviada pela internet e não é salva. Um vídeo só é feito se você apertar gravar, e ele fica no aparelho até você compartilhar.'],
      ['Crianças podem jogar?', 'Sim, com o conhecimento dos pais. Crianças pequenas devem ter um adulto por perto, e o espaço deve estar livre antes dos jogos de movimento. Compartilhar um vídeo pelo site só abre depois de uma pergunta para adultos.'],
      ['Dá para jogar na televisão?', 'Sim. Ligue um computador com câmera à televisão com um cabo HDMI e afaste-se dois ou três metros. Na maioria dos modelos, o navegador da própria televisão não consegue abrir uma câmera.'],
    ],
  },
};
