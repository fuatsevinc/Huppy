// Yorum ve beğeni kuralları. Hem tarayıcı (src/scripts/yorum.js) hem sunucu (functions/api/yorum.js) aynı denetimi yapar.
export const FACES = ['bayildim', 'guzel', 'sevmedim'];
export const REASONS = ['kisisel', 'kirici', 'yasadisi', 'benim', 'baska'];
export const MIN = 3, MAX = 300;

// Görünmeyen ve yazının yönünü çeviren karakterler atılır, boşluklar teke iner.
export const clean = s => String(s).normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, c => /\s/.test(c) ? ' ' : c === '\u200d' ? c : '').replace(/\s+/g, ' ').trim();

const LINK = /https?:|www\.|\b[\p{L}\d-]+\.(?:com|net|org|info|biz|io|co|me|tv|gg|app|dev|xyz|site|online|shop|link|ly|de|tr|fr|es|it|nl|br|pt|vn|jp|uk|eu|ru)(?=$|[\s/:?,!)]|\.(?:\s|$))/iu;
// Uygunsa '', değilse sebebi: kisa, uzun, baglanti, iletisim. Adları program tanıyamaz; onları yayınlamadan önce okuyan kişi ayıklar.
export function fault(text) {
  if (!/\p{L}/u.test(text) && !/\p{Extended_Pictographic}/u.test(text) || [...text].length < MIN && !/\p{Extended_Pictographic}/u.test(text)) return 'kisa';
  if ([...text].length > MAX) return 'uzun';
  if (/@|＠/.test(text) || /(?:\p{Nd}[\s().\/+-]*){7,}/u.test(text)) return 'iletisim';
  return LINK.test(text) ? 'baglanti' : '';
}

// Yoruma eklenen tek resim ya da video. Tarayıcı bu ölçülere küçültür (src/scripts/yorum-medya.js), sunucu sınırları denetler (src/server/medya.js).
export const PHOTO = { side: 1280, bytes: 500_000 }, CLIP = { side: 854, seconds: 15, rate: 1_000_000, bytes: 2_500_000 };
