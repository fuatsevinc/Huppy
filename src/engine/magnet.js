// Mıknatıs labirenti: parmak bir mıknatıstır, çelik top labirentte onun peşinden gelir. Duvar topu tutar ama mıknatısın çekmesini kesmez.
// Labirent hep yatay hesaplanır; dar ekranda yalnızca çizimi çevrilir. Sahne magnet3d.js'tedir; açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0], D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const MINE = '#1fc24a';   // oyuncunun mıknatısı yeşil, topu kaçıran mıknatıs kırmızıdır
export const BALL = .2, WALL = .06, TAKE = .34, SINK = .28;   // birim: bir karenin kenarı
// size: karelerin sayısı. pits: çukur sayısı. reds: topu kendine çeken kırmızı mıknatıs sayısı. time: bir labirentin süresi.
export const MAZES = {
  kolay: { size: [[4, 3], [4, 3], [5, 3], [5, 3], [5, 3]], pits: 0, reds: 0, time: 60 },
  orta: { size: [[5, 3], [5, 3], [6, 3], [6, 3], [6, 4]], pits: 1, reds: 0, time: 50 },
  zor: { size: [[6, 3], [6, 3], [6, 4], [6, 4], [6, 4]], pits: 1, reds: 1, time: 50 },
};
GAMES.push({ id: 'magnet', icon: 'nal', art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'yıldız'], behind: true, load: root => import('./magnet3d.js').then(m => m.open(root)), modes: Object.keys(MAZES).map(id => ({ id, stars: [5, 9, 13] })) });
SPRITES.push('nal');

