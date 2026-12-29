// Buz Küpleri: donmuş gölde küpler bir yöne kayar, aynı sayılar birleşip iki katı olur. Onluk sürümünde toplamı 10 olan iki küp eriyip gider.
import { boardText } from './checkers.js';
import { GAMES, Game, SPRITES } from './games.js';
import './rooms.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => 1 - (1 - t) ** 3;
export const N = 4, DIRS = { sol: [-1, 0], sağ: [1, 0], yukarı: [0, -1], aşağı: [0, 1] };
// base: ilk sayı. goal: bu küp olunca (Onluk'ta bu kadar onluk yapılınca) oyun biter. safe: yer kalmayınca can gitmez.
export const CUBES = { kolay: { base: 1, goal: 64, safe: true }, klasik: { base: 2, goal: 512 }, onluk: { ten: true, goal: 40 } };
const STARS = { kolay: [15, 35, 55], klasik: [50, 120, 230], onluk: [10, 25, 40] };
// Küpün rengi: sayı büyüdükçe soğuktan sıcağa gider.
export const TONES = ['#bfe9ff', '#7fd0f7', '#3f9fe8', '#3b6fe0', '#6a4fd8', '#a548d0', '#dd4a9c', '#ee5350', '#f58a2a', '#f7c331'];
export const toneOf = (v, ten) => TONES[ten ? v - 1 : Math.min(TONES.length - 1, Math.round(Math.log2(v)))];
GAMES.push({ id: 'cubes', icon: 'buzkup', art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun'], behind: true, load: root => import('./cubes3d.js').then(m => m.open(root)), modes: Object.entries(CUBES).map(([id, r]) => ({ id, stars: STARS[id], def: r.safe ? {} : { lives: 3 } })) });
SPRITES.push('buzkup');

// Küpleri kaydırır. cells: {x, y, v} listesi. Dönen: kalanlar yeni yerinde, gone: üstüne binilen küpler, made: birleşmeler, moved: bir şey oynadı mı.
export function slide(cells, [dx, dy], ten = false) {
  const keep = [], gone = [], made = []; let moved = false;
  for (let line = 0; line < N; line++) {
    const row = cells.filter(c => (dx ? c.y : c.x) === line).sort((a, b) => dx ? (a.x - b.x) * -dx : (a.y - b.y) * -dy); let k = 0, last = null;
    for (const c of row) {
      const at = i => dx ? { x: dx > 0 ? N - 1 - i : i, y: line } : { x: line, y: dy > 0 ? N - 1 - i : i }, joins = last && !last.used && (ten ? last.c.v + c.v === 10 : last.c.v === c.v);
      const p = at(joins ? k - 1 : k); if (p.x !== c.x || p.y !== c.y) moved = true;
      if (joins) { last.used = true; gone.push({ c, ...p }); if (ten) { gone.push({ c: last.c, ...p }); keep.splice(keep.findIndex(q => q.c === last.c), 1); k--; } made.push({ c: last.c, v: ten ? 10 : c.v * 2, ...p }); }
      else { keep.push({ c, ...p }); last = { c, used: false }; k++; }
    }
  }
  return { keep, gone, made, moved };
}
export const stuck = (cells, ten) => Object.values(DIRS).every(d => !slide(cells, d, ten).moved);

Object.assign(Game.prototype, {
  // bx, by: tahtanın ortası, s: kenarı (ekranda). pad: kamerada parmağın çıkacağı halka; el yakınken de yetişilen yerde durur.
  cubesPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, s = tall ? U * (slim ? .85 : .74) : H * .72, bx = tall ? W / 2 : W * (tiny ? .47 : .54), by = tall ? H - U * (slim ? .34 : .16) - s * .46 : H * .56, R = U * .15;
    const P = { bx, by, s, tall, slim, tiny, pad: { x: bx, y: Math.min(by, H - U * .42 - R), r: R }, text: tall ? slim || tiny ? { x: W / 2, y: U * (H > W * 1.9 ? .5 : .35), z: U * .048, w: W * .92, lines: 1 } : { x: W * .4, y: U * .07, z: U * .04, w: W * .46, lines: 2 } : { x: W * (tiny ? .35 : .4), y: H * .1, z: H * .055, w: W * (tiny ? .43 : .5), lines: 1 } };
    this.view?.scene?.build(P, W, H, this.mode.id); return P;
  },
  cubesAt(x, y, P) { const q = this.view?.scene; if (q) return q.see(x, y); const c = P.s / N; return { x: P.bx - P.s / 2 + (x + .5) * c, y: P.by - P.s / 2 + (y + .5) * c }; },
  cubesDrop() {
    const Q = this.cubes_, free = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!Q.cells.some(c => c.x === x && c.y === y)) free.push({ x, y }); if (!free.length) return; const p = free[Math.floor(Math.random() * free.length)], R = CUBES[this.mode.id]; let v;
    // Onluk'ta gelen küp arada bir tahtadaki bir küpün eşi olur, yoksa oyun şansa kalırdı.
    if (R.ten) { const lone = Q.cells.filter(c => Q.cells.filter(q => q.v === 10 - c.v).length < Q.cells.filter(q => q.v === c.v).length); v = lone.length && Math.random() < .2 ? 10 - lone[Math.floor(Math.random() * lone.length)].v : 1 + Math.floor(Math.random() * 9); } else v = Math.random() < .88 ? R.base : R.base * 2;
    Q.cells.push({ id: Q.ids++, v, ...p, fx: p.x, fy: p.y, m: 1, age: 0, pop: 9 });
  },
  cubesDeal() { this.cubes_ = { cells: [], gone: [], tens: [], ids: 0, moves: 0, top: CUBES[this.mode.id].base || 0, joins: 0, phase: 'oyna', t: 0, dir: null, dirAt: 9, happy: 9, end: 0, next: null, hold: null, armed: false, no: 9 }; this.cubesDrop(); this.cubesDrop(); },
  // Bir yöne kaydır. Kayarken gelen ikinci hareket sıraya girer.
  cubesGo(name) {
    const Q = this.cubes_, R = CUBES[this.mode.id]; if (Q.phase === 'kay') { Q.next = name; return; } if (Q.phase !== 'oyna') return; Q.dir = DIRS[name]; Q.dirAt = 0; const r = slide(Q.cells, Q.dir, R.ten); if (!r.moved) { Q.no = 0; this.tick?.(); return; }
    const go = ({ c, x, y }) => Object.assign(c, { fx: c.x, fy: c.y, x, y, m: 0 }); r.keep.forEach(go); r.gone.forEach(go); Q.cells = r.keep.map(k => k.c); Q.gone = r.gone.map(k => k.c); Q.made = r.made; Q.phase = 'kay'; Q.t = 0; Q.moves++;
  },
  cubesLand() {
    const Q = this.cubes_, R = CUBES[this.mode.id], P = this.cubesPlace(); Q.phase = 'oyna'; Q.gone = [];
    for (const { c, v, x, y } of Q.made) { const p = this.cubesAt(x, y, P); Q.joins++; Q.happy = 0; Q.age = 0; this.gain(1, p.x, p.y); this.burst(p.x, p.y, R.ten ? '#ffcb2e' : toneOf(v), R.ten ? 16 : 10); if (R.ten) { Q.tens.push({ x, y, t: 0 }); this.chime([0, 2, 4, 7, 9, 12][(Q.joins - 1) % 6], .7); } else { c.v = v; c.pop = 0; Q.top = Math.max(Q.top, v); this.chime([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(9, Math.round(Math.log2(v)))], .7); } }
    if (R.ten) Q.top = Q.joins; Q.made = []; if (Q.top >= R.goal) { Q.phase = 'bitti'; Q.end = .001; this.confetti(); this.say('star'); return; }
    this.cubesDrop(); if (stuck(Q.cells, R.ten)) { Q.phase = 'kir'; Q.t = 0; Q.next = null; if (!R.safe) this.lose(1.6); else this.say('miss'); } else if (Q.next) { const n = Q.next; Q.next = null; this.cubesGo(n); }
  },
  // Yer kalmayınca robot üç küpü kırar: en küçükler gider, Onluk'ta eşi olmayanlar.
  cubesBreak() {
    const Q = this.cubes_, R = CUBES[this.mode.id], P = this.cubesPlace(), many = c => Q.cells.filter(q => q.v === 10 - c.v).length, out = Q.cells.slice().sort((a, b) => R.ten ? many(a) - many(b) : a.v - b.v).slice(0, R.ten ? 5 : 3); for (const c of out) { const p = this.cubesAt(c.x, c.y, P); this.burst(p.x, p.y, '#dff4ff', 18); } Q.broke = out; Q.cells = Q.cells.filter(c => !out.includes(c)); this.shake = .25;
  },
  // Kamerada parmak halkanın içinden bir yöne çıkınca, dokunarak ekranda kaydırınca, klavyede oka basınca.
  cubesSwipe(hands, P) {
    const Q = this.cubes_, { U } = this, way = (x, y, k) => Math.abs(x) > Math.abs(y) * k ? x > 0 ? 'sağ' : 'sol' : Math.abs(y) > Math.abs(x) * k ? y > 0 ? 'aşağı' : 'yukarı' : null;
    const a = this.arrow, key = a && way(a.x, a.y, 1); if (key !== Q.key) { Q.key = key; if (key) return key; }
    if (this.touch) { const f = this.flick; this.flick = null; return f && way(f.x, f.y, 1); }
    const h = hands.filter(q => !q.lost).sort((p, q) => (q.id === Q.hold?.id) - (p.id === Q.hold?.id))[0]; if (!h) { Q.hold = null; Q.armed = false; Q.tip = null; return null; } const p = h.l[8];
    Q.hold = { id: h.id }; Q.tip = p; const x = p.x - P.pad.x, y = p.y - P.pad.y, d = Math.hypot(x, y); if (d < P.pad.r * .62) Q.armed = true; if (!Q.armed || d < P.pad.r) return null; const w = way(x, y, 1.15); if (w) Q.armed = false; return w;
  },
  cubes(dt, hands) {
    this.stars = this.mode.stars; if (!this.cubes_) this.cubesDeal(); const Q = this.cubes_, P = this.cubesPlace(); Q.t += dt; Q.dirAt += dt; Q.happy += dt; Q.no += dt; for (const c of [...Q.cells, ...Q.gone]) { c.age += dt; c.pop += dt; c.m = Math.min(1, c.m + dt / .16); } for (const s of Q.tens) s.t += dt; Q.tens = Q.tens.filter(s => s.t < 1);
    if (Q.end) { Q.end += dt; if (Q.end > 2.8) this.finish(); return; } const w = this.cubesSwipe(hands, P);
    if (Q.phase === 'kir') { if (!CUBES[this.mode.id].safe && this.lives <= 0) return; if (Q.t > .75 && !Q.broke) this.cubesBreak(); if (Q.t > 1.5) { Q.broke = null; Q.phase = 'oyna'; } return; }
    if (w) this.cubesGo(w); if (Q.phase === 'kay' && Q.t >= .16) this.cubesLand();
  },
  cubesWord() { const Q = this.cubes_, w = T.cubesWords, R = CUBES[this.mode.id]; if (Q.end) return w[4]; if (Q.phase === 'kir') return !R.safe && this.lives <= 0 ? w[6] : w[3]; if (!this.touch && Q.tip && !Q.armed && Q.moves < 4 && Q.moves) return w[7]; if (Q.moves < 2) return w[this.touch ? 1 : 0]; if (Q.moves < 9) return w[R.ten ? 5 : 2]; return w[R.ten ? 9 : 8].replace('{a}', Q.top).replace('{b}', R.goal); },

  // ---- çizim
  cubesDraw(x) {
    const Q = this.cubes_; if (!Q || this.over) return; const { W, H, U } = this, P = this.cubesPlace(), t = this.clock, cam = !this.touch, scene = this.view?.scene, R = CUBES[this.mode.id], hurt = Q.phase === 'kir', all = [...Q.gone, ...Q.cells]; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const now = performance.now(), art = scene.render({ g: this, Q, all, t, dt: Math.min(.1, (now - (this.cubesLast || now)) / 1000), hurt, ten: R.ten }); this.cubesLast = now; x.drawImage(art, 0, 0, W, H); if (cam) { x.globalAlpha = .5; this.handsBehind?.(x); x.globalAlpha = 1; } }
    else {
      if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f86c9'); g.addColorStop(1, '#15336b'); x.fillStyle = g; x.fillRect(0, 0, W, H); } this.handsBehind?.(x);
      const c = P.s / N, X = P.bx - P.s / 2, Y = P.by - P.s / 2; x.beginPath(); x.roundRect(X - c * .08, Y - c * .08, P.s + c * .16, P.s + c * .16, c * .2); x.fillStyle = cam ? '#1d4f8c80' : '#1d4f8c'; x.fill(); x.strokeStyle = '#ffffffc0'; x.lineWidth = c * .05; x.stroke(); for (let i = 0; i < N * N; i++) { x.beginPath(); x.roundRect(X + (i % N + .06) * c, Y + ((i / N | 0) + .06) * c, c * .88, c * .88, c * .16); x.fillStyle = '#ffffff22'; x.fill(); }
      for (const q of all) { const k = ease(q.m), z = c * .88 * (q.age < .2 ? q.age / .2 : 1) * (q.pop < .2 ? 1 + .18 * Math.sin(q.pop / .2 * Math.PI) : 1); drawCube(x, X + (q.fx + (q.x - q.fx) * k + .5) * c, Y + (q.fy + (q.y - q.fy) * k + .5) * c, z, q.v, R.ten); }
      const z = U * .3, bot = P.tall ? [W * .24, P.by - P.s / 2 - z * .45] : [Math.max(z * .5, (P.bx - P.s / 2) * .5), H * .62]; this.roomsBot(x, hurt ? 'robot-uzgun' : Q.end || Q.happy < .8 ? 'robot-sevinc' : Q.moves ? 'robot-dusun' : 'robot-merhaba', ...bot, z, { t, seed: 1 });
    }
    if (cam && !Q.end && !hurt) {
      const { x: X, y: Y, r } = P.pad, on = Q.armed; x.globalAlpha = Q.tip ? 1 : .6; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.strokeStyle = '#1c143070'; x.lineWidth = r * .1; x.stroke(); x.strokeStyle = on ? '#ffd766' : '#ffffffb0'; x.lineWidth = r * .055; x.stroke(); if (!on && Q.tip) { x.beginPath(); x.arc(X, Y, r * .5 * (1 + .06 * Math.sin(t * 6)), 0, TAU); x.fillStyle = '#ffd76650'; x.fill(); }
      for (const d of Object.values(DIRS)) { const hot = Q.dir === d && Q.dirAt < .4, k = r * (1.22 + (on ? .06 * Math.sin(t * 6) : 0)), z = r * (hot ? .26 : .17); x.save(); x.translate(X + d[0] * k, Y + d[1] * k); x.rotate(Math.atan2(d[1], d[0])); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z * .5, -z); x.lineTo(-z * .5, z); x.closePath(); x.strokeStyle = '#1c143090'; x.lineWidth = z * .35; x.stroke(); x.fillStyle = hot ? '#ffd766' : '#fff'; x.fill(); x.restore(); }
      if (Q.tip) { x.beginPath(); x.arc(Q.tip.x, Q.tip.y, r * .14, 0, TAU); x.fillStyle = on ? '#ffcb2e' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .04; x.stroke(); } x.globalAlpha = 1; if (scene) { x.save(); if (P.tall) x.translate(W - U * .33, P.by - P.s * .36 - U * .19 - (H - U * .36)); this.wildMirror?.(x); x.restore(); }
      x.globalAlpha = 1;
    }
    boardText(x, this.cubesWord(), P.text, hurt ? '#ffd0d6' : '#fff'); x.restore();
  },
});
// Düz çizilmiş buz küpü: ana sayfa kartında, kapakta ve üç boyutlu sahne açılamazsa.
export function drawCube(x, X, Y, z, v, ten = false) {
  if (z <= 0) return; const s = z / 2, r = z * .18; x.save(); x.translate(X, Y); x.beginPath(); x.roundRect(-s, -s, z, z, r); x.fillStyle = toneOf(v, ten); x.fill(); const g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#ffffffa0'); g.addColorStop(.45, '#ffffff10'); g.addColorStop(1, '#0a1a5040'); x.fillStyle = g; x.fill(); x.strokeStyle = '#ffffffb0'; x.lineWidth = z * .05; x.stroke(); cubeText(x, v, z); x.restore();
}
export function cubeText(x, v, z) { const n = String(v), f = z * [0, .66, .54, .40, .32][n.length]; x.font = `800 ${f}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#12245c'; x.lineWidth = f * .17; x.strokeText(n, 0, f * .06); x.fillStyle = '#fff'; x.fillText(n, 0, f * .06); if (v === 6 || v === 9) { x.fillRect(-f * .22, f * .46, f * .44, f * .07); } }
