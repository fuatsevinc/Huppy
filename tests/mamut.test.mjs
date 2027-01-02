// Mamut Vadisi: bölümler, ok ve mızrak, kartopu, koşan hayvan, buz zırhı, bayılma, kaldığı yerden sürme ve yapay oyuncuyla zorluk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/engine/games.js';
import { Touch } from '../src/engine/touch.js';
import { aimAt, hullOf, spotOf } from '../src/engine/mammoth.js';
import { KINDS, LANDS, LEVELS, landOf } from '../src/engine/mammoth-levels.js';
import { playTexts } from '../src/i18n/index.js';
import { LANGS } from '../src/i18n/ulkeler.js';
const MODES = [...LANDS, 'sakin'], near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const seeded = (n, f) => { const was = Math.random; let s = n * 7919 % 2147483647; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; try { return f(Math.random); } finally { Math.random = was; } };
const boxed = f => { const was = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'), m = new Map(); Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) } }); try { return f(m); } finally { if (was) Object.defineProperty(globalThis, 'localStorage', was); else delete globalThis.localStorage; } };
const start = (mode = 'vadi', { W = 390, H = 844, touch = true, n = 0 } = {}) => { const g = new Game('mammoth', W, H, null, { touch, mode }); g.wait = 0; g.mammoth_ = g.mammothStart(); if (n) { g.mammoth_.n = n; g.mammothLevel(g.mammoth_); } return g; }, run = (g, s, f) => { for (let i = 0; i < s * 30; i++) { f?.(i); g.mammoth(1 / 30, []); } };
const arrive = g => { const Q = g.mammoth_; for (const o of Q.herd) o.cool = 1e9; run(g, 9); assert.equal(Q.phase, 'oyna'); return Q; };
// Yapay oyuncu: err nişan hatası (ekranın kısa kenarına oran), lag tepki süresi, rest atışlar arası bekleme. Gerçek dokunma yolundan oynar.
function bot(mode, seed, { err = .065, lag = .3, rest = .45, W = 390, H = 844, max = 420 } = {}) {
  return seeded(seed, R => { const N = () => (R() + R() + R() - 1.5) * 1.15, g = new Game('mammoth', W, H, null, { touch: true, mode }), t = new Touch(), h = 1 / 30, U = Math.min(W, H), mem = []; g.wait = 0; let down = false, at = 0, ex = 0, ey = 0; while (!g.over && g.t < max) { const Q = g.mammoth_; if (Q) { mem.push(aimAt(g, Q, .05 + lag)); const a = mem.at(-1 - (lag / h | 0)); at += h; if (a) { if (!down && at > rest) { if (a.arm !== Q.arm) t.key(a.arm === 'ok' ? '1' : '2', true, g); ex = N() * err * U; ey = N() * err * U; at = 0; down = true; } const X = Math.min(W - 2, Math.max(2, a.x + ex)), Y = Math.min(H * .7, a.y + ey + U * .12); if (down) { if (at < h / 2) t.press(1, X, Y); else t.move(1, X, Y); if (Q.wait <= 0 && at > .45) { t.release(1, g); down = false; at = 0; } } } else if (down) { t.release(1, g); down = false; at = 0; } } g.update(h, t.hands(g, h)); } return g; });
}

test('mamut: otuz bölüm ve sakin sürüm düzgündür; her türün ölçüsü, yayını ve resmi vardır', () => {
  assert.equal(LANDS.flatMap(l => LEVELS[l]).length, 30); assert.equal(LEVELS.vadi[0].who[0], 'mamut'); for (const m of MODES) { assert.equal(LEVELS[m].length, 6); LEVELS[m].forEach((d, n) => { assert.ok(LANDS.includes(landOf(m, n))); assert.ok(d.who.length <= 3 && d.who.every(k => KINDS[k])); assert.ok(d.acts.every(a => ['top', 'kos'].includes(a))); if (d.acts.includes('top')) assert.ok(d.many <= 3); }); }
  for (const k of Object.keys(KINDS)) { const b = readFileSync(new URL(`../public/mamut/${k}.bin`, import.meta.url)), h = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); assert.ok(h.f * 3 < 80000 && b.length < 260000, k); assert.ok(near(h.tall, KINDS[k].tall) && near(h.long, KINDS[k].long), k); for (const n of ['kok', 'gogus', 'bas', 'kuyruk0']) assert.ok(h.bones.some(q => q[0] === n), k + n); assert.ok(LANDS.some(l => LEVELS[l].some(d => d.who.includes(k))), k); }
});
test('mamut: on dilde bütün yazılar var, kısa yönerge dik telefona sığar', () => {
  for (const l of LANGS) { const P = playTexts(l); assert.deepEqual(Object.keys(P.mammoth).sort(), Object.keys(KINDS).sort(), l); assert.ok(P.mammothCalm && P.touch.mammoth.length <= 50, l); assert.deepEqual(Object.keys(P.versions.mammoth).sort(), [...MODES].sort(), l); }
});
test('mamut: hayvan gelir, ekranda gezinir; parlayan yer gövdenin üstündedir ve kameraya bakar', () => {
  for (const [W, H] of [[390, 844], [360, 640], [844, 390], [1280, 720]]) for (const m of ['vadi', 'gece']) for (let n = 0; n < 6; n++) seeded(n + 3, () => { const g = start(m, { W, H, n }), Q = arrive(g); run(g, 12, () => { for (const o of Q.herd) { const p = g.mammothPoint(o.x, KINDS[o.k].tall * .5, o.z); assert.ok(p.x > -W * .12 && p.x < W * 1.12 && p.y > 0 && p.y < H * .8, `${m} ${n} ${W} ${o.k} ${p.x}`); for (const v of [o.x, o.z, o.yaw, o.phase, o.go, o.rear]) assert.ok(Number.isFinite(v)); const s = spotOf(o); if (s) { assert.ok(hullOf(o).some(h => Math.hypot(h[0] - s[0], h[1] - s[1], h[2] - s[2]) < h[3] + .35), o.k); } } }); });
});
test('mamut: ok nişan alınan yere gider, parlayan yer üç kat sayılır', () => seeded(5, () => {
  const g = start(), Q = arrive(g), o = Q.herd[0]; run(g, 1); o.s = 'kukre'; o.t = -99; o.spot = null; o.x = o.vx = o.vz = 0; o.yaw = 0; const hp = o.hp, hit = () => { const a = aimAt(g, Q, 0); Q.wait = 0; g.mammothLoose(Q, a.x, a.y, 1); for (let i = 0; i < 30 && Q.shots.length; i++) g.mammothFly(Q, 1 / 30); }; hit(); assert.equal(o.hp, hp - 1); o.spot = { n: 'alin', s: 1, t: 0 }; hit(); assert.equal(o.hp, hp - 4); assert.equal(o.spot, null); assert.equal(g.score, 4);
  Q.arm = 'mizrak'; o.s = 'kukre'; o.t = -99; hit(); assert.equal(o.hp, hp - 7); g.mammothLoose(Q, 5, 20, 1); run(g, 4); assert.equal(o.hp, hp - 7, 'boşa giden mızrak'); assert.equal(Q.chain, 0);
}));
test('mamut: buz zırhını yalnızca mızrak kırar', () => seeded(7, () => {
  const g = start('gol', { n: 1 }), Q = arrive(g), o = Q.herd[0]; assert.equal(o.ice, 2); const hp = o.hp, p = [o.x, 1, o.z]; g.mammothHit(Q, o, { arm: 'ok', v: [0, 0, -1], id: 1 }, p, true); assert.equal(o.hp, hp); assert.equal(o.ice, 2); assert.equal(aimAt(g, Q).arm, 'mizrak'); for (const i of [1, 0]) { g.mammothHit(Q, o, { arm: 'mizrak', v: [0, 0, -1], id: 2 }, p, false); assert.equal(o.ice, i); assert.equal(o.hp, hp); } g.mammothHit(Q, o, { arm: 'ok', v: [0, 0, -1], id: 3 }, p, false); assert.equal(o.hp, hp - 1);
}));
test('mamut: kartopu havada vurulur, vurulmazsa can gider', () => seeded(9, () => {
  const g = start(), Q = arrive(g), o = Q.herd[0]; g.mammothThrow(Q, o); const a = aimAt(g, Q, 0); assert.equal(a.at, 'top'); Q.wait = 0; g.mammothLoose(Q, a.x, a.y, 1); run(g, .6); assert.equal(Q.balls.length, 0); assert.equal(g.lives, 3); assert.equal(g.score, 2); g.mammothThrow(Q, o); run(g, 2.4); assert.equal(g.lives, 2); const c = start('sakin'), q = arrive(c); c.mammothThrow(q, q.herd[0]); run(c, 4); assert.ok(!c.over && !(c.ending > 0));
}));
test('mamut: koşan hayvan isabetle durur, durmazsa kampa vurur ve geri döner', () => seeded(11, () => {
  for (const stop of [true, false]) { const g = start('vadi', { n: 2 }), Q = arrive(g), o = Q.herd[0]; o.s = 'kos'; o.t = 0; o.took = 0; run(g, .8); if (stop) { g.mammothHit(Q, o, { arm: 'ok', v: [0, 0, -1], id: 1 }, [o.x, 1, o.z], true); assert.equal(o.s, 'sersem'); } run(g, 7); assert.equal(g.lives, stop ? 3 : 2); assert.ok(['gez', 'geri', 'kukre'].includes(o.s), o.s); assert.ok(o.z < -6); }
}));
test('mamut: yenilen hayvan yere yatar, gözlerini kapatır; sonra sıradaki bölüm gelir, can tazelenir', () => seeded(13, () => {
  const g = start(), Q = arrive(g), o = Q.herd[0]; g.lives = 2; g.mammothFaint(Q, o); run(g, 2.2); assert.equal(o.down, 1); assert.ok(near(o.lids, 1, .01)); assert.equal(Q.phase, 'uyudu'); assert.ok(Q.zoom > .9); assert.equal(g.lives, 3); assert.equal(g.score, 10); run(g, 3); assert.equal(Q.n, 1); assert.equal(Q.herd[0].k, 'geyik'); assert.equal(Q.zoom, 0);
  Q.n = 5; g.mammothLevel(Q); arrive(g); for (const o of Q.herd) g.mammothFaint(Q, o); run(g, 5.2); assert.ok(g.over); assert.equal(Q.phase, 'bitti'); assert.equal(g.canCatch(), false);
}));
test('mamut: canı biten oyuncu aynı bölümden sürer, hayvan biraz kolaylaşır; diyar bitince baştan başlar', () => boxed(m => seeded(15, () => {
  let g = start(), Q = g.mammoth_; const full = LEVELS.vadi[1].hp; Q.n = 0; g.score = 31; g.mammothNext(Q); assert.deepEqual(JSON.parse(m.get('mamut-vadi')), { n: 1, s: 31 }); g.score = 50; for (let i = 0; i < 3; i++) g.mammothHurt(Q); assert.ok(g.ending > 0); g = start(); Q = g.mammoth_; assert.equal(Q.n, 1); assert.equal(g.score, 31); assert.ok(Q.def.hp < full && Q.def.hp >= full * .69); for (let k = 0; k < 9; k++) { for (let i = 0; i < 3; i++) g.mammothHurt(Q); g = start(); Q = g.mammoth_; } assert.ok(Q.def.hp >= Math.floor(full * .7)); Q.n = 5; g.mammothNext(Q); assert.equal(m.has('mamut-vadi'), false); assert.equal(start('gol').mammoth_.n, 0);
})));
test('mamut: orta karar oyuncu ilk dört diyarı bitirir, son diyar daha zordur; hiçbir şey yapmayan yenilir', () => boxed(m => {
  for (const mode of ['vadi', 'gol', 'orman', 'bozkir', 'sakin']) { m.clear(); const g = bot(mode, 2); assert.equal(g.mammoth_.phase, 'bitti', `${mode}: bölüm ${g.mammoth_.n + 1}, ${g.t}`); assert.ok(g.score >= g.stars[1], `${mode} ${g.score}`); } m.clear(); { let g, n = 0; do { g = bot('gece', 20 + n); n++; } while (g.mammoth_.phase !== 'bitti' && n < 12); assert.equal(g.mammoth_.phase, 'bitti', 'gece geçilemiyor'); }
  m.clear(); { let g, n = 0; do { g = bot('vadi', 40 + n, { err: .12, lag: .45, rest: 1 }); n++; } while (g.mammoth_.phase !== 'bitti' && n < 8); assert.equal(g.mammoth_.phase, 'bitti', 'yeni başlayan vadiyi geçemiyor'); } m.clear(); { const g = new Game('mammoth', 390, 844, null, { touch: true, mode: 'vadi' }), t = new Touch(); g.wait = 0; for (let i = 0; i < 30 * 120 && !g.over; i++) g.update(1 / 30, t.hands(g, 1 / 30)); assert.ok(g.over); assert.equal(g.mammoth_.fired, 0); }
  m.clear(); assert.equal(bot('vadi', 3, { W: 844, H: 390 }).mammoth_.phase, 'bitti', 'yan ekran');
}));
// Kamera: 21 noktalı el. pinch iki parmağın arası (el boyuna oran).
const hand = (id, x, y, gap, hs = 90) => { const l = Array.from({ length: 21 }, (_, i) => ({ x: x + (i % 5 - 2) * hs * .2, y: y + hs * .3 - (i >> 2) * hs * .15 })); l[4] = { x: x - gap * hs / 2, y }; l[8] = { x: x + gap * hs / 2, y }; return { id, l, hs, c: { x, y: y + hs * .5 } }; };
test('mamut: kamerada iki elle yay çekilip bırakılır, tek elle mızrak atılır, kaybolan el ok atmaz', () => seeded(17, () => {
  const go = (g, s, h) => { for (let i = 0; i < s * 30; i++) g.mammoth(1 / 30, h); }, make = () => { const g = start('vadi', { touch: false }); arrive(g); return g; };
  { const g = make(), Q = g.mammoth_; go(g, .3, [hand(1, 190, 520, .9), hand(2, 200, 560, .15)]); assert.ok(Q.held && Q.arm === 'ok' && Q.draw < .5); go(g, .5, [hand(1, 190, 520, .9), hand(2, 210, 690, .15)]); assert.ok(Q.draw > .9, String(Q.draw)); const sy = Q.sy, loose = g.mammothLoose; let at; g.mammothLoose = function (q, x, y, k) { at = y; loose.call(this, q, x, y, k); }; go(g, .1, [hand(1, 190, 520, .9), hand(2, 212, 690, .8)]); assert.equal(Q.fired, 1); assert.ok(Math.abs(at - sy) < 15, `${at} ${sy}`); }
  { const g = make(), Q = g.mammoth_; go(g, .3, [hand(1, 190, 520, .9), hand(2, 200, 560, .15)]); go(g, .5, [hand(1, 190, 520, .9), hand(2, 210, 690, .15)]); go(g, .2, [hand(1, 190, 520, .9)]); assert.ok(Q.held, 'kısa kayıp beklenir'); go(g, .6, []); assert.equal(Q.fired, 0); assert.equal(Q.held, false); }
  { const g = make(), Q = g.mammoth_; go(g, 1, [hand(3, 180, 480, .15)]); assert.ok(Q.held && Q.arm === 'mizrak'); go(g, .1, [hand(3, 180, 480, .9)]); assert.equal(Q.fired, 1); assert.equal(Q.shots[0]?.arm ?? 'mizrak', 'mizrak'); go(g, 1, [hand(3, 180, 480, .9)]); assert.equal(Q.fired, 1); }
}));
test('mamut: kısa dokunuş ok atar, düğmeler ve klavye silah değiştirir, aşağıdan çekince sapan olur', () => seeded(19, () => {
  const g = start(), Q = arrive(g), t = new Touch(), tick = s => { for (let i = 0; i < s * 30; i++) g.mammoth(1 / 30, t.hands(g, 1 / 30)); }; t.press(1, 200, 330); tick(.07); t.release(1, g); tick(.5); assert.equal(Q.fired, 1); const b = g.mammothSpots()[1]; t.press(1, b.x, b.y); tick(.1); t.release(1, g); tick(.3); assert.equal(Q.arm, 'mizrak'); assert.equal(Q.fired, 1, 'düğme ok atmaz'); t.key('1', true, g); tick(.1); assert.equal(Q.arm, 'ok');
  t.press(1, 200, 700); tick(.1); t.move(1, 260, 820); tick(.5); assert.ok(Q.held && Q.sx < 195 && Q.draw > .9, `${Q.sx} ${Q.draw}`); t.release(1, g); tick(.1); assert.equal(Q.fired, 2); t.key('ArrowRight', true, g); const x = Q.sx; tick(.3); assert.ok(Q.sx > x);
}));
test('mamut: telefon çevrilince oyun sürer', () => seeded(21, () => { const g = start('vadi', { n: 1 }); arrive(g); g.score = 20; g.lives = 2; const o = g.turned(844, 390, {}); assert.equal(o.mammoth_.n, 1); assert.equal(o.score, 20); assert.equal(o.lives, 2); run(o, 2); assert.equal(o.mammoth_.phase, 'oyna'); }));