const cellAt = (a, i) => ({ x: i % a + .5, y: (i / a | 0) + .5 });
// Komşu kareler ve aralarındaki geçit. Geçidin adı iki karenin sırasıdır, küçük olan önce.
const beside = (a, b, i) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [i % a + dx, (i / a | 0) + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < a && y < b).map(([x, y]) => y * a + x), gate = (i, j) => Math.min(i, j) + '-' + Math.max(i, j);
// İki kare arasındaki yol. avoid: girilmeyecek kareler.
export function pathTo(M, from, to, avoid = []) {
  const back = new Map([[from, -1]]), q = [from]; while (q.length) { const v = q.shift(); if (v === to) break; for (const w of beside(M.a, M.b, v)) if (M.open.has(gate(v, w)) && !back.has(w) && !avoid.includes(w)) { back.set(w, v); q.push(w); } }
  if (!back.has(to)) return null; const p = []; for (let v = to; v >= 0; v = back.get(v)) p.unshift(v); return p;
}
// Çıkmaz sokaklar: birinde robot, ikisinde yıldız durur; çukur ve kırmızı mıknatıs da oradadır, yani yolun üstüne hiç gelmez.
export function newMagnetMaze(mode, k) {
  const { size, pits, reds } = MAZES[mode], [a, b] = size[k], n = a * b;
  for (;;) {
    const open = new Set(), start = (Math.random() * b | 0) * a, seen = new Set([start]);
    while (seen.size < n) { const [v, w] = pickOne([...seen].flatMap(v => beside(a, b, v).filter(w => !seen.has(w)).map(w => [v, w]))); open.add(gate(v, w)); seen.add(w); }
    const M = { a, b, open, start }, far = i => pathTo(M, start, i).length, ends = [...seen].filter(i => i !== start && beside(a, b, i).filter(w => open.has(gate(i, w))).length === 1).sort((x, y) => far(y) - far(x)); if (ends.length < 3 + pits + reds) continue;
    const [exit, ...rest] = ends, bad = rest.filter(i => far(i) > 2).slice(-pits - reds || rest.length), traps = pits + reds ? bad.sort(() => Math.random() - .5) : []; if (traps.length < pits + reds || far(exit) < a) continue;
    // Kırmızı mıknatıs başlangıca uzak durur, yoksa top daha oyun başlamadan ona gider.
    const s = cellAt(a, start), red = traps.filter(i => D(cellAt(a, i), s) > 2.2).slice(0, reds); if (red.length < reds) continue;
    const stars = rest.filter(i => !traps.includes(i)).slice(0, 2); if (stars.length < 2) continue;
    return { ...M, exit, stars, reds: red, pits: traps.filter(i => !red.includes(i)), walls: wallsOf(M) };
  }
}
function wallsOf({ a, b, open }) {
  const W = [[0, 0, a, 0], [0, b, a, b], [0, 0, 0, b], [a, 0, a, b]]; for (let i = 0; i < a * b; i++) { const x = i % a, y = i / a | 0; if (x < a - 1 && !open.has(gate(i, i + 1))) W.push([x + 1, y, x + 1, y + 1]); if (y < b - 1 && !open.has(gate(i, i + a))) W.push([x, y + 1, x + 1, y + 1]); } return W;
}
// Mıknatısın çekme gücü: yakındayken güçlü, uzaklaştıkça hızla azalır.
export const pull = d => 15 * Math.min(d / .3, 1) / (1 + (d / 1.1) ** 3), redPull = d => 7 / (1 + (d / .6) ** 2);
// Topu bir adım yürütür. at: oyuncunun mıknatısı, yoksa null.
export function roll(ball, M, at, dt) {
  const n = Math.max(1, Math.ceil(dt / .004)), h = dt / n;
  for (let s = 0; s < n; s++) {
    let fx = 0, fy = 0; const add = (p, f) => { const d = D(p, ball); if (d > 1e-6) { fx += (p.x - ball.x) / d * f(d); fy += (p.y - ball.y) / d * f(d); } }; if (at) add(at, pull); for (const i of M.reds) add(cellAt(M.a, i), redPull);
    const f = Math.hypot(fx, fy), slow = Math.exp(-h * 4.5); if (f < .7) fx = fy = 0; ball.vx = (ball.vx + fx * h) * slow; ball.vy = (ball.vy + fy * h) * slow; if (!fx && !fy && Math.hypot(ball.vx, ball.vy) < .04) ball.vx = ball.vy = 0; ball.x += ball.vx * h; ball.y += ball.vy * h;
    for (const [x1, y1, x2, y2] of M.walls) { const px = clamp(ball.x, x1, x2), py = clamp(ball.y, y1, y2), dx = ball.x - px, dy = ball.y - py, d = Math.hypot(dx, dy), R = BALL + WALL; if (d >= R || d < 1e-9) continue; const nx = dx / d, ny = dy / d, v = ball.vx * nx + ball.vy * ny; ball.x = px + nx * R; ball.y = py + ny * R; if (v < 0) { ball.hit = Math.max(ball.hit || 0, -v); ball.vx -= v * nx * 1.25; ball.vy -= v * ny * 1.25; } }
  }
}

