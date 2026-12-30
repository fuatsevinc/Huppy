// Katı, sıvı, gaz: el yukarı kalktıkça ısı artar. Madde istenen hâle getirilip orada tutulur.
// Tanecikler gerçekten yürütülür: katıda yerlerinde titreşir, sıvıda altta kayar, gazda bütün kaba dağılır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { wrapText } from './facts.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
// at: en düşük ısı, erime, kaynama ve en yüksek ısı, santigrat derece, deniz düzeyindeki basınçta. Adlar dil dosyalarında bu sırayla durur.
export const THINGS = [{ color: '#3fb0ff', at: [-40, 0, 100, 160] }, { color: '#aab4c8', at: [0, 1538, 2861, 3400] }, { color: '#e6ecf7', at: [0, 962, 2162, 2800] }, { color: '#c3cddb', at: [-80, -39, 357, 450] }, { color: '#b98bff', at: [-160, -114, 78, 130] }, { color: '#ff6b76', at: [-240, -219, -183, -150] }, { color: '#5c8dff', at: [-230, -210, -196, -160] }, { color: '#e8894a', at: [0, 1085, 2560, 3100] }];
export const RULES = { kolay: { things: 1, goals: [0, 1, 2], shift: 0, zones: true, points: false }, orta: { things: 8, goals: [0, 1, 2], shift: .07, zones: false, points: true }, zor: { things: 8, goals: [3, 4, 3, 4, 1], shift: .07, zones: false, points: false } };
export const ROUNDS = 8, HOLD = 1.5, BAND = .07, COUNT = 24;
const SOLID = 0, LIQUID = 1, GAS = 2, MELT = 3, BOIL = 4, RATE = .5, R = .043, TALL = 1.05, GAP = .1, STATE_COLORS = ['#7fd0ff', '#3ed38a', '#ff9d3d'];
GAMES.push({ id: 'matter', icon: 'hal', art: ['robot-dusun', 'robot-sevinc'], behind: true, modes: Object.keys(RULES).map(id => ({ id, stars: [10, 16, 21] })) });
SPRITES.push('hal');
// Buz kalıbının yerleri: altı sütun, dört sıra, kabın dibinde ortada. İçtekiler en son erir.
const HOMES = Array.from({ length: COUNT }, (_, i) => ({ x: .5 + (i % 6 - 2.5) * GAP, y: TALL - R - (i / 6 | 0) * GAP })).sort((a, b) => Math.hypot(a.x - .5, a.y - TALL) - Math.hypot(b.x - .5, b.y - TALL));
const part = (u, c) => clamp((u - c + BAND) / (BAND * 2), 0, 1);
// u ısısında (0 ile 1 arası) maddenin hâli; m erimenin, b kaynamanın ortası.
export function stateAt(u, m, b) { const f = part(u, m), g = part(u, b); return f <= .04 ? SOLID : f < .96 ? MELT : g <= .04 ? LIQUID : g < .96 ? BOIL : GAS; }
// Termometre: erirken ve kaynarken sıcaklık değişmez.
export function degrees(u, m, b, at) { const [lo, x, y, hi] = at, mix = (a, c, k) => a + (c - a) * clamp(k, 0, 1); return Math.round(u < m + BAND ? mix(lo, x, u / (m - BAND)) : u < b + BAND ? mix(x, y, (u - m - BAND) / (b - m - BAND * 2)) : mix(y, hi, (u - b - BAND) / (1 - b - BAND))); }

