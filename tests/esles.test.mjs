// Bire bir online maç: masalar, iletiler, iki cihazdaki tahtaların aynı kalması ve yazılar.
import test from 'node:test'; import assert from 'node:assert/strict';
import { NONE, PLAYING, read, state, Tables, TABLES, tell, told, WAITING } from '../src/net/match.js';
import { MATCHES } from '../src/data/esles.js'; import { ONLINE_MODE } from '../src/data/online.js'; import { MATCH } from '../src/i18n/esles.js';
import { table } from '../src/net/link.js'; import { Game, GAMES } from '../src/engine/games.js'; import { Duel } from '../src/scripts/mac.js'; import { playTexts } from '../src/i18n/index.js'; import { T } from '../src/i18n/oyun.js'; import { onRequestGet } from '../functions/api/alan.js'; import { Oda } from '../cevrimici/oda.js'; import { MatchLink } from '../src/net/match-link.js'; import { meet } from '../src/net/link.js'; import { call } from '../src/net/wire.js';
for (const f of ['shapes', 'chess', 'checkers', 'four', 'row']) await import(`../src/engine/${f}.js`);

const makeRandom = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const msg = (o = {}) => ({ round: 0, ready: false, closed: false, at: 0, move: NONE, ...o });
test('maç: iletiler gidip gelince aynı kalır, bozuk ileti kabul edilmez', () => {
  const m = { round: 9, ready: true, closed: true, at: 300, move: 4032 }; assert.deepEqual(told(tell(m)), m); assert.equal(told(new Uint8Array([6, 1])), null); assert.equal(told(new Uint8Array([6, 1, 9, 0, 0, 0, 0])), null); assert.equal(told(null), null);
  const T = new Tables(() => 0), a = T.join(), b = T.join(); assert.equal(a.t, b.t); const s = read(state(a.t, 1)); assert.deepEqual([s.me, s.room, s.phase, s.round, s.rival, s.count, s.move], [1, 1, PLAYING, 1, true, 0, NONE]); assert.equal(read(new Uint8Array(5)), null);
});
test('maç: masalar ikişer dolar, tanıdığını bekleyenin masasına yabancı oturmaz, çağrılan oturur', () => {
  const T = new Tables(), a = T.join(); assert.ok(T.tell(a.t, a.seat, msg({ ready: true, closed: true }))); const b = T.join(); assert.notEqual(b.t.no, a.t.no); const c = T.join(a.t.no); assert.equal(c.t, a.t); assert.equal(c.t.phase, PLAYING);
  const d = T.join(a.t.no); assert.equal(d.t, b.t, 'dolu masa yerine bekleyenin yanına'); const e = T.join(40); assert.equal(e.t.no, 40); assert.ok(e.t.closed); assert.equal(T.join().t.phase, WAITING); assert.equal(T.join(40).t, e.t);
  const F = new Tables(); for (let i = 0; i < TABLES * 2; i++) assert.ok(F.join()); assert.equal(F.join(), null);
});
test('maç: hamle yalnızca sırası tutunca geçer, çıkan ve susan masadan kalkar', () => {
  const T = new Tables(), { t } = T.join(); T.join(); const r = t.round; assert.ok(T.tell(t, 0, msg({ round: r, at: 0, move: 7 }))); assert.equal(T.tell(t, 1, msg({ round: r, at: 0, move: 7 })), false); assert.equal(T.tell(t, 1, msg({ round: r + 1, at: 1, move: 7 })), false); assert.ok(T.tell(t, 1, msg({ round: r, at: 1, move: 3 }))); assert.deepEqual([t.count, t.by, t.move], [2, 1, 3]);
  const first = t.first; T.tell(t, 0, msg({ round: r, ready: true })); assert.equal(t.phase, WAITING); T.tell(t, 1, msg({ round: r, ready: true })); assert.deepEqual([t.phase, t.round, t.first, t.count], [PLAYING, r + 1, 1 - first, 0]);
  for (let i = 0; i < 30; i++) { T.tell(t, 0, msg({ round: t.round })); for (const [q, seat] of T.step(5)) T.leave(q, seat); } assert.ok(t.seats[0]); assert.equal(t.seats[1], null); T.leave(t, 0); assert.equal(T.all.size, 0);
});
test('maç bağlantısı: yalnızca geçerli masa okunur', () => { assert.deepEqual(table('?masa=17'), { room: 17, seat: null }); for (const q of ['', '?masa=0', '?masa=100', '?masa=a', '?alan=3']) assert.equal(table(q), null, q); });

