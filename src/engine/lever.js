// Kaldıraç: robot ya da destek doğru yere taşınır, tahta dengede kalır. Bir yanın gücü ağırlık × desteğe uzaklıktır.
// Kamerada parmak aynı yerde durunca, dokunarak oynarken parmak kalkınca takozlar çekilir ve tahta gerçekten yatar.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
export const ROUNDS = 6, TRIES = 3, ARM = 5, MODES = ['agirlik', 'destek', 'iki'];   // ARM: tahtanın ortasından ucuna kaç çizgi var
const TOYS = ['ayı', 'roket', 'gemi', 'davul', 'top', 'elma', 'ördek'];
GAMES.push({ id: 'lever', icon: 'kaldirac', art: ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uzgun'], behind: true, load: root => import('./lever3d.js').then(m => m.open(root)), modes: MODES.map(id => ({ id, stars: [8, 12, 16] })) });
SPRITES.push('kaldirac');
// items: duran yükler { w ağırlık, s yer }, m: robotun ağırlığı, sol: doğru yer. destek sürümünde taşınan, desteğin kendisidir ve m yoktur.
const FULL = Array.from({ length: ARM * 2 + 1 }, (_, i) => i - ARM);
export const spotsOf = (mode, q) => mode === 'agirlik' ? FULL.filter(s => s > 0) : mode === 'destek' ? FULL.filter(s => s > q.items[0].s && s < q.items[1].s) : FULL.filter(s => s && !q.items.some(i => i.s === s));
// İki yanın gücü: [sol, sağ].
export function sides(q, at) { const fix = q.m ? 0 : at, all = q.m ? [...q.items, { w: q.m, s: at }] : q.items; return [-1, 1].map(d => all.reduce((n, i) => n + Math.max(0, (i.s - fix) * d) * i.w, 0)); }
export function newLevers(mode) {
  const list = [], keys = new Set();
  while (list.length < ROUNDS) {
    const k = list.length, max = k < 2 ? 6 : 12; let q;
    if (mode === 'destek') { const a = int(-ARM, -2), b = int(2, ARM), sol = int(a + 1, b - 1), w = [int(1, max), int(1, max)]; if (!sol || w[0] === w[1] || w[0] * (sol - a) !== w[1] * (b - sol)) continue; q = { items: [{ w: w[0], s: a }, { w: w[1], s: b }], m: 0, sol, at: 0 }; }
    else {
      const items = Array.from({ length: mode === 'iki' ? 2 : 1 }, (_, i) => ({ w: int(1, max), s: mode === 'iki' && k > 2 && i ? int(1, ARM) : -int(1, ARM) })), m = int(1, mode === 'iki' ? 9 : max), sol = -items.reduce((n, i) => n + i.w * i.s, 0) / m;
      if (!sol || !Number.isInteger(sol) || Math.abs(sol) > ARM || items.some(i => i.w === m || i.s === sol) || items[1]?.s === items[0].s) continue;
      q = { items, m, sol }; q.at = pickOne(spotsOf(mode, q).filter(s => s !== sol && Math.abs(s - sol) > 1)); if (q.at === undefined) continue;
    }
    const key = JSON.stringify([q.items, q.m]); if (keys.has(key)) continue; keys.add(key); const toys = [...TOYS].sort(() => Math.random() - .5); q.items.forEach((i, n) => { i.toy = toys[n]; }); list.push(q);
  }
  return list;
}

Object.assign(Game.prototype, {
  leverPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, u = W * (wide ? .0745 : .086), drop = wide ? H * .2 : U * (slim ? .26 : .24), y = H * (wide ? .6 : slim ? .56 : .62);
    return { u, y, drop, x: W / 2, thick: u * .46, z: wide ? Math.min(u * 1.2, H * .15) : u * 1.4, rise: wide ? H * .11 : U * .16, sum: { y: y + drop + U * (wide ? .055 : .075), z: U * (wide ? .055 : .06) }, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, dots: wide ? { x: W * .4, y: H * .085 } : { x: W * .5, y: U * (slim ? .45 : .385) } };
  },
  leverAt(s, P = this.leverPlace()) { return { x: P.x + s * P.u, y: P.y - P.z * .4 }; },
  leverNear(x, P = this.leverPlace()) { const Q = this.lever_, s = (x - P.x) / P.u; return spotsOf(this.mode.id, Q.q).reduce((a, b) => Math.abs(b - s) < Math.abs(a - s) ? b : a); },
  leverSpots() { const Q = this.lever_, P = this.leverPlace(); return Q?.phase === 'plan' ? spotsOf(this.mode.id, Q.q).map(s => ({ id: s, s, ...this.leverAt(s, P) })) : []; },
  leverDeal() { const o = this.lever_, k = (o?.k ?? -1) + 1, list = o?.list || newLevers(this.mode.id); this.lever_ = { k, list, q: list[k], at: list[k].at, view: list[k].at, got: o?.got || [], n: 0, tries: 0, tilt: 0, spin: 0 }; this.leverPlan(); },
  leverPlan() { Object.assign(this.lever_, { phase: 'plan', t: 0, idle: 0, hold: 0, ref: null, stale: null, moved: false, keys: false, step: 0 }); },
  // Yatabileceği en büyük açı: inen uç yere değer, kalkan uç yazıya çıkmaz.
  leverLimit(P, way) { const Q = this.lever_, f = Q.q.m ? 0 : Q.at, half = (ARM + .45) * P.u, down = half - way * f * P.u, up = half + way * f * P.u; return Math.min(.32, Math.asin(Math.min(1, P.drop * .88 / down)), Math.asin(Math.min(1, P.rise / up))); },
  lever(dt, hands) {
    this.stars = this.mode.stars; if (!this.lever_) this.leverDeal(); const Q = this.lever_, P = this.leverPlace(); Q.t += dt; Q.view += (Q.at - Q.view) * (1 - Math.exp(-dt * 16));
    if (Q.phase !== 'plan') { this.leverTip(dt, P); return; }
    Q.idle += dt; Q.tilt *= Math.exp(-dt * 9); Q.spin = 0;
    const go = this.fire_, a = this.arrow; this.fire_ = false; if (Q.t < .35) return;
    const seen = hands.filter(h => !h.lost && h.l[8].y > P.y - P.z * 2.4 && h.l[8].y < P.y + P.drop * 1.35).sort((a, b) => Math.abs(a.l[8].x - P.x - Q.at * P.u) - Math.abs(b.l[8].x - P.x - Q.at * P.u))[0], set = s => { if (s === Q.at) return false; Q.at = s; Q.moved = true; Q.idle = 0; Q.hold = 0; this.say('tick', .6); return true; };
    if (a?.x) { Q.step -= dt; if (Q.step <= 0) { const L = spotsOf(this.mode.id, Q.q); set(L[clamp(L.indexOf(Q.at) + Math.sign(a.x), 0, L.length - 1)]); Q.step = .22; Q.keys = true; } } else Q.step = 0;
    if (seen) {
      const x = seen.l[8].x, s = this.leverNear(x, P); Q.keys = false;
      // Önceki denemeden kalan parmak, yerinden oynayana kadar sayılmaz.
      if (!this.touch && Q.t < .7) Q.stale = x; if (Q.stale !== null && Math.abs(x - Q.stale) < P.u * .6) { Q.hold = 0; return; } Q.stale = null;
      // İki çizginin arasında titreyen parmak yeri değiştirmez.
      if (Math.abs(x - P.x - s * P.u) < P.u * .42 || Math.abs(x - P.x - Q.at * P.u) > P.u * .8) set(s); Q.moved = true;
      Q.hold = this.touch ? 0 : Q.hold + dt / 1.4;
    } else if (this.touch) Q.hold = Q.moved && !Q.keys ? Q.hold + dt / .7 : 0; else Q.hold = 0;
    if (Q.hold >= 1 || go && (Q.keys || Q.moved)) this.leverDrop();
  },
  // Takozlar çekilir.
  leverDrop() { const Q = this.lever_, [l, r] = sides(Q.q, Q.at); Object.assign(Q, { phase: 'drop', t: 0, hold: 0, way: Math.sign(r - l), hit: false, spin: l === r ? .35 : 0 }); if (!Q.way) this.leverWin(TRIES - Q.tries); else this.say('launch', .5); },
  leverWin(n) { const Q = this.lever_, p = this.leverAt(Q.at); Q.n = n; Q.got[Q.k] = n; this.series = n === TRIES ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); if (!n) return; this.gain(n, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 8 * n); if (n === TRIES) this.confetti(); this.say('star'); },
  leverTip(dt, P) {
    const Q = this.lever_;
    if (!Q.way) { Q.spin += (-Q.tilt * 70 - Q.spin * 5) * dt; Q.tilt += Q.spin * dt; if (Q.t > 3) { if (Q.k >= ROUNDS - 1) this.finish(); else this.leverDeal(); } return; }
    const max = this.leverLimit(P, Q.way); Q.spin += Q.way * 2.4 * dt; Q.tilt += Q.spin * dt; if (Q.tilt * Q.way > max) { Q.tilt = max * Q.way; if (!Q.hit) { Q.hit = true; this.say('bonk', .8); } Q.spin *= -.35; }
    if (Q.t < 2.3) return; Q.tries++; if (Q.tries < TRIES) this.leverPlan(); else { Object.assign(Q, { at: Q.q.sol, phase: 'drop', t: 0, way: 0, spin: 0, told: true }); this.leverWin(0); this.say('miss', .7); }
  },
  leverWord() { const Q = this.lever_, w = T.leverWords; if (Q.phase === 'drop') return w[Q.told ? 7 : Q.way ? 6 : Q.n === TRIES ? 4 : 5]; return Q.k < 2 && Q.moved ? w[this.touch ? 3 : 2] : w[this.mode.id === 'destek' ? 1 : 0]; },

  // ---- çizim
  leverDraw(x) {
    const Q = this.lever_; if (!Q || this.over) return; const { U, W, H } = this, P = this.leverPlace(), t = this.clock, cam = !this.touch, { q } = Q, plan = Q.phase === 'plan', base = P.y + P.drop, fix = q.m ? 0 : Q.view, [l, r] = sides(q, Q.at), ok = !plan && !Q.way;
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.lineJoin = 'round'; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    const scene = this.view?.scene?.seesaw ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round';
    if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, base); g.addColorStop(0, '#57b9f0'); g.addColorStop(1, '#fff1cf'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#9ad97a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(W * i / 5, base + U * .03, W * .13, 0, TAU); x.fill(); } }
    this.handsBehind?.(x);   // gerçek el tahtanın ve yüklerin arkasında kalır
    if (this.view?.fon) { if (!scene) { x.fillStyle = '#1d4a1a50'; x.beginPath(); x.ellipse(W / 2, base, W * .48, U * .03, 0, 0, TAU); x.fill(); } } else { x.fillStyle = cam ? '#58b04ab0' : '#58b04a'; x.fillRect(0, base, W, H - base); x.strokeStyle = '#2f7d31'; x.lineWidth = U * .008; x.beginPath(); x.moveTo(0, base); x.lineTo(W, base); x.stroke(); }
    const top = P.y + P.thick, fx = P.x + fix * P.u, glow = plan && !q.m;
    if (scene) { const dt = clamp(t - (Q.seen ?? t), 0, .1); Q.seen = t; x.drawImage(scene.render({ Q, P, W, H, t, dt, cam, fix, plan, ok }), 0, 0, W, H); }
    // Takozlar yalnızca düşünürken durur.
    if (plan && !scene) for (const d of [-1, 1]) { const X = P.x + d * ARM * P.u; x.beginPath(); x.roundRect(X - P.u * .16, top, P.u * .32, base - top, P.u * .06); x.fillStyle = '#c9b7ff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); }
    if (!scene) { x.beginPath(); x.moveTo(fx, top - P.thick * .3); x.lineTo(fx + P.u * .62, base); x.lineTo(fx - P.u * .62, base); x.closePath(); x.fillStyle = glow ? '#ffcb2e' : '#ff7a3d'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .008; x.stroke(); }
    x.save(); if (!scene) { x.translate(fx, P.y + P.thick / 2); x.rotate(Q.tilt); x.translate(-fx, -P.y - P.thick / 2); seesaw(x, P, U, fix); }
    const tag = (X, Y, c, w, on) => { x.beginPath(); x.arc(X, Y, c, 0, TAU); x.fillStyle = on ? '#ffcb2e' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); x.font = `800 ${c * (w > 9 ? 1.15 : 1.4)}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(w, X, Y + c * .07); };
    const load = (k, s, w, on) => { const X = P.x + s * P.u, z = P.z, hop = ok && !Q.told ? Math.abs(Math.sin(t * 7 + s)) * z * .1 : 0; if (scene) { const c = z * .24, p = scene.spot(s, (z * (k.startsWith('robot') ? 1.05 : .97) + c * .8 + hop) / P.u); tag(p.x, p.y, c, w, on); return; } if (on) { x.beginPath(); x.ellipse(X, P.y, z * .6, z * .13, 0, 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); } x.drawImage(sticker(k), X - z / 2, P.y - z * .97 - hop, z, z); tag(X, P.y - z * .97 - z * .192 - hop, z * .24, w, on); };
    for (const i of q.items) load(i.toy, i.s, i.w); if (q.m) load(ok && !Q.told ? 'robot-sevinc' : !plan && Q.way ? 'robot-uzgun' : 'robot-merhaba', Q.view, q.m, plan); x.restore();
    if (plan) { const X = P.x + Q.view * P.u, Y = q.m ? P.y - P.z * (scene ? 1.24 : 1.16) : base + U * .012, g = P.u * (q.m ? .46 : .82) + Math.sin(t * 5) * U * .006, s = P.u * .17; if (Q.hold <= .06) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(X + d * (g + s), Y - (q.m ? 0 : s * 1.6)); x.lineTo(X + d * g, Y - s - (q.m ? 0 : s * 1.6)); x.lineTo(X + d * g, Y + s - (q.m ? 0 : s * 1.6)); x.closePath(); x.fillStyle = '#ffe14d'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); } if (Q.hold > .06) { const R = q.m ? P.z * .31 : P.u * .3, y = q.m ? Y : P.y + P.drop * .7; x.beginPath(); x.arc(X, y, R, 0, TAU); x.strokeStyle = INK; x.lineWidth = U * .02; x.stroke(); x.beginPath(); x.arc(X, y, R, -TAU / 4, -TAU / 4 + TAU * clamp(Q.hold, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .012; x.stroke(); } }
    // İki yanın hesabı: ilk soruda, ilk yanlıştan sonra, uzun düşünülünce ve sonuçta yazar.
    if (!plan || !Q.k || Q.tries || Q.idle > 14) { const all = q.m ? [...q.items, { w: q.m, s: Q.at }] : q.items, c = q.m ? 0 : Q.at, { y, z } = P.sum; [-1, 1].forEach((d, i) => { const L = all.filter(o => (o.s - c) * d > 0), v = [l, r][i]; label(L.length ? `${L.map(o => `${o.w} × ${Math.abs(o.s - c)}`).join(' + ')} = ${v}` : '0', P.x + d * W * .245, y, z, W * .4, l === r ? '#a8ffc0' : v > (i ? l : r) ? '#ffd38a' : '#fff'); }); label(l === r ? '=' : l > r ? '>' : '<', P.x, y, z * 1.25, W * .08, l === r ? '#a8ffc0' : '#ffd38a'); }
    const w = P.text; label(this.leverWord(), w.x, w.y, w.z, w.w, !plan && (Q.way || Q.told) ? '#ffd0d6' : '#fff'); for (let i = 0; i < ROUNDS; i++) { const n = Q.got[i]; x.beginPath(); x.arc(P.dots.x + (i - (ROUNDS - 1) / 2) * U * .06, P.dots.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['#8f8aa8', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    x.restore();
  },
  leverFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Çizgili tahta: sayılar desteğe uzaklıktır, destek kayınca değişir. Kart ve kapak da bunu çizer.
export function seesaw(x, { x: X, y, u, thick }, U, fix = 0) {
  const half = (ARM + .45) * u; x.beginPath(); x.roundRect(X - half, y, half * 2, thick, thick * .3); x.fillStyle = '#e2a35a'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .008; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${thick * .78}px ${FONT}`; const f = Math.round(fix);
  for (const s of FULL) { if (s < ARM) { x.beginPath(); x.moveTo(X + (s + .5) * u, y + thick * .12); x.lineTo(X + (s + .5) * u, y + thick * .4); x.strokeStyle = '#8a5423'; x.lineWidth = U * .004; x.stroke(); } if (s !== f) { x.fillStyle = '#4a2a10'; x.fillText(Math.abs(s - f), X + s * u, y + thick * .54); } }
}
