// Dalga Kupası'nın kuralları: robotlar sörf tahtasıyla dalgalı bir kanalda tur atar. Yalnızca kurallar, pistler ve iletiler vardır, çizim yoktur.
// Aynı dosya üç yerde çalışır: sunucudaki odada (cevrimici/oda.js), bağlantı yokken oyuncunun tarayıcısında (link.js) ve tek kişilik yarışlarda (engine/surf.js). field.js ile aynı işlevleri verir.
// s: başlangıçtan beri alınan yol, x: orta çizgiden uzaklık (sağ artı), h: suyun üstündeki yükseklik; birim metre. Gaz kendiliğindendir, oyuncu yön ve turbo verir. Oyuncu yalnızca bir sıra numarasıdır, adı burada tutulmaz.
import { dice, TICK } from './field.js';
import { measure, where } from './course.js';
import { Eye, Pen } from './wire.js';
export { where };
// RIDERS: bir yarıştaki en çok yarışçı. FULL: robotların tamamladığı sayı.
export const RIDERS = 12, FULL = 8, RUN = 23, LAPS = 2, PULL = 15, WIDE = 12, PRIZE = [30, 22, 16, 12, 9, 7, 5, 4, 3, 2, 1, 1];
export const GRID = 6, END = 9, LATE = 25, MOST = 190, STEP = 1 / 60, TURN = 1.2;   // başlangıç beklemesi, sonuç ekranı, birinciden sonra beklenen süre, en uzun yarış, hesap adımı, tam dönüşün açısı
const GONE = 45, BACK = 9, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Pistler. points: orta çizginin geçtiği noktalar, half: kanalın yarı eni, swell: dalganın boyu. Rampa, hız kapısı, şamandıra ve piller lay() içinde pistin kendi zarıyla dizilir.
export const TRACKS = [
  { id: 'kanal', half: 8.5, swell: .30, points: [[0, 0], [0, -90], [30, -140], [95, -150], [140, -112], [136, -50], [176, -8], [168, 56], [104, 84], [36, 66]] },
  { id: 'koy', half: 10.5, swell: .46, points: [[0, 0], [-8, -84], [-66, -130], [-70, -206], [0, -240], [82, -216], [104, -146], [172, -108], [190, -30], [140, 34], [60, 50]] },
  { id: 'buz', half: 9, swell: .26, points: [[0, 0], [10, -76], [70, -112], [64, -178], [112, -226], [184, -204], [182, -132], [232, -84], [218, -10], [150, 4], [112, 58], [40, 62]] },
  { id: 'gece', half: 8.5, swell: .24, points: [[0, 0], [0, -120], [46, -160], [120, -160], [160, -120], [160, -62], [204, -24], [204, 44], [160, 80], [50, 80], [0, 46]] },
  { id: 'orman', half: 8, swell: .34, points: [[0, 0], [-30, -66], [6, -126], [-20, -192], [34, -244], [104, -220], [98, -150], [148, -104], [124, -36], [164, 24], [116, 78], [38, 62]] },
  { id: 'volkan', half: 9, swell: .42, points: [[0, 0], [-14, -72], [-78, -98], [-104, -164], [-58, -220], [18, -208], [62, -160], [128, -172], [172, -122], [150, -56], [88, -32], [72, 34], [24, 50]] },
  { id: 'seker', half: 10, swell: .38, points: [[0, 0], [6, -70], [-34, -128], [4, -186], [78, -188], [118, -134], [182, -126], [214, -66], [170, -12], [112, -20], [76, 32], [26, 46]] },
  { id: 'kanyon', half: 8, swell: .32, points: [[0, 0], [16, -84], [84, -112], [88, -182], [146, -226], [214, -196], [204, -122], [150, -84], [170, -18], [222, 24], [190, 84], [110, 76], [44, 60]] },
];
const DONE = [];
// Bir pistin ölçülmüş hâli ve üstündekiler. Başlangıç en düz yere konur; rampanın ardı da düz olmalıdır ki uçan duvara çarpmasın.
export function lay(no) {
  if (DONE[no]) return DONE[no]; const T = TRACKS[no], M = measure(T.points), r = dice(no * 977 + 5), bend = (s, l) => { let m = 0; for (let d = 0; d < l; d += 4) m = Math.max(m, Math.abs(where(M, s + d).k)); return m; };
  let best = 0, low = 9; for (let i = 0; i < M.N; i += 3) { const b = bend(i - 34, 90); if (b < low) { low = b; best = i; } } M.pts = [...M.pts.slice(best), ...M.pts.slice(0, best)];
  const gates = [], ramps = [], buoys = [], pils = [], side = () => r() < .5 ? -1 : 1, lane = k => side() * (T.half - 3) * k * (.4 + .6 * r()), row = (s, x, n) => { const to = clamp(x + side() * 3, -T.half + 2.5, T.half - 2.5); for (let i = 0; i < n; i++) pils.push({ s: s + i * 4, x: x + (to - x) * i / (n - 1) }); }; let turn = Math.floor(r() * 3);
  for (let s = 46; s < M.len - 30; s += 30 + r() * 8) {
    const k = turn++ % 6; if (k === 0 || k === 3) row(s, lane(.9), 5); else if (k === 1) gates.push({ s, x: lane(.7) }); else if ((k === 2 || k === 5) && bend(s, 36) < .024) { const x = lane(.6); ramps.push({ s, x }); for (let i = 0; i < 3; i++) pils.push({ s: s + 9 + i * 4, x, up: 1.5 }); } else if (k === 5) row(s, lane(.9), 4); else { const x = lane(.5); buoys.push({ s, x }); if (r() < .5) buoys.push({ s: s + 7, x: clamp(x + (x > 0 ? -7 : 7), -T.half + 1.6, T.half - 1.6) }); }
  }
  // Her pistte en az üç rampa olsun: en düz yerlere, öbür şeylerden uzağa.
  for (let s = 60; ramps.length < 3 && s < M.len - 50; s += 5) if (bend(s, 34) < .03 && [...gates, ...buoys, ...ramps].every(o => Math.abs(o.s - s) > 11)) ramps.push({ s, x: 0 });
  return DONE[no] = { no, id: T.id, half: T.half, swell: T.swell, M, gates, ramps, buoys, pils };
}
// Pistte iki yer arasındaki en kısa fark.
export const apart = (T, a, b) => { const L = T.M.len, d = ((a - b) % L + L) % L; return d > L / 2 ? d - L : d; };

