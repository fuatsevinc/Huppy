// Vadi: yan tutulan telefonda, arkadan izlenen robotla oynanan strateji oyunlarının ortak kuralları (Işık Tepeleri, Pil Kervanı, Vadi Bekçisi).
// Solda yön kolu, sağda iş düğmeleri, köşede harita. Robot yürür, su balonu atar, kamyonete biner. Oyunun amacı ve düğmeleri kendi dosyasındadır (hilltop.js, caravan.js, warden.js).
// Dünya: x doğuya, z güneye, y yukarıya, birim metre. Açı a: (cos a, sin a) yönü. Görüntü vale3d.js içindedir; cihaz onu açamazsa aşağıdaki düz çizim sürer, ikisi de valeCam kamerasını kullanır.
import { Game } from './games.js';
import { actPlace } from './kol.js';
import { curled } from './swing.js';
import { pixel } from './shield.js';
import { T, fill } from '../i18n/oyun.js';
export const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), turnOf = v => Math.atan2(Math.sin(v), Math.cos(v));
const INK = '#1c1430', mix = (a, b, k) => a + (b - a) * k, soft = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
export const TEAM = ['#ffffff', '#16c2d4', '#9a4dff'];   // 1 bizim takım, 2 mor takım
export const WALK = 6.2, REACH = 15, THROW = .75, SPLASH = 2.2, TALL = 1.75, TRUCK = 1.5;   // REACH: balonun menzili, SPLASH: suyun sıçradığı yer
const DRIVE = { road: 17, grass: 11.5 };

// ---- harita. roads: köşeleri ortak noktalar olan yollar; mounds: tepeler; keep: ağaç çıkmayan yerler; homes: evler
export function valley({ HX, HZ, roads, mounds = [], keep = [], homes = [], rocks = [], seed = 1, wood = 190 }) {
  const w = HX * 2 + 1, h = HZ * 2 + 1, near = new Float32Array(w * h).fill(99), high = new Float32Array(w * h), segs = roads.flatMap(r => r.slice(1).map((p, i) => [r[i], p]));
  const M = { HX, HZ, w, h, near, high, roads, mounds, homes, rocks, seed, blocks: [], trees: [], bushes: [] };
  const wave = (x, z) => 1.5 * Math.sin(x * .052 + seed) * Math.cos(z * .061 - seed * .7) + .8 * Math.sin(x * .11 - z * .083 + seed * 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i - HX, z = j - HZ; let d = 99; for (const [[ax, az], [bx, bz]] of segs) { const u = bx - ax, v = bz - az, t = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - u * t, z - az - v * t)); } near[j * w + i] = d;
    let y = wave(x, z); for (const m of mounds) y = mix(y, m.h + wave(m.x, m.z) * .4, soft(1.25 - Math.hypot(x - m.x, z - m.z) / m.r)); for (const k of keep) if (k.flat) y = mix(y, k.flat, soft(1.5 - Math.hypot(x - k.x, z - k.z) / k.r)); high[j * w + i] = y;
  }
  const block = (x, z, r, kind) => M.blocks.push({ x, z, r, kind }), open = (x, z, r) => M.blocks.every(b => Math.hypot(b.x - x, b.z - z) > b.r + r + 1.7);
  for (const o of homes) block(o.x, o.z, o.r || 3.3, 'ev'); for (const o of rocks) block(o.x, o.z, o.r, 'kaya');
  // Ağaçlar korular hâlinde durur; yola, tepelere ve evlere değmez.
  for (let i = 0; i < 2400 && M.trees.length < wood; i++) { const x = (hash(i + seed * 31) - .5) * 2 * (HX + 3), z = (hash(i + seed * 57 + .5) - .5) * 2 * (HZ + 3), edge = Math.max(Math.abs(x) - HX, Math.abs(z) - HZ) > -5, clump = Math.sin(x * .09 + seed) + Math.sin(z * .11 + x * .04 + seed * 3); if (!edge && clump < .55 + hash(i + 7) * .5 || road(M, x, z) < 4.6 || mounds.some(m => Math.hypot(x - m.x, z - m.z) < 8.5) || keep.some(k => Math.hypot(x - k.x, z - k.z) < k.r) || !open(x, z, .7)) continue; M.trees.push({ x, z, k: Math.floor(hash(i + 3) * 10), s: .72 + hash(i + 5) * .5 }); block(x, z, .7, 'ağaç'); }
  for (let i = 0; i < 1500 && M.bushes.length < 170; i++) { const x = (hash(i + seed * 13 + .2) - .5) * 2 * HX, z = (hash(i + seed * 17 + .7) - .5) * 2 * HZ; if (road(M, x, z) < 3.4 || keep.some(k => Math.hypot(x - k.x, z - k.z) < k.r * .8) || mounds.some(m => Math.hypot(x - m.x, z - m.z) < 6)) continue; M.bushes.push({ x, z, s: .5 + hash(i + 9) * .7 }); }
  M.grid = new Map(); for (const b of M.blocks) { const k = Math.floor(b.x / 8) + ',' + Math.floor(b.z / 8); (M.grid.get(k) || M.grid.set(k, []).get(k)).push(b); }
  // Yol ağı: köşeler ve komşuları.
  const at = new Map(); M.nodes = []; const node = p => { const k = p.join(); if (!at.has(k)) { at.set(k, M.nodes.length); M.nodes.push({ x: p[0], z: p[1], to: [] }); } return at.get(k); }; for (const [a, b] of segs) { const i = node(a), j = node(b), d = Math.hypot(a[0] - b[0], a[1] - b[1]); M.nodes[i].to.push([j, d]); M.nodes[j].to.push([i, d]); } return M;
}
const cell = (M, A, x, z) => { const u = clamp(x + M.HX, 0, M.w - 1.001), v = clamp(z + M.HZ, 0, M.h - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * M.w + i; return mix(mix(A[k], A[k + 1], a), mix(A[k + M.w], A[k + M.w + 1], a), b); };
// Sonradan kurulan ev ya da makine: robotlar çevresinden dolanır.
export const wall = (M, x, z, r) => { const b = { x, z, r, kind: 'ev' }, k = Math.floor(x / 8) + ',' + Math.floor(z / 8); M.blocks.push(b); (M.grid.get(k) || M.grid.set(k, []).get(k)).push(b); return b; };
export const road = (M, x, z) => cell(M, M.near, x, z), rise = (M, x, z) => cell(M, M.high, x, z);
export const blocksBy = (M, x, z) => { const a = Math.floor(x / 8), b = Math.floor(z / 8), L = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const g = M.grid.get(a + i + ',' + (b + j)); if (g) L.push(...g); } return L; };
// Yol ağında en kısa yol: köşelerin listesi.
export function route(M, from, to) {
  const N = M.nodes, near = p => N.reduce((b, n, i) => { const d = Math.hypot(n.x - p.x, n.z - p.z); return d < b[1] ? [i, d] : b; }, [0, 1e9])[0], a = near(from), b = near(to), D = N.map(() => 1e9), prev = [], open = new Set([a]); D[a] = 0;
  while (open.size) { let i = null; for (const k of open) if (i === null || D[k] < D[i]) i = k; open.delete(i); if (i === b) break; for (const [j, d] of N[i].to) if (D[i] + d < D[j]) { D[j] = D[i] + d; prev[j] = i; open.add(j); } }
  const L = []; for (let i = b; i !== undefined; i = prev[i]) { L.unshift({ x: N[i].x, z: N[i].z }); if (i === a) break; } if (L.length > 1 && Math.hypot(L[1].x - from.x, L[1].z - from.z) < Math.hypot(L[1].x - L[0].x, L[1].z - L[0].z)) L.shift(); return L;
}
// Verilen yöne giderken önüne çıkan ağacın yanından dolanan yön. wide: aracın yarıçapı.
export function around(M, o, dx, dz, wide = .5) {
  let x = dx, z = dz; for (const b of blocksBy(M, o.x, o.z)) { const u = b.x - o.x, v = b.z - o.z, d = Math.hypot(u, v), R = b.r + wide, ahead = (u * dx + v * dz) / (d || 1); if (d > R + 2.4 + wide || ahead < .1) continue; const side = u * dz - v * dx > 0 ? 1 : -1, k = clamp(1 - (d - R) / (2.4 + wide), 0, 1); x += side * v / d * k * ahead * 1.6; z -= side * u / d * k * ahead * 1.6; } const l = Math.hypot(x, z) || 1; return [x / l, z / l];
}

