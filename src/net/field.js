// Robot Konvoyu'nun çevrimiçi alanı: 40 ve daha çok konvoyun birlikte gezdiği büyük kar ovası. Yalnızca kurallar vardır, çizim yoktur.
// Aynı dosya iki yerde çalışır: Cloudflare'deki odada (cevrimici/oda.js) ve bağlantı yokken oyuncunun tarayıcısında (link.js).
// Ölçü birimi bir robotun yarıçapıdır. Oyuncunun adı, adresi ya da başka bilgisi burada tutulmaz; oyuncu yalnızca bir sıra numarasıdır.
export const SIZE = 240, SEATS = 48, FULL = 40, TICK = 1 / 15, VIEW = 60;
export const GAP = 2.05, FIRST = 2.55, LONG = 60;          // robotlar arası, maskotla ilk robot arası, kuyrukta görünen en çok robot
export const V0 = 8.4, V1 = 10.6, TURN = 4.6;
const FOOD = 170, MOST = 420, STEP = .5, SAFE = 2.6, DOWN = 1.7, DOZE = 5, GONE = 45, CELL = 8;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
export const speed = n => Math.min(V1, V0 + n * .05);
export const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Koruluklar, kayalar ve donmuş göletler. Herkeste aynı yerdedir. Çarpan yanmaz, kenarından kayar; göletin üstünden geçilir.
export const PLACES = (() => {
  const r = dice(41), out = []; for (let i = 0; i < 4000 && out.length < 34; i++) { const kind = out.length < 6 ? 'gölet' : out.length < 20 ? 'koru' : 'kaya', q = { x: 16 + r() * (SIZE - 32), y: 16 + r() * (SIZE - 32), r: kind === 'gölet' ? 9 + r() * 5 : kind === 'koru' ? 3.4 + r() * 2 : 2 + r() * 1.1, kind }; if (out.every(o => D(o, q) > o.r + q.r + 13)) out.push(q); } return out;
})();
const SOLID = PLACES.filter(p => p.kind !== 'gölet');

// Bir adım yol: yöne döner, ilerler, kenardan ve engelden kayar, izini bırakır. Oyuncunun tarayıcısı kendi robotunu beklemeden yürütmek için aynı işlevi kullanır.
export function walk(p, dt, k = 1) {
  const want = p.aim == null ? 0 : speed(p.n) * k; p.v += (want - p.v) * (1 - Math.exp(-dt * 7)); if (p.v < .2) { if (!want) p.v = 0; return; }
  if (p.aim != null) p.ang = wrap(p.ang + clamp(wrap(p.aim - p.ang), -TURN * dt, TURN * dt)); p.x = clamp(p.x + Math.cos(p.ang) * p.v * dt, 1.2, SIZE - 1.2); p.y = clamp(p.y + Math.sin(p.ang) * p.v * dt, 1.2, SIZE - 1.2);
  for (const o of SOLID) { const d = D(o, p), m = o.r + .9; if (d < m) { const a = d > .01 ? Math.atan2(p.y - o.y, p.x - o.x) : 0; p.x = o.x + Math.cos(a) * m; p.y = o.y + Math.sin(a) * m; } }
  mark(p);
}
export function mark(p) { const t = p.trail; if (!t.length || D(t[0], p) > STEP) t.unshift({ x: p.x, y: p.y }); const most = Math.ceil((Math.min(p.n, LONG) * GAP + FIRST) / STEP) + 6; if (t.length > most) t.length = most; }
// Kuyruktaki robotların yerleri; iz henüz o kadar uzamadıysa kalanlar yoktur.
export function cars(p) {
  const out = [], n = Math.min(p.n, LONG); let a = p, need = FIRST; for (const b of p.trail) { let d = D(a, b); while (d >= need && out.length < n) { const f = need / d; a = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; out.push(a); d -= need; need = GAP; } if (out.length >= n) break; need -= d; a = b; } return out;
}

