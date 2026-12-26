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

// Sponsorlarımız sayfası: w × h, duvarda kaplanan kare sayısı. Logo izni alınınca logo: '/sponsor-logo/ad.svg' eklenir (docs/sponsorlar.md). bg: logonun kendi zemini renkliyse kutunun rengi.
export const SPONSORS = [
  { name: 'Sarebaby', url: 'https://sarebaby.com/', w: 3, h: 3, logo: '/sponsor-logo/sarebaby-kare.png' },
  { name: 'Emir Motors', url: 'https://dijitap.online/v/emir-motors', w: 4, h: 2, logo: '/sponsor-logo/emir-motors.webp', bg: '#10100e' },
];

// Sponsor alanının fiyatı: bir karenin bir yılı kaç euro, örnek alanlar [w, h]. year: 0 olursa fiyat bölümü görünmez. Gerekçe: docs/sponsorlar.md
export const SPONSOR_PRICE = { year: 25, sizes: [[2, 2], [4, 2], [6, 3]] };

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
  updated: '2026-12-26',       // Gizlilik metinlerinin son güncellenme tarihi, her dilde kendi biçimiyle yazılır
};
