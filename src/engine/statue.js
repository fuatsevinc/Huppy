// Heykel ol: müzik çalarken havadaki notalar elle yakalanır, müzik susunca eller kıpırdamadan durur. Tek kişiliktir.
// Müziği duymayan da oynayabilsin diye duruş yazıyla, buz çerçevesiyle ve taşa dönen robotla da gösterilir.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// n: tur sayısı. grace: müzik susunca durmak için tanınan süre. still: kaç saniye durulacağı. tol: elin kayabileceği yer, el boyu cinsinden. tease: dururken kelebek ve notalar şaşırtır.
export const RULES = { kolay: { n: 6, dance: [5, 7], grace: 1, still: 2, tol: .62 }, orta: { n: 7, dance: [4, 8], grace: .75, still: 3, tol: .45 }, zor: { n: 8, dance: [3, 9], grace: .55, still: 4, tol: .34, tease: true } };
export const LEAST = 2;   // müzik susmadan önce yakalanması gereken nota
const TUNE = ['neseli', 'spor', 'macera'], POSE = ['sevinc', 'merhaba', 'tamam'], COLORS = ['#ff4f8f', '#ffb21a', '#1fc2a4', '#8c5cf0', '#2f8cff'];
// Ölçüler robot boyuna göre. Üst yüzey ayakların altında sabit kalır.
function stoneBase(x, cx, cy, size, frozen) {
  x.save();
  x.translate(cx, cy);
  x.scale(size, size);
  const oval = (y, r, depth, fill) => {
    x.beginPath();
    x.ellipse(0, y, r, depth, 0, 0, TAU);
    x.fillStyle = fill;
    x.fill();
  };
  oval(.074, .385, .05, '#100f344d');
  const face = x.createLinearGradient(-.36, 0, .36, 0);
  face.addColorStop(0, '#595573');
  face.addColorStop(.21, frozen ? '#d3efff' : '#e0d9ce');
  face.addColorStop(.52, frozen ? '#98c8e9' : '#aba8b9');
  face.addColorStop(.88, '#656081');
  face.addColorStop(1, '#918fa9');
  for (const [r, y, h] of [[.36, .005, .055], [.295, -.058, .063]]) {
    x.fillStyle = face;
    x.beginPath();
    x.ellipse(0, y + h, r, .033, 0, 0, Math.PI);
    x.lineTo(-r, y);
    x.lineTo(r, y);
    x.closePath();
    x.fill();
    x.strokeStyle = '#292345';
    x.lineWidth = .008;
    x.stroke();
    oval(y + .009, r, .033, '#ffffff80');
    oval(y, r, .033, frozen ? '#e5faff' : '#f8ebd9');
    oval(y, r - .016, .026, frozen ? '#9ccae4' : '#bbb4bc');
  }
  oval(-.056, .17, .021, '#20193655');
  x.restore();
}

GAMES.push({ id: 'statue', icon: 'heykel', art: ['nota', 'y-kelebek', ...POSE.map(k => 'robot-' + k)], behind: true, modes: [{ id: 'kolay', stars: [15, 30, 42] }, { id: 'orta', stars: [18, 34, 50] }, { id: 'zor', stars: [20, 38, 56] }] });
SPRITES.push('heykel');

