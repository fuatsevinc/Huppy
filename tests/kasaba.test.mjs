// Aç delik'in çevrimiçi kasabası: kurallar, iletiler, sunucudaki oda, eski sunucuyla uyum ve oyunun kendisi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { around, Burrow, fits, hello, HX, HY, KIND, KINDS, pack, part, ride, rules, size, slide, speed, town, unpack } from '../src/net/burrow.js';
import { D, FULL, SEATS, TICK } from '../src/net/field.js';
import { Link } from '../src/net/link.js';
import { WORLDS } from '../src/net/worlds.js';
import { AREA } from '../src/i18n/cevrimici.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { playTexts, texts } from '../src/i18n/index.js';
import { ONLINE_MODE } from '../src/data/online.js';
import { Game } from '../src/engine/games.js';
import '../src/engine/hole-arena.js';

const run = (F, s, each = () => {}) => { for (let i = 0; i < s / TICK; i++) { each(i); F.step(TICK); } };
const bare = () => { const F = new Burrow(7919, false); for (const o of F.list) F.away.set(o.no, 1e9); return F; };
const pair = (a, b, gap = .3) => { const F = bare(), p = F.join({ x: 0, y: 0, n: a }), q = F.join({ x: gap, y: 0, n: b }); p.safe = q.safe = 0; return [F, p, q]; };