Object.assign(Game.prototype, {
  magnetPlace() {
    const { U, W, H } = this, { a, b } = this.magnet_.M, tall = H > W, slim = H > W * 1.5, top = tall ? U * (slim ? .64 : .54) : H * .3, end = tall ? H - U * (slim ? .32 : .26) : H * .885, w = W * (tall ? .94 : .8);
    // Labirent ekrana hangi yönde büyük sığıyorsa öyle çizilir.
    const fit = (c, r) => Math.min(w / (c + .52), (end - top + H * .015) / (r + .52), U * .3), flip = fit(b, a) > fit(a, b), u = flip ? fit(b, a) : fit(a, b);
    return { u, flip, x: W / 2 - (flip ? b : a) * u / 2, y: (top + end) / 2 - (flip ? a : b) * u / 2, text: tall ? { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .92 } : { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, dots: tall ? { x: W * .5, y: U * (slim ? .45 : .385) } : { x: W * .4, y: H * .085 } };
  },
  magnetAt(p, P = this.magnetPlace()) { return P.flip ? { x: P.x + p.y * P.u, y: P.y + p.x * P.u } : { x: P.x + p.x * P.u, y: P.y + p.y * P.u }; },
  magnetFrom(p, P = this.magnetPlace()) { const x = (p.x - P.x) / P.u, y = (p.y - P.y) / P.u; return P.flip ? { x: y, y: x } : { x, y }; },
  magnetSpots() { const Q = this.magnet_; if (Q?.phase !== 'roll') return []; return [Q.M.exit, ...Q.M.stars].map(i => this.magnetAt(cellAt(Q.M.a, i))); },
  magnetDeal() { const o = this.magnet_, k = (o?.k ?? -1) + 1, M = newMagnetMaze(this.mode.id, k), s = cellAt(M.a, M.start); this.magnet_ = { k, M, phase: 'roll', t: 0, left: MAZES[this.mode.id].time, ball: { ...s, vx: 0, vy: 0 }, got: [], at: null, why: 0, end: 0, far: 0, done: o?.done || [], taught: o?.taught || 0, turn: 0 }; },
  // Çukura düşen ya da kırmızı mıknatısa yapışan top başa döner. Toplanan yıldızlar kalır, kaybedilen süredir.
  magnetLose(why) { const Q = this.magnet_; Object.assign(Q, { phase: 'lost', t: 0, why }); this.say(why === 4 ? 'bonk' : 'miss', .7); },
  magnetEnd(end) {
    const Q = this.magnet_, n = Q.got.length + (end ? 1 : 0), p = this.magnetAt(cellAt(Q.M.a, Q.M.exit)); Object.assign(Q, { phase: 'won', t: 0, end: end ? n === 3 ? 5 : 6 : 7, n }); Q.done[Q.k] = n; this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series);
    if (!end) { this.say('miss', .5); return; } this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#3ed35c', 14); if (n === 3) this.confetti(); this.say('star');
  },
  magnet(dt, hands) {
    this.stars = this.mode.stars; if (!this.magnet_) this.magnetDeal(); const Q = this.magnet_, { M, ball } = Q; Q.t += dt;
    if (Q.phase === 'won') { if (Q.t > 1.9) { if (Q.k >= MAZES[this.mode.id].size.length - 1) this.finish(); else this.magnetDeal(); } return; }
    if (Q.phase === 'lost') { if (Q.t > 1.3) { Object.assign(ball, cellAt(M.a, M.start), { vx: 0, vy: 0, hit: 0 }); Object.assign(Q, { phase: 'roll', t: 0 }); } return; }
    // İki elden topa yakın olanı mıknatıstır.
    const P = this.magnetPlace(), tips = hands.filter(h => !h.lost).map(h => this.magnetFrom(h.l[8], P)).sort((p, q) => D(p, ball) - D(q, ball)); Q.at = tips[0] || null; if (Q.t < .4) return;
    Q.left -= dt; const x = ball.x, y = ball.y; ball.hit = 0; roll(ball, M, Q.at, dt); const went = D(ball, { x, y }); Q.turn += (ball.x - x + ball.y - y) / BALL; if (Q.at && D(Q.at, ball) < 1.6) Q.taught += went; if (ball.hit > 1.1) this.say('tick', Math.min(.5, ball.hit * .15));
    for (const i of M.stars) if (!Q.got.includes(i) && D(cellAt(M.a, i), ball) < TAKE) { Q.got.push(i); const p = this.magnetAt(cellAt(M.a, i), P); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 10); this.say('catch'); }
    if (D(cellAt(M.a, M.exit), ball) < TAKE) { this.magnetEnd(true); return; } if (M.pits.some(i => D(cellAt(M.a, i), ball) < SINK)) { this.magnetLose(3); return; } if (M.reds.some(i => D(cellAt(M.a, i), ball) < SINK + .1)) { this.magnetLose(4); return; } if (Q.left <= 0) this.magnetEnd(false);
  },
  magnetWord() { const Q = this.magnet_, w = T.magnetWords; if (Q.phase === 'won') return w[Q.end]; if (Q.phase === 'lost') return w[Q.why]; return Q.taught < 1.2 ? w[this.touch ? 2 : 1] : w[0]; },

  // ---- çizim
  // Çekim çizgileri yakınken belirginleşir.
  magnetLines(x, m, c, u, t) { if (!m) return; const { ball, at } = this.magnet_; const d = D(at, ball), s = clamp(pull(d) / 9, 0, 1); if (d > .4 && s > .12) { const nx = -(m.y - c.y) / (d * u), ny = (m.x - c.x) / (d * u); for (const b of [-1, 0, 1]) { x.beginPath(); x.moveTo(m.x, m.y); x.quadraticCurveTo((m.x + c.x) / 2 + nx * b * u * .35, (m.y + c.y) / 2 + ny * b * u * .35, c.x, c.y); x.setLineDash([u * .05, u * .1]); x.lineDashOffset = -t * u * .8; x.strokeStyle = `rgba(16,150,60,${s})`; x.lineWidth = u * .04; x.stroke(); } x.setLineDash([]); } },
  magnetFlat(x, P, t, cam) {
    const Q = this.magnet_, { W, H } = this, { u } = P, { M, ball } = Q, at = i => this.magnetAt(cellAt(M.a, i), P);
    if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b3fc4'); g.addColorStop(1, '#2a1f78'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    this.handsBehind?.(x);   // gerçek el labirentin arkasında kalır
    const w = P.flip ? M.b * u : M.a * u, h = P.flip ? M.a * u : M.b * u; x.beginPath(); x.roundRect(P.x - u * .12, P.y - u * .12, w + u * .24, h + u * .24, u * .16); x.fillStyle = cam ? '#fff3d680' : '#fff3d6'; x.fill();
    x.fillStyle = cam ? '#ffd98a50' : '#ffe3a8'; for (let i = 0; i < M.a * M.b; i++) if ((i % M.a + (i / M.a | 0)) % 2) { const p = at(i); x.fillRect(p.x - u / 2, p.y - u / 2, u, u); }
    for (const i of M.pits) { const p = at(i), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, u * .3); g.addColorStop(0, '#0c0718'); g.addColorStop(.8, '#3a2a58'); g.addColorStop(1, '#7a6a98'); x.beginPath(); x.arc(p.x, p.y, u * .3, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = INK; x.lineWidth = u * .025; x.stroke(); }
    for (const i of M.reds) { const p = at(i); for (let k = 0; k < 3; k++) { const f = 1 - (t * .5 + k / 3) % 1; x.beginPath(); x.arc(p.x, p.y, u * (.25 + f * .6), 0, TAU); x.strokeStyle = `rgba(255,61,90,${.55 * (1 - f)})`; x.lineWidth = u * .03; x.stroke(); } magnetShape(x, p.x, p.y, u * .5, Math.sin(t * 3) * .12, '#ff3d5a'); }
    const e = at(M.exit), z = u * .86 * (Q.phase === 'won' && Q.end !== 7 ? 1 + .08 * Math.sin(t * 9) : 1); x.beginPath(); x.arc(e.x, e.y, u * (.4 + .02 * Math.sin(t * 4)), 0, TAU); x.fillStyle = '#3ed35c90'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = u * .035; x.stroke(); x.drawImage(sticker(Q.phase === 'won' ? Q.end === 7 ? 'robot-uzgun' : 'robot-sevinc' : 'robot-merhaba'), e.x - z / 2, e.y - z / 2, z, z);
    for (const i of M.stars) if (!Q.got.includes(i)) { const p = at(i), s = u * (.46 + .03 * Math.sin(t * 4 + i)); x.drawImage(sticker('yıldız'), p.x - s / 2, p.y - s / 2, s, s); }
    for (const [c, k] of [[INK, WALL * 2.6], ['#2f7bff', WALL * 1.7], ['#8fc0ff', WALL * .5]]) { x.beginPath(); for (const [a, b, c, d] of M.walls) { const p = this.magnetAt({ x: a, y: b }, P), q = this.magnetAt({ x: c, y: d }, P); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); } x.strokeStyle = c; x.lineWidth = u * k; x.stroke(); }
    // Çelik top ve onu mıknatısa bağlayan çekim çizgileri. Çizgiler yakınken belirginleşir.
    const c = this.magnetAt(ball, P), k = Q.phase === 'lost' ? clamp(1 - Q.t * 1.6, 0, 1) : 1, m = Q.phase === 'roll' && Q.at ? this.magnetAt(Q.at, P) : null;
    this.magnetLines(x, m, c, u, t);
    if (Q.phase !== 'won' || Q.end === 7) steel(x, c.x, c.y, BALL * u * k, Q.turn);
    if (m) magnetShape(x, m.x, m.y, u * .62, Math.atan2(c.y - m.y, c.x - m.x) - TAU / 4, MINE, D(Q.at, ball) < .45 ? .55 : 1);
  },
  magnetDraw(x) {
    const Q = this.magnet_; if (!Q || this.over) return; const { U, W, H } = this, P = this.magnetPlace(), { u } = P, { ball } = Q, t = this.clock, cam = !this.touch;
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    const S = this.view?.scene?.magnets ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round';
    if (S) { const c = this.magnetAt(ball, P), m = Q.phase === 'roll' && Q.at ? this.magnetAt(Q.at, P) : null, now = performance.now(); this.handsBehind?.(x); x.drawImage(S.render({ Q, P, W, H, t, cam, dt: Math.min(.1, (now - (this.magnetLast || now)) / 1000), hand: m && { ...m, near: D(Q.at, ball) < .45 }, aim: m ? Math.atan2(c.y - m.y, c.x - m.x) - TAU / 4 : 0 }), 0, 0, W, H); this.magnetLast = now; this.magnetLines(x, m, c, u, t); } else this.magnetFlat(x, P, t, cam);
    const f = clamp(Q.left / MAZES[this.mode.id].time, 0, 1), o = P.dots, N = MAZES[this.mode.id].size.length, bw = U * .3; for (let i = 0; i < N; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x - U * .06 + (i - N) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['#8f8aa8', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    x.beginPath(); x.roundRect(o.x, o.y - U * .016, bw, U * .032, U * .016); x.fillStyle = '#1c1430b0'; x.fill(); if (f > .02) { x.beginPath(); x.roundRect(o.x, o.y - U * .016, bw * f, U * .032, U * .016); x.fillStyle = f > .3 ? '#3ed35c' : '#ff5a6e'; x.fill(); } x.beginPath(); x.roundRect(o.x, o.y - U * .016, bw, U * .032, U * .016); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke();
    label(this.magnetWord(), P.text.x, P.text.y, P.text.z, P.text.w, Q.phase === 'lost' || Q.end === 7 ? '#ffd0d6' : '#fff'); x.restore();
  },
});
// Nal mıknatıs: uçları aşağı bakar, a kadar döner. Kart ve kapak da bunu çizer.
export function magnetShape(x, X, Y, z, a = 0, c = MINE, alpha = 1) {
  x.save(); x.globalAlpha *= alpha; x.translate(X, Y); x.rotate(a); x.lineCap = 'butt'; const shape = () => { x.beginPath(); x.moveTo(-z * .27, z * .4); x.lineTo(-z * .27, -z * .08); x.arc(0, -z * .08, z * .27, Math.PI, 0); x.lineTo(z * .27, z * .4); };
  shape(); x.strokeStyle = '#1c1430'; x.lineWidth = z * .32; x.stroke(); shape(); x.strokeStyle = c; x.lineWidth = z * .23; x.stroke(); for (const s of [-1, 1]) { x.fillStyle = '#eef2fb'; x.fillRect(s * z * .27 - z * .115, z * .2, z * .23, z * .175); x.strokeStyle = '#1c1430'; x.lineWidth = z * .035; x.strokeRect(s * z * .27 - z * .13, z * .2, z * .26, z * .19); } x.restore();
}
// Çelik top: yuvarlandıkça üstündeki parıltı oynar.
export function steel(x, X, Y, r, a = 0) {
  if (r < .5) return; const g = x.createRadialGradient(X - r * .35, Y - r * .4, r * .05, X, Y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#cdd6e6'); g.addColorStop(.8, '#7d8aa5'); g.addColorStop(1, '#55607c'); x.beginPath(); x.ellipse(X + r * .15, Y + r * .25, r * 1.02, r * .95, 0, 0, TAU); x.fillStyle = '#1c143040'; x.fill(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = '#1c1430'; x.lineWidth = r * .12; x.stroke(); x.beginPath(); x.arc(X, Y, r * .68, a, a + .9); x.strokeStyle = '#ffffff90'; x.lineWidth = r * .1; x.stroke();
}
