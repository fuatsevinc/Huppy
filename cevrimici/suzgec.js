// Takma ad süzgeci. Oda, süzgeçten geçmeyen adı kimseye göstermez; oyuncu "Oyuncu 7" gibi numarasıyla görünür.
// Ad yalnızca harf, rakam, boşluk, tire ve kesme içerir; bağlantı, telefon numarası ve başka bir yerde buluşma adresi yazılamaz.
// Hiçbir liste eksiksiz değildir: yeni bir söz görülürse buraya eklenir. Kısa sözler başka adların içinde geçebildiği için yalnızca tek başına aranır.
export const LENGTH = 16, DIGITS = 4;

// Adın içinde nerede geçerse geçsin.
const INSIDE = `orospu siktir sikerim sikeyim sikis yarrak yarak pezevenk kahpe ibne gavat amcik aminako aminakoy gotver kaltak serefsiz porno
fick arschloch hurensohn wichser schlampe nutte schwuchtel missgeburt schwanz muschi kanake
fuck shit bitch cunt nigger nigga whore slut faggot asshole dickhead motherf penis vagina porn hentai rapist blowjob
putain salope encule connard batard nique bougnoule pedophil
gilipoll cabron mierda hijodeputa puta maricon pendej follar chinga
cazzo stronz vaffan puttan troia frocio minchia coglion
kanker hoer kutwijf godver flikker neuken tering
caralho porra buceta viado foder merda piranha
hitler whatsapp discord telegram snapchat instagram tiktok onlyfans
ちんこ ちんぽ まんこ うんこ くそ しね 死ね 殺す ばか あほ きもい セックス エロ`.split(/\s+/);
// Yalnızca ayrı bir sözcükse ya da adın tamamıysa.
const ALONE = `am amk aq got sik pic mal oc sg salak aptal gerizekali fahise
arsch depp sau hure spast opfer kacke sex sexy
ass dick cock cum nazi heil kkk tits boob boobs anal rape gay fag kill die kys idiot stupid stfu wtf
con conne pute bite cul pd fdp ntm
culo coño cono polla pene tonto tonta idiota
figa culo fica scemo
kut lul hoer homo
cu pau bunda pinto
dit lon cac buoi du dm dcm vcl cc ngu
insta snap http https www com`.split(/\s+/);

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g' };
// Büyük küçük harf, aksan, rakamla yazma ve harf uzatma fark etmesin. Japonca ses işaretleri korunur.
const plain = (s, leet) => { s = s.toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/đ/g, 'd').replace(/ß/g, 'ss'); return leet ? s.replace(/[0-9]/g, d => LEET[d] || d) : s; };
const short = s => s.replace(/(.)\1+/gu, '$1');
const inside = [...new Set(INSIDE.flatMap(w => [plain(w), short(plain(w))].filter((v, i) => !i || v.length > 3)))], alone = new Set(ALONE.flatMap(w => [plain(w), short(plain(w))].filter((v, i) => !i || v.length > 1)));

// Görünebilecek ad ya da ''.
export function decent(name) {
  const s = [...String(name ?? '').normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} '’-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, LENGTH).join('').trim();
  if (!/\p{L}/u.test(s) || (s.match(/\p{N}/gu) || []).length > DIGITS || /\p{M}{3}/u.test(s)) return '';
  for (const leet of [false, true]) { const p = plain(s, leet), words = p.split(/[^\p{L}\p{N}]+/u).filter(Boolean), one = words.join(''); for (const f of [v => v, short]) { if (inside.some(w => f(one).includes(w)) || alone.has(f(one)) || words.some(w => alone.has(f(w)) || alone.has(f(w).replace(/\d+$/, '')))) return ''; } }
  return s;
}
