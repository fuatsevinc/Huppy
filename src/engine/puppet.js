// Gölge kuklası: el duvarda gölge olur. İstenen hayvanın el biçimi yapılınca gölge canlanır, eli izler ve sevdiği şeye götürülür.
// Gölge dizisinde hayvanlar sırayla görünür, sonra aynı sırayla yapılır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { handAt, handUp, raised } from './hand.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', DARK = '#2b1420', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
export const HOLD = .7, WRONG = 1.4, HINT = 7, SHOW = .95;
export const RULES = { kolay: { pool: ['tavsan', 'kus', 'kirpi'], rounds: 6 }, usta: { pool: ['tavsan', 'kus', 'kirpi', 'kopek', 'zurafa'], rounds: 8 }, dizi: { pool: ['tavsan', 'kus', 'kirpi', 'kopek', 'zurafa'], rounds: 4, long: [2, 3, 3, 4] } };
const FOOD = { tavsan: 'havuc', kus: 'uzum', kirpi: 'elma', kopek: 'top', zurafa: 'yaprak' };
GAMES.push({ id: 'puppet', icon: 'kukla', art: ['havuc', 'uzum', 'elma', 'top'], behind: true, plain: true, modes: [{ id: 'kolay', stars: [6, 12, 16] }, { id: 'usta', stars: [12, 20, 28] }, { id: 'dizi', stars: [12, 18, 22] }] });
// plain: el gölge olarak çizildiği için videoda el çizgisi düğmesi gösterilmez.
SPRITES.push('kukla');

// Elin hangi hayvana benzediği. Tavşan: işaret ve orta parmak havada. Zürafa: yalnızca işaret parmağı. Kirpi: yumruk.
// Köpek: el yan, başparmak yukarıda. Kuş: parmaklar açık.
export function shapeOf(l, pool) {
  const [, a, b, c, d] = raised(l), n = a + b + c + d, dx = l[9].x - l[0].x, dy = l[9].y - l[0].y, size = Math.hypot(dx, dy) || 1;
  if ((!pool || pool.includes('kopek')) && n >= 3 && Math.abs(dx) > Math.abs(dy) * 1.2 && l[4].y < Math.min(l[5].y, l[8].y) - size * .2) return 'kopek';
  if (n === 4) return 'kus'; if (a && b && !c && !d) return 'tavsan'; if (a && n === 1) return 'zurafa'; return n ? null : 'kirpi';
}
// Gösterilecek el resminin noktaları, kutunun ortasına göre.
export function poseOf(k, x, y, s) {
  if (k === 'kopek') { const p = handAt('open', 0, 0, 1).map(({ x: a, y: b }, i) => { const q = i > 4 && i < 17 ? a * .62 : i > 16 ? a * 1.15 : i ? a * 1.05 : a; return { x: x - b * s - s * .5, y: y - q * s + s * .02 }; }); return p; }
  return handUp({ tavsan: [0, 1, 1, 0, 0], kus: [1, 1, 1, 1, 1], kirpi: [0, 0, 0, 0, 0], zurafa: [0, 1, 0, 0, 0] }[k], x, y + s * .5, s);
}
let shade = null;   // ellerin gölgesi önce buraya çizilir, üst üste gelen parmaklar koyulaşmaz
export function handShade(x, l, size, color, arm = 1.5) {
  const d = Math.hypot(l[9].x - l[0].x, l[9].y - l[0].y) || 1, e = { x: l[0].x - (l[9].x - l[0].x) / d * size * arm, y: l[0].y - (l[9].y - l[0].y) / d * size * arm }; x.save(); x.strokeStyle = x.fillStyle = color; x.lineCap = x.lineJoin = 'round';
  x.beginPath(); x.lineWidth = size * .4; x.moveTo(l[0].x, l[0].y); x.lineTo(e.x, e.y); x.stroke(); x.lineWidth = size * .2; x.beginPath(); [0, 1, 5, 9, 13, 17].forEach(i => x.lineTo(l[i].x, l[i].y)); x.closePath(); x.fill(); x.stroke();
  for (let f = 1; f < 21; f += 4) { x.beginPath(); for (let i = f; i < f + 4; i++) x.lineTo(l[i].x, l[i].y); x.stroke(); } x.restore();
}

