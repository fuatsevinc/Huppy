// Robot Konvoyu'nun çevrimiçi alanı: 40 ve daha çok konvoyun birlikte gezdiği büyük kar ovası. Yalnızca kurallar vardır, çizim yoktur.
// Aynı dosya iki yerde çalışır: Cloudflare'deki odada (cevrimici/oda.js) ve bağlantı yokken oyuncunun tarayıcısında (link.js).
// Ölçü birimi bir robotun yarıçapıdır. Oyuncunun adı, adresi ya da başka bilgisi burada tutulmaz; oyuncu yalnızca bir sıra numarasıdır.
export const SIZE = 320, SEATS = 48, FULL = 40, TICK = 1 / 15, VIEW = 60;
export const GAP = 2.05, FIRST = 2.55, LONG = 120;          // robotlar arası, maskotla ilk robot arası, kuyrukta görünen en çok robot
export const V0 = 8.4, V1 = 10.6, TURN = 4.6;
export const TURBO = 2, BURN = 2, PRIZE = 2;               // turboda hız kaç katına çıkar, kaç saniyede bir robot eksilir, çarpandan düşen robot kaç sayılır
// Toplanan binekler. Kızak hızlandırır, kar motorunda turbo robot eksiltmez, uçan daire ağacın, kayanın ve konvoyların üstünden geçer. RIDE: kaç saniye sürer, SLED: kızağın hızı kaç katına çıkardığı.
export const RIDES = ['', 'kızak', 'motor', 'daire'], RIDE = 10, SLED = 1.35, WARN = 2;
// Oyuncu kendini biraz ileride, ötekileri biraz geride görür. Çarpışma bu kadar saniye önceki yerlere bakar ki ekranda değmeyen çarpmasın.
export const LAG = .3;
const FOOD = 300, MOST = 640, CARTS = 16, LIFT = 1.2, STEP = .5, SAFE = 2.6, DOWN = 1.7, DOZE = 5, GONE = 45, CELL = 8;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
export const speed = n => Math.min(V1, V0 + n * .05);
export const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Koruluklar, kayalar ve donmuş göletler. Herkeste aynı yerdedir. Koruluğa, kayaya ve kenardaki çite çarpan konvoyunun yarısını düşürür; göletin üstünden geçilir.
export const PLACES = (() => {
  const r = dice(41), out = []; for (let i = 0; i < 9000 && out.length < 58; i++) { const kind = out.length < 10 ? 'gölet' : out.length < 34 ? 'koru' : 'kaya', q = { x: 16 + r() * (SIZE - 32), y: 16 + r() * (SIZE - 32), r: kind === 'gölet' ? 9 + r() * 5 : kind === 'koru' ? 3.4 + r() * 2 : 2 + r() * 1.1, kind }; if (out.every(o => D(o, q) > o.r + q.r + 13)) out.push(q); }
  // Koruluğun ağaçları: ekranda da burada çizilirler (snake-arena3d.js). Çarpan şey koruluğun çevresi değil, görünen gövdelerdir.
  for (const o of out) o.stems = o.kind === 'koru' ? Array.from({ length: 7 }, (_, i) => { const a = i * 2.4 + o.r * 9, d = i ? o.r * .8 * Math.sqrt((i - .4) / 6) : 0; return { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d, r: .8 }; }) : o.kind === 'kaya' ? [o] : [];
  return out;
})();
const SOLID = PLACES.filter(p => p.kind !== 'gölet');
// Robotun değdiği gövde ya da kaya; değmiyorsa undefined.
export const touched = p => { for (const o of SOLID) if (D(o, p) < o.r + 1.5) { const s = o.stems.find(s => D(s, p) < s.r + .6); if (s) return s; } };

