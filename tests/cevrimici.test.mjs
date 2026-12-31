// Çevrimiçi alan: kurallar, iletiler, bağlantı, odaya giriş ve metinler. Gerçek sunucu yerine sahte bağlantı kullanılır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cars, D, Field, FULL, PLACES, SEATS, SIZE, TICK } from '../src/net/field.js';
import { hear, hello, pack, say, unpack } from '../src/net/wire.js';
import { Link } from '../src/net/link.js';
import { onRequestGet } from '../functions/api/alan.js';
import { ONLINE } from '../src/i18n/cevrimici.js';
import { playTexts, texts } from '../src/i18n/index.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { Game } from '../src/engine/games.js';
import '../src/engine/shapes.js';
import '../src/engine/snake.js';
import { pair } from '../src/engine/snake-arena.js';
import { T } from '../src/i18n/oyun.js';

const run = (F, s, each = () => {}) => { for (let i = 0; i < s / TICK; i++) { each(i); F.step(TICK); } };

test('çevrimiçi alan: 40 kişi aynı alana sığar, robotlar yer açar ve çıkanın yerini doldurur', () => {
  const F = new Field(7919); assert.equal(F.players.length, FULL); assert.equal(F.people, 0);
  const all = Array.from({ length: FULL }, () => F.join()); assert.equal(F.people, FULL); assert.equal(F.players.length, FULL); assert.equal(new Set(all.map(p => p.id)).size, FULL);
  for (let i = FULL; i < SEATS; i++) assert.ok(F.join()); assert.equal(F.join(), null, 'dolu alana kimse giremez'); for (let i = 0; i < SEATS; i++) F.leave(i); assert.equal(F.people, 0); assert.equal(F.players.length, FULL);
});
test('çevrimiçi alan: 40 kişi bir dakika oynar, kimse alanın dışına ya da engelin içine girmez', () => {
  for (const seed of [7919, 15838]) { const F = new Field(seed), all = Array.from({ length: FULL }, () => F.join()); let ate = 0, fell = 0; run(F, 60, i => { for (const p of all) if ((i + p.id) % 20 === 0) F.steer(p.id, F.rnd() * 6 - 3); });
    for (const p of all) { ate += p.got; fell += p.falls || 0; assert.ok(p.x >= 0 && p.x <= SIZE && p.y >= 0 && p.y <= SIZE); assert.ok(p.state !== 'yuru' || PLACES.every(o => o.kind === 'gölet' || D(o, p) > o.r - .6), 'engelin içinde'); } assert.ok(ate > 40 && fell > 5, `${ate} ${fell}`); assert.equal(F.people, FULL); }
});
test('çevrimiçi alan: çarpınca konvoyun yarısı gider, sonra korumalı başlar; kendi kuyruğu ve duvar zarar vermez', () => {
  const F = new Field(7919, false), a = F.join({ x: 60, y: 60, n: 10 }), b = F.join({ x: 80, y: 60, n: 6 }); run(F, 4, i => { F.steer(a.id, Math.PI); F.steer(b.id, Math.PI); }); assert.equal(a.falls || 0, 0, 'duvara dayanmak zarar vermez'); b.falls = 0;
  a.trail = Array.from({ length: 40 }, (_, i) => ({ x: 120, y: 60 + i * .7 })); Object.assign(a, { x: 120, y: 60, ang: -Math.PI / 2, aim: -Math.PI / 2, want: -Math.PI / 2, n: 14, safe: 0, state: 'yuru' }); Object.assign(b, { x: 115, y: 70, ang: 0, n: 6, safe: 0, state: 'yuru', trail: [{ x: 115, y: 70 }] });
  run(F, 1.2, () => { F.steer(a.id, -Math.PI / 2); F.steer(b.id, 0); }); assert.equal(b.falls, 1); assert.equal(b.state, 'carpti'); assert.equal(b.n, 3); assert.equal(a.falls || 0, 0); run(F, 1.5); assert.equal(b.state, 'yuru'); assert.ok(b.safe > 0);
  const c = new Field(3, false), p = c.join({ x: 120, y: 120, n: 30 }); let k = 0; run(c, 12, () => c.steer(p.id, k += .3)); assert.equal(p.falls || 0, 0, 'kendi kuyruğu');
});
test('çevrimiçi alan: sessiz kalan durur, uzun süre sessiz kalan odadan çıkarılır', () => {
  const F = new Field(7919, false), p = F.join(); F.steer(p.id, 0); run(F, 5); assert.equal(p.aim, null); assert.deepEqual(F.lost(), []); run(F, 45); assert.deepEqual(F.lost(), [p.id]); F.steer(p.id, NaN); assert.equal(p.want, null);
});
test('çevrimiçi iletiler: oyuncudan yalnızca yön gider, bozuk ileti sayılmaz', () => {
  for (const a of [-3.1, -1, 0, .5, 3.1]) { const b = say(a); assert.equal(b.length, 3); assert.ok(Math.abs(hear(b).a - a) < .001); } assert.deepEqual([...say(null)], [2]); assert.deepEqual(hear(say(null)), { a: null });
  for (const b of [[], [1], [1, 2], [1, 2, 3, 4], [2, 0], [3], [9, 9, 9]]) assert.equal(hear(new Uint8Array(b)), null); assert.equal(hear(null), null);
});
test('çevrimiçi iletiler: alan aynı biçimde açılır, ileti küçük kalır', () => {
  const F = new Field(7919), p = F.join(); F.steer(p.id, 1); const food = new Map(unpack(hello(F, p.id)).food.map(f => [f.id, f])); assert.equal(food.size, F.food.size); let big = 0, m;
  for (let i = 0; i < 300; i++) { F.steer(p.id, i / 40); F.step(TICK); const b = pack(F)(p.id); big = Math.max(big, b.length); m = unpack(b); for (const f of m.add) food.set(f.id, f); for (const id of m.del) food.delete(id); }
  assert.deepEqual([...food.keys()].sort((a, b) => a - b), [...F.food.keys()].sort((a, b) => a - b)); const me = m.near.find(q => q.id === p.id); assert.ok(D(me, p) < .02); assert.equal(me.n, p.n); assert.equal(m.got, p.got); assert.equal(m.people, 1); assert.equal(m.total, FULL); assert.equal(m.top.length, 5); assert.equal(m.map.length, FULL); assert.ok(p.state !== 'yuru' || me.cars.length === cars(p).length); assert.ok(big < 8000, big);
  assert.throws(() => unpack(pack(F)(p.id).slice(0, 40)), RangeError); assert.equal(pack(F)(SEATS - 1), null);
});

