// Sponsorlarımız sayfası (/tr/sponsorlar/) ve menüdeki adı (nav), bütün dillerde. Sponsorların listesi src/config/site.js içindedir.
// ad: yasal reklam işareti, "Sponsor" sözü tek başına yetmez (docs/sponsorlar.md). rule: [köşeli] yazı yayın ilkelerine, join: [köşeli] yazı e-postaya bağlanır.
// noAds: sponsor varken "sitede reklam yok" cümlesinin yerine geçer (ailelere bilgi, gizlilik). leave: gizlilikte bağlantı açıklaması.
export const SPONSOR_TEXTS = {
  tr: {
    nav: 'Sponsorlar', title: 'Sponsorlarımız', description: 'Huppio’yu destekleyen markalar. Yalnızca yayın ilkelerimize uyan, çocuklara ve ailelere uygun markaları alırız.', ad: 'Reklam',
    rule: 'Bu sayfa yetişkinler içindir. Yalnızca [yayın ilkelerimize] uyan markaları alırız.', join: 'Markanla burada yer almak için [bize yaz].',
    noAds: 'Oyunlarda reklam yoktur ve reklam ağı kullanmayız. Sponsorlarımız yalnızca “Sponsorlarımız” sayfasında yer alır.', leave: 'Bir sponsorun sitesi ancak bağlantısına dokunursan açılır, orada o sitenin gizlilik kuralları geçerlidir. Sponsorlara ziyaretçiler hakkında bilgi vermeyiz.',
  },
  de: {
    nav: 'Sponsoren', title: 'Unsere Sponsoren', description: 'Marken, die Huppio unterstützen. Wir nehmen nur Marken auf, die zu unseren Grundsätzen, zu Kindern und zu Familien passen.', ad: 'Werbung',
    rule: 'Diese Seite richtet sich an Erwachsene. Wir nehmen nur Marken auf, die zu [unseren Grundsätzen] passen.', join: 'Deine Marke soll hier stehen? [Schreib uns].',
    noAds: 'In den Spielen gibt es keine Werbung, und wir nutzen kein Werbenetzwerk. Unsere Sponsoren stehen nur auf der Seite „Unsere Sponsoren“.', leave: 'Die Website eines Sponsors öffnet sich nur, wenn du auf den Link tippst. Dort gelten die Datenschutzregeln dieser Website. Wir geben Sponsoren keine Daten über Besucher.',
  },
  en: {
    nav: 'Sponsors', title: 'Our sponsors', description: 'The brands that support Huppio. We only accept brands that fit our principles and are suitable for children and families.', ad: 'Advertisement',
    rule: 'This page is for adults. We only accept brands that fit [our principles].', join: 'Want your brand here? [Write to us].',
    noAds: 'There are no ads in the games and we don’t use an ad network. Our sponsors appear only on the “Our sponsors” page.', leave: 'A sponsor’s website opens only if you tap its link, and that site’s own privacy rules apply there. We give sponsors no information about visitors.',
  },
  fr: {
    nav: 'Sponsors', title: 'Nos sponsors', description: 'Les marques qui soutiennent Huppio. Nous n’acceptons que des marques conformes à nos principes et adaptées aux enfants et aux familles.', ad: 'Publicité',
    rule: 'Cette page s’adresse aux adultes. Nous n’acceptons que des marques conformes à [nos principes].', join: 'Votre marque ici ? [Écrivez-nous].',
    noAds: 'Il n’y a pas de publicité dans les jeux et nous n’utilisons pas de régie publicitaire. Nos sponsors figurent uniquement sur la page « Nos sponsors ».', leave: 'Le site d’un sponsor ne s’ouvre que si tu touches son lien ; ses propres règles de confidentialité s’y appliquent. Nous ne donnons aux sponsors aucune information sur les visiteurs.',
  },
  es: {
    nav: 'Patrocinio', title: 'Nuestros patrocinadores', description: 'Las marcas que apoyan a Huppio. Solo aceptamos marcas que cumplen nuestros principios y son adecuadas para niños y familias.', ad: 'Publicidad',
    rule: 'Esta página es para adultos. Solo aceptamos marcas que cumplen [nuestros principios].', join: '¿Quieres ver tu marca aquí? [Escríbenos].',
    noAds: 'En los juegos no hay anuncios y no usamos ninguna red publicitaria. Nuestros patrocinadores aparecen solo en la página «Nuestros patrocinadores».', leave: 'La web de un patrocinador solo se abre si tocas su enlace, y allí valen sus propias normas de privacidad. No damos a los patrocinadores información sobre los visitantes.',
  },
  it: {
    nav: 'Sponsor', title: 'I nostri sponsor', description: 'I marchi che sostengono Huppio. Accettiamo solo marchi in linea con i nostri principi e adatti a bambini e famiglie.', ad: 'Pubblicità',
    rule: 'Questa pagina è per gli adulti. Accettiamo solo marchi in linea con [i nostri principi].', join: 'Vuoi il tuo marchio qui? [Scrivici].',
    noAds: 'Nei giochi non c’è pubblicità e non usiamo reti pubblicitarie. I nostri sponsor compaiono solo nella pagina “I nostri sponsor”.', leave: 'Il sito di uno sponsor si apre solo se tocchi il suo link, e lì valgono le sue regole sulla privacy. Non diamo agli sponsor informazioni sui visitatori.',
  },
  nl: {
    nav: 'Sponsors', title: 'Onze sponsors', description: 'De merken die Huppio steunen. We nemen alleen merken op die bij onze principes passen en geschikt zijn voor kinderen en gezinnen.', ad: 'Advertentie',
    rule: 'Deze pagina is voor volwassenen. We nemen alleen merken op die bij [onze principes] passen.', join: 'Jouw merk hier? [Schrijf ons].',
    noAds: 'In de spelletjes staan geen advertenties en we gebruiken geen advertentienetwerk. Onze sponsors staan alleen op de pagina ‘Onze sponsors’.', leave: 'De website van een sponsor opent alleen als je op de link tikt, en daar gelden de privacyregels van die website. We geven sponsors geen informatie over bezoekers.',
  },
  pt: {
    nav: 'Patrocínio', title: 'Nossos patrocinadores', description: 'As marcas que apoiam o Huppio. Só aceitamos marcas que seguem nossos princípios e são adequadas para crianças e famílias.', ad: 'Publicidade',
    rule: 'Esta página é para adultos. Só aceitamos marcas que seguem [nossos princípios].', join: 'Quer ver sua marca aqui? [Escreva para nós].',
    noAds: 'Não há anúncios nos jogos e não usamos rede de publicidade. Nossos patrocinadores aparecem somente na página “Nossos patrocinadores”.', leave: 'O site de um patrocinador só abre se você tocar no link, e lá valem as regras de privacidade desse site. Não damos aos patrocinadores informações sobre os visitantes.',
  },
  vi: {
    nav: 'Nhà tài trợ', title: 'Nhà tài trợ của chúng tôi', description: 'Các thương hiệu ủng hộ Huppio. Chúng tôi chỉ nhận thương hiệu đúng với nguyên tắc của mình, phù hợp với trẻ em và gia đình.', ad: 'Quảng cáo',
    rule: 'Trang này dành cho người lớn. Chúng tôi chỉ nhận thương hiệu đúng với [nguyên tắc của chúng tôi].', join: 'Muốn thương hiệu của bạn có mặt ở đây? [Viết cho chúng tôi].',
    noAds: 'Trong trò chơi không có quảng cáo và chúng tôi không dùng mạng quảng cáo. Nhà tài trợ chỉ xuất hiện ở trang “Nhà tài trợ của chúng tôi”.', leave: 'Trang web của nhà tài trợ chỉ mở khi bạn chạm vào liên kết, và ở đó áp dụng quy định riêng tư của trang ấy. Chúng tôi không cung cấp thông tin về khách truy cập cho nhà tài trợ.',
  },
  ja: {
    nav: 'スポンサー', title: 'スポンサー', description: 'Huppioを応援してくれるブランドのページです。運営の約束に合い、子どもと家族にふさわしいブランドだけを掲載します。', ad: '広告',
    rule: 'このページは大人向けです。[運営の約束]に合うブランドだけを掲載します。', join: '掲載をご希望の方は[ご連絡ください]。',
    noAds: 'ゲームの中に広告はなく、広告ネットワークも使っていません。スポンサーは「スポンサー」のページだけに掲載します。', leave: 'スポンサーのサイトは、リンクを押したときだけ開きます。そのサイトでは、そのサイトのプライバシー規則が適用されます。訪問者の情報をスポンサーに渡すことはありません。',
  },
};
