// Robot sapanı'nın yolculuğu: otuz bölüm, üç yer (çayır, rüzgârlı güz, ay). Çoğu bölüm yeni bir blok, robot ya da kuvvet getirir; her yerin sonunda dev yıldız uyur.
// Can yoktur: robotlar bitince aynı bölüm bir robot fazlasıyla yeniden kurulur, böylece her bölüm geçilebilir. Yıldız sayısı atış sayısından gelir.
import { T, fill } from '../i18n/oyun.js';
import { Game } from './games.js';
import { REST } from './sling.js';
import { mapDraw, mapStep, star } from './trip-map.js';
// ---- bölümler. Kutu: [orta x, alt, en, boy, tür]; yıldız: [x, alt, tür]. Alt, yerden yüksekliktir.
// Kutu türü: c cam, y yay, b buz (kayar), t taş (ağır), k konfeti kutusu (patlayıp iter), r havada duran raf, m inip çıkan kalkan ([..., 'm', yol, hız]).
// Yıldız türü: b balona bağlı, m balonuyla inip çıkan, s balonuyla yana giden, d dev (can kadar dokunuş ister).
// g: yer çekimi, wind: robotu iten rüzgâr, ports: iki geçit, wells: robotu çeken küreler [x, yükseklik, güç]. more: fazladan gelen robot. par: üç yıldızlık atış.
export const cube = (x, y, s = .8, k) => [x, y, s, s, k], gate = (x, y, span = 1.5, h = 1.2, k) => [[x - span / 2, y, .36, h, k], [x + span / 2, y, .36, h, k], [x, y + h, span + .7, .3, k]];
const L = (hint, par, bots, blocks, stars, more) => ({ hint, par, bots, blocks, stars, ...more }), MOON = { g: 4 };
export const TRIP = [
  L(1, 1, 'nnn', [cube(8.6, 0, 1), cube(8.6, 1, .8)], [[8.6, 1.8]]),
  L(2, 2, 'nnnn', gate(8.4, 0), [[8.4, 1.5], [10.9, 2.2, 'b']]),
  L(3, 2, 'nnnn', [[9.6, 0, 3.6, .5, 'r'], cube(8.5, .5, .8, 'b'), cube(9.4, .5, .8, 'b'), cube(8.95, 1.3, .8, 'b')], [[10.3, .5], [8.95, 2.1]]),
  L(4, 2, 'uun', [cube(9.9, 0)], [[8.4, 2.9, 'b'], [9.9, 2.0, 'b'], [9.9, .8], [11.4, 1.4, 'b']]),
  L(5, 2, 'nnnn', [[8, 0, .36, 2.1, 'c'], [9, 0, .36, 2.1, 'c'], [8.5, 2.1, 1.5, .3], cube(11.3, 0)], [[8.5, 2.4], [10.1, 0], [11.3, .8]]),
  L(6, 2, 'rrrn', [[8.2, 0, 1, 1.7], [9.9, 0, .4, 2.4, 'c'], cube(11.5, 0), cube(11.5, .8), cube(11.5, 1.6)], [[9.05, 0], [10.7, 0], [11.5, 2.4]]),
  L(7, 1, 'nnn', [cube(9.6, 0, .8, 'k'), cube(8.7, 0), cube(10.5, 0), [9.6, .8, 2.7, .3]], [[8.9, 1.1], [10.3, 1.1], [11.4, 0]]),
  L(8, 3, 'nnnnn', [[7.9, 0, 1.8, .6, 'y'], [9.6, 0, .5, 1.9], [11.1, 2.1, 2.2, .3, 'r']], [[11.1, 2.4], [10.6, 0]]),
  L(9, 2, 'nunn', [...gate(10.3, 0, 1.6, 1.1)], [[8.3, 1.2, 'm'], [10.3, 0], [10.3, 3.0, 'm']]),
  L(10, 3, 'nurnn', [cube(8.3, 0), cube(8.3, .8), [10.3, 0, 2.6, .9], cube(12, 0, .7, 'k')], [[10.3, .9, 'd'], [8.3, 1.6]]),
  L(11, 2, 'nnnnn', [cube(8.6, 0), cube(8.6, .8), cube(11.5, 0), cube(11.5, .8, .7)], [[8.6, 1.6], [10.4, 2.6, 'b'], [11.5, 1.5]], { wind: -3 }),
  L(12, 1, 'gggn', [[8.4, 0, .6, 2, 't'], [10.3, 0, .6, 2, 't'], [9.35, 2, 2.8, .3], [11.9, 0, .7, 1.4, 't']], [[9.35, 0], [9.35, 2.3], [11.9, 1.4]], { more: 'g' }),
  L(18, 3, 'nunnn', [[9.3, 2.3, 2.6, .3, 'r'], cube(9, 2.6, .7), [11.9, 1.2, 1.3, .3, 'r']], [[9.3, 0], [9.9, 2.6], [11.9, 1.5]]),
  L(11, 2, 'uuun', [cube(8.2, 0, .8, 'b')], [[8.2, .8], [9.5, 3.2, 'b'], [10.5, 2.1, 'b'], [11.5, 1.0, 'b'], [11.8, 3.2, 'b']], { wind: 3 }),
  L(13, 2, 'kkn', [...gate(8.8, 0, 1.3, 1), [11, 0, .36, 1.5], [12, 0, .36, 1.5], [11.5, 1.5, 1.6, .3]], [[8.8, 0], [8.8, 1.3], [11.5, 0], [11.5, 1.8]], { more: 'k' }),
  L(14, 2, 'nrnnn', [[8.2, .3, .3, 1.7, 'm', 1.2, 1], cube(10.2, 0), cube(10.2, .8)], [[10.2, 1.6], [11.5, 0]]),
  L(12, 3, 'grgn', [[7.9, 0, .36, 1.9, 'c'], [9.1, 0, .7, 1.5, 't'], [10.9, 0, .7, 1.5, 't'], [10, 1.5, 2.6, .3, 'c'], cube(10, 1.8, .7, 'c')], [[10, 0], [10, 2.5], [12.1, 0]], { more: 'g' }),
  L(7, 1, 'nnnn', [cube(8.2, 0, .8, 'k'), cube(10, 0, .8, 'k'), [11.7, 0, .7, 1.7, 't'], cube(8.2, .8), cube(10, .8)], [[9.1, 0], [10.85, 0], [10, 1.6], [11.7, 1.7]]),
  L(9, 3, 'nuknn', [[9.4, 1.4, 3.2, .3, 'r'], cube(8.6, 1.7, .8, 'b'), cube(9.5, 1.7, .8, 'b')], [[10.4, 1.7], [9.05, 3.4, 'm'], [9.4, 0], [11.9, 1, 'm']], { wind: -2.5, more: 'k' }),
  L(10, 3, 'nukrgnn', [[8.1, 0, .5, 2.2, 't'], [10.9, 0, 1.9, 1.1, 't'], [9.4, 0, .5, 2, 't'], cube(12.3, 0, .6, 'k')], [[10.9, 1.1, 'd', 4], [8.1, 2.2], [8.75, 0]], { wind: -2, more: 'g' }),
  L(15, 2, 'nnn', [[9, 0, .8, 3, 't'], cube(11.2, 0), cube(11.2, .8)], [[9, 3], [11.2, 1.6]], MOON),
  L(16, 2, 'nnnnn', [[9, 0, .5, 5, 'r'], [12.7, 0, .3, 5, 'r'], [10.9, 0, 1.2, 1]], [[10.9, 1], [11.8, 3.3, 'b']], { ...MOON, ports: [[7.4, 2.6], [10, 3.6]] }),
  L(18, 2, 'gunn', [[8.3, 0, .36, 1.6], [9.7, 0, .36, 1.6], [9, 1.6, 2, .3], [8.5, 1.9, .36, 1.3], [9.5, 1.9, .36, 1.3], [9, 3.2, 1.6, .3]], [[9, 0], [9, 1.9], [9, 3.5], [11.3, 2.6, 'b']], MOON),
  L(17, 2, 'nnnnn', [[9.3, 0, .5, 2.4, 'r'], [12.7, 0, .3, 4.4, 'r'], cube(11.2, 0, .7)], [[11.2, .7], [11.6, 2.4, 'b']], { ...MOON, wells: [[10.3, 2.3, 7]] }),
  L(16, 3, 'nrnnn', [[8.9, 0, .5, 5, 'r'], [12.7, 0, .3, 5, 'r'], [10.4, 0, .8, 1, 't'], [11.7, 0, .8, 1, 't']], [[10.4, 1], [11.7, 1], [11.4, 3.3, 's']], { ...MOON, ports: [[7.4, 3.4], [9.9, 3.5]] }),
  L(8, 3, 'nununn', [[7.7, 0, 1.4, .6, 'y'], [9.4, 0, 1.4, .6, 'y'], [11.1, 0, 1.4, .6, 'y'], [8.55, 0, .3, 1.6, 'c'], [10.25, 0, .3, 1.6, 'c']], [[8.5, 3.6, 'b'], [10.2, 2.7, 'b'], [12.2, 1.6, 'b']], MOON),
  L(13, 3, 'kknnn', [[8.4, 1.3, 1.9, .3, 'r'], [10.9, 2.5, 1.9, .3, 'r'], cube(8.4, 1.6, .7), cube(10.9, 2.8, .7, 'k')], [[8.4, 0], [9.1, 1.6], [10.2, 2.8], [11.6, 2.8], [10.9, 0]], { ...MOON, more: 'k' }),
  L(17, 3, 'nrunnn', [[9.4, 0, .5, 1.9, 't'], [12.7, 0, .3, 4.6, 'r'], [8.3, .4, .3, 1.5, 'm', 1.4, .9]], [[10.6, 0], [9.4, 1.9], [11.2, 3.1, 's']], { ...MOON, wells: [[10.7, 1.5, 6]] }),
  L(18, 3, 'gkurnn', [...gate(8.3, 0, 1.3, 1.1, 't'), ...gate(11, 0, 1.5, 1.1, 't'), ...gate(11, 1.4, 1.1, 1, 'c'), [9.7, 0, .5, 2.6, 't']], [[8.3, 0], [8.3, 1.4], [11, 0], [11, 1.4], [11, 2.7]], { ...MOON, more: 'k' }),
  L(10, 4, 'nkgurknk', [[10.5, 0, 2.2, 1, 't'], [8.3, .4, .3, 1.4, 'm', 1.5, .8], [12.7, 0, .3, 4.6, 'r']], [[10.5, 1, 'd', 4], [7.5, 3.9, 'b']], { ...MOON, wells: [[9, 4.4, 3]], more: 'k' }),
];

