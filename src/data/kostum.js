// Oyuncunun tasarladığı robot: renkler, başlıklar, kıyafetler ve sırtına taktıkları. Yalnızca veri; çizimi src/engine/kostum3d.js, kuralları docs/oyuncu.md.
// Tasarım altı karakterlik bir koddur: gövde, renk, ışık, baş, kıyafet, sırt. Her karakter listedeki sıradır (0-9, a-z).
// Oyuncu robot yerine insan ya da hayvan seçtiyse üç karakter daha eklenir: karakter, ten (hayvanda tüy), saç.
// Kod kartlarda saklanır: listelere yalnızca SONA ekle, sırayı değiştirme, satır silme.
export const BODY = ['#fffafc', '#ffd9e8', '#cfe6ff', '#ffe9a8', '#c9f2d0', '#dccbff', '#ffc9a3', '#8f97ad', '#3a3d58', '#ff8a8a'];
export const TRIM = ['#0cb8ae', '#e8203f', '#ff7a1f', '#ffc91f', '#35b44a', '#1f7bff', '#7a2cf0', '#ff4fa3', '#23233a', '#b9c2d6'];
export const LIGHT = ['#3df0ff', '#7dff5a', '#ffe14a', '#ff7ad0', '#ff9a3d', '#b79bff'];
// [ad, fiyat, seviye]. Parça, oyuncu o seviyeye gelince açılır ve oyunlarda toplanan puanla alınır; gerçek para ile hiçbir şey alınmaz.
export const HEAD = [['yok', 0, 1], ['sapka', 0, 1], ['bere', 0, 1], ['kedi', 80, 2], ['parti', 100, 2], ['kulaklik', 100, 2], ['cicek', 200, 3], ['kask', 300, 4], ['korsan', 300, 4], ['buyucu', 400, 5], ['dino', 400, 5], ['kahraman', 400, 5], ['cam', 500, 6], ['migfer', 500, 6], ['tac', 800, 8], ['altin', 1000, 10],
  ['ari', 30, 2], ['ugur', 30, 2], ['panda', 60, 2], ['tavsan', 80, 3], ['kaplan', 150, 3], ['penguen', 200, 4], ['ninja', 200, 4], ['gokkusagi', 250, 5], ['kopekbaligi', 300, 5], ['neon', 400, 6], ['tekboynuz', 500, 7], ['buz', 900, 9]];
export const SUIT = [['yok', 0, 1], ['atki', 0, 1], ['forma', 100, 2], ['cizgili', 100, 2], ['tutu', 200, 3], ['mont', 300, 4], ['karin', 400, 5], ['yildizli', 400, 5], ['kahraman', 400, 5], ['uzay', 500, 6], ['zirh', 500, 6], ['altin', 1000, 10],
  ['ari', 40, 2], ['ugur', 40, 2], ['panda', 90, 2], ['tavsan', 120, 3], ['kaplan', 150, 3], ['penguen', 300, 4], ['ninja', 250, 4], ['gokkusagi', 350, 5], ['kopekbaligi', 400, 5], ['neon', 500, 6], ['tekboynuz', 600, 7], ['buz', 1000, 9]];
export const BACK = [['canta', 0, 1], ['pelerin', 200, 3], ['kalkan', 300, 4], ['kuyruk', 300, 4], ['kelebek', 300, 3], ['roket', 500, 6], ['ejderha', 800, 8],
  ['ari', 30, 2], ['ugur', 30, 2], ['tavsan', 60, 3], ['kaplan', 100, 3], ['ninja', 150, 4], ['gokkusagi', 250, 5], ['kopekbaligi', 250, 5], ['neon', 400, 6], ['tekboynuz', 500, 7], ['buz', 900, 9]];
// Karakterler bedavadır ve hep açıktır: çocuk kim olmak istediğini seçer. Çizimi src/engine/karakter3d.js
export const PEOPLE = ['kisa', 'dik', 'kivircik', 'uzun', 'atkuyruk', 'orgu', 'topuz', 'basortu', 'gozluk', 'sakal'];
// Hayvanların tüy renkleri; ten sırası listeden uzunsa başa döner.
export const ANIMALS = { kedi: ['#f29a3f', '#8d90a0', '#35313f', '#fbf3e8'], kopek: ['#c98a4b', '#f3e3c8', '#6b4630', '#8a8c98'], tavsan: ['#f4eef0', '#b99a80', '#8f8d98', '#ffc2d8'], ayi: ['#8a5a36', '#4a3226', '#d9a566', '#f5f1ea'], panda: ['#ffffff', '#f3e0c6'], tilki: ['#ee7426', '#f4f4f7', '#4b4f63'], aslan: ['#f0b64c', '#fbf0dc'], kaplan: ['#f58a22', '#f7f5f2'], maymun: ['#8b5a3a', '#4b3a36', '#d08a3c'], fil: ['#93a3bb', '#c4a6c9', '#7d8794'], koala: ['#a3a9b8', '#b79f92'], penguen: ['#27304f', '#4a86c9', '#5a4a72'], inek: ['#ffffff', '#d99a66'], ordek: ['#ffd23a', '#ffffff', '#8fd0ff'] };
export const WHO = ['robot', ...PEOPLE, ...Object.keys(ANIMALS)];
export const TEN = ['#ffd9bd', '#f2bd94', '#dfa172', '#c38353', '#9a6038', '#734528', '#54321f', '#ffe7da'], HAIR = ['#2a2029', '#4a2d1c', '#7c4a27', '#b9762f', '#f0c55c', '#d0521f', '#c9ccd6', '#ff6fb0', '#3a7bff', '#8a4bf0'];
// İnsan ve hayvanlarda ışık yerine göz rengi seçilir; sıraları LIGHT ile aynı sayıdadır.
export const EYES = ['#5b3a24', '#3f9a50', '#b5781f', '#8a5ac0', '#d0642c', '#3a86d8'];
// Seçme ekranındaki resimlerin görünüşü: ten, saç, tişört (hayvanda tasma) rengi. Seçen çocuk sonra hepsini değiştirebilir.
const CAST = { kisa: [1, 1, 5], dik: [0, 4, 2], kivircik: [5, 0, 3], uzun: [0, 3, 7], atkuyruk: [7, 5, 4], orgu: [4, 0, 6], topuz: [2, 2, 1], basortu: [1, 0, 6], gozluk: [3, 0, 1], sakal: [2, 1, 5], kedi: [0, 0, 5], kopek: [0, 0, 1], tavsan: [0, 0, 7], ayi: [0, 0, 1], panda: [0, 0, 4], tilki: [0, 0, 5], aslan: [0, 0, 1], kaplan: [0, 0, 5], maymun: [0, 0, 3], fil: [0, 0, 1], koala: [0, 0, 7], penguen: [0, 0, 1], inek: [0, 0, 4], ordek: [0, 0, 5] };
export const starter = i => { const [ten, sac, renk] = CAST[WHO[i]]; return { karakter: i, ten, sac, renk, govde: 0, isik: 0 }; };
export const PARTS = { govde: BODY, renk: TRIM, isik: LIGHT, bas: HEAD, kiyafet: SUIT, sirt: BACK, karakter: WHO, ten: TEN, sac: HAIR };
const KEYS = Object.keys(PARTS), PLAIN = '000000', digit = n => n.toString(36);
export const WORN = ['bas', 'kiyafet', 'sirt'];   // puanla alınanlar; renkler hep açıktır

