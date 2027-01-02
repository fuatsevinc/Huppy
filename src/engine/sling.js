// Robot sapanı: havadaki sapanın lastiği elle tutulup çekilir, bırakınca top robot uçar ve kulelerdeki uyuyan yıldızları uyandırır.
// Kamerada çimdik ya da yumruk tutar, parmaklar açılınca fırlatır. Dokunarak sürüklenir; klavyede oklar nişan alır, Enter atar.
// Görüntü sling3d.js içindeki üç boyutlu çayırdır; açılamayan cihazda buradaki düz çizim kalır.
// Sahnenin ölçüsü ekrandan bağımsızdır: 13 birim genişlik, yer y = 0, yukarısı eksi.
import { closed, grip } from './carry.js';
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { World, box, disc } from './physics.js';
import { pixel } from './shield.js';
import { TRIP, cube, eased, gate, waitX } from './sling-trip.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), STEP = 1 / 120, WIDE = 13;
export const REST = { x: 4.4, y: -2.15 }, PULL = 1.9, FAST = 13.5, R = .36;
// Dik ekranda görünen son yer. Buradan öteye yuvarlanan yıldız görünmez, bu yüzden uyanmış sayılır.
export const SEEN = 12.7;
// Sapan soldan uzakta durur: geri çekilen el ekrandan ve kameradan taşmasın.
// Robotlar: n düz uçar, u havada üçe bölünür, r havada hızlanır. Yolculukta: g ağırdır, taşı devirir; k istenince konfeti patlatır.
export const BOTS = { n: { art: 'topbot1', c: '#19c3c9' }, u: { art: 'topbot2', c: '#9a4bf2' }, r: { art: 'topbot3', c: '#ff7a1c' }, g: { art: 'topbot1', c: '#5d6b82' }, k: { art: 'topbot3', c: '#ff4f9a' } };
const PAINT = ['#ff4d6a', '#2f86ff', '#ffc21f', '#2bbf62', '#a259ff', '#ff8a2a'];

