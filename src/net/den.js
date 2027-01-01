// Yastık Fırtınası'nın kuralları: robotlar geceleyin büyük bir çocuk odasında yastık atar. Ayak sesi duyulunca birkaç saniye vardır; kapı açılıp ışık yanınca kıpırdayan yanar. Yatağa giren ya da kıpırdamadan duran kurtulur.
// Yalnızca kurallar ve iletiler vardır, çizim yoktur. Aynı dosya sunucudaki odada (cevrimici/oda.js), bağlantı yokken ve tek kişilik oyunda tarayıcıda (link.js) çalışır; field.js ile aynı işlevleri verir.
// Odanın ortası (0, 0), x sağa, y oyuncuya doğru; kapı arka duvarın ortasındadır. n bu geceki puan, got başından beri alınan puan, ammo eldeki yastık.
import { D, dice, TICK, wrap } from './field.js';
import { Eye, Pen } from './wire.js';
export const HX = 23, HY = 15, SEATS = 24, FULL = 14, PILLOWS = 40, HOLD = 3, VISITS = 8;   // FULL: robotların tamamladığı sayı. PILLOWS: odadaki bütün yastıklar. HOLD: elde en çok. VISITS: bir gecede kapı kaç kez açılır
export const DARK = 0, STEPS = 1, LIGHT = 2, DAWN = 3;   // evreler: karanlık, ayak sesi, ışık, sabah
export const GRACE = .6, LIT = 3.4, WARN = 3, MORN = 7, OUT = 4.2, STAY = 1.3;   // GRACE: ışık yanınca durmak için kalan pay. OUT: yakalananın beklediği süre, STAY: bunun yatağa gönderilmeden önceki bölümü
export const PAY = { hit: 5, bed: 6, still: 3 };
const PACE = 6.4, FLY = 17, FAR = 11, HIT = 1.05, STUN = .55, COOL = .45, GONE = 45, STILL = .9, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Yataklar: ortası, yarı eni ve yarı boyu; head: başucunun yönü. Oyuncaklar çarpılan dairelerdir, yastık da onlardan geçmez.
export const BEDS = [...[-18.5, -12.3, -6.1, 6.1, 12.3, 18.5].map(x => ({ x, y: -11.6, head: -1 })), ...[-16.5, -9.9, -3.3, 3.3, 9.9, 16.5].map(x => ({ x, y: 11.4, head: 1 }))].map((b, no) => ({ ...b, no, w: 1.75, h: 2.9 }));
export const TOYS = [{ x: -12.5, y: 0, r: 1.5, kind: 'puf' }, { x: 12.5, y: 0, r: 1.5, kind: 'puf' }, { x: -5.2, y: 2.6, r: 1.2, kind: 'davul' }, { x: 5.2, y: -2.6, r: 1.2, kind: 'kup' }, { x: -20.5, y: 3.2, r: 1.3, kind: 'kitap' }, { x: 20.5, y: -3.2, r: 1.3, kind: 'teneke' }];
export const bedOf = (p, m = 0) => BEDS.find(b => Math.abs(p.x - b.x) < b.w + m && Math.abs(p.y - b.y) < b.h + m);
const clear = (p, r) => { for (const o of TOYS) { const d = D(o, p), m = o.r + r; if (d < m) { const a = d > .01 ? Math.atan2(p.y - o.y, p.x - o.x) : 0; p.x = o.x + Math.cos(a) * m; p.y = o.y + Math.sin(a) * m; } } p.x = clamp(p.x, r - HX, HX - r); p.y = clamp(p.y, r - HY, HY - r); };

// Bir adım yürüyüş. Oyuncunun tarayıcısı kendi robotunu beklemeden yürütmek için aynı işlevi kullanır. Yastık yiyen kısa süre, atan atarken yavaşlar.
export function run(p, dt) {
  p.hit = Math.max(0, (p.hit || 0) - dt); p.toss = Math.max(0, (p.toss || 0) - dt); const go = p.aim != null && !p.hit, v = go ? PACE * (p.pace || 1) * (p.toss ? .35 : 1) * (bedOf(p) ? .78 : 1) : 0, k = 1 - Math.exp(-dt * (p.hit ? 5 : 11));
  p.vx += ((go ? Math.cos(p.aim) * v : 0) - p.vx) * k; p.vy += ((go ? Math.sin(p.aim) * v : 0) - p.vy) * k; if (go) p.ang = p.aim; p.x += p.vx * dt; p.y += p.vy * dt; clear(p, .6);
}
export const moving = p => Math.hypot(p.vx, p.vy) > STILL;

