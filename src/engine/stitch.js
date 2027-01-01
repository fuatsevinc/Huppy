// Yıldız Terzisi: tek çizgi bulmacası. Robot yıldızdan yıldıza uçup arkasında ışıklı ip bırakır; her yol bir kez dikilir, ip hiç kesilmez.
// Kurallar ve şekiller stitch-rules.js'te, gece göğü stitch3d.js'tedir; sahne açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import './pour.js';   // geri ve ipucu resimleri
import { boardText } from './checkers.js';
import { WORDS } from './lingo.js';
import { FIGURES, back, begin, done, exits, go, good, here, stuck } from './stitch-rules.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FLY = .28, LAST = 3.4, AGAIN = .9, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pixel = (W, H) => Math.max(W, H) / 844;
// Kelime listesinde olmayan iki ad.
export const MORE = { fr: { balon0: 'ballon' }, ja: { kilit: 'なんきんじょう' } };
export const ROUND = 4, FULL = 30, LEAST = 10, HUES = ['#ffd23c', '#ff6fae', '#4fe0ff', '#8dff7a', '#ff9a3c', '#b69bff'];
// tip: bu kadar saniye kımıldanmazsa yol kendiliğinden gösterilir (puan götürmez). first: başlanacak yıldızlar baştan parlar.
const MODES = { kolay: { first: true, tip: 7, stars: [60, 90, 115] }, orta: { tip: 20, stars: [60, 90, 115] }, zor: { tip: 1e9, stars: [60, 90, 115] } };
GAMES.push({ id: 'stitch', icon: 'makara', art: ['robot-sevinc', 'robot-merhaba', ...new Set(Object.values(FIGURES).flatMap(l => l.map(f => f.name)))], glass: true, load: root => import('./stitch3d.js').then(m => m.open(root)), modes: Object.entries(MODES).map(([id, m]) => ({ id, stars: m.stars })) });
SPRITES.push('makara');

