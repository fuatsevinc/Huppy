// Ailelere bilgi sayfası (/tr/aileler/), sekiz dilde.
// Yalnızca sitede gösterebildiğimiz şeyler yazılır. "Sağlıklı", "yüzde yüz güvenli", "uzmanlar öneriyor" gibi kanıtlayamadığımız sözler yazılmaz.
// Üyelik, sohbet, satın alma ya da reklam eklenirse bu sayfa aynı değişiklikte güncellenir. Reklam cevabı src/config/site.js'e göre kendiliğinden değişir.
export const FAMILIES = {
  tr: {
    name: 'Aileler için', title: 'Çocuklar için oyunlar: ailelere bilgi', description: 'Huppio’da üyelik, sohbet ve satın alma yok, kamera görüntüsü cihazdan çıkmaz. Çocuğunuzla oynamadan önce bilmeniz gerekenler.',
    qa: [
      ['Çocuğum sitede kimlerle karşılaşır?', 'Kimseyle. Sohbet, mesaj, arkadaş listesi ve herkese açık sıralama yoktur. Oyunlar cihazın başındaki kişiyle oynanır.'],
      ['Hangi bilgileri istiyorsunuz?', 'Ad, e-posta ya da yaş sormuyoruz, üyelik de yok. Rekorlar ve ses ayarı yalnızca çocuğunuzun kullandığı cihazda durur.'],
      ['Kamera görüntüsüne ne oluyor?', 'Görüntü tarayıcının içinde işlenir, cihazdan çıkmaz ve kaydedilmez. Kamerayı hiç açmak istemezseniz bütün oyunlar “Kamerasız oyna” düğmesiyle dokunarak oynanır.'],
      ['Videolar paylaşılabiliyor mu?', 'Video yalnızca kayıt düğmesine basılınca çekilir. Siteden paylaşma, bir büyüğe sorulan çarpma sorusunun arkasındadır. Videoyu cihaza indirme düğmesi bu sorunun dışındadır, bunu çocuğunuzla konuşun.'],
      ['Reklam ve satın alma var mı?', '{ads} Oyunlarda satın alınacak bir şey yoktur.'],
      ['Hareketli oyunlardan önce ne yapmalıyız?', 'Çevrede bir kol boyu boşluk bırakın, yerdeki eşyaları kaldırın ve kaymayan bir zeminde oynayın. Ara verin. Ağrı, baş dönmesi ya da yorgunluk olursa oyunu bırakın. Bazı oyunlarda renkler hızlı değişir, ışığa duyarlı çocuklarda dikkatli olun.'],
      ['Hangi oyunla başlayalım?', 'Küçükler için Köpük patlat uygundur: süre, puan ve kaybetme yoktur. Yanında oturun ve sırayla oynayın.'],
    ],
    adsOff: 'Şu anda sitede reklam yok.', adsOn: 'Sitede reklam var. Yalnızca izin verilirse yüklenir, kişiselleştirilmez ve çocuklara uygun olarak işaretlenir.',
  },
  de: {
    name: 'Für Eltern', title: 'Spiele für Kinder: Infos für Eltern', description: 'Huppio hat keine Anmeldung, keinen Chat und keine Käufe, das Kamerabild bleibt auf dem Gerät. Was Sie vor dem Spielen wissen sollten.',
    qa: [
      ['Wem begegnet mein Kind auf der Seite?', 'Niemandem. Es gibt keinen Chat, keine Nachrichten, keine Freundesliste und keine öffentliche Rangliste. Gespielt wird nur mit den Menschen vor dem Gerät.'],
      ['Welche Daten fragen Sie ab?', 'Wir fragen weder Name noch E-Mail noch Alter ab, und es gibt keine Anmeldung. Rekorde und Toneinstellung bleiben auf dem Gerät, das Ihr Kind benutzt.'],
      ['Was passiert mit dem Kamerabild?', 'Das Bild wird im Browser verarbeitet, verlässt das Gerät nicht und wird nicht gespeichert. Wenn Sie die Kamera gar nicht nutzen möchten, lassen sich alle Spiele über „Ohne Kamera spielen“ per Touch spielen.'],
      ['Können Videos geteilt werden?', 'Ein Video entsteht nur, wenn jemand auf Aufnahme drückt. Das Teilen auf der Seite liegt hinter einer Malaufgabe für Erwachsene. Der Knopf zum Herunterladen liegt nicht dahinter, sprechen Sie darüber mit Ihrem Kind.'],
      ['Gibt es Werbung oder Käufe?', '{ads} In den Spielen gibt es nichts zu kaufen.'],
      ['Was ist vor Bewegungsspielen zu tun?', 'Halten Sie rundum eine Armlänge frei, räumen Sie den Boden auf und lassen Sie auf rutschfestem Untergrund spielen. Machen Sie Pausen. Bei Schmerzen, Schwindel oder Müdigkeit bitte aufhören. In manchen Spielen wechseln Farben schnell, seien Sie bei lichtempfindlichen Kindern vorsichtig.'],
      ['Mit welchem Spiel fangen wir an?', 'Für die Kleinen passt Seifenblasen: ohne Zeit, ohne Punkte und ohne Verlieren. Setzen Sie sich dazu und spielen Sie abwechselnd.'],
    ],
    adsOff: 'Zurzeit gibt es auf der Seite keine Werbung.', adsOn: 'Auf der Seite gibt es Werbung. Sie wird nur mit Einwilligung geladen, ist nicht personalisiert und als für Kinder geeignet gekennzeichnet.',
  },
  en: {
    name: 'For parents', title: 'Games for children: information for parents', description: 'Huppio has no accounts, no chat and no purchases, and the camera picture stays on the device. What to know before you play.',
    qa: [
      ['Who will my child meet on the site?', 'Nobody. There is no chat, no messages, no friends list and no public leaderboard. Games are played only with the people in front of the device.'],
      ['What information do you ask for?', 'We don’t ask for a name, email address or age, and there are no accounts. High scores and the sound setting stay on the device your child uses.'],
      ['What happens to the camera picture?', 'The picture is processed inside the browser, never leaves the device and is not saved. If you prefer not to use the camera at all, every game can be played by touch with the “Play without a camera” button.'],
      ['Can videos be shared?', 'A video is made only when someone presses record. Sharing from the site sits behind a multiplication question for grown-ups. The button that downloads the video to the device is not behind it, so talk about this with your child.'],
      ['Are there ads or purchases?', '{ads} There is nothing to buy in the games.'],
      ['What should we do before active games?', 'Keep an arm’s length clear all around, pick things up off the floor and play on a surface that isn’t slippery. Take breaks. Stop if there is pain, dizziness or tiredness. Colours change quickly in some games, so take care with children who are sensitive to light.'],
      ['Which game should we start with?', 'Pop the bubbles suits the youngest: no timer, no points and no losing. Sit together and take turns.'],
    ],
    adsOff: 'There are no ads on the site at the moment.', adsOn: 'There are ads on the site. They load only with consent, are not personalised and are marked as suitable for children.',
  },
  fr: {
    name: 'Pour les parents', title: 'Jeux pour enfants : infos pour les parents', description: 'Huppio n’a ni compte, ni messagerie, ni achats, et l’image de la caméra reste sur l’appareil. Ce qu’il faut savoir avant de jouer.',
    qa: [
      ['Qui mon enfant rencontre-t-il sur le site ?', 'Personne. Il n’y a ni messagerie, ni liste d’amis, ni classement public. On joue seulement avec les personnes devant l’appareil.'],
      ['Quelles informations demandez-vous ?', 'Nous ne demandons ni nom, ni adresse e-mail, ni âge, et il n’y a pas de compte. Les records et le réglage du son restent sur l’appareil utilisé par votre enfant.'],
      ['Que devient l’image de la caméra ?', 'L’image est traitée dans le navigateur, ne quitte pas l’appareil et n’est pas enregistrée. Si vous préférez ne pas utiliser la caméra, tous les jeux se jouent au toucher avec le bouton « Jouer sans caméra ».'],
      ['Peut-on partager des vidéos ?', 'Une vidéo n’est créée que si quelqu’un lance l’enregistrement. Le partage depuis le site est protégé par une multiplication destinée aux adultes. Le bouton de téléchargement de la vidéo ne l’est pas : parlez-en avec votre enfant.'],
      ['Y a-t-il de la publicité ou des achats ?', '{ads} Il n’y a rien à acheter dans les jeux.'],
      ['Que faire avant les jeux de mouvement ?', 'Laissez une longueur de bras libre tout autour, dégagez le sol et jouez sur une surface non glissante. Faites des pauses. Arrêtez en cas de douleur, de vertige ou de fatigue. Dans certains jeux, les couleurs changent vite : soyez prudents avec les enfants sensibles à la lumière.'],
      ['Par quel jeu commencer ?', 'Éclate les bulles convient aux plus petits : sans chronomètre, sans points et sans défaite. Installez-vous ensemble et jouez chacun votre tour.'],
    ],
    adsOff: 'Il n’y a pas de publicité sur le site actuellement.', adsOn: 'Le site affiche de la publicité. Elle ne se charge qu’avec votre accord, n’est pas personnalisée et est signalée comme adaptée aux enfants.',
  },
  es: {
    name: 'Para familias', title: 'Juegos para niños: información para familias', description: 'Huppio no tiene cuentas, chat ni compras, y la imagen de la cámara se queda en el dispositivo. Lo que conviene saber antes de jugar.',
    qa: [
      ['¿Con quién se encuentra mi hijo en la web?', 'Con nadie. No hay chat, mensajes, lista de amigos ni clasificación pública. Solo se juega con quienes están delante del dispositivo.'],
      ['¿Qué datos piden?', 'No pedimos nombre, correo ni edad, y no hay cuentas. Los récords y el ajuste de sonido se quedan en el dispositivo que usa tu hijo.'],
      ['¿Qué pasa con la imagen de la cámara?', 'La imagen se procesa dentro del navegador, no sale del dispositivo y no se guarda. Si prefieres no usar la cámara, todos los juegos se pueden jugar tocando con el botón «Jugar sin cámara».'],
      ['¿Se pueden compartir vídeos?', 'Solo se crea un vídeo cuando alguien pulsa grabar. Compartirlo desde la web exige responder a una multiplicación pensada para adultos. El botón para descargar el vídeo no tiene esa pregunta, así que háblalo con tu hijo.'],
      ['¿Hay anuncios o compras?', '{ads} En los juegos no hay nada que comprar.'],
      ['¿Qué hacer antes de los juegos de movimiento?', 'Deja libre un brazo de distancia alrededor, recoge el suelo y jugad donde no resbale. Haced pausas. Parad si hay dolor, mareo o cansancio. En algunos juegos los colores cambian rápido: ten cuidado con los niños sensibles a la luz.'],
      ['¿Con qué juego empezamos?', 'Explota burbujas va bien para los más pequeños: sin tiempo, sin puntos y sin perder. Sentaos juntos y jugad por turnos.'],
    ],
    adsOff: 'Ahora mismo no hay anuncios en la web.', adsOn: 'La web tiene anuncios. Solo se cargan con permiso, no son personalizados y están marcados como aptos para niños.',
  },
  it: {
    name: 'Per i genitori', title: 'Giochi per bambini: informazioni per i genitori', description: 'Su Huppio non ci sono account, chat o acquisti, e l’immagine della fotocamera resta sul dispositivo. Cosa sapere prima di giocare.',
    qa: [
      ['Chi incontra mio figlio sul sito?', 'Nessuno. Non ci sono chat, messaggi, liste di amici o classifiche pubbliche. Si gioca solo con chi è davanti al dispositivo.'],
      ['Quali dati chiedete?', 'Non chiediamo nome, e-mail o età, e non ci sono account. I record e l’impostazione dell’audio restano sul dispositivo usato da tuo figlio.'],
      ['Che fine fa l’immagine della fotocamera?', 'L’immagine viene elaborata nel browser, non lascia il dispositivo e non viene salvata. Se preferisci non usare la fotocamera, tutti i giochi funzionano con il tocco grazie al pulsante “Gioca senza fotocamera”.'],
      ['Si possono condividere i video?', 'Un video si crea solo quando qualcuno preme registra. La condivisione dal sito è protetta da una moltiplicazione pensata per gli adulti. Il pulsante per scaricare il video non lo è: parlane con tuo figlio.'],
      ['Ci sono pubblicità o acquisti?', '{ads} Nei giochi non c’è nulla da comprare.'],
      ['Che cosa fare prima dei giochi di movimento?', 'Lascia libero lo spazio di un braccio tutto intorno, sgombra il pavimento e fai giocare dove non si scivola. Fate delle pause. Fermatevi in caso di dolore, capogiri o stanchezza. In alcuni giochi i colori cambiano in fretta: attenzione ai bambini sensibili alla luce.'],
      ['Con quale gioco iniziamo?', 'Scoppia le bolle va bene per i più piccoli: senza tempo, senza punti e senza sconfitte. Sedetevi insieme e giocate a turno.'],
    ],
    adsOff: 'Al momento sul sito non c’è pubblicità.', adsOn: 'Sul sito c’è pubblicità. Si carica solo con il consenso, non è personalizzata ed è contrassegnata come adatta ai bambini.',
  },
  nl: {
    name: 'Voor ouders', title: 'Spelletjes voor kinderen: info voor ouders', description: 'Huppio heeft geen accounts, geen chat en geen aankopen, en het camerabeeld blijft op het apparaat. Wat u vooraf moet weten.',
    qa: [
      ['Wie komt mijn kind tegen op de site?', 'Niemand. Er is geen chat, er zijn geen berichten, vriendenlijsten of openbare ranglijsten. Er wordt alleen gespeeld met wie voor het apparaat zit.'],
      ['Welke gegevens vraagt u?', 'We vragen geen naam, e-mailadres of leeftijd en er zijn geen accounts. Records en de geluidsinstelling blijven op het apparaat dat uw kind gebruikt.'],
      ['Wat gebeurt er met het camerabeeld?', 'Het beeld wordt in de browser verwerkt, verlaat het apparaat niet en wordt niet opgeslagen. Wilt u de camera liever niet gebruiken, dan zijn alle spelletjes met aanraken te spelen via ‘Speel zonder camera’.'],
      ['Kunnen video’s worden gedeeld?', 'Er komt alleen een video als iemand op opnemen drukt. Delen vanaf de site kan pas na een keersom voor volwassenen. De knop om de video te downloaden zit daar niet achter, dus praat hierover met uw kind.'],
      ['Zijn er advertenties of aankopen?', '{ads} In de spelletjes is niets te koop.'],
      ['Wat doen we voor de beweegspelletjes?', 'Houd rondom een armlengte vrij, ruim de vloer op en laat spelen op een ondergrond die niet glad is. Neem pauzes. Stop bij pijn, duizeligheid of vermoeidheid. In sommige spelletjes wisselen kleuren snel: let op bij kinderen die gevoelig zijn voor licht.'],
      ['Met welk spel beginnen we?', 'Bellen knallen past bij de kleinsten: geen tijd, geen punten en niet verliezen. Ga erbij zitten en speel om de beurt.'],
    ],
    adsOff: 'Er staan nu geen advertenties op de site.', adsOn: 'Er staan advertenties op de site. Ze laden alleen met toestemming, zijn niet gepersonaliseerd en zijn gemarkeerd als geschikt voor kinderen.',
  },
  pt: {
    name: 'Para famílias', title: 'Jogos para crianças: informações para famílias', description: 'O Huppio não tem cadastro, chat nem compras, e a imagem da câmera fica no aparelho. O que saber antes de jogar.',
    qa: [
      ['Quem meu filho encontra no site?', 'Ninguém. Não há chat, mensagens, lista de amigos nem ranking público. Só se joga com quem está na frente do aparelho.'],
      ['Que dados vocês pedem?', 'Não pedimos nome, e-mail nem idade, e não há cadastro. Os recordes e o ajuste de som ficam no aparelho que seu filho usa.'],
      ['O que acontece com a imagem da câmera?', 'A imagem é processada dentro do navegador, não sai do aparelho e não é salva. Se preferir não usar a câmera, todos os jogos funcionam por toque com o botão “Jogar sem câmera”.'],
      ['Dá para compartilhar vídeos?', 'Um vídeo só é feito quando alguém aperta gravar. Compartilhar pelo site exige responder a uma multiplicação feita para adultos. O botão de baixar o vídeo não tem essa pergunta, então converse sobre isso com seu filho.'],
      ['Há anúncios ou compras?', '{ads} Não há nada para comprar nos jogos.'],
      ['O que fazer antes dos jogos de movimento?', 'Deixe um braço de distância livre ao redor, tire as coisas do chão e joguem onde não escorregue. Façam pausas. Parem se houver dor, tontura ou cansaço. Em alguns jogos as cores mudam rápido: cuidado com crianças sensíveis à luz.'],
      ['Com qual jogo começar?', 'Estoure as bolhas combina com os menores: sem tempo, sem pontos e sem perder. Sentem juntos e joguem um de cada vez.'],
    ],
    adsOff: 'No momento não há anúncios no site.', adsOn: 'O site tem anúncios. Eles só carregam com permissão, não são personalizados e são marcados como adequados para crianças.',
  },
};