// plan: tek kişilik oyunun ayarı. full: odadaki robot sayısı, warn: ayak sesinin süresi, calm: rakipler yavaş atar.
export class Den {
  constructor(seed = 1, bots = true, plan = {}) { this.rnd = dice(seed); this.plan = { full: FULL, warn: WARN, visits: VISITS, ...plan }; this.bots = bots; this.seats = Array(SEATS).fill(null); this.food = new Map(); this.nextFood = 1; this.fly = []; this.nextFly = 1; this.news = []; this.time = 0; this.visit = 0; this.night = 0; this.phase = DARK; this.left = 15; this.lit = 0; while (this.food.size < PILLOWS - this.plan.full) this.drop(); this.fill(); this.news = []; }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }

  // ---- giriş çıkış. Oda doluysa gelen, puanı en az olan robotun yerini alır.
  join({ by, ...from } = {}) {
    let id = this.seats.indexOf(null); if (id < 0) { const b = this.weakest(); if (!b) return null; this.leave(b.id, true); id = b.id; }
    const p = this.seats[id] = { id, bot: false, n: 0, got: 0, falls: 0, ang: Math.PI / 2, ammo: 1, pace: 1, ...from, aim: null, vx: 0, vy: 0, hit: 0, toss: 0, cool: 0, safe: 2, t: 0, quiet: 0, state: 'yuru', turbo: false }; if (from.x == null) this.place(p, this.seats[by]); if (!p.bot) this.fill(); return p;
  }
  leave(id, more) { const p = this.seats[id]; if (!p) return; for (let i = 0; i < p.ammo; i++) this.drop(p); this.seats[id] = null; if (!p.bot && !more) this.fill(); }
  weakest() { return this.players.filter(p => p.bot).sort((a, b) => a.n - b.n)[0]; }
  fill() { if (!this.bots) return; const want = Math.max(this.plan.full, this.people); for (let n = this.players.length; n < want; n++) this.brain(this.join({ bot: true })); while (this.players.length > want) { const b = this.weakest(); if (!b) break; this.leave(b.id, true); } }
  // Robotun huyu: ne kadar hızlı, ne kadar sık attığı, ayak sesini ne kadar çabuk duyduğu, ışıkta ne kadar geç durduğu.
  brain(p) { const c = this.plan.calm; return Object.assign(p, { pace: (c ? .66 : .80) + this.rnd() * .14, who: { rest: (c ? 5.5 : 3.2) + this.rnd() * 3.2, ear: .2 + this.rnd() * 1.5, late: this.rnd() < .3 ? .6 + this.rnd() * .5 : this.rnd() * .4, bed: this.rnd() < .62 }, think: this.rnd(), cool: 1.5 + this.rnd() * 2 }); }
  // Boş bir yer: oyuncaklardan ve ötekilerden uzak, tanıdığı varsa onun yakını.
  place(p, pal) { let best = null, top = -1e9; for (let i = 0; i < 40; i++) { const near = pal && pal !== p, a = this.rnd() * TAU, r = 3 + this.rnd() * 3, q = near ? { x: pal.x + Math.cos(a) * r, y: pal.y + Math.sin(a) * r } : { x: (this.rnd() - .5) * 2 * (HX - 2), y: (this.rnd() - .5) * 2 * 7.5 }; clear(q, 1); const s = Math.min(6, ...this.players.filter(o => o !== p && o.x != null).map(o => D(o, q))); if (s > top) { top = s; best = q; } } Object.assign(p, best); }
  drop(at) { while (this.food.has(this.nextFood)) this.nextFood = this.nextFood % 65000 + 1; const a = this.rnd() * TAU, r = at ? .5 + this.rnd() * .9 : 0, f = { id: this.nextFood, x: at ? at.x + Math.cos(a) * r : (this.rnd() - .5) * 2 * (HX - 1), y: at ? at.y + Math.sin(a) * r : (this.rnd() - .5) * 2 * (HY - 1) }; clear(f, .7); this.food.set(f.id, f); this.news.push({ add: f }); this.nextFood = this.nextFood % 65000 + 1; return f; }
  // Turbo burada yastık atmaktır; basılı tutmak değil, her yeni basış atar.
  steer(id, a, turbo = false) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; const was = p.turbo; p.turbo = !!turbo; p.aim = a == null || !Number.isFinite(a) ? null : wrap(a); if (p.turbo && !was) { if (p.aim != null && !p.hit) p.ang = p.aim; this.throw(p); } }
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }
  order() { return this.players.sort((a, b) => b.n - a.n || a.id - b.id); }

  // Yastık, baktığı yöndeki en yakın robota doğru gider; kimse yoksa dümdüz.
  target(p, far = FAR, wide = 1) { let best = null, top = 1e9; for (const o of this.players) { if (o === p || o.state !== 'yuru') continue; const d = D(o, p), a = Math.abs(wrap(Math.atan2(o.y - p.y, o.x - p.x) - p.ang)); if (d > far || a > wide) continue; const s = d + a * 4 + (o.safe > 0 ? 6 : 0); if (s < top) { top = s; best = o; } } return best; }
  throw(p) {
    if (p.state !== 'yuru' || !p.ammo || p.cool > 0 || p.hit || this.phase > STEPS) return false; const o = this.target(p), d = o ? D(o, p) : 0, t = d / FLY, a = o ? Math.atan2(o.y + o.vy * t * .8 - p.y, o.x + o.vx * t * .8 - p.x) + (p.bot ? (this.rnd() - .5) * (this.plan.calm ? .9 : .6) : 0) : p.ang; if (!p.bot || o) p.ang = wrap(a);
    p.ammo--; p.cool = COOL; p.toss = .25; this.fly.push({ id: this.nextFly, by: p.id, x: p.x + Math.cos(a) * .8, y: p.y + Math.sin(a) * .8, h: 1.5, a: wrap(a), t: 0 }); this.nextFly = this.nextFly % 250 + 1; return true;
  }
  land(f) { const q = this.drop(f); return q; }
  soar(dt) {
    const keep = []; for (const f of this.fly) {
      f.t += dt; f.x += Math.cos(f.a) * FLY * dt; f.y += Math.sin(f.a) * FLY * dt; f.h = 1.5 + 2.2 * f.t - 5.2 * f.t * f.t; if (f.h <= .2 || Math.abs(f.x) > HX - .6 || Math.abs(f.y) > HY - .6 || TOYS.some(o => D(o, f) < o.r + .3)) { this.land(f); continue; }
      const o = this.players.find(o => o.id !== f.by && o.state === 'yuru' && !(o.safe > 0) && D(o, f) < HIT); if (!o) { keep.push(f); continue; }
      o.hit = STUN; o.safe = 1.8; o.vx = Math.cos(f.a) * 7; o.vy = Math.sin(f.a) * 7; if (o.ammo) { o.ammo--; this.drop(o); } const by = this.seats[f.by]; if (by) { by.n += PAY.hit; by.got += PAY.hit; } this.land(f);
    } this.fly = keep;
  }

  step(dt) {
    this.time += dt; this.left -= dt; this.news = []; if (this.left <= 0) this.turn(); if (this.phase === LIGHT) this.lit += dt;
    for (const p of this.players) {
      p.t += dt; p.cool = Math.max(0, p.cool - dt); p.safe = Math.max(0, p.safe - dt); if (!p.bot) { p.quiet += dt; if (p.quiet > 3) p.aim = null; }
      if (p.state === 'yandi') { if (p.t > STAY && !p.slept) { const b = this.freeBed(p); p.slept = true; Object.assign(p, { x: b.x, y: b.y - b.head * .1, ang: Math.PI / 2 }); } if (p.t > OUT && this.phase !== LIGHT) Object.assign(p, { state: 'yuru', t: 0, safe: 2, hit: 0, slept: false, ammo: Math.max(1, p.ammo) }); continue; }
      if (p.bot) this.mind(p, dt); if (this.phase === DAWN) p.aim = null; run(p, dt); if (p.ammo < HOLD && this.phase < LIGHT) for (const f of this.food.values()) if (Math.abs(f.x - p.x) < 1.15 && D(f, p) < 1.15 && p.cool < .1) { this.food.delete(f.id); this.news.push({ del: f.id }); p.ammo++; p.cool = .12; break; }
      if (this.phase === LIGHT && this.lit > GRACE && !bedOf(p) && moving(p)) this.burn(p);
    }
    this.crowd(); this.soar(dt); if (this.food.size + this.fly.length + this.players.reduce((n, p) => n + p.ammo, 0) < PILLOWS) this.drop();
  }
  // Sıradaki evre. Işık sönerken kurtulanlar puan alır: yatağa giren daha çok.
  turn() {
    if (this.phase === DARK) { this.phase = STEPS; this.left = this.plan.warn; } else if (this.phase === STEPS) { this.phase = LIGHT; this.left = LIT; this.lit = 0; for (const f of this.fly) this.land(f); this.fly = []; } else if (this.phase === LIGHT) {
      for (const p of this.players) if (p.state === 'yuru') { const g = bedOf(p) ? PAY.bed : PAY.still; p.n += g; p.got += g; } this.visit++; if (this.visit >= this.plan.visits) { this.phase = DAWN; this.left = MORN; } else this.dark();
    } else { this.visit = 0; this.night = this.night + 1 & 255; for (const p of this.players) p.n = 0; this.dark(); }
  }
  dark() { this.phase = DARK; this.left = 11 + this.rnd() * 10; for (const p of this.players) if (p.bot && p.who) { this.brain(p); } }
  burn(p) { p.state = 'yandi'; p.t = 0; p.slept = false; p.vx = p.vy = 0; p.aim = null; p.falls++; }
  freeBed(p) { const used = b => this.players.filter(o => o !== p && bedOf(o) === b).length; return [...BEDS].sort((a, b) => used(a) * 20 + D(a, p) - used(b) * 20 - D(b, p))[0]; }
  // Robotlar iç içe girmez; duran, itilince yanmasın diye ışıkta kimse itilmez.
  crowd() { if (this.phase >= LIGHT) return; const l = this.players.filter(p => p.state === 'yuru'); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy); if (d >= 1.15 || d < .001) continue; const k = (1.15 - d) * .3 / d; a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k; } }
  // Robotların aklı: yastığı varsa yaklaşıp atar, yoksa yerden alır. Ayak sesini biraz geç duyar; kimi yatağa koşar, kimi olduğu yerde donar, kimi ışıkta geç kalır ve yanar.
  mind(p, dt) {
    const w = p.who, go = (q, s = .5) => { const d = D(q, p); p.aim = d > s ? Math.atan2(q.y - p.y, q.x - p.x) : null; return d <= s; }; if (this.phase === LIGHT) { if (this.lit > w.late || bedOf(p)) p.aim = null; return; } if (this.phase === STEPS && this.plan.warn - this.left > w.ear) { if (!w.bed) { this.fight(p, dt, go); return; } const b = w.goal ||= this.freeBed(p), q = { x: b.x + (p.id % 3 - 1) * .9, y: b.y }; go(q, .4); return; } w.goal = null; this.fight(p, dt, go);
  }
  fight(p, dt, go) {
    p.think -= dt; const o = p.ammo ? this.target(p, 13, Math.PI) : null; if (o && (p.ammo > 1 || p.think < 0)) { const d = D(o, p); if (d < 8 && p.cool <= 0) { p.ang = Math.atan2(o.y - p.y, o.x - p.x); if (this.throw(p)) { p.cool = p.who.rest; p.think = 1 + this.rnd() * 2; } } if (d > 5) { go(o); return; } }
    let best = null, top = 1e9; if (p.ammo < HOLD) for (const f of this.food.values()) { const d = D(f, p) + (f.id * 7 + p.id * 3) % 5; if (d < top) { top = d; best = f; } } if (best) go(best, .2); else if (!p.roam || D(p.roam, p) < 1.5) { p.roam = { x: (this.rnd() - .5) * 38, y: (this.rnd() - .5) * 18 }; go(p.roam); } else go(p.roam);
  }
}