// Bir adım yol: yöne döner, ilerler, izini bırakır. Ağaca, kayaya ya da çite değdiyse true döner; içine giremez, korunurken kenarından kayar. Oyuncunun tarayıcısı kendi robotunu beklemeden yürütmek için aynı işlevi kullanır.
export function walk(p, dt, k = 1) {
  const want = p.aim == null ? 0 : speed(p.n) * k * (p.turbo && (p.n > 0 || p.ride === 2) ? TURBO : 1) * (p.ride === 1 ? SLED : 1); p.v += (want - p.v) * (1 - Math.exp(-dt * 7)); if (p.v < .2) { if (!want) p.v = 0; return false; }
  if (p.aim != null) p.ang = wrap(p.ang + clamp(wrap(p.aim - p.ang), -TURN * dt, TURN * dt)); const x = p.x + Math.cos(p.ang) * p.v * dt, y = p.y + Math.sin(p.ang) * p.v * dt; p.x = clamp(x, 1.2, SIZE - 1.2); p.y = clamp(y, 1.2, SIZE - 1.2); let hit = p.x !== x || p.y !== y;
  if (p.ride === 3) { mark(p); return false; }
  for (let i = 0; i < 4; i++) { const o = touched(p); if (!o) break; hit = true; const d = D(o, p), m = o.r + .61, a = d > .01 ? Math.atan2(p.y - o.y, p.x - o.x) : 0; p.x = o.x + Math.cos(a) * m; p.y = o.y + Math.sin(a) * m; }
  mark(p); return hit;
}
export function mark(p) { const t = p.trail; if (!t.length || D(t[0], p) > STEP) t.unshift({ x: p.x, y: p.y }); const most = Math.ceil((Math.min(p.n, LONG) * GAP + FIRST) / STEP) + 6; if (t.length > most) t.length = most; }
// Robotun izinde s kadar gerideki yer.
export function back(p, s) { let a = p; for (const b of p.trail) { const d = D(a, b); if (d >= s) return d ? { x: a.x + (b.x - a.x) * s / d, y: a.y + (b.y - a.y) * s / d } : b; s -= d; a = b; } return a; }
// Kuyruktaki robotların yerleri; iz henüz o kadar uzamadıysa kalanlar yoktur.
export function cars(p) {
  const out = [], n = Math.min(p.n, LONG); let a = p, need = FIRST; for (const b of p.trail) { let d = D(a, b); while (d >= need && out.length < n) { const f = need / d; a = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; out.push(a); d -= need; need = GAP; } if (out.length >= n) break; need -= d; a = b; } return out;
}

