// Çiçekten Resim'in kuralları ve resimleri. Sayı, bir sırada yan yana duran çiçekleri söyler: "2 1" önce iki, sonra bir çiçek demektir.
// Kareler satır * n + sütun ile numaralanır. Durum: 0 boş, 1 çiçek, 2 taş. Ekrana bağlı değildir.
export const HUES = { r: '#ff2f4e', o: '#ff8a1f', y: '#ffd21f', w: '#fff8ee', p: '#ff7fc0', v: '#a45cff', b: '#3f8cff', k: '#5b2a86', g: '#8fe04a' };
// ad: resmin sözcüğü (lingo.js WORDS). Nokta boş karedir. Her resim yalnızca tek sıraya bakarak, tahmin etmeden çözülür (denetimi testlerde).
export const PICS = [
  ['s-tac', 'y.y.y y.y.y yyyyy yrbry yyyyy'], ['miknatis', 'ww.ww rr.rr rr.rr rrrrr .rrr.'], ['c-semsiye', '..r.. .ror. roror ..w.. .ww..'], ['elma', '..gg. .rgr. rrrrr rrrrr .rrr.'], ['roket', '..r.. .www. .wbw. rwwwr r.o.r'], ['gemi', '..w.. .ww.. www.. rrrrr .rr..'], ['ordek', '.yy.. oyy.. .yy.y .yyyy .yyy.'], ['h-balik', '..o.. .oo.o ooooo .oo.o ..o..'],
  ['havuc', '...ggg ..oogg .oooog .oooo. .ooo.. oo....'], ['uzum', '..gg.. ...g.. vvvvvv .vvvv. ..vvv. ..v...'], ['h-tavsan', '.w.w.. .p.p.. wwww.. wwwwww .wwwww .ww.ww'], ['h-fare', 'pp..pp pvvvvp .vvvv. .v..v. .vvvv. ..pp..'],
  ['yildiz', '...y... ...y... yyyyyyy .yyyyy. ..yyy.. .yy.yy. .y...y.'], ['h-kurbaga', '.g...g. ggg.ggg ggggggg g.ggg.g ggggggg .rrrrr. ..ggg..'], ['araba', '..rrr.. .rwrwr. .rwrwr. rrrrrrr yrrrrry rrrrrrr .kk.kk.'], ['h-kus', '..bb... .bbbb.. obwbb.. .bbbbb. ..bbbbb ...bb.b ..o.o..'], ['y-kelebek', 'pp...pp ppp.ppp ppykypp .ppkpp. .vvkvv. vvykyvv vv...vv'],
  ['h-ayi', 'oo....oo oooooooo .o.oo.o. .oooooo. .owwwwo. .owkkwo. .oowwoo. ..oooo..'], ['tren', '.w...... ..w.rrrr .b..rwwr .b..rwwr bbbbrrrr bbbbrrrr bbbbbbbb .kk..kk.'], ['h-tilki', 'o......o oo....oo oooooooo o.oooo.o oooooooo wwooooww .wwooww. ...kk...'], ['saat', 'yy....yy y.bbbb.y .bwwkwb. bwwwkwwb bwwkkwwb .bwwwwb. ..bbbb.. .b....b.'],
  ['h-ari', '..ww.ww.. .www.www. .www.www. ..kkkkk.. .yyyyyyy. kkkkkkkkk .yyyyyyy. ..kkkkk.. ....y....'], ['y-kabak', '....gg... ...gg.... .ooooooo. ooooooooo oo.ooo.oo ooooooooo oo.o.o.oo ooo...ooo .ooooooo.'], ['h-tavuk', '..rr..... .rwww.... yywkw.... ..wwww..w .rwwwwwww .wwwwwwww .wwwpppww ..wwwwww. ...y..y..'],
  ['roket', '....rr.... ...rrrr... ...wwww... ..wwbbww.. ..wbbbbw.. ..wwbbww.. .rwwwwwwr. rrwwwwwwrr rr.wwww.rr ...oyyo...'], ['gemi', '....w..... ....ww.... ....www... ....wwww.. .r..wwwww. .r..wwwwww .r..r..... rrrrrrrrrr .rrwrrwrr. ..rrrrrr..'], ['ordek', '...yyy.... ..yyyyy... ..ykyyy... oooyyyy... .ooyyyy... ...yyy...y .yyyyyyyyy yyyyoooyyy yyyyyyyyy. .yyyyyyy..'], ['h-balik', '....bb.... ...bbbb... ..bbbbbb.b .bbbybbybb bbkbybbyb. bbbbybbyb. .bbbybbybb ..bbbbbb.b ...bbbb... ....bb....'],
].map(([name, art]) => { const rows = art.split(' ').map(r => [...r]); return { name, n: rows.length, hue: rows.flat().map(c => c === '.' ? null : c) }; });
export const flip = p => ({ ...p, hue: p.hue.map((_, i) => p.hue[(i / p.n | 0) * p.n + p.n - 1 - i % p.n]) });

export const runs = l => { const o = []; let k = 0; for (const v of [...l, 0]) if (v === 1) k++; else if (k) { o.push(k); k = 0; } return o; };
// Sıralar: ilk n tanesi satır, sonrakiler sütun.
export const lineOf = (n, k) => Array.from({ length: n }, (_, i) => k < n ? k * n + i : i * n + k - n);
export const clues = (n, sol) => Array.from({ length: n * 2 }, (_, k) => runs(lineOf(n, k).map(i => sol[i])));
// Sıranın bilinenlere uyan bütün dizilişlerinde aynı kalan kareler. Uyan diziliş yoksa null.
export function sure(clue, line) {
  const n = line.length, all = new Array(n).fill(0), seen = [new Array(n).fill(false), new Array(n).fill(false)], cur = []; let any = false;
  const put = (i, c) => { if (i >= n) { if (c < clue.length) return; any = true; cur.forEach((v, k) => { seen[v - 1][k] = true; }); return; } if (line[i] !== 1) { cur[i] = 2; put(i + 1, c); } const w = clue[c]; if (c < clue.length && i + w <= n) { for (let k = i; k < i + w; k++) if (line[k] === 2) return; if (i + w < n && line[i + w] === 1) return; for (let k = i; k < i + w; k++) cur[k] = 1; if (i + w < n) { cur[i + w] = 2; put(i + w + 1, c + 1); } else put(n, c + 1); } };
  put(0, 0); return any ? all.map((_, k) => seen[0][k] && !seen[1][k] ? 1 : seen[1][k] && !seen[0][k] ? 2 : 0) : null;
}
// Görünen sayılardan kesin bilinen bir kare: önce çiçek, o yoksa taş. line: hangi sıraya bakınca anlaşıldığı.
export function next(n, C, set) { let stone = null; for (let k = 0; k < n * 2; k++) { const at = lineOf(n, k), l = at.map(i => set[i]), s = sure(C[k], l); if (!s) continue; for (let j = 0; j < n; j++) if (s[j] && !l[j]) { if (s[j] === 1) return { i: at[j], v: 1, line: k }; stone ||= { i: at[j], v: 2, line: k }; } } return stone; }
// Yalnızca kesin bilgilerle çözüm; bitmiyorsa null.
export function solve(n, C) { const set = new Array(n * n).fill(0); for (;;) { const m = next(n, C, set); if (!m) return set.includes(0) ? null : set; set[m.i] = m.v; } }
