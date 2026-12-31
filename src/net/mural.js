// Boya bölgesi'nin çevrimiçi tuvali: 40 ve daha çok robot aynı dev tuvali boyar. Kendi renginden çıkan ıslak bir çizgi bırakır, dönünce içi boyanır; açık çizgisinin üstünden geçilen baştan başlar.
// Yalnızca kurallar ve iletiler vardır, çizim yoktur. Hem sunucudaki odada hem bağlantı yokken tarayıcıda çalışır; field.js ile aynı işlevleri verir.
// Tuvalin ortası (0, 0), x sağa, y oyuncuya doğru. own boyanın, line açık çizginin sahibi: oyuncunun numarasının bir fazlası, 0 boş.
import { D, dice, FULL, SEATS, TICK, wrap } from './field.js';
import { Eye, Pen } from './wire.js';
export const CELL = .4, NX = 240, NZ = 180, HX = NX * CELL / 2, HY = NZ * CELL / 2, N = NX * NZ, BRUSH = .8, HOME = 2.6, WORTH = 15, VIEW = 26, DASH = 1.1, REST = 4;   // WORTH: bir puan eden kare sayısı
const PACE = 5.2, CELLS = 60, SAFE = 2.5, DOWN = 1.6, GONE = 45, KEEP = 30, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));   // KEEP: düşünce bu kadar boyası kalan oyuncu boyasını korur
export const cellOf = (x, y) => clamp(Math.floor((y + HY) / CELL), 0, NZ - 1) * NX + clamp(Math.floor((x + HX) / CELL), 0, NX - 1), midOf = c => ({ x: (c % NX + .5) * CELL - HX, y: (Math.floor(c / NX) + .5) * CELL - HY });
const disc = (x, y, r, f) => { const a = Math.max(0, Math.floor((x - r + HX) / CELL)), b = Math.min(NX - 1, Math.floor((x + r + HX) / CELL)), c = Math.max(0, Math.floor((y - r + HY) / CELL)), d = Math.min(NZ - 1, Math.floor((y + r + HY) / CELL)); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const u = (i + .5) * CELL - HX - x, v = (j + .5) * CELL - HY - y; if (u * u + v * v <= r * r) f(j * NX + i); } };
// Bir adım koşu. Oyuncunun tarayıcısı kendi robotunu beklemeden yürütmek için aynı işlevi kullanır.
export function run(p, dt) {
  p.rest = Math.max(0, (p.rest || 0) - dt); p.dash = Math.max(0, (p.dash || 0) - dt); if (p.turbo && p.aim != null && !p.rest) { p.rest = REST; p.dash = DASH; p.leap = true; }
  const v = p.aim == null ? 0 : PACE * (p.dash ? 1.8 : p.fast > 0 ? 1.3 : 1) * (p.slow || 1), k = 1 - Math.exp(-dt * 10); p.fast = Math.max(0, (p.fast || 0) - dt); p.vx += ((p.aim == null ? 0 : Math.cos(p.aim) * v) - p.vx) * k; p.vy += ((p.aim == null ? 0 : Math.sin(p.aim) * v) - p.vy) * k; if (p.aim != null) p.ang = p.aim; p.x = clamp(p.x + p.vx * dt, .3 - HX, HX - .3); p.y = clamp(p.y + p.vy * dt, .3 - HY, HY - .3);
}