// İki cihaz: her oyunda iki taraf da rastgele oynar; hamleler yalnızca bağlantıdan geçer ve iki tahta hep aynı kalır.
const PLAY = {
  chess: { put: (g, r) => { const Q = g.chess_; if (Q.phase === 'bitti' || Q.S.turn < 0) return; g.chessMove(Q.moves[r() * Q.moves.length | 0]); }, same: (a, b) => a.chess_.S.B.every((v, i) => v === -b.chess_.S.B[i ^ 56]) },
  checkers: { put: (g, r) => { const Q = g.checkers_; if (Q.phase === 'bitti' || Q.turn) return; const M = g.checkersMoves(); if (M.length) g.checkersStep(M[r() * M.length | 0]); }, same: (a, b) => { const A = a.checkers_.B, B = b.checkers_.B; return A.every((v, i) => !!v === !!B[A.length - 1 - i] && Math.abs(v) === Math.abs(B[A.length - 1 - i]) && (!v || v === -B[A.length - 1 - i])); } },
  four: { put: (g, r) => { const Q = g.four_; if (g.fourMine()) { const c = Array.from({ length: Q.n }, (_, i) => i).filter(i => !Q.B[(Q.m - 1) * Q.n + i] || !Q.B[i]); g.fourDrop(c[r() * c.length | 0]); } }, same: (a, b) => a.four_.B.every((v, i) => v === -b.four_.B[i] || !v && !b.four_.B[i]) },
  row: { put: (g, r) => { const Q = g.row_; if (Q.turn || Q.end > 0) return; const c = Q.B.map((v, i) => v === null ? i : -1).filter(i => i >= 0); if (c.length) g.rowPut(c[r() * c.length | 0]); }, same: (a, b) => a.row_.B.every((v, i) => v === null ? b.row_.B[i] === null : v === 1 - b.row_.B[i]) },
};
for (const id in PLAY) test(`maç: ${id} iki cihazda aynı sürer ve aynı sonuçla biter`, () => {
  for (const seed of [11, 12, 13]) {
    const r = makeRandom(seed * 7919), log = [], say = i => ({ moves: [], at: 0, put(m) { log.push([1 - i, m]); }, close() {} }), L = [say(0), say(1)], G = L.map((l, i) => { const g = new Game(id, 1280, 720, null, { mode: MATCHES[id], touch: true }); g.duel = new Duel(MATCH.tr, l, i === seed % 2); g.wait = 0; return g; });
    let n = 0, moves = 0, lag = 0; while (!(G[0].over && G[1].over) && n++ < 40000) {
      for (const g of G) g.update(.05, []); if (log.length && ++lag > 4) { const [to, m] = log.shift(); L[to].moves.push(m); lag = 0; moves++; }
      if (!log.length && L.every(l => !l.moves.length) && G.every(g => (g[id + '_'].busy ?? 0) <= 0)) { if (id !== 'four' && id !== 'row' || G[0][id + '_'].round === G[1][id + '_'].round) assert.ok(PLAY[id].same(...G), `${id} ${seed}: tahtalar ayrıldı, ${moves}. hamle`); if (n % 6 === 0) for (const g of G) if (!g.over && !log.length) PLAY[id].put(g, r); }
    }
    assert.ok(G[0].over && G[1].over, `${id} bitmedi`); assert.ok(G.every(g => !g.duel.robot), 'kural dışı hamle sayıldı'); const [a, b] = G.map(g => g[id + '_']); if (a.wins) assert.deepEqual(a.wins, [...b.wins].reverse()); else assert.equal(a.won, b.won < 0 ? b.won : 1 - b.won); assert.ok(moves > 4);
  }
});
test('maç: kural dışı hamle gelince ve rakip çıkınca robot sürdürür', () => {
  for (const id in PLAY) { let shut = 0; const l = { moves: [65000], put() {}, close() { shut++; } }, g = new Game(id, 1280, 720, null, { mode: MATCHES[id], touch: true }); g.duel = new Duel(MATCH.tr, l, false); g.wait = 0; for (let i = 0; i < 200 && !(g.duel.robot); i++) g.update(.05, []); assert.ok(g.duel.robot && shut === 1, id); assert.equal(g.duel.word(null, false), MATCH.tr.gone); const t = g.turned(720, 1280, {}); assert.equal(t.duel, g.duel); }
});
test('maç: oyunların robotlu sürümü vardır, çoklu oyun düğmesi çıkar, yazılar on dilde tamdır', () => {
  for (const id in MATCHES) { assert.ok(GAMES.find(g => g.id === id).modes.some(m => m.id === MATCHES[id]), id); assert.equal(ONLINE_MODE[id], 'esles'); }
  const keys = o => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? keys(v).map(x => k + '.' + x) : [k + (v.match(/\{\w+\}/g) || []).sort().join('')]).sort(); assert.equal(Object.keys(MATCH).length, 10); for (const l in MATCH) { assert.deepEqual(keys(MATCH[l]), keys(MATCH.tr), l); assert.ok(!JSON.stringify(MATCH[l]).includes('—'), l); }
});