// Yeni yarışçı.
export const rider = (id, o = {}) => ({ id, bot: false, s: -8, x: 0, v: 0, vx: 0, h: 0, hv: 0, st: 0, aim: 0, turbo: false, en: .35, boost: 0, bump: 0, t: 0, took: new Map(), lap: 0, end: 0, place: 0, got: 0, ...o });
// Bir küçük adım. ev: o adımda olanlar (kapi, rampa, indi, pil, samandira, duvar). Oyuncunun tarayıcısı kendi robotunu beklemeden yürütmek için aynı işlevi kullanır. soft: kolay sürüm, robot virajı kendi toplar.
export function ride(T, p, dt, soft, ev) {
  const W = where(T.M, p.s), f = clamp(p.v / 12, 0, 1), easy = soft && !p.bot, edge = T.half - .7; p.t += dt; p.boost = Math.max(0, p.boost - dt); p.bump = Math.max(0, p.bump - dt); p.fast = p.turbo && p.en > 0 && !p.end; if (p.fast) p.en = Math.max(0, p.en - dt * .36);
  let aim = p.end ? clamp(-p.x * .2, -1, 1) : p.aim; if (easy) aim = clamp(aim + clamp(-p.x * .12, -.5, .5) * (1 - Math.abs(aim)), -1, 1); p.st += (aim - p.st) * (1 - Math.exp(-dt * 11));
  let top = RUN * (p.pace || 1) * (easy ? .8 : 1); if (p.end) top *= .5; if (p.boost > 0) top *= 1.28; if (p.fast) top *= 1.3; top *= 1 - .10 * Math.abs(p.st); p.v += (top - p.v) * (1 - Math.exp(-dt * (p.v > top ? 1.9 : 1.15)));
  // Virajda tahta dışarı savrulur; robotlarda ve kolay sürümde bunun çoğunu tahta kendi toplar.
  const push = W.k * p.v * p.v * .2 * (p.bot || p.end ? .15 : easy ? .1 : 1), grip = p.h > 0 ? 1.4 : 6.5; p.vx += (p.st * 11.5 * f + push - p.vx) * (1 - Math.exp(-dt * grip)); p.x += p.vx * dt;
  if (Math.abs(p.x) > edge) { const q = Math.sign(p.x); p.x = q * edge; if (p.vx * q > 3.5) { p.v *= .8; if (!p.bump) ev?.push('duvar'); p.bump = .5; } p.vx = -q * 2.4; }
  const was = p.s; p.s += p.v * dt / (1 + clamp(W.k * p.x, -.5, .5)); const pass = o => apart(T, o.s, was) >= 0 && apart(T, o.s, p.s) < 0;
  if (p.h > 0 || p.hv > 0) { p.hv -= PULL * dt; p.h += p.hv * dt; if (p.h <= 0) { p.h = 0; p.hv = 0; p.got += p.end ? 0 : 3; p.en = Math.min(1, p.en + .22); ev?.push('indi'); } }
  else for (const o of T.ramps) if (pass(o) && Math.abs(p.x - o.x) < 2.7) { p.hv = 6.6 + p.v * .06; p.h = .01; ev?.push('rampa'); }
  if (p.end) return; for (const o of T.gates) if (p.h < 2 && pass(o) && Math.abs(p.x - o.x) < 2.5) { p.boost = 1.5; p.got += 2; p.en = Math.min(1, p.en + .12); ev?.push('kapi'); }
  for (let i = 0; i < T.pils.length; i++) { const o = T.pils[i]; if (Math.abs(p.x - o.x) < 1.5 && Math.abs(apart(T, o.s, p.s)) < 1.2 && !(p.took.get(i) > p.t)) { p.took.set(i, p.t + BACK); p.got++; p.en = Math.min(1, p.en + .07); ev?.push('pil'); } }
  for (const o of T.buoys) if (p.h < 1 && !p.bump && Math.abs(p.x - o.x) < 1.5 && Math.abs(apart(T, o.s, p.s)) < 1.1) { const q = p.x >= o.x ? 1 : -1; p.vx = q * 6; p.v *= easy || p.bot ? .8 : .58; p.bump = .7; ev?.push('samandira'); }
}
export const go = (T, p, dt, soft, ev) => { for (let left = dt; left > 1e-6; left -= STEP) ride(T, p, Math.min(STEP, left), soft, ev); };

