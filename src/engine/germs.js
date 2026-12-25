// Mikrop avı: mercek büyük bir elin üstünde gezdirilir, saklanan mikroplar bulunur. Sonra el köpükle ovalanır, su hepsini götürür.
// Çizilen el oyuncunun değil, oyunun elidir. Yerler elin kendi ölçüsündedir: parmak ucu yukarıda, bilek y = 1,1 yakınında.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { wrapText } from './facts.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export const RULES = { kolay: { n: 3, r: .07, lens: .2, dots: true, walk: 0 }, orta: { n: 5, r: .055, lens: .17, dots: false, walk: 0 }, zor: { n: 7, r: .045, lens: .15, dots: false, walk: .05 } };
export const ROUNDS = 3, HOLD = .6, FULL = .95;
const HINT = 9, ZOOM = 1.7, SKINS = [['#f2b98f', '#d08d63'], ['#8a5638', '#643a22'], ['#c98a5c', '#a06439'], ['#ffd9b8', '#e0a880']], KINDS = ['#7be04a', '#c06bff', '#ff7a59', '#35c9d6'];
// Elin parçaları: iki ucu yuvarlak çubuklar [x1, y1, x2, y2, yarıçap]. İlk beşi parmak, sonuncusu kol.
const BARS = [[.33, .64, .25, .21, .078], [.47, .6, .45, .1, .082], [.61, .62, .65, .16, .078], [.73, .7, .84, .35, .068], [.34, .9, .07, .62, .085], [.37, .72, .42, .98, .13], [.52, .7, .5, 1, .15], [.65, .76, .58, .98, .14], [.5, 1, .5, 3.4, .17]];
const away = (x, y, [a, b, c, d]) => { const k = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); return Math.hypot(x - a - (c - a) * k, y - b - (d - b) * k); };
// Nokta elin içinde mi; pay kadar kenardan uzak. Kol sayılmaz, bilek y = 1,1 ile biter.
export const onHand = (x, y, pay = 0) => y < 1.1 && BARS.some(b => away(x, y, b) < b[4] - pay);
// Saklanma yerleri: parmak uçları, parmak araları, başparmak dibi, avuç ve bilek. Elleri yıkarken en çok unutulan yerler.
export const HIDES = [[.26, .25], [.45, .14], [.65, .2], [.83, .38], [.1, .65], [.36, .57], [.53, .55], [.67, .68], [.25, .83], [.5, .82], [.62, .95], [.44, 1.04], [.35, .74]];
// Köpüklenecek noktalar.
export const CELLS = []; for (let y = .04; y < 1.1; y += .062) for (let x = 0; x < .95; x += .062) if (onHand(x, y, .008)) CELLS.push([x, y]);
GAMES.push({ id: 'germs', icon: 'mikrop', art: ['robot-merhaba', 'robot-sevinc', 'robot-dusun'], behind: true, modes: Object.entries({ kolay: [14, 20, 25], orta: [20, 29, 36], zor: [26, 38, 47] }).map(([id, stars]) => ({ id, stars })) });
SPRITES.push('mikrop');

