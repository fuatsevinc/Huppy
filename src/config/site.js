// Sitenin adı, adresi, reklam ve işletme bilgileri yalnızca burada durur.
// Bir alan boşsa o özellik kapalıdır. Yayından önce: npm run yayin-kontrol

export const SITE = {
  name: 'Huppio',
  url: 'https://huppio.com', // Sitenin tek resmi adresi: sonda / olmadan
  googleVerification: 'ld-d3yxD5B20f_FKQl6kkij40kAkD5Z1ViISzbwATRs', // Google Search Console sahiplik kodu. Herkese açıktır, silinirse doğrulama düşer
  // Slogan ve açıklama her dilde ayrıdır: src/i18n/diller/
};

export const ADS = {
  publisherId: '',             // AdSense yayıncı kimliği: 'ca-pub-…'
  // AdSense panelinde açılan reklam birimi numaraları. Boş kalan yer sayfada görünmez.
  slots: {
    home: '',                  // Ana sayfa: öne çıkan oyunların altı
    homeEnd: '',               // Ana sayfa: son oyun şeridinin altı
    game: '',                  // Oyun sayfası: anlatımın yanı (telefonda altı)
    gameEnd: '',               // Oyun sayfası: sıradaki oyunların altı
    info: '',                  // Nasıl çalışır sayfasının sonu
  },
  h5Games: false,              // Google "H5 Games Ads" başvurusu onaylanınca true
  minGapSeconds: 180,          // Oyunlar arası tam ekran reklamlar arasındaki en kısa süre
  // 1: çocuklara uygun reklam. Siteyi çocuklar da kullanabildiği için varsayılan budur.
  ageTreatment: 1,
};

// Gönüllü ödeme (/odeme/). Bağlantı boşken sayfa kapalıdır ve hiçbir yerden bağlantı verilmez. Açmadan önce: docs/gonullu-odeme.md
export const PAY = {
  provider: 'Stripe',
  link: '',                    // Stripe ödeme bağlantısı: 'https://buy.stripe.com/…'
};

// Almanya'da § 5 DDG gereği künye (Impressum) sayfasında herkese açık görünür.
export const LEGAL = {
  owner: 'Fuat Sevinc',                 // Siteyi işleten kişinin adı soyadı ya da şirketin tam unvanı
  form: 'Einzelunternehmer',   // Hukuki biçim
  representative: '',          // Yalnızca şirketse: temsile yetkili kişi
  street: 'Weg beim Jäger 9',  // Sokak ve numara (posta kutusu olmaz)
  city: '22453 Hamburg',       // Posta kodu ve şehir: '12345 Berlin'
  country: 'Deutschland',
  email: 'f.sevinc@deutlichnetz.de', // Herkese açık e-posta adresi
  phone: '',                   // İsteğe bağlı
  register: '',                // Varsa: 'Amtsgericht Berlin, HRB 12345'
  vatId: '',                   // Varsa: USt-IdNr. ya da W-IdNr. (vergi numarası, Steuernummer, yazılmaz)
  updated: '2026-12-24',       // Gizlilik metinlerinin son güncellenme tarihi, her dilde kendi biçimiyle yazılır
};