Object.assign(Game.prototype, {
  matterPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5;
    if (!tall) { const h = H * .485, w = h / TALL, x = W * .5 - w / 2, y = H * .315; return { tall, jar: { x, y, w, h }, flame: { x: W * .5, y: y + h + H * .075, z: H * .075 }, bar: { x: W * .765, y: H * .335, h: H * .46, w: H * .08 }, card: { x: W * .045, y: H * .3, w: Math.min(W * .3, x - W * .075), h: H * .56 }, text: { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, dots: { x: W * .4, y: H * .085 } }; }
    const top = U * (slim ? .61 : .5), end = H - U * (slim ? .31 : .25), ch = U * (slim ? .23 : .14), fz = U * (slim ? .06 : .045), w = Math.min(W * .58, (end - top - ch - U * .03 - fz * 1.6) / TALL), h = w * TALL, y = top + ch + U * .03 + (end - top - ch - U * .03 - fz * 1.6 - h) / 2, cx = W * .37;
    return { tall, jar: { x: cx - w / 2, y, w, h }, flame: { x: cx, y: y + h + fz, z: fz }, bar: { x: W * .82, y: y + U * .02, h: h - U * .05, w: U * .08 }, card: { x: W * .04, y: top, w: W * .92, h: ch }, text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .048, w: W * .92 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) } };
  },
  matterSpots() { const { bar: b } = this.matterPlace(); return this.matter_?.phase === 'plan' ? [0, .25, .5, .75, 1].map(k => ({ x: b.x, y: b.y + b.h * (1 - k), r: b.w })) : []; },
  matterDeal() {
    const o = this.matter_, r = RULES[this.mode.id], k = (o?.k ?? -1) + 1; let bag = o?.bag || []; if (!bag.length) bag = Array.from({ length: r.things }, (_, i) => i).sort(() => Math.random() - .5); const thing = bag.pop(), m = .3 + rnd(-r.shift, r.shift), b = .7 + rnd(-r.shift, r.shift), u = o?.u ?? .5, now = stateAt(u, m, b), last = o?.goal, pool = r.goals.filter(g => g !== now), fresh = pool.filter(g => g !== last), goal = (fresh.length ? fresh : pool)[Math.random() * (fresh.length || pool.length) | 0];
    const bits = o?.bits || Array.from({ length: COUNT }, (_, i) => ({ x: .06 + (i % 9) * .11, y: TALL - R - (i / 9 | 0) * .09, vx: rnd(-.2, .2), vy: 0, s: LIQUID, home: -1 }));
    this.matter_ = { k, bag, thing, m, b, u, want: o?.want ?? .5, goal, bits, turn: 0, held: 0, moved: o?.moved || false, phase: 'plan', t: 0, done: o?.done || [] };
  },
  matterState() { const Q = this.matter_; return stateAt(Q.u, Q.m, Q.b); },
  // Tanecikler de ısıya yetişti mi? El titreyince birkaçı gidip gelebilir.
  matterCalm() { const Q = this.matter_, n = s => Q.bits.filter(p => p.s === s).length; return Math.abs(n(SOLID) - COUNT * (1 - part(Q.u, Q.m))) < 3.5 && Math.abs(n(GAS) - COUNT * part(Q.u, Q.b)) < 3.5; },
  matterStars() { const { t } = this.matter_; return t < 11 ? 3 : t < 24 ? 2 : 1; },
  matter(dt, hands) {
    this.stars = this.mode.stars; if (!this.matter_) this.matterDeal(); const Q = this.matter_, { bar } = this.matterPlace(); Q.t += dt;
    const h = hands.filter(h => !h.lost).sort((a, b) => a.l[8].y - b.l[8].y)[0]; if (h) { const v = clamp(1 - (h.l[8].y - bar.y) / bar.h, 0, 1); if (Math.abs(v - Q.want) > .1) Q.moved = true; Q.want = v; }
    if (Q.phase === 'plan') Q.u += clamp(Q.want - Q.u, -RATE * dt, RATE * dt); this.matterMove(dt);
    if (Q.phase === 'won') { if (Q.t > 3.4) { if (Q.k >= ROUNDS - 1) this.finish(); else this.matterDeal(); } return; }
    if (this.matterState() === Q.goal && this.matterCalm() && (h || this.touch) && Math.abs(Q.want - Q.u) < .12) { Q.held += dt; if (Q.held >= HOLD) this.matterWin(); } else Q.held = Math.max(0, Q.held - dt * 2);
  },
  matterWin() { const Q = this.matter_, { jar } = this.matterPlace(), n = this.matterStars(), x = jar.x + jar.w / 2, y = jar.y + jar.h * .4; Object.assign(Q, { phase: 'won', t: 0, n, held: HOLD }); Q.done[Q.k] = n; if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.gain(n, x, y); this.burst(x, y, '#ffcb2e', 8 * n); if (n === 3) this.confetti(); this.say('star'); },
  // Taneciklerin yürüyüşü. Hâl değişimi birer birer olur: önce kalıbın dışı erir, sıvının üstü buharlaşır.
  matterMove(dt) {
    const Q = this.matter_, { bits, u } = Q, solid = Math.round(COUNT * (1 - part(u, Q.m))), gas = Math.round(COUNT * part(u, Q.b)), by = s => bits.filter(p => p.s === s); dt = Math.min(dt, 1 / 30);
    Q.turn += dt; if (Q.turn > .035) {
      Q.turn = 0; const S = by(SOLID), L = by(LIQUID), G = by(GAS);
      if (S.length > solid) { const p = S.sort((a, b) => b.home - a.home)[0]; Object.assign(p, { s: LIQUID, home: -1, vx: rnd(-.3, .3), vy: 0 }); }
      else if (S.length < solid && L.length) { const used = new Set(S.map(p => p.home)), home = HOMES.findIndex((_, i) => !used.has(i)), a = HOMES[home]; Object.assign(L.sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0], { s: SOLID, home }); }
      if (G.length < gas && L.length) { const p = L.filter(p => p.s === LIQUID).sort((a, b) => a.y - b.y)[0]; if (p) Object.assign(p, { s: GAS, vx: rnd(-.6, .6), vy: rnd(-1, -.6) }); }
      else if (G.length > gas) Object.assign(G.sort((a, b) => b.y - a.y)[0], { s: LIQUID });
    }
    const hot = .5 + u; for (const p of bits) {
      if (p.s === SOLID) { const a = HOMES[p.home], shake = .1 + .5 * u / Q.m; p.vx += ((a.x - p.x) * 160 - p.vx * 14) * dt + rnd(-1, 1) * shake * .34; p.vy += ((a.y - p.y) * 160 - p.vy * 14) * dt + rnd(-1, 1) * shake * .34; }
      else if (p.s === LIQUID) { p.vy += 3.4 * dt; p.vx += rnd(-1, 1) * .2 * hot; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; }
      else { const v = Math.hypot(p.vx, p.vy) || 1, k = 1 + (.95 * hot / v - 1) * Math.min(1, dt * 4); p.vx *= k; p.vy *= k; }
    }
    for (let i = 0; i < COUNT; i++) for (let j = i + 1; j < COUNT; j++) { const a = bits[i], b = bits[j]; if (a.s === SOLID && b.s === SOLID) continue; const x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || .001, over = R * 2.1 - d; if (over <= 0) continue; const nx = x / d, ny = y / d, wa = a.s === SOLID ? 0 : b.s === SOLID ? 1 : .5, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * over * wa * .8; a.y -= ny * over * wa * .8; b.x += nx * over * (1 - wa) * .8; b.y += ny * over * (1 - wa) * .8; if (v < 0) { a.vx += nx * v * wa * 1.7; a.vy += ny * v * wa * 1.7; b.vx -= nx * v * (1 - wa) * 1.7; b.vy -= ny * v * (1 - wa) * 1.7; } }
    for (const p of bits) { p.x += p.vx * dt; p.y += p.vy * dt; const k = p.s === GAS ? 1 : .3; if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx) * k; } if (p.x > 1 - R) { p.x = 1 - R; p.vx = -Math.abs(p.vx) * k; } if (p.y < R) { p.y = R; p.vy = Math.abs(p.vy) * k; } if (p.y > TALL - R) { p.y = TALL - R; p.vy = -Math.abs(p.vy) * k; } }
  },
  // Uzun süre bulunamazsa ısıtmak mı soğutmak mı gerektiğini bir ok gösterir.
  matterHint() { const Q = this.matter_; if (Q.phase !== 'plan' || Q.t < 14 || this.matterState() === Q.goal) return 0; const mid = [Q.m / 2, (Q.m + Q.b) / 2, 1, Q.m, Q.b][Q.goal]; return Math.sign(mid - Q.u); },
  matterWord() { const Q = this.matter_, w = T.matterWords; return Q.phase === 'won' ? w[Q.n === 3 ? 3 : 4] : Q.held > .2 ? w[2] : w[this.touch ? 1 : 0]; },

  // ---- çizim
  matterDraw(x) {
    const Q = this.matter_; if (!Q || this.over) return; const { U, W, H } = this, P = this.matterPlace(), r = RULES[this.mode.id], t = this.clock, cam = !this.touch, won = Q.phase === 'won', thing = THINGS[Q.thing], state = this.matterState();
    const txt = (s, X, Y, z, c, max = 0, line = 0, align = 'center') => { x.font = `800 ${z}px ${FONT}`; if (max) { const m = x.measureText(s).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; } x.textAlign = align; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a4be0'); g.addColorStop(1, '#241a63'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    this.handsBehind?.(x);   // gerçek el kabın arkasında kalır
    const J = P.jar, F = P.flame, deg = degrees(Q.u, Q.m, Q.b, thing.at), icy = deg < 15; heater(x, F.x, F.y, F.z, J.w, icy ? 0 : .15 + Q.u * .85, icy ? 1 - Q.u * .6 : 0, t); jarShape(x, J.x, J.y, J.w, J.h, won ? '#3ed35c' : '#fff', cam ? '#e9f6ffb0' : '#e9f6ff40');
    const z = J.w * R; for (const p of Q.bits) particle(x, J.x + p.x * J.w, J.y + p.y * J.w, z, thing.color); if (Q.held > .05 && !won) { const k = clamp(Q.held / HOLD, 0, 1), Y = J.y - U * .012; for (const [c, w, l] of [[INK, .03, 1], ['#ffcb2e', .019, k]]) { x.beginPath(); x.moveTo(J.x + J.w * .06, Y); x.lineTo(J.x + J.w * (.06 + .88 * l), Y); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
    // Isı çubuğu. Kolayda hâllerin yeri renkle gösterilir.
    const B = P.bar, yAt = v => B.y + B.h * (1 - v); x.beginPath(); x.roundRect(B.x - B.w / 2, B.y - B.w * .2, B.w, B.h + B.w * .4, B.w / 2); if (r.zones) { const g = x.createLinearGradient(0, B.y + B.h, 0, B.y); for (const [v, c] of [[0, 0], [Q.m - BAND, 0], [Q.m + BAND, 1], [Q.b - BAND, 1], [Q.b + BAND, 2], [1, 2]]) g.addColorStop(v, STATE_COLORS[c]); x.fillStyle = g; } else { const g = x.createLinearGradient(0, B.y + B.h, 0, B.y); g.addColorStop(0, '#5bc0ff'); g.addColorStop(.5, '#ffe14d'); g.addColorStop(1, '#ff4b3a'); x.fillStyle = g; } x.fill(); x.strokeStyle = INK; x.lineWidth = U * .008; x.stroke();
    x.beginPath(); x.moveTo(B.x - B.w / 2, yAt(Q.want)); x.lineTo(B.x + B.w / 2, yAt(Q.want)); x.strokeStyle = '#fff'; x.lineWidth = U * .01; x.stroke();   // sınırın çizgisi yazının altında kalır
    if (r.zones) [Q.m / 2, .5, (1 + Q.b) / 2].forEach((v, i) => txt(T.matterStates[i], B.x, yAt(v), B.w * .42, INK, B.w * .9)); const ky = yAt(Q.u), kr = B.w * .62; x.beginPath(); x.moveTo(B.x - B.w * .62, ky); x.lineTo(B.x - B.w * 1.05, ky - B.w * .32); x.lineTo(B.x - B.w * 1.05, ky + B.w * .32); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); 
    const hint = this.matterHint(); if (hint) { const Y = ky - hint * kr * (1.5 + .3 * Math.sin(t * 7)), X = B.x - B.w * .85; x.beginPath(); x.moveTo(X - kr * .5, Y + hint * kr * .3); x.lineTo(X, Y - hint * kr * .3); x.lineTo(X + kr * .5, Y + hint * kr * .3); for (const [c, w] of [[INK, .5], ['#ffe14d', .28]]) { x.strokeStyle = c; x.lineWidth = kr * w; x.stroke(); } }
    if (this.mode.id !== 'zor' || won) { const w = B.w * 2.1, X = Math.min(B.x + B.w * .15, W - w * .53), Y = B.y + B.h + B.w * .72; x.beginPath(); x.roundRect(X - w / 2, Y - B.w * .34, w, B.w * .68, B.w * .3); x.fillStyle = '#1c1430d8'; x.fill(); txt(`${String(deg).replace('-', '−')} °C`, X, Y + B.w * .02, B.w * .44, '#fff', w * .88); }
    this.matterCard(x, P, txt, won, thing, r, cam, t, state);
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.matterWord(), P.text.x, P.text.y, P.text.z, '#fff', P.text.w, .22); x.restore();
  },
  // Görev kartı: robot, maddenin adı ve istenen hâl. Tutunca neden böyle olduğunu yazar.
  matterCard(x, P, txt, won, thing, r, cam, t) {
    const Q = this.matter_, { U } = this, c = P.card, name = T.matterThings[Q.thing], goal = T.matterGoals[Q.goal]; x.beginPath(); x.roundRect(c.x, c.y, c.w, c.h, U * .03); x.fillStyle = won ? '#1f7a43ee' : cam ? '#1c1430d0' : '#1c1430c0'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.stroke();
    const bot = sticker(won ? 'robot-sevinc' : 'robot-dusun'), bob = Math.sin(t * (won ? 7 : 2.5)) * .03, points = r.points && !won ? T.matterPoints.map((w, i) => `${w}: ${String(thing.at[i + 1]).replace('-', '−')} °C`) : []; if (P.tall && points.length) points.splice(0, 2, points.join('   ')); let X, Y, w, h;
    if (P.tall) { const z = c.h * .86; x.drawImage(bot, c.x + c.h * .04, c.y + c.h * .07 + z * bob, z, z); X = c.x + c.h * .96; w = c.w - c.h * 1.1; Y = c.y; h = c.h; } else { const z = c.h * .36; x.drawImage(bot, c.x + c.w / 2 - z / 2, c.y + c.h * .02 + z * bob, z, z); X = c.x + c.w * .06; w = c.w * .88; Y = c.y + c.h * .36; h = c.h * .62; }
    const mid = X + w / 2; if (won) { const s = wrapText(x, T.matterFacts[Q.goal], w, h * .84, U * .042); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${s.z}px ${FONT}`; x.fillStyle = '#fff'; s.lines.forEach((l, i) => x.fillText(l, mid, Y + h / 2 + (i - (s.lines.length - 1) / 2) * s.z * 1.2)); return; }
    const rows = [[name, .24, thing.color === '#3fb0ff' ? '#9fdcff' : '#fff'], [goal, .3, '#ffe14d'], ...points.map(p => [p, P.tall ? .2 : .15, '#d8d2ff'])], sum = rows.reduce((s, a) => s + a[1] * 1.12, 0); let y = Y + h / 2 - sum * h / 2; for (const [s, k, col] of rows) { y += k * 1.12 * h / 2; txt(s, mid, y, Math.min(k * h, U * .075), col, w); y += k * 1.12 * h / 2; }
  },
  matterFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Tanecik, kap ve ocak; kart ve kapak da bunları çizer.
export function particle(x, X, Y, r, color) { const g = x.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r * 1.05); g.addColorStop(0, '#fff'); g.addColorStop(.45, color); g.addColorStop(1, color); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .14; x.stroke(); }
export function jarShape(x, X, Y, w, h, line, glass) { const p = w * .035; x.beginPath(); x.roundRect(X - p, Y - p, w + p * 2, h + p * 2, w * .07); x.fillStyle = glass; x.fill(); for (const [c, k] of [[INK, .04], [line, .02]]) { x.strokeStyle = c; x.lineWidth = w * k; x.stroke(); } x.beginPath(); x.moveTo(X + w * .05, Y + h * .12); x.lineTo(X + w * .05, Y + h * .5); x.strokeStyle = '#ffffff90'; x.lineWidth = w * .02; x.stroke(); }
export function heater(x, X, Y, z, w, fire, cold, t) {
  x.beginPath(); x.roundRect(X - w * .42, Y - z * .12, w * .84, z * .4, z * .2); x.fillStyle = cold ? '#7fd0ff' : '#6d6a80'; x.fill(); x.strokeStyle = INK; x.lineWidth = z * .1; x.stroke();
  if (fire > .03) for (let i = -3; i <= 3; i++) { const a = X + i * w * .115, h = z * (.25 + .62 * fire) * (1 + .16 * Math.sin(t * 11 + i * 2)), b = z * .22; for (const [c, k] of [['#ff6a2b', 1], ['#ffd84d', .55]]) { x.beginPath(); x.moveTo(a - b * k, Y - z * .1); x.quadraticCurveTo(a - b * k, Y - h * k * .6, a, Y - z * .1 - h * k); x.quadraticCurveTo(a + b * k, Y - h * k * .6, a + b * k, Y - z * .1); x.closePath(); x.fillStyle = c; x.fill(); } }
  if (cold) for (let i = -2; i <= 2; i++) { const a = X + i * w * .16, b = Y - z * .45, s = z * .2 * cold; x.strokeStyle = '#e4f7ff'; x.lineWidth = z * .07; for (let k = 0; k < 3; k++) { const q = k * TAU / 6 + t * .5; x.beginPath(); x.moveTo(a - Math.cos(q) * s, b - Math.sin(q) * s); x.lineTo(a + Math.cos(q) * s, b + Math.sin(q) * s); x.stroke(); } }
}