class Fake { static all = []; constructor(url) { this.url = url; this.readyState = 0; this.sent = []; Fake.all.push(this); } send(b) { this.sent.push(b); } close() { this.readyState = 3; this.onclose?.(); } open(F, id) { this.readyState = 1; this.onmessage({ data: hello(F, id).buffer }); this.onmessage({ data: pack(F)(id).slice().buffer }); } }
const faked = async f => { const was = globalThis.WebSocket; globalThis.WebSocket = Fake; Fake.all = []; try { await f(); } finally { globalThis.WebSocket = was; } };
test('çevrimiçi bağlantı: sunucu yoksa alan cihazda robotlarla açılır, hiçbir istek gitmez', () => faked(() => {
  const got = [], L = new Link(m => got.push(m)); assert.equal(Fake.all.length, 0); assert.equal(L.online, false); assert.deepEqual(got.map(m => m.kind), ['hello', 'step']); assert.equal(got[1].people, 1); L.step(.1, 0, 0); assert.ok(got.length > 2); L.close(); const n = got.length; L.step(.1, 0, 0); assert.equal(got.length, n);
}));
test('çevrimiçi bağlantı: bağlanınca yalnızca yön gönderir, kopunca konvoy korunur', () => faked(() => {
  const F = new Field(7919), p = F.join(), got = [], L = new Link(m => got.push(m), 'ws://deneme'); L.keep = () => ({ x: 50, y: 50, n: 12, got: 20, falls: 1 }); const ws = Fake.all[0]; assert.equal(L.online, false); ws.open(F, p.id); assert.equal(L.online, true);
  for (let t = 0; t < 2000; t += 16) L.step(.016, t / 500, 1000 + t); assert.ok(ws.sent.length > 5 && ws.sent.length <= 21, ws.sent.length); assert.ok(ws.sent.every(b => hear(b)));
  ws.close(); assert.equal(L.online, false); const last = got.at(-1), me = last.near.find(q => q.id === L.me); assert.equal(me.n, 12); assert.equal(last.got, 20); assert.equal(last.falls, 1); L.close();
  const M = new Link(() => {}, 'ws://deneme'), w = Fake.all[1]; w.open(F, p.id); M.close(); assert.equal(w.readyState, 3); assert.ok(!M.field, 'oyundan çıkınca yeniden kurulmaz');
}));

