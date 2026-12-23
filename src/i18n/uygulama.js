// Android ve iOS uygulamasının sitedekinden farklı yazıları. Uygulama, siteyle aynı kaynaktan PUBLIC_UYGULAMA=1 ile derlenir (uygulama/README.md).
// privacy: gizlilik sayfasındaki uygulama bölümü, sitede de görünür; mağazalar bu sayfanın adresini ister.
// camHead, cam: nasıl çalışır sayfasında kamera izni. camFail: oyunda kamera açılmayınca çıkan yazı. hero: ana sayfa. foot: sayfa altı.
export const APP = !!import.meta.env?.PUBLIC_UYGULAMA;

export const APP_TEXTS = {
  tr: {
    hero: 'Kameranı aç, elinle ya da bütün vücudunla oyna. İnternetsiz de çalışır.', foot: 'Kameranın görüntüsü cihazından çıkmaz.',
    camHead: 'Kamera açılmıyorsa', cam: 'Telefonunun ayarlarında Huppio uygulamasını bul, kameraya izin ver ve uygulamayı yeniden aç. Kamerayı başka bir uygulama kullanıyorsa onu kapat. Kamera olmadan oynamak için “Kamerasız oyna” düğmesine bas.',
    camFail: 'Kamera açılamadı. Telefonunun ayarlarında Huppio için kamera iznini aç ya da “Kamerasız oyna” düğmesine bas.',
    saveFail: 'Video kaydedilemedi. Ayarlardan fotoğraflara izin verip yeniden dene.',
    privacyHead: 'Android ve iPhone uygulaması', privacy: 'Huppio uygulamasında oyunlar ve hareket takibi uygulamanın içindedir ve internetsiz çalışır. Uygulama bize ya da başkasına bilgi göndermez, reklam ve ziyaretçi ölçümü içermez. Kamera ve mikrofon yalnızca yukarıda anlatıldığı gibi, sen başlatınca ve izin verince kullanılır. Video ancak sen Kaydet’e basınca galerine yazılır. Rekorların, ses ve dil seçimin yalnızca cihazında durur, uygulamayı silince onlar da silinir. Sunucu kayıtları ve çerezlerle ilgili bölümler yalnızca site içindir. Uygulamayı indirdiğin mağaza kendi gizlilik kurallarını uygular.',
  },
  de: {
    hero: 'Schalte deine Kamera ein und spiele mit den Händen oder dem ganzen Körper. Geht auch ohne Internet.', foot: 'Dein Kamerabild verlässt dein Gerät nicht.',
    camHead: 'Wenn die Kamera nicht angeht', cam: 'Suche in den Einstellungen deines Geräts die App Huppio, erlaube die Kamera und öffne die App neu. Wenn eine andere App die Kamera benutzt, schließe sie. Ohne Kamera spielst du mit „Ohne Kamera spielen“.',
    camFail: 'Die Kamera ließ sich nicht öffnen. Erlaube sie in den Einstellungen deines Geräts für Huppio oder tippe auf „Ohne Kamera spielen“.',
    saveFail: 'Das Video konnte nicht gespeichert werden. Erlaube in den Einstellungen den Zugriff auf Fotos und versuche es noch einmal.',
    privacyHead: 'App für Android und iPhone', privacy: 'In der Huppio-App sind die Spiele und die Bewegungserkennung enthalten und laufen ohne Internet. Die App sendet keine Daten an uns oder andere und enthält weder Werbung noch Besuchsmessung. Kamera und Mikrofon werden nur wie oben beschrieben benutzt, wenn du startest und zustimmst. Ein Video kommt erst in deine Galerie, wenn du auf Speichern tippst. Rekorde sowie Ton- und Sprachwahl bleiben auf deinem Gerät und werden mit der App gelöscht. Die Abschnitte zu Serverprotokollen und Cookies gelten nur für die Website. Für den Store, aus dem du die App lädst, gelten dessen eigene Datenschutzregeln.',
  },
  en: {
    hero: 'Turn on your camera and play with your hands or your whole body. Works without the internet too.', foot: 'Your camera picture never leaves your device.',
    camHead: 'If the camera does not open', cam: 'Find Huppio in your device settings, allow the camera and open the app again. If another app is using the camera, close it. To play without a camera, tap “Play without a camera”.',
    camFail: 'The camera could not be opened. Allow it for Huppio in your device settings, or tap “Play without a camera”.',
    saveFail: 'The video could not be saved. Allow access to photos in settings and try again.',
    privacyHead: 'Android and iPhone app', privacy: 'In the Huppio app, the games and motion tracking are inside the app and work without the internet. The app sends no data to us or anyone else and has no ads or visitor measurement. The camera and microphone are used only as described above, when you start them and allow them. A video is written to your gallery only when you tap Save. High scores and your sound and language choices stay on your device and are deleted with the app. The sections on server records and cookies apply only to the website. The store you download the app from applies its own privacy rules.',
  },
  fr: {
    hero: 'Allume ta caméra et joue avec les mains ou avec tout ton corps. Fonctionne aussi sans internet.', foot: 'L’image de ta caméra ne quitte pas ton appareil.',
    camHead: 'Si la caméra ne s’ouvre pas', cam: 'Dans les réglages de ton appareil, trouve Huppio, autorise la caméra et rouvre l’application. Si une autre application utilise la caméra, ferme-la. Tu peux aussi jouer sans caméra avec le bouton prévu pour cela.',
    camFail: 'La caméra n’a pas pu s’ouvrir. Autorise-la pour Huppio dans les réglages de ton appareil, ou joue sans caméra.',
    saveFail: 'La vidéo n’a pas pu être enregistrée. Autorise l’accès aux photos dans les réglages et réessaie.',
    privacyHead: 'Application Android et iPhone', privacy: 'Dans l’application Huppio, les jeux et le suivi des mouvements sont inclus et fonctionnent sans internet. L’application n’envoie aucune donnée, ni à nous ni à d’autres, et ne contient ni publicité ni mesure d’audience. La caméra et le micro ne servent que comme décrit plus haut, quand tu les lances et les autorises. Une vidéo n’arrive dans ta galerie que si tu l’enregistres. Tes records et tes choix de son et de langue restent sur ton appareil et disparaissent avec l’application. Les parties sur les journaux du serveur et les cookies ne concernent que le site. La boutique où tu télécharges l’application applique ses propres règles de confidentialité.',
  },
  es: {
    hero: 'Enciende la cámara y juega con las manos o con todo el cuerpo. También funciona sin internet.', foot: 'La imagen de tu cámara no sale de tu dispositivo.',
    camHead: 'Si la cámara no se abre', cam: 'Busca Huppio en los ajustes de tu dispositivo, permite la cámara y vuelve a abrir la aplicación. Si otra aplicación usa la cámara, ciérrala. También puedes jugar sin cámara con el botón correspondiente.',
    camFail: 'No se pudo abrir la cámara. Permítela para Huppio en los ajustes de tu dispositivo o juega sin cámara.',
    saveFail: 'No se pudo guardar el vídeo. Permite el acceso a las fotos en los ajustes e inténtalo de nuevo.',
    privacyHead: 'Aplicación para Android y iPhone', privacy: 'En la aplicación Huppio, los juegos y el seguimiento de movimiento vienen incluidos y funcionan sin internet. La aplicación no envía datos ni a nosotros ni a nadie y no contiene publicidad ni medición de visitas. La cámara y el micrófono solo se usan como se explica arriba, cuando tú los inicias y los permites. Un vídeo llega a tu galería solo cuando lo guardas. Tus récords y tus ajustes de sonido e idioma se quedan en tu dispositivo y se borran con la aplicación. Los apartados sobre registros del servidor y cookies valen solo para el sitio web. La tienda de la que descargas la aplicación aplica sus propias normas de privacidad.',
  },
  it: {
    hero: 'Accendi la fotocamera e gioca con le mani o con tutto il corpo. Funziona anche senza internet.', foot: 'L’immagine della fotocamera non lascia il tuo dispositivo.',
    camHead: 'Se la fotocamera non si apre', cam: 'Cerca Huppio nelle impostazioni del dispositivo, consenti la fotocamera e riapri l’app. Se un’altra app usa la fotocamera, chiudila. Puoi anche giocare senza fotocamera con il pulsante apposito.',
    camFail: 'Non è stato possibile aprire la fotocamera. Consentila per Huppio nelle impostazioni del dispositivo oppure gioca senza fotocamera.',
    saveFail: 'Non è stato possibile salvare il video. Consenti l’accesso alle foto nelle impostazioni e riprova.',
    privacyHead: 'App per Android e iPhone', privacy: 'Nell’app Huppio i giochi e il riconoscimento dei movimenti sono inclusi e funzionano senza internet. L’app non invia dati né a noi né ad altri e non contiene pubblicità o misurazione delle visite. Fotocamera e microfono si usano solo come descritto sopra, quando li avvii e li consenti. Un video arriva nella tua galleria solo se lo salvi. I record e le scelte di audio e lingua restano sul tuo dispositivo e si cancellano con l’app. Le sezioni su registri del server e cookie valgono solo per il sito. Lo store da cui scarichi l’app applica le proprie regole sulla privacy.',
  },
  nl: {
    hero: 'Zet je camera aan en speel met je handen of met je hele lichaam. Werkt ook zonder internet.', foot: 'Je camerabeeld verlaat je apparaat niet.',
    camHead: 'Als de camera niet opent', cam: 'Zoek Huppio in de instellingen van je apparaat, sta de camera toe en open de app opnieuw. Gebruikt een andere app de camera, sluit die dan. Je kunt ook zonder camera spelen met de knop daarvoor.',
    camFail: 'De camera kon niet worden geopend. Sta hem toe voor Huppio in de instellingen van je apparaat, of speel zonder camera.',
    saveFail: 'De video kon niet worden opgeslagen. Sta toegang tot foto’s toe in de instellingen en probeer het opnieuw.',
    privacyHead: 'App voor Android en iPhone', privacy: 'In de Huppio-app zitten de spelletjes en de bewegingsherkenning al in de app en ze werken zonder internet. De app stuurt geen gegevens naar ons of anderen en bevat geen reclame of bezoekersmeting. Camera en microfoon worden alleen gebruikt zoals hierboven beschreven, als jij ze start en toestaat. Een video komt pas in je galerij als je hem opslaat. Je records en je keuze voor geluid en taal blijven op je apparaat en verdwijnen met de app. De delen over serverlogs en cookies gelden alleen voor de website. De winkel waar je de app downloadt, heeft eigen privacyregels.',
  },
  pt: {
    hero: 'Ligue a câmera e jogue com as mãos ou com o corpo todo. Também funciona sem internet.', foot: 'A imagem da sua câmera não sai do seu aparelho.',
    camHead: 'Se a câmera não abrir', cam: 'Procure o Huppio nas configurações do aparelho, permita a câmera e abra o aplicativo de novo. Se outro aplicativo estiver usando a câmera, feche-o. Você também pode jogar sem câmera com o botão próprio.',
    camFail: 'Não foi possível abrir a câmera. Permita o acesso para o Huppio nas configurações do aparelho ou jogue sem câmera.',
    saveFail: 'Não foi possível salvar o vídeo. Permita o acesso às fotos nas configurações e tente de novo.',
    privacyHead: 'Aplicativo para Android e iPhone', privacy: 'No aplicativo Huppio, os jogos e o rastreamento de movimento já vêm incluídos e funcionam sem internet. O aplicativo não envia dados para nós nem para outros e não tem anúncios nem medição de visitas. A câmera e o microfone só são usados como descrito acima, quando você inicia e permite. Um vídeo só vai para a sua galeria quando você salva. Seus recordes e suas escolhas de som e idioma ficam no aparelho e são apagados junto com o aplicativo. As partes sobre registros do servidor e cookies valem só para o site. A loja de onde você baixa o aplicativo aplica as próprias regras de privacidade.',
  },
  vi: {
    hero: 'Bật camera rồi chơi bằng tay hoặc cả cơ thể. Chơi được cả khi không có mạng.', foot: 'Hình ảnh từ camera không bao giờ rời khỏi thiết bị của bạn.',
    camHead: 'Nếu camera không mở', cam: 'Tìm Huppio trong phần cài đặt của thiết bị, cho phép dùng camera rồi mở lại ứng dụng. Nếu ứng dụng khác đang dùng camera, hãy đóng ứng dụng đó. Bạn cũng có thể chơi không cần camera bằng nút tương ứng.',
    camFail: 'Không mở được camera. Hãy cho phép Huppio dùng camera trong phần cài đặt của thiết bị hoặc chơi không cần camera.',
    saveFail: 'Không lưu được video. Hãy cho phép truy cập ảnh trong phần cài đặt rồi thử lại.',
    privacyHead: 'Ứng dụng Android và iPhone', privacy: 'Trong ứng dụng Huppio, các trò chơi và phần theo dõi chuyển động đã có sẵn và chạy được khi không có mạng. Ứng dụng không gửi dữ liệu cho chúng tôi hay bất kỳ ai, không có quảng cáo và không đo lượt truy cập. Camera và micro chỉ được dùng như mô tả ở trên, khi bạn bắt đầu và cho phép. Video chỉ được lưu vào thư viện khi bạn bấm lưu. Kỷ lục, lựa chọn âm thanh và ngôn ngữ chỉ nằm trên thiết bị và bị xóa cùng ứng dụng. Các phần về nhật ký máy chủ và cookie chỉ áp dụng cho trang web. Cửa hàng nơi bạn tải ứng dụng có quy định riêng về quyền riêng tư.',
  },
  ja: {
    hero: 'カメラをオンにして、手や全身であそぼう。インターネットがなくてもあそべます。', foot: 'カメラの映像が端末の外に出ることはありません。',
    camHead: 'カメラが開かないとき', cam: '端末の設定で Huppio をさがし、カメラを許可してから、アプリを開きなおしてください。ほかのアプリがカメラを使っているときは、そのアプリを閉じてください。カメラなしであそぶこともできます。',
    camFail: 'カメラを開けませんでした。端末の設定で Huppio にカメラを許可するか、カメラなしであそんでください。',
    saveFail: '動画を保存できませんでした。設定で写真へのアクセスを許可して、もう一度ためしてください。',
    privacyHead: 'Android と iPhone のアプリ', privacy: 'Huppio アプリでは、ゲームと動きの読み取りがアプリの中に入っていて、インターネットがなくても動きます。アプリから当方やほかの人にデータが送られることはなく、広告やアクセス測定もありません。カメラとマイクは、上で説明したとおり、あなたが始めて許可したときだけ使われます。動画は、あなたが保存したときだけギャラリーに入ります。記録、音と言語の設定は端末の中だけにあり、アプリを消すといっしょに消えます。サーバーの記録とクッキーの部分は、ウェブサイトだけに当てはまります。アプリをダウンロードするストアには、ストア自身のプライバシー規則があります。',
  },
};