test('çizim inceliği cihaza uyar: yavaşta iner, hızlıda çıkar, neden çizim değilse netlik korunur', async () => {
  const { Steppe } = await import('../src/engine/mammoth3d.js'), run = (cost, secs, top = 1.5) => { const o = { scale: 1, sun: { shadow: { mapSize: { x: 2048, set(x) { this.x = x; } } } } }; let least = 1; for (let t = 0; t < secs;) { const dt = cost(o.scale); Steppe.prototype.pace.call(o, dt, top); t += dt; least = Math.min(least, o.scale); } return { o, least }; };
  const weak = run(s => .25 * s * s + .01, 20).o; assert.equal(weak.scale, .5); assert.equal(weak.sun.shadow.mapSize.x, 1024);
  assert.equal(run(() => 1 / 60, 12).o.scale, 1.5); assert.equal(run(() => 1 / 60, 12, 1).o.scale, 1);
  const cam = run(() => .05, 18); assert.equal(cam.o.scale, 1, 'el takibi yavaşlatıyorsa netlik düşmez'); assert.ok(cam.least >= .8);
  const mid = run(s => .012 + .012 * s * s, 30).o; assert.ok(mid.scale >= 1 && mid.scale < 1.5, 'pahalı incelik geri alınır ' + mid.scale); const still = { scale: 1, sun: weak.sun }; Steppe.prototype.pace.call(still, 5, 1.5); assert.equal(still.scale, 1);
});
