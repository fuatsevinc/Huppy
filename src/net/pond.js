// Büyüyen damla'nın çevrimiçi yaprağı: 40 ve daha çok damla aynı büyük yaprakta kayar. Büyük damla küçüğünü yutar, boyu yakın olanlar çarpışınca birbirini iter. Yalnızca kurallar ve iletiler vardır, çizim yoktur.
// Aynı dosya hem sunucudaki odada (cevrimici/oda.js) hem bağlantı yokken oyuncunun tarayıcısında çalışır; field.js ile aynı işlevleri verir, bu yüzden oda ve bağlantı ikisini ayırt etmez.
// Yaprağın ortası (0, 0), x sağa, y oyuncuya doğru, birim santim. Oyuncunun adı ya da başka bilgisi burada tutulmaz; oyuncu yalnızca bir sıra numarasıdır.
import { D, dice, FULL, SEATS, TICK, wrap } from './field.js';
import { Eye, Pen } from './wire.js';
// Tek kişilik oyunun ölçüleri (engine/dew.js) de buradan gelir. EDGE: yutmak için gereken fark, BURR: dikenli kestanenin yarıçapı.
export const LX = 26, LZ = 18, FIRST = 4, BURR = 1.45, EDGE = 1.18, WIDE = 2.6, HX = LX * WIDE, HY = LZ * WIDE;
export const size = m => .42 * Math.sqrt(m), speed = m => 7.6 / Math.pow(m, .16), inside = (x, y) => Math.pow(Math.abs(x / HX), 2.6) + Math.pow(Math.abs(y / HY), 2.6);
export const VIEW = 36, DASH = .32, REST = .9;
const FOOD = 620, MOST = 1000, HUGE = 60, SAFE = 2.5, DOWN = 1.6, DOZE = 5, GONE = 45, CELL = 6, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Kestaneler herkeste aynı yerdedir. Büyük damlayı dağıtır, küçüğü altından geçer.
export const BURRS = (() => { const r = dice(23), out = []; for (let i = 0; i < 3000 && out.length < 22; i++) { const q = { x: (r() - .5) * 2 * HX, y: (r() - .5) * 2 * HY, a: r() * TAU }; if (inside(q.x, q.y) < .8 && out.every(o => D(o, q) > 15)) out.push(q); } return out; })();
const keep = (o, r) => { const k = inside(o.x, o.y), top = 1 - Math.min(.3, r * .035); if (k > top) { const s = Math.pow(top / k, 1 / 2.6); o.x *= s; o.y *= s; } };
// Bir adım kayma. Oyuncunun tarayıcısı kendi damlasını beklemeden yürütmek için aynı işlevi kullanır.
export function glide(p, dt) {
  p.rest = Math.max(0, (p.rest || 0) - dt); p.dash = Math.max(0, (p.dash || 0) - dt); if (p.turbo && p.aim != null && !p.rest) { p.rest = REST; p.dash = DASH; p.way = p.aim; p.leap = true; }
  const a = p.dash ? p.way : p.aim, v = a == null ? 0 : speed(p.m) * (p.dash ? 2.5 : 1) * (p.slow || 1), k = 1 - Math.exp(-dt * (p.dash ? 16 : 5.5)); p.vx += ((a == null ? 0 : Math.cos(a) * v) - p.vx) * k; p.vy += ((a == null ? 0 : Math.sin(a) * v) - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; if (a != null) p.ang = a; keep(p, size(p.m));
}

export class Pond {
  constructor(seed = 1, bots = true) { this.rnd = dice(seed); this.seats = Array(SEATS).fill(null); this.food = new Map(); this.nextFood = 1; this.time = 0; this.news = []; this.bots = bots; this.think = 0; for (let i = 0; i < FOOD; i++) this.drop(); this.fill(); this.news = []; }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }

  // ---- giriş çıkış. by: yanına gelinecek tanıdığın numarası.
  join({ by, ...from } = {}) {
    let id = this.seats.indexOf(null); if (id < 0) { const b = this.weakest(); if (!b) return null; this.leave(b.id); id = b.id; }
    const p = this.seats[id] = { id, bot: false, m: FIRST, got: 0, falls: 0, ang: 0, ...from, aim: null, vx: 0, vy: 0, t: 0, quiet: 0, still: 0, state: 'yuru', turbo: false, rest: 0, dash: 0 }; this.place(p, from.x != null ? from : null, by); if (!p.bot) this.fill(); return p;
  }
  leave(id) { const p = this.seats[id]; if (!p) return; this.seats[id] = null; if (!p.bot) this.fill(); }
  weakest() { return this.seats.filter(p => p?.bot).sort((a, b) => a.m - b.m)[0]; }
  fill() { if (!this.bots) return; const n = this.players.length, want = Math.max(FULL, this.people); for (let i = n; i < want; i++) this.join({ bot: true, m: FIRST + this.rnd() * this.rnd() * 16, slow: .72 + this.rnd() * .14 }); for (let i = n; i > want; i--) { const b = this.weakest(); if (!b) break; this.leave(b.id); } }
  spot(r = 0) { for (;;) { const q = { x: (this.rnd() - .5) * 2 * HX, y: (this.rnd() - .5) * 2 * HY }; if (inside(q.x, q.y) < .88 && (!r || BURRS.every(b => D(b, q) > BURR + r))) return q; } }
  // Büyüklerden uzak bir yer; alanda başka insan varsa onun yakını.
  place(p, at, by) {
    let best = null, top = -1e9; const all = this.players.filter(q => q !== p && q.state === 'yuru'), pal = this.seats[by], near = p.bot ? [] : pal && pal !== p && !pal.bot ? [pal] : all.filter(q => !q.bot);
    for (let i = 0; i < 40 && !at; i++) { let q = this.spot(1); if (near[0] === pal && pal) { const a = this.rnd() * TAU, r = 8 + this.rnd() * 10; q = { x: pal.x + Math.cos(a) * r, y: pal.y + Math.sin(a) * r }; keep(q, 1); } const room = Math.min(12, ...all.map(o => (D(o, q) - size(o.m)) * (o.m > p.m ? 1 : 2))), s = room * 6 - (near.length ? Math.abs(Math.min(...near.map(o => D(o, q))) - 16) : 0); if (s > top) { top = s; best = q; } }
    Object.assign(p, { x: (at || best).x, y: (at || best).y, vx: 0, vy: 0, safe: SAFE, state: 'yuru', t: 0, dash: 0, rest: 0 }); if (!p.bot) p.aim = p.quiet < 3 ? p.want ?? null : null;
  }

  // ---- çiy: küçük damla 1, pil 3 puan. m: suyu. worth 0: büyük damladan dökülen su, puan vermez.
  drop(at, m, worth = 1) { if (this.food.size >= MOST) return; const q = at || this.spot(); while (this.food.has(this.nextFood)) this.nextFood = this.nextFood % 65000 + 1; const f = { id: this.nextFood, x: q.x, y: q.y, m: m || .3 + .35 * this.rnd(), pil: !at && this.nextFood % 14 === 0, worth }; keep(f, .3); this.nextFood = this.nextFood % 65000 + 1; this.food.set(f.id, f); this.news.push({ add: f }); const k = key(f); let g = (this.cells ||= new Map()).get(k); if (!g) this.cells.set(k, g = new Set()); g.add(f); }
  take(f) { this.food.delete(f.id); this.cells.get(key(f))?.delete(f); this.news.push({ del: f.id }); }
  meals(p, r) { const out = []; for (let i = cell(p.x - r); i <= cell(p.x + r); i++) for (let j = cell(p.y - r); j <= cell(p.y + r); j++) for (const f of this.cells.get(i * 64 + j) || []) if (D(f, p) < r) out.push(f); return out; }

  steer(id, a, turbo = false) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; p.turbo = turbo; p.want = a == null || !Number.isFinite(a) ? null : wrap(a); if (p.state === 'yuru') p.aim = p.want; }
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }

  step(dt) {
    this.time += dt; this.news = []; const live = [];
    for (const p of this.players) { p.t += dt; if (!p.bot) { p.quiet += dt; if (p.quiet > 3) { p.aim = null; p.turbo = false; } } if (p.state === 'yutuldu') { if (p.t > DOWN) this.place(p); continue; } if (p.bot || p.aim != null) p.safe = Math.max(0, p.safe - dt); p.still = Math.hypot(p.vx, p.vy) < .3 && !p.bot ? p.still + dt : 0; live.push(p); }
    this.think = (this.think + 1) % 3; for (const p of live) if (p.bot && p.id % 3 === this.think) this.mind(p, live);
    for (const p of live) { p.leap = false; glide(p, dt); if (p.leap && p.m > 5) { const w = p.m * .05, r = size(p.m) * 1.6 + .5; p.m -= w; this.drop({ x: p.x - Math.cos(p.way) * r, y: p.y - Math.sin(p.way) * r }, w, 0); } if (p.m > HUGE * .5) p.m -= (p.m - HUGE * .5) * .02 * dt; }
    // Kestane büyük damlanın suyunu dağıtır; dökülen suyu herkes toplayabilir.
    for (const p of live) for (const b of BURRS) { const r = size(p.m); if (r < BURR || p.safe || p.sore > this.time || D(p, b) > r + BURR * .55) continue; const w = p.m * .4; p.m -= w; p.sore = this.time + 1.5; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + b.a; this.drop({ x: p.x + Math.cos(a) * (r + 1.6), y: p.y + Math.sin(a) * (r + 1.6) }, w / 9, 0); } }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      let a = live[i], b = live[j]; if (a.state !== 'yuru' || b.state !== 'yuru') continue; if (a.m < b.m) [a, b] = [b, a]; const ra = size(a.m), rb = size(b.m), d = D(a, b); if (d > ra + rb) continue; const calm = a.safe || b.safe || a.still > DOZE || b.still > DOZE;
      if (!calm && a.m > b.m * EDGE) { if (d < ra - rb * .25) { a.m = Math.min(HUGE * 1.4, a.m + b.m * .55); a.got += 5 + Math.min(10, Math.round(b.m / 4)); this.gulp(b); } continue; }
      // Boyları yakın iki damla yaylanıp ayrılır.
      if (!calm) { const k = (ra + rb - d) / 2 + .05, ux = d > .01 ? (a.x - b.x) / d : 1, uy = d > .01 ? (a.y - b.y) / d : 0; for (const [p, s] of [[a, 1], [b, -1]]) { p.x += ux * k * s; p.y += uy * k * s; p.vx += ux * s * 5; p.vy += uy * s * 5; keep(p, size(p.m)); } }
    }
    for (const p of live) if (p.state === 'yuru' && p.still <= DOZE) for (const f of this.meals(p, size(p.m) + .2)) { this.take(f); p.m = Math.min(HUGE * 1.4, p.m + f.m * (f.pil ? 2 : 1) * (p.bot ? .7 : 1)); p.got += f.pil ? 3 : f.worth; }
    for (let i = 0; i < 12 && this.food.size < FOOD; i++) this.drop();
  }
  // Yutulan damla suyunun bir kısmıyla başka yerde yeniden doğar.
  gulp(p) { p.state = 'yutuldu'; p.t = 0; p.vx = p.vy = 0; p.aim = null; p.turbo = false; p.falls++; p.m = p.bot ? FIRST + this.rnd() * 5 : clamp(p.m * .5, FIRST, 14); }
  // Robotların aklı: büyüğünden kaçar, yakındaki küçüğünü kovalar, yoksa bol çiye gider.
  mind(p, live) {
    const r = size(p.m); let fx = 0, fy = 0, best = null, top = 0; for (const o of live) { if (o === p || o.state !== 'yuru') continue; const d = D(o, p), near = d - size(o.m) - r; if (near > 6) continue; if (o.m > p.m * EDGE && !p.safe && near < 3) { const w = 1 / Math.max(.2, near) / (d || 1); fx += (p.x - o.x) * w; fy += (p.y - o.y) * w; } else if (p.m > o.m * EDGE && !o.safe && o.still <= DOZE && near < 4) { const v = 2.4 / (near + 1.2); if (v > top) { top = v; best = o; } } }
    if (fx || fy) { const k = inside(p.x, p.y); p.aim = Math.atan2(fy - p.y / HY * k, fx - p.x / HX * k); return; }
    if (r > BURR) for (const b of BURRS) if (D(b, p) < r + BURR + 1.2) { p.aim = Math.atan2(p.y - b.y, p.x - b.x) + .5; return; }
    if (!best) { if (p.goal && this.food.has(p.goal.id) && (p.chase = (p.chase || 0) + 1) < 25) best = p.goal; else { p.chase = 0; let R = 5; while (!best && R < 40) { for (const f of this.meals(p, R)) { const v = (f.pil ? 2 : .8) / (D(f, p) + .7) * (1 + this.rnd() * .3); if (v > top) { top = v; best = f; } } R *= 2; } p.goal = best; } } if (best) p.aim = Math.atan2(best.y - p.y, best.x - p.x);
  }
  order() { return this.players.sort((a, b) => b.m - a.m || a.id - b.id); }
}
const cell = v => (v + 90) / CELL | 0, key = f => cell(f.x) * 64 + cell(f.y);