export class Mural {
  constructor(seed = 1, bots = true) { this.rnd = dice(seed); this.seats = Array(SEATS).fill(null); this.own = new Uint8Array(N); this.line = new Uint8Array(N); this.food = new Map(); this.nextFood = 1; this.time = 0; this.news = []; this.dirty = new Set(); this.later = new Set(); this.bots = bots; this.think = 0; for (let i = 0; i < CELLS; i++) this.drop(); this.fill(); this.news = []; }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }

  join({ by, ...from } = {}) {
    let id = this.seats.indexOf(null); if (id < 0) { const b = this.weakest(); if (!b) return null; this.leave(b.id, true); id = b.id; }
    const p = this.seats[id] = { id, bot: false, m: 0, got: 0, falls: 0, ang: 0, ...from, aim: null, vx: 0, vy: 0, t: 0, quiet: 0, trail: 0, state: 'yuru', turbo: false, rest: 0, dash: 0, fast: 0, size: 0 }; this.place(p, from.x != null ? from : null, by); if (!p.bot) this.fill(); return p;
  }
  leave(id, more) { const p = this.seats[id]; if (!p) return; this.wipe(p); this.seats[id] = null; if (!p.bot && !more) this.fill(); }
  weakest() { return this.seats.filter(p => p?.bot).sort((a, b) => a.size - b.size)[0]; }
  fill() { if (!this.bots) return; const n = this.players.length, want = Math.max(FULL, this.people); for (let i = n; i < want; i++) this.join({ bot: true, slow: .6 + this.rnd() * .14, bold: this.rnd() * .5 }); for (let i = n; i > want; i--) { const b = this.weakest(); if (!b) break; this.leave(b.id); } }
  // Boş ve öbür oyunculardan uzak bir yer; başka insan varsa onun yakını. Boyası duran oyuncu kendi renginde başlar.
  place(p, at, by) {
    let best = null, top = -1e9; const all = this.players.filter(q => q !== p && q.state === 'yuru'), pal = this.seats[by], near = p.bot ? [] : pal && pal !== p && !pal.bot ? [pal] : all.filter(q => !q.bot), mine = p.size >= KEEP;
    for (let i = 0; i < 70 && !at; i++) { let q = { x: (this.rnd() - .5) * 2 * (HX - 3), y: (this.rnd() - .5) * 2 * (HY - 3) }; if (mine) { const c = this.any(p); if (c != null) q = midOf(c); } else if (near[0] === pal && pal) { const a = this.rnd() * TAU, r = 7 + this.rnd() * 9; q = { x: clamp(pal.x + Math.cos(a) * r, 3 - HX, HX - 3), y: clamp(pal.y + Math.sin(a) * r, 3 - HY, HY - 3) }; } let used = 0; if (!mine) disc(q.x, q.y, HOME, c => { used += (this.own[c] ? 1 : 0) + (this.line[c] ? 3 : 0); }); const s = Math.min(9, ...all.map(o => D(o, q))) * 4 - used * .5 - (near.length && !mine ? Math.abs(Math.min(...near.map(o => D(o, q))) - 12) : 0); if (s > top) { top = s; best = q; } }
    Object.assign(p, { x: (at || best).x, y: (at || best).y, vx: 0, vy: 0, safe: SAFE, state: 'yuru', t: 0, dash: 0, rest: 0, fast: 0, path: null }); if (!p.bot) p.aim = p.quiet < 3 ? p.want ?? null : null; if (!mine) disc(p.x, p.y, HOME, c => this.paint(c, p.id + 1));
  }
  any(p) { let n = 0, out = null; for (let i = 0; i < 400; i++) { const c = Math.floor(this.rnd() * N); if (this.own[c] === p.id + 1) return c; } for (let c = 0; c < N; c++) if (this.own[c] === p.id + 1 && this.rnd() * ++n < 1) out = c; return out; }

  // ---- tuval: her değişen kare bir sonraki iletiyle gider
  mark(c) { (this.busy ? this.dirty : this.later).add(c); }
  paint(c, v) { const o = this.own[c]; if (o === v) return; if (o && this.seats[o - 1]) this.seats[o - 1].size--; if (v) this.seats[v - 1].size++; this.own[c] = v; this.mark(c); }
  wet(c, v) { if (this.line[c] === v) return; this.line[c] = v; this.mark(c); }
  dry(p) { if (p.trail) for (let c = 0; c < N; c++) if (this.line[c] === p.id + 1) this.wet(c, 0); p.trail = 0; }
  wipe(p) { this.dry(p); if (p.size) for (let c = 0; c < N; c++) if (this.own[c] === p.id + 1) this.paint(c, 0); }
  // Çizgi eve ulaştı: çizgi ve içinde kalan her yer boyanır; yeni gelenin ve korunanın boyası kapılmaz. Yalnızca oyuncunun boyasını ve çizgisini saran dikdörtgene bakılır.
  close(p) {
    const v = p.id + 1, { own, line } = this; let a = NX, b = -1, c = NZ, d = -1; for (let k = 0; k < N; k++) if (own[k] === v || line[k] === v) { const i = k % NX, j = (k - i) / NX; if (i < a) a = i; if (i > b) b = i; if (j < c) c = j; if (j > d) d = j; }
    const w = b - a + 3, h = d - c + 3, out = new Uint8Array(w * h), s = [0]; out[0] = 1; const free = (i, j) => { const x = i + a - 1, y = j + c - 1; if (x < 0 || y < 0 || x >= NX || y >= NZ) return true; const k = y * NX + x; return own[k] !== v && line[k] !== v; }; while (s.length) { const k = s.pop(), i = k % w, j = (k - i) / w; for (const [x, y] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (x >= 0 && y >= 0 && x < w && y < h && !out[y * w + x] && free(x, y)) { out[y * w + x] = 1; s.push(y * w + x); } }
    this.dry(p); let n = 0; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (!out[j * w + i]) { const k = (j + c - 1) * NX + i + a - 1; if (own[k] !== v && !this.seats[own[k] - 1]?.safe) { this.paint(k, v); n++; } } p.part = (p.part || 0) + n / WORTH; const g = Math.floor(p.part); p.part -= g; p.got += g;
    for (const o of this.players) if (o !== p && o.state === 'yuru' && o.size < 8) this.fall(o, p); return n;
  }

  drop(at) { while (this.food.has(this.nextFood)) this.nextFood = this.nextFood % 65000 + 1; const f = { id: this.nextFood, x: at?.x ?? (this.rnd() - .5) * 2 * (HX - 1.5), y: at?.y ?? (this.rnd() - .5) * 2 * (HY - 1.5) }; this.nextFood = this.nextFood % 65000 + 1; this.food.set(f.id, f); this.news.push({ add: f }); }
  steer(id, a, turbo = false) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; p.turbo = turbo; p.want = a == null || !Number.isFinite(a) ? null : wrap(a); if (p.state === 'yuru') p.aim = p.want; }
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }
  // Düşen: açık çizgisi silinir. Robotun ve boyası çok az kalanın boyası da silinir, başka yerde yeniden başlar. by keserse 10 puan alır.
  fall(p, by) { p.state = 'yutuldu'; p.t = 0; p.vx = p.vy = 0; p.aim = null; p.turbo = false; p.falls++; if (p.bot || p.size < KEEP) this.wipe(p); else this.dry(p); if (by) by.got += 10; }

  step(dt) {
    this.time += dt; this.news = []; this.dirty = this.later; this.later = new Set(); this.busy = true; const live = [];
    for (const p of this.players) { p.t += dt; if (!p.bot) { p.quiet += dt; if (p.quiet > 3) { p.aim = null; p.turbo = false; } } if (p.state === 'yutuldu') { if (p.t > DOWN) this.place(p); continue; } if (p.bot || p.aim != null) p.safe = Math.max(0, p.safe - dt); live.push(p); }
    this.think = (this.think + 1) % 3; for (const p of live) if (p.bot && p.id % 3 === this.think) this.mind(p, live);
    for (const p of live) { if (p.state !== 'yuru') continue; run(p, dt); const v = p.id + 1; if (this.own[cellOf(p.x, p.y)] === v) { if (p.trail) this.close(p); } else disc(p.x, p.y, BRUSH, c => { if (this.own[c] !== v && !this.line[c]) { this.wet(c, v); p.trail++; } }); }
    for (const p of live) { if (p.state !== 'yuru') continue; const b = this.line[cellOf(p.x, p.y)]; if (!b || b === p.id + 1) continue; const o = this.seats[b - 1]; if (o && o.state === 'yuru' && !o.safe) this.fall(o, p); }
    for (const p of live) if (p.state === 'yuru') for (const f of this.food.values()) if (Math.abs(f.x - p.x) < .95 && D(f, p) < .95) { this.food.delete(f.id); this.news.push({ del: f.id }); p.fast = 3; p.got += 3; } if (this.food.size < CELLS && this.rnd() < dt * 2) this.drop(); this.busy = false;
  }
  // Yakındaki en yakın uygun kare; halka halka bakılır.
  near(p, f, most) { const c = cellOf(p.x, p.y), i = c % NX, j = (c - i) / NX; for (let r = 0; r <= most; r++) { let best = null, d = 1e9; for (let y = Math.max(0, j - r); y <= Math.min(NZ - 1, j + r); y++) for (let x = i - r; x <= i + r; x += y === j - r || y === j + r ? 1 : 2 * r || 1) { if (x < 0 || x >= NX || !f(y * NX + x)) continue; const q = (x - i) ** 2 + (y - j) ** 2; if (q < d) { d = q; best = y * NX + x; } } if (best !== null) return { ...midOf(best), d: Math.sqrt(d) * CELL }; } return null; }
  // Robotların aklı: dikdörtgen bir tur atıp eve döner, çizgisine yaklaşan olursa hemen döner, ara sıra yakındaki açık çizgiyi keser.
  mind(p, live) {
    const v = p.id + 1, home = this.own[cellOf(p.x, p.y)] === v, go = q => { const d = D(q, p); p.aim = d > .1 ? Math.atan2(q.y - p.y, q.x - p.x) : p.aim ?? 0; }, back = () => { const h = this.near(p, c => this.own[c] === v, 40); if (h) { go(h); return true; } return false; };
    if (p.trail) { const risk = live.some(o => o !== p && D(o, p) < 3 && !(o.safe > 1)); if (risk || !p.path?.length) { p.path = null; if (back()) return; } }
    if (p.bold > .15 && p.dare < p.bold) { const h = this.near(p, c => this.line[c] && this.line[c] !== v && !this.seats[this.line[c] - 1]?.safe, 12); if (h) { go(h); return; } }
    if (p.path?.length) { if (D(p.path[0], p) < .7) p.path.shift(); if (p.path.length) { go(p.path[0]); return; } } if (!home && back()) return;
    p.dare = this.rnd(); let top = -1; for (let i = 0; i < 9; i++) { const a = this.rnd() * TAU, c = Math.cos(a), s = Math.sin(a), side = (this.rnd() < .5 ? -1 : 1) * (3.4 + 3 * this.rnd()); let d = 0; while (d < 40 && this.own[cellOf(p.x + c * d, p.y + s * d)] === v && Math.abs(p.x + c * d) < HX && Math.abs(p.y + s * d) < HY) d += .8; const far = d + 3 + 3 * this.rnd(), P = (u, w) => ({ x: clamp(p.x + c * u - s * w, .5 - HX, HX - .5), y: clamp(p.y + s * u + c * w, .5 - HY, HY - .5) }); let n = 0; for (let u = 0; u < 3; u++) for (let w = 0; w < 3; w++) { const q = P(d + (far - d) * (u + .5) / 3, side * (w + .5) / 3); if (this.own[cellOf(q.x, q.y)] !== v) n++; } const k = n / (d + 14) * (.8 + .4 * this.rnd()); if (k > top) { top = k; p.path = [P(far, 0), P(far, side), P(Math.max(0, d - 1.2), side)]; } } go(p.path[0]);
  }
  order() { return this.players.sort((a, b) => b.size - a.size || a.id - b.id); }
}