Object.assign(Game.prototype, {
  statuePlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, top = wide ? H * .3 : U * (slim ? .62 : .52), end = wide ? H * .885 : H - U * (slim ? .3 : .25), r = U * (wide ? .075 : .085), z = wide ? Math.min(H * .44, W * .29) : Math.min(W * .46, (end - top) * .36);
    return { r, field: wide ? { l: Math.max(W * .32, W * .17 + z * .58 + r), r: W * .88, t: top + r * 1.2, b: end - r * 1.2 } : { l: r * 1.3, r: W - r * 1.3, t: top + r * 1.2, b: end - z * 1.1 - r * 1.2 }, bot: { x: wide ? W * .17 : W / 2, y: end - z * .58, z }, text: wide ? { x: W * .4, y: H * .2, z: H * .06, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .058, w: W * .9 }, stars: wide ? { x: W * .4, y: H * .085, r: Math.min(H * .03, W * .02) } : { x: W * .5, y: U * (slim ? .45 : .385), r: U * .028 } };
  },
  statueAt(o, P = this.statuePlace()) { const f = P.field, t = this.clock + o.p; return { x: f.l + (f.r - f.l) * o.u, y: f.t + (f.b - f.t) * o.v + Math.sin(t * 2.2) * P.r * .16, r: P.r }; },
  statueSpots() { const Q = this.statue_, P = this.statuePlace(); return Q?.phase === 'dance' ? Q.notes.map((o, i) => ({ id: i, ...this.statueAt(o, P) })) : []; },
  statueDeal() { const o = this.statue_, k = (o?.k ?? -1) + 1, [a, b] = RULES[this.mode.id].dance; this.statue_ = { k, phase: 'dance', t: 0, len: k ? rnd(a, b) : b, got: 0, next: 0, notes: [], marks: new Map(), still: 0, stars: o?.stars || [], over: false, w: this.W }; },
  // Yeni nota ellerden ve öteki notalardan uzakta doğar; yakalamak için kolu oynatmak gerekir.
  statueNote(hands) {
    const Q = this.statue_, P = this.statuePlace(), far = [...hands.map(h => h.c), ...Q.notes.map(n => this.statueAt(n, P))]; let best = null, most = -1;
    for (let i = 0; i < 24; i++) { const n = { u: Math.random(), v: Math.random(), p: rnd(0, 6), c: Q.k + Q.got + Q.notes.length, age: 0 }, d = Math.min(9999, ...far.map(p => dist(p, this.statueAt(n, P)))); if (d > most) { best = n; most = d; } } if (most > P.r * 2.6) Q.notes.push(best);
  },
  // hush: bu karede fon müziği susar. tune: turun ezgisi.
  statue(dt, hands) { this.statueStep(dt, hands); const Q = this.statue_; this.hush = Q.phase !== 'dance'; this.tune = TUNE[Q.k % TUNE.length]; },
  statueStep(dt, hands) {
    this.stars = this.mode.stars; if (!this.statue_) this.statueDeal(); const Q = this.statue_, R = RULES[this.mode.id], seen = hands.filter(h => !h.lost); Q.t += dt; for (const n of Q.notes) n.age += dt;
    if (Q.w !== this.W) { Q.w = this.W; Q.marks.clear(); }   // ekran dönünce ellerin yeri yeniden alınır
    if (Q.phase === 'won' || Q.phase === 'lost') { if (Q.t > 2.2) { if (Q.k >= R.n - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.statueDeal(); } return; }
    if (Q.phase === 'dance') {
      if ((Q.next -= dt) <= 0 && Q.notes.length < 3) { Q.next = .45; this.statueNote(seen); }
      const P = this.statuePlace(); Q.notes = Q.notes.filter(n => { const s = this.statueAt(n, P); if (n.age < .2 || !seen.some(h => this.touches(h, s))) return true; Q.got++; this.series = 0; this.gain(1, s.x, s.y); this.burst(s.x, s.y, COLORS[n.c % 5], 14); this.chime([0, 2, 4, 5, 7, 9][Q.got % 6], .5); return false; });
      if (Q.t > Q.len && Q.got >= LEAST) { Object.assign(Q, { phase: 'freeze', t: 0, still: 0 }); Q.marks.clear(); if (!R.tease) Q.notes = []; }
      return;
    }
    if (Q.t < R.grace) return;
    for (const h of seen) {
      let m = Q.marks.get(h.id);
      // Parmağını kaldırıp başka yere basan da kıpırdamış sayılır; kamerada elin yeniden bulunması sayılmaz.
      if (!m) { const near = [...Q.marks.values()].find(m => dist(m, h.c) < h.hs * R.tol); if (this.touch && h.tap && !near) return this.statueEnd(false); m = near || { ...h.c, now: { ...h.c }, hs: h.hs, d: 0, n: 0, age: 0 }; Q.marks.set(h.id, m); }
      // El noktaları titrer: duruş yeri ilk çeyrek saniyenin ortalamasıdır, elin yeri de yumuşatılarak ölçülür.
      const e = 1 - Math.exp(-dt * 18); m.now.x += (h.c.x - m.now.x) * e; m.now.y += (h.c.y - m.now.y) * e; if ((m.age += dt) < .25) { m.n++; m.x += (h.c.x - m.x) / m.n; m.y += (h.c.y - m.y) / m.n; }
      m.d = dist(m, m.now) / (m.hs * R.tol); if (m.d > 1) return this.statueEnd(false);
    }
    if (seen.length || this.touch) Q.still += dt; if (Q.still >= R.still) this.statueEnd(true);
  },
  statueEnd(ok) {
    const Q = this.statue_, { bot: b } = this.statuePlace(); Q.phase = ok ? 'won' : 'lost'; Q.t = 0; Q.notes = []; Q.stars[Q.k] = ok; this.series = 0; if (!ok) { this.say('miss', .8); return; }
    this.gain(3, b.x, b.y - b.z * .4); this.confetti(); this.say('star');
  },

  // ---- çizim
  statueDraw(x) {
    const Q = this.statue_; if (!Q || this.over) return; const { U, W, H } = this, R = RULES[this.mode.id], P = this.statuePlace(), t = this.clock, w = T.statueWords, dance = Q.phase === 'dance', freeze = Q.phase === 'freeze', b = P.bot;
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    // Dans pisti: kamerasız oynarken sahne ve ışıklar. Müzik susunca ortalık maviye döner.
    const scene = this.touch && this.view?.fon; if (scene && freeze) { x.fillStyle = '#9fdcff66'; x.fillRect(0, 0, W, H); }   // donunca oda buz mavisi olur
    if (this.touch && !scene) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, freeze ? '#4d8fc4' : '#5b2bc4'); g.addColorStop(1, freeze ? '#c6ecff' : '#ff6fae'); x.fillStyle = g; x.fillRect(0, 0, W, H); if (!freeze) for (let i = 0; i < 4; i++) { const a = Math.sin(t * 1.3 + i * 1.7) * .35, X = W * (i + .5) / 4; x.fillStyle = COLORS[i] + '40'; x.beginPath(); x.moveTo(X, -U * .05); x.lineTo(X + Math.sin(a - .16) * H * 1.3, H * 1.2); x.lineTo(X + Math.sin(a + .16) * H * 1.3, H * 1.2); x.fill(); } x.fillStyle = freeze ? '#e8f7ff' : '#3a1c86'; x.fillRect(0, b.y + b.z * .5, W, H); }
    if (freeze) { const e = clamp(Q.t * 4, 0, 1), m = U * .055 * e; for (let i = 0; i < 3; i++) { x.strokeStyle = '#bfeaff' + ['60', '90', 'e0'][i]; x.lineWidth = m * (3 - i) * .7; x.strokeRect(0, 0, W, H); } }
    this.handsBehind?.(x);   // gerçek el sahnenin önünde, notaların arkasında
    // Robot müzikle dans eder, müzik susunca kaidesinin üstünde taş kesilir. Çevresindeki halka duruşun süresidir.
    const y0 = b.y + b.z * .5;
    stoneBase(x, b.x, y0, b.z, freeze);
    const pose = POSE[Q.k % 3], beat = t * 5.2, hop = dance ? Math.abs(Math.sin(beat)) * b.z * .07 : Q.phase === 'won' ? Math.abs(Math.sin(t * 8)) * b.z * .1 : 0, lean = dance ? Math.sin(beat) * .16 : Q.phase === 'lost' ? Math.sin(Q.t * 30) * .06 * Math.max(0, 1 - Q.t) : .1;
    x.save(); x.translate(b.x, y0 - b.z * .02 - hop); x.rotate(lean); x.scale(1, 1 + (dance ? Math.cos(beat * 2) * .025 : 0)); x.drawImage(freeze ? stone('robot-' + (dance ? POSE[(beat / Math.PI | 0) % 3] : pose)) : sticker('robot-' + (dance ? POSE[(beat / Math.PI | 0) % 3] : pose)), -b.z / 2, -b.z, b.z, b.z); x.restore();
    if (freeze) { const f = clamp(Q.still / R.still, 0, 1), r = b.z * .56; for (const [c, l, q] of [[INK, .03, 1], ['#ffffff', .018, 1], ['#ffb21a', .018, f]]) { if (!q) continue; x.beginPath(); x.arc(b.x, b.y, r, -TAU / 4, -TAU / 4 + TAU * q); x.strokeStyle = c; x.lineWidth = U * l; x.stroke(); } }
    // Notalar. Zor sürümde müzik susunca da asılı kalıp eli kandırırlar.
    for (const n of Q.notes) { const s = this.statueAt(n, P), r = s.r * clamp(n.age * 5, .01, 1), a = Math.sin(t * 3 + n.p) * .18; x.save(); x.translate(s.x, s.y); x.rotate(a); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = COLORS[n.c % 5]; x.fill(); x.lineWidth = U * .006; x.strokeStyle = '#fff'; x.stroke(); x.drawImage(sprite('nota'), -r * .78, -r * .78, r * 1.56, r * 1.56); x.restore(); }
    if (freeze && R.tease && Q.t > R.grace) { const q = Q.t * 1.1, f = P.field, z = U * .17, X = (f.l + f.r) / 2 + Math.sin(q) * (f.r - f.l) * .42, Y = (f.t + f.b) / 2 + Math.sin(q * 2.3) * (f.b - f.t) * .36; x.save(); x.translate(X, Y); x.rotate(Math.cos(q) * .3); x.scale(.45 + .55 * Math.abs(Math.sin(t * 11)), 1); x.drawImage(sticker('y-kelebek'), -z / 2, -z / 2, z, z); x.restore(); }
    const say = Q.phase === 'won' ? w[2] : Q.phase === 'lost' ? w[3] : freeze ? w[R.tease && Q.t > 1.6 ? 4 : 1] : w[0], pop = freeze ? 1 + .25 * Math.max(0, 1 - Q.t * 3) : 1; label(say, P.text.x, P.text.y, P.text.z * pop, P.text.w, freeze ? '#c9f0ff' : Q.phase === 'lost' ? '#ffd0d6' : '#fff');
    for (let i = 0; i < R.n; i++) { const s = P.stars, on = Q.stars[i]; star(x, s.x + (i - (R.n - 1) / 2) * s.r * 2.5, s.y, s.r * (Q.phase === 'won' && i === Q.k ? 1.25 + .12 * Math.sin(t * 9) : i === Q.k ? 1.15 : 1), on ? '#ffcb2e' : on === false ? '#8f8aa8' : i === Q.k ? '#ffffffc0' : '#ffffff50'); }
    x.restore();
  },
  // Dururken elin çevresindeki halka kayabileceği yeri gösterir; el kenara yaklaştıkça kızarır.
  statueFront(x, hands) {
    const Q = this.statue_, { U } = this, R = RULES[this.mode.id]; x.save();
    if (Q?.phase === 'freeze') for (const m of new Set(Q.marks.values())) { x.beginPath(); x.arc(m.x, m.y, m.hs * (R.tol + .35), 0, TAU); for (const [c, w] of [[INK, .016], [m.d > .75 ? '#ff3d5a' : m.d > .45 ? '#ffcb2e' : '#3fe07a', .009]]) { x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
    else for (const { l: { 9: c } } of hands) for (const [k, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(c.x, c.y, U * .025, 0, TAU); x.strokeStyle = k; x.lineWidth = U * w; x.stroke(); }
    x.restore();
  },
});
// Robotun taş hali bir kez çizilir: renkleri gider, gölgesi griye çekilir.
const stones = {};
function stone(name) {
  if (stones[name]) return stones[name]; const s = sticker(name); if (!(s.width > 1)) return s;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = s.width; c.height = s.height; x.drawImage(s, 0, 0); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#c9cfdd'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(s, 0, 0); return stones[name] = c;
}
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
