// Maskotun kayıtlı cümlelerinin dosya adı: yazının kendisinden çıkar, ayrı bir liste inmez. tools/ses/ aynı adı kullanır.
// Yazı değişirse adı da değişir; yeni kayıt yapılana kadar cihazın sesi okur.
export const SPOKEN = ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja'];
export function clipName(text) { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of text.normalize('NFC').trim().toLowerCase()) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
export const clipPath = (text, lang) => `ses/${lang}/${clipName(text)}.mp3`;