export const read = code => { const c = valid(code) || PLAIN; return Object.fromEntries(KEYS.map((k, i) => [k, parseInt(c[i] || '0', 36)])); };
export const write = look => valid(KEYS.slice(0, look.karakter ? 9 : 6).map(k => digit(look[k] || 0)).join(''));
export const animal = look => !!ANIMALS[WHO[look.karakter]];
// Geçersiz ya da hiç değiştirilmemiş tasarım boş yazıdır: robot bildiğimiz maskottur.
export const valid = code => typeof code === 'string' && /^([0-9a-z]{6}|[0-9a-z]{9})$/.test(code) && code !== PLAIN && code[6] !== '0' && [...code].every((c, i) => parseInt(c, 36) < PARTS[KEYS[i]].length) ? code : '';
export const itemId = (part, n) => part[0] + digit(n);
export const known = id => typeof id === 'string' && WORN.some(p => id[0] === p[0] && id.length === 2 && PARTS[p][parseInt(id[1], 36)]);
export const price = (part, n) => PARTS[part][n]?.[1] ?? 0, level = (part, n) => PARTS[part][n]?.[2] ?? 1;
// Tasarımda henüz alınmamış parçalar, toplam fiyatları ve gereken en yüksek seviye.
export function missing(look, owned) { const ids = WORN.filter(p => price(p, look[p]) && !owned.includes(itemId(p, look[p]))); return { ids: ids.map(p => itemId(p, look[p])), cost: ids.reduce((s, p) => s + price(p, look[p]), 0), level: Math.max(1, ...ids.map(p => level(p, look[p]))) }; }
export const setLevel = look => missing(look, []).level;

// Hazır kostümler: tek dokunuşla bütün robotu giydirir. Parçaları ayrı ayrı da alınır.
const set = (id, govde, renk, isik, bas, kiyafet, sirt) => ({ id, look: { govde, renk, isik, bas: HEAD.findIndex(h => h[0] === bas), kiyafet: SUIT.findIndex(h => h[0] === kiyafet), sirt: BACK.findIndex(h => h[0] === sirt) } });
export const SETS = [
  set('kahraman', 0, 1, 2, 'kahraman', 'kahraman', 'pelerin'), set('astronot', 0, 2, 0, 'cam', 'uzay', 'roket'), set('korsan', 0, 1, 0, 'korsan', 'cizgili', 'canta'), set('itfaiyeci', 0, 1, 2, 'kask', 'mont', 'canta'),
  set('sovalye', 7, 1, 0, 'migfer', 'zirh', 'kalkan'), set('buyucu', 5, 6, 3, 'buyucu', 'yildizli', 'pelerin'), set('peri', 1, 7, 3, 'cicek', 'tutu', 'kelebek'), set('dinozor', 4, 4, 1, 'dino', 'karin', 'kuyruk'),
  set('altin', 0, 3, 2, 'altin', 'altin', 'ejderha'),
  set('ari', 3, 8, 2, 'ari', 'ari', 'ari'), set('ugur', 9, 1, 0, 'ugur', 'ugur', 'ugur'), set('panda', 0, 8, 1, 'panda', 'panda', 'canta'), set('tavsan', 1, 7, 3, 'tavsan', 'tavsan', 'tavsan'), set('kaplan', 6, 2, 2, 'kaplan', 'kaplan', 'kaplan'),
  set('penguen', 0, 2, 0, 'penguen', 'penguen', 'canta'), set('ninja', 8, 1, 4, 'ninja', 'ninja', 'ninja'), set('gokkusagi', 0, 5, 2, 'gokkusagi', 'gokkusagi', 'gokkusagi'), set('kopekbaligi', 2, 5, 0, 'kopekbaligi', 'kopekbaligi', 'kopekbaligi'),
  set('neon', 8, 8, 1, 'neon', 'neon', 'neon'), set('tekboynuz', 0, 7, 3, 'tekboynuz', 'tekboynuz', 'tekboynuz'), set('buz', 2, 9, 0, 'buz', 'buz', 'buz'),
];
