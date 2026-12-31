// Çevrimiçi alan: kurallar, iletiler, bağlantı, odaya giriş ve metinler. Gerçek sunucu yerine sahte bağlantı kullanılır.
import { actPlace, Stick, stickPlace } from '../src/engine/kol.js';
import { Touch } from '../src/engine/touch.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BURN, cars, D, Field, FULL, PLACES, SEATS, SIZE, speed, TICK, walk } from '../src/net/field.js';
import { call, called, hear, hello, looks, names, pack, rules, say, unpack, wear, worn } from '../src/net/wire.js';
import { invite, Link, meet } from '../src/net/link.js';
import { decent } from '../cevrimici/suzgec.js';
import { Oda } from '../cevrimici/oda.js';
import { Players } from '../src/scripts/oyuncu.js';
import { onRequestGet } from '../functions/api/alan.js';
import { ONLINE, TOGETHER } from '../src/i18n/cevrimici.js';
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
test('çevrimiçi alan: çarpınca konvoyun yarısı gider, sonra korumalı başlar; kendi kuyruğu zarar vermez', () => {
  const F = new Field(7919, false), a = F.join({ x: 60, y: 60, n: 10 }), b = F.join({ x: 80, y: 60, n: 6 }); a.falls = b.falls = 0;
  a.trail = Array.from({ length: 40 }, (_, i) => ({ x: 120, y: 60 + i * .7 })); Object.assign(a, { x: 120, y: 60, ang: -Math.PI / 2, aim: -Math.PI / 2, want: -Math.PI / 2, n: 14, safe: 0, state: 'yuru' }); Object.assign(b, { x: 115, y: 70, ang: 0, n: 6, safe: 0, state: 'yuru', trail: [{ x: 115, y: 70 }] });
  run(F, 1.2, () => { F.steer(a.id, -Math.PI / 2); F.steer(b.id, 0); }); assert.equal(b.falls, 1); assert.equal(b.state, 'carpti'); assert.equal(b.n, 3); assert.equal(a.falls || 0, 0); run(F, 1.5); assert.equal(b.state, 'yuru'); assert.ok(b.safe > 0);
  const c = new Field(3, false), p = c.join({ x: 120, y: 120, n: 30 }); p.safe = 0; let k = 0; run(c, 12, () => c.steer(p.id, k += .3)); assert.equal(p.falls || 0, 0, 'kendi kuyruğu');
});
test('çevrimiçi alan: ağaca, taşa ve çite çarpan can kaybeder, gölet zarar vermez; korunan yanmaz', () => {
  for (const kind of ['koru', 'kaya', 'gölet', 'çit']) for (const safe of [0, 9]) { const F = new Field(7919, false), o = PLACES.find(q => q.kind === kind) || { x: 0, y: 120, r: 0 }, p = F.join({ x: o.x + o.r + 6, y: o.y, n: 6 }); Object.assign(p, { safe, ang: Math.PI }); run(F, 1.2, () => F.steer(p.id, Math.PI)); assert.equal(p.falls || 0, kind === 'gölet' || safe ? 0 : 1, `${kind} ${safe}`); }
});
test('çevrimiçi alan: turbo iki kat hızlıdır, her iki saniyede bir robot eksiltir, robot bitince durur', () => {
  const p = { x: 40, y: 120, ang: 0, aim: 0, v: 0, n: 5, trail: [] }, q = { ...p, trail: [], turbo: true }; for (let i = 0; i < 60; i++) { walk(p, TICK); walk(q, TICK); } assert.ok(Math.abs(q.v / p.v - 2) < .02); assert.ok(p.v <= speed(5));
  const F = new Field(7919, false), a = F.join({ x: 120, y: 120, n: 4 }); F.meals = () => []; let k = 0; const go = (s, t) => run(F, s, () => { a.safe = 9; F.steer(a.id, k += .3, t); }); go(.2, true); assert.equal(a.n, 3, 'basınca bir robot'); go(BURN, true); assert.equal(a.n, 2);
  for (let i = 0; i < 5; i++) { go(TICK, true); go(TICK, false); } assert.equal(a.n, 2, 'sık basmak fazladan almaz'); go(BURN * 4, true); assert.equal(a.n, 0); assert.ok(a.v < 9);
});
test('çevrimiçi alan: çarpanın kaybettiği robotlar yere düşer, toplayana iki sayılır', () => {
  const F = new Field(7919, false), p = F.join({ x: 120, y: 120, n: 10 }); p.trail = Array.from({ length: 80 }, (_, i) => ({ x: 120, y: 120 + i * .5 })); F.food.clear(); F.crash(p); assert.equal(p.n, 5); const fell = [...F.food.values()]; assert.equal(fell.length, 3); assert.ok(fell.every(f => f.v === 2));
  const q = F.join({ x: fell[0].x, y: fell[0].y }); for (const f of fell.slice(1)) F.food.delete(f.id); F.step(TICK); assert.equal(q.n, 2); assert.equal(q.got, 2); const m = unpack(hello(F, q.id)).food; assert.ok(m.every(f => f.v === 1));
  F.food.clear(); F.drop({ x: 50, y: 50 }, 2); assert.equal(unpack(hello(F, q.id)).food[0].v, 2);
});
test('çevrimiçi alan: tanıdığının bağlantısıyla gelen onun yakınında başlar', () => {
  for (let s = 1; s < 9; s++) { const F = new Field(s * 7919), far = F.join({ x: 30, y: 30 }), pal = F.join({ x: 190, y: 190 }), p = F.join({ by: pal.id }); assert.ok(D(p, pal) < 75, D(p, pal)); assert.ok(F.join({ by: 47 })); assert.ok(far); }
});
test('çevrimiçi alan: robotlar ağaçtan, taştan ve çitten kaçar', () => { const F = new Field(7919); let n = 0, all = 0; const was = F.crash.bind(F); F.crash = p => { all++; if (p.x < 2 || p.y < 2 || p.x > SIZE - 2 || p.y > SIZE - 2 || PLACES.some(o => o.kind !== 'gölet' && D(o, p) < o.r + .7)) n++; was(p); }; run(F, 120); assert.ok(n < all * .1, `${all} çarpışmanın ${n} tanesi engele`); });
test('takma ad süzgeci: olağan adlar geçer; kötü söz, numara ve adres geçmez', () => {
  for (const n of ['Fuat', 'Tilki 482', 'Işık', 'Ömer', 'Amina', 'Malik', 'Nazım', 'Cassie', 'Matilda', 'Đức', 'Zoé', 'さくら', 'ドラゴン']) assert.equal(decent(n), n);
  for (const n of ['', '482', '05321234567', 'fuuuck', 'f u c k', 'S1kt1r', 'site www', 'amk', 'Arschloch', '😀', null]) assert.equal(decent(n), '', String(n)); assert.equal(decent('<b>Ali</b>').includes('<'), false); assert.ok([...decent('Abcdefghijklmnopqrstuvwxyz')].length <= 16);
});
test('takma ad izni: karta yazılır, ad değişince düşer', () => { let s = null; const P = new Players(() => ({ getItem: () => s, setItem: (_, v) => { s = v; }, removeItem: () => { s = null; } })), c = P.create('Kaptan', 'tilki'); assert.equal(P.mine.acik, undefined); P.reveal(c.id, true); assert.equal(P.mine.acik, true); P.edit(c.id, 'Kaptan', 'ayi'); assert.equal(P.mine.acik, true); P.edit(c.id, 'Ali Can', 'ayi'); assert.equal(P.mine.acik, undefined); });
test('paylaşılan bağlantı: yalnızca geçerli oda ve yer okunur', () => { assert.deepEqual(invite('?alan=3-17'), { room: 3, seat: 17 }); assert.deepEqual(invite('?k=a&alan=1'), { room: 1, seat: null }); for (const q of ['', '?alan=9-1', '?alan=0', '?alan=3-', '?alan=x', '?alan=3-170']) assert.equal(invite(q), null, q); });
test('oda: ad süzülüp herkese gider, çıkınca silinir; bozuk ileti gönderen çıkarılır', () => {
  class Sock { constructor() { this.on = {}; this.out = []; } accept() {} addEventListener(k, f) { this.on[k] = f; } send(b) { this.out.push(unpack(new Uint8Array(b))); } close() { this.shut = true; } say(b) { this.on.message({ data: b.slice().buffer }); } }
  const R = globalThis.Response, made = []; globalThis.WebSocketPair = class { constructor() { this[0] = {}; this[1] = new Sock(); made.push(this[1]); } }; globalThis.Response = class { constructor(b, o) { Object.assign(this, o); } }; const o = new Oda(); try {
    assert.equal(o.fetch({ url: 'https://oda/?no=3&yan=' }).status, 101); o.fetch({ url: 'https://oda/?no=3&yan=0' }); const [a, b] = made; assert.deepEqual(a.out.slice(0, 2).map(m => m.kind), ['rules', 'hello']); assert.equal(a.out[0].room, 3);
    a.say(call('Kaptan')); assert.deepEqual([...b.out.at(-1).names.values()], ['Kaptan']); o.fetch({ url: 'https://oda/?no=3&yan=' }); assert.deepEqual([...made[2].out.at(-1).names.values()], ['Kaptan']); a.say(call('fuck')); assert.equal(b.out.at(-1).names.size, 0); a.say(call('Kaptan')); a.on.close(); assert.equal(b.out.at(-1).names.size, 0);
    b.say(say(1, true)); assert.ok(!b.shut); b.say(new Uint8Array([9, 9])); assert.ok(b.shut); for (let i = 0; i < 8; i++) made[2].say(call('Ali')); assert.ok(made[2].shut, 'ad değiştirme sınırı');
  } finally { clearInterval(o.clock); globalThis.Response = R; delete globalThis.WebSocketPair; }
});
test('çevrimiçi alan: sessiz kalan durur, uzun süre sessiz kalan odadan çıkarılır', () => {
  const F = new Field(7919, false), p = F.join(); F.steer(p.id, 0); run(F, 5); assert.equal(p.aim, null); assert.deepEqual(F.lost(), []); run(F, 45); assert.deepEqual(F.lost(), [p.id]); F.steer(p.id, NaN); assert.equal(p.want, null);
});
test('robot tasarımı: geçerli kod odaya yayılır, bozuk kod boş sayılır, çıkınca silinir; eski sunucuya gitmez', () => {
  assert.equal(worn(wear('012b81')), '012b81'); assert.equal(worn(wear('')), ''); assert.equal(worn(wear('zzzzzz')), ''); assert.equal(worn(new Uint8Array([5, 1])), null); assert.equal(worn(say(1)), null); assert.deepEqual([...unpack(looks(new Map([[7, '012b81']]))).looks], [[7, '012b81']]);
  class Sock { constructor() { this.on = {}; this.out = []; } accept() {} addEventListener(k, f) { this.on[k] = f; } send(b) { this.out.push(b[0] === 3 ? { wear: b[3] } : unpack(new Uint8Array(b))); } close() { this.shut = true; } say(b) { this.on.message({ data: b.slice().buffer }); } }
  const R = globalThis.Response, made = []; globalThis.WebSocketPair = class { constructor() { this[0] = {}; this[1] = new Sock(); made.push(this[1]); } }; globalThis.Response = class { constructor(b, o) { Object.assign(this, o); } }; const o = new Oda(), join = () => o.fetch({ url: 'https://oda/?no=1&yan=' }), last = s => [...s.out.filter(m => m.looks).at(-1).looks.values()]; try {
    join(); join(); const [a, b] = made; assert.equal(a.out[0].wear, 1); a.say(wear('012b81')); assert.deepEqual(last(b), ['012b81']); join(); assert.deepEqual(last(made[2]), ['012b81']); a.on.close(); assert.deepEqual(last(b), []); for (let i = 0; i < 8; i++) b.say(wear('012b81')); assert.ok(b.shut, 'tasarım değiştirme sınırı');
  } finally { clearInterval(o.clock); globalThis.Response = R; delete globalThis.WebSocketPair; }
  return faked(() => { const F = new Field(7919), p = F.join(), go = b => { const L = new Link(() => {}, 'ws://deneme'), w = Fake.all.at(-1); L.wear('012b81'); w.readyState = 1; w.onmessage({ data: new Uint8Array(b).buffer }); w.open(F, p.id); L.close(); return w.sent.map(worn).filter(Boolean); }; assert.deepEqual(go([3, 1, 2]), []); assert.deepEqual(go([3, 1, 2, 1]), ['012b81']); });
});
test('çevrimiçi iletiler: oyuncudan yön, turbo ve izinli ad gider, bozuk ileti sayılmaz', () => {
  for (const a of [-3.1, -1, 0, .5, 3.1]) { const b = say(a); assert.equal(b.length, 3); assert.ok(Math.abs(hear(b).a - a) < .001); } assert.deepEqual([...say(null)], [2]); assert.deepEqual(hear(say(null)), { a: null, turbo: false }); assert.equal(hear(say(1, true)).turbo, true); assert.equal(hear(say(1)).turbo, false);
  assert.equal(called(call('Tilki ğ')), 'Tilki ğ'); assert.equal(called(call('')), ''); assert.equal(called(say(1)), null); assert.deepEqual([...unpack(names(new Map([[7, 'Ayşe'], [9, 'さくら']]))).names], [[7, 'Ayşe'], [9, 'さくら']]); assert.deepEqual(unpack(rules(3)), { kind: 'rules', turbo: true, room: 3 });
  for (const b of [[], [1], [1, 2], [1, 2, 3, 4], [2, 0], [3], [4], [9, 9, 9]]) assert.equal(hear(new Uint8Array(b)), null); assert.equal(hear(null), null);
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
  const N = new Link(() => {}, 'ws://deneme'), y = Fake.all[1]; N.call('Ali'); y.open(F, p.id); assert.equal(y.sent.length, 0, 'eski sunucuya ad ve turbo gitmez'); N.step(.1, 1, 9e3, true); assert.equal(y.sent[0][0], 1); N.close();
  meet.at = { room: 3, seat: 17 }; try { const G = new Link(() => {}, 'ws://deneme'), z = Fake.all[2]; assert.equal(z.url, 'ws://deneme?oda=3&yan=17'); G.call('Ali'); z.readyState = 1; z.onmessage({ data: rules(4).buffer }); z.open(F, p.id); assert.equal(called(z.sent[0]), 'Ali'); G.step(.1, 1, 9e3, true); assert.equal(z.sent[1][0], 3); assert.equal(G.spot(), `4-${p.id}`); z.close(); assert.ok(G.field); G.step(.1, 1, 1e4); G.step(.1, 1, 19e3); assert.equal(Fake.all[3].url, 'ws://deneme?oda=4', 'kopunca aynı odaya döner'); Fake.all[3].open(F, p.id); assert.equal(G.field, null); G.close(); } finally { meet.at = null; }
  const M = new Link(() => {}, 'ws://deneme'), w = Fake.all.at(-1); w.open(F, p.id); M.close(); assert.equal(w.readyState, 3); assert.ok(!M.field, 'oyundan çıkınca yeniden kurulmaz');
}));