Object.assign(Game.prototype, {
  puppetPlace() {
    const { U, W, H } = this, tall = H > W, n = RULES[this.mode?.id]?.pool.length || 5, step = tall ? W * .185 : Math.min(W * .13, H * .23), r = Math.min(tall ? U * .085 : H * .098, step * .46), by = tall ? H - U * (H > W * 1.5 ? .365 : .325) : H * .79, cx = tall ? W / 2 : W * .42;
    return { card: tall ? { x: W / 2, y: U * .46, h: U * .19 } : { x: cx, y: H * .135, h: Math.min(H * .21, W * .15) }, area: tall ? { x0: W * .17, x1: W * .83, y0: U * .72, y1: by - r - U * .13 } : { x0: W * .14, x1: W * .72, y0: H * .41, y1: H * .58 }, size: tall ? U * .34 : H * .34, buttons: Array.from({ length: n }, (_, i) => ({ x: cx + (i - (n - 1) / 2) * step, y: by, r })) };
  },
  puppetSpots() { const Q = this.puppet_; return Q?.phase === 'pose' ? this.puppetPlace().buttons : Q?.phase === 'walk' ? [this.puppetFood()] : []; },
  // Yer ekranın değil sahnenin oranıyla saklanır, ekran dönünce de doğru kalır.
  puppetAt(p) { const { x0, x1, y0, y1 } = this.puppetPlace().area; return { x: x0 + (x1 - x0) * p.u, y: y0 + (y1 - y0) * p.v }; },
  puppetFood() { return { ...this.puppetAt(this.puppet_.food), r: this.puppetPlace().size * .3 }; },
  puppetDeal() {
    const o = this.puppet_, R = RULES[this.mode.id], round = (o?.round ?? -1) + 1, not = o?.want, free = R.pool.filter(k => k !== not); let list = o?.list || [], seq = null;
    if (R.long) { seq = []; while (seq.length < R.long[round]) seq.push(pickOne(R.pool.filter(k => k !== (seq.at(-1) || not)))); } else { if (!list.length) list = [...R.pool].sort(() => Math.random() - .5); if (list[0] === not) list.push(list.shift()); }
    const want = seq ? seq[0] : list[0] || pickOne(free); this.puppet_ = { round, list: list.slice(1), seq, k: 0, top: 0, want, was: not, phase: seq ? 'show' : 'pose', t: 0, hold: 0, wrong: 0, sees: null, miss: false, hint: this.mode.id === 'kolay', bad: null, pos: { u: .5, v: .5 }, to: null, food: null, dir: 1, go: 0, hands: [], done: o?.done || [], end: false };
  },
  puppet(dt, hands) {
    this.stars = this.mode.stars; if (!this.puppet_) this.puppetDeal(); const Q = this.puppet_, P = this.puppetPlace(); Q.t += dt; if (Q.bad && (Q.bad.t += dt) > .6) Q.bad = null; const seen = hands.filter(h => !h.lost); Q.hands = this.touch ? [] : seen.map(h => ({ l: h.l, hs: h.hs }));
    if (Q.phase === 'show') { const i = Q.t / SHOW | 0; if (i !== Q.shown) { Q.shown = i; if (i < Q.seq.length) this.chime([0, 4, 7, 12][i], .4); } if (Q.t >= SHOW * Q.seq.length + .3) { Q.phase = 'pose'; Q.t = 0; Q.shown = -1; } return; }
    if (Q.phase === 'pose') {
      if (this.touch) { const i = P.buttons.findIndex(b => seen.some(h => h.tap && Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * 1.1)); if (i >= 0) { const k = RULES[this.mode.id].pool[i]; if (k === Q.want) this.puppetMade(); else { Q.bad = { i, t: 0 }; this.puppetWrong(); } } }
      else {
        const all = seen.map(h => shapeOf(h.l, RULES[this.mode.id].pool)), hit = all.indexOf(Q.want), other = all.find(k => k && k !== Q.want && k !== Q.was); Q.sees = hit >= 0 ? hit : null; Q.hold = hit >= 0 ? Q.hold + dt : Math.max(0, Q.hold - dt * 2); Q.wrong = hit < 0 && other && this.mode.id !== 'kolay' ? Q.wrong + dt : 0;
        if (Q.hold >= HOLD) { const l = seen[hit]?.l; if (l) { const { x0, x1, y0, y1 } = P.area; Q.pos = { u: clamp((l[9].x - x0) / (x1 - x0), 0, 1), v: clamp((l[9].y - y0) / (y1 - y0), 0, 1) }; } this.puppetMade(); } else if (Q.wrong >= WRONG) { Q.wrong = 0; this.puppetWrong(); }
      }
      if (Q.phase === 'pose' && this.mode.id === 'usta' && Q.t > HINT) Q.hint = true; return;
    }
    if (Q.phase === 'grow') {
      if (Q.t < .9) return; Q.t = 0; Q.hold = 0;
      if (Q.seq) { Q.was = Q.want; if (++Q.k < Q.seq.length) { Q.want = Q.seq[Q.k]; Q.phase = 'pose'; } else this.puppetEat(); return; }
      Q.phase = 'walk'; const me = this.puppetAt(Q.pos), far = p => { const q = this.puppetAt(p); return Math.hypot(q.x - me.x, q.y - me.y); }; do Q.food = { u: Math.random(), v: Math.random() }; while (far(Q.food) < P.size * .8); return;   // yemek hayvanın dibinde çıkmaz
    }
    if (Q.phase === 'walk') {
      const h = seen[0]; if (h) { const p = h.l[this.touch ? 8 : 9], { x0, x1, y0, y1 } = P.area; Q.to = { u: clamp((p.x - x0) / (x1 - x0), 0, 1), v: clamp((p.y - y0) / (y1 - y0), 0, 1) }; } if (Q.t > 9) Q.to = Q.food;   // uzun süre bulunamazsa hayvan kendisi gider
      if (Q.to) { const e = 1 - Math.exp(-dt * 5), du = (Q.to.u - Q.pos.u) * e, dv = (Q.to.v - Q.pos.v) * e; Q.pos.u += du; Q.pos.v += dv; const v = Math.hypot(du, dv) / dt; Q.go = Math.min(1, v * 2); if (Math.abs(du) / dt > .08) Q.dir = Math.sign(du); }
      const a = this.puppetAt(Q.pos), f = this.puppetFood(); if (Math.hypot(a.x - f.x, a.y - f.y) < P.size * .42) { this.gain(1, f.x, f.y); this.puppetEat(); } return;
    }
    // Hayvan yemeğini yer, sonra yenisi gelir.
    if (Q.t > 1.5 && !Q.end) { if (Q.round >= RULES[this.mode.id].rounds - 1) { Q.end = true; this.finish(); } else this.puppetDeal(); }
  },
  puppetMade() {
    const Q = this.puppet_, a = this.puppetAt(Q.pos), kind = this.mode.id; Q.phase = 'grow'; Q.wrong = 0; this.chime(Q.seq ? [0, 4, 7, 12][Q.k] : 7, .5);
    const n = kind === 'usta' ? Q.hint ? 1 : 3 : kind === 'dizi' ? Q.k >= Q.top ? Q.miss ? 1 : 2 : 0 : Q.miss || Q.t > 12 ? 1 : 2; Q.top = Math.max(Q.top, Q.k + 1); if (n) this.gain(n, a.x, a.y); if (n > 1) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; Q.t = 0; this.say('pop', .9);
  },
  puppetWrong() { const Q = this.puppet_; Q.miss = true; this.series = 0; this.say('miss', .6); Q.hold = 0; if (this.mode.id === 'usta') Q.hint = true; if (Q.seq) { Q.phase = 'show'; Q.t = -.5; Q.k = 0; Q.want = Q.seq[0]; Q.was = null; Q.shown = -1; } },
  puppetEat() { const Q = this.puppet_, a = this.puppetAt(Q.pos); Q.phase = 'eat'; Q.t = 0; Q.go = 0; this.say('star', .8); this.burst(a.x, a.y, '#ffcb2e', 18, 1); Q.done.push(...(Q.seq || [Q.want])); if (Q.done.length > 8) Q.done.splice(0, Q.done.length - 8); },

  // ---- çizim
  puppetDraw(x) {
    const Q = this.puppet_; if (!Q || this.over) return; const { U, W, H } = this, P = this.puppetPlace(), t = this.clock, cam = !this.touch, S = P.size, pool = RULES[this.mode.id].pool, pic = (k, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); if (k === 'yaprak') leaves(x, z); else x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); };
    // Lambanın aydınlattığı duvar ve perdeler.
    x.save(); const plain = !this.view?.fon, cx = (P.area.x0 + P.area.x1) / 2, cy = (P.area.y0 + P.area.y1) / 2, g = x.createRadialGradient(cx, cy, U * .1, cx, cy, Math.max(W, H) * .62); g.addColorStop(0, '#fff0bf'); g.addColorStop(.5, '#ffcf7a'); g.addColorStop(1, '#a34f1e'); x.globalAlpha = cam ? .74 : 1; x.fillStyle = g; if (plain) x.fillRect(0, 0, W, H); x.globalAlpha = 1; if (plain) {
    const floor = H - U * (H > W ? .13 : .06); x.fillStyle = '#6b2c16'; x.globalAlpha = .85; x.beginPath(); x.moveTo(0, H); x.lineTo(0, floor); for (let i = 0; i <= 40; i++) { const X = W * i / 40; x.quadraticCurveTo(X + W / 80 + Math.sin(t + i) * U * .004, floor - U * (.02 + i % 3 * .012), X + W / 40, floor); } x.lineTo(W, H); x.fill(); x.globalAlpha = 1;
    for (const s of [0, 1]) for (let i = 0; i < 3; i++) { const w = W * (H > W ? .022 : .024), X = s ? W - (i + 1) * w : i * w; x.fillStyle = ['#b3172f', '#d8233f', '#b3172f'][i]; x.beginPath(); x.roundRect(X, -U * .02, w, H + U * .04, w * .4); x.fill(); }
    }
    // Elin gölgesi. Doğru biçimde hayvan elin üstünde belirmeye başlar.
    if (Q.hands.length) { shade ||= document.createElement('canvas'); if (shade.width !== W || shade.height !== H) { shade.width = W; shade.height = H; } const z = shade.getContext('2d'); z.clearRect(0, 0, W, H); for (const h of Q.hands) handShade(z, h.l, h.hs, DARK); x.globalAlpha = Q.phase === 'pose' ? .9 : .22; x.drawImage(shade, 0, 0); x.globalAlpha = 1; } const made = Q.hands[Q.sees]; if (Q.phase === 'pose' && made && Q.hold > .05) { const c = made.l[9], q = clamp(Q.hold / HOLD, 0, 1); for (const [k, w] of [[INK, .024], ['#ffcb2e', .014]]) { x.beginPath(); x.arc(c.x, c.y, made.hs * 1.25, -TAU / 4, -TAU / 4 + TAU * q); x.strokeStyle = k; x.lineWidth = U * w; x.lineCap = 'round'; x.stroke(); } }
    const a = this.puppetAt(Q.pos);
    if (Q.phase === 'walk') { const f = this.puppetFood(), z = f.r * (2 + .15 * Math.sin(t * 5)); x.beginPath(); x.arc(f.x, f.y, f.r * 1.25, 0, TAU); x.fillStyle = '#ffffff88'; x.fill(); pic(FOOD[Q.want], f.x, f.y, z, Math.sin(t * 3) * .12); }
    if (Q.phase === 'show') { const i = Q.t / SHOW, k = Q.seq[Math.floor(i)]; if (Q.t >= 0 && k) { const u = i % 1; beast(x, k, cx, cy, S * 1.15 * Math.min(1, u * 6) * (u > .85 ? (1 - u) / .15 : 1), { t }); } }
    if (Q.phase === 'grow') { const u = clamp(Q.t / .45, 0, 1), e = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; beast(x, Q.want, a.x, a.y, S * Math.max(.01, e), { t, go: .4 }); }
    if (Q.phase === 'walk' || Q.phase === 'eat' && !Q.seq) { const eat = Q.phase === 'eat', hop = eat ? Math.abs(Math.sin(Q.t * 8)) * S * .1 : 0; beast(x, Q.want, a.x, a.y - hop, S, { t, go: eat ? .5 : Q.go, dir: Q.dir }); }
    if (Q.phase === 'eat' && Q.seq) Q.seq.forEach((k, i) => { const n = Q.seq.length, z = Math.min(S, (P.area.x1 - P.area.x0 + S * .6) / n); beast(x, k, cx + (i - (n - 1) / 2) * z, cy - Math.abs(Math.sin(Q.t * 7 + i)) * z * .15, z * .92, { t, go: .5 }); });
    this.puppetCard(x, P, pic);
    if (this.touch && Q.phase === 'pose') P.buttons.forEach((b, i) => { const wag = Q.bad?.i === i ? Math.sin(Q.bad.t * 40) * (1 - Q.bad.t / .6) * b.r * .15 : 0; x.beginPath(); x.arc(b.x + wag, b.y, b.r, 0, TAU); x.fillStyle = '#fff6dc'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke(); x.save(); x.beginPath(); x.arc(b.x + wag, b.y, b.r * .97, 0, TAU); x.clip(); handShade(x, poseOf(pool[i], b.x + wag, b.y + b.r * (pool[i] === 'kopek' ? .1 : pool[i] === 'kirpi' ? .05 : .22), b.r * 1.32), b.r * 1.32, DARK, 1.2); x.restore(); });
    x.restore();
  },
  // Üstteki kart: hayvan ve elin biçimi ya da gölge dizisi.
  puppetCard(x, P, pic) {
    const Q = this.puppet_, { U } = this, { x: X, y: Y, h } = P.card, n = Q.seq ? Q.seq.length : 2, w = h * (.95 * n + .15), t = this.clock; x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, h * .2); x.fillStyle = '#fff6dc'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .008; x.stroke();
    const ask = (cx, on) => { x.font = `800 ${h * .55 * (on ? 1.06 + .06 * Math.sin(t * 6) : 1)}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = on ? '#e5203a' : '#c9a880'; x.fillText('?', cx, Y + h * .04); };
    for (let i = 0; i < n; i++) { const cx = X + (i - (n - 1) / 2) * h * .95; if (Q.seq) { const open = Q.phase === 'show' ? Q.t >= 0 && i <= Q.t / SHOW : i < Q.k || Q.phase === 'eat' || Q.phase === 'grow' && i === Q.k; if (open) beast(x, Q.seq[i], cx, Y, h * .8, { t: 0 }); else ask(cx, Q.phase === 'pose' && i === Q.k); } else if (!i) beast(x, Q.want, cx, Y, h * .84, { t: 0 }); else if (Q.hint || Q.phase !== 'pose') { x.save(); x.beginPath(); x.roundRect(cx - h * .45, Y - h * .47, h * .92, h * .94, h * .18); x.clip(); handShade(x, poseOf(Q.want, cx, Y + h * (Q.want === 'kopek' ? .04 : Q.want === 'kirpi' ? .02 : .1), h * .64), h * .64, DARK, 1.2); x.restore(); } else ask(cx, true); }
  },
  puppetFront() { /* el gölge olarak çizilir, parmak halkası gerekmez */ },
});

function leaves(x, z) { x.strokeStyle = '#6b3d1c'; x.lineWidth = z * .07; x.lineCap = 'round'; x.beginPath(); x.moveTo(-z * .3, z * .4); x.quadraticCurveTo(0, z * .1, z * .15, -z * .38); x.stroke(); for (const [X, Y, a] of [[-.24, .1, -.9], [.08, .22, .9], [-.14, -.16, -.7], [.24, -.06, 1], [.14, -.38, .2]]) { x.save(); x.translate(X * z, Y * z); x.rotate(a); x.beginPath(); x.ellipse(0, 0, z * .11, z * .2, 0, 0, TAU); x.fillStyle = '#3fb24a'; x.fill(); x.strokeStyle = '#1b6a38'; x.lineWidth = z * .03; x.stroke(); x.restore(); } }
// Hayvanın gölgesi: kutusu s, sağa bakar. go yürüme hızıdır.
export function beast(x, k, X, Y, s, { t = 0, go = 0, dir = 1, color = DARK } = {}) {
  x.save(); x.translate(X, Y); x.scale(s / 100 * dir, s / 100); x.fillStyle = x.strokeStyle = color; x.lineCap = x.lineJoin = 'round'; const E = (a, b, rx, ry = rx, r = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, TAU); x.fill(); }, L = (w, ...p) => { x.lineWidth = w; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }, F = (...p) => { x.lineWidth = 4; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fill(); x.stroke(); }, step = Math.sin(t * 13) * go; let eye;
  if (k === 'tavsan') { const h = -Math.abs(Math.sin(t * 9)) * go * 12; x.translate(0, h); E(-9, 17, 28, 21, -.15); E(20, -5, 17, 15); const w = .1 * Math.sin(t * 5) + go * .3; E(12 - w * 14, -31, 6, 20, -.22 - w); E(25 - w * 12, -32, 6, 20, .16 - w); E(-37, 12, 8); E(-18 - step * 4, 37, 15, 6); E(14 + step * 4, 37, 10, 6); eye = [25, -8]; }
  else if (k === 'kus') { const f = Math.sin(t * (6 + go * 8)); x.translate(0, f * 3); E(0, 8, 29, 15, -.12); E(27, -5, 13); F(38, -9, 52, -3, 38, 1); F(-24, 8, -48, -4, -44, 16); x.lineWidth = 4; x.beginPath(); x.moveTo(-14, 6); x.quadraticCurveTo(-24, -10 - f * 22, -14, -20 - f * 24); x.quadraticCurveTo(12, -14 - f * 12, 14, 4); x.closePath(); x.fill(); x.stroke(); eye = [30, -8]; }
  else if (k === 'kopek') { for (const [a, d] of [[-30, 1], [-19, -1], [8, 1], [18, -1]]) L(8, a, 16, a + step * d * 6, 40); E(-6, 9, 31, 15); L(16, 14, 2, 24, -14); E(27, -17, 16, 14); E(41, -11, 11, 8); E(17, -12, 6, 15, .25); L(7, -34, 4, -44, -8, -44 + Math.sin(t * 11) * 6, -20); eye = [31, -21]; }
  else if (k === 'kirpi') { x.beginPath(); for (let i = 0; i <= 22; i++) { const a = Math.PI + i / 22 * Math.PI, r = i % 2 ? 43 : 34; x.lineTo(-5 + Math.cos(a) * r, 28 + Math.sin(a) * r * 1.02); } x.closePath(); x.lineWidth = 3; x.fill(); x.stroke(); F(22, 6, 46, 24, 40, 31, 10, 32); E(46, 24, 4.5); E(-20 + step * 4, 33, 8, 6); E(14 - step * 4, 33, 8, 6); eye = [30, 18]; }
  else { for (const [a, d] of [[-30, 1], [-21, -1], [-4, 1], [4, -1]]) L(6, a, 14, a + step * d * 5, 43); E(-13, 11, 23, 12, -.12); const n = Math.sin(t * 3) * 2; L(13, 2, 6, 18 + n, -34); E(25 + n, -36, 14, 7.5, .25); L(3.5, 15 + n, -40, 13 + n, -49); L(3.5, 21 + n, -41, 21 + n, -50); L(4, -34, 6, -43, 20); eye = [25 + n, -38]; }
  x.beginPath(); x.arc(eye[0], eye[1], 2.8, 0, TAU); x.fillStyle = '#fff0bf'; x.fill(); x.restore();
}
