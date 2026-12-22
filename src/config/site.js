// Sitenin adı, adresi, reklam ve işletme bilgileri yalnızca burada durur.
// Bir alan boşsa o özellik kapalıdır. Yayından önce: npm run yayin-kontrol

export const SITE = {
  name: 'Huppio',
  url: '',                     // 'https://alanadi.com' (alan adı alınınca)
  tagline: 'Kumanda sensin',
  description: 'Ön kameranla, ellerini oynatarak oynadığın ücretsiz tarayıcı oyunları. İndirme yok, kumanda yok.',
};

export const ADS = {
  publisherId: '',             // AdSense yayıncı kimliği: 'ca-pub-…'
  slots: { home: '', game: '' }, // AdSense panelinde açılan reklam birimi numaraları
  h5Games: false,              // Google "H5 Games Ads" başvurusu onaylanınca true
  minGapSeconds: 180,          // Oyunlar arası tam ekran reklamlar arasındaki en kısa süre
  // 1: çocuklara uygun reklam. Siteyi çocuklar da kullanabildiği için varsayılan budur.
  ageTreatment: 1,
};

// Almanya'da § 5 DDG gereği künye (Impressum) sayfasında herkese açık görünür.
export const LEGAL = {
  owner: '',                   // Siteyi işleten kişinin adı soyadı ya da şirketin tam unvanı
  representative: '',          // Yalnızca şirketse: temsile yetkili kişi
  address: '',                 // Açık posta adresi: sokak, numara, posta kodu, şehir, ülke (posta kutusu olmaz)
  email: '',                   // Herkese açık e-posta adresi
  phone: '',                   // İsteğe bağlı
  register: '',                // Varsa: 'Amtsgericht Berlin, HRB 12345'
  vatId: '',                   // Varsa: USt-IdNr. ya da W-IdNr. (vergi numarası, Steuernummer, yazılmaz)
  updated: '22 Aralık 2026',   // Gizlilik metinlerinin son güncellenme tarihi
};
