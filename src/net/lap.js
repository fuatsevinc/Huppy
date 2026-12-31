// Şişme parkur'un çevrimiçi halkası: 40 ve daha çok robot, denizin üstünde sonu başına bağlanan aynı parkurda koşar. Üç kulvar yan yanadır, iki engel arasında birleşir. Robotlar birbirini iter, turboyla koşan çarptığını devirir. Yalnızca kurallar ve iletiler vardır, çizim yoktur.
// Aynı dosya hem sunucudaki odada (cevrimici/oda.js) hem bağlantı yokken oyuncunun tarayıcısında çalışır; field.js ile aynı işlevleri verir, bu yüzden oda ve bağlantı ikisini ayırt etmez.
// x sağa, y geriye (ileri koşan küçülür, LOOP'ta başa döner), h yukarı, birim metre. Oyuncunun adı ya da başka bilgisi burada tutulmaz; oyuncu yalnızca bir sıra numarasıdır.
import { D, dice, FULL, SEATS, TICK, wrap } from './field.js';
import { floorOf, HALF, hitOf, KINDS, PULL, solidOf, STEP, STILL } from './hurdles.js';
import { Eye, Pen } from './wire.js';
// SLOT: bir engel ve önündeki boş yer. OPEN: boş yerin uzunluğu, orada üç kulvar birleşir. PITCH: iki kulvarın ortası arası. EDGE: parkurun yarı eni.
export const SLOTS = 16, SLOT = 15, OPEN = 5, LOOP = SLOTS * SLOT, PITCH = 12, LANES = [-1, 0, 1], EDGE = PITCH + HALF, VIEW = 62;
export const RUN = 6.2, DASH = .55, REST = 1.6, HEAT = 120, PRIZE = [20, 15, 12, 10, 8, 7, 6, 5, 4, 3];
const DEEP = -.7, DOWN = 1.3, SAFE = 2, DOZE = 5, GONE = 45, BACK = 9, TOP = 5, NEAR = .8, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mod = v => (v % LOOP + LOOP) % LOOP;
// Halkada iki yer arasındaki en kısa fark, -LOOP/2 ile LOOP/2 arası.
export const apart = (a, b) => { const d = mod(a - b); return d > LOOP / 2 ? d - LOOP : d; };

