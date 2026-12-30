// Pil Salıncağı: çiçekli sarmaşıklara asılı pil sallanır. Oyuncu sarmaşığı doğru anda parmağıyla koparır; pil düşer, mantardan seker, yapraktan kayar ya da çiçeğin rüzgârıyla sürüklenir, robotun ellerine ulaşır.
// Kurallar vine-sim.js, bölümler vine-levels.js, üç boyutlu bahçe vines3d.js içindedir; cihaz bahçeyi açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite } from './games.js';
import { boardText } from './checkers.js';
import { LEVELS } from './vine-levels.js';
import { BALL, BLOW, CAP, HIGH, LEAF, STEP, WIDE, begin, copy, dockAt, lands, run, snap, step } from './vine-sim.js';
import { T, fill } from '../i18n/oyun.js';
export { LEVELS, run };
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const KNOTS = 15, PAY = 10, SPARK = 5, HOLD = .7, PETALS = ['#ff6f9f', '#ffd23a', '#b98cff', '#ff8a4c'];   // KNOTS: sarmaşığın çizilen boğum sayısı. HOLD: parmağı bekletince kopma süresi.
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-uzgun'];
GAMES.push({ id: 'vines', icon: 'pil-dali', art: ART, lives: 3, plain: true, load: root => import('./vines3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, ART); throw e; }), modes: [{ id: 'kolay', how: 'vinesCalm', def: { lives: 0, calm: true }, stars: [80, 150, 210] }, { id: 'klasik', stars: [100, 190, 280] }, { id: 'usta', stars: [100, 190, 280] }] });
SPRITES.push('pil-dali');

// Çizilen sarmaşık: boğumlar yerçekimiyle sallanır, uçları dala ve pile bağlıdır.
function chain([x, y, len], b) { return { gap: (len - BALL * .8) / (KNOTS - 1), p: Array.from({ length: KNOTS }, (_, i) => { const k = i / (KNOTS - 1), X = x + (b.x - x) * k, Y = y + (b.y - y) * k; return { x: X, y: Y, a: X, b: Y }; }) }; }
export function sway(p, gap, dt, head, tail) {
  const n = p.length, h = Math.min(dt, .034); for (const q of p) { const vx = (q.x - q.a) * .985, vy = (q.y - q.b) * .985; q.a = q.x; q.b = q.y; q.x += clamp(vx, -.5, .5); q.y += clamp(vy, -.5, .5) - 14 * h * h; }
  for (let r = 0; r < 14; r++) { if (head) { p[0].x = head.x; p[0].y = head.y; } if (tail) { p[n - 1].x = tail.x; p[n - 1].y = tail.y; } for (let i = 1; i < n; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, k = (d - gap) / d / 2; a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k; } } if (head) { p[0].x = head.x; p[0].y = head.y; } if (tail) { p[n - 1].x = tail.x; p[n - 1].y = tail.y; }
}
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k); };
const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) < 0;

