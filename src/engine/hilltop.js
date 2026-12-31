// Işık Tepeleri: iki robot takımı vadideki beş tepenin fenerini kendi rengine çevirmeye çalışır. Yanan her fener takımına puan getirir; NEED puana önce ulaşan kazanır.
// Oyuncu takımın kaptanıdır: arkadaşlarına "beni izle", "yayıl" ya da "savun" der, su balonuyla rakibi ıslatır, kamyonetle arkadaşlarını tepeden tepeye taşır.
// Klasik ve usta: üç can. Islanınca ya da maç kaybedilince bir can gider. Sakin: can yok, 240 saniye. Ortak kurallar vale.js, görüntü vale3d.js içindedir.
import { GAMES, SPRITES } from './games.js';
import { T, TAU, TEAM, WALK, awake, clamp, enter, far, fill, go, hash, rise, robot, valley } from './vale.js';
export const NEED = 100, RING = 5.5, RATE = .36, ORDERS = ['yayil', 'izle', 'savun'];   // RATE: yanan bir fenerin saniyede verdiği puan
// wait: rakibin iki balonu arasındaki süre. miss: atışının sapması (metre). pace: hızı. wise: takımının ne sıklıkla doğru tepeyi seçtiği. Her maçta biraz zorlaşır.
export const RULES = { klasik: { wait: 3, miss: 2.6, pace: 4.5, wise: .45 }, sakin: { wait: 4.5, miss: 3.6, pace: 3.9, wise: .3 }, usta: { wait: 2.1, miss: 1.7, pace: 5.2, wise: .8 } };
GAMES.push({ id: 'hilltop', icon: 'isik-tepesi', lives: 3, plain: true, ownEnd: true, vale: true, yatay: true, load: root => import('./vale3d.js').then(m => m.open(root)), art: [], modes: [{ id: 'klasik', stars: [60, 160, 340] }, { id: 'sakin', how: 'hilltopCalm', def: { lives: 0, time: 240, calm: true }, stars: [50, 120, 200] }, { id: 'usta', how: 'hilltopPro', stars: [70, 190, 400] }] });
SPRITES.push('isik-tepesi');
const A = [-62, 0], B = [62, 0], C = [0, 0], N1 = [-29, -25], N2 = [29, -27], S1 = [-29, 27], S2 = [29, 25], J1 = [-44, 2], J2 = [44, -2], TOPS = [C, N1, N2, S1, S2];
const map = no => valley({ HX: 74, HZ: 46, seed: 3 + no % 4 * 1.7, roads: [[A, J1, [-22, 3], C, [22, -3], J2, B], [J1, [-42, -14], N1, [-12, -33], [10, -34], N2, [43, -16], J2], [J1, [-42, 15], S1, [-10, 34], [12, 33], S2, [43, 14], J2], [N1, [-13, -13], C, [13, 13], S2], [S1, [-13, 14], C, [14, -14], N2]], mounds: TOPS.map(([x, z], i) => ({ x, z, r: i ? 9 : 11, h: i ? 4.2 : 6 })), keep: [{ x: -64, z: 0, r: 11, flat: .6 }, { x: 64, z: 0, r: 11, flat: .6 }], homes: [{ x: -69, z: -12, a: .4, c: 1 }, { x: -70, z: 13, a: -.3, c: 1 }, { x: 69, z: -13, a: 2.8, c: 2 }, { x: 70, z: 12, a: 3.5, c: 2 }, { x: 2, z: -41, a: 1.6, c: 0 }, { x: -4, z: 42, a: -1.6, c: 0 }], rocks: [{ x: -52, z: 30, r: 1.6 }, { x: 52, z: -33, r: 1.8 }, { x: 0, z: 22, r: 1.4 }, { x: 1, z: -22, r: 1.5 }] });
const hard = (g, Q) => { const R = Q.rules, k = Math.min(1, Q.no * .16); return { wait: R.wait * (1 - .3 * k), miss: R.miss * (1 - .35 * k), pace: R.pace + .6 * k, wise: Math.min(.95, R.wise + .35 * k) }; };
// Takımın robotlarını tepelere dağıtır: en yakın, henüz yanmayan ya da saldırı altındaki tepeye gidilir; bir tepeye en çok iki robot. wise düşükse bazen yanlış tepe seçilir.
function spread(g, Q, team, L, wise) {
  const mine = team === 1 ? 1 : -1, n = Q.hills.map(() => 0); for (const o of L) { let best = null, v = -1e9; Q.hills.forEach((t, i) => { const own = t.owner === team, risk = Q.men.some(q => q.team !== team && awake(q) && far(q, t) < RING + 3), need = own ? risk ? 26 : t.k * mine < .98 ? 12 : 0 : t.owner ? 30 : 34; const s = need - far(o, t) * .55 - n[i] * 17 + (g.valeRnd() > wise ? g.valeRnd() * 40 : 0) + (o.at === i ? 5 : 0); if (s > v) { v = s; best = i; } }); o.at = best; n[best]++; }
}
function deal(g, Q) {
  const M = Q.M; Q.hills = TOPS.map(([x, z]) => ({ x, z, y: rise(M, x, z), k: 0, owner: 0 })); Q.sum = [0, 0, 0]; Q.men = [Q.me, ...[0, 1, 2, 3].map(i => robot(1, -60 + i % 2 * 2.5, -4 + i * 2.7, { pace: 5, no: i })), ...[0, 1, 2, 3, 4].map(i => robot(2, 60 - i % 2 * 2.5, -5 + i * 2.5, { no: i }))]; Object.assign(Q.me, { x: -57, z: 0, a: 0, vx: 0, vz: 0, hp: 3, wet: 0, inv: 1.5, car: null }); Q.cars = [{ team: 1, x: -58, z: 6.5, y: rise(M, -58, 6.5), a: 0, v: 0, vx: 0, vz: 0 }]; Q.props = [...Q.hills.map(t => ({ kind: 'fener', x: t.x, z: t.z, t })), { kind: 'us', x: -63, z: 0, team: 1, a: 0 }, { kind: 'us', x: 63, z: 0, team: 2, a: Math.PI }]; Q.balls = []; Q.win = 0; Q.lost = 0; Q.plan = 0;
}
const R = {
  map, begin(Q) { Q.me = robot(1, -57, 0, { hp: 3, full: 3, home: { x: -60, z: 0 } }); Q.order = 0; deal(this, Q); this.valeSay(Q, T.vale.hillGoal, '#ffcb2e', 4.5); },
  buttons(Q) { const k = ORDERS[Q.order]; return [{ id: 'emir', icon: k, c: '#16a5b8', t: T.vale[k] }, this.valeCarButton(Q)]; },
  press(Q, id) { if (id !== 'emir') return; Q.order = (Q.order + 1) % 3; Q.plan = 0; this.say('tick'); this.valeSay(Q, T.vale[ORDERS[Q.order] + 'Say'], '#8ff4ff', 1.8); },
  soaked(Q, o, by) { o.rides = false; if (by === Q.me && o.team === 2) { const p = this.valePoint(o.x, o.y + 2, o.z); this.gain(3, p.x, p.y); this.streak(p.x, p.y); this.say('pop'); } if (o === Q.me) for (const q of Q.men) q.rides = false; },
  step(Q, h) {
    const H = hard(this, Q), me = Q.me; if (Q.win > 0) { Q.win -= h; for (const o of Q.men) { o.vx *= .9; o.vz *= .9; } if (Q.win <= 0 && !(this.ending > 0)) { if (!Q.lost) { Q.no++; this.level = Q.no + 1; Q.M = map(Q.no); } deal(this, Q); Q.look = { x: me.x, y: rise(Q.M, me.x, me.z), z: me.z }; Q.cam.a = 0; this.valeSay(Q, fill(T.level, { n: Q.no + 1 }), '#ffcb2e'); this.say('go'); } return; }
    // Fenerler: çevresinde kim çoksa ona döner.
    for (const t of Q.hills) {
      const near = [0, 0, 0]; for (const o of Q.men) if (awake(o) && Math.hypot(o.x - t.x, o.z - t.z) < RING) near[o.team]++; t.near = near; const d = clamp(near[1] - near[2], -3, 3); t.pull = d; if (d) t.k = clamp(t.k + d * h * .17, -1, 1); else if (!near[1] && t.owner) t.k += ((t.owner === 1 ? 1 : -1) - t.k) * h * .3; else if (!near[1] && !near[2]) t.k -= Math.sign(t.k) * Math.min(Math.abs(t.k), h * .06);
      const was = t.owner, now = t.k >= .999 ? 1 : t.k <= -.999 ? 2 : was === 1 && t.k < 0 || was === 2 && t.k > 0 ? 0 : was; if (now === was) continue; t.owner = now; t.at = Q.t; const p = this.valePoint(t.x, t.y + 4, t.z); if (now === 1) { const here = far(me, t) < RING + 1; this.gain(here ? 5 : 2, p.on ? p.x : this.W / 2, p.on ? p.y : this.U * .3); if (p.on) this.burst(p.x, p.y, TEAM[1], 34); this.say(here ? 'star' : 'catch'); if (here) Q.took = (Q.took || 0) + 1; } else if (now === 2) this.say('miss', .6); if (was === 1 && now !== 1) this.valeSay(Q, T.vale.hillLost, '#d9b6ff', 1.8);
    }
    for (const t of Q.hills) if (t.owner) Q.sum[t.owner] += RATE * h; for (const k of [1, 2]) if (Q.sum[k] >= NEED && !(Q.win > 0)) { Q.sum[k] = NEED; Q.win = 3; Q.lost = k === 2; if (k === 1) { this.gain(20 + Math.round((NEED - Q.sum[2]) / 5), this.W / 2, this.U * .42); this.valeSay(Q, T.vale.win, '#ffcb2e', 3); this.say('cheer'); this.say('level'); this.burst(this.W / 2, this.H * .4, '#ffcb2e', 60); } else { this.valeSay(Q, T.vale.lost, '#d9b6ff', 3); if (this.def.lives) this.lose(1.4); else this.say('miss'); } return; }
    Q.plan -= h; const L1 = Q.men.filter(o => o.team === 1 && o !== me && awake(o)), L2 = Q.men.filter(o => o.team === 2 && awake(o)), order = ORDERS[Q.order]; if (Q.plan <= 0) {
      Q.plan = 1.6; spread(this, Q, 2, L2, H.wise); if (order === 'yayil') spread(this, Q, 1, L1, .75); else if (order === 'savun') { const own = Q.hills.map((t, i) => [t, i]).filter(([t]) => t.owner === 1); L1.forEach((o, i) => { o.at = own.length ? own.map(([t, j]) => [far(o, t) + 30 * L1.slice(0, i).filter(q => q.at === j).length, j]).sort((a, b) => a[0] - b[0])[0][1] : null; }); if (!own.length) spread(this, Q, 1, L1, .75); } else for (const o of L1) o.at = null; }
    let seat = 0; for (const o of Q.men) {
      if (o === me || !awake(o)) continue; const foe = o.team === 2; let v = foe ? H.pace : o.pace, x, z;
      if (!foe && order === 'izle') {
        // Kaptanın iki yanında yürürler; kamyonetin yanındaysa arkasına atlarlar.
        if (me.car && (o.rides || far(o, me) < 5.5) && seat < 3) { const s = seat++, c = Math.cos(me.car.a), n = Math.sin(me.car.a), b = 1.15 + (s === 2 ? .5 : 0), w = s === 2 ? 0 : s ? .45 : -.45; if (!o.rides) this.say('pop', .5); o.rides = true; o.seat = s; o.x = me.x - c * b - n * w; o.z = me.z - n * b + c * w; o.y = me.y; o.a = me.car.a; o.vx = o.vz = 0; this.valeGuard(Q, o, 11, 2.4, 1.6); continue; }
        const a = me.a + (o.no % 2 ? 1 : -1) * (o.no > 1 ? 1.75 : .95), d = o.no > 1 ? 2.4 : 3.4; x = me.x + Math.cos(a) * d; z = me.z + Math.sin(a) * d; v = Math.min(WALK * 1.08, 3 + far(o, { x, z }) * 1.6); if (far(o, { x, z }) > 14) v = WALK * 1.25;
      } else { const t = Q.hills[o.at ?? 0], a = o.no * TAU / 5 + Math.sin(Q.t * .3 + o.no * 2) * .9, d = 2.4 + hash(o.no + o.team) * 1.8; x = t.x + Math.cos(a) * d; z = t.z + Math.sin(a) * d; }
      if (o.rides) { o.rides = false; o.x += Math.sin(o.a) * 2; o.z -= Math.cos(o.a) * 2; } go(Q, o, h, x, z, v); const q = this.valeGuard(Q, o, foe ? 10.5 : 11, foe ? H.wait : 2.6, foe ? H.miss : 2); if (q && Math.hypot(o.vx, o.vz) < 1) o.a = Math.atan2(q.z - o.z, q.x - o.x);
    }
  },
  dots(x, Q, at, z) { for (const t of Q.hills) { const [a, b] = at(t), r = z * .0155; x.fillStyle = '#1c1430'; x.beginPath(); x.arc(a, b, r * 1.25, 0, TAU); x.fill(); x.fillStyle = '#e9e2f5'; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.fillStyle = TEAM[t.k > 0 ? 1 : 2]; x.beginPath(); x.moveTo(a, b); x.arc(a, b, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.abs(t.k)); x.fill(); } },
  top(x, Q) {
    this.valeScore(x, Q.sum[1], Q.sum[2], T.vale.first.replace('{n}', NEED), NEED); const me = Q.me, t = Q.hills.find(t => far(t, me) < RING + 1); if (t && t.owner !== 1) this.valeMark(x, t, 'fener', t.k > 0 ? TEAM[1] : '#6b5a86', 6.2); else { const n = Q.hills.filter(t => t.owner !== 1).sort((a, b) => far(a, me) - far(b, me))[0]; if (n) this.valeMark(x, n, 'fener', n.owner === 2 ? TEAM[2] : '#6b5a86', 6.2); }
    // Feneri çevirirken ne kadar kaldığı.
    if (t && t.owner !== 1) { const { U, W, H } = this, w = U * .3, y = H * .74, X = W / 2 - w / 2; x.fillStyle = '#0d0a16b0'; x.beginPath(); x.roundRect(X - U * .008, y - U * .02, w + U * .016, U * .04, U * .02); x.fill(); x.fillStyle = TEAM[t.k > 0 ? 1 : 2]; x.beginPath(); x.roundRect(X, y - U * .013, Math.max(U * .026, w * Math.abs(t.k)), U * .026, U * .013); x.fill(); }
  },
  flat(x, Q, add, ball) { for (const t of Q.hills) add(t, p => { x.fillStyle = '#7a4d2a'; x.fillRect(p.x - p.s * .15, p.y - p.s * 4.4, p.s * .3, p.s * 4.4); ball(t.owner ? TEAM[t.owner] : '#ffe9a8', .7, 4.6)(p); }); },
};
enter('hilltop', R, RULES);
// Testteki yapay kaptan: en yakın sönük fenere gider, yolda gördüğüne balon atar. Döndürdüğü touch.js valePad biçimidir.
export function advise(g, skill = 1) {
  const Q = g.vale_; if (!Q) return { dir: null, acts: [] }; const me = Q.me, acts = [], L = Q.hills.filter(t => t.owner !== 1 || t.pull < 0), t = L.sort((a, b) => far(a, me) - far(b, me))[0] || Q.hills.slice().sort((a, b) => far(a, me) - far(b, me))[0], d = far(t, me); if (g.valeFoe(Q, me, 12, 3.2) && hash(Math.floor(Q.t * 2)) < .75 * skill) acts.push('at'); const a = Q.t * .8; return { dir: g.valeSteer(Q, t.x + (d < 5 ? Math.cos(a) * 3 : 0), t.z + (d < 5 ? Math.sin(a) * 3 : 0)), acts };
}
