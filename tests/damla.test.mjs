// Büyüyen damla'nın çevrimiçi yaprağı: kurallar, iletiler, sunucudaki oda, eski sunucuyla uyum ve oyunun kendisi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BURR, BURRS, glide, hello, HX, HY, inside, KIND, pack, Pond, rules, size, speed, unpack } from '../src/net/pond.js';
import { D, FULL, SEATS, TICK } from '../src/net/field.js';
import { Link } from '../src/net/link.js';
import { WORLDS } from '../src/net/worlds.js';
import { AREA } from '../src/i18n/cevrimici.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { playTexts, texts } from '../src/i18n/index.js';
import { ONLINE_MODE } from '../src/data/online.js';

const run = (F, s, each = () => {}) => { for (let i = 0; i < s / TICK; i++) { each(i); F.step(TICK); } };
const pair = (a, b) => { const F = new Pond(7919, false), p = F.join({ x: 0, y: 0, m: a }), q = F.join({ x: .4, y: 0, m: b }); F.food.clear(); for (const o of [p, q]) Object.assign(o, { safe: 0, x: o === p ? 0 : .4, y: 0 }); return [F, p, q]; };

test('ortak yaprak: 40 kişi sığar, robotlar yer açar, dolu yaprağa kimse giremez', () => {
  const F = new Pond(7919); assert.equal(F.players.length, FULL); assert.equal(F.people, 0); const all = Array.from({ length: FULL }, () => F.join()); assert.equal(F.people, FULL); assert.equal(F.players.length, FULL); assert.equal(new Set(all.map(p => p.id)).size, FULL);
  for (let i = FULL; i < SEATS; i++) assert.ok(F.join()); assert.equal(F.join(), null); for (let i = 0; i < SEATS; i++) F.leave(i); assert.equal(F.players.length, FULL); assert.equal(F.people, 0);
});
test('ortak yaprak: bir dakika oynanır, herkes yaprakta kalır, damlalar büyür ve birbirini yutar', () => {
  for (const seed of [7919, 15838, 23757]) { const F = new Pond(seed), all = Array.from({ length: 12 }, () => F.join()); run(F, 60, i => { if (i % 6 === 0) for (const p of all) if (p.state === 'yuru') { F.mind(p, F.players.filter(o => o.state === 'yuru')); F.steer(p.id, p.aim, i % 60 === 0); } });
    assert.ok(F.players.every(p => inside(p.x, p.y) < 1.01 && Number.isFinite(p.m) && p.m >= 3)); assert.ok(all.reduce((s, p) => s + p.got, 0) > 200); assert.ok(F.players.reduce((s, p) => s + p.falls, 0) > 0); assert.ok(F.food.size > 500 && F.food.size <= 1000); }
});
test('ortak yaprak: büyük küçüğü yutar ve puan alır, yutulan başka yerde korumalı doğar', () => {
  const [F, a, b] = pair(20, 8); F.step(TICK); assert.equal(b.state, 'yutuldu'); assert.equal(b.falls, 1); assert.ok(a.m > 24 && a.got >= 7); run(F, 2); assert.equal(b.state, 'yuru'); assert.ok(b.safe > 0); assert.ok(b.m >= 4);
});
test('ortak yaprak: boyu yakın olanlar yutamaz, birbirini iter; korunan ve uzun süre duran yutulmaz', () => {
  { const [F, a, b] = pair(10, 9.5); F.step(TICK); assert.equal(b.state, 'yuru'); assert.ok(D(a, b) > .4); run(F, 1); assert.ok(D(a, b) >= size(10) + size(9.5) - .3); }
  { const [F, , b] = pair(20, 8); b.safe = 2; F.step(TICK); assert.equal(b.falls, 0); } { const [F, , b] = pair(20, 8); b.still = 9; F.step(TICK); assert.equal(b.falls, 0); }
});
test('ortak yaprak: fırlayan hızlanır ve su bırakır, küçük damla bırakmaz; diken yalnızca büyüğü dağıtır', () => {
  const p = { x: 0, y: 0, vx: 0, vy: 0, m: 10, ang: 0, aim: 0 }, q = { ...p, turbo: true }; for (let i = 0; i < 4; i++) { glide(p, TICK); glide(q, TICK); } assert.ok(q.x > p.x * 1.8); assert.ok(speed(40) < speed(4));
  for (const [m, less] of [[20, true], [4, false]]) { const F = new Pond(7919, false), a = F.join({ x: 0, y: 0, m }); F.meals = () => []; F.steer(a.id, 0, true); F.step(TICK); assert.equal(a.m < m, less); }
  for (const [m, less] of [[30, true], [6, false]]) { const F = new Pond(7919, false), b = BURRS[0], a = F.join({ x: b.x, y: b.y, m }); assert.equal(size(m) > BURR, less); a.safe = 0; F.meals = () => []; F.step(TICK); assert.equal(a.m < m * .7, less); assert.equal(a.falls, 0); }
});
test('ortak yaprak: iletiler yeri ve boyu taşır, uzaktakini göndermez, küçük kalır', () => {
  const F = new Pond(7919), p = F.join(); run(F, 3); const h = unpack(hello(F, p.id)); assert.equal(h.kind, 'hello'); assert.equal(h.food.length, F.food.size); for (const f of h.food) { const o = F.food.get(f.id); assert.ok(D(f, o) < .02 && Math.abs(f.m - Math.min(127 / 60, o.m)) < .15 && f.pil === !!o.pil); }
  const b = pack(F)(p.id), m = unpack(b), me = m.near.find(o => o.id === p.id); assert.ok(b.length < 1500); assert.ok(D(me, p) < .02 && Math.abs(me.m - p.m) < .01); assert.equal(m.total, FULL); assert.equal(m.people, 1); assert.equal(m.map.length, FULL); assert.ok(m.near.length < FULL); assert.ok(m.map.every(o => Math.abs(o.x) <= HX + 1 && Math.abs(o.y) <= HY + 1)); assert.equal(pack(F)(47) && 1, null);
  assert.deepEqual([...rules(3)], [3, KIND, 3]); assert.equal(unpack(rules(3)).v, KIND);
});
test('ortak yaprak: yaprağı bilmeyen eski sunucu bağlanınca oyun cihazda robotlarla sürer', () => {
  const was = globalThis.WebSocket, made = []; globalThis.WebSocket = class { constructor(u) { this.url = u; this.readyState = 1; made.push(this); } send() {} close() { this.onclose?.(); } };
  try { for (const [first, on] of [[WORLDS.snake.rules(1), false], [null, false], [rules(1), true]]) { const heard = [], L = new Link(m => heard.push(m), 'wss://x/api/alan', WORLDS.dew), ws = made.at(-1); assert.match(ws.url, /\?alan=dew$/); if (first) ws.onmessage({ data: first.buffer }); ws.onmessage({ data: hello(new Pond(3), 5).slice().buffer }); assert.equal(L.online, on); assert.equal(!!L.field, !on); assert.equal(heard[0].kind, 'hello'); L.close(); } } finally { globalThis.WebSocket = was; }
});
test('ortak yaprak: on dilde yazısı var, düğme yarışa değil alana götürür', () => {
  assert.equal(ONLINE_MODE.dew, 'arena'); for (const l of LANGS) { const A = AREA[l], P = playTexts(l).pond; assert.ok(A?.text.includes('{g}') && A.privacy.includes('{v}') && A.families.includes('{v}') && A.sees.dew && A.sees.area, l); assert.deepEqual(Object.keys(P).sort(), ['boost', 'care', 'eat', 'first', 'fist', 'hit', 'last']); assert.equal(texts(l).play.versions.dew.arena, texts(l).play.versions.snake.arena); }
});
