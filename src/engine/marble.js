// Bilye yolu: maskot kocaman cam bilyenin üstünde durur, ışıklı kristal mağaradaki dar yolda onu yuvarlar. Yolun eğimini oyuncu verir; kenardan taşan bilye düşer.
// El ya da parmak eğimi verir: yukarı ileri, aşağı geri, yanlar yan. Kamerada elin ekrandaki yeri, dokunmada parmağın bastığı yere göre kayması, klavyede oklar.
// Klasik: üç can; düşen bilye ya da çarpan mor robot bir can götürür, bilye son bayraktan sürer. Süreli: 90 saniye, düşmek yalnızca zaman yer. Sakin: yolun kenarı kapalıdır, bilye düşmez.
// Dünya: s yol boyunca, u yolun ortasından yana (sağ artı), y yükseklik; birim metre. where() bunları x, y, z yapar. Görüntü marble3d.js içindedir, cihaz onu açamazsa kuşbakışı düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = k => k * k * (3 - 2 * k), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const BALL = .55, STEP = .5;   // BALL: bilyenin yarıçapı. STEP: yolun orta çizgisinin örnek aralığı
export const RULES = { klasik: { pull: 1, hard: 1 }, sure: { pull: 1, hard: .8, free: true }, sakin: { pull: .72, hard: .5, free: true, rails: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc', 'pil'];
GAMES.push({ id: 'marble', icon: 'bilye-yolu', lives: 3, plain: true, ownEnd: true, load: root => import('./marble3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [80, 260, 450] }, { id: 'sure', how: 'marbleRush', def: { lives: 0, time: 90 }, stars: [60, 150, 210] }, { id: 'sakin', how: 'marbleCalm', def: { lives: 0, time: 120, calm: true }, stars: [60, 170, 250] }] });
SPRITES.push('bilye-yolu');

// Bölümün yolu: aralarında bayraklı adalar olan parçalar. Bölüm ilerledikçe parçalar daralır ve tuzaklar çoğalır.
export function route(seed, no, R = RULES.klasik) {
  let n = seed * 41 + no * 17 + 3; const r = () => hash(n++), hard = clamp(no / 6, 0, 1) * R.hard, S = [], add = (k, len, w, o = {}) => { const a = S.length ? S.at(-1).b : 0; const g = { k, a, b: a + len, w, turn: 0, rise: 0, ...o }; S.push(g); return g; }, cells = [], stars = [];
  const pool = [['duz', 'viraj', 'dar', 'viraj'], ['viraj', 'dar', 'sarkac', 'kayan', 'duz'], ['sarkac', 'viraj', 'kayan', 'mor', 'dar', 'ucur'], ['mor', 'ucur', 'sarkac', 'dar', 'kayan', 'viraj', 'ucur']][Math.min(3, no)], order = pool.map(k => [k, r()]).sort((a, b) => a[1] - b[1]).map(v => v[0]);
  add('ada', 6, 2.1, { flag: 0 }); order.forEach((k, i) => {
    const side = r() < .5 ? -1 : 1, rise = (r() - .6) * 1.6, two = r() < .5; let g;
    if (k === 'duz') g = add(k, 13, mix(1.45, 1.15, hard), { rise }); else if (k === 'viraj') { g = add(k, 13, mix(1.35, 1.0, hard), { turn: side * (1.1 + r() * .5), rise }); if (two) add('viraj', 13, mix(1.35, 1.0, hard), { turn: -side * (1.1 + r() * .5), rise: rise * .4 }); }
    else if (k === 'dar') g = add(k, 9 + hard * 4, mix(.72, .50, hard), { rise: rise * .4 }); else if (k === 'sarkac') g = add(k, 13, mix(1.35, 1.1, hard), { traps: Array.from({ length: hard > .4 ? 3 : 2 }, (_, j) => ({ d: 3.4 + j * 3.4, w: 1.5 + hard * .7, f: r() * TAU })) });
    else if (k === 'kayan') for (let j = 0; j < 3; j++) { const q = add(k, 4.4, mix(1.15, .95, hard), { sway: { a: j === 1 ? .95 : .7, w: .8 + hard * .5, f: r() * TAU } }); g ||= q; } else if (k === 'mor') g = add(k, 15, 1.75, { foe: { f: r() * TAU, w: .65 + hard * .3 } }); else g = add(k, 11, 1.35, { up: .95, gap: [4.4, 5.5 + hard * .5] });
    const last = S.at(-1); for (let s = g.a + 1.4; s < last.b - 1; s += 1.7) { const G = S.find(v => s < v.b); if (G.gap && s > G.a + G.gap[0] - .6 && s < G.a + G.gap[1] + .8) continue; cells.push({ s, u: G.k === 'dar' ? 0 : Math.sin(s * .55 + i) * (G.w - .62), got: 0 }); } if (k !== 'dar' && k !== 'kayan') { const G = g; stars.push({ s: G.a + (G.gap ? 8.6 : (G.b - G.a) * .55), u: side * (G.w - .32), got: 0 }); }
    add('ada', 4.4, 1.9, { flag: i + 1, end: i === order.length - 1 });
  });
  const end = S.at(-1); end.b += 3; const L = end.b, N = Math.ceil(L / STEP) + 2, P = []; let x = 0, z = 0, a = 0, y = 0, j = 0; for (let i = 0; i < N; i++) { const s = i * STEP; while (j < S.length - 1 && s >= S[j].b) { y = S[j].y1; j++; } const g = S[j]; if (g.y0 === undefined) { g.y0 = y; g.y1 = y + (g.up ? .35 : g.rise); } P.push({ x, z, a }); const l = g.b - g.a; a += g.turn / l * STEP; x += Math.sin(a) * STEP; z -= Math.cos(a) * STEP; }
  const mors = S.filter(g => g.foe).map((g, i) => ({ g, no: i, s: g.b - 4, u: 0, a: 0, roll: 0, out: 0 })); return { S, P, L, cells, stars, mors };
}
// Yolun orta çizgisi: yer, yön.
export function line(T, s) { const f = clamp(s / STEP, 0, T.P.length - 1.001), i = Math.floor(f), k = f - i, A = T.P[i], B = T.P[i + 1]; return { x: mix(A.x, B.x, k), z: mix(A.z, B.z, k), a: mix(A.a, B.a, k) }; }
export const part = (T, s) => T.S.find(g => s < g.b) || T.S.at(-1);
// Yolun o noktadaki yüksekliği.
export function high(g, s) { const d = s - g.a, l = g.b - g.a; if (g.gap) return d <= g.gap[0] ? g.y0 + g.up * Math.max(0, (d - 1) / (g.gap[0] - 1)) ** 1.3 : g.y1; return g.y0 + (g.y1 - g.y0) * soft(clamp(d / l, 0, 1)); }
// Kayan parçanın yana kayması.
export const slide = (g, t) => g.sway ? g.sway.a * Math.sin(t * g.sway.w + g.sway.f) : 0;
export const holds = (g, s, u, t) => !(g.gap && s > g.a + g.gap[0] && s < g.a + g.gap[1]) && Math.abs(u - slide(g, t)) <= g.w + .06;
export const swing = (p, t) => 1.75 * Math.sin(t * p.w + p.f);
export function where(T, s, u, y = 0) { const c = line(T, s); return { x: c.x + Math.cos(c.a) * u, y, z: c.z + Math.sin(c.a) * u, a: c.a }; }
// Yapay oyuncu: ileriye bakıp istenen eğimi verir. look: kaç metre ileri baktığı.
export function steer(Q, look = 1.3) {
  const b = Q.ball, T = Q.road, g = part(T, b.s), f = part(T, b.s + look), t = Q.t; let u = 0, v = 4.6; const near = T.cells.find(c => !c.got && c.s > b.s + .3 && c.s < b.s + 2.6); if (near) u = near.u; if (f.sway || g.sway) { u = g.sway && b.s < g.b - .9 ? slide(g, t + .3) : slide(f, t + .4); v = 2.7; const gap = Math.abs(slide(f, t + .3) - slide(g, t + .3)); if (f !== g && gap > (g.w + f.w) * .5) v = b.s > g.b - 1 ? -.6 : 1.2; } if (g.k === 'dar' || f.k === 'dar') { u = 0; v = 2.8; } if (g.turn || f.turn) v = 3.6; if (g.gap && b.s < g.a + g.gap[1]) { u = 0; v = 6.5; }
  for (const h of [g, f]) if (h.traps) for (const p of h.traps) { const d = h.a + p.d - b.s; if (d > -.4 && d < 2.6) { const at = swing(p, t + Math.max(0, d) / 3.6); if (d > .9 && Math.abs(at) < .9) v = d < 1.6 ? 0 : 1.4; else u = at > 0 ? -h.w * .62 : h.w * .62; } }
  for (const m of T.mors) if (!(m.out > 0)) { const d = m.s - b.s; if (d > -1 && d < 5) { u = m.u > 0 ? -1.25 : 1.25; if (d < 2.4 && Math.abs(m.u - b.u) < 1.3) v = 1; } }
  return { x: clamp((u - b.u) * 1.7 - b.vu * .75 - part(T, b.s).turn / (g.b - g.a) * b.vs * b.vs * .14, -1, 1), y: clamp((v - b.vs) * .7 + v * .17, -1, 1) };
}
Object.assign(Game.prototype, {
  marbleRules() { return RULES[this.mode?.id] || RULES.klasik; },
  marbleStart() { const Q = { seed: Math.floor(Math.random() * 900), t: 0, no: 0, joy: 0, sad: 0, tilt: { x: 0, y: 0 }, best: 0 }; this.marbleStage(Q); return Q; },
  marbleStage(Q) { Q.road = route(Q.seed, Q.no, this.marbleRules()); Q.stage = (Q.stage || 0) + 1; Q.flag = 0; Q.win = 0; Q.fall = 0; Q.age = 0; this.marblePut(Q, 2.6); },
  marblePut(Q, s) { const g = part(Q.road, s); Q.ball = { s, u: 0, vs: 0, vu: 0, y: high(g, s), vy: 0, air: false, inv: 1.6, hit: 9, turn: Q.ball?.turn || 0 }; },
  // Eğim [-1, 1]: el ya da parmak yoksa yol düzleşir ve bilye yavaşlar.
  marbleAim(Q, hands) {
    const easy = v => { const k = clamp((Math.abs(v) - .08) / .92, 0, 1); return Math.sign(v) * k; }; if (this.touch) { const p = this.marblePad; return p ? { x: clamp(p.x, -1, 1), y: clamp(p.y, -1, 1) } : { x: 0, y: 0 }; }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; return h ? { x: easy(clamp((h.c.x / this.W - .5) / .26, -1, 1)), y: easy(clamp((.60 - h.c.y / this.H) / .26, -1, 1)) } : { x: 0, y: 0 };
  },
  marble(dt, hands) {
    const Q = this.marble_ ||= this.marbleStart(), R = this.marbleRules(), T = Q.road, b = Q.ball, h = Math.min(dt, .04); this.stars = this.mode?.stars; Q.t += h; Q.age += h; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); b.hit += dt; b.inv = Math.max(0, b.inv - h); if (this.ending > 0) return;
    const a = this.marbleAim(Q, hands), q = 1 - Math.exp(-h * 10); Q.tilt.x += (a.x - Q.tilt.x) * q; Q.tilt.y += (a.y - Q.tilt.y) * q; this.marbleFoes(Q, R, h);
    if (Q.win > 0) { Q.win -= dt; b.vs += (2.2 - b.vs) * h * 3; b.vu -= b.u * h * 8; b.vu *= Math.exp(-h * 4); if (b.s < T.L - 2.4) b.s += b.vs * h; b.u += b.vu * h; b.turn += b.vs * h; if (Q.win <= 0) { Q.no++; this.marbleStage(Q); this.say('go'); } return; }
    if (Q.fall > 0) { Q.fall -= h; b.vy -= 13 * h; b.y += b.vy * h; b.s += b.vs * h; b.u += b.vu * h; if (Q.fall <= 0) this.marblePut(Q, T.S.find(g => g.flag === Q.flag).a + 2.2); return; }
    const g = part(T, b.s), k = g.turn / (g.b - g.a), slope = (high(g, b.s + .1) - high(g, b.s - .1)) / .2; if (!b.air) { b.vs += (6.8 * Q.tilt.y * R.pull - 1.15 * b.vs - 4.2 * slope) * h; b.vu += (8.6 * Q.tilt.x * R.pull - 1.9 * b.vu - k * b.vs * b.vs * .55) * h; } b.s += b.vs / (1 - clamp(k * b.u, -.5, .5)) * h; b.u += b.vu * h; b.turn += Math.hypot(b.vs, b.vu) * h; if (b.s < BALL) { b.s = BALL; b.vs = Math.max(0, b.vs); }
    const n = part(T, b.s), gy = high(n, b.s), mid = slide(n, Q.t), gap = n.gap && b.s > n.a + n.gap[0] && b.s < n.a + n.gap[1]; if (n.sway && !b.air) b.u += n.sway.a * n.sway.w * Math.cos(Q.t * n.sway.w + n.sway.f) * h;
    // Sakin sürümde kenarlar kapalıdır; adalarda ise herkes için alçak bir korkuluk vardır.
    const rail = R.rails || n.k === 'ada'; if (rail && !b.air) { const e = n.w - BALL * .45; if (Math.abs(b.u - mid) > e && (R.rails || Math.abs(b.u - mid) < n.w + .1)) { const s = Math.sign(b.u - mid); if (b.vu * s > 1.2 && b.hit > .3) { this.say('bounce', .5); b.hit = 0; } b.u = mid + s * e; b.vu = -s * Math.abs(b.vu) * .35; } }
    if (b.air) { b.vy -= 12 * h; b.y += b.vy * h; if (b.y <= gy && b.y > gy - .42 && holds(n, b.s, b.u, Q.t)) { b.air = false; b.y = gy; if (b.vy < -1.5) { this.say('bounce', .7); Q.land = Q.t; } b.vy = 0; } else if (b.y < gy - 1.1) { if (R.rails) { b.y = n.y1; b.s = n.a + n.gap[1] + .4; b.u = 0; b.air = false; b.vy = 0; } else return this.marbleFall(Q, R); } } else if (gap || !holds(n, b.s, b.u, Q.t)) { b.air = true; b.vy = gap && b.vs > 0 ? 2.5 : 0; if (gap) this.say('whoosh', .5); } else { b.y = gy; }
    for (const c of T.cells) if (!c.got && Math.abs(c.s - b.s) < .75 && Math.hypot(c.s - b.s, c.u + slide(part(T, c.s), Q.t) - b.u) < .75) { c.got = Q.t; this.marbleGain(Q, 1, c); this.say('catch', .6); } for (const c of T.stars) if (!c.got && Math.hypot(c.s - b.s, c.u - b.u) < .75) { c.got = Q.t; Q.joy = 1; this.marbleGain(Q, 3, c); this.say('star'); }
    if (n.traps && !(b.hit < .45)) for (const p of n.traps) { const at = swing(p, Q.t); if (Math.abs(n.a + p.d - b.s) < .78 && Math.abs(at - b.u) < .86) { const s = Math.sign(b.u - at) || 1; b.vu = s * 2.7; b.vs = Math.sign(b.s - n.a - p.d || -1) * 1.8; b.hit = 0; this.say('bonk'); this.shake = .15; } }
    for (const m of T.mors) if (!(m.out > 0) && !(b.inv > 0) && Math.hypot(m.s - b.s, m.u - b.u) < 1.08) { b.vs = -2.6 * Math.sign(m.s - b.s || 1); b.vu = 0; b.hit = 0; b.inv = 2.4; m.out = 1.6; Q.sad = 1.2; this.series = 0; this.say('punch', .8); this.say('miss'); this.shake = .25; const p = this.marblePoint(b.s, b.u, b.y + .6); this.burst(p.x, p.y, '#8a3ff0', 24); if (!R.free) { this.lose(1); if (this.ending > 0) return; } }
    if (n.k === 'ada' && n.flag > Q.flag && b.s > n.a + 1.4 && !b.air) { Q.flag = n.flag; Q.joy = 1.4; const p = this.marblePoint(b.s, b.u, b.y + 1.4); this.gain(5, p.x, p.y); this.say('level'); this.burst(p.x, p.y, '#5fffd0', 20); if (n.end) { Q.win = 3; this.gain(10, p.x, p.y - 30); this.say('goal'); this.say('cheer'); this.confetti?.(); if (!R.free && Q.no % 2 && this.lives < 3) this.lives++; } }
  },
  marbleGain(Q, n, c) { const p = this.marblePoint(c.s, c.u, Q.ball.y + .6); if (n > 1) { this.gain(n, p.x, p.y); this.burst(p.x, p.y, '#ffe07a', 16); } else this.gain(n); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); },
  marbleFall(Q, R) { const b = Q.ball; Q.fall = 1.15; Q.sad = 1.6; this.series = 0; this.say('splash', .7); this.say('miss'); b.vs *= .6; if (!R.free) { this.lose(1); if (this.ending > 0) { Q.fall = 0; this.marblePut(Q, Q.road.S.find(g => g.flag === Q.flag).a + 2.2); } } },
  // Mor robot kendi bilyesiyle yolun bir parçasında gezinir.
  marbleFoes(Q, R, h) { for (const m of Q.road.mors) { m.out = Math.max(0, m.out - h); const F = m.g.foe, l = (m.g.b - m.g.a) / 2, s = m.g.a + l + (l - 2) * Math.sin(Q.t * F.w * .8 + F.f), u = 1.1 * Math.sin(Q.t * F.w * 1.9 + F.f * 2), d = Math.hypot(s - m.s, u - m.u); if (d > .001) m.a = Math.atan2(u - m.u, s - m.s); m.roll += d; m.s = s; m.u = u; } },

  // ---- çizim
  marblePoint(s, u, y = 0) { const Q = this.marble_, p = where(Q.road, s, u, y); if (this.deep_) return this.view.scene.spot(p.x, p.y, p.z, this.W, this.H); const c = where(Q.road, Q.ball.s, 0), k = Math.min(this.W, this.H) / 11, dx = p.x - c.x, dz = p.z - c.z, A = c.a; return { x: this.W / 2 + (dx * Math.cos(A) + dz * Math.sin(A)) * k, y: this.H * .68 - (dx * Math.sin(A) - dz * Math.cos(A)) * k, s: k }; },
  marbleDraw(x, dt = .016) {
    const Q = this.marble_ ||= this.marbleStart(), { W, H } = this, end = this.over || this.ending > 0, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end, rails: !!this.marbleRules().rails }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.marbleFlat(x, Q);
    if (!end) { // Üstteki şerit: bölümün bayrakları ve bilyenin yeri.
      const u = clamp(Math.min(W, H) * .030, 12, 24), y = H > W ? Math.max(H * .19, 132) : u * 1.7, w = clamp(W * .30, 130, 300), a = W / 2 - w / 2, F = Q.road.S.filter(g => g.k === 'ada'), c = a + u * 1.2, e = a + w - u * 1.2, at = s => c + (e - c) * clamp(s / (Q.road.L - 3.4), 0, 1); x.fillStyle = '#10182ec8'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = u * .1; x.beginPath(); x.roundRect(a, y - u, w, u * 2, u); x.fill(); x.stroke(); x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(c, y - u * .14, e - c, u * .28, u * .14); x.fill(); x.fillStyle = '#5fffd0'; x.beginPath(); x.roundRect(c, y - u * .14, Math.max(u * .28, at(Q.ball.s) - c), u * .28, u * .14); x.fill(); for (const g of F.slice(1)) { x.fillStyle = g.flag <= Q.flag ? '#5fffd0' : g.end ? '#ffd23a' : '#ffffffa0'; x.beginPath(); x.arc(at(g.a + 1.4), y, u * (g.end ? .42 : .26), 0, TAU); x.fill(); } x.fillStyle = '#19c9d6'; x.strokeStyle = '#fff'; x.lineWidth = u * .13; x.beginPath(); x.arc(at(Q.ball.s), y, u * .46, 0, TAU); x.fill(); x.stroke();
      // Eğim göstergesi: parmak ya da el ne yana çekiyorsa nokta oraya gider.
      const p = this.touch ? this.marblePad?.at : null; if (p) { const r = Math.min(W, H) * .11; x.strokeStyle = '#ffffff70'; x.lineWidth = 3; x.fillStyle = '#ffffff18'; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#5fffd0c0'; x.beginPath(); x.arc(p.x + Q.tilt.x * r, p.y - Q.tilt.y * r, r * .36, 0, TAU); x.fill(); }
    } x.restore();
  },
  marbleFlat(x, Q) {
    const { W, H } = this, T = Q.road, b = Q.ball, P = (s, u) => this.marblePoint(s, u), k = P(b.s, 0).s, dot = (s, u, r, f) => { const p = P(s, u); x.fillStyle = f; x.beginPath(); x.arc(p.x, p.y, r * k, 0, TAU); x.fill(); }; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#1c1b4a'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; for (const g of T.S) { if (g.b < b.s - 6 || g.a > b.s + 12) continue; for (const [a, e] of g.gap ? [[g.a, g.a + g.gap[0]], [g.a + g.gap[1], g.b]] : [[g.a, g.b]]) { const m = slide(g, Q.t); x.fillStyle = g.k === 'ada' ? '#8fe8d8' : '#d9d2f2'; x.beginPath(); for (let s = a; s <= e + .01; s += (e - a) / 12) { const p = P(s, m - g.w); x.lineTo(p.x, p.y); } for (let s = e; s >= a - .01; s -= (e - a) / 12) { const p = P(s, m + g.w); x.lineTo(p.x, p.y); } x.fill(); } for (const p of g.traps || []) dot(g.a + p.d, swing(p, Q.t), .4, '#ff7ad0'); }
    for (const c of T.cells) if (!c.got && Math.abs(c.s - b.s) < 12) dot(c.s, c.u + slide(part(T, c.s), Q.t), .16, '#36e08a'); for (const c of T.stars) if (!c.got && Math.abs(c.s - b.s) < 12) dot(c.s, c.u, .24, '#ffd23a'); for (const m of T.mors) if (!(m.out > 0) && Math.abs(m.s - b.s) < 12) dot(m.s, m.u, BALL, '#8a3ff0'); const z = Q.fall > 0 ? Q.fall / 1.15 : 1; dot(b.s, b.u, BALL * z, '#7fe9f5'); const p = P(b.s, b.u), w = 1.5 * k * z, n = Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) x.drawImage(sprite(n), p.x - w / 2, p.y - w * .8, w, w);
  },
});
