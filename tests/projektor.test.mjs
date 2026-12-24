// Projektörle oynama: yansıyan görüntünün bulunması ve dokunuşun anlaşılması.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homography, project, convex, findScreen, limbs, Limb, PRESS, TAP, DROP } from '../src/engine/projektor.js';

const UNIT = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }], w = 320, h = 180;
const near = (a, b, e) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < e, `${JSON.stringify(a)} ${JSON.stringify(b)}`);
// Kameranın göreceği kareler: loş oda, gürültü, projektörden çevreye sızan ışık, istenirse görüntünün önünde bir gölge.
function room(quad, { light = 150, shadow = null } = {}) {
  const inv = homography(quad.map(p => ({ x: p.x * w, y: p.y * h })), UNIT); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const shot = on => { const a = new Uint8Array(w * h), all = on(.25, .25) + on(.75, .75) + on(.25, .75) + on(.75, .25); for (let i = 0; i < a.length; i++) { const x = i % w, y = i / w | 0, q = project(inv, { x: x + .5, y: y + .5 }), inside = q.x > 0 && q.x < 1 && q.y > 0 && q.y < 1 && !(shadow && shadow(q)); a[i] = Math.min(255, 40 + rnd() * 12 + all * 4 + (inside && on(q.x, q.y) ? light : 0)); } return a; };
  return { dark: shot(() => 0), full: shot(() => 1), left: shot(x => x < .5 ? 1 : 0), top: shot((x, y) => y < .5 ? 1 : 0) };
}
const wall = [{ x: .22, y: .2 }, { x: .8, y: .26 }, { x: .77, y: .78 }, { x: .25, y: .7 }];

test('perspektif dönüşümü köşeleri ve ortayı doğru taşır', () => {
  const m = homography(UNIT, wall), back = homography(wall, UNIT); UNIT.forEach((p, i) => near(project(m, p), wall[i], 1e-9)); near(project(back, project(m, { x: .3, y: .8 })), { x: .3, y: .8 }, 1e-9);
  assert.equal(homography([UNIT[0], UNIT[0], UNIT[2], UNIT[3]], UNIT), null); assert.ok(convex(wall)); assert.ok(!convex([wall[0], wall[2], wall[1], wall[3]]));
});
test('yansıyan görüntünün köşeleri bulunur, kamera ters, yan ya da aynalı dursa da sıra doğrudur', () => {
  const turn = [q => q, q => q.map(p => ({ x: 1 - p.x, y: 1 - p.y })), q => q.map(p => ({ x: 1 - p.x, y: p.y })), () => [{ x: .7, y: .15 }, { x: .72, y: .85 }, { x: .3, y: .8 }, { x: .33, y: .2 }]];
  for (const f of turn) { const q = f(wall), got = findScreen(room(q), w, h); assert.ok(got); got.forEach((p, i) => near(p, q[i], .012)); }
});
test('sönük projektörde de bulunur, projektör kapalıyken ya da oda çok aydınlıkken yanlış köşe verilmez', () => {
  findScreen(room(wall, { light: 40 }), w, h).forEach((p, i) => near(p, wall[i], .015)); assert.equal(findScreen(room(wall, { light: 0 }), w, h), null);
});
test('görüntünün kenarına düşen küçük gölge köşeleri bozmaz', () => {
  findScreen(room(wall, { shadow: q => q.y > .6 && Math.abs(q.x - .5) < .1 }), w, h).forEach((p, i) => near(p, wall[i], .012));
});

const body = () => Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: 1 }));
test('duvarda kalkan el, yerde ayak sayılır; sarkan el ve görünmeyen nokta sayılmaz', () => {
  const b = body(); b[11].y = b[12].y = .3; b[23].y = b[24].y = .6; b[19].y = .2; b[20].y = .62; assert.deepEqual(limbs(b, false), [b[19], null]);
  b[31].visibility = .1; assert.deepEqual(limbs(b, true), [null, b[32]]);
});

// Otuz karelik kamerayla bir hareketi oynatır.
function play(path, ms, held) { const l = new Limb(), log = []; for (let t = 0; t <= ms; t += 33) for (const e of l.step(path(t), t, 720, held)) if (e !== 'move') log.push([e, t, Math.round(l.x)]); return log; }
const names = a => a.map(e => e[0]);
test('duran el bir kez basar ve bırakır, titreme yeni dokunuş saymaz', () => {
  const log = play(t => ({ x: 400 + Math.sin(t) * 8, y: 300 + Math.cos(t * 1.7) * 8 }), 4000); assert.deepEqual(names(log), ['down', 'up']); assert.ok(log[0][1] >= PRESS && log[0][1] < PRESS + 70); assert.ok(log[1][1] - log[0][1] < TAP + 70);
});
test('görüntünün üstünden geçen el basmaz, çıkınca haber verilir', () => assert.deepEqual(names(play(t => t < 1500 ? { x: t * .8, y: 300 } : null, 2500)), ['leave']));
test('basıp taşıyınca sürükler, durunca bırakır', () => {
  const log = play(t => ({ x: t < 400 ? 200 : Math.min(800, 200 + (t - 400) * .6), y: 300 }), 3000); assert.deepEqual(names(log), ['down', 'up']); assert.ok(Math.abs(log[0][2] - 200) < 5); assert.ok(Math.abs(log[1][2] - 800) < 40); assert.ok(log[1][1] > 1400 + DROP - 200);
});
test('aynı yere ikinci kez basmak için el önce uzaklaşır', () => {
  assert.deepEqual(names(play(t => ({ x: t > 1200 && t < 1500 ? 520 : 400, y: 300 }), 3500)), ['down', 'up', 'down', 'up']);
});
test('bir iki kare kaybolan el dokunuşu kesmez; çalgıda el durdukça basılı kalır', () => {
  assert.deepEqual(names(play(t => t > 400 && t < 550 ? null : { x: 400, y: 300 }, 800)), ['down']); assert.deepEqual(names(play(() => ({ x: 400, y: 300 }), 5000, true)), ['down']);
});