// ---- bölümler. Kutu: [orta x, alt, en, boy, tür]; yıldız: [x, alt]. Alt, yerden yüksekliktir. Tür c cam (çarpınca kırılır), y yaydır (zıplatır, yerinden oynamaz).
export const LEVELS = [
  { bots: 'nnn', blocks: [cube(8.4, 0, 1.1)], stars: [[8.4, 1.1]] },
  { bots: 'nnn', blocks: gate(9, 0), stars: [[9, 0], [9, 1.5]] },
  { bots: 'nnu', blocks: [cube(7.8, 0), cube(7.8, .8), ...gate(10.4, 0)], stars: [[7.8, 1.6], [10.4, 0]] },
  { bots: 'nun', blocks: [...gate(9.6, 0, 1.7), ...gate(9.6, 1.5, 1.3, 1)], stars: [[9.6, 0], [9.6, 1.5], [9.6, 2.8]] },
  { bots: 'nrn', blocks: [cube(9, 0), cube(9.85, 0), cube(10.7, 0), cube(9.43, .8), cube(10.28, .8), cube(9.85, 1.6)], stars: [[7.4, 0], [9.85, 2.4]] },
  { bots: 'nurn', blocks: [...gate(8.1, 0), ...gate(10.9, 0, 1.5, 1.8)], stars: [[8.1, 0], [10.9, 0], [10.9, 2.1]] },
  { bots: 'nrun', blocks: [...gate(10, 0, 1.8), ...gate(10, 1.5, 1.5), ...gate(10, 3, 1.2, .9)], stars: [[10, 0], [10, 1.5], [10, 3]] },
  { bots: 'nurnn', blocks: [...[0, .8, 1.6].flatMap(y => [cube(8, y), cube(11, y)]), [9.5, 2.4, 3.9, .3]], stars: [[9.5, 0], [8.6, 2.7], [10.6, 2.7]] },
  { bots: 'nrnu', blocks: [[7.3, 0, .7, 2.4], ...gate(9.6, 0), cube(11.9, 0)], stars: [[7.3, 2.4], [9.6, 0], [11.9, .8]] },
  { bots: 'nurnr', blocks: [[8, 0, .36, 1.2], [9.6, 0, .36, 1.2], [11.2, 0, .36, 1.2], [8.7, 1.2, 1.78, .3], [10.5, 1.2, 1.78, .3], ...gate(9.7, 1.5, 1.4, 1)], stars: [[8.8, 0], [10.4, 0], [9.7, 1.5], [9.7, 2.8]] },
  { bots: 'nrn', blocks: [[7.3, 0, .34, 2], [8.4, 0, .34, 2], [9.5, 0, .34, 2], [10.6, 0, .34, 2], cube(12, 0)], stars: [[12, .8], [7.85, 0]] },
  { bots: 'nurunru', blocks: [...gate(8, 0, 1.4, 1), ...gate(11.3, 0, 1.4, 1), ...gate(8, 1.3, 1.1, .9), ...gate(11.3, 1.3, 1.1, .9), cube(9.65, 0, .9), cube(9.65, .9, .9)], stars: [[8, 0], [11.3, 0], [8, 1.3], [11.3, 1.3]] },
  // Cam ve yay bölümleri
  { bots: 'nnn', blocks: [cube(8.4, 0, 1.2, 'c')], stars: [[8.4, 1.2]] },
  { bots: 'nnn', blocks: [[8, 0, .4, 1.9, 'c'], [9.2, 0, .4, 1.9, 'c'], cube(11.6, 0)], stars: [[10.3, 0], [11.6, .8]] },
  { bots: 'nnn', blocks: [[8.9, 0, .4, 1.3, 'c'], [10.5, 0, .4, 1.3, 'c'], [9.7, 1.3, 2.4, .3]], stars: [[9.7, 0], [9.7, 1.6]] },
  { bots: 'nnnn', blocks: [[7.7, 0, 1.7, .6, 'y'], [9.4, 0, .5, 1.9], [11.2, 0, 1, 2.2]], stars: [[11.2, 2.2], [10.2, 0]] },
  { bots: 'nun', blocks: [...[8.7, 9.6, 10.5].map(x => cube(x, 0, .8, 'c')), ...[9.15, 10.05].map(x => cube(x, .8, .8, 'c')), cube(9.6, 1.6)], stars: [[7.4, 0], [9.6, 2.4], [11.6, 0]] },
  { bots: 'nrnn', blocks: [[8.2, 0, .35, 2.2, 'c'], [9.2, 0, .4, 1.8], [10.8, 0, .4, 1.8], [10, 1.8, 2.1, .3, 'c'], cube(10, 2.1, .7)], stars: [[10, 0], [10, 2.8]] },
  { bots: 'nunr', blocks: [[7.5, 0, 1.5, .6, 'y'], ...gate(10.2, 0, 1.6, 1.3), [9.5, 1.6, .35, 1.1, 'c'], [10.9, 1.6, .35, 1.1, 'c'], [10.2, 2.7, 2, .28]], stars: [[10.2, 0], [10.2, 1.6], [10.2, 2.98]] },
  { bots: 'nurnu', blocks: [[7.4, 0, .35, 1.6, 'c'], ...gate(8.9, 0, 1.4, 1.1), cube(8.9, 1.4, .8, 'c'), [10.6, 0, 1.2, .6, 'y'], [12, 0, .8, 2.6]], stars: [[8.9, 0], [8.9, 2.2], [12, 2.6]] },
];
const PLAN = { kolay: [0, 1, 2, 3, 4, 5, 6, 7], cam: [12, 13, 14, 15, 16, 17, 18, 19], usta: [4, 5, 6, 7, 8, 9, 10, 11] };
// Bütün yıldızlar bir yıldız eder; ikinci ve üçüncü yıldız artan robotlarla gelir.
const goals = id => { const n = PLAN[id].reduce((s, k) => s + LEVELS[k].stars.length, 0) * 10; return [n * .6 | 0, n + 20, n + 50]; };
GAMES.push({ id: 'sling', icon: 'sapan', art: [...Object.values(BOTS).map(b => b.art), 'robot-sevinc', 'robot-uzgun'], front: true, load: root => import('./sling3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: goals('kolay') }, { id: 'cam', stars: goals('cam') }, { id: 'usta', def: { lives: 3 }, stars: goals('usta') }, { id: 'yolculuk', how: 'slingTrip', def: { calm: true }, stars: [150, 600, 1200] }] });
SPRITES.push('sapan');

// Kutu türlerinin gövdesi. Yay, raf ve kalkan yerinden oynamaz; kalkan kendi yolunda inip çıkar.
const KIND = { c: { cam: true, density: .8 }, b: { buz: true, density: .9, fr: .03 }, t: { taş: true, density: 5, fr: .9 }, k: { konfeti: true, density: 1 } }, FIXED = { im: 0, ii: 0 };
export function build(k) {
  const w = new World(), L = k.blocks ? k : LEVELS[k], seed = k.blocks ? L.hint : k; w.g = L.g || 10; w.wind = L.wind || 0; w.ports = (L.ports || []).map(([x, y]) => ({ x, y: -y })); w.wells = (L.wells || []).map(([x, y, power]) => ({ x, y: -y, power })); w.time = 0; w.booms = []; w.warps = []; w.add(box(6, 5, 60, 10, { ...FIXED, type: 'yer' }));
  L.blocks.forEach(([x, y, a, b, kind, way, pace], i) => w.add(box(x, -y - b / 2, a, b, kind === 'y' ? { ...FIXED, type: 'yay', e: 1.05, hop: 9 } : kind === 'r' ? { ...FIXED, type: 'raf' } : kind === 'm' ? { ...FIXED, type: 'kalkan', path: { x, y: -y - b / 2, ax: 0, ay: -way, v: pace, p: 0 } } : { type: 'kutu', cam: false, fr: .75, density: 1.3, c: PAINT[(i + seed) % PAINT.length], ...KIND[kind] })));
  L.stars.forEach(([x, y, kind, hp], i) => { const r = kind === 'd' ? .78 : .36, Y = -y - r, air = kind && kind !== 'd'; w.add(disc(x, Y, r, { type: 'yıldız', density: kind === 'd' ? 1.2 : .5, damp: 5, ...(kind === 'd' ? { dev: true, hp: hp || 3, full: hp || 3, by: new Set(), hitAt: 9 } : {}), ...(air ? { ...FIXED, air: true, path: { x, y: Y, ax: kind === 's' ? 1 : 0, ay: kind === 'm' ? -.95 : kind === 'b' ? -.07 : 0, v: kind === 'b' ? 1.6 : 1.1, p: i * 1.9 } } : {}) })); }); w.asleep = true; roam(w, 0); return w;
}
// Kendi yolunda gezen gövdeler: kalkanlar ve balonlu yıldızlar.
function roam(w, dt) { w.time += dt; for (const b of w.bodies) if (b.path) { const { x, y, ax, ay, v, p } = b.path, a = w.time * v + p, c = Math.cos(a) * v; b.x = x + ax * Math.sin(a); b.y = y + ay * (1 - Math.cos(a)) / 2; b.vx = ax * c; b.vy = ay * Math.sin(a) * v / 2; } }
// Uçan robota etki eden kuvvetler ve geçitler; nişan noktaları da aynı hesabı kullanır.
export function pull(w, b, dt) {
  if (!b.hit) b.vx += (w.wind || 0) * dt; for (const q of w.wells || []) { const dx = q.x - b.x, dy = q.y - b.y, d2 = dx * dx + dy * dy, k = q.power / (d2 + .5) / Math.sqrt(d2 + .05); if (d2 < 9) { b.vx += dx * k * dt; b.vy += dy * k * dt; } }
  b.gate = Math.max(0, (b.gate || 0) - dt); if (!b.gate && w.ports?.length) for (const i of [0, 1]) { const a = w.ports[i], o = w.ports[1 - i]; if (Math.hypot(a.x - b.x, a.y - b.y) < .6) { b.x = o.x; b.y = o.y; b.gate = .45; return { a, o }; } } return null;
}
export function flight(w, p, end, step = .07) { const b = { x: REST.x + p.x, y: REST.y + p.y, ...speedOf(p) }, out = [], h = 1 / 120; let next = .06; for (let q = 0; q < end; q += h) { if (q >= next) { out.push({ x: b.x, y: b.y, q }); next += step; } b.vy += w.g * h; pull(w, b, h); b.x += b.vx * h; b.y += b.vy * h; if (b.y > -.05) break; } return out; }
// Konfeti patlaması: çevredeki kutuları iter, camı kırar, yakındaki yıldızı uyandırır, öbür konfeti kutularını tutuşturur.
export const BLAST = 2.1;
export function blast(w, x, y) {
  w.booms.push({ x, y }); w.asleep = false; w.quiet = 0; for (const b of w.bodies) { const dx = b.x - x, dy = b.y - y, d = Math.max(0, Math.hypot(dx, dy) - (b.r || Math.min(b.hw, b.hh))), k = 1 - d / BLAST; if (k <= 0) continue; if (b.type === 'yıldız') { if (b.dev) { b.hp--; b.hitAt = 0; if (b.hp < 1) b.wake = true; } else if (k > .22) b.wake = true; continue; } if (b.cam) { b.smash = true; continue; } if (b.konfeti) { b.fuse ??= .1; continue; } if (!b.im) continue; const l = Math.hypot(dx, dy) || 1, v = 9 * k * (b.taş ? .35 : b.type === 'robot' ? .4 : 1); b.vx += dx / l * v; b.vy += dy / l * v - 2 * k; b.w += (dx > 0 ? 1 : -1) * k * 3; }
}
const limit = p => { const l = Math.hypot(p.x, p.y), k = l > PULL ? PULL / l : 1; return { x: p.x * k, y: Math.min(p.y * k, -REST.y - R - .05) }; };
export const speedOf = p => ({ vx: -p.x / PULL * FAST, vy: -p.y / PULL * FAST });
export const shoot = (w, p, kind) => w.add(disc(REST.x + p.x, REST.y + p.y, kind === 'g' ? .42 : R, { type: 'robot', kind, free: true, density: kind === 'g' ? 6 : 1.5, damp: 1.5, age: 0, hit: 0, ...speedOf(p) }));
// Havadaki güç: u üçe bölünür, r atılır, k patlar. Robot bir yere çarptıysa artık çalışmaz; yalnızca konfeti robotu yerdeyken de patlar.
export const armed = b => !b.used && 'urk'.includes(b.kind) && (!b.hit || b.kind === 'k');
export function power(w, b) {
  if (!armed(b)) return []; b.used = true; if (b.kind === 'k') { b.gone = true; blast(w, b.x, b.y); return []; } const v = Math.hypot(b.vx, b.vy) || 1;
  if (b.kind === 'r') { const k = Math.min(20, v * 1.4 + 6) / v; b.vx *= k; b.vy *= k; return []; }
  return [-.22, .22].map(a => w.add(disc(b.x, b.y, R * .8, { type: 'robot', kind: 'u', free: true, used: true, density: 1.5, damp: 1.5, age: 0, hit: 0, vx: b.vx * Math.cos(a) - b.vy * Math.sin(a), vy: b.vx * Math.sin(a) + b.vy * Math.cos(a) })));
}
// Sahneyi bir adım yürütür. Döndürdüğü: uyanan yıldızlar, çarpmalar, kaybolan robotlar ve kırılan camlar. Camı kıran robot hızının çoğuyla yoluna devam eder.
export function advance(w, dt) {
  w.hits = []; roam(w, dt); for (const b of w.bodies) if (b.type === 'robot') { const q = pull(w, b, dt); if (q) w.warps.push(q); } const was = new Map(w.bodies.filter(b => b.type === 'robot').map(b => [b, { vx: b.vx, vy: b.vy }])); w.step(dt); const woke = new Set(), gone = [], broken = new Set();
  for (const h of w.hits) for (const [a, b] of [[h.a, h.b], [h.b, h.a]]) { if (a.konfeti && a.fuse === undefined && h.speed > (b.type === 'robot' ? .8 : 2.6)) a.fuse = .04; if (a.cam && h.speed > (b.type === 'robot' ? 1.5 : 4)) { broken.add(a); const v = was.get(b); if (v) { b.vx = v.vx * .8; b.vy = v.vy * .8; b.w = 0; } } }
  for (const h of w.hits) for (const [a, b] of [[h.a, h.b], [h.b, h.a]]) { if (b.type === 'yay' && h.speed > 1) b.hop = 0; if (a.type === 'robot' && !broken.has(b)) a.hit ||= .001; if (a.type !== 'yıldız') continue; if (!a.dev) { if (b.type === 'robot' || h.speed > 3.2) woke.add(a); } else if (b.type === 'robot' && !a.by.has(b.key)) { a.by.add(b.key); a.hp--; a.hitAt = 0; if (a.hp < 1) woke.add(a); } }
  for (const b of w.bodies) if (b.fuse > 0 && (b.fuse -= dt) <= 0) { b.smash = true; blast(w, b.x, b.y); }
  for (const b of w.bodies) { if (b.dev) b.hitAt += dt; if (b.wake || b.type === 'yıldız' && (b.x < .1 || b.x > SEEN)) woke.add(b); if (b.smash) broken.add(b); if (b.type !== 'robot') continue; b.age += dt; if (b.hit) b.hit += dt; if (b.hit > 1.7 || b.hit > .8 && Math.hypot(b.vx, b.vy) < .5 || b.x > 16 || b.x < -2 || b.age > 8 || b.gone) gone.push(b); }
  for (const b of [...woke, ...gone, ...broken]) w.remove(b); const booms = w.booms, warps = w.warps; w.booms = []; w.warps = []; return { woke: [...woke], hits: w.hits, gone, broken: [...broken], booms, warps };
}

Object.assign(Game.prototype, {
  // Dik ekranda kenar boşlukları kırpılır, kuleler büyür.
  slingView() { const { W, H } = this, tall = H > W, s = tall ? W / 12.5 : Math.min(W / WIDE, H / 7.2), x = tall ? -s * .15 : (W - WIDE * s) / 2, y = tall ? H * .74 : H * .875, E = this.sling_?.eye, k = E?.k || 1;
    // Üç boyutlu sahnede kamera uçan robota biraz yaklaşır: robotun ekrandaki yeri değişmez, çevresi büyür.
    const S = s * k, X = E ? x + E.x * s - E.x * S : x, Y = E ? y + E.y * s - E.y * S : y; return { s: S, x: X, y: Y, base: s, tall, px: p => ({ x: X + p.x * S, y: Y + p.y * S }) };
  },
  slingDeep() { return !!this.view?.scene?.friend; },
  slingEye(dt) {
    const S = this.sling_, E = S.eye ||= S.tries || !this.slingDeep() ? { k: 1, x: 9.5, y: -1 } : { k: 1.32, x: 9.5, y: -1 }; if (!this.slingDeep()) { E.k = 1; return; }
    const b = S.phase === 'uçuş' && S.main, to = b ? 1.13 : S.phase === 'bitti' ? 1.1 : 1, e = 1 - Math.exp(-dt * (b ? 1.6 : S.phase === 'nişan' ? 4 : 2)); E.k += (to - E.k) * e; if (Math.abs(E.k - to) < .002) E.k = to; if (b) { const q = 1 - Math.exp(-dt * 3); E.x += (clamp(b.x, 6, 10.5) - E.x) * q; E.y += (clamp(b.y, -2.6, -.6) - E.y) * q; }
  },
  slingLoad(at, tries = 0) {
    const trip = this.mode.id === 'yolculuk', k = trip ? at : PLAN[this.mode.id][at], L = trip ? eased(TRIP[at], tries) : LEVELS[k], old = this.sling_; if (trip) this.score = this.slingBase(at); else if (tries) this.score = old.base;
    // Canı olmayan sürümlerde her yeni denemede bir robot fazladan gelir.
    const extra = this.mode.id === 'usta' ? 0 : Math.min(3, tries); this.sling_ = { at, k, L, trip, fresh: 0, booms: [], warps: [], hp: 0, tries, w: build(trip ? L : k), queue: [...L.bots, ...(L.more || 'n').repeat(extra)], total: L.stars.length, base: this.score, phase: 'nişan', t: 0, pull: { x: 0, y: 0 }, grip: null, shut: old?.shut || new Map(), shake: 9, rest: 0, acc: 0, up: [], dust: [], taught: old?.taught || {}, idle: 0, extra, shots: old?.shots || 0, trail: old?.k === k ? old.trail : [], woke: 0, glass: [] };
    if (!trip) this.banner = { t: T.level.replace('{n}', at + 1), at: this.clock };
  },
  slingFire(p) {
    const S = this.sling_, l = Math.hypot(p.x, p.y); S.grip = null; if (l < .45 || p.x > -.12) { this.say('tick'); S.idle = 10; return false; }
    S.main = shoot(S.w, p, S.queue.shift()); S.pull = { ...p }; S.shake = 0; S.phase = 'uçuş'; S.t = 0; S.idle = 0; S.shots++; S.aim = null; S.trail = []; S.woke = 0; this.say('launch'); return true;
  },
  // Lastiği tutan el ya da parmak. Bırakınca parmaklar açılmadan hemen önceki çekiş geçerlidir: açılan el yana kayar.
  slingHands(dt, hands) {
    const S = this.sling_, V = this.slingView(), ready = S.phase === 'nişan' && S.queue.length, pinch = []; let g = S.grip;
    for (const h of hands) { const o = S.shut.get(h.id) || { on: false, t: 9 }, on = this.touch || closed(h, o.on); if (on && !o.on) pinch.push(h); S.shut.set(h.id, { on, t: on && !o.on ? 0 : o.t + dt }); if (h.tap) pinch.push(h); }
    for (const id of S.shut.keys()) if (!hands.some(h => h.id === id)) S.shut.delete(id);
    if (S.trip && ready && !g && pinch.some(h => this.slingSwap(this.touch ? h.l[8] : grip(h)))) return;
    if (S.phase === 'uçuş' && (pinch.length || this.fire_) && S.main) this.slingPower();
    if (this.touch && ready) {
      const a = this.arrow; if (a) { S.aim ||= { x: -1.2, y: .55 }; S.aim = limit({ x: S.aim.x + a.x * dt * 1.3, y: S.aim.y + a.y * dt * 1.3 }); S.idle = 0; }
      if (S.aim && !g) { S.pull = { ...S.aim }; if (this.fire_) { this.slingFire(S.pull); return; } }
    }
    // Robot sapana yeni gelmişken el zaten kapalıysa ya da parmak basılıysa tutar; çocuk elini açıp yeniden kapatmak zorunda kalmaz.
    if (!g && ready) for (const h of hands) {
      const p = this.touch ? h.l[8] : grip(h), c = V.px(REST), near = Math.hypot(p.x - c.x, p.y - c.y) < Math.max(V.s * 1.15, this.touch ? this.U * .13 : h.hs * .75);
      if (near && S.shut.get(h.id).on && (S.t < .5 || (this.touch ? h.tap : S.shut.get(h.id).t < .4))) { g = S.grip = { id: h.id, x: p.x, y: p.y, at: p, lost: 0, open: 0, log: [], notch: 0 }; S.aim = null; this.say('tick'); break; }
    }
    if (!g) { if (S.phase === 'nişan' && !S.aim) { const k = Math.exp(-dt * 14); S.pull = { x: S.pull.x * k, y: S.pull.y * k }; } return; }
    let h = hands.find(h => h.id === g.id); if (!h && !this.touch) { h = hands.find(h => Math.hypot(grip(h).x - g.at.x, grip(h).y - g.at.y) < this.U * .25); if (h) g.id = h.id; }
    if (!h) { if (this.touch) this.slingFire(S.pull); else if ((g.lost += dt) > .7) { S.grip = null; this.say('miss', .7); } return; }
    g.lost = 0; S.idle = 0; if (!this.touch && !S.shut.get(h.id).on) { if ((g.open += dt) > .05) { const t = g.log.findLast(o => o.t < this.clock - .1 - g.open) || g.log[0]; this.slingFire(t ? t.p : S.pull); } return; }
    g.open = 0; const p = this.touch ? h.l[8] : grip(h), c = V.px(REST), to = limit(this.touch ? { x: (p.x - g.x) / V.s, y: (p.y - g.y) / V.s } : { x: (p.x - c.x) / V.s, y: (p.y - c.y) / V.s }), k = this.touch ? 1 : 1 - Math.exp(-dt * 20);
    g.at = { x: p.x, y: p.y }; S.pull = { x: S.pull.x + (to.x - S.pull.x) * k, y: S.pull.y + (to.y - S.pull.y) * k }; g.log.push({ t: this.clock, p: { ...S.pull } }); if (g.log.length > 40) g.log.shift();
    const n = Math.hypot(S.pull.x, S.pull.y) / PULL * 6 | 0; if (n > g.notch) this.say('tick', .5 + n * .12); g.notch = n;
  },
  slingPower() { const S = this.sling_, b = S.main; if (!b || !armed(b) || b.age < .12) return; const more = power(S.w, b), p = this.slingView().px(b); S.taught[b.kind] = true; this.burst(p.x, p.y, BOTS[b.kind].c, 18); this.say(more.length ? 'pop' : 'slice', 1.2); },
  sling(dt, hands) {
    if (!this.sling_) { if (this.mode.id === 'yolculuk') this.slingTripStart(); else this.slingLoad(0); } this.stars = this.mode.stars; if (this.sling_.phase === 'harita') { this.fire_ = false; this.slingMap(dt, hands); return; } const S = this.sling_, V = this.slingView(); S.fresh += dt; S.t += dt; S.idle += dt; S.shake += dt; this.slingEye(dt);
    this.slingHands(dt, hands); this.fire_ = false; S.acc = Math.min(S.acc + dt, .13);
    while (S.acc >= STEP) {
      S.acc -= STEP; const { woke, hits, gone, broken, booms, warps } = advance(S.w, STEP);
      if (S.main && !S.main.hit) { const e = S.trail.at(-1); if (!e || Math.hypot(e.x - S.main.x, e.y - S.main.y) > .55) S.trail.push({ x: S.main.x, y: S.main.y }); }
      for (const q of booms) { const p = V.px(q); S.booms.push({ ...q, t: 0 }); for (const c of ['#ff4f9a', '#ffcb2e', '#3ad7ff']) this.burst(p.x, p.y, c, 16, 1.5); this.shake = Math.max(this.shake, .2); this.say('pop', 1.4); this.say('bonk', .6); }
      for (const { a, o } of warps) { for (const q of [a, o]) { const p = V.px(q); S.warps.push({ ...q, t: 0 }); this.burst(p.x, p.y, '#8fe8ff', 12); } this.say('whoosh', 1.2); }
      const dev = S.w.bodies.find(b => b.dev); if (dev) { if (S.hp && dev.hp < S.hp) { const p = V.px(dev); this.gain(5 * (S.hp - dev.hp), p.x, p.y - V.s); this.burst(p.x, p.y, '#ffe27a', 20, 1.2); this.say('bonk'); } S.hp = dev.hp; } else S.hp = 0;
      for (const b of broken) { if (b.konfeti) continue; const n = 5 + Math.min(5, b.hw * b.hh * 12) | 0; for (let i = 0; i < n; i++) { const u = (Math.random() - .5) * 2 * b.hw, v = (Math.random() - .5) * 2 * b.hh, c = Math.cos(b.a), q = Math.sin(b.a); S.glass.push({ x: b.x + u * c - v * q, y: b.y + u * q + v * c, vx: b.vx + 1.5 + (Math.random() - .5) * 5, vy: b.vy - Math.random() * 3, a: Math.random() * 6, w: (Math.random() - .5) * 14, r: .1 + Math.random() * .16, t: 0 }); } this.say('pop', 1.1); this.chime(19 + (Math.random() * 5 | 0), .35); }
      // Aynı atışta uyanan ikinci ve sonraki yıldızlar daha çok puan verir.
      for (const s of woke) { const p = V.px(s); this.gain(10 + 5 * Math.min(2, S.woke++), p.x, p.y - V.s * .5); this.burst(p.x, p.y, '#ffe27a', 22); S.up.push({ x: s.x, y: s.y, t: 0, a: s.a }); this.say('star'); }
      for (const h of hits) if (h.speed > 2 && (h.a.type !== 'yer' || h.b.type !== 'yer')) { const v = Math.min(1, h.speed / 9); if (this.clock - (S.knock ?? -9) > .06) { S.knock = this.clock; this.say('bounce', .55 + Math.random() * .5 - v * .15); } if (h.a.type === 'robot' || h.b.type === 'robot') { if (h.speed > 5) this.shake = Math.max(this.shake, v * .16); if (S.dust.length < 24) for (let i = 0; i < 3; i++) S.dust.push({ x: h.x, y: h.y, vx: (Math.random() - .5) * 2.4, vy: -Math.random() * 1.4, t: 0 }); } }
      for (const b of gone) { const p = V.px(b); if (b.x > -1 && b.x < 14) this.burst(p.x, p.y, BOTS[b.kind].c, 10, .7); if (b === S.main) S.main = null; }
    }
    for (const l of [S.booms, S.warps]) for (const q of l) q.t += dt; S.booms = S.booms.filter(q => q.t < .7); S.warps = S.warps.filter(q => q.t < .5); for (const u of S.up) u.t += dt; S.up = S.up.filter(u => u.t < 1.2); for (const d of S.dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; } S.dust = S.dust.filter(d => d.t < .5); for (const g of S.glass) { g.t += dt; g.vy += 10 * dt; g.x += g.vx * dt; g.y = Math.min(-.05, g.y + g.vy * dt); g.a += g.w * dt; if (g.y === -.05) g.vx = g.w = 0; } S.glass = S.glass.filter(g => g.t < 1); for (const b of S.w.bodies) if (b.type === 'yay') b.hop += dt;
    const left = S.w.bodies.some(b => b.type === 'yıldız'), flying = S.w.bodies.some(b => b.type === 'robot');
    if (S.phase === 'bitti') { if (S.t > (S.trip ? 2.8 : 2.3)) { if (S.at + 1 >= (S.trip ? TRIP : PLAN[this.mode.id]).length) this.finish(); else this.slingLoad(S.at + 1); } return; }
    if (S.phase === 'olmadı') { if (S.t > 2) this.slingLoad(S.at, S.tries + 1); return; }
    if (!left) {
      S.phase = 'bitti'; S.t = 0; S.grip = null; S.pull = { x: 0, y: 0 }; const spare = Math.max(0, S.queue.length - S.extra); if (spare) { const p = V.px(REST); this.gain(spare * 5, p.x, p.y - V.s); } this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); if (S.trip) this.slingWon(); this.say('cheer'); this.confetti(); return;
    }
    if (S.phase === 'uçuş' && !flying) {
      if (S.queue.length) { if ((S.rest += dt) > .25) { S.phase = 'nişan'; S.t = 0; S.rest = 0; S.pull = { x: 0, y: 0 }; } }
      // Son robottan sonra kuleler durana kadar beklenir: devrilen kutu yıldızı yine uyandırabilir.
      else if ((S.rest += dt) > 5 || S.w.asleep && S.rest > .4) { S.rest = 0; S.phase = 'olmadı'; S.t = 0; this.series = 0; if (this.def.lives) this.lose(1.6); else this.say('miss'); }
    }
  },

  // ---- çizim
  slingBot(x, kind, X, Y, r, a = 0) { const s = r / 80 * 200; x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sprite(BOTS[kind].art), -s / 2, -s / 2, s, s); x.restore(); },
  slingDraw(x, dt = 0) {
    const S = this.sling_, real = this.slingDeep(); if (!S || this.over && !real) return; const V = this.slingView(), { W, H } = this, t = this.clock; if (real) { this.slingScene(x, S, V, dt); return; } const fin = (f, w = .05, c = INK) => { x.fillStyle = f; x.fill(); if (w) { x.strokeStyle = c; x.lineWidth = w; x.stroke(); } };
    x.save(); x.translate(V.x, V.y); x.scale(V.s, V.s); x.lineCap = x.lineJoin = 'round'; const L = -V.x / V.s - 1, Wd = W / V.s + 2, deep = (H - V.y) / V.s + 1;
    // Yer: kamerada yarı saydam bir şerit, kamerasız oyunda tepeli bir çayır.
    // Manzara inmişse çayır ondadır; yalnızca kulelerin bastığı yer belli edilir.
    if (this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, .9); g.addColorStop(0, '#12381a99'); g.addColorStop(1, '#12381a00'); x.fillStyle = g; x.fillRect(L, 0, Wd, .9); x.fillStyle = '#a5dd6c'; x.fillRect(L, -.03, Wd, .07); }
    else {
      if (this.touch) { for (const [c, h, q, f] of [['#3f3aa8', 2.6, .55, 1], ['#2f7fb8', 1.5, .8, 3]]) { x.fillStyle = c; x.beginPath(); x.moveTo(L, 1); for (let u = L; u < L + Wd + .4; u += .4) x.lineTo(u, -h * (.62 + .38 * Math.sin(u * q + f))); x.lineTo(L + Wd, 1); x.fill(); } }
      x.globalAlpha = this.touch ? 1 : .45; x.fillStyle = '#2f9e58'; x.fillRect(L, 0, Wd, deep);
      if (this.touch) for (const [c, y, f] of [['#278a4c', .9, 0], ['#1f7541', 2, 2], ['#186236', 3.3, 4]]) { x.fillStyle = c; x.beginPath(); x.moveTo(L, deep); for (let u = L; u < L + Wd + .4; u += .4) x.lineTo(u, y + .22 * Math.sin(u * .9 + f)); x.lineTo(L + Wd, deep); x.fill(); }
      x.globalAlpha = this.touch ? 1 : .8; x.fillStyle = '#56d07c'; x.fillRect(L, 0, Wd, .16); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = .05; x.beginPath(); x.moveTo(L, 0); x.lineTo(L + Wd, 0); x.stroke();
    }
    // Bekleyen robotlar sapanın arkasında sıraya girer.
    const wait = S.phase === 'nişan' ? S.queue.slice(1) : S.queue; wait.forEach((k, i) => this.slingBot(x, k, waitX(i, wait.length), -.29 - Math.abs(Math.sin(t * 2.4 + i * 1.3)) * .07, .28));
    if (S.trip) this.slingHoles(x, S, t);
    for (const b of S.w.bodies) if (b.air || b.buz || b.taş || b.konfeti || b.type === 'raf' || b.type === 'kalkan') { this.slingFlat(x, b, t); if (b.air) this.slingStar(x, b.x, b.y, b.r, b.a, t, false); } else if (b.type === 'yay') this.slingSpring(x, b); else if (b.cam) this.slingGlass(x, b); else if (b.type === 'kutu') {
      const w = b.hw * 2, h = b.hh * 2, r = Math.min(.09, Math.min(w, h) * .25), m = Math.min(w, h) * .2; x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); x.roundRect(-b.hw + .02, -b.hh + .02, w - .04, h - .04, r); fin(b.c); x.beginPath(); x.roundRect(-b.hw + m, -b.hh + m, w - 2 * m, h - 2 * m, r * .7); x.fillStyle = '#ffffff30'; x.fill(); x.strokeStyle = '#ffffff70'; x.lineWidth = .045; x.beginPath(); x.moveTo(-b.hw + .1, -b.hh + .075); x.lineTo(b.hw - .1, -b.hh + .075); x.stroke(); x.fillStyle = '#1c143026'; x.fillRect(-b.hw + .05, b.hh - .1, w - .1, .06); x.restore();
    } else if (b.type === 'yıldız') this.slingStar(x, b.x, b.y, b.r, b.a, t, S.w.bodies.some(o => o.type === 'robot' && Math.hypot(o.x - b.x, o.y - b.y) < 2.4));
    // Önceki atışın izi: nişanı ona bakarak düzeltirsin.
    this.slingTrail(x, S);
    this.slingFork(x, false); if (this.touch || !S.grip) this.slingBand(x); this.slingFork(x, true);
    for (const b of S.w.bodies) if (b.type === 'robot') { const v = Math.hypot(b.vx, b.vy); if (!b.hit && v > 4) for (let i = 1; i < 5; i++) { x.globalAlpha = .28 - i * .055; x.beginPath(); x.arc(b.x - b.vx * i * .022, b.y - b.vy * i * .022, b.r * (1 - i * .12), 0, TAU); x.fillStyle = b.used && b.kind === 'r' ? '#ffd23f' : '#fff'; x.fill(); } x.globalAlpha = 1; this.slingBot(x, b.kind, b.x, b.y, b.r, b.hit ? b.a : Math.atan2(b.vy, b.vx) * .5); }
    for (const g of S.glass) { x.save(); x.globalAlpha = Math.min(1, (1 - g.t) * 2); x.translate(g.x, g.y); x.rotate(g.a); x.beginPath(); x.moveTo(-g.r, g.r * .6); x.lineTo(g.r * .2, -g.r); x.lineTo(g.r, g.r * .7); x.closePath(); fin('#c9f4ff', .03); x.restore(); }
    for (const d of S.dust) { x.globalAlpha = .5 * (1 - d.t * 2); x.beginPath(); x.arc(d.x, d.y, .1 + d.t * .4, 0, TAU); x.fillStyle = '#fff'; x.fill(); } x.globalAlpha = 1;
    for (const u of S.up) { const k = u.t / 1.2, r = .42 * (1 + Math.sin(Math.min(1, u.t * 4) * Math.PI) * .6), s = r / 80 * 200; x.save(); x.globalAlpha = Math.min(1, (1 - k) * 3); x.translate(u.x, u.y - k * 2.2); x.rotate(u.a * (1 - k) + k * 5); x.drawImage(sprite('yıldız'), -s / 2, -s / 2, s, s); x.restore(); }
    if (S.trip) this.slingAir(x, S, t); this.slingShow(x, S, t);
    x.restore(); this.slingHud(x, S, V);
  },
  // Üç boyutlu sahne: iz, nişan noktaları, uyku harfleri ve el, sahnenin üstüne düz çizilir.
  slingScene(x, S, V, dt) {
    const { W, H } = this, t = this.clock, P = S.phase, aim = P === 'nişan' && S.queue.length ? S.queue[0] : null, end = this.over || this.ending > 0, sad = P === 'olmadı' || end, now = this.view.frame && !this.touch;
    const near = b => S.w.bodies.some(o => o.type === 'robot' && Math.hypot(o.x - b.x, o.y - b.y) < 2.4), art = this.view.scene.render({ S, V, W, H, t, dt, aim, near, wait: P === 'nişan' ? S.queue.slice(1) : S.queue, snap: P === 'nişan' ? 0 : Math.exp(-S.shake * 7) * Math.cos(S.shake * 38), hop: aim && S.t < .25 && !S.grip ? Math.sin(S.t * 4 * Math.PI) * .3 : 0, mood: sad ? 'saskin' : P === 'bitti' || S.up.length ? 'sevinc' : null });
    x.drawImage(art, 0, 0, W, H); if (now) this.wildMirror(x); if (this.over) return; x.save(); x.translate(V.x, V.y); x.scale(V.s, V.s); x.lineCap = x.lineJoin = 'round'; this.slingTrail(x, S); if (aim) this.slingDots(x, S);
    for (const b of S.w.bodies) if (b.type === 'yıldız' && !near(b)) this.slingZ(x, b.x, b.y, b.r, t);
    if (S.trip) this.slingAir(x, S, t); this.slingShow(x, S, t); x.restore(); this.slingHud(x, S, V);
  },
  slingTrail(x, S) { if (S.phase === 'nişan') for (const p of S.trail) { x.beginPath(); x.arc(p.x, p.y, .06, 0, TAU); x.fillStyle = '#ffffffb0'; x.fill(); x.strokeStyle = '#1c143080'; x.lineWidth = .025; x.stroke(); } },
  slingDots(x, S) {
      // Nişan noktaları: kolayda yolun tamamı, ortada çoğu, ustada yalnız başı görünür.
      const p = S.pull, l = Math.hypot(p.x, p.y); if (l > .4 && p.x < -.12) { const end = { kolay: 1.5, cam: 1, usta: .42, yolculuk: Math.max(.75, 1.3 - .03 * (S.at % 10)) * (S.w.g < 9 ? 1.45 : 1) + .2 * S.tries }[this.mode.id]; flight(S.w, p, end).forEach(({ x: a, y: b, q }, i) => { x.beginPath(); x.arc(a, b, .085 * (1 - q / end * .5), 0, TAU); x.fillStyle = i % 2 ? '#fff' : '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = .03; x.stroke(); }); }
  },
  slingShow(x, S, t) {
    // Uzun süre dokunmayana hareket gösterilir: el robotu tutar, geri çeker.
    if (S.phase === 'nişan' && !S.grip && !S.aim && S.idle > (S.shots ? 9 : 1.2)) { const k = (t * .45) % 1, e = clamp((k - .15) / .5, 0, 1), g = e * e * (3 - 2 * e); x.globalAlpha = k < .1 ? k * 10 : k > .8 ? (1 - k) * 5 : 1; x.drawImage(sprite('el'), REST.x - 1.5 * g - .5, REST.y + .7 * g - .1, 1.2, 1.2); x.globalAlpha = 1; }
  },
  slingZ(x, X, Y, r, t) { const z = (t * .5 + X) % 1, a = X + r * (.7 + z * .5), b = Y - r * (.8 + z * .7); x.save(); x.globalAlpha = Math.sin(z * Math.PI); x.font = `800 ${r * (.5 + z * .3)}px Rubik,system-ui,sans-serif`; x.lineJoin = 'round'; x.lineWidth = r * .14; x.strokeStyle = INK; x.strokeText('z', a, b); x.fillStyle = '#fff'; x.fillText('z', a, b); x.restore(); },
  slingGlass(x, b) {
    const w = b.hw * 2, h = b.hh * 2; x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.beginPath(); x.roundRect(-b.hw + .02, -b.hh + .02, w - .04, h - .04, .06); x.fillStyle = '#a9ecffa0'; x.fill(); x.strokeStyle = INK; x.lineWidth = .05; x.stroke(); x.save(); x.clip(); x.fillStyle = '#ffffff90'; const k = Math.min(w, h);
    for (const [u, q] of [[-.35, .16], [.02, .07]]) { x.beginPath(); x.moveTo(k * u + h * .3, -b.hh); x.lineTo(k * (u + q) + h * .3, -b.hh); x.lineTo(k * (u + q) - h * .3, b.hh); x.lineTo(k * u - h * .3, b.hh); x.fill(); } x.restore(); x.beginPath(); x.roundRect(-b.hw + .07, -b.hh + .07, w - .14, h - .14, .04); x.strokeStyle = '#ffffffb0'; x.lineWidth = .035; x.stroke(); x.restore();
  },
  slingSpring(x, b) {
    const k = b.hop < .5 ? Math.exp(-b.hop * 7) * Math.cos(b.hop * 30) * .12 : 0, top = b.y - b.hh + k, w = b.hw; x.save(); x.translate(b.x, 0); for (const [q, c] of [[.1, INK], [.05, '#dfe6f5']]) { x.strokeStyle = c; x.lineWidth = q; for (const u of [-.5, 0, .5]) { x.beginPath(); for (let i = 0; i <= 5; i++) x.lineTo(u * w * 1.3 + (i % 2 ? .12 : -.12), top + .12 + (b.y + b.hh - .06 - top - .12) * i / 5); x.stroke(); } }
    for (const [y, h, c] of [[b.y + b.hh - .09, .09, '#7a55e0'], [top, .15, '#ff3d8b']]) { x.beginPath(); x.roundRect(-w, y, w * 2, h, .06); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = .045; x.stroke(); } x.restore();
  },
  // near: robot yaklaşınca yıldız gözlerini açar.
  slingStar(x, X, Y, r, a, t, near) {
    const s = r * .98 / 80 * 200; x.save(); x.translate(X, Y); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = '#8fe4ff66'; x.fill(); x.rotate(a); x.drawImage(sprite('yıldız'), -s / 2, -s / 2, s, s); x.strokeStyle = INK; x.lineWidth = r * .1; for (const k of [-1, 1]) { x.beginPath(); if (near) { x.arc(k * r * .24, r * .02, r * .13, 0, TAU); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(k * r * .24 - r * .04, -r * .03, r * .045, 0, TAU); x.fillStyle = '#fff'; x.fill(); } else { x.arc(k * r * .24, r * .02, r * .12, .2, Math.PI - .2); x.stroke(); } } x.beginPath(); x.arc(0, r * (near ? .3 : .26), r * (near ? .1 : .06), 0, TAU); x.fillStyle = INK; x.fill(); x.rotate(-a);
    x.beginPath(); x.arc(0, 0, r, 0, TAU); x.strokeStyle = '#e9fbff'; x.lineWidth = r * .11; x.stroke(); x.beginPath(); x.arc(0, 0, r * .8, -2.6, -1.8); x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.stroke();
    if (near) { x.restore(); return; } x.restore(); this.slingZ(x, X, Y, r, t);
  },
  // front: yalnız öndeki çatal. Lastik iki çatalın arasında gerilir.
  slingFork(x, front) {
    const { x: X, y: Y } = REST, arm = (dx, c, hi) => { for (const [w, f] of [[.36, INK], [.27, c], [.07, hi]]) { x.strokeStyle = f; x.lineWidth = w; const o = w < .1 ? -.06 : 0; x.beginPath(); x.moveTo(X + o, Y + 1.15); x.quadraticCurveTo(X + dx + o, Y + .85, X + dx + o, Y - .12); x.stroke(); } };
    if (!front) { for (const [w, f] of [[.42, INK], [.33, '#e09a1b']]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y + 1.1); x.lineTo(X, -.05); x.stroke(); } arm(.42, '#d18a12', '#ffd97a'); return; }
    arm(-.42, '#ffb52e', '#fff0b8'); for (const [w, f] of [[.07, '#fff0b8']]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(X - .07, Y + 1.25); x.lineTo(X - .07, -.25); x.stroke(); }
    for (const k of [-1, 1]) { x.beginPath(); x.arc(X + k * .42, Y - .12, .15, 0, TAU); x.fillStyle = '#ff3d5a'; x.fill(); x.strokeStyle = INK; x.lineWidth = .045; x.stroke(); }
  },
  slingBand(x) {
    const S = this.sling_, { x: X, y: Y } = REST, snap = S.phase === 'nişan' ? 0 : Math.exp(-S.shake * 7) * Math.cos(S.shake * 38), aim = S.phase === 'nişan' && S.queue.length, p = aim ? S.pull : { x: -S.pull.x * .35 * -snap, y: -S.pull.y * .35 * -snap }, l = Math.hypot(p.x, p.y), u = l > .05 ? { x: p.x / l, y: p.y / l } : { x: -1, y: 0 }, cx = X + p.x + u.x * R * .8, cy = Y + p.y + u.y * R * .8, w = .2 - .09 * l / PULL;
    const line = k => { for (const [e, c] of [[.07, INK], [0, k > 0 ? '#c41f3c' : '#ff3d5a']]) { x.strokeStyle = c; x.lineWidth = w + e; x.beginPath(); x.moveTo(X + k * .42, Y - .12); x.lineTo(aim ? cx : X + p.x, aim ? cy : Y + p.y); x.stroke(); } };
    line(1); if (aim) {
      this.slingDots(x, S);
      const hop = S.t < .25 && !S.grip ? Math.sin(S.t * 4 * Math.PI) * .3 : 0; this.slingBot(x, S.queue[0], X + p.x, Y + p.y - hop, R, l > .3 ? Math.atan2(-p.y, -p.x) * .5 : 0);
      if (l > .2) { x.strokeStyle = INK; x.lineWidth = .17; x.beginPath(); x.arc(X + p.x, Y + p.y, R, Math.atan2(p.y, p.x) - .55, Math.atan2(p.y, p.x) + .55); x.stroke(); x.strokeStyle = '#7a3b1d'; x.lineWidth = .11; x.stroke(); }
    } line(-1);
  },
  // Yan tutulan telefonda bölüm noktaları ve yıldız sayısı, sağ üstteki düğmelere (305 sayfa pikseli) girmeyecek kadar sola kayar.
  slingRow() { const { U, W, H } = this; return H > W ? W * .4 : Math.min(W * .42, W - 305 * pixel(W, H) - U * .34); },
  slingHud(x, S, V) {
    const { U, W, H } = this, tall = H > W, y = tall ? Math.max(U * .37, H * .2 + U * .115) : H * .065, plan = S.trip ? TRIP.slice(0, 10) : PLAN[this.mode.id], at = S.trip ? S.at % 10 : S.at, X = this.slingRow(), text = (t, a, b, s, c = '#fff') => { x.font = `800 ${s}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .2; x.strokeStyle = INK; x.strokeText(t, a, b); x.fillStyle = c; x.fillText(t, a, b); };
    if (S.phase === 'harita') { this.slingMapDraw(x); return; }
    x.save(); plan.forEach((_, i) => { x.beginPath(); x.arc(X + (i - (plan.length - 1) / 2) * U * .042, y, U * .014, 0, TAU); x.fillStyle = i < at || i === at && S.phase === 'bitti' ? '#3ed35c' : i === at ? '#ffcb2e' : '#ffffff70'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); });
    const n = S.w.bodies.filter(b => b.type === 'yıldız').length, sx = X + U * (S.trip ? .275 : .235), z = U * .085; x.drawImage(sprite('yıldız'), sx - z / 2, y - z / 2, z, z); text(n, sx + U * .062, y + U * .003, U * .05);
    // Yeni güç ilk geldiğinde nasıl kullanılacağı yazar.
    const kind = S.phase === 'nişan' ? S.queue[0] : S.main && !S.main.hit && !S.main.used ? S.main.kind : 'n', tip = 'urk'.includes(kind) && !S.taught[kind] && (S.trip ? S.fresh > 4.6 : this.clock - (this.banner?.at ?? -9) > 1.4) ? T.slingTips[(this.touch ? 't' : 'k') + kind] : ''; if (tip) {
      // Yatay ekranda uzun ipucu sağdaki düğmelerin altına girmesin diye küçülür.
      let size = Math.min(U * .052, W / tip.length * 1.6); if (!tall) { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; size *= Math.min(1, W * .5 / x.measureText(tip).width); }
      text(tip, W * (tall ? .5 : .4), tall ? Math.max(H * .3, y + U * (S.trip ? .16 : .1)) : H * (S.trip ? .22 : .19), size, '#ffe27a'); }
    if (S.trip) this.slingTripTop(x, S, tall, y); if (S.phase === 'olmadı' || S.phase === 'bitti' && !S.trip) { const won = S.phase === 'bitti', k = clamp(S.t * 4, 0, 1), squat = tall && H < W * 1.7, s = U * (squat ? .26 : .34) * k, q = sprite(won ? 'robot-sevinc' : 'robot-uzgun'), c = squat ? y + U * .2 : H * .36; if (!this.slingDeep()) x.drawImage(q, W / 2 - s / 2, c - s / 2 - (won ? Math.abs(Math.sin(this.clock * 7)) * U * .04 : 0), s, s); if (!won) text(T.slingAgain, W / 2, c + U * (squat ? .18 : .22), U * .06, '#ffe27a'); }
    x.restore();
  },
  // Kamerada çekilen robot ve lastik elin de önündedir.
  slingFront(x) { const S = this.sling_; if (!S || this.over || this.touch || !S.grip) return; const V = this.slingView(), scene = this.slingDeep() && this.view.scene;
    if (scene) {
      const { W, H } = this, p = S.pull, l = Math.hypot(p.x, p.y) || 1, c = V.px({ x: REST.x + p.x, y: REST.y + p.y }), k = V.px({ x: REST.x + p.x * (1 + .3 / l), y: REST.y + p.y * (1 + .3 / l) }), w = V.s * .085; x.save(); x.beginPath(); x.arc(c.x, c.y, V.s * R * 1.32, 0, TAU);
      for (const i of [0, 1]) { const a = scene.tip(i, W, H), d = Math.hypot(k.x - a.x, k.y - a.y) || 1, u = (k.y - a.y) / d * w, v = -(k.x - a.x) / d * w; x.moveTo(a.x + u, a.y + v); x.lineTo(k.x + u, k.y + v); x.lineTo(k.x - u, k.y - v); x.lineTo(a.x - u, a.y - v); x.closePath(); }
      x.clip(); x.drawImage(scene.r.domElement, 0, 0, W, H); x.restore(); return;
    } x.save(); x.translate(V.x, V.y); x.scale(V.s, V.s); x.lineCap = x.lineJoin = 'round'; this.slingBand(x); this.slingFork(x, true); x.restore(); },
});