// ---- iletiler: field.js alanınınkiyle aynı sıra (wire.js), damlanın kendi bilgisiyle. Oyuncudan gelen iletiler aynıdır: yön, turbo, dur, izinli takma ad.
const KX = 65535 / (HX * 2), KY = 65535 / (HY * 2), KM = 500, A = 65535 / TAU, TOP = 5, xy = (w, p) => w.u16(Math.round((clamp(p.x, -HX, HX) + HX) * KX)).u16(Math.round((clamp(p.y, -HY, HY) + HY) * KY));
const foods = (w, l) => { w.u16(l.length); for (const f of l) xy(w.u16(f.id), f).u8(Math.min(127, Math.round(f.m * 60)) | (f.pil ? 128 : 0)); return w; };
const bead = (w, p) => xy(w.u8(p.id).u8((p.bot ? 1 : 0) | (p.state === 'yuru' ? 0 : 2) | (p.safe > 0 || p.still > DOZE ? 4 : 0) | (p.dash > 0 ? 8 : 0)).u16(Math.round(p.m * KM)).u16(Math.round((wrap(p.ang) + Math.PI) * A) & 65535), p);
// KIND: konvoy sunucusu 1 der. Eski sunucu bu alanı bilmez, o zaman bağlantı kapanır ve yaprak cihazda kurulur.
export const KIND = 2, rules = (room = 0) => new Uint8Array([3, KIND, room]);
export const hello = (pond, id) => foods(new Pen(6000).u8(1).u8(id), [...pond.food.values()]).end();
export function pack(pond) {
  const all = pond.players, order = pond.order(), rank = new Map(order.map((p, i) => [p.id, i + 1])), w = foods(new Pen(2048), pond.news.filter(n => n.add && pond.food.has(n.add.id)).map(n => n.add)), del = pond.news.filter(n => n.del); w.u16(del.length); for (const d of del) w.u16(d.del);
  w.u8(pond.people).u8(all.length); for (let i = 0; i < TOP; i++) { const p = order[i]; if (p) w.u8(p.id).u8(p.bot ? 1 : 0).u16(Math.round(p.m)); else w.u8(255).u8(0).u16(0); }
  w.u8(all.length); for (const p of all) w.u8(p.id).u8(p.bot ? 1 : 0).u8((p.x + HX) / HX * 127.5).u8((p.y + HY) / HY * 127.5); const shared = w.end(), ms = Math.round(pond.time * 1000) & 65535;
  return id => { const me = pond.seats[id]; if (!me) return null; const near = all.filter(p => p === me || Math.abs(p.x - me.x) < VIEW + 4 && Math.abs(p.y - me.y) < VIEW), q = new Pen(2048).u8(2).u16(ms).u16(me.got).u8(me.falls & 255).u8(rank.get(id)).raw(shared).u8(near.length); for (const p of near) bead(q, p); return q.end(); };
}
export function unpack(b) {
  const r = new Eye(b), kind = r.u8(), at = () => ({ x: r.u16() / KX - HX, y: r.u16() / KY - HY }), list = () => Array.from({ length: r.u16() }, () => { const id = r.u16(), p = at(), v = r.u8(); return { id, no: id, ...p, z: p.y, m: Math.max(.12, (v & 127) / 60), pil: v > 127, vx: 0, vz: 0 }; });
  if (kind === 1) return { kind: 'hello', id: r.u8(), food: list() }; if (kind === 3) { const v = r.u8(); return { kind: 'rules', v, turbo: v > 0, room: r.u8() }; } if (kind !== 2) return null;
  const o = { kind: 'step', ms: r.u16(), got: r.u16(), falls: r.u8(), rank: r.u8(), add: list(), del: Array.from({ length: r.u16() }, () => r.u16()), people: r.u8(), total: r.u8(), top: [], map: [], near: [] };
  for (let i = 0; i < TOP; i++) { const t = { id: r.u8(), bot: r.u8() === 1, n: r.u16() }; if (t.id < SEATS) o.top.push(t); } for (let n = r.u8(); n--;) o.map.push({ id: r.u8(), bot: r.u8() === 1, x: r.u8() / 127.5 * HX - HX, y: r.u8() / 127.5 * HY - HY });
  for (let n = r.u8(); n--;) { const id = r.u8(), f = r.u8(), m = r.u16() / KM; o.near.push({ id, bot: !!(f & 1), down: !!(f & 2), soft: !!(f & 4), turbo: !!(f & 8), m, n: Math.round(m), ang: r.u16() / A - Math.PI, ...at(), cars: [] }); } return o;
}
export { TICK };