test('çevrimiçi giriş: yalnızca kendi sitemizden ve websocket ile; başlıklar odaya geçmez', async () => {
  const seen = [], ALAN = { fetch: async (u, o) => { seen.push([u, o]); return { status: 101 }; } }, go = (h, env = { ALAN }) => onRequestGet({ env, request: { url: 'https://huppio.com/api/alan', headers: new Headers(h) } }), ok = { upgrade: 'websocket', origin: 'https://huppio.com', 'cf-connecting-ip': '192.0.2.1', cookie: 'a=b', 'user-agent': 'x' };
  assert.equal((await go({})).status, 426); assert.equal((await go({ ...ok, origin: 'https://baska.example' })).status, 403); assert.equal((await go({ upgrade: 'websocket' })).status, 403); assert.equal((await go(ok, {})).status, 503); assert.equal(seen.length, 0);
  for (const [q, u] of [['?oda=3&yan=17', '?oda=3&yan=17'], ['?oda=9', ''], ['?oda=2&yan=x&ad=y', '?oda=2']]) { await onRequestGet({ env: { ALAN }, request: { url: 'https://huppio.com/api/alan' + q, headers: new Headers(ok) } }); assert.equal(seen.pop()[0], 'https://oda/' + u); }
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
  assert.deepEqual(Object.keys(TOGETHER[l]), Object.keys(TOGETHER.tr)); for (const k of ['number', 'shown', 'bad', 'ask']) assert.ok(TOGETHER[l][k].includes('{n}')); assert.doesNotMatch(JSON.stringify(TOGETHER[l]), /—|""/);
  const v = texts(l).play.versions.snake.arena; assert.ok(v.includes('40') && v.length <= 18, v);
});

