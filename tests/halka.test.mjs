// Şişme parkur'un çevrimiçi halkası: kurallar, iletiler, eski sunucuyla uyum ve oyunun kendisi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apart, DASH, EDGE, ground, HEAT, hello, KIND, Lap, lay, LOOP, OPEN, pack, PITCH, PRIZE, ring, rules, run as go, RUN, SLOT, slotOf, SLOTS, unpack } from '../src/net/lap.js';
import { HALF, KINDS, MOB } from '../src/net/hurdles.js';
import { FULL, SEATS, TICK } from '../src/net/field.js';
import { Link } from '../src/net/link.js';
import { WORLDS } from '../src/net/worlds.js';
import { AREA } from '../src/i18n/cevrimici.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { playTexts, texts } from '../src/i18n/index.js';
import { ONLINE_MODE } from '../src/data/online.js';
import { Game } from '../src/engine/games.js';
import { T } from '../src/i18n/oyun.js';
import '../src/engine/park.js';
import '../src/engine/park-arena.js';

const UP = -Math.PI / 2, run = (F, s, each = () => {}) => { for (let i = 0; i < s / TICK; i++) { each(i); F.step(TICK); } }, bare = () => new Lap(7919, false);
const near = (a, b, d = .02) => Math.hypot(a.x - b.x, apart(a.y, b.y)) < d;