test('çevrimiçi giriş: yalnızca kendi sitemizden ve websocket ile; başlıklar odaya geçmez', async () => {
  const seen = [], ALAN = { fetch: async (u, o) => { seen.push([u, o]); return { status: 101 }; } }, go = (h, env = { ALAN }) => onRequestGet({ env, request: { url: 'https://huppio.com/api/alan', headers: new Headers(h) } }), ok = { upgrade: 'websocket', origin: 'https://huppio.com', 'cf-connecting-ip': '192.0.2.1', cookie: 'a=b', 'user-agent': 'x' };
  assert.equal((await go({})).status, 426); assert.equal((await go({ ...ok, origin: 'https://baska.example' })).status, 403); assert.equal((await go({ upgrade: 'websocket' })).status, 403); assert.equal((await go(ok, {})).status, 503); assert.equal(seen.length, 0);
  assert.equal((await go(ok)).status, 101); assert.deepEqual(seen, [['https://oda/', { headers: { Upgrade: 'websocket' } }]]);
  const err = console.error; console.error = () => {}; try { assert.equal((await go(ok, { ALAN: { fetch: async () => { throw new Error('kapalı'); } } })).status, 503); } finally { console.error = err; }
  const include = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8')).include; assert.ok(include.some(p => p === '/*' || p.startsWith('/api')), include.join());
});

// Tarayıcı yerine geçen boş çizim yüzeyi: yazılan yerleri tutar.
const paper = out => new Proxy({ globalAlpha: 1 }, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? s => ({ width: String(s).length * 12 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : (...a) => { if (k === 'fillText') out.push(a); }, set: (t, k, v) => { t[k] = v; return true; } });
test('çevrimiçi sürüm: her ekranda çizilir, toplayınca puan artar, çarpınca can gider, dönünce sürer', () => {
  Object.assign(T, playTexts('tr')); const old = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => paper([]) }) }; try {
  for (const [W, H] of [[1280, 720], [667, 375], [390, 844], [720, 960]]) for (const touch of [true, false]) {
    const g = new Game('snake', W, H, null, { mode: 'arena', touch }), out = []; g.wait = 0; g.met = true; g.clock = 1; g.update(1 / 60, []); const A = g.arena_, F = A.link.field; assert.ok(A.me); g.draw(paper(out)); assert.ok(out.length > 6, `${W}x${H}`); assert.ok(g.arenaWord());
    F.seats[A.link.me].got += 3; for (let i = 0; i < 12; i++) g.update(1 / 60, []); assert.ok(g.score >= 3); const lives = g.lives; F.crash(F.seats[A.link.me]); for (let i = 0; i < 12; i++) g.update(1 / 60, []); assert.equal(g.lives, lives - 1);
    const t = g.turned(H, W, { mode: 'arena', touch }); assert.equal(t.arena_, A); assert.ok(A.link.field); t.arenaShut(); assert.equal(A.link.field, null); assert.equal(t.arena_, null); clearInterval(A.guard);
  }
  const g = new Game('snake', 1280, 720, null, { mode: 'klasik', touch: true }); g.arenaShut(); g.update(1 / 60, []); assert.equal(g.arena_, undefined, 'öbür sürümler bağlanmaz');
  } finally { globalThis.document = old; }
});
test('çevrimiçi sürüm: 48 oyuncunun renk ikilisi ayrıdır ve iki renk birbirinden farklıdır', () => { const all = Array.from({ length: SEATS }, (_, i) => pair(i)); assert.ok(all.every(([a, b]) => a !== b)); assert.equal(new Set(all.map(String)).size, SEATS); });
test('çevrimiçi sürüm: oyundan çıkınca ve yeni oyunda bağlantı kapanır', () => { const s = readFileSync(new URL('../src/engine/player.js', import.meta.url), 'utf8'); assert.equal(s.split('game?.arenaShut()').length, 3); });
for (const l of LANGS) test(`${l} çevrimiçi metinleri eksiksiz`, () => {
  const o = ONLINE[l], all = JSON.stringify(o); assert.equal(o.text.length, 2); assert.doesNotMatch(all, /—|""/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış'); for (const s of [o.text[0], o.families]) assert.ok(s.includes('{g}') && s.includes('{v}')); assert.ok(o.text[1].includes('IP') && o.text[1].includes('Cloudflare'));
  const v = texts(l).play.versions.snake.arena; assert.ok(v.includes('40') && v.length <= 18, v);
});