test('yön kolu: kol sürer, düğme turbodur, ikisi birbirine karışmaz, ekranın kalanı eskisi gibidir', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960], [667, 375]]) {
    const g = { id: 'snake', W, H, U: Math.min(W, H) }, s = new Stick(false), R = stickPlace(g), B = actPlace(g), pts = new Map(), press = (id, x, y) => pts.set(id, { x, y, x0: x, y0: y, on: true, fresh: true }), feed = () => { const o = s.feed(pts, g, true); for (const p of pts.values()) p.fresh = false; return o; };
    assert.ok(R.x - R.r > 0 && R.y + R.r < H && B.x + B.r < W && B.y + B.r < H && B.x - B.r - R.x - R.r > g.U * .2, `${W}x${H} arada kayıt düğmesine yer kalır`);
    press(1, R.x + R.r * .7, R.y); let o = feed(); assert.ok(o.dir.x > .99 && s.finger); Object.assign(pts.get(1), { x: R.x, y: R.y - R.r * 3 }); o = feed(); assert.ok(o.dir.y < -.95);
    // Parmak uzaklaşınca kol arkasından gelir: geri dönmek için bütün yolu geri gitmek gerekmez.
    pts.get(1).y += R.r * 1.5; assert.ok(feed().dir.y > .9); press(2, B.x, B.y); o = feed(); assert.ok(o.push && o.dir && !o.rest.length); pts.get(2).x = W / 2; pts.get(2).y = H / 3; assert.ok(feed().push, 'kayan parmak turboyu bırakmaz');
    pts.delete(2); assert.equal(feed().push, false); pts.delete(1); assert.equal(feed().dir, null); press(3, W * .7, H * .3); o = feed(); assert.equal(o.dir, null); assert.equal(o.rest.length, 1);
    pts.clear(); press(4, W * .38, H * .65); assert.equal(feed().dir, null); Object.assign(pts.get(4), { on: false, tapped: true, gone: true }); assert.deepEqual(feed().tap, { x: W * .38, y: H * .65 }); pts.clear(); pts.set(5, { x: R.x + 9, y: R.y, x0: R.x, y0: R.y, on: true, fresh: true, mouse: true }); assert.equal(feed().dir, null, 'farede kol yok');
  }
});
test('yön kolu: konvoy alanında kol yön verir, bırakınca yön kalır, sağdaki düğme turbo yapar', () => {
  Object.assign(T, playTexts('tr')); const g = new Game('snake', 640, 1280, null, { mode: 'arena', touch: true }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; g.met = true; step(3); const A = g.arena_, R = stickPlace(g), B = actPlace(g); A.me.n = 9;
  t.press(1, R.x - R.r * .6, R.y); step(2); assert.ok(g.kol); assert.ok(Math.abs(Math.abs(A.dir) - Math.PI) < .01); t.press(2, B.x, B.y); step(1); assert.equal(g.boost, true); assert.ok(Math.abs(Math.abs(A.dir) - Math.PI) < .01, 'turbo yönü değiştirmez'); t.release(2); step(2); assert.equal(g.boost, false); t.release(1); step(2); assert.ok(Math.abs(Math.abs(A.dir) - Math.PI) < .01); assert.equal(g.arrow, null); g.arenaShut();
});
test('alanda herkesin adı üstünde yazar: robotlar, oyuncular ve kendin; çarpan yazılmaz', () => {
  const g = new Game('snake', 720, 1280, null, { touch: true, mode: 'arena' }), wrote = [], x = { strokeText: s => wrote.push(s), fillText() {} }; g.arena_ = { id: 2, names: new Map([[1, 'Kaptan']]), eye: { x: 50, y: 50 }, name: '' };
  g.arenaTags(x, [{ id: 0, bot: true, x: 48, y: 50 }, { id: 1, x: 52, y: 50 }, { id: 3, x: 50, y: 52 }, { id: 4, bot: true, down: true, x: 50, y: 48 }, { id: 2, x: 50, y: 50 }], g.snakePlace()); assert.deepEqual([...wrote].sort(), ['Kaptan', 'Oyuncu 4', 'Robot 1', 'Sen'].sort());
});