// Düz çizimler: kapak, ana sayfa kartı ve üç boyutu açamayan cihaz için. s: bir birimin pikseli.
export function drawCell(x, X, Y, s, turn = 0) { x.save(); x.translate(X, Y); x.rotate(turn); x.fillStyle = '#26303f'; x.strokeStyle = INK; x.lineWidth = s * .07; x.lineJoin = 'round'; x.beginPath(); x.roundRect(-s * .30, -s * .42, s * .6, s * .84, s * .12); x.fill(); x.stroke(); x.fillStyle = '#35e08a'; x.fillRect(-s * .265, -s * .14, s * .53, s * .42); x.fillStyle = '#ffd23a'; x.beginPath(); [[.05, -.16], [-.15, .1], [-.02, .1], [-.05, .27], [.15, .02], [.02, .02]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * s, b * s)); x.fill(); x.fillStyle = '#e8edf5'; x.beginPath(); x.roundRect(-s * .12, -s * .55, s * .24, s * .13, s * .03); x.fill(); x.stroke(); x.fillStyle = '#ffffff50'; x.fillRect(-s * .22, -s * .34, s * .07, s * .66); x.restore(); }
export function drawVine(x, p, s, kind = 0, glow = null) {
  x.save(); x.lineCap = x.lineJoin = 'round'; for (const [c, w] of [[glow, .42], ['#1f5a1c', .20], ['#5fb63a', .12]]) { if (!c) continue; x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke(); }
  p.forEach((q, j) => { const b = p[j + 1]; if (!b) return; const a = Math.atan2(b.y - q.y, b.x - q.x) + (j % 2 ? 1 : -1) * 1; x.fillStyle = j % 2 ? '#4fa52f' : '#6cc53f'; x.beginPath(); x.ellipse(q.x + Math.cos(a) * s * .2, q.y + Math.sin(a) * s * .2, s * .2, s * .09, a, 0, TAU); x.fill(); if (j % 3 !== 1) return; x.fillStyle = PETALS[kind % 4]; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(q.x + Math.cos(k * TAU / 5) * s * .11, q.y + Math.sin(k * TAU / 5) * s * .11, s * .09, 0, TAU); x.fill(); } x.fillStyle = '#fff6c8'; x.beginPath(); x.arc(q.x, q.y, s * .07, 0, TAU); x.fill(); }); x.restore();
}
Object.assign(Game.prototype, {
  vinesSet() { return LEVELS[this.mode?.id] || LEVELS.klasik; },
  vinesStart() { const set = this.vinesSet(), Q = { maps: set.map(l => l[Math.random() * l.length | 0]), n: 0, t: 0, no: 9, word: 0, joy: 0, sad: 0, miss: 0, pick: 0, hold: null, grown: 0 }; this.vinesDeal(Q); return Q; },
  // Bölümü baştan kurar; kaçan pilin yerine yenisi gelir.
  vinesDeal(Q) { const L = Q.L = Q.maps[Q.n]; Q.S = begin(L); Q.ropes = L.v.map(v => chain(v, Q.S)); Q.bits = []; Q.phase = 'oyna'; Q.at = 0; Q.acc = 0; Q.cuts = 0; Q.spin = 0; Q.hold = null; Q.pick = L.o[0]; },
  vinesSay(Q, i) { Q.word = i; Q.no = 0; },
  // Kopan sarmaşık iki parçaya ayrılır: üstü dalda sallanır, altı pille gider.
  vinesCut(Q, i, at) {
    if (Q.phase !== 'oyna' || !snap(Q.S, i)) return false; const R = Q.ropes[i], p = R.p; let k = KNOTS >> 1; if (at) { let best = 1e9; for (let j = 1; j < KNOTS - 1; j++) { const d = Math.hypot(p[j].x - at.x, p[j].y - at.y); if (d < best) { best = d; k = j; } } } k = clamp(k, 2, KNOTS - 3);
    const own = q => q.map(o => ({ ...o })); Q.bits.push({ i, gap: R.gap, p: own(p.slice(0, k + 1)), head: { x: p[0].x, y: p[0].y }, age: 0 }, { i, gap: R.gap, p: own(p.slice(k)).reverse(), ball: true, age: 0 }); Q.cuts++; Q.hold = null; const e = this.vinesAt(p[k].x, p[k].y); this.burst(e.x, e.y, '#8fe05a', 10, .7); this.burst(e.x, e.y, PETALS[i % 4], 8, .7); this.say('whoosh', 1.3); this.say('pop', .8); const next = Q.L.o.find(j => Q.S.on[j]); Q.pick = next ?? 0; return true;
  },
  // İki ekran noktası arasındaki çizgi hangi sarmaşıkları keser?
  vinesSwipe(Q, a, b) { const P = this.vinesPlace(), A = this.vinesTo(a.x, a.y, P), B = this.vinesTo(b.x, b.y, P); for (const [i, R] of Q.ropes.entries()) if (Q.S.on[i]) for (let j = 1; j < KNOTS; j++) if (cross(A, B, R.p[j - 1], R.p[j])) { this.vinesCut(Q, i, { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }); break; } },
  vinesNear(Q, p, r) { let best = r, out = -1; for (const [i, R] of Q.ropes.entries()) if (Q.S.on[i]) for (let j = 1; j < KNOTS; j++) { const d = seg(p, R.p[j - 1], R.p[j]); if (d < best) { best = d; out = i; } } return out; },
  vinesTap(Q, p) { const q = this.vinesTo(p.x, p.y), i = this.vinesNear(Q, q, .62); if (i >= 0) this.vinesCut(Q, i, q); },
  // Sayı tuşlarının yerleri: sarmaşıkların ortası, soldan sağa.
  vinesSpots() { const Q = this.vines_; if (!Q || Q.phase !== 'oyna') return []; return Q.ropes.map((R, i) => ({ i, ...R.p[KNOTS >> 1] })).filter(q => Q.S.on[q.i]).sort((a, b) => a.x - b.x).map(q => ({ ...this.vinesAt(q.x, q.y), i: q.i })); },
  // Kamerada işaret parmağı hızlı geçince keser; sarmaşığın üstünde bekleyen parmak da koparır. Kamerasız dokunuş, kaydırma ve klavye touch.js'ten gelir.
  vinesInput(Q, dt, hands) {
    const pad = this.vinesPad; if (this.touch) { if (!pad) return; for (const [a, b] of pad.swipes.splice(0)) { this.trails.push({ a, b, age: 0 }); this.vinesSwipe(Q, a, b); } for (const p of pad.taps.splice(0)) this.vinesTap(Q, p); if (pad.move) { const l = this.vinesSpots(), at = l.findIndex(q => q.i === Q.pick); if (l.length) Q.pick = l[(Math.max(0, at) + pad.move + l.length) % l.length].i; pad.move = 0; pad.key = true; } if (pad.go) { pad.go = false; pad.key = true; if (Q.S.on[Q.pick]) this.vinesCut(Q, Q.pick); } return; }
    Q.tips = hands.filter(h => !h.lost).map(h => ({ x: h.l[8].x, y: h.l[8].y, r: h.hs * .11 })); let hold = null; for (const h of hands) { if (h.lost || h.fresh) continue; const a = h.p[8], b = h.l[8], v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(dt, .008); if (v > this.U * .75) { this.trails.push({ a, b, age: 0 }); this.vinesSwipe(Q, a, b); } else if (!hold) { const i = this.vinesNear(Q, this.vinesTo(b.x, b.y), .45); if (i >= 0) hold = { i, x: b.x, y: b.y }; } }
    if (hold && Q.phase === 'oyna') { hold.t = (Q.hold?.i === hold.i ? Q.hold.t : 0) + dt; Q.hold = hold; if (hold.t > HOLD) this.vinesCut(Q, hold.i, this.vinesTo(hold.x, hold.y)); } else if (Q.hold && (Q.hold.t -= dt * 2) <= 0) Q.hold = null;
  },
  vines(dt, hands) {
    const Q = this.vines_ ||= this.vinesStart(); this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); if (this.ending > 0) { this.vinesRopes(Q, dt); return; }
    this.vinesInput(Q, dt, hands); if (Q.phase === 'oyna') this.vinesMove(Q, dt); this.vinesRopes(Q, dt); if (Q.phase === 'son') { if (Q.at > .4 && Q.at < 2 && Q.beat !== Math.floor(Q.at * 2)) { Q.beat = Math.floor(Q.at * 2); this.confetti(); } if (Q.at > 2.8) this.finish(); return; }
    if (Q.phase === 'geldi' && Q.at > 1.35) { if (Q.n + 1 < Q.maps.length) { Q.n++; Q.miss = 0; this.vinesDeal(Q); } else { Q.phase = 'son'; Q.at = 0; Q.joy = 9; if (this.def.lives) { const p = this.vinesAt(0, 6); this.gain(this.lives * 10, p.x, p.y); } this.vinesSay(Q, 9); } } else if (Q.phase === 'kacti' && Q.at > 1.0) this.vinesDeal(Q);
  },
  vinesMove(Q, dt) {
    const S = Q.S, L = Q.L; Q.acc = Math.min(.1, Q.acc + dt); while (Q.acc >= STEP && !S.out) {
      Q.acc -= STEP; const hop = S.hop, got = S.got.filter(Boolean).length, slide = S.slide; step(S, L); if (S.hop > hop) { this.say('bounce', 1); Q.boing = Q.t; const p = this.vinesAt(S.x, S.y - BALL); this.burst(p.x, p.y, '#fff2a0', 8, .6); } if (!slide && S.slide) this.say('tick', .7);
      const now = S.got.filter(Boolean).length; if (now > got) { const p = this.vinesAt(S.x, S.y); this.burst(p.x, p.y, '#ffe14d', 14); this.say('star', .9 + now * .12); }
    }
    Q.spin -= S.vx * dt * .5; if (S.out === 'home') { const n = S.got.filter(Boolean).length, d = dockAt(L, S.t), p = this.vinesAt(d.x, d.y); Q.phase = 'geldi'; Q.at = 0; Q.joy = 1.6; Q.from = { x: S.x, y: S.y }; this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(PAY + n * SPARK, p.x, p.y - this.U * .06); this.burst(p.x, p.y, '#5dffb0', 24); this.say(n === 3 ? 'level' : 'goal', 1); this.vinesSay(Q, n === 3 ? 6 : 5); for (const [i, on] of S.on.entries()) if (on) { snap(S, i); Q.bits.push({ i, gap: Q.ropes[i].gap, p: Q.ropes[i].p.map(o => ({ ...o })), head: { ...Q.ropes[i].p[0] }, age: .3 }); } }
    else if (S.out === 'lost') { Q.phase = 'kacti'; Q.at = 0; Q.sad = 1.4; Q.miss++; this.series = 0; this.vinesSay(Q, 7); if (this.def.lives) this.lose(1.1); else this.say('miss', .8); }
  },
  vinesRopes(Q, dt) {
    const S = Q.S, d = dockAt(Q.L, S.t), b = Q.phase === 'geldi' || Q.phase === 'son' ? { x: d.x, y: d.y } : S; Q.ropes.forEach((R, i) => { if (S.on[i]) sway(R.p, R.gap, dt, { x: Q.L.v[i][0], y: Q.L.v[i][1] }, this.vinesTie(b, R.p[KNOTS - 2])); });
    for (const o of Q.bits) { o.age += dt; if (o.p.length > 1) sway(o.p, o.gap, dt, o.ball ? this.vinesTie(b, o.p[1]) : o.head); } Q.bits = Q.bits.filter(o => o.age < 1.5);
  },
  // Sarmaşık pilin üstündeki halkaya bağlıdır.
  vinesTie(b, q) { const dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy) || 1; return { x: b.x + dx / d * BALL * .8, y: b.y + dy / d * BALL * .8 }; },
  // Yardım: kolay sürümde ve iki kez kaçırınca. 1: sıradaki sarmaşık, 2: tam şimdi.
  vinesHelp(Q) {
    if (Q.phase !== 'oyna' || !(this.mode?.id === 'kolay' || Q.miss > 1)) return null; const o = Q.L.o, i = o.find(j => Q.S.on[j]); if (i == null || o.slice(0, o.indexOf(i)).some(j => Q.S.on[j])) return null; const last = o.indexOf(i) === o.length - 1; if (last) { if (Q.look?.t !== Q.t) { const S = copy(Q.S); snap(S, i); Q.look = { t: Q.t, ok: lands(S, Q.L, 5) }; } return { i, now: Q.look.ok }; } const T_ = Q.L.t[0]; return { i, now: Math.hypot(Q.S.vx, Q.S.vy) < .4 || Q.cuts === 0 && Q.S.t > T_ - .1 };
  },
  vinesWord() {
    const Q = this.vines_, w = T.vinesWords; if (Q.no < (Q.word === 9 ? 4 : 1.6)) return w[Q.word]; if (this.vinesHelp(Q)?.now && Q.L.v.length === 1) return w[2]; if (Q.n === 0) return w[this.touch ? 1 : 0]; const L = Q.L; if (Q.at < 4) { if (L.d[2]) return w[8]; if (L.w) return w[4]; if (L.m) return w[3]; if (L.l) return w[10]; } return '';
  },

  // ---- çizim
  // Bahçenin ekrandaki yeri. x: ortası, y: üst kenarı, s: bir birimin pikseli. Dik ekranda puanın altında başlar.
  vinesPlace() {
    const { W, H, U } = this, cam = !this.touch; if (W > H) { const s = Math.min(H * (cam ? .90 : .95) / HIGH, W * .62 / WIDE); return { s, x: W * .5, y: H * .02, wide: true, text: { x: W * .855, y: H * .56, z: H * .046, w: W * .25, lines: 4 }, dots: { x: W * .855, y: H * .42, w: W * .23, r: H * .014, row: 6 } }; }
    const slim = H > W * 1.4, top = U * (slim ? .47 : .33), end = H - U * (slim ? cam ? .30 : .04 : cam ? .25 : .03), s = Math.min((end - top) / HIGH, W * .98 / WIDE); return { s, x: W / 2, y: top + Math.max(0, end - top - HIGH * s) * .35, wide: false, text: { x: W / 2, y: U * (slim ? .41 : .29), z: U * .047, w: W * .94, lines: 1 }, dots: { x: W * .5, y: U * (slim ? .335 : .235), w: W * .6, r: U * .012, row: 12 } };
  },
  vinesAt(x, y, P = this.vinesPlace()) { return { x: P.x + x * P.s, y: P.y + (HIGH - y) * P.s }; },
  vinesTo(X, Y, P = this.vinesPlace()) { return { x: (X - P.x) / P.s, y: HIGH - (Y - P.y) / P.s }; },
  vinesDraw(x, dt = .016) {
    const Q = this.vines_ ||= this.vinesStart(), { W, H, U } = this, P = this.vinesPlace(), help = this.over ? null : this.vinesHelp(Q), pick = this.vinesPad?.key ? Q.pick : -1, art = this.view?.scene?.render?.({ Q, P, W, H, t: this.clock, dt, cam: !this.touch, help, pick, sad: this.ending > 0 }); x.save(); if (art) x.drawImage(art, 0, 0, W, H); else this.vinesFlat(x, Q, P, help, pick);
    if (!this.over) {
      const D = P.dots, n = Q.maps.length, rows = Math.ceil(n / D.row); for (let i = 0; i < n; i++) { const m = Math.min(D.row, n), X = D.x + (i % D.row - (m - 1) / 2) * D.w / m, Y = D.y + ((i / D.row | 0) - (rows - 1) / 2) * D.r * 4; x.beginPath(); x.arc(X, Y, D.r * (i === Q.n ? 1.5 : 1), 0, TAU); x.fillStyle = i < Q.n || Q.phase === 'son' ? '#5dff8a' : i === Q.n ? '#ffd23a' : '#ffffff90'; x.fill(); x.strokeStyle = INK; x.lineWidth = D.r * .5; x.stroke(); }
      if (!this.touch) for (const p of Q.tips || []) { x.beginPath(); x.arc(p.x, p.y, Math.max(p.r, U * .016), 0, TAU); x.fillStyle = '#ffffff60'; x.fill(); x.strokeStyle = '#4fe3ff'; x.lineWidth = U * .008; x.stroke(); }
      if (Q.hold) { x.beginPath(); x.arc(Q.hold.x, Q.hold.y, U * .05, -TAU / 4, -TAU / 4 + TAU * clamp(Q.hold.t / HOLD, 0, 1)); x.strokeStyle = '#ffe14d'; x.lineWidth = U * .014; x.lineCap = 'round'; x.stroke(); }
      if (!(this.wait > 0)) { const w = this.vinesWord(); if (w) boardText(x, w, P.text, Q.no < 1.6 && Q.word === 7 ? '#ffb3a8' : Q.no < 1.6 || w === T.vinesWords[2] ? '#ffe14d' : '#fff'); }
    } x.restore();
  },
  // Sahne açılamazsa düz çizim.
  vinesFlat(x, Q, P, help, pick) {
    const { W, H } = this, { s } = P, S = Q.S, L = Q.L, at = (a, b) => this.vinesAt(a, b, P), t = this.clock; if (!this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7cc8f5'); g.addColorStop(.7, '#d9f3c0'); g.addColorStop(1, '#5da63c'); x.globalAlpha = this.touch ? 1 : .35; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } x.lineCap = x.lineJoin = 'round';
    const vine = (p, i, a = 1) => { x.globalAlpha = a; const on = S.on[i]; drawVine(x, p.map(q => at(q.x, q.y)), s, i, on && help?.i === i ? help.now ? '#5dff8a' : '#ffe14d' : on && pick === i ? '#ffffff' : null); x.globalAlpha = 1; };
    for (const [X, Y, a] of L.w || []) { const o = at(X, Y); x.save(); x.translate(o.x, o.y); x.rotate(-a); x.strokeStyle = '#ffffff90'; x.lineWidth = s * .07; for (let i = 0; i < 5; i++) { const k = (t * .8 + i * .2) % 1; x.globalAlpha = 1 - k; x.beginPath(); x.moveTo(k * BLOW.long * s, (i - 2) * s * .4); x.lineTo((k * BLOW.long + .7) * s, (i - 2) * s * .4); x.stroke(); } x.globalAlpha = 1; for (let i = 0; i < 8; i++) { x.rotate(TAU / 8); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(s * .42, 0, s * .32, s * .17, 0, 0, TAU); x.fill(); } x.fillStyle = '#ffc02e'; x.beginPath(); x.arc(0, 0, s * .3, 0, TAU); x.fill(); x.restore(); }
    const bar = ([X, Y, a], w, c, h) => { const o = at(X, Y); x.save(); x.translate(o.x, o.y); x.rotate(-a); x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = s * .07; x.beginPath(); if (h) { x.moveTo(-w * s, s * .28); x.quadraticCurveTo(0, -s * .3, w * s, s * .28); x.closePath(); } else x.ellipse(0, s * .08, w * s, s * .16, 0, 0, TAU); x.fill(); x.stroke(); x.restore(); }; for (const q of L.m || []) { const o = at(q[0], q[1]); x.fillStyle = '#f3e2c0'; x.fillRect(o.x - s * .2, o.y, s * .4, s * .8); bar(q, CAP, '#e0402f', true); } for (const q of L.l || []) bar(q, LEAF, '#4fae35');
    Q.ropes.forEach((R, i) => { const o = at(L.v[i][0], L.v[i][1]); if (S.on[i]) vine(R.p, i); x.fillStyle = '#7a4a26'; x.beginPath(); x.arc(o.x, o.y, s * .2, 0, TAU); x.fill(); }); for (const o of Q.bits) vine(o.p, o.i, clamp((1.5 - o.age) * 2, 0, 1));
    L.s.forEach(([X, Y], i) => { if (S.got[i]) return; const o = at(X, Y), r = s * (.26 + .03 * Math.sin(t * 5 + i)); x.fillStyle = '#ffe14d'; x.strokeStyle = INK; x.lineWidth = s * .06; x.beginPath(); [[.2, -1], [-.6, .2], [-.05, .2], [-.25, 1], [.6, -.25], [.05, -.25]].forEach(([a, b], j) => x[j ? 'lineTo' : 'moveTo'](o.x + a * r * 1.3, o.y + b * r * 1.3)); x.closePath(); x.fill(); x.stroke(); });
    const d = dockAt(L, S.t), D = at(d.x, d.y), bot = sprite(Q.joy > 0 ? 'robot-sevinc' : Q.sad > 0 ? 'robot-uzgun' : 'robot-merhaba'); if (bot?.width > 1) x.drawImage(bot, D.x - s * 1.1, D.y - s * .5, s * 2.2, s * 2.2); if (Q.phase === 'oyna') { x.setLineDash([s * .15, s * .15]); x.strokeStyle = '#5dffb0'; x.lineWidth = s * .06; x.beginPath(); x.arc(D.x, D.y, s * .62, 0, TAU); x.stroke(); x.setLineDash([]); }
    if (Q.phase !== 'son' && (Q.phase !== 'geldi' || Q.at < .5)) { const o = Q.phase === 'geldi' ? D : at(S.x, S.y); drawCell(x, o.x, o.y, s * (Q.phase === 'geldi' ? 1 - Q.at * 1.6 : 1), Q.spin); }
  },
});
