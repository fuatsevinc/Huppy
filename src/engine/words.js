// Kelime kur: karttaki resmin adı harf taşlarıyla yazılır. Kelimeler sayfanın dilindedir (WORDS).
// Harfler carry.js ile taşınır. Dokunarak oynarken harfe dokunmak yeter, sıradaki boş yere gider.
import './carry.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './shapes.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const PICS = 'araba gemi saat mum kilit anahtar davul gitar tren roket yildiz top balon0 kasik havuc uzum limon portakal karpuz elma yumurta ordek kirpi h-balik h-ari h-kus h-inek h-kopek h-ayi h-penguen h-tavsan h-kurbaga h-orumcek h-karinca h-tavuk'.split(' ');
// PICS sırasıyla. "-": o dilde yedi harften uzun, iki kelimelik ya da resimden tek anlam çıkmayan ad.
const LISTS = {
  tr: 'ARABA TEKNE SAAT MUM KİLİT ANAHTAR DAVUL GİTAR TREN ROKET YILDIZ TOP BALON KAŞIK HAVUÇ ÜZÜM LİMON - KARPUZ ELMA YUMURTA ÖRDEK KİRPİ BALIK ARI KUŞ İNEK KÖPEK AYI PENGUEN TAVŞAN KURBAĞA ÖRÜMCEK KARINCA TAVUK',
  en: 'CAR BOAT CLOCK CANDLE LOCK KEY DRUM GUITAR TRAIN ROCKET STAR BALL BALLOON SPOON CARROT GRAPES LEMON ORANGE - APPLE EGG DUCK - FISH BEE BIRD COW DOG BEAR PENGUIN RABBIT FROG SPIDER ANT HEN',
  de: 'AUTO BOOT UHR KERZE SCHLOSS - TROMMEL GITARRE ZUG RAKETE STERN BALL BALLON LÖFFEL KAROTTE TRAUBEN ZITRONE ORANGE MELONE APFEL EI ENTE IGEL FISCH BIENE VOGEL KUH HUND BÄR PINGUIN HASE FROSCH SPINNE AMEISE HUHN',
  fr: 'VOITURE BATEAU RÉVEIL BOUGIE CADENAS CLÉ TAMBOUR GUITARE TRAIN FUSÉE ÉTOILE - BALLON - CAROTTE RAISIN CITRON ORANGE - POMME ŒUF CANARD - POISSON ABEILLE OISEAU VACHE CHIEN OURS - LAPIN - - FOURMI POULE',
  es: 'COCHE BARCO RELOJ VELA CANDADO LLAVE TAMBOR - TREN COHETE - PELOTA GLOBO CUCHARA - UVAS LIMÓN NARANJA SANDÍA MANZANA HUEVO PATO ERIZO PEZ ABEJA PÁJARO VACA PERRO OSO - CONEJO RANA ARAÑA HORMIGA GALLINA',
  it: 'AUTO BARCA SVEGLIA CANDELA - CHIAVE TAMBURO - TRENO RAZZO STELLA PALLA - - CAROTA UVA LIMONE ARANCIA ANGURIA MELA UOVO ANATRA RICCIO PESCE APE UCCELLO MUCCA CANE ORSO - - RANA RAGNO FORMICA GALLINA',
  nl: 'AUTO BOOT WEKKER KAARS SLOT SLEUTEL TROMMEL GITAAR TREIN RAKET STER BAL BALLON LEPEL WORTEL DRUIVEN CITROEN - MELOEN APPEL EI EEND EGEL VIS BIJ VOGEL KOE HOND BEER PINGUÏN KONIJN KIKKER SPIN MIER KIP',
  pt: 'CARRO BARCO RELÓGIO VELA CADEADO CHAVE TAMBOR - TREM FOGUETE ESTRELA BOLA BALÃO COLHER CENOURA UVA LIMÃO LARANJA - MAÇÃ OVO PATO OURIÇO PEIXE ABELHA PÁSSARO VACA CÃO URSO PINGUIM COELHO SAPO ARANHA FORMIGA GALINHA',
  vi: '- THUYỀN - NẾN KHÓA - TRỐNG - TÀU - SAO BÓNG - THÌA - NHO CHANH CAM - TÁO TRỨNG VỊT NHÍM CÁ ONG CHIM BÒ CHÓ GẤU - THỎ ẾCH NHỆN KIẾN GÀ',
  ja: 'くるま ふね とけい ろうそく - かぎ たいこ ギター - ロケット ほし ボール ふうせん スプーン にんじん ぶどう レモン オレンジ すいか りんご たまご あひる はりねずみ さかな はち とり うし いぬ くま ペンギン うさぎ かえる くも あり にわとり',
};
// { dil: { resim: [harfler] } }
export const WORDS = Object.fromEntries(Object.entries(LISTS).map(([l, s]) => [l, Object.fromEntries(s.normalize('NFC').split(' ').map((w, i) => [PICS[i], [...w]]).filter(([, w]) => w[0] !== '-'))]));
export const ROUNDS = 8, LONGEST = 7, EXTRA = { golge: 0, harf: 0, uzun: 2 };
const STARS = [10, 17, 22], COLORS = ['#ff4d6a', '#2f86ff', '#ffb31a', '#2bbf62', '#a259ff', '#ff7a2e', '#12b8c0', '#ff5fb0', '#7a8cff'];
GAMES.push({ id: 'words', icon: 'kelime', art: [...PICS, 'robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], front: true, modes: Object.keys(EXTRA).map(id => ({ id, stars: STARS })) });
SPRITES.push('kelime');

// Sürümün kelimeleri: uzunluğa göre sıralı listenin başı, ortası ya da sonu.
export function pool(mode, lang) {
  const all = Object.entries(WORDS[lang] || WORDS.en).map(([pic, word]) => ({ pic, word })).sort((a, b) => a.word.length - b.word.length), n = 12, from = mode === 'golge' ? 0 : mode === 'uzun' ? all.length - n : all.length - n >> 1; return all.slice(from, from + n);
}
// Sekiz kelime, kısadan uzuna. tiles: karışık harfler; kelimenin kendisi hiç hazır dizilmez.
export function newWords(mode, lang) {
  const list = pool(mode, lang), letters = [...new Set(Object.values(WORDS[lang] || WORDS.en).flat())];
  return mixed(list).slice(0, ROUNDS).sort((a, b) => a.word.length - b.word.length).map(({ pic, word }) => { const all = [...word, ...mixed(letters.filter(c => !word.includes(c))).slice(0, EXTRA[mode])]; let tiles = mixed(all); for (let i = 0; i < 60 && word.every((c, i) => tiles[i] === c); i++) tiles = mixed(all); return { pic, word, tiles }; });
}

Object.assign(Game.prototype, {
  wordsPlace() {
    const { U, W, H } = this, Q = this.words_, n = Q?.word.length || 5, m = Q?.count || n;
    if (W > H) { const s = Math.min(U * .15, W * .72 / n / 1.14), gap = Math.min(W * .66 / m, U * .15), r = Math.min(U * .062, gap * .46); return { pic: { x: W / 2, y: H * .285, s: H * .3 }, s, gap: s * 1.14, y: H * .565, tray: { y: H * .785, r, gap, row: 0, cols: m }, chips: { x: W * .44, y: H * .065 }, bot: { x: W * .085, y: H * .8, s: Math.min(U * .27, W * .15) }, hint: { x: W * .925, y: H * .775, r: U * .052 } }; }
    const long = H > W * 1.5, chips = U * (long ? .44 : .37), low = H - U * (long ? .14 : .11), bs = U * (long ? .24 : .17), cols = m > 5 ? Math.ceil(m / 2) : m, rows = Math.ceil(m / cols), gap = Math.min(W * .94 / cols, U * (long ? .2 : .15)), r = gap * .43, row = r * 2.25, ty = low - bs * .55 - r * 1.15 - row * (rows - 1) / 2, s = Math.min(U * (long ? .17 : .14), W * .95 / n / 1.1), y = ty - row * (rows - 1) / 2 - r * 1.3 - s * .62, top = chips + U * .03, ps = Math.min(W * .6, y - s * .6 - top);
    return { pic: { x: W / 2, y: (top + y - s * .6) / 2, s: ps * .94 }, s, gap: s * 1.1, y, tray: { y: ty, r, gap, row, cols }, chips: { x: W * .42, y: chips }, bot: { x: W * .13, y: low, s: bs }, hint: { x: W * .32, y: low, r: U * .06 } };
  },
  // i'inci harfin yeri
  wordsAt(i) { const P = this.wordsPlace(), n = this.words_.word.length; return { x: this.W / 2 + (i - (n - 1) / 2) * P.gap, y: P.y, s: P.s }; },
  wordsOver(p, pad = .55) { const S = this.words_, P = this.wordsPlace(); let best, d = P.gap * pad; for (let i = 0; i < S.word.length; i++) { if (S.set[i]) continue; const a = this.wordsAt(i), q = Math.abs(p.x - a.x); if (q < d && Math.abs(p.y - a.y) < a.s * (pad + .2)) { best = i; d = q; } } return best; },
  wordsNext() { return this.words_.word.findIndex((_, i) => !this.words_.set[i]); },
  wordsSpots() { const S = this.words_; return S ? [...S.things, this.wordsPlace().hint] : []; },
  wordsDeal(k) {
    const old = this.words_, lang = old?.lang || globalThis.document?.documentElement?.lang || 'tr', list = old?.list || newWords(this.mode.id, lang), q = list[k]; this.grips?.clear(); this.chosen = null;
    this.words_ = { list, lang, k, pic: q.pic, word: q.word, count: q.tiles.length, set: [], t: 0, idle: 0, wrong: 0, hints: 0, glow: null, over: 0, no: 9, won: 0, things: q.tiles.map((c, i) => ({ c, i, col: COLORS[i % COLORS.length], x: this.W / 2, y: this.H * 1.2, r: 1, on: 0, no: 9 })) }; this.wordsHome();
  },
  wordsHome() { const S = this.words_, { tray: R } = this.wordsPlace(); for (const t of S.things) { const row = t.i / R.cols | 0, n = Math.min(R.cols, S.count - row * R.cols); t.r = R.r; t.hx = this.W / 2 + (t.i % R.cols - (n - 1) / 2) * R.gap; t.hy = R.y + (R.row ? (row - (Math.ceil(S.count / R.cols) - 1) / 2) * R.row : 0); } },
  wordsTry(t, i) {
    const S = this.words_, a = this.wordsAt(i); this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; S.idle = 0; S.glow = null;
    if (S.word[i] !== t.c) { S.wrong++; S.no = 0; S.bad = i; t.no = 0; this.series = 0; this.chime(-12, .3); return; }
    S.set[i] = { t, at: S.t, x: t.x, y: t.y }; S.things = S.things.filter(o => o !== t); this.chime([0, 2, 4, 5, 7, 9, 11, 12][S.word.filter((_, i) => S.set[i]).length - 1 + (this.wordsNext() < 0 ? 1 : 0)] ?? 12, .7); if (this.wordsNext() >= 0) return;
    // Yanlışsız ve ipuçsuz üç, bir iki yanlışla iki, sonrası bir puan.
    const n = S.hints || S.wrong > 2 ? 1 : S.wrong ? 2 : 3; S.won = .001; this.gain(n, a.x, a.y - a.s); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series);
  },
  // İpucu sıradaki harfi ve yerini gösterir.
  wordsHint() { const S = this.words_, i = this.wordsNext(); if (S.glow || S.won || i < 0) return; S.hints++; S.idle = 0; S.glow = { t: S.things.find(t => t.c === S.word[i]), i, age: 0 }; this.say('pop', .6); },
  words(dt, hands) {
    this.stars = this.mode.stars; if (!this.words_) this.wordsDeal(0); const S = this.words_, P = this.wordsPlace(); S.t += dt; S.idle += dt; S.no += dt; for (const t of S.things) t.no += dt; if (S.glow && (S.glow.age += dt) > 5) S.glow = null; this.wordsHome();
    if (S.won) { S.won += dt; if (S.won > .4 && !S.cheer) { S.cheer = true; this.say('star'); this.confetti(); } if (S.won > 2.8) { if (S.k + 1 >= ROUNDS) this.finish(); else this.wordsDeal(S.k + 1); } return; }
    const near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.wordsHint(); } }
    else { const on = hands.some(h => near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.wordsHint(); } }
    if (S.t < .6) hands = [];
    for (const { thing, x, y } of this.carry(dt, hands, S.things)) { const i = this.wordsOver({ x, y }); if (i !== undefined) this.wordsTry(thing, i); if (S.won) return; }
    if (this.touch && this.chosen) { const t = this.chosen; this.chosen = null; this.wordsTry(t, this.wordsNext()); return; }
    // Kamerada harf doğru yerinin üstünde az durunca oturur; yanlış yerde bekleyince geri döner.
    if (!this.touch) for (const t of [...S.things]) { const i = this.carried(t) ? this.wordsOver(t, .42) : undefined; t.on = i === undefined || i !== t.aim ? 0 : t.on + dt; t.aim = i; if (i !== undefined && t.on > (S.word[i] === t.c ? .2 : 1)) { this.wordsTry(t, i); if (S.won) return; } }
  },

  // ---- çizim
  wordsDraw(x) {
    const S = this.words_; if (!S || this.over) return; const { U, W } = this, P = this.wordsPlace(), t = this.clock, ok = !!S.won, cam = !this.touch, held = S.things.find(o => this.carried(o)), aim = held && this.wordsOver(held), fin = (f, w = U * .008) => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    const c = P.pic, pop = clamp(S.t / .35, 0, 1), jump = ok ? Math.abs(Math.sin(t * 7)) * c.s * .07 : 0; x.save(); x.translate(c.x, c.y); x.scale(pop, pop); x.beginPath(); x.roundRect(-c.s / 2, -c.s / 2, c.s, c.s, c.s * .16); x.globalAlpha = cam ? .8 : 1; fin(ok ? '#d9ffd0' : '#fff8e6', U * .01); x.globalAlpha = 1; const z = c.s * 1.06, img = sticker(S.pic); x.translate(0, c.s * .42 - jump); x.rotate(Math.sin(t * 1.8) * .04); x.drawImage(img, -z / 2, -z / 2 - c.s * .42, z, z); x.restore();
    for (const [i, ch] of S.word.entries()) {
      const a = this.wordsAt(i), f = S.set[i], glow = S.glow?.i === i || aim === i, wag = S.bad === i && S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * a.s * .1 : 0;
      if (!f) { x.beginPath(); x.roundRect(a.x + wag - a.s / 2, a.y - a.s / 2, a.s, a.s, a.s * .2); x.fillStyle = cam || this.view?.fon ? '#1c1430b0' : '#ffffff2b'; x.fill(); x.setLineDash([a.s * .13, a.s * .12]); x.strokeStyle = glow ? '#ffcb2e' : '#ffffffd0'; x.lineWidth = U * (glow ? .012 : .007); x.stroke(); x.setLineDash([]); }
      if (!f && this.mode.id === 'golge') { x.globalAlpha = .5; letter(x, ch, a.x + wag, a.y, a.s * .68, '#fff'); x.globalAlpha = 1; }
      if (f) { const q = clamp((S.t - f.at) / .18, 0, 1), hop = ok ? Math.max(0, Math.sin(S.won * 9 - i * .7)) * a.s * .22 * clamp(2.6 - S.won, 0, 1) : 0; tile(x, f.t.c, ok ? '#2bbf62' : f.t.col, f.x + (a.x - f.x) * q, f.y + (a.y - f.y) * q - hop, a.s * .96); }
    }
    for (const o of S.things) if (!this.carried(o)) { const wag = o.no < .5 ? Math.sin(o.no * 38) * (1 - o.no * 2) * .2 : 0; if (S.glow?.t === o) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.5 + .06 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); } x.globalAlpha = ok ? .35 : 1; tile(x, o.c, o.col, o.x, o.y, o.r * 1.9, wag + Math.sin(t * 1.6 + o.i * 1.9) * .03); x.globalAlpha = 1; }
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.no < 1.2 ? 'robot-dusun' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : 'robot-tamam'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 14 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); letter(x, '?', h.x, h.y, r * 1.25, '#4b2fb8'); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    if (this.touch) this.wordsFront(x); x.restore();
  },
  // Taşınan harf kamerada elin de önündedir.
  wordsFront(x) { const S = this.words_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) tile(x, o.c, o.col, o.x, o.y, o.r * 2.15, Math.sin(this.clock * 5) * .05); },
});

const letter = (x, c, X, Y, size, color) => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(c, X, Y + size * .06); };
const tone = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
// Harf taşı: altı koyu, üstü parlak oyuncak küp.
export function tile(x, c, color, X, Y, s, a = 0) {
  const box = (y, h, f) => { x.beginPath(); x.roundRect(-s / 2, y, s, h, s * .2); x.fillStyle = f; x.fill(); };
  x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, s * .2); x.strokeStyle = INK; x.lineWidth = s * .08; x.stroke(); box(-s / 2, s, tone(color, -.28)); box(-s / 2, s * .9, color); x.beginPath(); x.roundRect(-s * .4, -s * .43, s * .8, s * .16, s * .08); x.fillStyle = '#ffffff50'; x.fill(); x.lineJoin = 'round'; letter(x, c, 0, -s * .04, s * .66, '#fff'); x.restore();
}
