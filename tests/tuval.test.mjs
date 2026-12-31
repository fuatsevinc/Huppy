// Boya bölgesi'nin çevrimiçi tuvali: kurallar, iletiler ve oyunun gösterdiği pencere.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cellOf, hello, HX, HY, KIND, midOf, Mural, N, NX, pack, rules, run as move, unpack } from '../src/net/mural.js';
import { D, FULL, SEATS, TICK } from '../src/net/field.js';
import { WORLDS } from '../src/net/worlds.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { playTexts, texts, fill } from '../src/i18n/index.js';
import { areaLines } from '../src/i18n/cevrimici.js';
import { ONLINE_MODE } from '../src/data/online.js';
import { LX, LZ, NX as WX, NZ as WZ } from '../src/engine/area.js';
import { Game } from '../src/engine/games.js';
import '../src/engine/area-arena.js';

const run = (F, s, each = () => {}) => { for (let i = 0; i < s / TICK; i++) { each(i); F.step(TICK); } }, sizes = F => F.players.every(p => p.size === F.own.reduce((s, v) => s + (v === p.id + 1 ? 1 : 0), 0));
const solo = (...at) => { const F = new Mural(7919, false), l = at.map(([x, y]) => F.join({ x, y })); F.food.clear(); F.rnd = () => .5; for (const p of l) p.safe = 0; return [F, ...l]; };
// Oyuncuyu verilen yöne süre kadar koşturur.
const walk = (F, p, a, s) => run(F, s, () => F.steer(p.id, a));

