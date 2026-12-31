// Pil Kervanı: vadideki istasyonlarda pil birikir. Oyuncu pilleri yürüyerek ya da kamyonetle kasabasına taşır ve neye harcayacağına karar verir:
// yardımcı robot kendi kendine pil taşır, kamyonet hızlanır ve daha çok yük alır, evler ise maçı kazandırır. HOUSES evi önce kuran kasaba kazanır; mor kasaba da aynı işi yapar.
// Su balonu yiyen, taşıdığı pilleri yere düşürür; düşen pili herkes alabilir. Klasik ve usta: üç can. Ortak kurallar vale.js, görüntü vale3d.js içindedir.
import { GAMES, SPRITES } from './games.js';
import { T, TAU, TEAM, awake, clamp, enter, far, fill, go, hash, rise, robot, route, valley, wall } from './vale.js';
export const HOUSES = 5, COST = { ev: [10, 14, 18, 22, 26], dost: [8, 12, 16], yukselt: [10, 16] }, HAND = 3, BED = [10, 14, 18], HUB = 10;   // HAND: elde, BED: kasada taşınan pil. HUB: harcama yapılan yer, deponun çevresi
// pace: rakip taşıyıcının hızı, bed: kamyonetinin yükü, rest: her teslimden sonraki molası, wait ve miss: balonları.
export const RULES = { klasik: { pace: 3.7, bed: 6, rest: 7, wait: 3.2, miss: 2.6 }, sakin: { pace: 3.2, bed: 5, rest: 11, wait: 9, miss: 5 }, usta: { pace: 4.5, bed: 8, rest: 3, wait: 2.2, miss: 1.7 } };
GAMES.push({ id: 'caravan', icon: 'pil-kervani', lives: 3, plain: true, ownEnd: true, vale: true, yatay: true, load: root => import('./vale3d.js').then(m => m.open(root)), art: [], modes: [{ id: 'klasik', stars: [80, 220, 450] }, { id: 'sakin', how: 'caravanCalm', def: { lives: 0, time: 240, calm: true }, stars: [50, 120, 220] }, { id: 'usta', how: 'caravanPro', stars: [90, 250, 500] }] });
SPRITES.push('pil-kervani');
const A = [-58, 0], B = [58, 0], W = [-40, 0], E = [40, 0], S = [[-25, -27], [25, -29], [-26, 28], [26, 27], [0, -12], [1, 14]];
const PLOTS = [[-66, -12], [-56, -18], [-67, 12], [-56, 19], [-46, -14]];
const map = no => valley({ HX: 74, HZ: 46, seed: 5.3 + no % 4 * 2.1, wood: 170, roads: [[A, W, S[0], [0, -36], S[1], E, B], [W, S[2], [0, 36], S[3], E], [W, [-18, -4], S[4], [20, -5], E], [[-18, -4], S[5], [20, -5]], [S[0], S[4], S[1]], [S[2], S[5], S[3]]], keep: [{ x: -58, z: 0, r: 23, flat: .7 }, { x: 58, z: 0, r: 23, flat: .7 }, ...S.map(([x, z]) => ({ x, z, r: 6 }))], homes: [{ x: 1, z: -43, a: 1.6 }, { x: -3, z: 43, a: -1.6 }], rocks: [{ x: -38, z: 34, r: 1.7 }, { x: 40, z: -35, r: 1.8 }, { x: 12, z: 0, r: 1.3 }, { x: -10, z: 3, r: 1.4 }] });
const hub = t => t.hub, capOf = (Q, o) => o.car ? o.team === 1 ? BED[Q.towns[1].fast] : Q.hard.bed : HAND, hold = o => o.car || o;
function town(Q, team) { const s = team === 1 ? 1 : -1, M = Q.M, t = { team, hub: { x: -62 * s, z: 0 }, bank: 0, built: 0, fast: 0, helpers: 0, plots: PLOTS.map(([x, z]) => ({ x: x * s, z })) }; t.homes = t.plots.map(p => ({ kind: 'ev', team, x: p.x, z: p.z, a: Math.atan2(-p.z, t.hub.x + 8 * s - p.x), k: 0 })); t.signs = t.plots.map(p => ({ kind: 'yer', x: p.x, z: p.z, r: 2.9, w: .14, c: TEAM[team], alpha: .35 })); Q.props.push({ kind: 'depo', team, x: t.hub.x, z: 0, a: 0, pile: () => t.bank, r: 5.4, w: .2, c: TEAM[team], alpha: .7 }, ...t.homes, ...t.signs); for (const dx of [-2.5, 2.5]) for (const z of [-1.9, 1.9]) wall(M, t.hub.x + dx, z, .2); return t; }
const helper = (Q, team, i) => robot(team, (team === 1 ? -55 : 55), -5 + i * 3.2, { no: i, carrier: true, pace: team === 1 ? 4.7 : Q.hard.pace });
function deal(g, Q) {
  const R = Q.rules, k = Math.min(1, Q.no * .2); Q.hard = { pace: R.pace + .8 * k, bed: R.bed + Math.round(4 * k), rest: R.rest * (1 - .45 * k), wait: R.wait * (1 - .3 * k), miss: R.miss * (1 - .3 * k) }; Q.M = map(Q.no); Q.props = []; Q.drops = []; Q.towns = [null, town(Q, 1), town(Q, 2)]; Q.spots = S.map(([x, z], i) => ({ x, z, n: 0, i, next: 1 })); Q.props.push(...Q.spots.map(s => ({ kind: 'istasyon', x: s.x, z: s.z, a: s.i })));
  Object.assign(Q.me, { x: -47, z: 3, a: 0, vx: 0, vz: 0, hp: 3, wet: 0, inv: 1.5, car: null, load: 0 }); const mine = { team: 1, x: -46, z: -2.5, a: 0, v: 0, vx: 0, vz: 0, load: 0 }, foe = { team: 2, x: 53, z: 3.5, a: Math.PI, v: 0, vx: 0, vz: 0, load: 0 }, boss = robot(2, 53, 3.5, { car: foe, no: 9, rest: 3 }); foe.driver = boss; for (const c of [mine, foe]) c.y = rise(Q.M, c.x, c.z); Q.cars = [mine, foe]; Q.men = [Q.me, boss, helper(Q, 2, 0)]; Q.towns[2].helpers = 1; Q.balls = []; Q.win = 0; Q.lost = 0; for (const s of Q.spots) for (let i = 3 + Math.floor(g.valeRnd() * 3); i > 0; i--) grow(Q, s);
}
const grow = (Q, s) => { const L = Q.drops.filter(d => d.s === s).map(d => d.i); for (let i = 0; i < 7; i++) if (!L.includes(i)) { const a = i / 7 * TAU + s.i; Q.drops.push({ x: s.x + Math.cos(a) * 1.75, z: s.z + Math.sin(a) * 1.75, s, i }); return; } };
const spill = (g, Q, o, n) => { const h = hold(o); n = Math.min(n, h.load); h.load -= n; for (let i = 0; i < n; i++) { const a = g.valeRnd() * TAU, d = 1.6 + g.valeRnd() * 1.8; Q.drops.push({ x: o.x + Math.cos(a) * d, z: o.z + Math.sin(a) * d, fresh: Q.t + .9, till: Q.t + 25 }); } };
// Harcama. Dönen değer olup olmadığını söyler.
export function buy(g, Q, team, what) {
  const t = Q.towns[team], n = what === 'ev' ? t.built : what === 'dost' ? t.helpers : t.fast, c = COST[what][n]; if (c == null || t.bank < c) return false; t.bank -= c; if (what === 'ev') { t.homes[t.built].k = 1; t.signs[t.built].hide = true; const p = t.plots[t.built++]; wall(Q.M, p.x, p.z, 3.2); for (const o of Q.men) if (far(o, p) < 3.8) { o.x = t.hub.x + (team === 1 ? 7 : -7); o.z = 3; } } else if (what === 'dost') { Q.men.push(helper(Q, team, t.helpers++)); } else { t.fast++; Q.cars[team - 1].quick = 1 + .16 * t.fast; }
  if (t.built >= HOUSES) { Q.win = 3.4; Q.lost = team === 2; } return true;
}
// Taşıyıcı robot: en yakın pile gider, dolunca depoya döner.
function carry(g, Q, o, h) {
  const t = Q.towns[o.team], cap = capOf(Q, o), full = hold(o).load >= cap; o.rest = Math.max(0, (o.rest || 0) - h); if (o.rest > 0) { if (!o.car) go(Q, o, h, t.hub.x + (o.team === 1 ? 6 : -6), -4 + o.no * 2.5, 2.5); else { o.car.v *= .9; o.car.vx = o.car.vz = 0; } return; }
  if (!full) { o.think = (o.think || 0) - h; if (!(o.want && Q.drops.includes(o.want)) && o.think <= 0) { o.think = .5; let best = null, v = 1e9; for (const d of Q.drops) { const s = far(d, o) + far(d, t.hub) * .3 + (Q.men.some(q => q !== o && q.team === o.team && q.want === d) ? 14 : 0) + (o.car && !d.s ? 9 : 0); if (s < v) { v = s; best = d; } } o.want = best && (v < 60 || !hold(o).load) ? best : null; } } const home = full || !o.want;
  if (o.car) { const to = home ? t.hub : o.want.s || o.want; g.valeAuto(Q, o, o.car, h, to); } else { const p = home ? { x: t.hub.x + (o.team === 1 ? 3.4 : -3.4), z: (o.no - 1) * 1.2 } : o.want; o.slow = hold(o).load ? .88 : 1; go(Q, o, h, p.x, p.z, o.pace); }
}
const R = {
  map, begin(Q) { Q.me = robot(1, -47, 3, { hp: 3, full: 3, home: { x: -48, z: 0 } }); deal(this, Q); this.valeSay(Q, fill(T.vale.caravanGoal, { n: HOUSES }), '#ffcb2e', 4.5); },
  buttons(Q) { const t = Q.towns[1], near = far(Q.me, t.hub) < HUB, b = (id, n, c, w) => { const p = COST[id][n]; return { id, icon: id, n: p ?? '✓', off: !near || p == null || t.bank < p, c, t: w }; }; return [this.valeCarButton(Q), b('ev', t.built, '#ff6a3d', T.vale.house), b('dost', t.helpers, '#16a5b8', T.vale.helper), b('yukselt', t.fast, '#7a4be0', T.vale.truck)]; },
  press(Q, id) {
    const t = Q.towns[1], p = this.valePoint(Q.me.x, Q.me.y + 2.4, Q.me.z); if (!COST[id]) return; if (far(Q.me, t.hub) >= HUB) { if (!(Q.told > Q.t)) { Q.told = Q.t + 2; this.valeSay(Q, T.vale.goHome, '#fff', 1.8); } return; } if (!buy(this, Q, 1, id)) { this.say('tick'); return; } const tone = id === 'ev' ? 'star' : 'level'; this.say(tone); if (id === 'ev') { this.gain(10, p.x, p.y); const q = t.plots[t.built - 1], s = this.valePoint(q.x, 2, q.z); if (s.on) this.burst(s.x, s.y, '#ffcb2e', 36); } else this.gain(3, p.x, p.y);
    if (Q.win > 0) { this.gain(25 + 5 * (HOUSES - Q.towns[2].built), this.W / 2, this.U * .42); this.valeSay(Q, T.vale.win, '#ffcb2e', 3); this.say('cheer'); this.burst(this.W / 2, this.H * .4, '#ffcb2e', 60); }
  },
  soaked(Q, o, by) { spill(this, Q, o, o.car ? Math.ceil(o.car.load / 2) : 9); o.want = null; if (o !== Q.me && o.car) o.car.v = 0; if (by === Q.me && o.team === 2) { const p = this.valePoint(o.x, o.y + 2, o.z); this.gain(3, p.x, p.y); this.streak(p.x, p.y); this.say('pop'); } },
  // Mor sürücü ıslanınca kamyonetinde kurur ve yoluna devam eder.
  back(Q, o) { if (o === Q.me || !o.car) return false; Object.assign(o, { hp: o.full, wet: 0, inv: 1.5 }); return true; },
  step(Q, h) {
    const me = Q.me; if (Q.win > 0) { Q.win -= h; for (const o of Q.men) { o.vx *= .9; o.vz *= .9; } if (Q.win <= 0 && !(this.ending > 0)) { if (!Q.lost) { Q.no++; this.level = Q.no + 1; } deal(this, Q); Q.look = { x: me.x, y: rise(Q.M, me.x, me.z), z: me.z }; Q.cam.a = 0; this.valeSay(Q, fill(T.level, { n: Q.no + 1 }), '#ffcb2e'); this.say('go'); } return; }
    for (const s of Q.spots) { s.next -= h; if (s.next <= 0) { s.next = 3.4; grow(Q, s); } } Q.drops = Q.drops.filter(d => !(d.till < Q.t));
    // Pil toplama ve teslim. Kamyonet geçtiği yerdeki pilleri kasasına alır.
    for (const o of Q.men) {
      if (!awake(o)) continue; const v = hold(o), cap = capOf(Q, o), t = Q.towns[o.team]; o.take = (o.take || 0) - h; if (v.load < cap && o.take <= 0) { const r = o.car ? 3.6 : 1.5, i = Q.drops.findIndex(d => !(d.fresh > Q.t) && far(d, o) < r); if (i >= 0) { Q.drops.splice(i, 1); v.load++; o.take = .14; if (o === me) { this.say('catch', .7); if (v.load === cap) this.valeSay(Q, T.vale.full, '#7dff9b', 1.6); } } }
      if (o === me && !o.car && o.load > 0) { const c = Q.cars[0]; if (far(c, o) < 3 && c.load < BED[Q.towns[1].fast]) { const n = Math.min(o.load, BED[Q.towns[1].fast] - c.load); c.load += n; o.load -= n; this.say('pop', .7); } }
      if (v.load > 0 && far(o, t.hub) < 6.4) { const n = v.load; v.load = 0; t.bank += n; if (o === me) { const p = this.valePoint(o.x, o.y + 2.4, o.z); this.gain(n, p.x, p.y); this.say('star', .8); if (!Q.brought) { Q.brought = 1; this.valeSay(Q, T.vale.spend, '#ffcb2e', 4); } } else if (o.team === 2) o.rest = Q.hard.rest * (o.car ? 1 : .5) * (.7 + .6 * this.valeRnd()); } }
    // Yardımcılar ve mor kasaba.
    for (const o of Q.men) { if (o === me || !awake(o)) { if (o.car && o !== me) { o.car.v *= .8; o.car.vx = o.car.vz = 0; } continue; } carry(this, Q, o, h); if (o.team === 2) { const q = this.valeGuard(Q, o, 9.5, Q.hard.wait, Q.hard.miss); if (q && !o.car && Math.hypot(o.vx, o.vz) < 1) o.a = Math.atan2(q.z - o.z, q.x - o.x); } else this.valeGuard(Q, o, 8, 3.4, 2.2); }
    // Mor kasabanın aklı: önce bir yardımcı, sonra evler; arada kamyonetini hızlandırır.
    const t = Q.towns[2]; Q.mind = (Q.mind || 0) - h; if (Q.mind <= 0) { Q.mind = 1; const want = t.helpers < 2 && t.built >= 1 ? 'dost' : t.fast < 1 && t.built >= 2 ? 'yukselt' : t.helpers < 3 && t.built >= 3 && Q.no > 0 ? 'dost' : 'ev'; if (buy(this, Q, 2, want) && want === 'ev') { if (Q.win > 0) { this.valeSay(Q, T.vale.lost, '#d9b6ff', 3); if (this.def.lives) this.lose(1.4); else this.say('miss'); } else this.valeSay(Q, fill(T.vale.rivalHouse, { n: t.built }), '#d9b6ff', 2); } }
  },
  dots(x, Q, at, z) { for (const s of Q.spots) { const [a, b] = at(s), n = Q.drops.filter(d => d.s === s).length; this.valeIcon(x, 'pil', a, b, z * (.009 + n * .0016)); } for (const k of [1, 2]) { const t = Q.towns[k], [a, b] = at(t.hub); x.fillStyle = TEAM[k]; x.strokeStyle = '#1c1430'; x.lineWidth = z * .004; x.beginPath(); x.roundRect(a - z * .012, b - z * .012, z * .024, z * .024, z * .005); x.fill(); x.stroke(); } const c = Q.cars[1], [a, b] = at(c); x.fillStyle = TEAM[2]; x.strokeStyle = '#1c1430'; x.beginPath(); x.arc(a, b, z * .008, 0, TAU); x.stroke(); x.fill(); },
  top(x, Q) {
    const { U, W, H } = this, t = Q.towns[1], me = Q.me, v = hold(me), cap = capOf(Q, me), tall = H > W; this.valeScore(x, t.built, Q.towns[2].built, fill(T.vale.houses, { n: HOUSES }), HOUSES);
    // Kasadaki pil ve taşınan yük, puanların altında.
    const Y = U * (tall ? .5 : .165), r = U * .026, w = U * .15; for (const [i, k, a] of [[-1, 'ev', t.bank], [1, 'araba', `${v.load}/${cap}`]]) { const X = W * (tall ? .7 : .5) + i * w * .56; x.fillStyle = '#0d0a1690'; x.beginPath(); x.roundRect(X - w / 2, Y - r * 1.15, w, r * 2.3, r); x.fill(); this.valeIcon(x, i > 0 && !me.car ? 'dost' : k, X - w * .32, Y, r * .75); this.valeIcon(x, 'pil', X - w * .08, Y, r * .62); this.valeWord(x, a, X + w * .2, Y + r * .08, r * 1.35, i > 0 && v.load === cap ? '#7dff9b' : '#fff', 'center', w * .42); }
    if (v.load >= cap || v.load && far(me, t.hub) < 22) this.valeMark(x, t.hub, 'ev', TEAM[1], 5); else { let b = null, q = 1e9; for (const s of Q.spots) { const n = Q.drops.filter(d => d.s === s).length, e = far(s, me) - n * 5; if (n && e < q) { q = e; b = s; } } if (b && far(b, me) > 4) this.valeMark(x, b, 'pil', '#1f9d5c', 4.4); }
  },
  flat(x, Q, add, ball) { for (const p of Q.props) if (p.kind === 'istasyon') add(p, q => ball('#9a948a', 1.2, .2)(q)); else if (p.kind === 'depo' || p.kind === 'ev' && p.k) add(p, q => this.valeIcon(x, 'ev', q.x, q.y - q.s * 1.8, q.s * 2.4)); },
};
enter('caravan', R, RULES);
// Testteki yapay oyuncu: kamyonetle toplar, dolunca döner; sırayla ev, yardımcı, kamyonet alır.
export function advise(g, skill = 1) {
  const Q = g.vale_; if (!Q) return { dir: null, acts: [] }; const me = Q.me, t = Q.towns[1], acts = [], v = hold(me), cap = capOf(Q, me); if (g.valeFoe(Q, me, 12, 3.2) && hash(Math.floor(Q.t * 2)) < .6 * skill) acts.push('at'); if (far(me, t.hub) < HUB) { const want = t.helpers < 1 && t.built >= 1 ? 'dost' : t.fast < 1 && t.built >= 2 ? 'yukselt' : 'ev'; if (t.bank >= COST[want][want === 'ev' ? t.built : want === 'dost' ? t.helpers : t.fast]) acts.push(want); }
  let to; if (!me.car) { to = Q.cars[0]; if (far(to, me) < 3.2) acts.push('araba'); } else if (v.load >= cap * (.5 + .4 * skill)) to = t.hub; else to = Q.spots.map(s => [far(s, me) + far(s, t.hub) * .4 - 7 * Q.drops.filter(d => d.s === s).length, s]).sort((a, b) => a[0] - b[0])[0][1]; if (me.car) { const c = me.car; if (c.aim !== to || !c.path) { c.aim = to; c.path = null; } } const p = me.car ? path(Q, me.car, to) : to; return { dir: g.valeSteer(Q, p.x, p.z), acts };
}
const path = (Q, c, to) => { const L = c.path ||= route(Q.M, c, to); while (L.length && Math.hypot(L[0].x - c.x, L[0].z - c.z) < 5) L.shift(); return L[0] || to; };
