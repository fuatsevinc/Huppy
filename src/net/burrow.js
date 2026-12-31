// Aç delik'in çevrimiçi kasabası: 40 ve daha çok delik aynı büyük kasabada gezer. Eşyayı önce kapan yutar ve büyür, büyük delik küçüğünü de yutar, boyu yakın olanlar çarpışınca birbirini iter. Yalnızca kurallar ve iletiler vardır, çizim yoktur.
// Aynı dosya hem sunucudaki odada (cevrimici/oda.js) hem bağlantı yokken oyuncunun tarayıcısında çalışır; field.js ile aynı işlevleri verir, bu yüzden oda ve bağlantı ikisini ayırt etmez.
// Kasabanın ortası (0, 0), x sağa, y oyuncuya doğru, birim karış. Oyuncunun adı ya da başka bilgisi burada tutulmaz; oyuncu yalnızca bir sıra numarasıdır.
import { D, dice, FULL, SEATS, TICK, wrap } from './field.js';
import { Eye, Pen } from './wire.js';
// Tek kişilik oyunun ölçüleri (engine/hole.js) de buradan gelir. r: sığacağı delik, h: boyu, p: puanı.
export const LANE = .52, KINDS = {
  misket: { r: .16, h: .3, p: 1 }, kup: { r: .26, h: .4, p: 1 }, cicek: { r: .2, h: .5, p: 1 }, koni: { r: .32, h: .7, p: 2 }, ordek: { r: .42, h: .75, p: 2 }, top: { r: .5, h: .95, p: 2 },
  araba: { r: .72, h: .7, p: 3 }, agac: { r: .66, h: 2, p: 3 }, ev: { r: 1.15, h: 1.9, p: 5 }, otobus: { r: 1.2, h: 1.1, p: 5 }, kule: { r: 1.5, h: 4.2, p: 8 }, degirmen: { r: 1.5, h: 3.6, p: 8 }, kale: { r: 2.4, h: 3.8, p: 20 },
};
// Kasaba NI sütun, NJ sıra adadan oluşur; adaların arası yoldur.
export const NI = 14, NJ = 10, BX = 9, BY = 9.3, HX = NI * BX / 2, HY = NJ * BY / 2, VIEW = 36;
// Deliğin yarıçapı yediğiyle sürekli büyür. EDGE: başka deliği yutmak için gereken fark.
const STEPS = [[0, .5], [20, .74], [80, 1.04], [200, 1.45], [400, 1.95], [750, 2.6], [1500, 3.3]], TOP = 5;
export const EDGE = 1.14, DASH = .34, REST = 1.1, LEAST = 8, MOST = 1500;
export const size = n => { for (let i = 1; i < STEPS.length; i++) if (n < STEPS[i][0]) { const [a, u] = STEPS[i - 1], [b, v] = STEPS[i]; return u + (v - u) * (n - a) / (b - a); } return STEPS.at(-1)[1]; };
// Bir sonraki boya ne kadar kaldığı, 0 ile 1 arası.
export const part = n => { const i = STEPS.findIndex(s => n < s[0]); return i < 1 ? 1 : (n - STEPS[i - 1][0]) / (STEPS[i][0] - STEPS[i - 1][0]); };
export const speed = n => 4.7 + size(n) * .7, fits = (k, R) => KINDS[k].r <= R * .95;
const SAFE = 2.5, DOWN = 1.6, DOZE = 5, GONE = 45, BACK = 10, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const keep = p => { p.x = clamp(p.x, -HX + .3, HX - .3); p.y = clamp(p.y, -HY + .3, HY - .3); };