Object.assign(Game.prototype, {
  // Dikeyde parmaklar yukarı bakar, yatayda sola; kol ekranın kenarından girer.
  germsPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5, flip = this.germs_?.flip ? -1 : 1, mid = .455;
    if (!tall) { const s = H * .625, X = W * .28, Y = H * .592; return { tall: false, s, flip, at: (u, v) => ({ x: X + v * s, y: Y + (u - mid) * s * flip }), back: (x, y) => [(y - Y) / s * flip + mid, (x - X) / s], card: { x: W * .025, y: H * .3, w: W * .215, h: H * .56 }, text: { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, dots: { x: W * .4, y: H * .085 } }; }
    const top = U * (slim ? .61 : .5), side = slim ? 0 : W * .21, ch = U * .19, y0 = slim ? top + ch + U * .02 : top, s = Math.min((W * .95 - side) / .96, (H - U * .2 - y0) / 1.1), X = side + (W - side) / 2, Y = y0 + Math.max(0, (H - U * .2 - y0 - s * 1.1) / 2);
    return { tall: slim, s, flip, at: (u, v) => ({ x: X + (u - mid) * s * flip, y: Y + v * s }), back: (x, y) => [(x - X) / s * flip + mid, (y - Y) / s], card: slim ? { x: W * .04, y: top, w: W * .92, h: ch } : { x: W * .025, y: top + U * .02, w: side, h: U * .42 }, text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .048, w: W * .92 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) } };
  },
  germsLens() { return this.U * RULES[this.mode.id].lens; },
  germsDeal() {
    const o = this.germs_, r = RULES[this.mode.id], k = (o?.k ?? -1) + 1, spots = [], kinds = mixed([0, 1, 2, 3]); for (const p of mixed(HIDES)) if (spots.length < r.n && spots.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > .17)) spots.push(p); for (const p of mixed(HIDES)) if (spots.length < r.n && !spots.includes(p)) spots.push(p);
    this.germs_ = { k, flip: k % 2 === 1, nails: k % 2 === 1, skin: o?.skin === undefined ? Math.random() * 4 | 0 : (o.skin + 1) % 4, facts: o?.facts || mixed(T.germsFacts.map((_, i) => i)), bugs: spots.map(([x, y], i) => ({ x, y, kind: kinds[i % 4], a: rnd(0, TAU), held: 0, found: false, age: 0, seen: 0 })), foam: CELLS.map(() => 0), size: CELLS.map(() => rnd(.8, 1.25)), lens: o?.lens || [], idle: 0, hint: false, phase: 'find', t: 0, done: o?.done || [] };
  },
  germsPart() { const f = this.germs_.foam; return f.filter(v => v >= 1).length / f.length; },
  germs(dt, hands) {
    this.stars = this.mode.stars; if (!this.germs_) this.germsDeal(); const Q = this.germs_, P = this.germsPlace(), r = RULES[this.mode.id], R = this.germsLens(), live = hands.filter(h => !h.lost); Q.t += dt; Q.idle += dt; for (const b of Q.bugs) { b.age += dt; b.seen = Math.max(0, b.seen - dt); }
    Q.lens = live.map(h => ({ x: h.l[8].x, y: h.l[8].y }));
    if (Q.phase === 'find') {
      for (const b of Q.bugs) {
        if (b.found) continue; if (r.walk) { b.a += rnd(-3, 3) * dt; const x = b.x + Math.cos(b.a) * r.walk * dt, y = b.y + Math.sin(b.a) * r.walk * dt; if (onHand(x, y, .03)) { b.x = x; b.y = y; } else b.a += Math.PI * rnd(.6, 1.4); }
        const p = P.at(b.x, b.y), d = Math.min(...Q.lens.map(l => Math.hypot(l.x - p.x, l.y - p.y)), 9 * R); if (d < R * .9) b.seen = .3; b.held = d < R * .55 ? b.held + dt : Math.max(0, b.held - dt * 2);
        if (b.held >= HOLD) { b.found = true; b.age = 0; this.gain(Q.hint ? 1 : 2, p.x, p.y); this.burst(p.x, p.y, KINDS[b.kind], 10); this.say('pop'); Q.idle = 0; Q.hint = false; }
      }
      if (Q.idle > HINT) Q.hint = true; if (Q.bugs.every(b => b.found)) Object.assign(Q, { phase: 'wash', t: -.5, idle: 0 }); return;
    }
    if (Q.phase === 'wash') {
      if (Q.t < 0) return; const brush = this.U * .115, tips = live.flatMap(h => [h.l[8], h.c]).filter(Boolean); let fresh = 0; CELLS.forEach(([u, v], i) => { if (Q.foam[i] >= 1) return; const p = P.at(u, v); if (tips.some(q => Math.hypot(q.x - p.x, q.y - p.y) < brush)) { Q.foam[i] += dt * 9; if (Q.foam[i] >= 1) fresh++; } }); if (fresh) { Q.idle = 0; Q.suds = (Q.suds || 0) + fresh; if (Q.suds > 9) { Q.suds = 0; this.chime(this.germsPart() * 12 | 0, .35); } }
      if (this.germsPart() >= FULL) { const n = Q.t < 12 ? 3 : Q.t < 25 ? 2 : 1, p = P.at(.5, .7); Object.assign(Q, { phase: 'rinse', t: 0, n }); Q.done[Q.k] = n; this.say('splash'); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.gain(n, p.x, p.y); } return;
    }
    if (Q.phase === 'rinse' && Q.t > 1.7) { Object.assign(Q, { phase: 'clean', t: 0 }); this.say('star'); this.confetti(); }
    if (Q.phase === 'clean' && Q.t > 3.6) { if (Q.k >= ROUNDS - 1) this.finish(); else this.germsDeal(); }
  },
  germsWord() { return T.germsWords[{ find: 0, wash: 1, rinse: 2, clean: 3 }[this.germs_.phase]]; },

  // ---- çizim
  germsDraw(x) {
    const Q = this.germs_; if (!Q || this.over) return; const { U, W, H } = this, P = this.germsPlace(), r = RULES[this.mode.id], t = this.clock, cam = !this.touch, s = P.s;
    const txt = (str, X, Y, z, c, max = 0, line = 0) => { x.font = `800 ${z}px ${FONT}`; if (max) { const m = x.measureText(str).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(str, X, Y); } x.fillStyle = c; x.fillText(str, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2fb7c9'); g.addColorStop(1, '#17588f'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffff1c'; x.lineWidth = U * .006; const q = U * .16; x.beginPath(); for (let i = q; i < W; i += q) { x.moveTo(i, 0); x.lineTo(i, H); } for (let i = q; i < H; i += q) { x.moveTo(0, i); x.lineTo(W, i); } x.stroke(); }
    this.handsBehind?.(x);   // gerçek el, çizilen elin arkasında kalır
    const hand = () => bigHand(x, P.at, s, SKINS[Q.skin], Q.nails, U * .008), wet = Q.phase === 'rinse' ? clamp(Q.t / 1.5, 0, 1) : Q.phase === 'clean' ? 1 : 0, line = wet * 1.15;
    hand(); const bug = (b, big, m) => { const p = P.at(b.x, b.y); drawGerm(x, p.x, p.y, s * r.r * big, KINDS[b.kind], t + b.a, m); };
    for (const b of Q.bugs) if (b.found) { if (b.y < line) continue; const k = b.age < .3 ? 1 + .5 * Math.sin(b.age / .3 * Math.PI) : 1; bug(b, k * .95, Q.phase === 'find' ? 'saskin' : 'kork'); } else if (r.dots || Q.hint) { const p = P.at(b.x, b.y), k = Q.hint ? 1 + .35 * Math.sin(t * 7) : 1; x.beginPath(); x.arc(p.x, p.y, U * .012 * k, 0, TAU); x.fillStyle = Q.hint ? '#ffe14d' : `${KINDS[b.kind]}`; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .004; x.stroke(); }
    // Köpük, sonra yukarıdan inen su.
    CELLS.forEach(([u, v], i) => { const f = clamp(Q.foam[i], 0, 1); if (f <= 0 || v < line) return; const p = P.at(u, v), z = s * .052 * f * Q.size[i]; x.beginPath(); x.arc(p.x + Math.sin(t * 2 + i) * z * .1, p.y, z, 0, TAU); x.fillStyle = '#ffffffe8'; x.fill(); x.strokeStyle = '#8fd8f5'; x.lineWidth = U * .003; x.stroke(); });
    if (Q.phase === 'rinse') for (let i = 0; i < 26; i++) { const a = P.at(-.02 + (i * .618 % 1) * .96, Math.max(-.1, line - .5 + i % 5 * .06)), b = P.at(-.02 + (i * .618 % 1) * .96, line + .04 * Math.sin(i * 3)); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.strokeStyle = i % 3 ? '#7fdcffb0' : '#ffffffc0'; x.lineWidth = s * .035; x.stroke(); }
    if (Q.phase === 'clean') for (let i = 0; i < 7; i++) { const [u, v] = HIDES[(i * 5 + Q.k) % HIDES.length], p = P.at(u, v), z = U * .035 * Math.abs(Math.sin(t * 3 + i)); x.beginPath(); for (let k = 0; k < 8; k++) x.lineTo(p.x + Math.cos(k * TAU / 8) * (k % 2 ? z * .3 : z), p.y + Math.sin(k * TAU / 8) * (k % 2 ? z * .3 : z)); x.closePath(); x.fillStyle = '#fff'; x.fill(); }
    // Mercek: altındaki el ve mikroplar büyür.
    if (Q.phase === 'find') for (const l of Q.lens) {
      const R = this.germsLens(); x.save(); x.beginPath(); x.arc(l.x, l.y, R, 0, TAU); x.fillStyle = '#d9f6ff'; x.fill(); x.clip(); x.translate(l.x, l.y); x.scale(ZOOM, ZOOM); x.translate(-l.x, -l.y); hand(); for (const b of Q.bugs) bug(b, 1, b.found ? 'saskin' : 'gul'); x.restore();
      x.beginPath(); x.moveTo(l.x + R * .74, l.y + R * .74); x.lineTo(l.x + R * 1.35, l.y + R * 1.35); for (const [c, w] of [[INK, .24], ['#ff9d3d', .15]]) { x.strokeStyle = c; x.lineWidth = R * w; x.stroke(); } for (const [c, w] of [[INK, .15], ['#ffe9b8', .08]]) { x.beginPath(); x.arc(l.x, l.y, R, 0, TAU); x.strokeStyle = c; x.lineWidth = R * w; x.stroke(); }
      const h = Math.max(0, ...Q.bugs.filter(b => !b.found).map(b => { const p = P.at(b.x, b.y); return Math.hypot(p.x - l.x, p.y - l.y) < R * .6 ? b.held : 0; })) / HOLD; if (h > .05) { x.beginPath(); x.arc(l.x, l.y, R, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#3ed35c'; x.lineWidth = R * .1; x.stroke(); } x.beginPath(); x.arc(l.x, l.y, R * .8, TAU * .58, TAU * .7); x.strokeStyle = '#ffffffb0'; x.lineWidth = R * .06; x.stroke();
    }
    if (Q.phase === 'wash') for (const l of Q.lens) for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(l.x + Math.cos(i * 1.05 + t * 3) * U * .045, l.y + Math.sin(i * 1.05 + t * 3) * U * .045, U * (.028 + i % 3 * .008), 0, TAU); x.fillStyle = '#ffffffd8'; x.fill(); x.strokeStyle = '#8fd8f5'; x.lineWidth = U * .004; x.stroke(); }
    this.germsCard(x, P, r, cam, t);
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.germsWord(), P.text.x, P.text.y, P.text.z, '#fff', P.text.w, .22); x.restore();
  },
  // Kart: bulunan mikroplar, sonra köpük çubuğu, en sonda yıkama bilgisi.
  germsCard(x, P, r, cam, t) {
    const Q = this.germs_, { U } = this, c = P.card, clean = Q.phase === 'clean'; x.beginPath(); x.roundRect(c.x, c.y, c.w, c.h, U * .03); x.fillStyle = clean ? '#1f7a43ee' : cam ? '#1c1430c8' : '#1c1430b0'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.stroke();
    const z = P.tall ? c.h * .9 : Math.min(c.w * .8, c.h * .4), bot = sticker(clean ? 'robot-sevinc' : Q.phase === 'find' ? 'robot-dusun' : 'robot-merhaba'); x.drawImage(bot, P.tall ? c.x + c.h * .05 : c.x + c.w / 2 - z / 2, c.y + c.h * .03 + Math.sin(t * 2.5) * z * .02, z, z); const A = P.tall ? { x: c.x + c.h * 1.05, y: c.y, w: c.w - c.h * 1.15, h: c.h } : { x: c.x + c.w * .06, y: c.y + z + c.h * .04, w: c.w * .88, h: c.h - z - c.h * .07 };
    if (clean) { const f = wrapText(x, T.germsFacts[Q.facts[Q.k % Q.facts.length]], A.w, A.h * .9, U * .046); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${f.z}px ${FONT}`; x.fillStyle = '#fff'; f.lines.forEach((l, i) => x.fillText(l, A.x + A.w / 2, A.y + A.h / 2 + (i - (f.lines.length - 1) / 2) * f.z * 1.2)); return; }
    if (Q.phase === 'find') { const cols = P.tall ? r.n : r.n > 3 ? 3 : 2, rows = Math.ceil(r.n / cols), q = Math.min(A.w / cols, A.h / rows, U * .15); Q.bugs.forEach((b, i) => { const row = i / cols | 0, inRow = Math.min(cols, r.n - row * cols), X = A.x + A.w / 2 + (i % cols - (inRow - 1) / 2) * q, Y = A.y + A.h / 2 + (row - (rows - 1) / 2) * q, on = [...Q.bugs].filter(b => b.found)[i]; if (on) drawGerm(x, X, Y, q * .32, KINDS[on.kind], t + i, 'gul'); else { x.beginPath(); x.arc(X, Y, q * .32, 0, TAU); x.fillStyle = '#ffffff24'; x.fill(); x.strokeStyle = '#ffffff70'; x.lineWidth = q * .04; x.stroke(); } }); return; }
    const k = this.germsPart() / FULL, w = A.w * .92, h = U * .05, X = A.x + (A.w - w) / 2, Y = A.y + A.h / 2 - h / 2; x.beginPath(); x.roundRect(X, Y, w, h, h / 2); x.fillStyle = '#ffffff30'; x.fill(); x.beginPath(); x.roundRect(X, Y, Math.max(h, w * clamp(k, 0, 1)), h, h / 2); x.fillStyle = '#7fdcff'; x.fill(); x.beginPath(); x.roundRect(X, Y, w, h, h / 2); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke();
  },
});
// Oyunun büyük eli. at(u, v) elin ölçüsünü ekrana çevirir. Kart ve kapak da bunu çizer.
export function bigHand(x, at, s, [skin, dark], nails, line) {
  const all = (w, c) => { x.strokeStyle = c; for (const [a, b, d, e, r] of BARS) { const p = at(a, b), q = at(d, e); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.lineWidth = r * 2 * s + w; x.stroke(); } }; x.lineCap = 'round'; all(line * 2, INK); all(0, skin);
  const curve = (...p) => { const q = p.map(([u, v]) => at(u, v)); x.beginPath(); x.moveTo(q[0].x, q[0].y); x.quadraticCurveTo(q[1].x, q[1].y, q[2].x, q[2].y); x.stroke(); }; x.strokeStyle = dark; x.lineWidth = s * .012;
  if (nails) { [[.25, .185], [.45, .072], [.65, .135], [.845, .325], [.052, .6]].forEach(([u, v], i) => { const p = at(u, v); x.beginPath(); x.ellipse(p.x, p.y, s * (i === 3 ? .034 : .042), s * (i === 3 ? .034 : .042), 0, 0, TAU); x.fillStyle = '#ffe3dc'; x.fill(); x.stroke(); }); for (const [u, v] of [[.285, .42], [.46, .35], [.63, .4], [.785, .53], [.2, .755]]) curve([u - .035, v], [u, v - .02], [u + .035, v]); }
  else { curve([.3, .72], [.47, .8], [.7, .72]); curve([.3, .78], [.47, .84], [.62, .87]); curve([.42, .75], [.36, .9], [.43, 1.02]); for (const [u, v] of [[.29, .42], [.46, .36], [.63, .39], [.785, .53], [.2, .75]]) curve([u - .035, v], [u, v + .012], [u + .035, v]); }
}
// Komik mikrop: yumru yumru gövde, iki göz. mood: gul, saskin ya da kork.
export function drawGerm(x, X, Y, r, color, t, mood = 'gul') {
  x.save(); x.translate(X, Y); x.rotate(Math.sin(t * 2.3) * .16); x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i * TAU / 9, k = r * (1.22 + .08 * Math.sin(t * 5 + i * 2)); x.beginPath(); x.moveTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); x.lineTo(Math.cos(a) * k, Math.sin(a) * k); x.strokeStyle = INK; x.lineWidth = r * .32; x.stroke(); x.strokeStyle = color; x.lineWidth = r * .18; x.stroke(); }
  x.beginPath(); x.arc(0, 0, r * .92, 0, TAU); x.fillStyle = color; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .1; x.stroke(); x.beginPath(); x.ellipse(-r * .35, -r * .55, r * .22, r * .12, -.6, 0, TAU); x.fillStyle = '#ffffffa0'; x.fill();
  for (const k of [-1, 1]) { x.beginPath(); x.arc(k * r * .33, -r * .12, r * (mood === 'gul' ? .24 : .29), 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .06; x.stroke(); x.beginPath(); x.arc(k * r * .33 + Math.sin(t * 1.7) * r * .07, -r * .1, r * .11, 0, TAU); x.fillStyle = INK; x.fill(); }
  x.beginPath(); if (mood === 'gul') { x.arc(0, r * .2, r * .3, .15 * Math.PI, .85 * Math.PI); x.strokeStyle = INK; x.lineWidth = r * .1; x.stroke(); } else { x.ellipse(0, r * .46, r * (mood === 'kork' ? .24 : .15), r * .17, 0, 0, TAU); x.fillStyle = INK; x.fill(); } x.restore();
}