// Yarış. Online: başlangıç, yarış ve sonuç birbirini izler, her yarışta sıradaki piste geçilir. plan verilirse tek kişilik yarıştır: { no, laps, pace, soft }.
export class Regatta {
  constructor(seed = 1, bots = true, plan = null) {
    this.rnd = dice(seed); this.seats = Array(RIDERS).fill(null); this.time = 0; this.round = 0; this.bots = bots; this.plan = plan; this.list = TRACKS.map((_, i) => i); for (let i = this.list.length; --i > 0;) { const j = Math.floor(this.rnd() * (i + 1)); [this.list[i], this.list[j]] = [this.list[j], this.list[i]]; }
    this.laps = plan?.laps || LAPS; this.soft = !!plan?.soft; this.track = lay(plan?.no ?? this.list[0]); this.phase = plan ? 1 : 0; this.left = plan ? MOST : GRID; this.won = 0; this.fill();
  }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.seats.reduce((n, p) => n + (p && !p.bot ? 1 : 0), 0); }
  // Başlangıç yeri: dörderli sıralar.
  slot(i) { const w = this.track.half - 2.6; return { s: -6 - Math.floor(i / 4) * 5.5 - (i % 2) * 1.6, x: -w + (i % 4) * w * 2 / 3 }; }

  // ---- giriş çıkış. Yarış sürerken gelen bir robotun yerinden yarışa katılır: tanıdığının en yakınındaki, yoksa ortadaki robotun. no: bağlantı koptuysa oyuncunun kaldığı pist.
  join({ by, no, ...from } = {}) {
    if (no != null) this.track = lay(no); const all = this.order(), bots = all.filter(p => p.bot), pal = this.seats[by]; let id = this.seats.indexOf(null), at = null;
    if (!from.bot && bots.length && all.length >= FULL) { const b = pal ? [...bots].sort((a, c) => Math.abs(a.s - pal.s) - Math.abs(c.s - pal.s))[0] : bots[bots.length >> 1]; at = b; id = b.id; } if (id < 0) return null;
    const p = this.seats[id] = rider(id, { quiet: 0, think: 0, ...from }); if (at) { const { s, x, v, lap, end, place } = at; Object.assign(p, from.s == null ? { s, x, v, lap, end, place } : {}); } else if (from.s == null) { const k = this.seats.slice(0, id).filter(Boolean).length; Object.assign(p, this.phase ? { s: Math.min(-6, ...all.map(q => q.s)) - (all.length ? 6 : 0), x: 0, v: all.length ? RUN * .7 : 0 } : this.slot(k)); }
    if (no != null && from.s != null) { this.phase = 1; this.left = MOST; for (const q of this.players) if (q.bot) { q.s = Math.max(-8, p.s + (this.rnd() - .5) * 60); q.lap = Math.max(0, Math.floor(q.s / this.track.M.len)); q.v = RUN * .8; } p.lap = Math.max(0, Math.floor(p.s / this.track.M.len)); }
    if (!p.bot) this.fill(); return p;
  }
  leave(id) { const p = this.seats[id]; if (!p) return; this.seats[id] = null; if (p.bot) return; if (this.bots && this.players.length < FULL) this.seats[id] = this.brain(rider(id, { ...p, took: new Map(), turbo: false, got: 0 })); }
  // Robotun huyu: hızı, sevdiği şerit, ne kadar dikkatli olduğu.
  brain(p) { return Object.assign(p, { bot: true, think: 0, who: { v: (this.plan?.pace || 1) * (.90 + this.rnd() * .12), lane: (this.rnd() - .5) * 1.3 * (this.track.half - 2), wit: .3 + this.rnd() * .6 } }); }
  fill() { if (!this.bots) return; const want = Math.max(FULL, this.people); for (let n = this.players.length; n < want; n++) { const p = this.join({ bot: true }); if (!p) break; this.brain(p); } while (this.players.length > want) { const b = this.order().filter(p => p.bot).at(-1); if (!b) break; this.seats[b.id] = null; } }
  // Sıradaki yarış: herkes başlangıca döner, puanlar kalır. Az puanlı öne dizilir ki yarış çekişmeli olsun.
  next(no) {
    this.round = this.round + 1 & 255; this.track = lay(no ?? this.list[this.round % this.list.length]); this.phase = 0; this.left = GRID; this.won = 0; this.players.sort((a, b) => a.got - b.got || a.id - b.id).forEach((p, i) => { Object.assign(p, rider(p.id, { bot: p.bot, who: p.who, got: p.got, quiet: p.quiet, think: 0, pace: p.pace, ...this.slot(i) })); if (p.bot) this.brain(p); });
  }
  steer(id, a, turbo = false) { const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; p.turbo = !!turbo; p.aim = a == null || !Number.isFinite(a) ? 0 : clamp(a / TURN, -1, 1); }
  lost() { return this.seats.filter(p => p && !p.bot && p.quiet > GONE).map(p => p.id); }
  // Önce bitirenler geliş sırasıyla, sonra en önde giden.
  order() { return this.players.sort((a, b) => (a.place || 99) - (b.place || 99) || b.s - a.s || a.id - b.id); }

  step(dt) {
    const T = this.track; this.time += dt; this.left -= dt; for (const p of this.players) if (!p.bot) { p.quiet += dt; if (p.quiet > 3) { p.aim = 0; p.turbo = false; } }
    if (!this.phase) { if (this.left <= 0) { this.phase = 1; this.left = MOST; } return; }
    const goal = this.laps * T.M.len, all = this.players, people = all.filter(p => !p.bot && !p.end), lead = people.length ? Math.max(...people.map(p => p.s)) : null;
    for (const p of all) { p.ev = []; if (p.bot) this.mind(p, dt, lead); go(T, p, dt, this.soft, p.ev); p.lap = clamp(Math.floor(p.s / T.M.len), 0, this.laps - 1); if (!p.end && p.s >= goal) { p.end = Math.max(.01, MOST - this.left); p.place = ++this.won; p.got += PRIZE[p.place - 1] || 0; if (this.phase === 1 && !this.plan) this.left = Math.min(this.left, LATE); } }
    this.crowd(all, dt); if (this.plan) return; if (this.phase === 1 && (this.left <= 0 || all.every(p => p.end || p.bot) && this.people)) { for (const p of this.order()) if (!p.place) { p.place = ++this.won; if (!p.bot || p.s > goal * .4) p.got += PRIZE[p.place - 1] || 0; p.end ||= MOST; } this.phase = 2; this.left = END; } else if (this.phase === 2 && this.left <= 0) this.next();
  }
  // Tahtalar değince yana itişir, arkadaki biraz yavaşlar. Havadaki, suda gidenin üstünden geçer.
  crowd(l, dt) { const T = this.track; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], ds = apart(T, a.s, b.s), dx = a.x - b.x; if (Math.abs(ds) > 2.3 || Math.abs(dx) > 1.5 || Math.abs(a.h - b.h) > 1) continue; const q = dx >= 0 ? 1 : -1, k = (1.5 - Math.abs(dx)) * .5; a.x += q * k; b.x -= q * k; a.vx += q * 2.2; b.vx -= q * 2.2; const back = ds < 0 ? a : b; if (Math.abs(dx) < .8) back.v *= 1 - Math.min(.4, dt * 2.5); for (const p of [a, b]) if (!p.bump) { p.bump = .35; p.ev?.push('tos'); } } }
  // Robotların aklı: önündeki kapıya, rampaya ya da pile yönelir, şamandıradan ve yavaş gidenden kaçar. Çok açılırsa yavaşlar, geride kalırsa hızlanır ki yarış sürsün.
  mind(p, dt, lead) {
    const T = this.track, w = p.who, lim = T.half - 1.6; p.pace = w.v * (lead == null ? 1 : clamp(1 - (p.s - lead) / 380, .84, 1.08)); if ((p.think -= dt) <= 0) { p.think = .5 + this.rnd() * .8; const near = [...T.gates, ...T.ramps, ...T.pils].map(o => [apart(T, o.s, p.s), o]).filter(([d]) => d > 5 && d < 34).sort((a, b) => a[0] - b[0])[0]; p.to = near && this.rnd() < w.wit ? near[1].x + (this.rnd() - .5) : clamp(w.lane + (this.rnd() - .5) * 4, -lim, lim); p.turbo = p.en > .45 && Math.abs(where(T.M, p.s + 12).k) < .018 && this.rnd() < .5 ? true : p.turbo && p.en > .1; }
    let to = p.to ?? w.lane; for (const o of [...T.buoys, ...this.players]) { if (o === p) continue; const d = apart(T, o.s, p.s); if (d > 0 && d < (o.v == null ? 15 : 7) && Math.abs(o.x - p.x) < 2.1 && (o.v == null ? this.rnd() > .02 : o.v < p.v + 1)) { to = o.x + (o.x > 0 ? -3 : 3); break; } } p.aim = clamp((clamp(to, -lim, lim) - p.x) * .42 - p.vx * .05, -1, 1);
  }
}