Object.assign(Game.prototype, {
  // Bir turda dört şekil gelir; en az yollu olan önce, en çok yollu olan sonda.
  stitchStart(rnd = Math.random) { const l = [...(FIGURES[this.mode?.id] || FIGURES.kolay)]; for (let i = l.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } this.stitch_ = { list: l.slice(0, ROUND).sort((a, b) => a.links.length - b.links.length), stage: -1, got: 0, t: 0, no: 9, word: 0 }; this.stitchNew(); },
  stitchNew() { const Q = this.stitch_; Q.stage++; Object.assign(Q, { f: Q.list[Q.stage], S: begin(), phase: 'oyna', pt: 0, slips: 0, idle: 0, hint: null, over: null, stay: null, dwell: 0, press: false, pad: null, moveT: 9, from: null, sad: 0, prize: 0 }); },
  // s: şeklin bir biriminin boyu (şekil 10 birimdir). Yan ekranda düğmeler solda, şekil ortada.
  stitchPlace() {
    const { U, W, H } = this, px = pixel(W, H), cam = !this.touch, wide = W > H, r = Math.max(U * .062, 23 * px); let s, X, Y, keys, text, dots;
    if (wide) { const y0 = H * .235, y1 = H * (cam ? .845 : .95); s = Math.min((y1 - y0) / 10.2, W * .052); X = W * .5; Y = (y0 + y1) / 2; text = { x: W * .375, y: H * .135, z: H * .056, w: W * .37, lines: 2 }; dots = { x: W * .375, y: H * .035, r: H * .0115 }; keys = [{ k: 'geri', x: W * .1, y: H * .5, r }, { k: 'ipucu', x: W * .1, y: H * .5 + r * 2.7, r }]; }
    else { const slim = H > W * 1.9, y0 = U * (slim ? .6 : .56), low = H - U * (cam ? .29 : .05), ky = low - r * 1.1, y1 = ky - r * 1.5; s = Math.min((y1 - y0) / 10.2, W * .089); X = W * .5; Y = (y0 + y1) / 2; text = slim ? { x: W * .5, y: U * .43, z: U * .056, w: W * .94, lines: 1 } : { x: W * .4, y: U * .41, z: U * .05, w: W * .74, lines: 2 }; dots = { x: text.x, y: U * (slim ? .5 : .5), r: U * .0115 }; keys = [{ k: 'geri', x: W * .5 - r * 1.5, y: ky, r }, { k: 'ipucu', x: W * .5 + r * 1.5, y: ky, r }]; }
    return { s, X, Y, r: s * .98, keys, text, dots, wide, cam };
  },
  stitchAt(i, P = this.stitchPlace(), f = this.stitch_.f) { const a = f.at[i]; return { x: P.X + (a[0] - 5) * P.s, y: P.Y + (a[1] - 5) * P.s }; },
  // Gidilebilen yıldızlar: başta hepsi, sonra dikilmemiş yolun ucu ve geri dönmek için bir önceki yıldız.
  stitchCan() { const { f, S, phase } = this.stitch_; if (phase !== 'oyna') return []; if (!S.path.length) return f.at.map((_, i) => i); const l = exits(f, S).map(e => e.to), p = S.path.at(-2); return p !== undefined && !l.includes(p) ? [...l, p] : l; },
  stitchSpots() { const Q = this.stitch_; if (!Q || Q.phase !== 'oyna') return []; const P = this.stitchPlace(); return [...this.stitchCan().map(i => ({ id: i, ...this.stitchAt(i, P), r: P.r })), ...P.keys.map(k => ({ id: k.k, x: k.x, y: k.y, r: k.r * 1.2 }))]; },
  stitchOver(p) { let best = null, d = 1; for (const s of this.stitchSpots()) { const k = Math.hypot(s.x - p.x, s.y - p.y) / s.r; if (k < d) { d = k; best = s.id; } } return best; },

  stitch(dt, hands) {
    this.stars = this.mode?.stars || MODES.kolay.stars; if (!this.stitch_) this.stitchStart(); const Q = this.stitch_; for (const k of ['t', 'pt', 'no', 'idle', 'moveT']) Q[k] += dt; Q.sad = Math.max(0, Q.sad - dt); if (!hands.some(h => !h.lost)) Q.press = false; if (this.ending > 0 || this.over) return;
    if (Q.phase === 'son') { if (Q.pt > LAST) { if (Q.stage >= ROUND - 1) this.finish(); else this.stitchNew(); } return; }
    const M = MODES[this.mode?.id] || MODES.kolay; if (Q.hint === null && Q.idle > M.tip) this.stitchHint(true);
    this.stitchKeys(Q); if (Q.phase !== 'oyna') return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.stitchOver(tip) : null;
    if (Q.stay !== at) Q.stay = null;
    // Dokunma: basıp sürükleyince ip parmağı izler. Geri dönmek için yıldıza yeniden dokunulur, sürüklerken ip sökülmez.
    if (this.touch) { const first = tip && !Q.press; Q.over = at; if (!tip) return; if (first) { Q.press = true; Q.pad = null; } if (at === null || Q.stay !== null) return; if (!first && (typeof at === 'string' || this.stitchBack(at) || Q.moveT < FLY * .5)) return; Q.stay = at; this.stitchTap(at); return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at === null || Q.stay !== null) return; Q.dwell += dt / this.stitchHold(at); if (Q.dwell >= 1) { Q.dwell = 0; Q.stay = at; this.stitchTap(at); }
  },
  // Kamerada yıldızın üstünde bekleme: yola devam ederken kısa, başlarken ve geri dönerken uzun.
  stitchHold(at) { const Q = this.stitch_; return typeof at === 'string' || this.stitchBack(at) ? AGAIN : Q.S.path.length ? .28 : .6; },
  stitchBack(i) { const { f, S } = this.stitch_; return S.path.length > 1 && i === S.path.at(-2) && !exits(f, S).some(e => e.to === i); },
  stitchTell(i) { const Q = this.stitch_; Q.word = i; Q.no = 0; },
  stitchTap(i) {
    const Q = this.stitch_, { f, S } = Q; if (i === 'geri') { this.stitchUndo(); return; } if (i === 'ipucu') { this.stitchHint(); return; } if (!this.stitchCan().includes(i)) return; if (this.stitchBack(i)) { this.stitchUndo(); return; }
    const old = here(S); Q.S = go(f, S, i); Object.assign(Q, { from: old, moveT: 0, idle: 0, hint: null, pad: null }); const n = Q.S.used.length; this.say(old === null ? 'catch' : 'tick', 1 + n * .05); const p = this.stitchAt(i); this.burst(p.x, p.y, HUES[Q.stage % HUES.length], old === null ? 8 : 5);
    if (done(f, Q.S)) this.stitchDone(); else if (stuck(f, Q.S)) { Q.sad = 1.2; this.say('miss', .6); }
  },
  stitchUndo() { const Q = this.stitch_; if (!Q.S.path.length) return; const old = here(Q.S); if (Q.S.path.length > 1) Q.slips++; Q.S = back(Q.S); Object.assign(Q, { from: old, moveT: 0, idle: 0, hint: null, pad: null, sad: 0 }); this.say('whoosh', 1.2); },
  // İpucu: gidilecek yıldız parlar; buradan artık bitmiyorsa geri düğmesi parlar. free: uzun süre beklenince kendiliğinden gelir.
  stitchHint(free = false) { const Q = this.stitch_, l = good(Q.f, Q.S); Q.hint = l.length ? l[0] : 'geri'; Q.idle = 0; if (!free) { Q.slips += 2; this.say('star', .9); } },
  stitchDone() {
    const Q = this.stitch_, P = this.stitchPlace(); Object.assign(Q, { phase: 'son', pt: 0, over: null, prize: Math.max(LEAST, FULL - Q.slips * 5) }); this.gain(Q.prize, P.X, P.Y); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('level'); this.confetti(); Q.f.at.forEach((_, i) => { const p = this.stitchAt(i, P); this.burst(p.x, p.y, HUES[i % HUES.length], 5); });
  },
  // Klavye: oklar yıldızdan yıldıza götürür, başta boşluk başlangıcı seçer. Silme tuşu geri alır.
  stitchKeys(Q) {
    const l = this.stitchPad; if (!l?.length) return; this.stitchPad = null; for (const a of l) {
      if (Q.phase !== 'oyna') return; if (a === 'geri') { this.stitchUndo(); continue; } Q.idle = 0; const first = !Q.S.path.length, can = this.stitchCan(), P = this.stitchPlace(), me = first ? Q.pad : here(Q.S); if (me === null) { Q.pad = can[0]; continue; } if (!Array.isArray(a)) { if (first) this.stitchTap(Q.pad); else if (a === 'sec') this.stitchHint(); continue; }
      const A = this.stitchAt(me, P); let best = null, d = 1e9; for (const i of can) { if (i === me) continue; const q = this.stitchAt(i, P), x = q.x - A.x, y = q.y - A.y, on = x * a[0] + y * a[1], len = Math.hypot(x, y), v = first ? on + 2 * (Math.abs(x * a[1]) + Math.abs(y * a[0])) : 1 - on / len; if (on > len * .3 && v < d) { d = v; best = i; } } if (best === null) continue; if (first) { Q.pad = best; this.say('tick', 1.1); } else this.stitchTap(best);
    }
  },
  stitchName() { const l = (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2); const n = this.stitch_.f.name; return MORE[l]?.[n] || (WORDS[l] || WORDS.en)[n]; },
  stitchWord() { const Q = this.stitch_, w = T.stitchWords; if (Q.phase === 'son') return fill(w[7], { w: this.stitchName() }); if (Q.hint === 'geri') return w[6]; if (stuck(Q.f, Q.S)) return w[3]; if (Q.hint !== null) return w[5]; if (!Q.S.path.length) return w[this.touch ? 0 : 1]; if (Q.S.path.length < 4) return w[this.touch ? 2 : 8]; return fill(w[4], { n: Q.f.links.length - Q.S.used.length }); },

  // ---- çizim
  stitchDraw(x) {
    const Q = this.stitch_; if (!Q || this.over) return; const { W, H } = this, P = this.stitchPlace(), t = this.clock, { cam, s } = P, end = Q.phase === 'son', can = this.stitchCan().filter(i => !this.stitchBack(i)), M = MODES[this.mode?.id] || MODES.kolay, first = !Q.S.path.length, hot = typeof Q.hint === 'number' ? [Q.hint] : first && M.first ? good(Q.f, Q.S) : [], scene = this.view?.scene?.stitches ? this.view.scene : null, view = { Q, P, W, H, cam, t, can: first ? [] : can, hot, on: typeof Q.over === 'number' ? Q.over : Q.pad, hue: HUES[Q.stage % HUES.length], fly: clamp(Q.moveT / FLY, 0, 1) }; x.save(); x.lineCap = x.lineJoin = 'round';
    if (cam) { const g = x.createRadialGradient(P.X, P.Y, s * 3, P.X, P.Y, s * 8.5); g.addColorStop(0, '#0d0a36b8'); g.addColorStop(.72, '#0d0a3690'); g.addColorStop(1, '#0d0a3600'); x.fillStyle = g; x.fillRect(P.X - s * 8.5, P.Y - s * 8.5, s * 17, s * 17); }
    if (scene) { const now = performance.now(), art = scene.render({ ...view, dt: Math.min(.1, (now - (this.stitchLast || now)) / 1000) }); this.stitchLast = now; x.globalAlpha = cam ? .94 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; } else this.stitchFlat(x, view);
    // Biten şeklin gerçek resmi, dikişin ortasında belirir.
    if (end) { const u = clamp((Q.pt - .7) * 2, 0, 1), k = s * 5.4 * u * (1 + .25 * Math.sin(u * Math.PI)), g = x.createRadialGradient(P.X, P.Y, 0, P.X, P.Y, k * .8 + 1); g.addColorStop(0, '#fffbe670'); g.addColorStop(1, '#fffbe600'); if (k > 1) { x.fillStyle = g; x.fillRect(P.X - k, P.Y - k, k * 2, k * 2); x.drawImage(sticker(Q.f.name), P.X - k / 2, P.Y - k / 2 + Math.sin(t * 3) * s * .12, k, k); } }
    if (cam && Q.over !== null && Q.stay === null && Q.dwell > .08) { const a = typeof Q.over === 'number' ? { ...this.stitchAt(Q.over, P), r: s * .8 } : P.keys.find(k => k.k === Q.over); this.hogsArc(x, a, a.r * 1.2, Q.dwell, a.r * 1.3); }
    const dead = !end && stuck(Q.f, Q.S), E = P.dots; for (let i = 0; i < ROUND; i++) { x.beginPath(); x.arc(E.x + (i - (ROUND - 1) / 2) * E.r * 3.6, E.y, E.r * (i === Q.stage ? 1.35 : 1), 0, TAU); x.fillStyle = i < Q.stage || end && i === Q.stage ? '#5dff8a' : i === Q.stage ? '#ffd23a' : '#ffffff80'; x.fill(); x.strokeStyle = INK; x.lineWidth = E.r * .45; x.stroke(); }
    for (const k of P.keys) { const lit = k.k === 'geri' && (dead || Q.hint === 'geri'), r = k.r * (lit ? 1.08 + .08 * Math.sin(t * 8) : 1); x.globalAlpha = end || k.k === 'geri' && first ? .45 : 1; x.beginPath(); x.arc(k.x, k.y, r, 0, TAU); x.fillStyle = lit ? '#e0532f' : Q.over === k.k ? '#6a4be0' : '#33247a'; x.fill(); x.strokeStyle = lit ? '#ffe14d' : '#fff'; x.lineWidth = r * .1; x.stroke(); this.pourIcon(x, k.k, k.x, k.y, r * .52); x.globalAlpha = 1; }
    boardText(x, this.stitchWord(), P.text, end || Q.hint !== null ? '#ffe14d' : dead ? '#ffd0d6' : '#fff'); x.restore();
  },
  stitchFlat(x, { Q, P, W, H, cam, t, can, hot, on, hue, fly }) {
    if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0a3a'); g.addColorStop(1, '#4a3a9a'); x.fillStyle = g; x.fillRect(0, 0, W, H); } const at = Q.f.at.map((_, i) => this.stitchAt(i, P)), p = this.stitchFly(at, Q, fly);
    drawStitch(x, at, Q.f.links, Q.S, P.s, hue, fly < 1 && Q.S.way.length && Q.from === Q.S.path.at(-2) ? p : null); at.forEach((a, i) => { const k = hot.includes(i) ? 1.25 + .15 * Math.sin(t * 7) : i === on ? 1.2 : 1; drawStar(x, a.x, a.y, P.s * .52 * k, Q.S.path.includes(i) ? hue : hot.includes(i) ? '#ffe14d' : can.includes(i) ? '#ffffff' : '#b9b4e8'); });
    if (p) { const h = P.s * 2; x.drawImage(sprite(Q.phase === 'son' ? 'robot-sevinc' : 'robot-merhaba'), p.x - h / 2, p.y - h * 1.05, h, h); }
  },
  // Robotun o anki yeri: eski yıldızdan yenisine kayar. Başlamadan null.
  stitchFly(at, Q = this.stitch_, k = clamp(this.stitch_.moveT / FLY, 0, 1)) { const i = here(Q.S); if (i === null) return null; const a = at[Q.from ?? i] || at[i], b = at[i], u = k * k * (3 - 2 * k); return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }; },
});
// ---- düz resim: ana sayfa kartı ve sahnesiz oyun
export function drawStar(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, q = i % 2 ? r * .52 : r; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = r * .5; x.stroke(); x.strokeStyle = c; x.lineWidth = r * .22; x.stroke(); x.fillStyle = c; x.fill(); }
// head: ipin uçtaki ucu; verilirse son yol oraya kadar çizilir.
export function drawStitch(x, at, links, S, s, hue, head = null) {
  x.save(); x.lineCap = 'round'; x.setLineDash([s * .04, s * .42]); x.strokeStyle = '#cfcaff'; x.lineWidth = s * .15; links.forEach(([a, b], l) => { if (S.used.includes(l)) return; x.beginPath(); x.moveTo(at[a].x, at[a].y); x.lineTo(at[b].x, at[b].y); x.stroke(); }); x.setLineDash([]);
  for (const [c, w] of [[INK, .42], [hue, .26], ['#ffffffb0', .08]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); S.path.forEach((i, k) => { const q = head && k === S.path.length - 1 ? head : at[i]; if (k) x.lineTo(q.x, q.y); else x.moveTo(q.x, q.y); }); x.stroke(); } x.restore();
}
export { begin, go };
