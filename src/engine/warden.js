// Vadi Bekçisi: mor robotlar kasabanın ışıklarını söndürmek için üç yoldan dalga dalga gelir. Oyuncu hangi yola ne kuracağını seçer:
// fıskiye ıslatır, köpük havuzu yavaşlatır, trambolin geri fırlatır. Islanan robot kaçar ve pil düşürür; piller yeni makineye ya da güçlendirmeye harcanır.
// Kasabaya ulaşan her robot bir can götürür. Sıradaki dalganın yolu haritada yanıp söner. WAVES dalgada bir vadi kurtulur, yenisi biraz daha zordur. Ortak kurallar vale.js, görüntü vale3d.js içindedir.
import { GAMES, SPRITES } from './games.js';
import { T, TAU, TEAM, awake, clamp, enter, far, fill, go, hash, rise, robot, valley } from './vale.js';
export const WAVES = 8, REST = 11, NEAR = 4.6, TOP = 3, COST = { fiskiye: 5, kopuk: 4, yay: 6 }, MORE = { fiskiye: [6, 10], kopuk: [5, 8], yay: [6, 10] };   // NEAR: kurulacak yere bu kadar yaklaşılır. MORE: ikinci ve üçüncü düzeyin bedeli
export const POWER = { fiskiye: { reach: [6.5, 7.3, 8.2], wait: [1.25, .85, .55] }, kopuk: { reach: [5, 5.6, 6.2], slow: [.55, .42, .32] }, yay: { reach: [4.8, 5.2, 5.6], wait: [6.5, 4.8, 3.2], back: [15, 19, 24] } };
export const RULES = { klasik: { count: 4, more: 1.7, pace: 2.5, hp: 0, bank: 14 }, sakin: { count: 3, more: 1.1, pace: 2.1, hp: 0, bank: 18 }, usta: { count: 6, more: 2.2, pace: 2.9, hp: 1, bank: 14 } };
export const KIND = { ufak: { hp: 2, pace: 1, big: .92, pay: 2, worth: 2 }, hizli: { hp: 1, pace: 1.65, big: .78, pay: 2, worth: 2 }, dev: { hp: 7, pace: .72, big: 1.65, pay: 5, worth: 6 } };
GAMES.push({ id: 'warden', icon: 'vadi-bekcisi', lives: 3, plain: true, ownEnd: true, vale: true, yatay: true, load: root => import('./vale3d.js').then(m => m.open(root)), art: [], modes: [{ id: 'klasik', stars: [60, 160, 340] }, { id: 'sakin', how: 'wardenCalm', def: { lives: 0, time: 240, calm: true }, stars: [40, 75, 130] }, { id: 'usta', how: 'wardenPro', stars: [80, 200, 420] }] });
SPRITES.push('vadi-bekcisi');
const H0 = [-56, 0], G = [-40, 0], K = [60, 0], E = [44, 0], LANES = [[K, E, [34, -22], [12, -29], [-12, -25], [-30, -17], G, H0], [K, E, [22, 3], [4, -3], [-16, 3], G, H0], [K, E, [35, 21], [13, 28], [-11, 26], [-29, 17], G, H0]];
// Kurulacak yerler: yolun hemen yanında, her yolda dört tane.
const SPOTS = [[24, -21], [2, -30.5], [-20, -18], [-33, -9], [14, 5.5], [3, 1.6], [-10, -3], [-26, 5], [25, 21], [2, 30.8], [-19, 18], [-33, 10]];
const map = no => valley({ HX: 70, HZ: 44, seed: 8.1 + no % 4 * 1.9, wood: 170, roads: LANES, keep: [{ x: -58, z: 0, r: 15, flat: .8 }, { x: 60, z: 0, r: 11, flat: .8 }, ...SPOTS.map(([x, z]) => ({ x, z, r: 3.4 }))], homes: [{ x: -62, z: -12, a: .5, c: 1 }, { x: -50, z: -13, a: 1.2, c: 1 }, { x: -63, z: 11, a: -.4, c: 1 }, { x: -51, z: 13, a: -1.2, c: 1 }, { x: 64, z: -14, a: 2.6, c: 2 }, { x: 64, z: 14, a: 3.6, c: 2 }], rocks: [{ x: 26, z: -10, r: 1.8 }, { x: -4, z: 14, r: 1.6 }, { x: -6, z: -14, r: 1.5 }, { x: 28, z: 11, r: 1.6 }] });
// Dalganın içeriği: hangi yoldan hangi robotlar gelir.
export function plan(g, Q, n) {
  const R = Q.rules, hard = Q.no * WAVES * .45, N = Math.round(R.count + R.more * (n + hard)), lanes = [1, 0, 2].sort(() => g.valeRnd() - .5), use = lanes.slice(0, n < 2 ? 1 : n < 5 ? 2 : 3), L = []; for (let i = 0; i < N; i++) { const kind = n >= 3 && i % 6 === 5 || n === WAVES - 1 && i % 5 === 2 ? 'dev' : n >= 2 && i % 3 === 1 ? 'hizli' : 'ufak'; L.push({ kind, lane: use[i % use.length], at: i * Math.max(.7, 1.9 - .1 * n) }); } return { L, use };
}
function deal(g, Q) {
  Q.M = map(Q.no); Q.wave = 0; Q.bank = Q.rules.bank; Q.drops = []; Q.balls = []; Q.win = 0; Q.lost = 0; Q.rest = REST + 5; Q.time = 0; Q.next = plan(g, Q, 0); Q.queue = []; Q.men = [Q.me]; Object.assign(Q.me, { x: -46, z: 2, a: 0, vx: 0, vz: 0, hp: 3, wet: 0, inv: 1.5, car: null }); Q.cars = [{ team: 1, x: -50, z: -4, y: rise(Q.M, -50, -4), a: 0, v: 0, vx: 0, vz: 0 }];
  Q.spots = SPOTS.map(([x, z], i) => ({ x, z, i, lane: Math.floor(i / 4), dev: null, sign: { kind: 'yer', x, z, r: 1.7, w: .16, c: '#ffffff', alpha: .55 } })); Q.props = [...Q.spots.map(s => s.sign), { kind: 'kapi', x: 53, z: 0, a: 0 }, { kind: 'us', x: -57, z: 0, team: 1, a: 0 }]; Q.lamps = [[-52, -7], [-52, 7], [-62, 0]].map(([x, z]) => ({ kind: 'fener', team: 0, x, z, lit: 1, owner: 1 })); Q.props.push(...Q.lamps);
}
// Makine kurar ya da güçlendirir. Dönen değer olup olmadığını söyler.
export function build(g, Q, s, what) {
  if (what === 'yukselt') { const d = s.dev, c = d && MORE[d.kind][d.level - 1]; if (c == null || !d || Q.bank < c) return false; Q.bank -= c; d.level++; d.at = Q.t; } else { if (s.dev || !COST[what] || Q.bank < COST[what]) return false; Q.bank -= COST[what]; s.sign.hide = true; s.dev = { kind: what, x: s.x, z: s.z, level: 1, at: Q.t, wait: 0, lane: s.lane }; Q.props.push(s.dev); }
  const d = s.dev; d.reach = POWER[d.kind].reach[d.level - 1]; return true;
}
const spot = Q => Q.spots.map(s => [far(s, Q.me), s]).filter(([d]) => d < (Q.me.car ? NEAR + 1.4 : NEAR)).sort((a, b) => a[0] - b[0])[0]?.[1] || null;
const send = (Q, q) => { const k = KIND[q.kind], hp = k.hp + (q.kind === 'hizli' ? 0 : Q.rules.hp) + Math.floor(Q.no * (q.kind === 'dev' ? 2 : .6)), o = robot(2, 58, (hash(Q.t * 7) - .5) * 3, { hp, full: hp, sore: true, big: k.big, kind: q.kind, lane: q.lane, step2: 1, no: Q.t, side0: (hash(Q.t * 3) - .5) * 1.8, pace: (Q.rules.pace + .12 * Q.no) * k.pace, cool: 3 }); Q.men.push(o); };
// Yolda n metre geri: trambolinin fırlattığı yer. Bir robot en çok iki, güçlü trambolinle üç dört kez fırlar; yoksa dalga hiç bitmezdi.
function behind(o, n) { const P = LANES[o.lane]; let i = o.step2, x = o.x, z = o.z; while (i > 0) { const [a, b] = P[i - 1], d = Math.hypot(a - x, b - z); if (d >= n) return { x: x + (a - x) / d * n, z: z + (b - z) / d * n, i }; n -= d; x = a; z = b; i--; } return { x, z, i: 1 }; }
const R = {
  map, begin(Q) { Q.me = robot(1, -46, 2, { hp: 3, full: 3, home: { x: -50, z: 0 } }); deal(this, Q); this.valeSay(Q, T.vale.wardenGoal, '#ffcb2e', 4.5); },
  buttons(Q) {
    const s = spot(Q), d = s?.dev, L = [this.valeCarButton(Q)]; if (d) { const c = MORE[d.kind][d.level - 1]; L.push({ id: 'yukselt', icon: 'yukselt', n: c ?? '✓', off: c == null || Q.bank < c, c: '#7a4be0', t: T.vale.upgrade }); } else for (const [k, c] of [['fiskiye', '#1b86d6'], ['kopuk', '#13a08c'], ['yay', '#e0487c']]) L.push({ id: k, icon: k, n: COST[k], off: !s || Q.bank < COST[k], c, t: T.vale[k] }); return L;
  },
  press(Q, id) { const s = spot(Q); if (!s) { if (!(Q.told > Q.t)) { Q.told = Q.t + 2; this.valeSay(Q, T.vale.goSpot, '#fff', 1.8); } return; } if (!build(this, Q, s, id)) { this.say('tick'); return; } const p = this.valePoint(s.x, rise(Q.M, s.x, s.z) + 1.5, s.z); this.gain(1, p.x, p.y); if (p.on) this.burst(p.x, p.y, '#ffcb2e', 24); const tone = id === 'yukselt' ? 'level' : 'star'; this.say(tone); Q.built = (Q.built || 0) + 1; },
  // Islanan mor robot kaçar, pilleri yola düşer.
  soaked(Q, o, by) { if (o.team !== 2) return; const k = KIND[o.kind], p = this.valePoint(o.x, o.y + 2, o.z), n = k.pay; o.wet = 1.5; for (let i = 0; i < n; i++) { const a = i * TAU / n + o.x, d = n > 1 ? .8 : 0; Q.drops.push({ x: o.x + Math.cos(a) * d, z: o.z + Math.sin(a) * d, till: Q.t + 30 }); } this.gain(k.worth, p.on ? p.x : this.W * .5, p.on ? p.y : this.U * .3); if (by === Q.me) this.streak(p.x, p.y); this.say('pop', p.on ? .8 : .4); },
  back(Q, o) { if (o === Q.me) return false; o.gone = true; return true; },
  step(Q, h) {
    const me = Q.me; if (Q.win > 0) { Q.win -= h; for (const o of Q.men) { o.vx *= .9; o.vz *= .9; } if (Q.win <= 0) { Q.no++; this.level = Q.no + 1; deal(this, Q); Q.look = { x: me.x, y: rise(Q.M, me.x, me.z), z: me.z }; Q.cam.a = 0; this.valeSay(Q, fill(T.level, { n: Q.no + 1 }), '#ffcb2e'); this.say('go'); } return; }
    Q.men = Q.men.filter(o => !o.gone); const foes = Q.men.filter(o => o !== me);
    // Dalgalar: önce hazırlık, sonra robotlar sırayla yola çıkar.
    if (!Q.queue.length && !foes.length) { if (Q.running) { Q.running = false; Q.wave++; this.gain(5, this.W / 2, this.U * .36); this.say('cheer', .7); const n = Q.drops.length; Q.bank += n; Q.drops = []; if (Q.wave >= WAVES) { Q.win = 3.4; this.gain(25, this.W / 2, this.U * .42); this.valeSay(Q, T.vale.win, '#ffcb2e', 3); this.say('cheer'); this.burst(this.W / 2, this.H * .4, '#ffcb2e', 60); return; } this.valeSay(Q, T.vale.waveDone, '#7dff9b', 2.2); Q.next = plan(this, Q, Q.wave); Q.rest = REST; } Q.rest -= h; if (Q.rest <= 0) { Q.queue = Q.next.L.slice(); Q.running = true; Q.time = 0; this.valeSay(Q, fill(T.vale.wave, { n: Q.wave + 1 }), '#d9b6ff', 2); this.say('whoosh'); } } else { Q.time += h; while (Q.queue.length && Q.queue[0].at <= Q.time) send(Q, Q.queue.shift()); }
    for (const p of Q.spots) p.sign.glow = spot(Q) === p;
    // Makineler.
    for (const s of Q.spots) {
      const d = s.dev; if (!d) continue; d.wait = Math.max(0, d.wait - h); d.on = d.kind === 'fiskiye' && foes.some(o => awake(o) && far(o, d) < d.reach + 1); if (d.wait > 0 || d.kind === 'kopuk') continue; const o = foes.filter(o => awake(o) && !o.fly && far(o, d) < d.reach && !(d.kind === 'yay' && o.flown > d.level)).sort((a, b) => b.step2 - a.step2 || far(a, d) - far(b, d))[0]; if (!o) continue; const P = POWER[d.kind], i = d.level - 1; d.wait = P.wait[i];
      if (d.kind === 'fiskiye') { this.valeHurt(Q, o, null, R); Q.splashes = [...(Q.splashes || []).slice(-6), { x: o.x, y: o.y + .6, z: o.z, at: Q.t, team: 1 }]; if (far(o, me) < 20) this.say('splash', .3); } else { const to = behind(o, P.back[i] * (o.kind === 'dev' ? .55 : 1)); o.flown = (o.flown || 0) + 1; o.fly = { x: o.x, z: o.z, to, t: 0, T: 1.1 }; d.hit = Q.t; if (far(o, me) < 26) this.say('flap', .8); }
    }
    for (const o of foes) {
      if (!awake(o)) continue; if (o.fly) { const f = o.fly; f.t += h; const k = Math.min(1, f.t / f.T); o.x = f.x + (f.to.x - f.x) * k; o.z = f.z + (f.to.z - f.z) * k; o.hop = 5 * 4 * k * (1 - k) * .7; o.spin = k * TAU; o.y = rise(Q.M, o.x, o.z); if (k >= 1) { o.fly = null; o.hop = o.spin = 0; o.step2 = f.to.i; o.best = null; } continue; }
      let slow = 1; for (const s of Q.spots) if (s.dev?.kind === 'kopuk' && far(o, s) < s.dev.reach) slow = Math.min(slow, POWER.kopuk.slow[s.dev.level - 1]); o.slow = slow; const P = LANES[o.lane], q = P[o.step2], last = o.step2 === P.length - 1, n = P[o.step2 - 1], l = Math.hypot(q[0] - n[0], q[1] - n[1]) || 1, x = q[0] - (q[1] - n[1]) / l * o.side0, z = q[1] + (q[0] - n[0]) / l * o.side0; const left = go(Q, o, h, x, z, o.pace); if (left < 1.6 && !last) { o.step2++; o.best = null; }
      // Bir yere takılan robot bekletmez: beş saniye yol alamazsa sıradaki dönemece geçer.
      else if (!(left > (o.best ?? 1e9) - .4)) { o.best = left; o.late = 0; } else if ((o.late = (o.late || 0) + h * slow) > 5) { o.x = x; o.z = z; o.late = 0; o.best = null; }
      if (o.x < -50) { o.gone = true; const m = Q.lamps.find(p => p.owner); if (m && this.def.lives) { m.owner = 0; m.lit = 0; } this.valeSay(Q, T.vale.gotIn, '#ffb3c0', 2); this.shake = .3; if (this.def.lives) this.lose(1.4); else { this.say('miss'); Q.bank = Math.max(0, Q.bank - 3); } if (this.ending > 0) return; continue; }
      // Beşinci dalgadan sonra yanından geçtikleri oyuncuya balon atarlar.
      if (Q.wave + Q.no * WAVES >= 4 && !this.def.calm && o.kind === 'ufak') this.valeGuard(Q, o, 8, 4.5, 2.6);
    }
    // Piller yürüyünce ya da kamyonetle geçince toplanır.
    if (awake(me)) Q.drops = Q.drops.filter(d => { if (far(d, me) > (me.car ? 3.4 : 2.1)) return true; Q.bank++; this.say('catch', .6); return false; });
  },
  dots(x, Q, at, z) {
    // Sıradaki dalganın yolu yanıp söner.
    const on = !Q.running, M = on ? Q.next.use : [...new Set(Q.queue.map(q => q.lane))]; x.save(); x.globalAlpha = .55 + .4 * Math.sin(Q.t * 6); x.strokeStyle = '#a04dff'; x.lineWidth = z * .007; for (const i of M) { x.beginPath(); LANES[i].forEach(([a, b], j) => x[j ? 'lineTo' : 'moveTo'](...at({ x: a, z: b }))); x.stroke(); } x.restore();
    for (const s of Q.spots) { const [a, b] = at(s); if (s.dev) this.valeIcon(x, s.dev.kind, a, b, z * .015); else { x.fillStyle = '#fff'; x.strokeStyle = '#1c1430'; x.lineWidth = z * .003; x.beginPath(); x.arc(a, b, z * .0062, 0, TAU); x.stroke(); x.fill(); } } const [a, b] = at({ x: -57, z: 0 }); this.valeIcon(x, 'ev', a, b, z * .017);
  },
  top(x, Q) {
    const { U, W, H } = this, tall = H > W, Y = U * (tall ? .385 : .075), r = U * .034, w = U * .2, mid = this.valeMid(); for (const i of [-1, 1]) { const X = mid + i * w * .56; x.fillStyle = '#0d0a16a0'; x.beginPath(); x.roundRect(X - w / 2, Y - r * 1.2, w, r * 2.4, r); x.fill(); } this.valeIcon(x, 'pil', mid - w * .86, Y, r * .85); this.valeWord(x, Q.bank, mid - w * .45, Y + r * .08, r * 1.6); this.valeWord(x, fill(T.vale.waves, { n: Math.min(WAVES, Q.wave + 1), of: WAVES }), mid + w * .56, Y + r * .06, r * 1.15, '#ffcb2e', 'center', w * .88); if (!Q.running && Q.rest > 0 && !(Q.win > 0)) this.valeWord(x, fill(T.vale.soon, { n: Math.ceil(Q.rest) }), mid, Y + r * 2.2, r * 1.15, '#d9b6ff');
    const me = Q.me, s = spot(Q), foe = Q.men.filter(o => o !== me && awake(o)).sort((a, b) => a.x - b.x)[0]; if (foe && foe.x < 6 && far(foe, me) > 12) this.valeMark(x, foe, 'savun', '#a04dff', 3); else if (!s && Q.bank >= 4) { const L = Q.running ? null : Q.next.use, b = Q.spots.filter(p => !p.dev && (!L || L.includes(p.lane))).sort((a, b) => far(a, me) - far(b, me))[0]; if (b) this.valeMark(x, b, 'fiskiye', '#1b86d6', 2.6); }
  },
  flat(x, Q, add, ball) { for (const p of Q.props) if (p.hide) continue; else if (p.kind === 'yer') add(p, q => { x.strokeStyle = '#fff'; x.lineWidth = Math.max(2, q.s * .12); x.beginPath(); x.ellipse(q.x, q.y, q.s * 1.6, q.s * .5, 0, 0, TAU); x.stroke(); }); else if (p.level) add(p, q => this.valeIcon(x, p.kind, q.x, q.y - q.s * .9, q.s * 1.1)); else if (p.kind === 'fener') add(p, q => ball(p.owner ? '#ffd66a' : '#6b6580', .7, 4)(q)); },
};
enter('warden', R, RULES);
// Testteki yapay bekçi: sıradaki yola makine kurar, dalgada en öndeki robota koşar, düşen pilleri toplar.
export function advise(g, skill = 1) {
  const Q = g.vale_; if (!Q) return { dir: null, acts: [] }; const me = Q.me, acts = [], foes = Q.men.filter(o => o !== me && awake(o)).sort((a, b) => a.x - b.x), near = foes[0], s = spot(Q); if (g.valeFoe(Q, me, 12, 3.2) && hash(Math.floor(Q.t * 2)) < .75 * skill) acts.push('at');
  const use = Q.running ? [...new Set(foes.map(o => o.lane))] : Q.next.use, wish = p => { const L = Q.spots.filter(q => q.lane === p.lane && q.dev).map(q => q.dev.kind); return p.dev ? 'yukselt' : L.filter(k => k === 'fiskiye').length < 2 ? 'fiskiye' : !L.includes('kopuk') ? 'kopuk' : !L.includes('yay') ? 'yay' : 'fiskiye'; }, cost = p => p.dev ? MORE[p.dev.kind][p.dev.level - 1] ?? 99 : COST[wish(p)]; if (s && Q.bank >= cost(s) && (use.includes(s.lane) || !Q.running)) acts.push(wish(s));
  const site = Q.spots.filter(p => use.includes(p.lane) && Q.bank >= cost(p)).sort((a, b) => far(a, me) - far(b, me) + (a.dev ? 12 : 0) - (b.dev ? 12 : 0))[0], drop = Q.drops.slice().sort((a, b) => far(a, me) - far(b, me))[0]; let to = near && near.x < -8 ? near : site && (!near || far(site, me) < 26) ? site : near && near.x < 20 && far(near, me) > 7 ? near : drop || near || { x: -36, z: 0 }; if (near && to === near && far(near, me) < 5) to = { x: me.x - 3, z: me.z }; return { dir: g.valeSteer(Q, to.x, to.z), acts };
}