export class Field {
  constructor(seed = 1, bots = true) { this.rnd = dice(seed); this.seats = Array(SEATS).fill(null); this.food = new Map(); this.nextFood = 1; this.time = 0; this.news = []; this.bots = bots; this.think = 0; this.carts = 0; this.stock(); this.fill(); this.news = []; }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }

  // ---- giriş çıkış
  // from.by: yanına gelinecek tanıdığın numarası (paylaşılan bağlantıdan gelir).
  join({ by, ...from } = {}) {
    let id = this.seats.indexOf(null); if (id < 0) { const b = this.weakest(); if (!b) return null; this.leave(b.id); id = b.id; }
    const p = this.seats[id] = { id, bot: false, n: 0, got: 0, ...from, aim: null, v: 0, t: 0, quiet: 0, still: 0, state: 'yuru', trail: [], turbo: false, burn: 0, ride: 0, left: 0 }; this.place(p, from.x != null ? from : null, by); if (!p.bot) this.fill(); return p;
  }
  leave(id) { const p = this.seats[id]; if (!p) return; this.seats[id] = null; if (p.state === 'yuru') this.scatter(cars(p).filter((_, i) => i % 2), 1); if (!p.bot) this.fill(); }
  weakest() { return this.seats.filter(p => p?.bot).sort((a, b) => a.n - b.n)[0]; }
  // Boş yerleri robotlar doldurur: insan geldikçe robot azalır, toplam 40'ta kalır.
  fill() { if (!this.bots) return; const n = this.players.length, want = Math.max(FULL, this.people); for (let i = n; i < want; i++) this.join({ bot: true, n: this.rnd() * 9 | 0, bold: this.rnd() }); for (let i = n; i > want; i--) { const b = this.weakest(); if (!b) break; this.leave(b.id); } }
  // Boş ve güvenli bir yer. Alanda başka insan varsa onun yakını seçilir ki oyuncular birbirini bulsun.
  place(p, at, by) {
    let best = null, top = -1e9; const all = this.players.filter(q => q !== p && q.state === 'yuru').map(q => [q, ...cars(q)]), pal = this.seats[by], near = p.bot ? [] : pal && pal !== p && !pal.bot ? [pal] : this.players.filter(q => q !== p && !q.bot);
    for (let i = 0; i < 30 && !at; i++) { const a = this.rnd() * TAU, r = 16 + this.rnd() * 26, q = near[0] === pal && pal ? { x: clamp(pal.x + Math.cos(a) * r, 12, SIZE - 12), y: clamp(pal.y + Math.sin(a) * r, 12, SIZE - 12) } : { x: 12 + this.rnd() * (SIZE - 24), y: 12 + this.rnd() * (SIZE - 24) }, room = Math.min(20, ...all.flat().map(c => D(c, q)), ...SOLID.map(o => D(o, q) - o.r)), s = room * 6 - (near.length ? Math.abs(Math.min(...near.map(o => D(o, q))) - 34) : 0); if (s > top) { top = s; best = q; } }
    Object.assign(p, at ? { x: at.x, y: at.y } : best); p.ang = Math.atan2(SIZE / 2 - p.y, SIZE / 2 - p.x); p.trail = []; p.v = 0; p.burn = 0; p.ride = p.left = 0; p.safe = SAFE; p.state = 'yuru'; p.t = 0; if (!p.bot) p.aim = p.quiet < 3 ? p.want ?? null : null; mark(p);
  }

  // ---- toplanacak küçük robotlar
  // v: toplayana kaç sayılır. ride: binekse türü; binek konvoyu uzatmaz.
  drop(at, v = 1, ride = 0) { if (this.food.size >= MOST) return; let q = at; for (let i = 0; !q || i < 12 && !at && SOLID.some(o => D(o, q) < o.r + 1.6); i++) q = { x: 4 + this.rnd() * (SIZE - 8), y: 4 + this.rnd() * (SIZE - 8) }; while (this.food.has(this.nextFood)) this.nextFood = this.nextFood % 65000 + 1; const f = { id: this.nextFood, x: clamp(q.x, 3.5, SIZE - 3.5), y: clamp(q.y, 3.5, SIZE - 3.5), c: this.rnd() * 8 | 0, v, ride }; if (ride) this.carts++; for (const o of SOLID) { const d = D(o, f), m = o.r + 2.6; if (d < m) { const a = Math.atan2(f.y - o.y, f.x - o.x); f.x = o.x + Math.cos(a) * m; f.y = o.y + Math.sin(a) * m; } } this.nextFood = this.nextFood % 65000 + 1; this.food.set(f.id, f); this.news.push({ add: f }); }
  stock() { while (this.carts < CARTS) { const was = this.carts; this.drop(null, 1, 1 + (this.rnd() * 3 | 0)); if (was === this.carts) break; } while (this.food.size < FOOD) this.drop(); }
  scatter(list, v) { for (const c of list) this.drop({ x: c.x + (this.rnd() - .5) * 2, y: c.y + (this.rnd() - .5) * 2 }, v); }

  // ---- oyuncudan gelen
  // yön: açı (radyan) ya da null (dur); turbo: hızlanma düğmesi basılı mı. Her ileti oyuncunun hâlâ orada olduğunu da gösterir.
  steer(id, a, turbo = false) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; p.turbo = turbo; p.want = a == null || !Number.isFinite(a) ? null : wrap(a); if (p.state === 'yuru') p.aim = p.want; }
  // Uzun süre ses vermeyenler (oda onların bağlantısını kapatır).
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }

  // ---- adım
  step(dt) {
    this.time += dt; this.news = []; const all = this.players, live = [];
    for (const p of all) { p.t += dt; if (!p.bot) { p.quiet += dt; if (p.quiet > 3) { p.aim = null; p.turbo = false; } } if (p.state === 'carpti') { if (p.t > DOWN) { this.place(p); } continue; } if (p.bot || p.aim != null) p.safe = Math.max(0, p.safe - dt); p.still = p.v < .3 && !p.bot ? p.still + dt : 0; live.push(p); }
    // Hücreler: her çarpışma ve bakış yalnızca yakındaki robotlara sorulur.
    const grid = this.grid = new Map(); for (const p of live) { p.cars = cars(p); if (p.safe || p.still > DOZE) continue; p.cars.forEach((c, i) => { const k = (c.x / CELL | 0) * 64 + (c.y / CELL | 0), g = grid.get(k); const e = { x: c.x, y: c.y, id: p.id, late: p.v * LAG > FIRST + i * GAP }; if (g) g.push(e); else grid.set(k, [e]); }); }
    this.think = (this.think + 1) % 3; for (const p of live) if (p.bot && p.id % 3 === this.think) this.mind(p); const out = new Set(); for (const p of live) { if (p.ride && (p.left -= dt) <= 0) { if (p.ride === 3) p.safe = Math.max(p.safe, LIFT); p.ride = p.left = 0; } this.burn(p, dt); if (walk(p, dt) && !p.safe) out.add(p); }
    for (const p of live) { p.past = back(p, p.v * LAG); if (p.safe || p.still > DOZE || p.ride === 3) continue; if (this.around(p, 1.5).some(c => c.id !== p.id && !(c.late && !p.bot))) out.add(p); }
    // İki maskot burun buruna gelirse konvoyu kısa olan durur; eşitse ikisi de. Her biri ötekini ekranda gördüğü yerde, biraz geride sayar.
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j]; if (a.safe || b.safe || a.still > DOZE || b.still > DOZE || a.ride === 3 || b.ride === 3 || Math.abs(a.x - b.x) > 9 ) continue; if (a.n <= b.n && D(a, b.past) < 1.7) out.add(a); if (b.n <= a.n && D(b, a.past) < 1.7) out.add(b); }
    for (const p of out) this.crash(p);
    for (const p of live) if (p.state === 'yuru' && p.still <= DOZE) for (const f of this.meals(p, 2.5)) { this.food.delete(f.id); this.news.push({ del: f.id }); if (f.ride) { this.carts--; p.ride = f.ride; p.left = RIDE; } else { p.n += f.v; p.got += f.v; } }
    this.stock();
  }
  // Turbo: basar basmaz bir robot, sonra her iki saniyede bir robot arkada kalır. Bırakıp yeniden basmak süreyi baştan başlatmaz.
  burn(p, dt) { if (!p.turbo || p.aim == null || !p.n || p.ride === 2) return; p.burn -= dt; if (p.burn > 0) return; p.burn += BURN; const c = cars(p).at(-1) || p; p.n--; this.drop(c); }
  // Çarpanın kaybettiği robotların her ikisinden biri yere düşer ve toplayana iki sayılır: alandaki toplam artmaz, konvoylar sonsuza uzamaz. Oyuncunun konvoyunun yarısı kalır, robotlar kısa konvoyla yeniden başlar.
  crash(p) { p.state = 'carpti'; p.t = 0; p.v = 0; p.aim = null; p.ride = p.left = 0; const c = p.cars || cars(p), keep = p.bot ? Math.min(p.n, 8) : p.n + 1 >> 1; this.scatter(c.slice(-(p.n - keep) || c.length).filter((_, i) => i % 2 === 0), PRIZE); p.n = keep; p.falls = (p.falls || 0) + 1; p.trail = [{ x: p.x, y: p.y }]; }
  around(p, r) { const out = [], g = this.grid; for (let i = (p.x - r) / CELL | 0; i <= ((p.x + r) / CELL | 0); i++) for (let j = (p.y - r) / CELL | 0; j <= ((p.y + r) / CELL | 0); j++) for (const c of g.get(i * 64 + j) || []) if (D(c, p) < r) out.push(c); return out; }
  meals(p, r) { const out = []; for (const f of this.food.values()) if (Math.abs(f.x - p.x) < r && D(f, p) < r) out.push(f); return out; }
  // Robotların aklı: yakındaki küçük robota gider, önüne konvoy çıkarsa döner. Bilerek kimsenin önünü kesmez.
  mind(p) {
    if (!p.goal || !this.food.has(p.goal.id) || p.chase > 60) { let best = null, far = 1e9; for (const f of this.food.values()) { const d = D(f, p), a = Math.abs(wrap(Math.atan2(f.y - p.y, f.x - p.x) - p.ang)); if (d < 3 && a > 1.2) continue; const s = d + a * 5 + this.rnd() * 6; if (s < far) { far = s; best = f; } } p.goal = best; p.chase = 0; } p.chase = (p.chase || 0) + 1;
    const to = p.goal ? Math.atan2(p.goal.y - p.y, p.goal.x - p.x) : p.ang, look = 5 + p.bold * 4; let best = to, low = 1e9; for (const s of [0, .45, -.45, .95, -.95, 1.6, -1.6, 2.4, -2.4]) { const a = p.ang + clamp(wrap(to - p.ang), -.8, .8) + s; let bad = Math.abs(wrap(a - to)); for (const d of [2.6, look * .6, look]) { const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; if (this.around(q, 2.2).some(c => c.id !== p.id)) bad += 9 / d * 3; if (q.x < 3 || q.y < 3 || q.x > SIZE - 3 || q.y > SIZE - 3 || SOLID.some(o => D(o, q) < o.r + 2)) bad += 9 / d * 3; } if (bad < low) { low = bad; best = a; } } p.aim = wrap(best);
  }
  // Sıra: konvoyu en uzun olan başta.
  order() { return this.players.sort((a, b) => b.n - a.n || a.id - b.id); }
}