// ---- robotlar
export const robot = (team, x, z, o = {}) => ({ team, x, z, y: 0, a: team === 2 ? Math.PI : 0, vx: 0, vz: 0, step: 0, hp: 2, full: 2, wet: 0, inv: 0, cool: hash(x + z) * 2, hurtAt: -9, aim: null, load: 0, pace: 5, home: { x, z }, stuck: 0, side: 0, ...o });
export function go(Q, o, h, x, z, v) {
  const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), M = Q.M; let wx = 0, wz = 0; if (d > .35) { [wx, wz] = around(M, o, dx / d, dz / d); if (o.side) { [wx, wz] = [wx * .3 - wz * o.side, wz * .3 + wx * o.side]; o.sideT -= h; if (o.sideT <= 0) o.side = 0; } v *= Math.min(1, d / 1.2 + .25); } else v = 0;
  const k = 1 - Math.exp(-h * 8), slow = o.slow || 1; o.vx += (wx * v * slow - o.vx) * k; o.vz += (wz * v * slow - o.vz) * k; push(Q, o, h);
  // Bir yere takılan robot kısa süre yana kaçar.
  if (v > 1 && Math.hypot(o.vx, o.vz) > .5) { const moved = Math.hypot(o.x - (o.lx ?? o.x), o.z - (o.lz ?? o.z)); o.stuck = moved < v * slow * h * .3 ? o.stuck + h : Math.max(0, o.stuck - h * 2); if (o.stuck > .5) { o.stuck = 0; o.side = hash(o.x + Q.t) < .5 ? 1 : -1; o.sideT = .8; } } o.lx = o.x; o.lz = o.z; return d;
}
// Yer değiştirme: ağaçlardan, evlerden ve haritanın kenarından geri iter.
export function push(Q, o, h, r = .45) {
  const M = Q.M; o.x += o.vx * h; o.z += o.vz * h; let hit = 0; for (const b of blocksBy(M, o.x, o.z)) { const u = o.x - b.x, v = o.z - b.z, d = Math.hypot(u, v), R = b.r + r; if (d < R && d > 1e-4) { o.x = b.x + u / d * R; o.z = b.z + v / d * R; hit = Math.max(hit, -(o.vx * u + o.vz * v) / d); } } o.x = clamp(o.x, -M.HX + 2, M.HX - 2); o.z = clamp(o.z, -M.HZ + 2, M.HZ - 2);
  const s = Math.hypot(o.vx, o.vz); o.step += s * h; if (s > .6 && !o.car) o.a += turnOf(Math.atan2(o.vz, o.vx) - o.a) * (1 - Math.exp(-h * 11)); o.y = rise(M, o.x, o.z); return hit;
}
export const awake = o => !(o.wet > 0) && !o.gone;