// ---- iletiler: field.js alanınınkiyle aynı sıra. Kareler ardışık parçalar olarak gider: ilk kare, uzunluk, boyanın ve çizginin sahibi.
const KX = 65535 / (HX * 2), KY = 65535 / (HY * 2), A = 65535 / TAU, TOP = 5, xy = (w, p) => w.u16(Math.round((clamp(p.x, -HX, HX) + HX) * KX)).u16(Math.round((clamp(p.y, -HY, HY) + HY) * KY));
const cells = (F, list) => { const runs = []; let r = null; for (const c of list) { const a = F.own[c], b = F.line[c]; if (r && r.c + r.n === c && r.n < 255 && r.a === a && r.b === b) r.n++; else runs.push(r = { c, n: 1, a, b }); } return runs; };
const put = (w, runs) => { w.u16(runs.length); for (const r of runs) w.u16(r.c).u8(r.n).u8(r.a).u8(r.b); return w; }, foods = (w, l) => { w.u16(l.length); for (const f of l) xy(w.u16(f.id), f); return w; };
export const KIND = 3, rules = (room = 0) => new Uint8Array([3, KIND, room]);
export function hello(F, id) { const used = []; for (let c = 0; c < N; c++) if (F.own[c] || F.line[c]) used.push(c); const runs = cells(F, used); return put(foods(new Pen(1000 + runs.length * 5 + F.food.size * 6).u8(1).u8(id), [...F.food.values()]), runs).end(); }
export function pack(F) {
  const all = F.players, order = F.order(), rank = new Map(order.map((p, i) => [p.id, i + 1])), runs = cells(F, [...new Set([...F.dirty, ...F.later])].sort((a, b) => a - b)), w = foods(new Pen(2048 + runs.length * 5), F.news.filter(n => n.add && F.food.has(n.add.id)).map(n => n.add)), del = F.news.filter(n => n.del); w.u16(del.length); for (const d of del) w.u16(d.del); put(w, runs);
  w.u8(F.people).u8(all.length); for (let i = 0; i < TOP; i++) { const p = order[i]; if (p) w.u8(p.id).u8(p.bot ? 1 : 0).u16(p.size); else w.u8(255).u8(0).u16(0); } w.u8(all.length); for (const p of all) w.u8(p.id).u8(p.bot ? 1 : 0).u8((p.x + HX) / HX * 127.5).u8((p.y + HY) / HY * 127.5); const shared = w.end(), ms = Math.round(F.time * 1000) & 65535;
  return id => { const me = F.seats[id]; if (!me) return null; const near = all.filter(p => p === me || Math.abs(p.x - me.x) < VIEW && Math.abs(p.y - me.y) < VIEW), q = new Pen(1024 + shared.length).u8(2).u16(ms).u16(me.got).u8(me.falls & 255).u8(rank.get(id)).raw(shared).u8(near.length); for (const p of near) xy(q.u8(p.id).u8((p.bot ? 1 : 0) | (p.state === 'yuru' ? 0 : 2) | (p.safe > 0 ? 4 : 0) | (p.dash > 0 || p.fast > 0 ? 8 : 0)).u16(p.size).u16(Math.round((wrap(p.ang) + Math.PI) * A) & 65535), p); return q.end(); };
}
export function unpack(b) {
  const r = new Eye(b), kind = r.u8(), at = () => ({ x: r.u16() / KX - HX, y: r.u16() / KY - HY }), list = () => Array.from({ length: r.u16() }, () => ({ id: r.u16(), ...at() })), grid = () => Array.from({ length: r.u16() }, () => ({ c: r.u16(), n: r.u8(), a: r.u8(), b: r.u8() }));
  if (kind === 1) return { kind: 'hello', id: r.u8(), food: list(), runs: grid() }; if (kind === 3) { const v = r.u8(); return { kind: 'rules', v, turbo: v > 0, room: r.u8() }; } if (kind !== 2) return null;
  const o = { kind: 'step', ms: r.u16(), got: r.u16(), falls: r.u8(), rank: r.u8(), add: list(), del: Array.from({ length: r.u16() }, () => r.u16()), runs: grid(), people: r.u8(), total: r.u8(), top: [], map: [], near: [] };
  for (let i = 0; i < TOP; i++) { const t = { id: r.u8(), bot: r.u8() === 1, n: Math.round(r.u16() / 10) }; if (t.id < SEATS) o.top.push(t); } for (let n = r.u8(); n--;) o.map.push({ id: r.u8(), bot: r.u8() === 1, x: r.u8() / 127.5 * HX - HX, y: r.u8() / 127.5 * HY - HY });
  for (let n = r.u8(); n--;) { const id = r.u8(), f = r.u8(), m = r.u16(); o.near.push({ id, bot: !!(f & 1), down: !!(f & 2), soft: !!(f & 4), turbo: !!(f & 8), m, n: Math.round(m / 10), ang: r.u16() / A - Math.PI, ...at(), cars: [] }); } return o;
}
export { TICK };