// ---- iletiler: oyuncudan gelenler bütün ortak alanlarla aynıdır (wire.js); "turbo" yastık atmaktır.
export const KIND = 8, rules = (room = 0) => new Uint8Array([3, KIND, room]);
const KX = 65535 / (HX * 2), KY = 65535 / (HY * 2), A8 = 255 / TAU, TOP = 5, xy = (w, p) => w.u16(Math.round((clamp(p.x, -HX, HX) + HX) * KX)).u16(Math.round((clamp(p.y, -HY, HY) + HY) * KY)), foods = (w, l) => { w.u16(l.length); for (const f of l) xy(w.u16(f.id), f); return w; };
const head = (w, F) => w.u8(F.phase).u16(Math.round(clamp(F.left, 0, 60) * 100)).u8(F.visit).u8(F.plan.visits).u8(F.night);
export const hello = (F, id) => foods(head(new Pen(600).u8(1).u8(id), F), [...F.food.values()]).end();
export function pack(F) {
  const all = F.players, order = F.order(), rank = new Map(order.map((p, i) => [p.id, i + 1])), w = foods(head(new Pen(1024), F), F.news.filter(n => n.add && F.food.has(n.add.id)).map(n => n.add)), del = F.news.filter(n => n.del); w.u16(del.length); for (const d of del) w.u16(d.del);
  w.u8(F.people).u8(all.length); for (let i = 0; i < TOP; i++) { const p = order[i]; if (p) w.u8(p.id).u8(p.bot ? 1 : 0).u16(p.n); else w.u8(255).u8(0).u16(0); } w.u8(F.fly.length); for (const f of F.fly) xy(w.u8(f.id).u8(f.by).u8(Math.round((f.a + Math.PI) * A8)).u8(Math.round(clamp(f.h, 0, 4) * 60)), f);
  w.u8(all.length); for (const p of all) xy(w.u8(p.id).u8((p.bot ? 1 : 0) | (p.state === 'yandi' ? 2 : 0) | (p.slept ? 4 : 0) | (p.hit > 0 ? 8 : 0) | (p.toss > 0 ? 16 : 0) | (p.safe > 0 ? 32 : 0)).u16(Math.min(65535, p.n)).u8(p.ammo).u8(Math.round((wrap(p.ang) + Math.PI) * A8)), p); const shared = w.end(), ms = Math.round(F.time * 1000) & 65535;
  return id => { const me = F.seats[id]; return me ? new Pen(shared.length + 16).u8(2).u16(ms).u16(me.got).u8(me.falls & 255).u8(rank.get(id)).raw(shared).end() : null; };
}
export function unpack(b) {
  const r = new Eye(b), kind = r.u8(), at = () => ({ x: r.u16() / KX - HX, y: r.u16() / KY - HY }), list = () => Array.from({ length: r.u16() }, () => ({ id: r.u16(), ...at() })), state = () => ({ phase: r.u8(), left: r.u16() / 100, visit: r.u8(), visits: r.u8(), night: r.u8() });
  if (kind === 1) return { kind: 'hello', id: r.u8(), ...state(), food: list() }; if (kind === 3) { const v = r.u8(); return { kind: 'rules', v, turbo: v > 0, room: r.u8() }; } if (kind !== 2) return null;
  const o = { kind: 'step', ms: r.u16(), got: r.u16(), falls: r.u8(), rank: r.u8(), ...state(), add: list(), del: Array.from({ length: r.u16() }, () => r.u16()), people: r.u8(), total: r.u8(), top: [], map: [], near: [], fly: [] };
  for (let i = 0; i < TOP; i++) { const t = { id: r.u8(), bot: r.u8() === 1, n: r.u16() }; if (t.id < SEATS) o.top.push(t); } for (let n = r.u8(); n--;) o.fly.push({ id: r.u8(), by: r.u8(), a: r.u8() / A8 - Math.PI, h: r.u8() / 60, ...at() });
  for (let n = r.u8(); n--;) { const id = r.u8(), f = r.u8(); o.near.push({ id, bot: !!(f & 1), down: !!(f & 2), slept: !!(f & 4), hit: !!(f & 8), toss: !!(f & 16), soft: !!(f & 32), n: r.u16(), ammo: r.u8(), ang: r.u8() / A8 - Math.PI, ...at(), cars: [] }); } return o;
}
export { FLY, TICK };