Object.assign(Game.prototype, {
  // R: oyunun kendi parçaları (map, begin, step, buttons, press, soaked, dots, top). Q: oyunun durumu.
  valeStart(R, rules) {
    const M = R.map(0), Q = this.vale_ = { game: this.id, M, t: 0, no: 0, men: [], balls: [], drops: [], cars: [], win: 0, note: null, shots: 0, hits: 0, acts: [], dwell: {}, seen: 0, rules, cam: { a: 0, back: 1 } }; R.begin.call(this, Q); Q.me.y = rise(M, Q.me.x, Q.me.z); Q.look = { x: Q.me.x, y: Q.me.y, z: Q.me.z }; Q.cam.a = Q.me.a; return Q;
  },
  valeRnd() { return Math.random(); },
  valeSay(Q, t, c = '#fff', s = 2.4) { Q.note = { t, c, at: Q.t, s }; },

  // ---- oyuncunun isteği: yön (ekranda, birim çember) ve basılan düğmeler
  valeWish(Q, dt, hands) {
    const B = this.valeButtons(), acts = []; let x = 0, y = 0, look = 0; if (this.touch) {
      const p = this.valePad; if (p) { [x, y] = p.dir || [0, 0]; look = p.look || 0; acts.push(...p.acts); if (p.at) { const o = this.valePoint(Q.me.x, Q.me.y + .8, Q.me.z), dx = p.at.x - o.x, dy = p.at.y - o.y, d = Math.hypot(dx, dy); if (d > this.U * .05) { x = dx / d; y = dy / d; } } }
    } else {
      // Kamerada: el ortadaki halkadan hangi yana giderse robot oraya yürür; yumruk su balonu atar; el düğmenin üstünde bekleyince düğme basılır.
      const l = hands.filter(h => !h.lost), over = new Set(), free = l.filter(h => { const b = B.find(b => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * 1.15); if (b) over.add(b.id); return !b; }); for (const b of B) { const d = Q.dwell; d[b.id] = over.has(b.id) ? (d[b.id] || 0) + dt : 0; if (d[b.id] > .65) { acts.push(b.id); d[b.id] = -.5; } }
      const h = free.find(h => h.id === Q.hand) || free[0]; Q.hand = h?.id ?? null; if (h) { const c = this.valeRing(), dx = h.c.x - c.x, dy = h.c.y - c.y, d = Math.hypot(dx, dy), k = clamp((d - c.r * .35) / (c.r * .65), 0, 1); if (d) { x = dx / d * k; y = dy / d * k; } const f = curled(h.l); Q.fist = Q.fist ? f < 1.42 : f < 1.24; if (Q.fist) acts.push('at'); }
    } return { x, y, look, acts };
  },
  valeRing() { return { x: this.W / 2, y: this.H * .56, r: this.U * .2 }; },
  vale(dt, hands, R) {
    const Q = this.vale_, h = Math.min(dt, .05), me = Q.me; this.stars = this.mode?.stars; if (this.ending > 0) return; Q.t += h; const w = this.valeWish(Q, dt, hands), f = Q.cam.a; let l = Math.hypot(w.x, w.y); if (l > 1) { w.x /= l; w.y /= l; l = 1; }
    // Ekrandaki yön, kameranın baktığı yana göre dünyadaki yöne çevrilir. Yana gidince kamera da yavaşça o yana döner.
    const wx = -w.y * Math.cos(f) - w.x * Math.sin(f), wz = -w.y * Math.sin(f) + w.x * Math.cos(f); Q.cam.a = turnOf(Q.cam.a + w.look + (me.car ? turnOf(me.car.a - Q.cam.a) * Math.min(1, Math.abs(me.car.v) / 6) * h * 1.7 : w.x * (1 - .35 * Math.max(0, w.y)) * h * 1.35)); Q.wish = [wx, wz, l];
    if (l > .1) Q.moved = (Q.moved || 0) + h; for (const o of Q.men) { o.inv = Math.max(0, o.inv - h); o.cool = Math.max(0, o.cool - h); if (o.wet > 0) { o.wet -= h; o.vx = o.vz = 0; if (o.wet <= 0) this.valeBack(Q, o, R); } else if (o.hp < o.full && !o.sore && Q.t - o.hurtAt > 5) { o.hp++; o.hurtAt = Q.t; } }
    if (awake(me)) { if (me.car) this.valeDrive(Q, me.car, wx, wz, l, h); else { const k = 1 - Math.exp(-h * 12), v = WALK * l * (me.quick || 1); me.vx += (wx * v - me.vx) * k; me.vz += (wz * v - me.vz) * k; push(Q, me, h); } }
    if (me.car) { const c = me.car; me.x = c.x; me.z = c.z; me.y = c.y; me.vx = Math.cos(c.a) * c.v; me.vz = Math.sin(c.a) * c.v; me.a = c.a; }
    for (const id of w.acts) if (awake(me) && !(Q.win > 0)) { if (id === 'at') this.valeShoot(Q); else if (id === 'araba') this.valeRide(Q); else R.press.call(this, Q, id); }
    R.step.call(this, Q, h); this.valeCrowd(Q, h); this.valeBalls(Q, h, R);
    const k = 1 - Math.exp(-h * 9); Q.look.x += (me.x - Q.look.x) * k; Q.look.z += (me.z - Q.look.z) * k; Q.look.y += (me.y - Q.look.y) * (1 - Math.exp(-h * 5)); Q.cam.back += ((me.car ? 1.5 : 1) - Q.cam.back) * (1 - Math.exp(-h * 2.5));
  },
  // Robotlar iç içe girmez; hızlı giden kamyonetten kenara zıplarlar.
  valeCrowd(Q, h) {
    const L = Q.men.filter(o => awake(o) && !o.car && !o.rides); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < .95 && d > 1e-3) { const p = (.95 - d) / 2; a.x -= dx / d * p; a.z -= dz / d * p; b.x += dx / d * p; b.z += dz / d * p; } }
    for (const c of Q.cars) for (const o of L) { const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz); if (d < 2 && d > 1e-3) { const v = Math.max(3, Math.abs(c.v)); o.x += dx / d * v * h * 1.2; o.z += dz / d * v * h * 1.2; if (Math.abs(c.v) > 6 && !(Q.t - (o.hopAt ?? -9) < 1)) { o.hopAt = Q.t; if (o.team !== 1) this.say('flap', .5); } } }
  },
  // ---- kamyonet: kol gidilecek yönü verir, araba o yana döner; yolda hızlı, çimende yavaştır
  valeDrive(Q, c, wx, wz, l, h) {
    const top = (road(Q.M, c.x, c.z) < 2.6 ? DRIVE.road : DRIVE.grass) * (c.quick || 1); if (l > .15) { const want = Math.atan2(wz, wx), d = turnOf(want - c.a), back = Math.abs(d) > 2.45 && c.v < 5; if (back) { c.v += (-5 - c.v) * (1 - Math.exp(-h * 3)); c.a = turnOf(c.a + clamp(turnOf(want + Math.PI - c.a), -1.2, 1.2) * h * 1.5); } else { c.v += (top * l * (1 - .5 * Math.min(1, Math.abs(d) / 1.6)) - c.v) * (1 - Math.exp(-h * 1.5)); c.a = turnOf(c.a + clamp(d * 3.2, -2.3, 2.3) * h * clamp(Math.abs(c.v) / 4, .3, 1)); } c.turn = clamp(d, -1, 1); } else { c.v *= Math.exp(-h * 2.4); c.turn = 0; }
    c.vx = Math.cos(c.a) * c.v; c.vz = Math.sin(c.a) * c.v; const o = { x: c.x, z: c.z, vx: c.vx, vz: c.vz, step: 0, car: true }, hit = push(Q, o, h, .82); for (const q of Q.cars) if (q !== c) { const dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz); if (d < 3 && d > 1e-3) { o.x = q.x + dx / d * 3; o.z = q.z + dz / d * 3; } } if (hit > 5 && c === Q.me.car) { c.v *= .35; this.shake = .16; this.say('bonk', .5); } else if (hit > 1) c.v *= 1 - Math.min(.9, h * 5);
    c.x = o.x; c.z = o.z; c.y = rise(Q.M, c.x, c.z); c.roll = (c.roll || 0) + c.v * h; c.dust = Math.abs(c.v) > 5;
  },
  // Kendi kamyoneti yakındaysa biner; içindeyken iner.
  valeNear(Q) { return Q.me.car || Q.cars.filter(c => c.team === 1 && !c.driver).find(c => far(c, Q.me) < 3.6) || null; },
  valeRide(Q) { const me = Q.me, c = this.valeNear(Q); if (!c) return; if (me.car) { const s = c.a + Math.PI / 2; me.car = null; c.v = 0; c.vx = c.vz = 0; Object.assign(me, { x: c.x + Math.cos(s) * 1.9, z: c.z + Math.sin(s) * 1.9, vx: 0, vz: 0 }); push(Q, me, 0); } else { me.car = c; Q.rode = true; } this.say('pop', .7); },
  // Yapay sürücü: yoldan yürüyerek hedefe gider. Döndürdüğü sayı hedefe uzaklıktır.
  valeAuto(Q, o, c, h, to) {
    if (c.goal !== to) { c.goal = to; c.path = route(Q.M, c, to); } const next = () => c.path[0] || to; while (c.path.length && Math.hypot(c.path[0].x - c.x, c.path[0].z - c.z) < 4.5) c.path.shift(); const p = next(), d = Math.hypot(to.x - c.x, to.z - c.z), dx = p.x - c.x, dz = p.z - c.z, l = Math.hypot(dx, dz) || 1, [x, z] = around(Q.M, c, dx / l, dz / l, 1); c.jam = Math.abs(c.v) < 1 && d > 5 ? (c.jam || 0) + h : 0; if (c.jam > 1.4) c.rev = 1; if (c.rev > 0) { c.rev -= h; this.valeDrive(Q, c, -Math.cos(c.a + .5), -Math.sin(c.a + .5), 1, h); } else this.valeDrive(Q, c, x, z, d < 5 ? .12 : 1, h); o.x = c.x; o.z = c.z; o.y = c.y; o.a = c.a; o.vx = c.vx; o.vz = c.vz; return d;
  },

  // ---- su balonu
  valeFoe(Q, o, reach = REACH, wide = 1.25, face = o.a) { let best = null, v = 1e9; for (const q of Q.men) { if (q.team === o.team || !awake(q) || q.inv > 0) continue; const d = far(o, q), a = Math.abs(turnOf(Math.atan2(q.z - o.z, q.x - o.x) - face)); if (d > reach || a > wide) continue; const s = d * (1 + a * .6); if (s < v) { v = s; best = q; } } return best; },
  valeShoot(Q) {
    const me = Q.me; if (me.cool > 0) return; const q = this.valeFoe(Q, me, REACH, 1.2, me.car || Q.wish?.[2] < .2 ? Q.cam.a : me.a) || this.valeFoe(Q, me, 8, 3.2), a = me.car || Q.wish?.[2] < .2 ? Q.cam.a : me.a, to = q || { x: me.x + Math.cos(a) * 9, z: me.z + Math.sin(a) * 9, vx: 0, vz: 0 }; me.cool = THROW; Q.shots++; if (!me.car && Math.hypot(me.vx, me.vz) < 1) me.a = Math.atan2(to.z - me.z, to.x - me.x); this.valeThrow(Q, me, to); this.say('whoosh', .8);
  },
  // Balon hedefin gideceği yere atılır. miss: metre olarak en çok sapma.
  valeThrow(Q, o, to, miss = 0) { const d = Math.min(REACH, far(o, to)), T = .28 + d * .038, a = this.valeRnd() * TAU, m = this.valeRnd() * miss, x = to.x + (to.vx || 0) * T * .9 + Math.cos(a) * m, z = to.z + (to.vz || 0) * T * .9 + Math.sin(a) * m; o.threwAt = Q.t; Q.balls.push({ x0: o.x, z0: o.z, y0: o.y + (o.car || o.rides ? 2.2 : 1.5), x, z, y: rise(Q.M, x, z), T, t: 0, by: o, team: o.team }); },
  valeBalls(Q, h, R) {
    Q.balls = Q.balls.filter(b => { b.t += h; const k = Math.min(1, b.t / b.T); b.px = mix(b.x0, b.x, k); b.pz = mix(b.z0, b.z, k); b.py = mix(b.y0, b.y + .3, k) + b.T * b.T * 4.2 * k * (1 - k) * 2; if (k < 1) return true; Q.splashes = [...(Q.splashes || []).filter(s => Q.t - s.at < 1), { x: b.x, y: b.y, z: b.z, at: Q.t, team: b.team }]; if (far(b, Q.me) < 22) this.say('splash', .5); for (const o of Q.men) if (o.team !== b.team && awake(o) && Math.hypot(o.x - b.x, o.z - b.z) < SPLASH) this.valeHurt(Q, o, b.by, R); return false; });
  },
  valeHurt(Q, o, by, R, n = 1) {
    if (o.inv > 0 || !awake(o) || Q.win > 0) return; o.hp -= n; o.hurtAt = Q.t; if (by === Q.me) Q.hits++; if (o === Q.me) { this.flash = .6; this.say('miss'); } if (o.hp > 0) return;
    o.wet = o === Q.me ? 2.2 : 3.2; o.vx = o.vz = 0; const p = this.valePoint(o.x, o.y + 1.6, o.z); if (o === Q.me) { if (o.car) { o.car.v = 0; o.car = null; } this.shake = .3; this.series = 0; this.say('bonk'); } else if (by?.team === 1 && p.on) this.burst(p.x, p.y, '#8fe9ff', 16); R.soaked?.call(this, Q, o, by); if (o === Q.me && this.def.lives) this.lose(1.2);
  },
  valeBack(Q, o, R) { if (R.back?.call(this, Q, o)) return; Object.assign(o, { x: o.home.x + (this.valeRnd() - .5) * 3, z: o.home.z + (this.valeRnd() - .5) * 3, hp: o.full, inv: 2.2, vx: 0, vz: 0, wet: 0 }); o.y = rise(Q.M, o.x, o.z); if (o === Q.me) { Q.cam.a = o.team === 2 ? Math.PI : 0; o.a = Q.cam.a; Q.look = { x: o.x, y: o.y, z: o.z }; } },
  // Yanındaki rakibe balon atan robot. Oyunların hepsinde aynıdır.
  valeGuard(Q, o, reach, wait, miss) { if (o.cool > 0 || !awake(o)) return null; const q = this.valeFoe(Q, o, reach, 3.2); if (!q) { o.cool = .25; return null; } o.cool = wait * (.75 + this.valeRnd() * .5); this.valeThrow(Q, o, q, miss); return q; },
  // Testteki yapay oyuncu: (x, z) noktasına gitmek için kolun ekrandaki yönü.
  valeSteer(Q, x, z) { const me = Q.me, dx = x - me.x, dz = z - me.z, l = Math.hypot(dx, dz) || 1, [u, v] = around(Q.M, me, dx / l, dz / l, me.car ? 1 : .5), c = Math.cos(Q.cam.a), s = Math.sin(Q.cam.a), k = l < .6 ? 0 : 1; return [(-u * s + v * c) * k, -(u * c + v * s) * k]; },

  // ---- düğmeler: sağ altta büyük balon düğmesi, çevresinde oyunun işleri
  valeButtons() {
    const Q = this.vale_; if (!Q) return []; const { U, W, H } = this, tall = H > W, A = this.touch ? actPlace(this) : { x: W - U * (tall ? .16 : .15), y: H - U * (tall ? .5 : .24), r: U * (tall ? .1 : .105) }, r = A.r * .7, L = [{ id: 'at', icon: 'damla', x: A.x, y: A.y, r: A.r, wait: Q.me.cool / THROW, c: '#1e8bff' }], spots = [[180, 1], [228, 1], [276, 1], tall ? [226, 1.9] : [180, 2], [213, 1.9], [246, 1.9]];
    const list = this.valeRules().buttons.call(this, Q); list.forEach((b, i) => { const [a, k] = spots[i], d = (A.r + r * 1.22) * (k > 1 ? 1.78 : 1), t = a * Math.PI / 180; L.push({ ...b, x: A.x + Math.cos(t) * d, y: A.y + Math.sin(t) * d, r, over: i === 1 || i === 2 || i === 3 && tall }); }); return L;
  },
  valeCarButton(Q) { const c = this.valeNear(Q); return { id: 'araba', icon: Q.me.car ? 'in' : 'araba', off: !c, c: '#ff8a1f' }; },

  // ---- kamera: robotun arkasında; ikisi de (3B ve düz) bunu kullanır
  valeCam() {
    const Q = this.vale_, tall = this.H > this.W, c = Q.cam, L = Q.look, back = (tall ? 9.2 : 7.4) * c.back, up = (tall ? 4.6 : 3.5) * (1 + (c.back - 1) * .8), pitch = tall ? .27 : .235, x = L.x - Math.cos(c.a) * back, z = L.z - Math.sin(c.a) * back, y = Math.max(L.y + up, rise(Q.M, x, z) + 1.5); return { x, y, z, a: c.a, p: pitch, fov: tall ? 62 : 47 };
  },
  valePoint(x, y, z) { const C = this.valeCam(), u = (x - C.x) * Math.cos(C.a) + (z - C.z) * Math.sin(C.a), r = -(x - C.x) * Math.sin(C.a) + (z - C.z) * Math.cos(C.a), d = y - C.y, s = Math.sin(C.p), c = Math.cos(C.p), deep = u * c - d * s, k = this.H / 2 / Math.tan(C.fov * Math.PI / 360) / Math.max(.2, deep); const X = this.W / 2 + r * k, Y = this.H / 2 - (u * s + d * c) * k; return { x: X, y: Y, s: k, deep, on: deep > .5 && X > -60 && X < this.W + 60 && Y > -60 && Y < this.H + 60 }; },

  // ---- çizim
  valeDraw(x, dt = .016) {
    const Q = this.vale_ || this[this.id + 'Open'](), { W, H } = this, end = this.ending > 0, art = this.view?.scene?.render?.({ Q, C: this.valeCam(), W, H, t: this.clock, dt, end }); x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.valeFlat(x, Q); if (!this.demo && !this.caught_) { this.valeTags(x, Q); if (!end && !this.over) this.valeHud(x, Q); } x.restore();
  },
  valeWord(x, t, X, Y, z, c = '#fff', al = 'center', most = 0) { x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; const m = most ? x.measureText(t).width : 0; x.save(); x.translate(X, Y); if (m > most && most) x.scale(most / m, most / m); x.lineWidth = z * .24; x.strokeStyle = INK; x.strokeText(t, 0, 0); x.fillStyle = c; x.fillText(t, 0, 0); x.restore(); },
  // Rakibin üstünde ıslaklık damlaları; kendi arkadaşlarının üstünde turkuaz ok.
  valeTags(x, Q) {
    const U = this.U; for (const o of Q.men) { if (o === Q.me || !awake(o)) continue; const d = far(o, Q.me); if (d > 34) continue; const p = this.valePoint(o.x, o.y + (o.rides ? 3.1 : (o.big || 1) * TALL + .45), o.z); if (!p.on) continue; const r = clamp(p.s * .13, U * .008, U * .016); if (o.team === 1) { x.fillStyle = TEAM[1]; x.strokeStyle = INK; x.lineWidth = r * .35; x.beginPath(); x.moveTo(p.x - r, p.y - r); x.lineTo(p.x + r, p.y - r); x.lineTo(p.x, p.y + r * .7); x.closePath(); x.stroke(); x.fill(); } else if (o.full > 4) { const w = r * 9; x.fillStyle = INK; x.beginPath(); x.roundRect(p.x - w / 2 - r * .3, p.y - r * .9, w + r * .6, r * 1.8, r); x.fill(); x.fillStyle = '#c79bff'; x.beginPath(); x.roundRect(p.x - w / 2, p.y - r * .6, w * Math.max(.12, o.hp / o.full), r * 1.2, r * .6); x.fill(); } else for (let i = 0; i < o.full; i++) { x.fillStyle = i < o.hp ? '#c79bff' : '#ffffff40'; x.strokeStyle = INK; x.lineWidth = r * .4; x.beginPath(); x.arc(p.x + (i - (o.full - 1) / 2) * r * 2.5, p.y, r, 0, TAU); x.stroke(); x.fill(); } if (o.load > 0) this.valeIcon(x, 'pil', p.x, p.y - r * 3.4, r * 2.2); }
  },
  valeHud(x, Q) {
    const { U, W, H } = this, R = this.valeRules(), tall = H > W; this.valeMap(x, Q, R); R.top.call(this, x, Q);
    // Oyuncunun kendi ıslaklığı: kalkan gibi mavi noktalar, robotun ayağının dibinde.
    const me = Q.me; if (awake(me) && me.hp < me.full) { const p = this.valePoint(me.x, me.y + TALL + (me.car ? 1.2 : .5), me.z), r = U * .015; for (let i = 0; i < me.full; i++) { x.fillStyle = i < me.hp ? '#5fe3ff' : '#ff5a6e'; x.strokeStyle = INK; x.lineWidth = r * .4; x.beginPath(); x.arc(p.x + (i - (me.full - 1) / 2) * r * 2.6, p.y, r, 0, TAU); x.stroke(); x.fill(); } }
    if (!this.touch) { const c = this.valeRing(); x.save(); x.globalAlpha = .5; x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.setLineDash([U * .02, U * .016]); x.beginPath(); x.arc(c.x, c.y, c.r, 0, TAU); x.stroke(); x.restore(); }
    for (const b of this.valeButtons()) this.valeKey(x, b, Q);
    const n = Q.note, age = n ? Q.t - n.at : 9; if (n && age < n.s) { x.save(); x.globalAlpha *= Math.min(1, (n.s - age) * 3, age * 8); this.valeWord(x, n.t, W / 2, tall ? U * .86 : Math.max(U * .345, 134 * pixel(W, H)), U * (tall ? .05 : .056), n.c, 'center', W * (tall ? .92 : .5)); x.restore(); }
  },
  valeKey(x, b, Q) {
    const r = b.r, hot = Q.dwell[b.id] > 0; x.save(); x.globalAlpha *= b.off ? .42 : .96; x.translate(b.x, b.y); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = b.off ? '#3a3352' : b.c; x.fill(); const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ffffff55'); g.addColorStop(.55, '#ffffff00'); x.fillStyle = g; x.fill(); x.lineWidth = r * .09; x.strokeStyle = '#fff'; x.stroke(); if (b.wait > .02) { x.fillStyle = '#0d0a1680'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r * .94, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, b.wait)); x.fill(); }
    if (hot) { x.lineWidth = r * .16; x.strokeStyle = '#ffcb2e'; x.beginPath(); x.arc(0, 0, r * 1.1, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, Q.dwell[b.id] / .65)); x.stroke(); } this.valeIcon(x, b.icon, 0, b.n != null ? -r * .16 : 0, r * .62); if (b.n != null) { this.valeIcon(x, 'pil', -r * .30, r * .56, r * .24); this.valeWord(x, b.n, r * .16, r * .58, r * .46, b.off ? '#cfc8e4' : '#ffcb2e'); } x.restore(); if (b.t) this.valeWord(x, b.t, b.x, b.y + r * (b.over ? -1.24 : 1.2), r * .38, '#fff', 'center', r * 2.3);
  },
  // Simgeler: hepsi kodla çizilir, boyu r.
  valeIcon(x, k, X, Y, r) {
    x.save(); x.translate(X, Y); x.scale(r, r); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = .16; const P = (c, L, open) => { x.beginPath(); L.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); if (!open) x.closePath(); x.stroke(); if (c) { x.fillStyle = c; x.fill(); } }, C = (c, a, b, q) => { x.beginPath(); x.arc(a, b, q, 0, TAU); x.stroke(); x.fillStyle = c; x.fill(); }, B = (c, a, b, w, h, q = .1) => { x.beginPath(); x.roundRect(a, b, w, h, q); x.stroke(); x.fillStyle = c; x.fill(); };
    if (k === 'damla') { x.beginPath(); x.moveTo(0, -1); x.bezierCurveTo(.35, -.4, .72, .02, .72, .36); x.arc(0, .3, .72, .08, Math.PI - .08); x.bezierCurveTo(-.72, .02, -.35, -.4, 0, -1); x.closePath(); x.stroke(); x.fillStyle = '#c9f3ff'; x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-.26, .3, .14, .27, .3, 0, TAU); x.fill(); }
    else if (k === 'pil') { B('#ffd34a', -.2, -1, .4, .3); B('#39e08b', -.5, -.78, 1, 1.7, .2); P('#fff', [[.1, -.45], [-.26, .16], [0, .16], [-.1, .6], [.26, -.04], [0, -.04]]); }
    else if (k === 'araba' || k === 'in') { P('#ff9a3a', [[-1, .42], [-1, -.05], [-.35, -.05], [-.2, -.55], [.4, -.55], [.55, -.05], [1, .05], [1, .42]]); P('#d9f6ff', [[-.08, -.1], [.02, -.4], [.32, -.4], [.42, -.1]]); for (const a of [-.55, .56]) C('#2b2540', a, .45, .27); if (k === 'in') P('#fff', [[-.25, -.75], [0, -.75], [0, -1.05], [.3, -.65]], true); }
    else if (k === 'izle') { C('#16c2d4', 0, -.45, .42); for (const s of [-1, 1]) C('#fff', s * .62, .35, .3); C('#fff', 0, .55, .3); }
    else if (k === 'yayil') for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, c = Math.cos(a), s = Math.sin(a); P(null, [[c * .25, s * .25], [c * .8, s * .8]], true); x.save(); x.strokeStyle = '#fff'; x.lineWidth = .2; P(null, [[c * .25, s * .25], [c * .8, s * .8]], true); x.restore(); x.save(); x.translate(c * .85, s * .85); x.rotate(a); P('#fff', [[.25, 0], [-.18, -.3], [-.18, .3]]); x.restore(); }
    else if (k === 'savun') { P('#fff', [[0, -.95], [.78, -.62], [.7, .2], [0, .95], [-.7, .2], [-.78, -.62]]); P('#16c2d4', [[0, -.6], [.48, -.4], [.42, .12], [0, .58], [-.42, .12], [-.48, -.4]]); }
    else if (k === 'ev') { P('#ff7a4a', [[-1, -.05], [0, -.95], [1, -.05]]); B('#fff4dc', -.7, -.02, 1.4, .92, .05); B('#9a5a2a', -.2, .3, .4, .6, .04); }
    else if (k === 'dost') { B('#fff', -.62, -.75, 1.24, .95, .35); B('#1c1430', -.42, -.52, .84, .5, .2); x.fillStyle = '#5ff3ff'; for (const s of [-.2, .2]) { x.beginPath(); x.arc(s, -.28, .1, 0, TAU); x.fill(); } B('#16c2d4', -.45, .32, .9, .55, .2); }
    else if (k === 'fiskiye') { B('#9fb0c8', -.3, .25, .6, .7); C('#ffcb2e', 0, .15, .26); x.strokeStyle = '#c9f3ff'; x.lineWidth = .17; for (const s of [-1, 0, 1]) { x.beginPath(); x.moveTo(s * .15, -.05); x.quadraticCurveTo(s * .4, -.85, s * .92, -.35); x.stroke(); } x.beginPath(); x.moveTo(0, -.1); x.lineTo(0, -.95); x.stroke(); }
    else if (k === 'kopuk') for (const [a, b, q] of [[-.5, .35, .42], [.45, .4, .46], [0, -.1, .5], [.55, -.5, .24], [-.6, -.45, .2]]) { C('#eafcff', a, b, q); x.fillStyle = '#fff'; x.beginPath(); x.arc(a - q * .3, b - q * .3, q * .22, 0, TAU); x.fill(); }
    else if (k === 'yay') { x.lineWidth = .2; P(null, [[-.45, .85], [.45, .6], [-.45, .35], [.45, .1], [-.3, -.1]], true); B('#ff5a8a', -.9, -.42, 1.8, .32, .14); P('#fff', [[0, -1.1], [.32, -.68], [-.32, -.68]]); }
    else if (k === 'yukselt') { P('#ffcb2e', [[0, -.95], [.8, -.05], [.35, -.05], [.35, .85], [-.35, .85], [-.35, -.05], [-.8, -.05]]); }
    else if (k === 'fener') { B('#8a5a2f', -.12, -.1, .24, 1.05, .05); C('#ffe27a', 0, -.45, .45); } x.restore();
  },
  // Harita: ağaçsız, sade. Kuzey yukarıdadır; oyuncunun oku baktığı yanı gösterir.
  valeMapPlace() { const { U, W, H } = this, tall = H > W, w = U * (tall ? .4 : .39), Q = this.vale_; return { x: U * .045, y: U * (tall ? .46 : .27), w, h: w * Q.M.HZ / Q.M.HX }; },
  valeMap(x, Q, R) {
    const M = Q.M, P = this.valeMapPlace(), k = P.w / 2 / M.HX, at = o => [P.x + P.w / 2 + clamp(o.x, -M.HX, M.HX) * k, P.y + P.h / 2 + clamp(o.z, -M.HZ, M.HZ) * k], z = this.U; x.save(); x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, z * .02); x.fillStyle = '#6f9d3fe8'; x.fill(); x.save(); x.clip(); x.fillStyle = '#3f7332b0'; for (const t of M.trees) { const [a, b] = at(t); x.beginPath(); x.arc(a, b, z * .0042, 0, TAU); x.fill(); } x.strokeStyle = '#e8c893'; x.lineWidth = z * .0085; x.lineJoin = x.lineCap = 'round'; for (const r of M.roads) { x.beginPath(); r.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](...at({ x: a, z: b }))); x.stroke(); } x.fillStyle = '#fff1d6'; for (const o of M.homes) { const [a, b] = at(o); x.fillRect(a - z * .004, b - z * .004, z * .008, z * .008); } x.restore();
    x.strokeStyle = '#ffffffd0'; x.lineWidth = z * .005; x.stroke(); R.dots.call(this, x, Q, at, z); const dot = (o, c, r) => { const [a, b] = at(o); x.fillStyle = INK; x.beginPath(); x.arc(a, b, r * 1.45, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }; for (const c of Q.cars) if (c.team === 1 && c !== Q.me.car) dot(c, '#ff9a3a', z * .006); for (const o of Q.men) if (o !== Q.me && awake(o)) dot(o, TEAM[o.team], z * .0045);
    const [a, b] = at(Q.me); x.translate(a, b); x.rotate(Q.me.a); x.fillStyle = '#ffcb2e'; x.strokeStyle = INK; x.lineWidth = z * .005; x.beginPath(); x.moveTo(z * .017, 0); x.lineTo(-z * .011, -z * .011); x.lineTo(-z * .005, 0); x.lineTo(-z * .011, z * .011); x.closePath(); x.stroke(); x.fill(); x.restore();
  },
  // Gidilecek yeri gösteren işaret: ekrandaysa üstünde, değilse kenarda durur.
  valeMark(x, o, icon, c, up = 3) {
    const { U, W, H } = this, p = this.valePoint(o.x, rise(this.vale_.M, o.x, o.z) + up, o.z), C = this.valeCam(), r = U * .03; let X = p.x, Y = p.y, out = false; const l = W * .06, t = H * (H > W ? .3 : .24), b = H * .62; if (p.deep < 1) { const s = -(o.x - C.x) * Math.sin(C.a) + (o.z - C.z) * Math.cos(C.a); X = s < 0 ? l : W - l; Y = b; out = true; } if (X < l || X > W - l) out = true; X = clamp(X, l, W - l); Y = clamp(Y, t, b); const P = this.valeMapPlace(); if (X < P.x + P.w + r * 1.6 && Y < P.y + P.h + r * 1.6) { if (H > W) Y = P.y + P.h + r * 1.8; else X = P.x + P.w + r * 1.8; }
    x.save(); x.globalAlpha *= .93; x.fillStyle = c; x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.stroke(); if (!out) { x.beginPath(); x.moveTo(X - r * .35, Y + r * 1.15); x.lineTo(X + r * .35, Y + r * 1.15); x.lineTo(X, Y + r * 1.6); x.closePath(); x.fill(); } else { const s = X > W / 2 ? 1 : -1; x.beginPath(); x.moveTo(X + s * r * 1.15, Y - r * .4); x.lineTo(X + s * r * 1.6, Y); x.lineTo(X + s * r * 1.15, Y + r * .4); x.closePath(); x.fill(); } this.valeIcon(x, icon, X, Y, r * .6); x.restore(); const d = Math.round(far(o, this.vale_.me)); if (d > 6) this.valeWord(x, d + ' m', X, Y + r * (out ? 1.5 : 2.1), r * .7);
  },
  // İki takımın puanı: ortada, aralarında yazı.
  // Üstteki göstergenin ortası: küçük yan telefonda sayfanın sağ üstteki düğmelerinin altında kalmasın diye sola kayar.
  valeMid() { const { U, W, H } = this; return H > W ? W / 2 : Math.min(W / 2, W - 326 * pixel(W, H) - U * .22); },
  valeScore(x, a, b, mid, need) { const { U, W, H } = this, tall = H > W, z = U * .062, w = U * (tall ? .16 : .13), X = this.valeMid(), Y = U * (tall ? .385 : .075), g = U * (tall ? .1 : .085); for (const [s, v, c] of [[-1, a, TEAM[1]], [1, b, TEAM[2]]]) { const l = X + (s < 0 ? -g - w : g); x.fillStyle = '#0d0a16a0'; x.beginPath(); x.roundRect(l, Y - z * .68, w, z * 1.36, z * .4); x.fill(); x.save(); x.clip(); x.fillStyle = c; const k = clamp(v / need, 0, 1) * w; x.fillRect(s < 0 ? l + w - k : l, Y - z, k, z * 2); x.restore(); x.lineWidth = U * .005; x.strokeStyle = '#fff'; x.stroke(); this.valeWord(x, Math.floor(v), l + w / 2, Y + z * .04, z, '#fff'); } this.valeWord(x, mid, X, Y, z * .72, '#ffcb2e', 'center', g * 1.8); },
  // Üç boyut yoksa: yukarıdan bakan sade çizim yerine aynı kameradan zemin, ağaçlar ve robotlar.
  valeFlat(x, Q) {
    const { W, H } = this, M = Q.M, C = this.valeCam(), hor = clamp(H / 2 - Math.tan(C.p) * H / 2 / Math.tan(C.fov * Math.PI / 360), 0, H); x.globalAlpha = this.touch ? 1 : .75; x.fillStyle = '#ffd9b8'; x.fillRect(0, 0, W, hor + 2); x.fillStyle = '#86b14a'; x.fillRect(0, hor, W, H - hor); const at = (a, b, y = 0) => this.valePoint(a, rise(M, a, b) + y, b); x.globalAlpha = 1;
    for (const r of M.roads) for (let i = 1; i < r.length; i++) { const [ax, az] = r[i - 1], [bx, bz] = r[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 3); for (let j = 0; j < n; j++) { const a = at(mix(ax, bx, j / n), mix(az, bz, j / n)), b = at(mix(ax, bx, (j + 1) / n), mix(az, bz, (j + 1) / n)); if (a.deep < 1 || b.deep < 1 || a.deep > 90) continue; x.strokeStyle = '#d9b27c'; x.lineWidth = Math.min(U_(this) * .8, (a.s + b.s) / 2 * 1.6); x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } }
    const L = [], add = (o, f, y) => { const p = at(o.x, o.z, y); if (p.on && p.deep > 2.2 && p.deep < 110) L.push([p, f]); }, ball = (c, r, up) => p => { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = Math.max(1, p.s * .05); x.beginPath(); x.arc(p.x, p.y - p.s * up, p.s * r, 0, TAU); x.fill(); x.stroke(); };
    for (const t of M.trees) add(t, p => { x.fillStyle = '#7a4d2a'; x.fillRect(p.x - p.s * .2, p.y - p.s * 2.5, p.s * .4, p.s * 2.5); ball(t.k % 2 ? '#3f8a3c' : '#5a9c3a', 2.1 * t.s, 4)(p); }); for (const o of M.homes) add(o, p => { x.fillStyle = '#fff1d6'; x.fillRect(p.x - p.s * 2.4, p.y - p.s * 3, p.s * 4.8, p.s * 3); x.fillStyle = '#d2603c'; x.beginPath(); x.moveTo(p.x - p.s * 3, p.y - p.s * 3); x.lineTo(p.x, p.y - p.s * 5.4); x.lineTo(p.x + p.s * 3, p.y - p.s * 3); x.fill(); });
    this.valeRules().flat.call(this, x, Q, add, ball); for (const d of Q.drops) add(d, p => this.valeIcon(x, 'pil', p.x, p.y - p.s * .5, p.s * .42)); for (const c of Q.cars) add(c, p => this.valeIcon(x, 'araba', p.x, p.y - p.s * .9, p.s * 1.7)); for (const o of Q.men) if (!o.car && !o.rides && !o.gone) add(o, p => { ball(awake(o) ? TEAM[o.team] : '#8fd0e8', .42 * (o.big || 1), .55)(p); ball('#fff', .4 * (o.big || 1), 1.25 * (o.big || 1))(p); }); L.sort((a, b) => b[0].deep - a[0].deep); for (const [p, f] of L) f(p);
    for (const b of Q.balls) { const p = this.valePoint(b.px ?? b.x0, b.py ?? b.y0, b.pz ?? b.z0); if (p.on) { x.fillStyle = b.team === 1 ? '#3fd0ff' : '#c79bff'; x.beginPath(); x.arc(p.x, p.y, p.s * .24, 0, TAU); x.fill(); } }
  },
});
const U_ = g => g.U;
// Bir vadi oyununu Game sınıfına ekler. R: oyunun kendi parçaları, rules: sürümlerin ayarları.
const BOOK = {}; export function enter(id, R, rules) {
  BOOK[id] = R; Object.assign(Game.prototype, {
    [id + 'Open']() { const L = rules[this.mode?.id] || rules.klasik; return this.valeStart(R, L); },
    [id](dt, hands) { if (!this.vale_) this[id + 'Open'](); this.vale(dt, hands, R); },
    [id + 'Draw'](x, dt) { this.valeDraw(x, dt); },
  });
}
Game.prototype.valeRules = function () { return BOOK[this.id]; };
export { fill, T };