// Kasabanın eşyaları sıra numarasıyla: aynı tohum her cihazda aynı kasabayı kurar, bu yüzden iletide yalnızca numara gider. Yoldakiler (loop) en sondadır.
export function town(seed) {
  const L = [], blocks = [], big = ['kule', 'degirmen'];
  for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
    const r = dice(seed * 7919 + i * 131 + j * 1973 + 5), cx = (i + .5) * BX - HX, cy = (j + .5) * BY - HY, mine = [], put = (k, x, y, a = r() * TAU) => { const o = { no: L.length, k, x, y, a, tone: Math.floor(r() * 6) }; L.push(o); mine.push(o); };
    const some = (k, many) => { for (let n = 0; n < many; n++) for (let q = 0; q < 12; q++) { const x = cx + (r() - .5) * 6.6, y = cy + (r() - .5) * 6.6; if (!mine.every(o => Math.hypot(o.x - x, o.y - y) > KINDS[o.k].r + KINDS[k].r + .06)) continue; put(k, x, y); break; } };
    blocks.push(mine); if ((i * 5 + j * 3 + seed) % 13 === 4) { put('kale', cx, cy, 0); some('cicek', 6); some('koni', 3); some('kup', 2); continue; }
    const kind = (i + j * 2 + seed) % 4; if (kind === 0) { put(big[(i + j) % 2], cx, cy, 0); for (const [x, y] of [[-2.2, -2.2], [2.2, 2.2], [2.2, -2.2]]) put('agac', cx + x, cy + y); }
    else if (kind === 1) for (const x of [-1.8, 1.8]) put('ev', cx + x, cy - 1.6, 0); else if (kind === 2) { put('ev', cx + (r() < .5 ? -1.6 : 1.6), cy - 1.4, 0); some('agac', 3); some('top', 2); } else { some('agac', 3); some('ordek', 3); some('top', 2); }
    some('ordek', 1); some('koni', 2); some('cicek', 4); some('kup', 3); some('misket', 2);
  }
  // Her araba dört adanın çevresinde sağdan döner; komşu yollar aynı caddenin iki şerididir, bu yüzden arabalar çarpışmaz.
  const r = dice(seed + 77); for (let j = 1; j + 2 < NJ; j += 2) for (let i = 1; i + 2 < NI; i += 2) { const at = r(); for (const h of [0, .5]) L.push({ no: L.length, k: L.length % 5 === 4 ? 'otobus' : 'araba', x: 0, y: 0, a: 0, tone: Math.floor(r() * 6), loop: { x: i * BX - HX + LANE, y: j * BY - HY + LANE, at: at + h } }); }
  return { list: L, blocks, cars: L.filter(o => o.loop) };
}
// Arabanın yeri yalnızca saate bağlıdır (ms, 65536'da başa döner); sunucu arabaların yerini göndermez.
const LW = BX * 2 - LANE * 2, LH = BY * 2 - LANE * 2, ROUND = (LW + LH) * 2, corner = s => { s = (s % ROUND + ROUND) % ROUND; return s < LW ? [s, 0] : s < LW + LH ? [LW, s - LW] : s < LW * 2 + LH ? [LW * 2 + LH - s, LH] : [0, ROUND - s]; };
export function ride(o, ms) { const s = (ms / 65536 + o.loop.at) * ROUND, [a, b] = corner(s - .6), [c, d] = corner(s + .6); o.x = o.loop.x + (a + c) / 2; o.y = o.loop.y + (b + d) / 2; o.a = -Math.atan2(d - b, c - a); }
export const block = (x, y) => clamp(Math.floor((y + HY) / BY), 0, NJ - 1) * NI + clamp(Math.floor((x + HX) / BX), 0, NI - 1);
// Bir yerin çevresindeki adalar.
export function* around(x, y, rx, ry = rx) { for (let j = Math.max(0, Math.floor((y - ry + HY) / BY)); j <= Math.min(NJ - 1, Math.floor((y + ry + HY) / BY)); j++) for (let i = Math.max(0, Math.floor((x - rx + HX) / BX)); i <= Math.min(NI - 1, Math.floor((x + rx + HX) / BX)); i++) yield j * NI + i; }

