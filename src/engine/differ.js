// Farkı bul: iki resim yan yana (dik telefonda alt alta) durur, oyuncu aralarındaki farkları gösterir.
// Resimler hazır dosya değildir: dört yerin eşyaları her oyunda yeni renk ve sayılarla dizilir, sonra birkaçı ikinci resimde değiştirilir.
// Usta sürümünde ikinci resim aynadaki gibi terstir.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import './seek.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0], mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam', 'robot-uzgun'], STARS = [8, 14, 19];
GAMES.push({ id: 'differ', icon: 'fark', art: ART, front: true, modes: ['kolay', 'orta', 'zor', 'ayna'].map(id => ({ id, stars: STARS })) });
SPRITES.push('fark');

// Resmin kendi ölçüsü 140 x 100. items: resimdeki eşya sayısı, n: fark sayısı, types: kullanılan fark türleri.
export const PW = 140, PH = 100, SCENES = 4, HOLD = .6;
export const RULES = {
  kolay: { items: 9, n: 3, types: ['gone', 'color', 'swap'] },
  orta: { items: 12, n: 5, types: ['gone', 'color', 'swap', 'count', 'size'] },
  zor: { items: 20, n: 7, types: ['gone', 'color', 'swap', 'count', 'size', 'turn', 'flip'] },
  ayna: { items: 12, n: 5, types: ['gone', 'color', 'swap', 'count', 'size'] },
};
const RED = '#e5203a', YELLOW = '#ffcb2e', BLUE = '#2467f0', GREEN = '#1fa84a', PURPLE = '#6a2fd0', ORANGE = '#ff8a14', PINK = '#ff9ac8', WHITE = '#fff8ee', BRIGHT = [RED, YELLOW, BLUE, GREEN, PURPLE, ORANGE, PINK, WHITE];
// Renkleri zor ayıran çocuk da görsün diye değişen renk hep belirgin biçimde daha açık ya da daha koyudur.
export const light = c => { const n = parseInt(c.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
const TOY = ['ördek', 'ayı', 'araba', 'roket', 'gemi', 'top', 'yıldız', 'elma', 'davul'], BOT = ['robot-merhaba', 'robot-sevinc', 'robot-uyku', 'robot-uzgun'];
// Her eşya bir birim yarıçaplı alana çizilir. can: hangi farklar yakışır, c: renkleri, n: sayıları, names: yerine geçebilecek resimler.
export const KINDS = {
  toy: { can: 'gone swap size turn', names: TOY }, bot: { can: 'gone swap size', names: BOT },
  sun: { can: 'gone color size', c: [YELLOW, RED, WHITE] }, cloud: { can: 'gone color count size', c: [WHITE, '#9fb4d8'], n: [2, 3, 4] },
  house: { can: 'color count', c: [RED, BLUE, YELLOW, PURPLE, WHITE], n: [1, 2, 4] }, tree: { can: 'gone color count size', c: [GREEN, ORANGE, PINK], n: [1, 3, 5] },
  balloon: { can: 'gone color size', c: [RED, YELLOW, BLUE, PURPLE, WHITE] }, butterfly: { can: 'gone color size turn', c: BRIGHT }, mushroom: { can: 'gone color count size', c: [RED, YELLOW, PURPLE, BLUE], n: [1, 3, 5] },
  flower: { can: 'gone color count size', c: [RED, YELLOW, PURPLE, PINK, WHITE], n: [4, 6, 9] }, fish: { can: 'gone color count size flip', c: [ORANGE, YELLOW, RED, PINK, PURPLE], n: [0, 1, 3] },
  octopus: { can: 'gone color size', c: [PURPLE, ORANGE, PINK, RED] }, weed: { can: 'gone count', c: ['#23924a'], n: [2, 3, 5] }, bubbles: { can: 'gone count', c: ['#dff6ff'], n: [1, 3, 5] },
  sub: { can: 'gone color count flip', c: [YELLOW, RED, WHITE, GREEN], n: [1, 2, 3] }, crab: { can: 'gone color size', c: [RED, ORANGE, YELLOW, PURPLE] }, chest: { can: 'gone color', c: ['#a8602a', RED, YELLOW, PURPLE] }, shell: { can: 'gone color size turn', c: [PINK, WHITE, ORANGE, PURPLE] },
  planet: { can: 'gone color count size', c: [ORANGE, PINK, BLUE, GREEN, YELLOW, RED], n: [0, 1, 2] }, ufo: { can: 'gone color count size', c: [GREEN, PINK, YELLOW, PURPLE], n: [2, 3, 5] }, star: { can: 'gone color size', c: [YELLOW, PINK, ORANGE, WHITE] }, comet: { can: 'gone color size flip', c: [YELLOW, RED, WHITE, PINK] },
  flag: { can: 'gone color flip', c: BRIGHT }, dome: { can: 'color count', c: [BLUE, WHITE, RED, YELLOW], n: [1, 2, 3] }, rover: { can: 'gone color count flip', c: [WHITE, RED, YELLOW, BLUE], n: [2, 3] }, sat: { can: 'gone color turn', c: [BLUE, YELLOW, RED] },
  bus: { can: 'gone color count flip', c: [YELLOW, RED, BLUE, GREEN, WHITE], n: [1, 2, 3] }, lamp: { can: 'gone color', c: [YELLOW, '#5b5676'] }, kite: { can: 'gone color turn', c: BRIGHT },
};
// Yerler: [tür, x, y, yarıçap]. Hiçbiri ötekinin üstüne binmez, böylece bir dokunuş hep tek eşyayı gösterir.
export const THEMES = {
  bahce: [['house', 26, 47, 17], ['tree', 112, 47, 17], ['bot', 56, 60, 12], ['sun', 124, 13, 9], ['cloud', 34, 14, 11], ['balloon', 65, 24, 12], ['cloud', 92, 14, 9], ['toy', 82, 72, 10], ['mushroom', 14, 84, 8], ['flower', 36, 84, 9], ['butterfly', 85, 45, 7], ['toy', 126, 82, 10], ['flower', 104, 87, 8], ['flower', 59, 88, 7]],
  deniz: [['fish', 27, 20, 11], ['octopus', 68, 54, 14], ['bot', 22, 53, 12], ['chest', 98, 80, 12], ['sub', 112, 19, 14], ['weed', 11, 80, 12], ['weed', 128, 76, 13], ['crab', 64, 86, 9], ['fish', 70, 20, 10], ['shell', 38, 85, 8], ['fish', 104, 50, 11], ['bubbles', 45, 38, 7], ['shell', 80, 92, 6], ['bubbles', 128, 46, 7]],
  uzay: [['planet', 24, 24, 14], ['toy', 48, 52, 11], ['bot', 118, 74, 13], ['dome', 24, 77, 16], ['ufo', 66, 18, 12], ['planet', 106, 20, 11], ['flag', 92, 74, 11], ['rover', 60, 83, 12], ['sat', 78, 50, 10], ['comet', 112, 47, 9], ['star', 86, 32, 6], ['star', 14, 51, 6], ['star', 131, 28, 6], ['star', 42, 13, 5]],
  sehir: [['house', 21, 45, 17], ['house', 60, 43, 17], ['house', 103, 45, 17], ['bus', 86, 85, 13], ['toy', 50, 86, 11], ['bot', 81, 63, 9], ['cloud', 38, 13, 10], ['sun', 126, 13, 9], ['balloon', 11, 13, 9], ['tree', 130, 64, 11], ['kite', 82, 14, 9], ['lamp', 40, 65, 9], ['flower', 121, 89, 7], ['mushroom', 15, 86, 8]],
};
const make = ([kind, x, y, s], names) => { const K = KINDS[kind]; return { kind, x, y, s, c: K.c && pickOne(K.c), n: K.n && pickOne(K.n), name: K.names && names[kind].pop(), flip: K.can.includes('flip') && Math.random() < .5, turn: 0 }; };
// Bir eşyanın değişmiş hali. Fark gözle görülmeyecek kadar küçükse null döner.
export function change(o, type) {
  const K = KINDS[o.kind]; if (type === 'gone') return { gone: true, x: o.x, y: o.y, s: o.s, kind: o.kind }; if (type === 'size') return { ...o, k: .6 }; if (type === 'flip') return { ...o, flip: !o.flip }; if (type === 'turn') return { ...o, turn: pickOne([-1, 1]) * 1.1 };
  if (type === 'count') return { ...o, n: pickOne(K.n.filter(n => n !== o.n)) }; if (type === 'swap') return { ...o, name: pickOne(K.names.filter(n => n !== o.name)) };
  const c = K.c.filter(c => Math.abs(light(c) - light(o.c)) > .17); return c.length ? { ...o, c: pickOne(c) } : null;
}
export function makeScene(theme, mode) {
  const R = RULES[mode], names = { toy: mixed(TOY), bot: mixed(BOT) }, a = THEMES[theme].slice(0, R.items).map(v => make(v, names)), b = [...a], diffs = [], used = {};
  // Aynı tür fark art arda gelmesin diye önce en az kullanılan tür denenir.
  for (const i of mixed([...a.keys()])) {
    if (diffs.length === R.n) break; const types = mixed(R.types.filter(t => KINDS[a[i].kind].can.split(' ').includes(t))).sort((p, q) => (used[p] || 0) - (used[q] || 0));
    for (const type of types) { const o = change(a[i], type); if (!o || (used[type] || 0) >= Math.ceil(R.n / 2)) continue; used[type] = (used[type] || 0) + 1; diffs.push({ i, type, at: 0 }); if (Math.random() < .5) b[i] = o; else { b[i] = a[i]; a[i] = o; } break; }
  }
  return { theme, a, b, diffs, mirror: mode === 'ayna' };
}

// ---- eşya çizimleri: birim yarıçap, koyu kenar
const draw = (x, o, t) => {
  const { c, n } = o, L = .075, fin = f => { x.fillStyle = f; x.fill(); x.stroke(); }, arc = (X, Y, r, f, q = r) => { x.beginPath(); x.ellipse(X, Y, r, q, 0, 0, TAU); fin(f); }, box = (X, Y, w, h, r, f) => { x.beginPath(); x.roundRect(X, Y, w, h, r); fin(f); }, path = (f, ...p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); fin(f); }, line = (w, f, ...p) => { x.save(); x.strokeStyle = f; x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); x.restore(); }, eye = (X, Y, r = .12) => { arc(X, Y, r * 1.5, '#fff'); x.fillStyle = INK; x.beginPath(); x.arc(X, Y, r * .75, 0, TAU); x.fill(); };
  x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = L;
  ({
    sun() { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .15, q = .13; path(c, [Math.cos(a - q) * .72, Math.sin(a - q) * .72], [Math.cos(a) * 1.02, Math.sin(a) * 1.02], [Math.cos(a + q) * .72, Math.sin(a + q) * .72]); } arc(0, 0, .64, c); eye(-.22, -.08, .07); eye(.22, -.08, .07); x.beginPath(); x.arc(0, .1, .24, .3, Math.PI - .3); x.stroke(); },
    cloud() { const b = [...Array(n)].map((_, i) => [(i - (n - 1) / 2) * (1.3 / n), i % 2 ? -.22 : 0, .3 + .22 / n + (i % 2 ? .08 : 0)]); for (const pass of [0, 1]) { x.beginPath(); for (const [X, Y, r] of b) { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, TAU); } x.roundRect(-.95, .02, 1.9, .42, .2); if (pass) { x.fillStyle = c; x.fill(); } else { x.lineWidth = L * 2; x.stroke(); } } },
    house() { box(-.72, -.2, 1.44, 1.18, .05, '#fff2d6'); path(c, [-.98, -.14], [0, -.98], [.98, -.14]); box(-.16, .42, .32, .56, .04, '#8a4b2a'); const w = [[-.44, .1], [.44, .1], [-.44, .62], [.44, .62]]; for (let i = 0; i < n; i++) { const [X, Y] = w[i]; box(X - .15, Y - .13, .3, .28, .03, '#7fd4ff'); } },
    tree() { box(-.13, .3, .26, .68, .05, '#8a4b2a'); for (const pass of [0, 1]) { x.beginPath(); for (const [X, Y, r] of [[-.42, 0, .42], [.42, 0, .42], [0, -.48, .5], [0, .06, .46]]) { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, TAU); } if (pass) { x.fillStyle = c; x.fill(); } else { x.lineWidth = L * 2; x.stroke(); x.lineWidth = L; } } const at = [[0, -.55], [-.42, -.02], [.42, -.02], [-.04, .12], [.3, -.42]]; for (let i = 0; i < n; i++) arc(...at[i], .13, c === ORANGE ? YELLOW : RED); },
    balloon() { line(.05, INK, [-.28, .3], [-.18, .66]); line(.05, INK, [.28, .3], [.18, .66]); box(-.23, .64, .46, .32, .06, '#c98a4a'); x.beginPath(); x.moveTo(-.26, .42); x.bezierCurveTo(-1.05, -.1, -.75, -1, 0, -1); x.bezierCurveTo(.75, -1, 1.05, -.1, .26, .42); x.closePath(); fin(c); x.beginPath(); x.moveTo(-.1, .42); x.quadraticCurveTo(-.5, -.3, 0, -1); x.quadraticCurveTo(.5, -.3, .1, .42); x.closePath(); fin(c === WHITE ? '#bfe3ff' : '#fff8ee'); },
    butterfly() { const f = .82 + Math.sin(t * 7) * .16; for (const s of [-1, 1]) { x.save(); x.scale(s * f, 1); x.beginPath(); x.ellipse(.5, -.32, .5, .4, -.5, 0, TAU); fin(c); x.beginPath(); x.ellipse(.4, .38, .36, .3, .5, 0, TAU); fin(c); arc(.52, -.34, .15, c === WHITE ? '#bfa8ff' : '#fff'); x.restore(); line(.06, INK, [0, -.5], [s * .22, -.88]); } box(-.1, -.55, .2, 1.15, .1, INK); },
    mushroom() { box(-.26, .05, .52, .88, .18, '#fff2d6'); x.beginPath(); x.moveTo(-.95, .2); x.bezierCurveTo(-.95, -1.15, .95, -1.15, .95, .2); x.quadraticCurveTo(0, .42, -.95, .2); x.closePath(); fin(c); const at = [[0, -.42], [-.5, -.1], [.5, -.1], [-.36, -.55], [.38, -.52]]; for (let i = 0; i < n; i++) arc(...at[i], .13, '#fff'); },
    flower() { line(.12, '#23924a', [0, 0], [0, .98]); x.beginPath(); x.ellipse(.26, .66, .26, .13, -.5, 0, TAU); fin('#3fbf62'); for (let i = 0; i < n; i++) { const a = i / n * TAU - TAU / 4, r = n > 6 ? .21 : n > 4 ? .27 : .32; arc(Math.cos(a) * .47, -.22 + Math.sin(a) * .47, r, c); } arc(0, -.22, .28, c === YELLOW ? '#8a4b2a' : YELLOW); },
    fish() { const w = Math.sin(t * 5 + o.x) * .1; path(c, [-.5, 0], [-1, -.45 + w], [-.88, w], [-1, .45 + w]); path(c, [-.15, -.45], [.12, -.85], [.35, -.42]); arc(.1, 0, .74, c, .54); x.save(); x.beginPath(); x.ellipse(.1, 0, .7, .5, 0, 0, TAU); x.clip(); for (let i = 0; i < n; i++) { x.fillStyle = '#fff'; x.fillRect(.02 - i * .27, -.6, .14, 1.2); } x.restore(); eye(.48, -.12, .1); x.beginPath(); x.arc(.6, .12, .12, .4, 2.4); x.stroke(); },
    octopus() { for (let i = 0; i < 6; i++) { const X = (i - 2.5) * .28, w = Math.sin(t * 2.4 + i) * .1; for (const [f, q] of [[INK, .3], [c, .17]]) { x.save(); x.strokeStyle = f; x.lineWidth = q; x.beginPath(); x.moveTo(X * .8, .1); x.quadraticCurveTo(X * 1.2, .55, X * 1.35 + w, .84); x.stroke(); x.restore(); } } arc(0, -.3, .66, c, .62); eye(-.25, -.3, .13); eye(.25, -.3, .13); x.beginPath(); x.arc(0, -.08, .18, .3, Math.PI - .3); x.stroke(); },
    weed() { for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * (1.7 / Math.max(3, n)), h = i % 2 ? 1.45 : 1.85, w = Math.sin(t * 1.6 + i) * .1; for (const [f, q] of [[INK, .3], [i % 2 ? '#4fd07a' : c, .17]]) { x.save(); x.strokeStyle = f; x.lineWidth = q; x.beginPath(); x.moveTo(X, .95); x.bezierCurveTo(X - .3, .95 - h * .35, X + .3, .95 - h * .65, X + w, .95 - h); x.stroke(); x.restore(); } } },
    bubbles() { const at = [[0, .1, .42], [-.52, -.5, .25], [.5, -.58, .3], [-.62, .62, .2], [.62, .6, .22]]; for (let i = 0; i < n; i++) { const [X, Y, r] = at[i], v = Y + Math.sin(t * 2 + i) * .05; arc(X, v, r, c); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - r * .35, v - r * .35, r * .22, 0, TAU); x.fill(); } },
    sub() { line(.16, INK, [.1, -.4], [.1, -.92], [.34, -.92]); box(-.24, -.62, .62, .5, .1, c); path('#5b5676', [-.8, 0], [-1, -.36], [-1, .5]); arc(0, .12, .86, c, .5); for (let i = 0; i < n; i++) arc(.44 - i * .42, .08, .15, '#aee6ff'); },
    crab() { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) line(.1, INK, [s * .4, .3], [s * (.75 + i * .08), .1 + i * .28], [s * (.8 + i * .02), .3 + i * .26]); line(.12, INK, [s * .5, 0], [s * .78, -.4]); x.beginPath(); x.moveTo(s * .78, -.58); x.arc(s * .78, -.58, .26, -TAU / 4 + .5, -TAU / 4 - .5 + TAU); x.closePath(); fin(c); line(.08, INK, [s * .2, -.2], [s * .22, -.5]); eye(s * .22, -.52, .1); } arc(0, .2, .62, c, .46); x.beginPath(); x.arc(0, .16, .22, .3, Math.PI - .3); x.stroke(); },
    chest() { arc(0, -.28, .5, YELLOW, .36); arc(-.3, -.22, .16, '#fff3a8'); arc(.26, -.28, .16, RED); box(-.88, -.16, 1.76, .98, .08, c); box(-.88, .06, 1.76, .16, .02, '#ffe27a'); box(-.16, .04, .32, .36, .05, '#ffe27a'); path(c, [-.84, -.42], [-.7, -.96], [.7, -.96], [.84, -.42]); },
    shell() { x.beginPath(); x.moveTo(0, .85); x.lineTo(-.92, -.08); for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 5; x.arc(Math.cos(a + .31) * .78, -.1 + Math.sin(a + .31) * .62, .27, a - .5, a + 1.1); } x.lineTo(.92, -.08); x.closePath(); fin(c); for (const X of [-.5, 0, .5]) line(.05, INK, [0, .8], [X, -.5]); },
    planet() { arc(0, 0, .66, c); x.save(); x.beginPath(); x.arc(0, 0, .62, 0, TAU); x.clip(); x.fillStyle = '#ffffff50'; x.fillRect(-1, -.34, 2, .16); x.fillRect(-1, .14, 2, .22); x.restore(); for (let i = 0; i < n; i++) { const r = .86 + i * .14; for (const [f, q] of [[INK, .17], ['#ffe9b0', .07]]) { x.save(); x.strokeStyle = f; x.lineWidth = q; x.rotate(-.3); x.beginPath(); x.ellipse(0, 0, r, r * .3, 0, -.25, Math.PI + .25); x.stroke(); x.restore(); } } },
    ufo() { x.beginPath(); x.arc(0, -.12, .46, Math.PI, 0); x.closePath(); fin('#bff0ff'); arc(0, -.24, .17, GREEN); arc(0, .16, .96, c, .36); for (let i = 0; i < n; i++) arc((i - (n - 1) / 2) * (1.5 / Math.max(3, n)), .2, .11, Math.sin(t * 5 + i * 2) > 0 ? '#fff' : '#ffe27a'); },
    star() { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, r = i % 2 ? .46 : 1; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); fin(c); },
    comet() { path('#9fdcff', [.2, -.3], [-1, -.7], [-.7, -.2], [-1, .1], [-.62, .3], [-.8, .8], [.3, .6]); arc(.42, .16, .5, c); arc(.3, .02, .12, '#ffffffb0'); },
    flag() { const w = Math.sin(t * 3) * .08; line(.17, INK, [-.6, -.95], [-.6, .95]); line(.07, '#e9e6f7', [-.6, -.92], [-.6, .92]); x.beginPath(); x.moveTo(-.52, -.88); x.quadraticCurveTo(.1, -1.02 + w, .9, -.8); x.lineTo(.9, -.02); x.quadraticCurveTo(.1, -.2 + w, -.52, -.08); x.closePath(); fin(c); },
    dome() { x.beginPath(); x.arc(0, .5, .92, Math.PI, 0); x.closePath(); fin(c); box(-.98, .46, 1.96, .3, .08, '#cfc9e6'); line(.09, INK, [0, -.42], [0, -.85]); arc(0, -.88, .1, RED); for (let i = 0; i < n; i++) arc((i - (n - 1) / 2) * .5, .12, .17, '#ffe27a'); },
    rover() { line(.09, INK, [.34, -.1], [.34, -.7]); box(.08, -.92, .56, .3, .06, '#7fd4ff'); box(-.9, -.22, 1.7, .56, .14, c); for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * (n > 2 ? .62 : 1.1); arc(X, .48, .29, '#4a4560'); arc(X, .48, .11, '#e9e6f7'); } },
    sat() { line(.1, INK, [-.4, 0], [.4, 0]); for (const s of [-1, 1]) { box(s < 0 ? -1 : .36, -.34, .64, .68, .04, c); line(.05, INK, [s * .68, -.32], [s * .68, .32]); } box(-.28, -.42, .56, .84, .1, '#e9e6f7'); line(.07, INK, [0, -.42], [0, -.72]); arc(0, -.78, .13, RED); },
    bus() { box(-.98, -.62, 1.96, 1.1, .16, c); for (let i = 0; i < n; i++) box(-.86 + i * .44, -.44, .34, .38, .05, '#aee6ff'); box(.52, -.44, .38, .5, .05, '#dff6ff'); x.fillStyle = INK; x.fillRect(-.96, .12, 1.92, .07); arc(-.52, .5, .24, '#4a4560'); arc(.52, .5, .24, '#4a4560'); arc(-.52, .5, .09, '#e9e6f7'); arc(.52, .5, .09, '#e9e6f7'); },
    lamp() { if (c === YELLOW) { const g = x.createRadialGradient(0, -.6, .1, 0, -.6, .8); g.addColorStop(0, '#fff3a8e0'); g.addColorStop(1, '#ffe06000'); x.fillStyle = g; x.beginPath(); x.arc(0, -.6, .8, 0, TAU); x.fill(); } box(-.08, -.3, .16, 1.2, .03, '#5b5676'); box(-.26, .84, .52, .14, .04, '#5b5676'); path(c, [-.24, -.3], [-.36, -.86], [.36, -.86], [.24, -.3]); path('#5b5676', [-.44, -.84], [0, -1.02], [.44, -.84]); },
    kite() { x.save(); x.beginPath(); x.moveTo(0, .55); x.quadraticCurveTo(.3 + Math.sin(t * 2) * .1, .75, -.1, .98); x.stroke(); x.restore(); path(c, [0, -1], [.6, -.25], [0, .58], [-.6, -.25]); line(.06, INK, [0, -1], [0, .58]); line(.06, INK, [-.6, -.25], [.6, -.25]); },
  })[o.kind]();
};
export function drawItem(x, o, t) {
  if (o.gone) return; const s = o.s * (o.k || 1), low = !['sun', 'cloud', 'balloon', 'butterfly', 'fish', 'bubbles', 'planet', 'ufo', 'star', 'comet', 'sat', 'kite', 'sub'].includes(o.kind); x.save(); x.translate(o.x, o.y + (low ? o.s - s : 0));
  // Yerde duranlar olduğu yerde, havadakiler hafifçe yüzer. İki resimde aynı an aynı duruş görünür.
  if (!low) x.translate(0, Math.sin(t * 1.5 + o.x) * .8); x.rotate(o.turn + (o.kind === 'toy' || o.kind === 'bot' || !low ? Math.sin(t * 1.7 + o.y) * .035 : 0)); if (o.flip) x.scale(-1, 1); x.scale(s, s);
  if (o.name) { const q = o.kind === 'bot' ? 2.25 : 2.7; x.drawImage((o.kind === 'bot' ? sprite : sticker)(o.name), -q / 2, -q / 2, q, q); } else draw(x, o, t); x.restore();
}
// Arka planlar: iki resimde de aynıdır, oyuncuyu yanıltacak ayrıntı taşımaz.
export function backdrop(x, theme) {
  const grad = (a, b, y0 = 0, y1 = PH) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }, hill = (c, y, h, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, PH); for (let i = 0; i <= 28; i++) x.lineTo(i * 5, y + Math.sin(i * k) * h); x.lineTo(PW, PH); x.closePath(); x.fill(); };
  if (theme === 'bahce') { x.fillStyle = grad('#7cd0ff', '#dff5ff'); x.fillRect(0, 0, PW, PH); hill('#a8e08a', 50, 5, .32); hill('#7ccf62', 62, 2, .5); hill('#5fbb4c', 78, 2, .4); }
  if (theme === 'deniz') { x.fillStyle = grad('#4fc3f0', '#12588f'); x.fillRect(0, 0, PW, PH); x.fillStyle = '#ffffff16'; for (const X of [12, 50, 92]) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X + 16, 0); x.lineTo(X + 34, 86); x.lineTo(X + 4, 86); x.fill(); } hill('#d9b877', 84, 2, .5); hill('#f0d596', 90, 1.5, .4); }
  if (theme === 'uzay') { x.fillStyle = grad('#1a1450', '#4a3aa0'); x.fillRect(0, 0, PW, PH); x.fillStyle = '#ffffffa0'; for (let i = 0; i < 34; i++) { x.beginPath(); x.arc(i * 53 % PW, i * 29 % 66, .35 + i % 3 * .15, 0, TAU); x.fill(); } hill('#8f88b8', 72, 2, .45); hill('#b9b3d6', 82, 1.5, .6); }
  if (theme === 'sehir') { x.fillStyle = grad('#8fd8ff', '#ffe9c9', 0, 62); x.fillRect(0, 0, PW, PH); x.fillStyle = '#a9c4e4'; for (let i = 0; i < 9; i++) x.fillRect(i * 16, 30 - i * 37 % 12, 13, 50); x.fillStyle = '#e2dccb'; x.fillRect(0, 61, PW, 40); x.fillStyle = '#8b87a3'; x.fillRect(0, 76, PW, 24); x.fillStyle = '#ffffffb0'; for (let i = 0; i < 8; i++) x.fillRect(4 + i * 18, 97, 9, 1.4); }
}