// ---- iletiler. Oyuncudan gelenler bütün ortak alanlarla aynıdır (wire.js): dönüş bir açı olarak gider, düz gitmek sıfırdır. Herkesin pili kendinedir, bu yüzden piller gönderilmez.
export const KIND = 6, rules = (room = 0) => new Uint8Array([3, KIND, room]);
const S0 = 90, KS = 16, KX = 255 / (WIDE * 2), TOP = 5, far = v => Math.round(clamp(v + S0, 0, 4095) * KS);
const head = R => w => w.u8(R.track.no).u8(R.round).u8(R.phase).u8(R.laps).u16(Math.round(clamp(R.left, 0, 250) * 20));
export const hello = (R, id) => head(R)(new Pen(16).u8(1).u8(id)).end();
export function pack(R) {
  const order = R.order(), rank = new Map(order.map((p, i) => [p.id, i + 1])), w = head(R)(new Pen(256)); w.u8(R.people).u8(order.length); for (let i = 0; i < TOP; i++) { const p = order[i]; if (p) w.u8(p.id).u8(p.bot ? 1 : 0).u16(Math.min(65535, p.got)); else w.u8(255).u8(0).u16(0); }
  w.u8(order.length); for (const p of order) w.u8(p.id).u8((p.bot ? 1 : 0) | (p.fast ? 2 : 0) | (p.boost > 0 ? 4 : 0) | (p.bump > 0 ? 8 : 0) | (p.end ? 16 : 0)).u16(far(p.s)).u8(Math.round((clamp(p.x, -WIDE, WIDE) + WIDE) * KX)).u8(Math.round(clamp(p.h, 0, 5) * 50)).u8(Math.round(clamp(p.v, 0, 50) * 5)).u8(Math.round((clamp(p.st, -1, 1) + 1) * 127)).u8(p.place).u16(Math.min(65535, p.got));
  const shared = w.end(), ms = Math.round(R.time * 1000) & 65535; return id => { const me = R.seats[id]; return me ? new Pen(256).u8(2).u16(ms).u16(me.got).u8(0).u8(rank.get(id)).u8(Math.round(me.en * 255)).raw(shared).end() : null; };
}
// Dönen yarışçıda y, alınan yolun eksisidir: ortak alanların kodu (snake-arena.js) iki ileti arasını x ve y ile doldurur.
export function unpack(b) {
  const r = new Eye(b), kind = r.u8(), state = () => ({ no: r.u8(), round: r.u8(), phase: r.u8(), laps: r.u8(), left: r.u16() / 20 }); if (kind === 1) return { kind: 'hello', id: r.u8(), food: [], ...state() }; if (kind === 3) { const v = r.u8(); return { kind: 'rules', v, turbo: v > 0, room: r.u8() }; } if (kind !== 2) return null;
  const o = { kind: 'step', ms: r.u16(), got: r.u16(), falls: r.u8(), rank: r.u8(), en: r.u8() / 255, add: [], del: [], ...state(), people: r.u8(), total: r.u8(), top: [], map: [], near: [] }; if (o.no >= TRACKS.length) throw new RangeError('pist yok'); for (let i = 0; i < TOP; i++) { const t = { id: r.u8(), bot: r.u8() === 1, n: r.u16() }; if (t.id < RIDERS) o.top.push(t); }
  for (let n = r.u8(); n--;) { const id = r.u8(), f = r.u8(), s = r.u16() / KS - S0; o.near.push({ id, bot: !!(f & 1), fast: !!(f & 2), boost: !!(f & 4), bump: !!(f & 8), end: !!(f & 16), down: false, s, y: -s, x: r.u8() / KX - WIDE, h: r.u8() / 50, v: r.u8() / 5, ang: r.u8() / 127 - 1, place: r.u8(), n: r.u16(), cars: [] }); } return o;
}
export { TICK };