// Bir adım kayma. Oyuncunun tarayıcısı kendi deliğini beklemeden yürütmek için aynı işlevi kullanır.
export function slide(p, dt) {
  p.rest = Math.max(0, (p.rest || 0) - dt); p.dash = Math.max(0, (p.dash || 0) - dt); if (p.turbo && p.aim != null && !p.rest) { p.rest = REST; p.dash = DASH; p.way = p.aim; p.leap = true; }
  const a = p.dash ? p.way : p.aim, v = a == null ? 0 : speed(p.food ?? p.n) * (p.dash ? 2.4 : 1) * (p.slow || 1), k = 1 - Math.exp(-dt * (p.dash ? 16 : 9)); p.vx += ((a == null ? 0 : Math.cos(a) * v) - p.vx) * k; p.vy += ((a == null ? 0 : Math.sin(a) * v) - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; if (a != null) p.ang = a; keep(p);
}

export class Burrow {
  constructor(seed = 1, bots = true) { this.rnd = dice(seed); this.seed = seed & 255; this.town = town(this.seed); this.list = this.town.list; this.away = new Map(); this.food = new Map(); this.seats = Array(SEATS).fill(null); this.time = 0; this.news = []; this.bots = bots; this.think = 0; this.drive(); this.fill(); }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }
  get ms() { return Math.round(this.time * 1000) & 65535; }

  // ---- giriş çıkış. by: yanına gelinecek tanıdığın numarası.
  join({ by, ...from } = {}) {
    let id = this.seats.indexOf(null); if (id < 0) { const b = this.weakest(); if (!b) return null; this.leave(b.id); id = b.id; }
    const p = this.seats[id] = { id, bot: false, n: 0, got: 0, falls: 0, ang: 0, ...from, aim: null, vx: 0, vy: 0, t: 0, quiet: 0, still: 0, state: 'yuru', turbo: false, rest: 0, dash: 0 }; this.place(p, from.x != null ? from : null, by); if (!p.bot) this.fill(); return p;
  }
  leave(id) { const p = this.seats[id]; if (!p) return; this.seats[id] = null; if (!p.bot) this.fill(); }
  weakest() { return this.seats.filter(p => p?.bot).sort((a, b) => a.n - b.n)[0]; }
  fill() { if (!this.bots) return; const n = this.players.length, want = Math.max(FULL, this.people); for (let i = n; i < want; i++) this.join({ bot: true, n: this.rnd() * this.rnd() * 160, slow: .7 + this.rnd() * .14 }); for (let i = n; i > want; i--) { const b = this.weakest(); if (!b) break; this.leave(b.id); } }
  // Büyüklerden uzak bir yol; alanda başka insan varsa onun yakını.
  spot() { const x = Math.floor(this.rnd() * (NI - 1) + 1) * BX - HX, y = Math.floor(this.rnd() * (NJ - 1) + 1) * BY - HY; return this.rnd() < .5 ? { x: x + (this.rnd() - .5) * BX, y } : { x, y: y + (this.rnd() - .5) * BY }; }
  place(p, at, by) {
    let best = null, top = -1e9; const all = this.players.filter(q => q !== p && q.state === 'yuru'), pal = this.seats[by], near = p.bot ? [] : pal && pal !== p && !pal.bot ? [pal] : all.filter(q => !q.bot);
    for (let i = 0; i < 40 && !at; i++) { let q = this.spot(); if (near[0] === pal && pal) { const a = this.rnd() * TAU, r = 6 + this.rnd() * 7; q = { x: pal.x + Math.cos(a) * r, y: pal.y + Math.sin(a) * r }; keep(q); } const room = Math.min(12, ...all.map(o => (D(o, q) - size(o.n)) * (o.n > p.n ? 1 : 2))), s = room * 6 - (near.length ? Math.abs(Math.min(...near.map(o => D(o, q))) - 12) : 0); if (s > top) { top = s; best = q; } }
    Object.assign(p, { x: (at || best).x, y: (at || best).y, vx: 0, vy: 0, safe: SAFE, state: 'yuru', t: 0, dash: 0, rest: 0 }); keep(p); if (!p.bot) p.aim = p.quiet < 3 ? p.want ?? null : null;
  }

  drive() { const ms = this.ms; for (const o of this.town.cars) ride(o, ms); }
  // Deliğin içine sığan ve henüz yutulmamış eşyalar; r: merkezden uzaklık.
  meals(p, r) { const R = size(p.n), out = [], see = o => { if (!this.away.has(o.no) && fits(o.k, R) && D(o, p) < (r ?? R - KINDS[o.k].r * .3)) out.push(o); }; for (const b of around(p.x, p.y, r ?? R)) this.town.blocks[b].forEach(see); this.town.cars.forEach(see); return out; }

  steer(id, a, turbo = false) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; p.turbo = turbo; p.want = a == null || !Number.isFinite(a) ? null : wrap(a); if (p.state === 'yuru') p.aim = p.want; }
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }

  step(dt) {
    this.time += dt; this.news = []; this.drive(); const live = [];
    for (const p of this.players) { p.t += dt; if (!p.bot) { p.quiet += dt; if (p.quiet > 3) { p.aim = null; p.turbo = false; } } if (p.state === 'yutuldu') { if (p.t > DOWN) this.place(p); continue; } if (p.bot || p.aim != null) p.safe = Math.max(0, p.safe - dt); p.still = Math.hypot(p.vx, p.vy) < .3 && !p.bot ? p.still + dt : 0; live.push(p); }
    this.think = (this.think + 1) % 3; for (const p of live) if (p.bot && p.id % 3 === this.think) this.mind(p, live);
    for (const p of live) { p.leap = false; slide(p, dt); if (p.leap && p.n > LEAST) p.n -= Math.max(1, p.n * .03); if (p.n > 600) p.n -= (p.n - 600) * .012 * dt; }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      let a = live[i], b = live[j]; if (a.state !== 'yuru' || b.state !== 'yuru') continue; if (a.n < b.n) [a, b] = [b, a]; const ra = size(a.n), rb = size(b.n), d = D(a, b); if (d > ra + rb || a.safe || b.safe || a.still > DOZE || b.still > DOZE) continue;
      if (ra > rb * EDGE) { if (d < ra * .8) { a.n = Math.min(MOST, a.n + 4 + b.n * .3); a.got += 5 + Math.min(15, Math.round(b.n / 20)); this.gulp(b); } continue; }
      // Boyları yakın iki delik yaylanıp ayrılır.
      const k = (ra + rb - d) / 2 + .05, ux = d > .01 ? (a.x - b.x) / d : 1, uy = d > .01 ? (a.y - b.y) / d : 0; for (const [p, s] of [[a, 1], [b, -1]]) { p.x += ux * k * s; p.y += uy * k * s; p.vx += ux * s * 5; p.vy += uy * s * 5; keep(p); }
    }
    // Aynı eşyaya iki delik yetişirse ortası yakın olan kapar.
    const prey = new Map(); for (const p of live) if (p.state === 'yuru' && p.still <= DOZE) for (const o of this.meals(p)) { const q = prey.get(o); if (!q || D(p, o) < D(q, o)) prey.set(o, p); }
    for (const [o, p] of prey) { const K = KINDS[o.k]; p.n = Math.min(MOST, p.n + K.p * (p.bot ? .6 : 1)); p.got += K.p; this.away.set(o.no, this.time + BACK * (o.k === 'kale' ? 2.5 : .7 + this.rnd() * .8)); this.news.push({ gone: o.no, by: p.id }); }
    // Yutulan eşya bir süre sonra, üstünde delik yokken yerine döner.
    for (const [no, t] of this.away) if (t < this.time) { const o = this.list[no]; if (live.some(p => D(p, o) < size(p.n) + KINDS[o.k].r + 1.5)) this.away.set(no, this.time + 2); else { this.away.delete(no); this.news.push({ back: no }); } }
  }
  // Yutulan delik biraz küçülmüş olarak başka yolda yeniden açılır.
  gulp(p) { p.state = 'yutuldu'; p.t = 0; p.vx = p.vy = 0; p.aim = null; p.turbo = false; p.falls++; p.n = p.bot ? this.rnd() * 20 : Math.min(90, p.n * .5); }
  // Robotların aklı: büyüğünden kaçar, yakındaki küçüğünü kovalar, yoksa en kârlı eşyaya gider.
  mind(p, live) {
    const r = size(p.n); let fx = 0, fy = 0, best = null, top = 0; for (const o of live) { if (o === p || o.state !== 'yuru') continue; const q = size(o.n), d = D(o, p), near = d - q - r; if (near > 4) continue; if (q > r * EDGE && !p.safe && near < 2.2) { const w = 1 / Math.max(.2, near) / (d || 1); fx += (p.x - o.x) * w; fy += (p.y - o.y) * w; } else if (r > q * EDGE && !o.safe && o.still <= DOZE && near < 3) { const v = 6 / (near + 1.5); if (v > top) { top = v; best = o; } } }
    if (fx || fy) { p.aim = Math.atan2(fy - p.y / HY * .4, fx - p.x / HX * .4); return; }
    for (let R = 6; !best && R < 50; R *= 2) for (const o of this.meals(p, R)) { const v = (KINDS[o.k].p + .6) / (D(o, p) + .8) * (o.no === p.goal ? 1.5 : 1); if (v > top) { top = v; best = o; } } p.goal = best?.no; if (best) p.aim = Math.atan2(best.y - p.y, best.x - p.x);
  }
  order() { return this.players.sort((a, b) => b.n - a.n || a.id - b.id); }
}