test('ortak kasaba: aynı tohum aynı kasabayı kurar, eşyalar üst üste binmez, yollar boş kalır', () => {
  for (const s of [0, 7, 131, 255]) {
    const T = town(s); assert.deepEqual(T, town(s)); assert.ok(T.list.length > 2000 && T.list.length < 3200); T.list.forEach((o, i) => assert.equal(o.no, i)); const n = k => T.list.filter(o => o.k === k).length; assert.ok(n('kale') >= 8 && n('ev') > 50 && n('kule') > 5 && n('degirmen') > 5); assert.equal(T.cars.length, 48);
    for (const l of T.blocks) l.forEach((a, i) => l.slice(i + 1).forEach(b => assert.ok(D(a, b) > KINDS[a.k].r + KINDS[b.k].r - .7, `${a.k} ${b.k}`))); for (const o of T.list) if (!o.loop) { const x = (o.x + HX) % 9, y = (o.y + HY) % 9.3; assert.ok(x > 1.1 && x < 7.9 && y > 1.1 && y < 8.2, `${o.k} ${x} ${y}`); }
  }
});
test('ortak kasaba: arabalar yolda kalır, birbirine çarpmaz, saat başa dönünce sıçramaz', () => {
  const { cars } = town(7), at = ms => cars.map(o => { ride(o, ms); return { x: o.x, y: o.y }; }); for (let ms = 0; ms < 65536; ms += 997) { const L = at(ms); L.forEach((a, i) => { const x = Math.abs((a.x + HX + 4.5) % 9 - 4.5), y = Math.abs((a.y + HY + 4.65) % 9.3 - 4.65); assert.ok(Math.min(x, y) < 1.05); for (const b of L.slice(i + 1)) assert.ok(D(a, b) > .7); }); }
  const a = at(65535), b = at(0); a.forEach((p, i) => assert.ok(D(p, b[i]) < .02));
});
test('ortak kasaba: 40 kişi sığar, robotlar yer açar, dolu kasabaya kimse giremez', () => {
  const F = new Burrow(7919); assert.equal(F.players.length, FULL); assert.equal(F.people, 0); const all = Array.from({ length: FULL }, () => F.join()); assert.equal(F.people, FULL); assert.equal(F.players.length, FULL); assert.equal(new Set(all.map(p => p.id)).size, FULL);
  for (let i = FULL; i < SEATS; i++) assert.ok(F.join()); assert.equal(F.join(), null); for (let i = 0; i < SEATS; i++) F.leave(i); assert.equal(F.players.length, FULL); assert.equal(F.people, 0);
});
test('ortak kasaba: bir dakika oynanır, herkes içeride kalır, delikler büyür ve birbirini yutar, eşyalar geri gelir', () => {
  for (const seed of [7919, 15838, 23757]) { const F = new Burrow(seed), all = Array.from({ length: 12 }, () => F.join()); let back = 0; run(F, 60, i => { back += F.news.filter(n => n.back != null).length; if (i % 6 === 0) for (const p of all) if (p.state === 'yuru') { F.mind(p, F.players.filter(o => o.state === 'yuru')); F.steer(p.id, p.aim, i % 60 === 0); } });
    assert.ok(F.players.every(p => Math.abs(p.x) <= HX && Math.abs(p.y) <= HY && Number.isFinite(p.n) && p.n >= 0)); assert.ok(all.reduce((s, p) => s + p.got, 0) > 600); assert.ok(F.players.reduce((s, p) => s + p.falls, 0) > 0); assert.ok(back > 300); assert.ok(F.away.size < F.list.length * .6); }
});
test('ortak kasaba: sığan eşya bir kez yutulur, önce yetişen kapar, sığmayan yerinde kalır', () => {
  const F = bare(), o = F.list.find(o => o.k === 'top'), h = F.list.find(o => o.k === 'ev'); F.away.delete(o.no); F.away.delete(h.no); const a = F.join({ x: o.x + .5, y: o.y, n: 200 }), b = F.join({ x: o.x - .1, y: o.y, n: 200 }); a.safe = b.safe = 9; F.step(TICK); assert.deepEqual(F.news.filter(n => n.gone != null), [{ gone: o.no, by: b.id }]); assert.equal(b.got, KINDS.top.p); assert.equal(a.got, 0); F.step(TICK); assert.equal(b.got, KINDS.top.p);
  const c = F.join({ x: h.x, y: h.y, n: 10 }); F.step(TICK); assert.equal(c.got, 0); assert.ok(!fits('ev', size(10))); c.n = 300; F.step(TICK); assert.equal(c.got, KINDS.ev.p);
});
test('ortak kasaba: büyük küçüğü yutar ve puan alır, yutulan başka yerde korumalı açılır; boyu yakın olanlar itişir', () => {
  { const [F, a, b] = pair(400, 40); F.step(TICK); assert.equal(b.state, 'yutuldu'); assert.equal(b.falls, 1); assert.ok(a.n > 400 && a.got >= 7); run(F, 2); assert.equal(b.state, 'yuru'); assert.ok(b.safe > 0 && b.n <= 40); }
  { const [F, a, b] = pair(100, 95); F.step(TICK); assert.equal(b.state, 'yuru'); run(F, 1); assert.ok(D(a, b) >= size(100) + size(95) - .3); }
  for (const o of [{ safe: 2 }, { still: 9 }]) { const [F, , b] = pair(400, 40); Object.assign(b, o); F.step(TICK); assert.equal(b.falls, 0); }
});
test('ortak kasaba: fırlayan hızlanır ve biraz küçülür, çok küçük delik bedelsiz fırlar; boy ve hız süreklidir', () => {
  const p = { x: 0, y: 0, vx: 0, vy: 0, n: 100, ang: 0, aim: 0 }, q = { ...p, turbo: true }; for (let i = 0; i < 4; i++) { slide(p, TICK); slide(q, TICK); } assert.ok(q.x > p.x * 1.8);
  for (const [n, less] of [[200, true], [4, false]]) { const F = bare(), a = F.join({ x: 0, y: 0, n }); F.steer(a.id, 0, true); F.step(TICK); assert.equal(a.n < n, less); }
  for (let n = 1; n < 1600; n++) { assert.ok(size(n) >= size(n - 1) && size(n) - size(n - 1) < .02); assert.ok(speed(n) >= speed(n - 1)); assert.ok(part(n) >= 0 && part(n) <= 1); }
});
test('ortak kasaba: iletiler yeri, boyu ve eşya numaralarını taşır, küçük kalır; iletilerle kurulan kasaba sunucununkiyle aynıdır', () => {
  const F = new Burrow(7919), p = F.join(), h = unpack(hello(F, p.id)), away = new Set(h.away); assert.equal(h.kind, 'hello'); assert.equal(h.seed, 7919 & 255); assert.equal(town(h.seed).list.length, F.list.length); let most = 0; run(F, 40, () => { const b = pack(F)(p.id), m = unpack(b); most = Math.max(most, b.length); for (const g of m.gone) away.add(g.no); for (const no of m.back) away.delete(no); });
  const last = unpack(pack(F)(p.id)); for (const g of last.gone) away.add(g.no); for (const no of last.back) away.delete(no); assert.deepEqual([...away].sort((a, b) => a - b), [...F.away.keys()].sort((a, b) => a - b)); assert.ok(most < 1200, String(most));
  const me = last.near.find(o => o.id === p.id); assert.ok(D(me, p) < .02 && Math.abs(me.food - p.n) < .03); assert.equal(last.total, FULL); assert.equal(last.people, 1); assert.equal(last.map.length, FULL); assert.ok(last.near.length < FULL); assert.ok([...around(HX, HY, 30)].every(b => b >= 0 && b < 140)); assert.equal(unpack(rules(3)).v, KIND);
});
test('ortak kasaba: kasabayı bilmeyen eski sunucu bağlanınca oyun cihazda robotlarla sürer', () => {
  const was = globalThis.WebSocket, made = []; globalThis.WebSocket = class { constructor(u) { this.url = u; this.readyState = 1; made.push(this); } send() {} close() { this.onclose?.(); } };
  try { for (const [first, on] of [[WORLDS.snake.rules(1), false], [null, false], [rules(1), true]]) { const heard = [], L = new Link(m => heard.push(m), 'wss://x/api/alan', WORLDS.hole), ws = made.at(-1); assert.match(ws.url, /\?alan=hole$/); if (first) ws.onmessage({ data: first.buffer }); ws.onmessage({ data: hello(new Burrow(3), 5).slice().buffer }); assert.equal(L.online, on); assert.equal(!!L.field, !on); assert.equal(heard[0].kind, 'hello'); L.close(); } } finally { globalThis.WebSocket = was; }
  assert.equal(new Set(Object.values(WORLDS).map(w => w.kind)).size, Object.keys(WORLDS).length); assert.equal(new Set(Object.values(WORLDS).map(w => w.room)).size, Object.keys(WORLDS).length);
});
test('ortak kasaba: on dilde yazısı var, düğme yarışa değil alana götürür', () => {
  assert.equal(ONLINE_MODE.hole, 'arena'); for (const l of LANGS) { const P = playTexts(l).burrow; assert.ok(AREA[l].sees.hole, l); assert.deepEqual(Object.keys(P).sort(), ['boost', 'care', 'eat', 'first', 'fist', 'hit', 'last']); assert.equal(texts(l).play.versions.hole.arena, texts(l).play.versions.snake.arena); }
});
test('ortak kasaba: oyun robotlarla oynanır, puan gelir; haberi gelmeyen eşya yerine döner, yutulunca can gider', () => {
  const g = new Game('hole', 844, 390, null, { touch: true, mode: 'arena' }); g.wait = 0; g.hole(.03, []); const A = g.arena_, F = A.link.field, me = F.seats[A.id]; assert.ok(A.me && A.town && F);
  let most = 0; for (let i = 0; i < 40 * 30; i++) { if (i % 6 === 0 && me.state === 'yuru') { F.mind(me, F.players.filter(o => o.state === 'yuru')); A.aim_ = me.aim; } me.safe = 1; g.arrow = A.aim_ == null ? null : { x: Math.cos(A.aim_), y: Math.sin(A.aim_) }; g.hole(1 / 30, []); most = Math.max(most, g.hole_.items.length); } g.arrow = null;
  assert.ok(g.score > 30, String(g.score)); assert.equal(g.score, me.got); assert.ok(g.hole_.holes.length <= 10 && g.hole_.holes[0] === g.hole_.me); assert.ok(most > 20 && most < 400, String(most)); assert.ok(D(A.me, me) < 1.5); for (const o of A.town.list) if (!o.guess && !o.by) assert.equal(o.off, F.away.has(o.no), o.k);
  const o = A.town.list.find(o => !o.off && !o.by && o.k === 'misket' && Math.hypot(o.x - A.me.x, o.z - A.me.y) > 12), at = [o.x, o.z]; g.burrowDrop(A, o, g.hole_.me); o.guess = g.hole_.t + .5; F.step = () => {}; for (let i = 0; i < 30; i++) g.burrowToys(A, g.hole_, .03, 1) || (g.hole_.t += .03); assert.deepEqual([o.x, o.z, o.y, o.by], [...at, 0, null]);
  const lives = g.lives; A.fell = true; g.hole(.03, []); assert.equal(g.lives, lives - 1); g.arenaShut();
});
