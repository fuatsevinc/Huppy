// Online yarış: kurallar, iletiler, bağlantı, oda ve metinler.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILL, LOBBY, PLACES, Race, read, state, STEP, table, tell, told, WAITING, RUNNING, ENDED } from '../src/net/race.js';
import { RaceLink } from '../src/net/race-link.js';
import { meet } from '../src/net/link.js';
import { call } from '../src/net/wire.js';
import { RACES } from '../src/data/yaris.js';
import { ONLINE_MODE, together } from '../src/data/online.js';
import { catalog } from '../src/data/catalog.js';
import { GAMES } from '../src/engine/games.js';
import { RACE } from '../src/i18n/yaris.js';
import { PARTY } from '../src/i18n/birlikte.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { Oda } from '../cevrimici/oda.js';
import { onRequestGet } from '../functions/api/alan.js';
import { Players } from '../src/scripts/oyuncu.js';

const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647, run = (R, s) => { for (let t = 0; t < s; t += STEP) R.step(STEP); };
const say = (R, p, m) => R.tell(p.id, { round: R.round, ready: false, done: false, score: 0, ...m });

test('online yarış: süresi ve puanı oyunların süreli sürümüyle aynıdır, hiçbir süreli oyun dışarıda kalmaz', () => {
  const want = Object.fromEntries(GAMES.flatMap(g => (g.modes || []).filter(m => m.id === 'sure').map(m => [g.id, [m.def.time, m.stars[1]]]))); assert.deepEqual(RACES, want);
});
test('online yarış: robotlar 8 yarışçıya tamamlar, insan geldikçe azalır, 40 kişi sığar', () => {
  const R = new Race('slice', dice(7919)); assert.equal(R.players.length, FILL); R.join(); assert.equal(R.players.length, FILL); assert.equal(R.people.length, 1); while (R.people.length < PLACES) assert.ok(R.join()); assert.equal(R.join(), null); assert.equal(R.players.length, PLACES);
});
test('online yarış: geri sayım, koşu, sonuç ve yeni yarış', () => {
  const R = new Race('slice', dice(7919)), a = R.join(), b = R.join(); assert.equal(R.phase, WAITING); run(R, LOBBY + 1); assert.equal(R.phase, RUNNING); assert.ok(a.racing && b.racing);
  const late = R.join(); assert.equal(late.racing, false); say(R, late, { ready: true }); say(R, a, { score: 50 }); assert.equal(a.score, 50); R.tell(a.id, { round: R.round - 1, score: 9, ready: false, done: false }); assert.equal(a.score, 50, 'eski yarışın iletisi sayılmaz');
  run(R, 63); say(R, a, { score: 90, done: true }); assert.equal(R.phase, RUNNING); say(R, b, { score: 40, done: true }); say(R, a, { score: 500 }); assert.equal(a.score, 90, 'bitirenin puanı değişmez'); R.step(STEP);
  assert.equal(R.phase, WAITING, 'bekleyen varsa yenisi hemen toplanır'); say(R, late, { ready: false }); run(R, 20); assert.equal(R.phase, WAITING, 'hazır kimse yokken başlamaz'); say(R, b, { ready: true }); run(R, LOBBY + 1); assert.ok(R.phase === RUNNING && b.racing && !a.racing);
});
test('online yarış: bitirmeyen beklenmez, çıkan yarışı kilitlemez, sessiz kalan çıkarılır', () => {
  const R = new Race('slice', dice(7919)), a = R.join(); run(R, 9); run(R, 80); assert.equal(R.phase, ENDED); assert.ok(R.players.every(p => !p.racing || p.done)); run(R, 60); assert.deepEqual(R.lost(), [a.id]);
  const Q = new Race('slice', dice(31)), c = Q.join(), d = Q.join(); run(Q, 9); Q.leave(c.id); say(Q, d, { score: 3, done: true }); Q.step(STEP); assert.equal(Q.phase, ENDED);
});
test('online yarış: robotların puanı düşmez ve sonunda oyuna uygun kalır', () => {
  for (const id of Object.keys(RACES)) { const R = new Race(id, dice(7919)); R.join(); run(R, 9); const was = new Map(); for (let t = 0; t < RACES[id][0] + 5; t += STEP) { R.step(STEP); for (const p of R.players) if (p.bot) { assert.ok(p.score >= (was.get(p.id) || 0)); was.set(p.id, p.score); } } for (const p of R.players) if (p.bot) assert.ok(p.done && p.score > 0 && p.score <= RACES[id][1] * 1.2, id); }
});
test('online yarış iletileri: aynı biçimde açılır, bozuk ileti sayılmaz', () => {
  const m = { round: 7, ready: true, done: false, score: 70000 }; assert.deepEqual(told(tell(m)), m); for (const b of [null, new Uint8Array([5]), new Uint8Array([5, 1, 9, 0, 0, 0]), new Uint8Array(7)]) assert.equal(told(b), null);
  const R = new Race('slice', dice(7919)), p = R.join(), s = read(state(R, 3)(p.id)); assert.equal(s.me, p.id); assert.equal(s.room, 3); assert.equal(s.list.length, FILL); assert.equal(read(new Uint8Array([5, 1, 2])), null); assert.equal(read(new Uint8Array([3, 1, 2])), null);
  assert.deepEqual(table([{ id: 1, score: 5 }, { id: 2, score: 9 }, { id: 3, score: 5 }]).map(p => [p.id, p.rank]), [[2, 1], [1, 2], [3, 2]]);
});
class Sock { static all = []; constructor(url) { this.url = url; this.out = []; this.readyState = 1; Sock.all.push(this); } send(b) { this.out.push(b); } close() { this.readyState = 3; this.onclose?.(); } get(b) { this.onmessage({ data: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }); } }
const faked = f => { const was = globalThis.WebSocket; globalThis.WebSocket = Sock; Sock.all = []; meet.at = null; try { return f(); } finally { globalThis.WebSocket = was; meet.at = null; } };
test('online yarış bağlantısı: sunucu yoksa ya da yarışı bilmiyorsa cihazda robotlarla kurulur', () => faked(() => {
  const a = new RaceLink('slice', ''); assert.ok(a.local && !a.online); assert.equal(Sock.all.length, 0); for (let i = 0; i < 40; i++) a.step(.25, i * 250, { ready: a.s.phase === WAITING, done: false, score: 0 }); assert.equal(a.s.phase, RUNNING);
  const b = new RaceLink('slice', 'wss://x/api/alan'), ws = Sock.all[0]; assert.equal(ws.url, 'wss://x/api/alan?yaris=slice'); ws.get(new Uint8Array([3, 1, 1])); assert.ok(b.local && !b.online); assert.equal(ws.readyState, 3); a.close(); b.close();
}));
test('online yarış bağlantısı: yalnızca puan, hazır ve bitti gider; izinli ad ayrıca; kopunca sonraki yarışta yeniden bağlanır', () => faked(() => {
  meet.at = { room: 2, seat: 5 }; const L = new RaceLink('slice', 'wss://x/api/alan'), ws = Sock.all[0], R = new Race('slice', dice(7919)), p = R.join(); assert.equal(ws.url, 'wss://x/api/alan?yaris=slice&oda=2'); ws.get(state(R, 4)(p.id)); assert.ok(L.online); assert.equal(meet.at.room, 4, 'oda doluysa düştüğü oda hatırlanır');
  for (let i = 0; i < 100; i++) L.step(.03, 1000 + i * 30, { ready: false, done: false, score: i }); assert.ok(ws.out.length <= 10); assert.ok(ws.out.every(b => told(b))); L.call('Kaptan'); assert.deepEqual(ws.out.at(-1), call('Kaptan')); assert.equal(L.spot(), '4'); ws.close(); assert.ok(L.dead && !L.local && L.s); L.dial(); assert.equal(Sock.all.length, 2); L.close(); assert.equal(Sock.all[1].readyState, 3);
}));
test('yarış odası: iki oyuncu birbirini görür, ad süzülür, bozuk ileti gönderen çıkarılır', () => {
  const was = [globalThis.WebSocketPair, globalThis.Response, globalThis.setInterval, globalThis.clearInterval], made = []; let beat;
  globalThis.WebSocketPair = function () { const ws = { on: {}, out: [], accept() {}, addEventListener(k, f) { this.on[k] = f; }, send(b) { this.out.push(b); }, close() { this.shut = true; } }; made.push(ws); return [{}, ws]; }; globalThis.Response = class { constructor(b, o) { Object.assign(this, o); } }; globalThis.setInterval = f => { beat = f; return 1; }; globalThis.clearInterval = () => { beat = null; };
  try {
    const o = new Oda(), go = q => o.fetch({ url: 'https://oda/' + q }).status, hit = (ws, b) => ws.on.message({ data: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }); assert.equal(go('?no=2&yaris=slice'), 101); assert.equal(go('?no=2&yaris=slice'), 101); const [a, b] = made, s = read(a.out[0]); assert.equal(s.room, 2);
    hit(a, call('Kaptan')); assert.equal(b.out.at(-1)[0], 4); hit(a, call('fuck')); assert.equal(b.out.at(-1)[1], 0); o.field.start(); hit(a, tell({ round: 1, ready: false, done: false, score: 12 })); beat(); assert.equal(read(b.out.at(-1)).list.find(p => p.id === s.me).score, 12);
    assert.equal(go('?no=2&yaris=slice'), 409, 'koşan odaya yabancı girmez'); assert.equal(go('?no=2&yaris=slice&bekle=1'), 101); hit(b, new Uint8Array([9, 9])); assert.ok(b.shut); a.on.close(); made[2].on.close(); assert.equal(beat, null); assert.equal(o.field, null);
  } finally { [globalThis.WebSocketPair, globalThis.Response, globalThis.setInterval, globalThis.clearInterval] = was; }
});
test('yarışa giriş: yalnızca oyunun kimliği ve oda geçer', async () => {
  const seen = [], ALAN = { fetch: u => { seen.push(u); return { status: 101 }; } }; for (const [q, u] of [['?yaris=slice', '?yaris=slice'], ['?yaris=slice&oda=3&yan=4&ad=x', '?yaris=slice&oda=3'], ['?yaris=../x', '']]) { await onRequestGet({ env: { ALAN }, request: { url: 'https://huppio.com/api/alan' + q, headers: new Headers({ upgrade: 'websocket', origin: 'https://huppio.com' }) } }); assert.equal(seen.pop(), 'https://oda/' + u); }
});
test('takma ad izni: Robot Konvoyu için verilen izin öbür online oyunlara sayılmaz', () => { let s = null; const P = new Players(() => ({ getItem: () => s, setItem: (_, v) => { s = v; }, removeItem: () => { s = null; } })), c = P.create('Kaptan', 'robot-merhaba'); P.reveal(c.id, true); assert.equal(P.mine.acik, true); P.reveal(c.id, 2); assert.equal(P.mine.acik, 2); P.reveal(c.id, false); assert.ok(!P.mine.acik); });
test('birlikte oyna sırası: Robot Konvoyu başta, iki kişilikler de görünür', () => { const all = catalog('tr'), pair = all.filter(g => ['hockey', 'chess', 'row'].includes(g.id)), l = together(all, pair); assert.equal(l[0].id, 'snake'); assert.ok(l.slice(0, 12).some(g => g.id === 'chess')); assert.equal(new Set(l).size, l.length); assert.ok(Object.keys(ONLINE_MODE).every(id => all.some(g => g.id === id))); });
for (const l of LANGS) test(`${l} online yarış metinleri eksiksiz`, () => {
  const o = RACE[l], all = JSON.stringify(o); assert.deepEqual(Object.keys(o), Object.keys(RACE.tr)); assert.deepEqual(Object.keys(o.meet), Object.keys(RACE.tr.meet)); assert.deepEqual(Object.keys(PARTY[l]), Object.keys(PARTY.tr)); assert.doesNotMatch(all, /—|""/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış');
  for (const k of ['wait', 'rest', 'bot', 'player', 'place']) assert.ok(o[k].includes('{n}'), k); assert.ok(o.place.includes('{r}') && o.meet.ask.includes('{n}') && o.privacy.includes('{v}') && o.families.includes('{v}'));
});