export class Field {
  constructor(seed = 1, bots = true) { this.rnd = dice(seed); this.seats = Array(SEATS).fill(null); this.food = new Map(); this.nextFood = 1; this.time = 0; this.news = []; this.bots = bots; this.think = 0; for (let i = 0; i < FOOD; i++) this.drop(); this.fill(); this.news = []; }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }

  // ---- giriş çıkış
  join(from = {}) {
    let id = this.seats.indexOf(null); if (id < 0) { const b = this.weakest(); if (!b) return null; this.leave(b.id); id = b.id; }
    const p = this.seats[id] = { id, bot: false, n: 0, got: 0, ...from, aim: null, v: 0, t: 0, quiet: 0, still: 0, state: 'yuru', trail: [] }; this.place(p, from.x != null ? from : null); if (!p.bot) this.fill(); return p;
  }
  leave(id) { const p = this.seats[id]; if (!p) return; this.seats[id] = null; if (p.state === 'yuru') this.scatter(cars(p), p.n); if (!p.bot) this.fill(); }
  weakest() { return this.seats.filter(p => p?.bot).sort((a, b) => a.n - b.n)[0]; }
  // Boş yerleri robotlar doldurur: insan geldikçe robot azalır, toplam 40'ta kalır.
  fill() { if (!this.bots) return; const n = this.players.length, want = Math.max(FULL, this.people); for (let i = n; i < want; i++) this.join({ bot: true, n: this.rnd() * 9 | 0, bold: this.rnd() }); for (let i = n; i > want; i--) { const b = this.weakest(); if (!b) break; this.leave(b.id); } }
  // Boş ve güvenli bir yer. Alanda başka insan varsa onun yakını seçilir ki oyuncular birbirini bulsun.
  place(p, at) {
    let best = null, top = -1e9; const all = this.players.filter(q => q !== p && q.state === 'yuru').map(q => [q, ...cars(q)]), near = p.bot ? [] : this.players.filter(q => q !== p && !q.bot);
    for (let i = 0; i < 30 && !at; i++) { const q = { x: 12 + this.rnd() * (SIZE - 24), y: 12 + this.rnd() * (SIZE - 24) }, room = Math.min(20, ...all.flat().map(c => D(c, q)), ...SOLID.map(o => D(o, q) - o.r)), s = room * 6 - (near.length ? Math.abs(Math.min(...near.map(o => D(o, q))) - 34) : 0); if (s > top) { top = s; best = q; } }
    Object.assign(p, at ? { x: at.x, y: at.y } : best); p.ang = Math.atan2(SIZE / 2 - p.y, SIZE / 2 - p.x); p.trail = []; p.v = 0; p.safe = SAFE; p.state = 'yuru'; p.t = 0; if (!p.bot) p.aim = p.quiet < 3 ? p.want ?? null : null; mark(p);
  }

  // ---- toplanacak küçük robotlar
  drop(at) { if (this.food.size >= MOST) return; let q = at; for (let i = 0; !q || i < 12 && !at && SOLID.some(o => D(o, q) < o.r + 1.6); i++) q = { x: 4 + this.rnd() * (SIZE - 8), y: 4 + this.rnd() * (SIZE - 8) }; while (this.food.has(this.nextFood)) this.nextFood = this.nextFood % 65000 + 1; const f = { id: this.nextFood, x: clamp(q.x, 1.5, SIZE - 1.5), y: clamp(q.y, 1.5, SIZE - 1.5), c: this.rnd() * 8 | 0 }; this.nextFood = this.nextFood % 65000 + 1; this.food.set(f.id, f); this.news.push({ add: f }); }
  scatter(list, n) { list.slice(0, n).forEach((c, i) => { if (i % 2) this.drop({ x: c.x + (this.rnd() - .5) * 2, y: c.y + (this.rnd() - .5) * 2 }); }); }

  // ---- oyuncudan gelen
  // yön: açı (radyan) ya da null (dur). Her ileti oyuncunun hâlâ orada olduğunu da gösterir.
  steer(id, a) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; p.want = a == null || !Number.isFinite(a) ? null : wrap(a); if (p.state === 'yuru') p.aim = p.want; }
  // Uzun süre ses vermeyenler (oda onların bağlantısını kapatır).
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }

  // ---- adım
  step(dt) {
    this.time += dt; this.news = []; const all = this.players, live = [];
    for (const p of all) { p.t += dt; if (!p.bot) { p.quiet += dt; if (p.quiet > 3) p.aim = null; } if (p.state === 'carpti') { if (p.t > DOWN) { this.place(p); if (p.bot) p.n = Math.min(p.n, 8); } continue; } if (p.bot || p.aim != null) p.safe = Math.max(0, p.safe - dt); p.still = p.v < .3 && !p.bot ? p.still + dt : 0; live.push(p); }
    // Hücreler: her çarpışma ve bakış yalnızca yakındaki robotlara sorulur.
    const grid = this.grid = new Map(); for (const p of live) { p.cars = cars(p); if (p.safe || p.still > DOZE) continue; p.cars.forEach(c => { const k = (c.x / CELL | 0) * 64 + (c.y / CELL | 0), g = grid.get(k); const e = { x: c.x, y: c.y, id: p.id }; if (g) g.push(e); else grid.set(k, [e]); }); }
    this.think = (this.think + 1) % 3; for (const p of live) if (p.bot && p.id % 3 === this.think) this.mind(p); for (const p of live) walk(p, dt);
    const out = new Set(); for (const p of live) { if (p.safe || p.still > DOZE) continue; if (this.around(p, 1.5).some(c => c.id !== p.id)) out.add(p); }
    // İki maskot burun buruna gelirse konvoyu kısa olan durur; eşitse ikisi de.
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j]; if (a.safe || b.safe || a.still > DOZE || b.still > DOZE || Math.abs(a.x - b.x) > 2 || D(a, b) > 1.9) continue; if (a.n <= b.n) out.add(a); if (b.n <= a.n) out.add(b); }
    for (const p of out) this.crash(p);
    for (const p of live) if (p.state === 'yuru' && p.still <= DOZE) for (const f of this.meals(p, 2.5)) { this.food.delete(f.id); this.news.push({ del: f.id }); p.n++; p.got++; }
    while (this.food.size < FOOD) this.drop();
  }
  crash(p) { p.state = 'carpti'; p.t = 0; p.v = 0; p.aim = null; const c = p.cars || cars(p); this.scatter(c.slice(c.length >> 1), 99); p.n = p.n + 1 >> 1; p.falls = (p.falls || 0) + 1; p.trail = [{ x: p.x, y: p.y }]; }
  around(p, r) { const out = [], g = this.grid; for (let i = (p.x - r) / CELL | 0; i <= ((p.x + r) / CELL | 0); i++) for (let j = (p.y - r) / CELL | 0; j <= ((p.y + r) / CELL | 0); j++) for (const c of g.get(i * 64 + j) || []) if (D(c, p) < r) out.push(c); return out; }
  meals(p, r) { const out = []; for (const f of this.food.values()) if (Math.abs(f.x - p.x) < r && D(f, p) < r) out.push(f); return out; }
  // Robotların aklı: yakındaki küçük robota gider, önüne konvoy çıkarsa döner. Bilerek kimsenin önünü kesmez.
  mind(p) {
    if (!p.goal || !this.food.has(p.goal.id) || p.chase > 60) { let best = null, far = 1e9; for (const f of this.food.values()) { const d = D(f, p), a = Math.abs(wrap(Math.atan2(f.y - p.y, f.x - p.x) - p.ang)); if (d < 3 && a > 1.2) continue; const s = d + a * 5 + this.rnd() * 6; if (s < far) { far = s; best = f; } } p.goal = best; p.chase = 0; } p.chase = (p.chase || 0) + 1;
    const to = p.goal ? Math.atan2(p.goal.y - p.y, p.goal.x - p.x) : p.ang, look = 5 + p.bold * 4; let best = to, low = 1e9; for (const s of [0, .45, -.45, .95, -.95, 1.6, -1.6, 2.4, -2.4]) { const a = p.ang + clamp(wrap(to - p.ang), -.8, .8) + s; let bad = Math.abs(wrap(a - to)); for (const d of [2.6, look * .6, look]) { const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; if (this.around(q, 2.2).some(c => c.id !== p.id)) bad += 9 / d * 3; if (q.x < 2 || q.y < 2 || q.x > SIZE - 2 || q.y > SIZE - 2) bad += 2; if (SOLID.some(o => D(o, q) < o.r + 1)) bad += 1.5; } if (bad < low) { low = bad; best = a; } } p.aim = wrap(best);
  }
  // Sıra: konvoyu en uzun olan başta.
  order() { return this.players.sort((a, b) => b.n - a.n || a.id - b.id); }
}