Object.assign(Game.prototype, {
  // İki resmin yeri. Yatayda yan yana, dikeyde alt alta; dar yerde robot ve düğme yanlara geçer.
  differPlace() {
    const { U, W, H } = this, tall = H > W, long = H > W * 1.5, wide = W > H * 1.9, k = PW / PH, gap = U * .025; let w, a, b;
    if (tall) { const y = U * .39, end = H - U * (long ? .245 : .12); w = Math.min(W * .94, ((end - y - gap) / 2) * k); a = { x: W / 2 - w / 2, y }; b = { x: a.x, y: y + w / k + gap }; }
    // Yatay telefonda sağ üst köşe sürüm yazısınındır: resimler sola yaslanır, ipucu düğmesi sağa geçer.
    else { const y = H * .21, end = H * .8, all = W * (wide ? .82 : .97); w = Math.min((all - gap) / 2, (end - y) * k); a = { x: wide ? W * .015 : W / 2 - gap / 2 - w, y: y + (end - y - w / k) / 2 }; b = { x: a.x + w + gap, y: a.y }; }
    const h = w / k, low = b.y + h, side = tall && !long, r = U * .062, s = Math.min(U * .25, side ? (W - w) * .48 : (H - low) * .9);
    return { w, h, a, b, r, k: w / PW, chips: { x: tall ? W / 2 : W * .44, y: a.y - U * .06 }, bot: side ? { x: a.x / 2, y: H * .55, s } : { x: tall ? W * .14 : W * .13, y: low + s * .52, s }, hint: side ? { x: W - a.x / 2, y: H * .55 } : wide ? { x: W * .925, y: H * .5 } : { x: W * (tall ? .32 : .885), y: low + (H - low) * .5 } };
  },
  // Eşyanın iki resimdeki yeri.
  differAt(i, side) { const P = this.differPlace(), S = this.differ_, o = S.a[i], p = side ? P.b : P.a, X = side && S.mirror ? PW - o.x : o.x; return { x: p.x + X * P.k, y: p.y + o.y * P.k, r: o.s * P.k }; },
  differSpots() { return this.differ_ ? [0, 1].flatMap(side => this.differ_.a.map((_, i) => this.differAt(i, side))) : []; },
  differDeal(k) { const order = this.differ_?.order || mixed(Object.keys(THEMES)); this.differ_ = { ...makeScene(order[k], this.mode.id), order, k, t: 0, idle: 0, hints: 0, slips: 0, won: 0, on: null, hold: 0, done: false, tip: null, no: null, glow: null }; },
  differHit(p) {
    const S = this.differ_, P = this.differPlace(); if (Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.r * 1.2) return 'hint'; let best = null, near = 1.12;
    for (const side of [0, 1]) for (let i = 0; i < S.a.length; i++) { const a = this.differAt(i, side), d = Math.hypot(p.x - a.x, p.y - a.y) / Math.max(a.r, this.U * .035); if (d < near) { near = d; best = i * 2 + side; } } return best;
  },
  differHint() { const S = this.differ_, left = S.diffs.filter(d => !d.at); if (!left.length || S.glow) return; S.hints++; S.idle = 0; S.glow = { i: pickOne(left).i, t: 2.4 }; this.say('pop', .6); },
  differPick(v) {
    const S = this.differ_, i = v >> 1, d = S.diffs.find(d => d.i === i), both = [this.differAt(i, 0), this.differAt(i, 1)]; if (d?.at) return;
    if (!d) { if (S.a[i].gone) return; S.slips++; S.no = { v, t: .7 }; this.say('miss', .6); return; }
    d.at = S.t; S.idle = 0; if (S.glow?.i === i) S.glow = null; for (const p of both) this.burst(p.x, p.y, '#ffcb2e', 16, .8); this.say('catch', 1 + S.diffs.filter(d => d.at).length * .06);
    // Her resim beş puandır. Her ipucu bir, her iki yanlış bir puan götürür; bulan en az bir puan alır.
    if (S.diffs.every(d => d.at)) { S.won = .001; const P = this.differPlace(), clean = !S.hints && !S.slips; this.gain(Math.max(1, 5 - S.hints - (S.slips >> 1)), this.W / 2, P.a.y + P.h * .3); this.series = clean ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.confetti(); this.say('star'); }
  },
  differ(dt, hands) {
    this.stars = this.mode.stars; if (!this.differ_) this.differDeal(0); const S = this.differ_; S.t += dt; S.idle += dt; if (S.no && (S.no.t -= dt) <= 0) S.no = null; if (S.glow && (S.glow.t -= dt) <= 0) S.glow = null;
    if (S.won) { S.won += dt; if (S.won > 2.8) { if (S.k + 1 >= SCENES) this.finish(); else this.differDeal(S.k + 1); } return; }
    const act = v => v === 'hint' ? this.differHint() : this.differPick(v); if (S.t < .7) return;
    if (this.touch) { for (const h of hands) if (h.tap) { h.tap = false; const v = this.differHit(h.l[8]); if (v !== null) act(v); if (S.won) return; } S.tip = null; return; }
    // Kamerada parmak eşyanın üstünde kısa süre durur; aynı eşya parmak ayrılmadan ikinci kez sayılmaz.
    S.tip = hands[0] ? { x: hands[0].l[8].x, y: hands[0].l[8].y } : null; const v = S.tip ? this.differHit(S.tip) : null; if (v !== S.on) { S.on = v; S.hold = 0; S.done = false; }
    if (v === null || S.done) return; S.hold += dt; if (S.hold >= (v === 'hint' ? 1 : HOLD)) { S.done = true; S.hold = 0; act(v); }
  },

  // ---- çizim
  differDraw(x) {
    const S = this.differ_; if (!S || this.over) return; const { U } = this, P = this.differPlace(), t = this.clock, K = P.k;
    // Arka plan bir kez çizilip saklanır; kamerada yarı saydamdır, eşyalar dolu kalır.
    const key = S.theme + (P.w | 0); if (this.scenery?.key !== key) { const c = document.createElement('canvas'); c.width = Math.ceil(P.w); c.height = Math.ceil(P.h); const y = c.getContext('2d'); y.scale(K, K); backdrop(y, S.theme); this.scenery = { key, c }; }
    x.save(); x.lineJoin = x.lineCap = 'round';
    for (const side of [0, 1]) {
      const p = side ? P.b : P.a, m = U * .008, f = clamp(S.t * 3 - side * .3, 0, 1), e = 1 - (1 - f) ** 3; if (!f) continue; x.save(); x.translate(p.x + P.w / 2, p.y + P.h / 2); x.scale(.8 + .2 * e, .8 + .2 * e); x.translate(-P.w / 2, -P.h / 2);
      x.globalAlpha = e; x.strokeStyle = S.won ? '#3ed35c' : '#fff'; x.lineWidth = m * 2; x.beginPath(); x.roundRect(-m, -m, P.w + m * 2, P.h + m * 2, U * .03); x.stroke(); x.beginPath(); x.roundRect(0, 0, P.w, P.h, U * .024); x.clip();
      if (side && S.mirror) { x.translate(P.w, 0); x.scale(-1, 1); } x.globalAlpha = e * (this.touch ? 1 : .68); x.drawImage(this.scenery.c, 0, 0, P.w, P.h); x.globalAlpha = e; x.scale(K, K); for (const o of side ? S.b : S.a) drawItem(x, o, t); x.restore();
    }
    const ringAt = (p, r, c, w, from = 0, to = 1) => { for (const [k, q] of [[INK, w * 1.8], [c, w]]) { x.strokeStyle = k; x.lineWidth = q; x.beginPath(); x.arc(p.x, p.y, r, -TAU / 4 + TAU * from, -TAU / 4 + TAU * to); x.stroke(); } };
    for (const side of [0, 1]) {
      for (const d of S.diffs) if (d.at) { const p = this.differAt(d.i, side), f = clamp((S.t - d.at) * 4, 0, 1); ringAt(p, Math.max(p.r, U * .035) * (1.1 + (1 - f) * .5), '#7dff9b', U * .008, 0, f); }
      if (S.glow) { const p = this.differAt(S.glow.i, side); ringAt(p, p.r * (1.35 + .15 * Math.sin(t * 8)), '#ffcb2e', U * .01); }
    }
    if (S.no) { const p = this.differAt(S.no.v >> 1, S.no.v & 1), r = U * .026; x.globalAlpha = clamp(S.no.t * 3, 0, 1); for (const [c, w] of [['#fff', .02], ['#e5203a', .011]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(p.x - r, p.y - r); x.lineTo(p.x + r, p.y + r); x.moveTo(p.x + r, p.y - r); x.lineTo(p.x - r, p.y + r); x.stroke(); } x.globalAlpha = 1; }
    // Kaç fark var, kaçı bulundu; altındaki küçük çizgiler kaçıncı resimde olduğunu gösterir.
    const found = S.diffs.filter(d => d.at).length, n = S.diffs.length; for (let i = 0; i < n; i++) { const X = P.chips.x + (i - (n - 1) / 2) * U * .058, r = U * (i === found - 1 && S.idle < .3 ? .026 : .02); x.fillStyle = i < found ? '#3ed35c' : '#fff'; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.arc(X, P.chips.y, r, 0, TAU); x.fill(); x.stroke(); if (i < found) { x.strokeStyle = '#fff'; x.lineWidth = U * .007; x.beginPath(); x.moveTo(X - r * .45, P.chips.y); x.lineTo(X - r * .1, P.chips.y + r * .38); x.lineTo(X + r * .5, P.chips.y - r * .4); x.stroke(); } }
    for (let i = 0; i < SCENES; i++) { x.fillStyle = i < S.k || i === S.k && S.won ? '#ffd84d' : i === S.k ? '#fff' : '#ffffff60'; x.beginPath(); x.roundRect(P.chips.x + (i - SCENES / 2) * U * .045 + U * .005, P.chips.y + U * .029, U * .035, U * .007, U * .003); x.fill(); }
    const b = P.bot, mood = S.won ? 'robot-sevinc' : S.no ? 'robot-uzgun' : S.idle > 25 ? 'robot-uyku' : S.t < 1.8 ? 'robot-merhaba' : found && S.idle < 1.5 ? 'robot-tamam' : 'robot-dusun'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: S.won ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!S.won) { const p = P.hint, r = P.r * (S.idle > 15 ? 1 + .08 * Math.sin(t * 6) : 1); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = U * .007; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill(); x.stroke(); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', p.x, p.y + r * .08); }
    x.restore();
  },
  // Bekleme halkası elin de önündedir.
  differFront(x) { const S = this.differ_, { U } = this; if (!S?.tip || S.won || S.on === null || S.hold < .08) return; const f = clamp(S.hold / (S.on === 'hint' ? 1 : HOLD), 0, 1); x.save(); x.lineCap = 'round'; for (const [c, w] of [[INK, .016], ['#fff', .01]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(S.tip.x, S.tip.y, U * .042, -TAU / 4, -TAU / 4 + TAU * f); x.stroke(); } x.restore(); },
});