test('ortak tuval: 40 kişi sığar, robotlar yer açar, dolu tuvale kimse giremez; çıkanın boyası silinir', () => {
  const F = new Mural(7919); assert.equal(F.players.length, FULL); const all = Array.from({ length: FULL }, () => F.join()); assert.equal(F.people, FULL); assert.equal(F.players.length, FULL); assert.equal(new Set(all.map(p => p.id)).size, FULL); assert.ok(all.every(p => p.size > 40)); assert.ok(sizes(F));
  for (let i = FULL; i < SEATS; i++) assert.ok(F.join()); assert.equal(F.join(), null); const id = all[0].id; F.leave(id); assert.ok(sizes(F)); for (let i = 0; i < SEATS; i++) F.leave(i); assert.equal(F.players.length, FULL); assert.equal(F.people, 0); assert.ok(sizes(F));
});
test('ortak tuval: iki dakika oynanır; ileti alan oyuncunun tuvali sunucununkiyle hep aynıdır', () => {
  for (const seed of [7919, 15838]) { const F = new Mural(seed), p = F.join(), own = new Uint8Array(N), line = new Uint8Array(N), put = m => { for (const r of m.runs) { own.fill(r.a, r.c, r.c + r.n); line.fill(r.b, r.c, r.c + r.n); } }; put(unpack(hello(F, p.id))); let most = 0;
    for (let i = 0; i < 120 / TICK; i++) { if (i % 3 === 0 && p.state === 'yuru') { F.mind(p, F.players.filter(o => o.state === 'yuru')); F.steer(p.id, p.aim); } if (i === 300) { F.leave(F.players.find(o => o.bot).id); F.join(); } F.step(TICK); const b = pack(F)(p.id); most = Math.max(most, b.length); put(unpack(b)); }
    assert.equal(Buffer.compare(own, F.own), 0); assert.equal(Buffer.compare(line, F.line), 0); assert.ok(sizes(F)); assert.ok(most < 9000, most); assert.ok(p.got > 40, p.got); assert.ok(F.players.every(o => Math.abs(o.x) < HX && Math.abs(o.y) < HY)); }
});
test('ortak tuval: çizgi eve dönünce içi boyanır ve puan olur, başkasının boyası da kapılır; korunanınki kapılmaz', () => {
  for (const keep of [0, 1]) { const [F, p, q] = solo([0, 0], [7, 0]); q.state = 'yutuldu'; q.t = -99; q.safe = keep; const was = p.size, his = q.size; walk(F, p, 0, 2.4); assert.ok(p.trail > 0); walk(F, p, Math.PI / 2, 1); walk(F, p, Math.PI, 2.4); walk(F, p, -Math.PI / 2, 1); assert.equal(p.trail, 0); assert.ok(p.size > was + 100, p.size); assert.equal(q.size < his, !keep); assert.ok(p.got >= 5); assert.ok(!F.line.includes(p.id + 1)); assert.ok(sizes(F)); }
});
test('ortak tuval: açık çizginin üstünden geçen, sahibini düşürür ve 10 puan alır; korunan düşmez', () => {
  for (const safe of [0, 99]) { const [F, p, q] = solo([0, 0], [4.6, -8]); p.safe = safe; walk(F, p, 0, 1.6); const kept = p.size; F.steer(p.id, null); run(F, 1.9, () => { F.steer(q.id, Math.PI / 2); F.steer(p.id, 0); }); assert.equal(p.falls, safe ? 0 : 1); assert.equal(q.got, safe ? 0 : 10); if (!safe) { assert.ok(!F.line.includes(p.id + 1)); assert.equal(p.size, kept, 'gerçek oyuncu boyasını korur'); run(F, 2, () => F.steer(p.id, null)); assert.equal(p.state, 'yuru'); assert.equal(F.own[cellOf(p.x, p.y)], p.id + 1); assert.ok(p.safe > 0); } assert.ok(sizes(F)); }
});
test('ortak tuval: kendi çizgisi zarar vermez, turbo kısa sürer ve dinlenmeden yeniden başlamaz', () => {
  const [F, p] = solo([0, 0]); let a = 0; run(F, 6, () => F.steer(p.id, a += .2)); assert.equal(p.falls, 0); const x = { x: 0, y: 0, vx: 0, vy: 0, aim: 0 }, y = { ...x, turbo: true }; let fast = 0; for (let i = 0; i < 3 / TICK; i++) { move(x, TICK); move(y, TICK); if (y.dash) fast++; } assert.ok(y.x > x.x + 3); assert.ok(fast * TICK < 1.3);
});
test('ortak tuval: tanıdığının bağlantısıyla gelen onun yakınında, başkasının üstünde olmadan başlar', () => {
  for (let s = 1; s < 7; s++) { const F = new Mural(s * 7919), pal = F.join({ x: 20, y: 10 }), p = F.join({ by: pal.id }); assert.ok(D(p, pal) < 22 && D(p, pal) > 3, D(p, pal)); }
});
// Robot elle taşındığı için bakış sıfırlanır: rastgele doğuş yeri merkeze yakınsa kamera oraya kayarak gider ve ilk anda robot pencerenin dışında kalırdı.
test('ortak tuval: oyun, çevredeki pencereyi kendi rengi 1 olacak biçimde yazar; pencere tuvalin dışına çıkmaz', () => {
  const g = new Game('area', 844, 390, null, { touch: true, mode: 'arena' }); g.wait = 0; for (const [x, y] of [[0, 0], [HX - 1, HY - 1], [1 - HX, 1 - HY]]) { g.areaDraw; g.mural(.03, []); const A = g.arena_; assert.ok(A.me); g.area_.look = null; Object.assign(A.me, { x, y }); const c = cellOf(x, y); A.own[c] = A.id + 1; A.rise[c] = -9; g.mural(.001, []); const Q = g.area_; assert.ok(Math.abs(Q.ox) <= HX - LX + 1e-6 && Math.abs(Q.oz) <= HY - LZ + 1e-6); const m = midOf(c), i = Math.round((m.x - Q.ox + LX) / .4 - .5), j = Math.round((m.y - Q.oz + LZ) / .4 - .5); assert.ok(i >= 0 && i < WX && j >= 0 && j < WZ); assert.equal(Q.own[j * WX + i], 1); assert.ok(Q.slots.length === 8 && Q.men[0] === Q.me); } g.arenaShut();
});
test('ortak tuval: on dilde yazısı ve gizlilik cümlesi var, düğme alana götürür', () => {
  assert.equal(ONLINE_MODE.area, 'arena'); assert.equal(NX * 180, N); assert.deepEqual([...rules(2)], [3, KIND, 2]); assert.equal(WORLDS.area.kind, KIND); assert.equal(new Set(Object.values(WORLDS).map(w => w.kind)).size, Object.keys(WORLDS).length, 'alan türleri ayrı olmalı');
  for (const l of LANGS) { assert.deepEqual(Object.keys(playTexts(l).mural).sort(), ['boost', 'cut', 'draw', 'first', 'fist', 'hit', 'last']); for (const k of ['privacy', 'families']) { const L = areaLines(l, k, texts(l), fill); assert.equal(L.length, Object.keys(WORLDS).length - 1); assert.ok(L.every(s => !/[{}]/.test(s)) && L[1].includes(texts(l).games.area.name), l); } }
});