test('maç: sunucudaki masa iki bağlantıyı buluşturur, hamleyi ve izinli adı geçirir, çıkanı bildirir', async () => {
  const was = [globalThis.WebSocketPair, globalThis.Response, globalThis.setInterval, globalThis.clearInterval, globalThis.WebSocket], oda = new Oda(), urls = []; let pair, beat = null; meet.at = null;
  globalThis.Response = class { constructor(b, o) { Object.assign(this, o); } }; globalThis.setInterval = f => { beat = f; return 1; }; globalThis.clearInterval = () => { beat = null; };
  const end = () => ({ on: {}, readyState: 1, accept() {}, addEventListener(k, f) { this.on[k] = f; }, send(b) { this.other.get(b); }, close() { if (this.readyState === 3) return; this.readyState = 3; this.other.readyState = 3; this.other.shut(); } });
  globalThis.WebSocketPair = function () { const s = end(), c = pair; s.other = { get readyState() { return c.readyState; }, set readyState(v) { c.readyState = v; }, get: b => c.onmessage({ data: b }), shut: () => c.onclose() }; c.server = s; return [{}, s]; };
  // Masa bağlantı kurulur kurulmaz ilk durumu gönderir; tarayıcıdaki gibi olaylar atandıktan sonra bağlanır.
  globalThis.WebSocket = class { constructor(url) { urls.push(url); this.readyState = 1; queueMicrotask(() => { pair = this; const n = new URL(url).searchParams.get('oda') || 0; oda.fetch({ url: `https://oda/?esles=four&no=${n}` }); }); } send(b) { this.server.on.message({ data: b }); } close() { if (this.readyState === 3) return; this.readyState = 3; this.server.on.close(); } };
  try {
    const a = new MatchLink('four', 'wss://x/api/alan'); await null; assert.ok(a.online && !a.live); a.step(1000, true); const b = new MatchLink('four', 'wss://x/api/alan'); await null; assert.ok(a.live && b.live); assert.notEqual(a.s.me, b.s.me); assert.equal(a.s.first, b.s.first); assert.equal(urls[0], 'wss://x/api/alan?esles=four');
    a.put(3); a.put(5); b.put(2); assert.deepEqual(b.moves, [3, 5]); assert.deepEqual(a.moves, [2]); a.call('Zıpzıp'); assert.equal(b.names.get(a.s.me), 'Zıpzıp'); b.call('sik'); assert.equal(a.names.has(b.s.me), false);
    for (let i = 0; i < 3; i++) beat(); assert.ok(a.live); b.close(); assert.ok(a.online && !a.live && !a.s.rival); assert.equal(a.spot(), '1'); a.step(5000, true); assert.ok(a.s.closed); meet.at = null; const c = new MatchLink('four', 'wss://x/api/alan'); await null; assert.notEqual(c.s.room, a.s.room); meet.at = { room: 1, seat: null }; const d = new MatchLink('four', 'wss://x/api/alan'); await null; assert.equal(d.s.room, 1); assert.ok(d.live && a.live); assert.ok(a.moves.length === 0); a.ws.send(new Uint8Array([9])); assert.ok(a.failed && !d.live); c.close(); d.close(); assert.equal(beat, null, 'boş sunucu çalışmaya devam etmez');
  } finally { [globalThis.WebSocketPair, globalThis.Response, globalThis.setInterval, globalThis.clearInterval, globalThis.WebSocket] = was; meet.at = null; }
});
test('maç: site köprüsü yalnızca geçerli oyunu ve masayı geçirir', async () => {
  const asks = [], env = { ALAN: { fetch: r => { asks.push(new URL(r.url || r)); return { status: 101 }; } } }, go = q => onRequestGet({ request: new Request('https://huppio.com/api/alan' + q, { headers: { Upgrade: 'websocket', Origin: 'https://huppio.com' } }), env });
  for (const q of ['?esles=chess', '?esles=chess&oda=42', '?esles=chess&oda=100', '?esles=../x&oda=42']) await go(q); assert.deepEqual(asks.map(u => [u.searchParams.get('esles'), u.searchParams.get('oda')]), [['chess', null], ['chess', '42'], ['chess', null], [null, null]]);
});