// Parkur ve piller tohumdan kurulur: her sırada üç kulvarda başka engel vardır.
export function lay(seed) {
  const r = dice(seed * 7919 + 13), names = Object.keys(KINDS), slots = [], cells = []; let last = []; for (let s = 0; s < SLOTS; s++) { let row; do { const bag = [...names]; row = LANES.map(() => bag.splice(Math.floor(r() * bag.length), 1)[0]); } while (row.some((k, i) => k === last[i]) || row.filter(k => KINDS[k].sea).length > 1); last = row; slots.push(row.map(kind => ({ kind, L: KINDS[kind].L, n: OPEN + (SLOT - OPEN - KINDS[kind].L) / 2, w: (kind === 'cark' ? 1.25 : kind === 'disk' ? 1.1 : 1.7) * (.85 + r() * .3) * (r() < .5 && kind !== 'yumruk' ? -1 : 1), at: r() * TAU })));
    for (const i of LANES) { const x = i * PITCH + (r() - .5) * 5; for (let q = 0; q < 3; q++) cells.push({ no: cells.length, x: x + (q - 1) * .1, y: -(s * SLOT + 1.2 + q * 1.1) }); } }
  return { slots, cells };
}
export const slotOf = y => Math.floor(mod(-y) / SLOT) % SLOTS;
// Bulunulan kulvarın engeli. o yoksa kulvarın düz yeridir, open: üç kulvarın birleştiği yer.
const spot = (T, x, y) => { const n = mod(-y), s = Math.min(SLOTS - 1, Math.floor(n / SLOT)), u = n - s * SLOT; if (u < OPEN) return { open: true, x, o: null, u: 0 }; const i = clamp(Math.round(x / PITCH), -1, 1), o = T.slots[s][i + 1], inside = u >= o.n && u < o.n + o.L; return { x: x - i * PITCH, o: inside ? o : null, u: inside ? u - o.n : 0 }; };
export const ground = (T, x, y, t) => { const s = spot(T, x, y); return s.open ? Math.abs(x) < EDGE + .15 ? STILL : null : floorOf(s.o, s.x, s.u, t); };
const solid = (T, x, y, t) => { const s = spot(T, x, y); return !!s.o && solidOf(s.o, s.x, s.u, t); };
// Bir robotun küçük bir adımı. Oyuncunun tarayıcısı kendi robotunu beklemeden yürütmek için, robotların aklı ileriyi denemek için aynı işlevi kullanır.
export function stride(T, p, t, dt) {
  p.inv = Math.max(0, (p.inv || 0) - dt); p.down = Math.max(0, (p.down || 0) - dt); p.rest = Math.max(0, (p.rest || 0) - dt); p.dash = Math.max(0, (p.dash || 0) - dt); if (p.turbo && p.aim != null && !p.rest && !p.down && p.h > -.01) { p.rest = REST; p.dash = DASH; p.leap = true; }
  const g = p.h > -.01 && p.h < .05 ? ground(T, p.x, p.y, t) : null, up = p.h >= .05; if (g || up) { const f = p.down ? 2.2 : 14, v = p.down || p.aim == null ? 0 : RUN * (p.slow || 1) * (p.dash ? 2 : 1), c = p.aim == null ? 0 : Math.cos(p.aim) * v, s = p.aim == null ? 0 : Math.sin(p.aim) * v; p.vx += (c - p.vx) * Math.min(1, dt * f); p.vy += (s * (s > 0 ? .75 : 1) - p.vy) * Math.min(1, dt * f); if (p.aim != null && !p.down) p.ang = p.aim; }
  let x = p.x + (p.vx + (g ? g.vx : 0)) * dt, y = p.y + (p.vy - (g ? g.vn : 0)) * dt; if (p.h < 1.9 && solid(T, x, y, t)) { if (!solid(T, x, p.y, t)) { y = p.y; p.vy = 0; } else if (!solid(T, p.x, y, t)) { x = p.x; p.vx = 0; } else { const s = spot(T, p.x, p.y), back = s.o && s.u > s.o.L / 2 ? -1 : 1; x = p.x; y = p.y + back * Math.min(.12, dt * 7); p.vy = 0; } } p.x = x; p.y = y;
  if (up || !g || p.hv > 0) { p.hv -= PULL * dt; p.h += p.hv * dt; if (p.h <= 0 && p.h > DEEP && p.hv < 0 && ground(T, p.x, p.y, t)) { p.h = 0; p.hv = 0; } p.h = Math.max(-9, p.h); } else { p.h = 0; p.hv = 0; }
  if (p.h < DEEP || p.inv || p.h > 1.2) return; const s = spot(T, p.x, p.y), k = s.o && hitOf(s.o, s.x, s.u, t); if (k) { p.vx = k.vx; p.vy = -k.vn; p.hv = 4.2; p.h = Math.max(p.h, .06); p.down = .85; p.inv = 1.3; p.dash = 0; p.bang = true; }
}
export const run = (T, p, t, dt) => { for (let left = dt, at = t - dt; left > 1e-6; left -= STEP) { const h = Math.min(STEP, left); at += h; stride(T, p, at, h); } };