const TAU = Math.PI * 2, PAGE10 = 10, INK = '#1c1430', KEY = 'sapan-yolculuk', TONES = ['#37b24d', '#d9772b', '#5b62c9'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sum = a => a.reduce((p, q) => p + q, 0), word = (n, v) => v ? fill(T.slingWords[n], v) : T.slingWords[n];
// Yenilen denemeler bölümü yumuşatır: önce kalkan ve rüzgâr yavaşlar, üçüncüden sonra kalkan kalkar, balonlar durur, dev yıldız daha çabuk uyanır.
export const eased = (L, k) => !k ? L : { ...L, wind: k > 2 ? 0 : (L.wind || 0) * (1 - .25 * k), blocks: L.blocks.filter(b => b[4] !== 'm' || k < 3).map(b => b[4] === 'm' ? [...b.slice(0, 6), b[6] * (1 - .2 * k)] : b), stars: L.stars.map(([x, y, t, hp]) => [x, y, k > 2 && 'ms'.includes(t || '-') ? 'b' : t, t === 'd' ? Math.max(2, (hp || 3) - k) : hp]) };
export const tripLoad = () => { try { const a = JSON.parse(localStorage.getItem(KEY)), n = a?.stars?.length; if (Array.isArray(a?.stars) && Array.isArray(a.pts) && a.pts.length === n && n <= TRIP.length && a.stars.every(s => s > 0 && s < 4) && a.pts.every(p => Number.isInteger(p) && p >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return { stars: [], pts: [] }; };
const keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* depo kapalı, yolculuk yine oynanır */ } };
// Bekleyen robotların yeri: kalabalık sıra sıkışır.
export const waitX = (i, n, x = REST.x) => x - .95 - i * Math.min(.62, 2.9 / Math.max(1, n - 1));

Object.assign(Game.prototype, {
  slingTripStart() { const save = this.slingSave ||= tripLoad(), n = Math.min(save.stars.length, TRIP.length - 1); this.slingLoad(n); const S = this.sling_; if (save.stars.length) { Object.assign(S, { phase: 'harita', page: n / PAGE10 | 0, pick: null, hold: 0 }); this.score = sum(save.pts); } return S; },
  slingBase(n) { const a = (this.slingSave ||= tripLoad()).pts; return sum(a) - (a[n] || 0); },
  slingMap(dt, hands) { const S = this.sling_, n = mapStep(this, S, dt, hands.filter(h => !h.lost).map(h => ({ ...h.l[8], tap: h.tap })), Math.min(TRIP.length, this.slingSave.stars.length + 1), TRIP.length); if (n !== null) this.slingLoad(n); },
  // Atış sayısı üç yıldızlık sayıyı aşmadıysa üç, bir iki fazlasıysa iki, yoksa bir yıldız.
  slingWon() {
    const S = this.sling_, a = this.slingSave, used = S.L.bots.length + S.extra - S.queue.length, got = S.got = S.tries ? 1 : used <= S.L.par ? 3 : used <= S.L.par + 2 ? 2 : 1; this.gain(got * 5, this.W / 2, this.H * .5); const pts = this.score - S.base;
    a.stars[S.at] = Math.max(a.stars[S.at] || 0, got); a.pts[S.at] = Math.max(a.pts[S.at] || 0, pts); keep(a); this.score = sum(a.pts); this.say('level');
  },
  // Bekleyen robota dokununca ya da onun üstünde çimdikleyince sapandakiyle yer değiştirir.
  slingSwap(p) { const S = this.sling_, V = this.slingView(), n = S.queue.length - 1, i = S.queue.slice(1).findIndex((_, i) => { const c = V.px({ x: waitX(i, n), y: -.29 }); return Math.hypot(c.x - p.x, c.y - p.y) < Math.max(V.s * .34, 26 * this.U / 600); }); if (i < 0 || S.queue[i + 1] === S.queue[0]) return false; [S.queue[0], S.queue[i + 1]] = [S.queue[i + 1], S.queue[0]]; S.aim = null; S.pull = { x: 0, y: 0 }; S.t = 0; this.say('whoosh', .7); return true; },

  // ---- çizim
  slingText(x, t, X, Y, z, c = '#fff', max = this.W * .9) { const font = () => { x.font = `700 ${z}px Rubik,system-ui,sans-serif`; }; font(); const w = x.measureText(t).width; if (w > max) { z *= max / w; font(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); },
  // Rüzgâr çizgileri ve dev yıldızın kalan canı. Oyun birimiyle çizilir.
  slingAir(x, S, t) {
    const w = S.w; x.lineCap = 'round'; if (w.wind) for (let n = 0; n < 11; n++) { const q = ((n * .61 + t * Math.sign(w.wind) * (.25 + Math.abs(w.wind) * .05)) % 1 + 1) % 1, y = -.6 - 4.6 * ((n * .37) % 1), X = q * 14 - .5, l = .6 + .8 * ((n * .71) % 1); x.globalAlpha = .55 * Math.sin(q * Math.PI); x.strokeStyle = '#fff'; x.lineWidth = .045; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + l * .4, y - .12, X + l * .7, y + .12, X + l, y); x.stroke(); } x.globalAlpha = 1;
    for (const b of w.bodies) if (b.dev) for (let i = 0; i < b.full; i++) star(x, b.x + (i - (b.full - 1) / 2) * .34, b.y - b.r - .42, .15, i < b.full - b.hp);
  },
  // Düz çizim: üç boyutlu sahne açılamazsa yeni parçalar böyle görünür.
  slingFlat(x, b, t) {
    if (b.air) { x.strokeStyle = '#ffffffc0'; x.lineWidth = .03; x.beginPath(); x.moveTo(b.x, b.y - .3); x.lineTo(b.x, b.y - .75); x.stroke(); x.beginPath(); x.ellipse(b.x, b.y - 1.15, .36, .42, 0, 0, TAU); x.fillStyle = '#ff5a7a'; x.fill(); x.strokeStyle = INK; x.lineWidth = .04; x.stroke(); return; }
    const c = b.buz ? '#bfeaffd0' : b.taş ? '#8d8a94' : b.konfeti ? '#ff4f9a' : b.type === 'kalkan' ? '#ffb02e' : '#6b5a9e'; x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); x.roundRect(-b.hw + .02, -b.hh + .02, b.hw * 2 - .04, b.hh * 2 - .04, .07); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = .05; x.stroke(); if (b.konfeti) star(x, 0, 0, b.hw * .6); x.restore();
  },
  slingHoles(x, S, t) { for (const q of S.w.ports) { for (const [r, c] of [[.6, '#7a3cff'], [.45, '#33d6ff'], [.28, '#eafcff']]) { x.beginPath(); x.ellipse(q.x, q.y, r * .6, r, 0, 0, TAU); x.strokeStyle = c; x.lineWidth = .1; x.stroke(); } } for (const q of S.w.wells) { x.beginPath(); x.arc(q.x, q.y, .5, 0, TAU); x.fillStyle = '#6a4bd0'; x.fill(); x.strokeStyle = '#b9a4ff80'; x.lineWidth = .04; for (const r of [.9, 1.4]) { x.beginPath(); x.arc(q.x, q.y, r - (t * .4 % .4), 0, TAU); x.stroke(); } } },
  slingMapDraw(x) { mapDraw(this, x, this.sling_, { open: Math.min(TRIP.length, this.slingSave.stars.length + 1), stars: this.slingSave.stars, tones: TONES, ask: word(1) }); },
  slingTripTop(x, S, tall, Y) {
    const { U, W, H } = this; if (S.phase === 'bitti') { const end = S.at + 1, k = Math.min(1, S.t * 4), Y0 = H * (tall ? .33 : .36); this.slingText(x, word(end === TRIP.length ? 5 : end === 10 ? 3 : end === 20 ? 4 : 2), W / 2, Y0, U * .1 * k, '#ffcb2e', W * .86); for (let n = 0; n < 3; n++) { const p = clamp((S.t - .25 - n * .22) * 4, 0, 1); star(x, W / 2 + (n - 1) * U * .17, Y0 + U * (n === 1 ? .16 : .14), U * .07 * (n < S.got ? .7 + .3 * p + .35 * Math.sin(p * Math.PI) : .8), n < S.got && p > 0); } return; }
    const Y1 = tall ? Math.max(H * .3, Y + U * .16) : H * .22; if (S.fresh < 4.6 && S.phase !== 'olmadı') { x.globalAlpha = Math.min(1, (4.6 - S.fresh) * 2); this.slingText(x, `${word(0, { n: S.at + 1 })}: ${word(5 + S.L.hint)}`, tall ? W / 2 : W * .435, Y1, U * (tall ? .05 : .046), '#fff', tall ? W * .92 : W * .47); x.globalAlpha = 1; }
    // Üç yıldız için kaç atış gerektiği ve kaç atış yapıldığı.
    else if (!S.tries && S.phase !== 'olmadı') { const used = S.L.bots.length - S.queue.length, X = this.slingRow() - U * .05, Y2 = Y + U * .075, on = used <= S.L.par ? 3 : used <= S.L.par + 2 ? 2 : 1; for (let n = 0; n < 3; n++) star(x, X + n * U * .046, Y2, U * .021, n < on); this.slingText(x, `${used}/${S.L.par}`, X + U * .175, Y2 + U * .002, U * .04, used <= S.L.par ? '#ffe27a' : '#ffffffc0'); }
  },
});