// ---- iletiler: field.js alanınınkiyle aynı sıra (wire.js), deliğin kendi bilgisiyle. Eşyalar yalnızca numarayla gider. Oyuncudan gelen iletiler aynıdır: yön, turbo, dur, izinli takma ad.
const KX = 65535 / (HX * 2), KY = 65535 / (HY * 2), KN = 40, A = 65535 / TAU, xy = (w, p) => w.u16(Math.round((clamp(p.x, -HX, HX) + HX) * KX)).u16(Math.round((clamp(p.y, -HY, HY) + HY) * KY));
const pit = (w, p) => xy(w.u8(p.id).u8((p.bot ? 1 : 0) | (p.state === 'yuru' ? 0 : 2) | (p.safe > 0 || p.still > DOZE ? 4 : 0) | (p.dash > 0 ? 8 : 0)).u16(Math.round(p.n * KN)).u16(Math.round((wrap(p.ang) + Math.PI) * A) & 65535), p);
export const KIND = 4, rules = (room = 0) => new Uint8Array([3, KIND, room]);
export const hello = (B, id) => { const w = new Pen(600).u8(1).u8(id).u8(B.seed).u16(B.away.size); for (const no of B.away.keys()) w.u16(no); return w.end(); };
export function pack(B) {
  const all = B.players, order = B.order(), rank = new Map(order.map((p, i) => [p.id, i + 1])), w = new Pen(1024), gone = B.news.filter(n => n.gone != null), back = B.news.filter(n => n.back != null); w.u16(gone.length); for (const n of gone) w.u16(n.gone).u8(n.by); w.u16(back.length); for (const n of back) w.u16(n.back);
  w.u8(B.people).u8(all.length); for (let i = 0; i < TOP; i++) { const p = order[i]; if (p) w.u8(p.id).u8(p.bot ? 1 : 0).u16(Math.round(p.n)); else w.u8(255).u8(0).u16(0); }
  w.u8(all.length); for (const p of all) w.u8(p.id).u8(p.bot ? 1 : 0).u8((p.x + HX) / HX * 127.5).u8((p.y + HY) / HY * 127.5); const shared = w.end(), ms = B.ms;
  return id => { const me = B.seats[id]; if (!me) return null; const near = all.filter(p => p === me || Math.abs(p.x - me.x) < VIEW + 4 && Math.abs(p.y - me.y) < VIEW), q = new Pen(1024).u8(2).u16(ms).u16(me.got).u8(me.falls & 255).u8(rank.get(id)).raw(shared).u8(near.length); for (const p of near) pit(q, p); return q.end(); };
}
export function unpack(b) {
  const r = new Eye(b), kind = r.u8(), many = f => Array.from({ length: r.u16() }, f); if (kind === 1) return { kind: 'hello', id: r.u8(), food: [], seed: r.u8(), away: many(() => r.u16()) }; if (kind === 3) { const v = r.u8(); return { kind: 'rules', v, turbo: v > 0, room: r.u8() }; } if (kind !== 2) return null;
  const o = { kind: 'step', ms: r.u16(), got: r.u16(), falls: r.u8(), rank: r.u8(), add: [], del: [], gone: many(() => ({ no: r.u16(), by: r.u8() })), back: many(() => r.u16()), people: r.u8(), total: r.u8(), top: [], map: [], near: [] };
  for (let i = 0; i < TOP; i++) { const t = { id: r.u8(), bot: r.u8() === 1, n: r.u16() }; if (t.id < SEATS) o.top.push(t); } for (let n = r.u8(); n--;) o.map.push({ id: r.u8(), bot: r.u8() === 1, x: r.u8() / 127.5 * HX - HX, y: r.u8() / 127.5 * HY - HY });
  for (let n = r.u8(); n--;) { const id = r.u8(), f = r.u8(), food = r.u16() / KN; o.near.push({ id, bot: !!(f & 1), down: !!(f & 2), soft: !!(f & 4), turbo: !!(f & 8), food, n: Math.round(food), ang: r.u16() / A - Math.PI, x: r.u16() / KX - HX, y: r.u16() / KY - HY, cars: [] }); } return o;
}
export { TICK };