export class Lap {
  constructor(seed = 1, bots = true) { this.rnd = dice(seed); this.seed = seed & 255; this.track = lay(this.seed); this.away = new Map(); this.food = new Map(); this.seats = Array(SEATS).fill(null); this.time = 0; this.heat = HEAT; this.round = 0; this.podium = []; this.news = []; this.bots = bots; this.fill(); }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }

  // ---- giriş çıkış. by: yanına gelinecek tanıdığın numarası. m: bu yarışta koşulan metre.
  join({ by, ...from } = {}) {
    let id = this.seats.indexOf(null); if (id < 0) { const b = this.weakest(); if (!b) return null; this.leave(b.id); id = b.id; }
    const p = this.seats[id] = { id, bot: false, m: 0, got: 0, falls: 0, ang: -Math.PI / 2, ...from, aim: null, h: 0, vx: 0, vy: 0, hv: 0, t: 0, quiet: 0, still: 0, state: 'yuru', turbo: false, rest: 0, dash: 0, down: 0, inv: SAFE, think: 0 }; if (from.x != null) Object.assign(p, { x: clamp(from.x, -EDGE, EDGE), y: -mod(-from.y) }); else this.place(p, by); p.slot = slotOf(p.y); p.gate = 0; if (!ground(this.track, p.x, p.y, this.time)) this.stand(p); if (!p.bot) this.fill(); return p;
  }
  leave(id) { const p = this.seats[id]; if (!p) return; this.seats[id] = null; if (!p.bot) this.fill(); }
  weakest() { return this.seats.filter(p => p?.bot).sort((a, b) => a.m - b.m)[0]; }
  fill() { if (!this.bots) return; const n = this.players.length, want = Math.max(FULL, this.people); for (let i = n; i < want; i++) this.join({ bot: true, slow: .74 + this.rnd() * .2, wit: .4 + this.rnd() * .5 }); for (let i = n; i > want; i--) { const b = this.weakest(); if (!b) break; this.leave(b.id); } }
  // Yeni gelen, tanıdığının ya da öbür insanların yanındaki boş yere konur; yalnızsa kalabalığın yanına. Robotlar halkaya yayılır.
  place(p, by) {
    const all = this.players.filter(q => q !== p && q.state === 'yuru'), pal = this.seats[by], near = pal && pal !== p && !pal.bot ? [pal] : all.filter(q => !q.bot); let s = Math.floor(this.rnd() * SLOTS); if (!p.bot) s = near.length ? slotOf(near[Math.floor(this.rnd() * near.length)].y) : [...Array(SLOTS).keys()].map(k => [k, all.filter(q => Math.abs(apart(-q.y, k * SLOT)) < 22).length]).sort((a, b) => b[1] - a[1])[0][0];
    let best = null, top = -1; for (let i = 0; i < 14; i++) { const q = { x: (this.rnd() - .5) * 2 * (EDGE - 1), y: -(s * SLOT + .6 + this.rnd() * (OPEN - 1.2)) }, d = Math.min(9, ...all.map(o => Math.hypot(o.x - q.x, apart(o.y, q.y)))); if (d > top) { top = d; best = q; } } Object.assign(p, best);
  }
  // Denize düşen, engelin önündeki boş yere döner.
  stand(p) { Object.assign(p, { x: clamp(p.x, -EDGE + 3, EDGE - 3), y: -(slotOf(p.y) * SLOT + 2.2 + this.rnd() * 1.6), h: 1.6, vx: 0, vy: 0, hv: 0, down: 0, dash: 0, rest: 0, inv: 1.6, state: 'yuru', t: 0 }); p.aim = p.bot || p.quiet > 3 ? null : p.want ?? null; p.think = 0; }

  steer(id, a, turbo = false) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; p.turbo = turbo; p.want = a == null || !Number.isFinite(a) ? null : wrap(a); if (p.state === 'yuru') p.aim = p.want; }
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }

  step(dt) {
    const T = this.track; this.time += dt; this.news = []; const live = [];
    for (const p of this.players) { p.t += dt; if (!p.bot) { p.quiet += dt; if (p.quiet > 3) { p.aim = null; p.turbo = false; } } if (p.state === 'dustu') { p.hv -= PULL * dt; p.h = Math.max(-9, p.h + p.hv * dt); if (p.t > DOWN) this.stand(p); continue; } if (p.bot && (p.think -= dt) <= 0) { p.think = .28 + this.rnd() * .2; this.mind(p); } p.still = !p.bot && p.aim == null ? p.still + dt : 0; live.push(p); }
    for (const p of live) { const y = p.y; run(T, p, this.time, dt); if (p.bot) p.turbo = false; p.m = Math.max(0, p.m + y - p.y); p.y = -mod(-p.y); if (p.h < DEEP) { p.state = 'dustu'; p.t = 0; p.falls++; p.aim = null; p.turbo = false; p.dash = 0; const q = this.seats[p.by]; if (q && q !== p && this.time - p.hit < 2.5) q.got += 4; p.by = null; } }
    this.crowd(live); for (const p of live) {
      if (p.state !== 'yuru' || p.h < -.01) continue; const s = slotOf(p.y); if (s !== p.slot) { const d = (s - p.slot + SLOTS) % SLOTS; p.gate += d < SLOTS / 2 ? d : d - SLOTS; p.slot = s; if (p.gate > 0) { p.got += 3 * p.gate; p.gate = 0; } }
      for (let i = s * 9; i < s * 9 + 9; i++) { const c = T.cells[i]; if (!this.away.has(i) && Math.hypot(c.x - p.x, apart(c.y, p.y)) < .85 && p.h < 1.2) { this.away.set(i, this.time + BACK); p.got++; this.news.push({ gone: i, by: p.id }); } }
    }
    for (const [i, t] of this.away) if (t < this.time) { this.away.delete(i); this.news.push({ back: i }); }
    // Yarış iki dakika sürer: en çok koşan on robot ödül alır, metreler sıfırlanır, herkes olduğu yerden sürer.
    if ((this.heat -= dt) <= 0) { const o = this.order(); this.podium = o.slice(0, 3).map(p => p.id); o.slice(0, 10).forEach((p, i) => { if (p.m > 30) p.got += PRIZE[i]; }); for (const p of this.players) p.m = 0; this.heat = HEAT; this.round = this.round + 1 & 255; }
  }
  // Robotlar birbirinin içine girmez. Turboyla koşan, çarptığını devirir; devrilen denize düşerse deviren puan alır.
  crowd(live) {
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j], dx = b.x - a.x; if (Math.abs(dx) > 1.1) continue; const dy = apart(b.y, a.y), d = Math.hypot(dx, dy); if (d > (a.dash || b.dash ? 1.05 : NEAR) || d < 1e-4 || a.state !== 'yuru' || b.state !== 'yuru' || Math.abs(a.h - b.h) > 1 || a.still > DOZE || b.still > DOZE) continue; const ux = dx / d, uy = dy / d;
      for (const [p, q, s] of [[a, b, 1], [b, a, -1]]) if (p.dash && !q.dash && !q.inv && !p.down && (p.vx * ux + p.vy * uy) * s > 3) { q.vx = ux * s * 7.5; q.vy = uy * s * 7.5; q.hv = 3; q.h = Math.max(q.h, .06); q.down = .6; q.inv = 1.4; q.by = p.id; q.hit = this.time; p.dash = 0; p.got += 2; }
      if (d < NEAR) { const k = (NEAR - d) / 2 / d; for (const [p, s] of [[a, -1], [b, 1]]) { const x = p.x + dx * k * s, y = p.y + dy * k * s; if (!solid(this.track, x, y, this.time) && ground(this.track, x, y, this.time)) { p.x = x; p.y = -mod(-y); } } }
    }
  }
  // Robotların aklı: birkaç yönü ilerideki bir buçuk saniye için dener, düşmeden en ileri gideni seçer. Arada bir şansına güvenir, önündekini de iter.
  mind(p) {
    if (p.dare > this.time) return; if (this.rnd() > p.wit + .4) { p.dare = this.time + .9; p.aim = -Math.PI / 2 + (this.rnd() - .5) * .6; return; } const s = spot(this.track, p.x, p.y); let best = null; for (const a of [p.aim ?? -Math.PI / 2, -Math.PI / 2, -Math.PI / 2 - .5, -Math.PI / 2 + .5, -Math.PI / 2 - 1.1, -Math.PI / 2 + 1.1, null]) {
      const c = { ...p, aim: a, bang: false, turbo: false }; let t = 0; while (t < 1.5 && c.h > DEEP && !c.bang) { t += .07; stride(this.track, c, this.time + t, .07); } const v = (c.h <= DEEP || c.bang ? -30 + t * 10 : 0) + p.y - c.y - Math.abs(s.open ? 0 : c.x - Math.round(c.x / PITCH) * PITCH) * .05; if (!best || v > best.v + .05) best = { v, a }; }
    p.aim = best.a; if (p.aim != null && this.rnd() < .12 && best.v > 5) p.turbo = this.players.some(q => q !== p && q.state === 'yuru' && Math.hypot(q.x - p.x, apart(q.y, p.y)) < 3 && apart(p.y, q.y) > .5);
  }
  order() { return this.players.sort((a, b) => b.m - a.m || a.id - b.id); }
}