test('ortak parkur: aynı tohum aynı parkuru kurar, her sırada üç başka engel vardır, engeller kulvara sığar', () => {
  for (let s = 0; s < 256; s++) { const T = lay(s); assert.equal(T.slots.length, SLOTS); T.slots.forEach((row, i) => { assert.equal(new Set(row.map(o => o.kind)).size, 3); assert.ok(row.filter(o => KINDS[o.kind].sea).length < 2); row.forEach((o, j) => { assert.ok(o.n >= OPEN && o.n + o.L <= SLOT, o.kind); if (i) assert.notEqual(o.kind, T.slots[i - 1][j].kind); }); }); T.cells.forEach((c, i) => { assert.equal(c.no, i); assert.equal(slotOf(c.y), Math.floor(i / 9)); assert.ok(ground(T, c.x, c.y, 0)); }); }
  assert.deepEqual(lay(7), lay(7)); assert.ok(PITCH > HALF * 2 + 2);
});
test('ortak parkur: halkanın sonu başına bağlanır, haritada da kopmaz', () => {
  assert.equal(apart(1, LOOP - 1), 2); assert.equal(apart(LOOP - 1, 1), -2); assert.equal(slotOf(-.1), 0); assert.equal(slotOf(.1), SLOTS - 1); const a = ring(0, -.01), b = ring(0, -LOOP + .01); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < .1);
  const F = bare(), p = F.join({ x: 0, y: -LOOP + 1 }); p.inv = 99; F.track.slots[SLOTS - 1].forEach(o => { o.kind = 'direk'; o.at = 0; }); p.y = -LOOP + .5; F.steer(p.id, UP); const was = p.m; for (let i = 0; i < 12; i++) { p.quiet = 0; F.step(TICK); } assert.ok(slotOf(p.y) === 0); assert.ok(p.m > was + 3 && p.m < was + 6, String(p.m));
});
test('ortak parkur: 40 kişi sığar, robotlar yer açar, dolu parkura kimse giremez', () => {
  const F = new Lap(7919); assert.equal(F.players.length, FULL); const all = Array.from({ length: FULL }, () => F.join()); assert.equal(F.people, FULL); assert.equal(F.players.length, FULL); for (const p of all) assert.ok(ground(F.track, p.x, p.y, 0));
  for (let i = FULL; i < SEATS; i++) assert.ok(F.join()); assert.equal(F.join(), null); for (let i = 0; i < SEATS; i++) F.leave(i); assert.equal(F.players.length, FULL); assert.equal(F.people, 0);
});
test('ortak parkur: tanıdığının bağlantısıyla gelen onun yanına konur', () => { const F = new Lap(7919), a = F.join(), b = F.join({ by: a.id }); assert.ok(Math.abs(apart(a.y, b.y)) < OPEN + SLOT); });
test('ortak parkur: her tohumda oynanır, yarış biter, ödül verilir, metreler sıfırlanır, herkes sayı olarak kalır', () => {
  for (const seed of [7919, 15838, 23757]) { const F = new Lap(seed), h = F.join(); h.wit = 1; let before = null; run(F, HEAT + 5, i => { if (i % 3 === 0 && h.state === 'yuru') { F.mind(h); F.steer(h.id, h.aim, i % 50 === 0); } if (!F.round) before = F.order().map(p => p.m); });
    assert.ok(before[0] > 300 && before[20] > 150, before.join()); assert.equal(F.round, 1); assert.equal(F.podium.length, 3); assert.ok(F.players.every(p => p.m < 60 && [p.x, p.y, p.h].every(Number.isFinite) && p.y <= 0 && p.y > -LOOP - .01)); assert.ok(h.got > 60, String(h.got)); assert.ok(F.players.reduce((s, p) => s + p.falls, 0) > 5); }
});
test('ortak parkur: kenardan koşan denize düşer, aynı sıranın başındaki boş yerde korumalı doğar', () => {
  const F = bare(), p = F.join({ x: EDGE - .5, y: -2 }); F.steer(p.id, 0); for (let i = 0; i < 20 && p.state === 'yuru'; i++) { p.quiet = 0; F.step(TICK); } assert.equal(p.state, 'dustu'); assert.equal(p.falls, 1); run(F, 1.45); assert.equal(p.state, 'yuru'); assert.ok(ground(F.track, p.x, p.y, F.time)); assert.ok(slotOf(p.y) === 0 && -p.y < OPEN); assert.equal(p.falls, 1);
});
test('ortak parkur: turbo iki kat hızlıdır, kısa sürer, dinlenmeden yinelenmez; turboyla çarpan devirir ve puan alır', () => {
  const T = lay(7), a = { x: 0, y: -.2, h: 0, vx: 0, vy: 0, hv: 0, inv: 99, aim: UP }, b = { ...a, turbo: true }; go(T, a, .4, .4); go(T, b, .4, .4); assert.ok(b.y < a.y * 1.4, `${a.y} ${b.y}`); assert.ok(b.rest > DASH && -b.vy > RUN * 1.5);
  const hit = o => { const F = bare(), p = F.join({ x: 0, y: -1 }), q = F.join({ x: 0, y: -3.2 }); q.inv = p.inv = 0; Object.assign(q, o); F.steer(p.id, UP, true); for (let i = 0; i < 9 && !q.down; i++) F.step(TICK); return [p, q]; };
  { const [p, q] = hit({}); assert.ok(q.down > 0 && q.by === p.id); assert.ok(p.got >= 2); } for (const o of [{ inv: 9 }, { still: 9 }]) { const [p, q] = hit(o); assert.ok(!q.down); assert.ok(p.got < 2); }
});
test('ortak parkur: devrilen denize düşerse deviren puan alır; engeli geçen üç puan, geri dönüp geçen almaz', () => {
  { const F = bare(), p = F.join({ x: 0, y: -1 }), q = F.join({ x: EDGE + 2, y: -1 }); Object.assign(q, { x: EDGE + 2, h: -.65, hv: -3, by: p.id, hit: 0 }); F.step(TICK); assert.equal(q.state, 'dustu'); assert.equal(p.got, 4); }
  const F = bare(), p = F.join({ x: 0, y: -1 }); p.inv = 99; F.away = new Map(F.track.cells.map(c => [c.no, 1e9])); const to = s => { p.y = -(s * SLOT + 1); p.h = 0; F.step(TICK); }; to(1); assert.equal(p.got, 3); to(0); to(1); assert.equal(p.got, 3); to(2); assert.equal(p.got, 6);
});
test('ortak parkur: pil bir kez alınır, bir süre sonra döner', () => {
  const F = bare(), c = F.track.cells[4], p = F.join({ x: c.x, y: c.y }); F.step(TICK); assert.ok(F.news.some(n => n.gone === 4 && n.by === p.id)); const got = p.got; F.step(TICK); assert.equal(p.got, got); p.x = -EDGE + 1; let back = 0; run(F, 10, () => { back += F.news.filter(n => n.back === 4).length; }); assert.ok(back <= 1); F.step(TICK); assert.ok(!F.away.has(4));
});
test('ortak parkur: iletiler yeri, metreyi, saati ve pilleri taşır, küçük kalır', () => {
  const F = new Lap(7919), p = F.join(); run(F, 70); const h = unpack(hello(F, p.id)), away = new Set(h.away); assert.equal(h.seed, F.seed); assert.equal(h.clock, Math.round(F.time * 1000)); assert.deepEqual([...away].sort(), [...F.away.keys()].sort()); let clk = h.clock, tick = h.clock & 65535, most = 0;
  run(F, 20, i => { if (!i) return; const b = pack(F)(p.id), m = unpack(b); most = Math.max(most, b.length); clk += (m.ms - tick) & 65535; tick = m.ms; for (const g of m.gone) away.add(g.no); for (const n of m.back) away.delete(n); assert.ok(Math.abs(clk / 1000 - F.time) < .01); }); const m = unpack(pack(F)(p.id)); for (const g of m.gone) away.add(g.no); for (const n of m.back) away.delete(n); assert.deepEqual([...away].sort(), [...F.away.keys()].sort()); assert.ok(most < 900, String(most));
  for (const q of m.near) { const o = F.seats[q.id]; assert.ok(near(q, o)); assert.ok(Math.abs(q.h - o.h) < .05); assert.equal(q.n, Math.round(o.m)); } const me = m.near.find(q => q.id === p.id); assert.ok(me); assert.equal(m.total, FULL); assert.equal(m.map.length, FULL); assert.ok(m.near.length < FULL); assert.equal(unpack(rules(3)).v, KIND);
});
test('ortak parkur: parkuru bilmeyen eski sunucu bağlanınca oyun cihazda robotlarla sürer', () => {
  const was = globalThis.WebSocket, made = []; globalThis.WebSocket = class { constructor(u) { this.url = u; this.readyState = 1; made.push(this); } send() {} close() { this.onclose?.(); } };
  try { for (const [first, on] of [[WORLDS.snake.rules(1), false], [null, false], [rules(1), true]]) { const heard = [], L = new Link(m => heard.push(m), 'wss://x/api/alan', WORLDS.park), ws = made.at(-1); assert.match(ws.url, /\?alan=park$/); if (first) ws.onmessage({ data: first.buffer }); ws.onmessage({ data: hello(new Lap(3), 5).slice().buffer }); assert.equal(L.online, on); assert.equal(!!L.field, !on); assert.equal(heard[0].kind, 'hello'); L.close(); } } finally { globalThis.WebSocket = was; }
});
test('ortak parkur: on dilde yazısı var, düğme yarışa değil alana götürür', () => {
  assert.equal(ONLINE_MODE.park, 'arena'); for (const l of LANGS) { const P = playTexts(l).lap; assert.ok(AREA[l].sees.park, l); assert.deepEqual(Object.keys(P).sort(), ['boost', 'care', 'eat', 'first', 'fist', 'hit', 'last', 'left', 'win']); assert.match(P.win, /\{n\}/); assert.match(P.left, /\{n\}/); assert.equal(texts(l).play.versions.park.arena, texts(l).play.versions.snake.arena); }
});
test('ortak parkur: oyun robotlarla oynanır, kendi robotumuz sunucudakiyle aynı yerdedir, düşünce can gider, yarış sonunda ödül gelir', () => {
  const was = performance.now, luck = Math.random; let now = 1000, seed = 7919; performance.now = () => now; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;   // her çalışmada aynı parkur ve robotlar
  try {
    const g = new Game('park', 844, 390, null, { touch: true, mode: 'arena' }); g.wait = 0; Object.assign(T, playTexts('tr')); g.lap(.03, []); const A = g.arena_, F = A.link.field, me = F.seats[A.id]; me.wit = 1; assert.ok(A.me && A.track && F); let far = 0, n = 0, most = 0; const step = () => { now += 1000 / 30; if (me.state === 'yuru' && n % 6 === 0) { F.mind(me); A.aim_ = me.aim; } g.arrow = A.aim_ == null ? null : { x: Math.cos(A.aim_), y: Math.sin(A.aim_) }; if (A.aim_ == null) A.dir = null; g.lap(1 / 30, []); n++; most = Math.max(most, g.park_.foes.filter(f => !f.gone).length); if (me.state === 'yuru' && A.me.state === 'yuru') far += Math.hypot(A.me.x - me.x, apart(A.me.y, me.y)); };
    for (let i = 0; i < 30 * 40; i++) step(); assert.ok(far / n < .8, String(far / n)); assert.ok(g.score > 20, String(g.score)); assert.equal(g.score, me.got); assert.ok(most > 3 && most <= MOB); assert.ok(g.park_.cells.length < 60); assert.equal(new Set(g.park_.foes.filter(f => !f.gone).map(f => f.id)).size, g.park_.foes.filter(f => !f.gone).length);
    const lives = g.lives; A.fell = true; g.lap(.03, []); assert.equal(g.lives, lives - 1); F.heat = .01; me.m = 9999; const got = me.got; for (let i = 0; i < 12; i++) step(); assert.ok(me.got >= got + PRIZE[0]); assert.ok(A.cheer > 0 && A.place === 1); assert.match(g.lapWord(), /kazandı|Denize/); g.arenaShut();
  } finally { performance.now = was; Math.random = luck; }
});