// ---- iletiler: field.js alanınınkiyle aynı sıra (wire.js), robotun kendi bilgisiyle. Engellerin yeri saatten, piller numaradan bulunur. Oyuncudan gelen iletiler aynıdır: yön, turbo, dur, izinli takma ad.
const WIDE = 18.5, KX = 1770, KY = 65535 / LOOP, A = 255 / TAU, at = (w, p) => w.u16(Math.round((clamp(p.x, -WIDE, WIDE) + WIDE) * KX)).u16(Math.round(mod(-p.y) * KY));
const man = (w, p) => at(w.u8(p.id).u8((p.bot ? 1 : 0) | (p.state === 'yuru' ? 0 : 2) | (p.still > DOZE ? 4 : 0) | (p.dash > 0 ? 8 : 0) | (p.down > 0 ? 16 : 0) | (p.inv > 0 ? 32 : 0)).u16(Math.min(65535, Math.round(p.m))).u8(Math.round((wrap(p.ang) + Math.PI) * A) & 255), p).u8(Math.round((clamp(p.h, -9, 3) + 9) * 21));
export const KIND = 5, rules = (room = 0) => new Uint8Array([3, KIND, room]);
export const hello = (L, id) => { const ms = Math.round(L.time * 1000), w = new Pen(300).u8(1).u8(id).u8(L.seed).u16(ms >>> 16 & 65535).u16(ms & 65535).u8(L.away.size); for (const i of L.away.keys()) w.u8(i); return w.end(); };
export function pack(L) {
  const all = L.players, order = L.order(), rank = new Map(order.map((p, i) => [p.id, i + 1])), w = new Pen(1024), gone = L.news.filter(n => n.gone != null), back = L.news.filter(n => n.back != null); w.u8(gone.length); for (const n of gone) w.u8(n.gone).u8(n.by); w.u8(back.length); for (const n of back) w.u8(n.back);
  w.u8(Math.ceil(L.heat)).u8(L.round); for (let i = 0; i < 3; i++) w.u8(L.podium[i] ?? 255); w.u8(L.people).u8(all.length); for (let i = 0; i < TOP; i++) { const p = order[i]; if (p) w.u8(p.id).u8(p.bot ? 1 : 0).u16(Math.round(p.m)); else w.u8(255).u8(0).u16(0); }
  w.u8(all.length); for (const p of all) w.u8(p.id).u8(p.bot ? 1 : 0).u8((clamp(p.x, -WIDE, WIDE) + WIDE) * 6.8).u8(mod(-p.y) / LOOP * 255.9); const shared = w.end(), ms = Math.round(L.time * 1000) & 65535;
  return id => { const me = L.seats[id]; if (!me) return null; const near = all.filter(p => { const d = apart(-p.y, -me.y); return p === me || d < VIEW && d > -16; }), q = new Pen(1024).u8(2).u16(ms).u16(me.got).u8(me.falls & 255).u8(rank.get(id)).raw(shared).u8(near.length); for (const p of near) man(q, p); return q.end(); };
}
// Haritada parkur bir halkadır.
export const ring = (x, y) => { const a = mod(-y) / LOOP * TAU - Math.PI / 2, r = 38 + x * .45; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; };
export function unpack(b) {
  const r = new Eye(b), kind = r.u8(), many = f => Array.from({ length: r.u8() }, f); if (kind === 1) return { kind: 'hello', id: r.u8(), food: [], seed: r.u8(), clock: r.u16() * 65536 + r.u16(), away: many(() => r.u8()) }; if (kind === 3) { const v = r.u8(); return { kind: 'rules', v, turbo: v > 0, room: r.u8() }; } if (kind !== 2) return null;
  const o = { kind: 'step', ms: r.u16(), got: r.u16(), falls: r.u8(), rank: r.u8(), add: [], del: [], gone: many(() => ({ no: r.u8(), by: r.u8() })), back: many(() => r.u8()), heat: r.u8(), round: r.u8(), podium: [r.u8(), r.u8(), r.u8()], people: r.u8(), total: r.u8(), top: [], map: [], near: [] };
  for (let i = 0; i < TOP; i++) { const t = { id: r.u8(), bot: r.u8() === 1, n: r.u16() }; if (t.id < SEATS) o.top.push(t); } for (let n = r.u8(); n--;) { const id = r.u8(), bot = r.u8() === 1, x = r.u8() / 6.8 - WIDE; o.map.push({ id, bot, ...ring(x, -r.u8() / 255.9 * LOOP) }); }
  for (let n = r.u8(); n--;) { const id = r.u8(), f = r.u8(), m = r.u16(); o.near.push({ id, bot: !!(f & 1), down: !!(f & 2), soft: !!(f & 36), turbo: !!(f & 8), tumble: !!(f & 16), n: m, ang: r.u8() / A - Math.PI, x: r.u16() / KX - WIDE, y: -r.u16() / KY, h: r.u8() / 21 - 9, cars: [] }); } return o;
}
export { D, TICK };
