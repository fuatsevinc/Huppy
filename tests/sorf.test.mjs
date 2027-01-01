// Dalga Kupası: pistler, kurallar, iletiler, eski sunucuyla uyum ve oyunun kendisi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apart, END, FULL, GRID, hello, KIND, lay, pack, PRIZE, Regatta, ride, rider, RIDERS, rules, TICK, TRACKS, TURN, unpack, where } from '../src/net/surge.js';
import { Link } from '../src/net/link.js';
import { WORLDS } from '../src/net/worlds.js';
import { AREA } from '../src/i18n/cevrimici.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { playTexts } from '../src/i18n/index.js';
import { ONLINE_MODE } from '../src/data/online.js';
import { Game } from '../src/engine/games.js';
import { T } from '../src/i18n/oyun.js';
import '../src/engine/surf.js';
import { LOOKS, over, prop } from '../src/engine/surf-world.js';
const run = (F, s, each = () => {}) => { for (let i = 0; i < s / TICK; i++) { each(i); F.step(TICK); } };

test('dalga kupası: sekiz pistin viraji kanala sığar, kolları birbirine değmez, üstündekiler kanalın içindedir', () => {
  assert.equal(TRACKS.length, 8); assert.equal(new Set(TRACKS.map(t => t.id)).size, 8);
  TRACKS.forEach((_, no) => { const D = lay(no), { pts, len, N } = D.M; assert.ok(len > 600 && len < 1100, `${D.id} ${len}`); assert.ok(Math.max(...pts.map(p => Math.abs(p.k))) < 1 / D.half, D.id); for (let i = 0; i < N; i += 5) for (let j = i + 60; j < N; j += 5) if (N - j + i > 60) assert.ok(Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z) > D.half * 2 + 6, `${D.id} ${i} ${j}`);
    assert.ok(D.ramps.length >= 3 && D.gates.length >= 2 && D.buoys.length >= 2 && D.pils.length >= 20, D.id); for (const o of [...D.gates, ...D.ramps, ...D.buoys, ...D.pils]) assert.ok(Math.abs(o.x) < D.half - .9 && o.s > 0 && o.s < len, D.id); assert.equal(lay(no), D); });
});
test('dalga kupası: her pistin görünüşü vardır, kıyıdaki her yapı kurulur', () => {
  const names = new Set(['fan0', 'fan5']); for (const t of TRACKS) { const L = LOOKS[t.id]; assert.ok(L, t.id); for (const r of L.rows) r[0].forEach(n => names.add(n)); for (const b of L.big) names.add(b[0]); for (const [k, , ...a] of L.over) { const o = over[k](t.half * 2, ...a); assert.ok(o.solid.length + (o.glow?.length || 0) > 3); } } for (const n of names) { const p = prop(n).solid.attributes.position; assert.ok(p.count > 50 && p.array.every(Number.isFinite), n); }
});
test('dalga kupası: kapı hızlandırır, rampa uçurur, şamandıra yavaşlatır, duvar geçirmez, pil süre sonra döner', () => {
  const D = lay(0), go = (o, s = 1) => { const p = rider(0, { v: 20, ...o }), ev = []; for (let i = 0; i < s * 60; i++) ride(D, p, 1 / 60, false, ev); return [p, ev]; }, g = D.gates[0], r = D.ramps[0], b = D.buoys[0], c = D.pils.find(q => !q.up);
  { const [p, ev] = go({ s: g.s - 2, x: g.x }, .3); assert.ok(ev.includes('kapi') && p.boost > 1 && p.v > 20.5); } { const [p, ev] = go({ s: r.s - 2, x: r.x }, .5); assert.ok(ev.includes('rampa') && p.h > 1); const [q, e] = go({ s: r.s - 2, x: r.x }, 2.2); assert.ok(e.includes('indi') && q.h === 0 && q.en > .5); } { const [p, ev] = go({ s: b.s - 2, x: b.x }, .25); assert.ok(ev.includes('samandira') && p.v < 16); }
  { const [p] = go({ s: 5, aim: 1 }, 4); assert.ok(Math.abs(p.x) <= D.half - .69); } { const p = rider(0, { s: c.s, x: c.x }), ev = []; ride(D, p, 1 / 60, false, ev); ride(D, p, 1 / 60, false, ev); assert.equal(ev.filter(e => e === 'pil').length, 1); p.t += 20; p.s = c.s; p.x = c.x; ride(D, p, 1 / 60, false, ev); assert.equal(ev.filter(e => e === 'pil').length, 2); }
  { const a = go({ s: 5, turbo: true, en: 1 }, 2)[0], z = go({ s: 5, en: 1 }, 2)[0]; assert.ok(a.s > z.s + 4 && a.en < .5); }
});
test('dalga kupası: 12 kişi sığar, robotlar yer açar, on üçüncü giremez, çıkanın yerine robot gelir', () => {
  const F = new Regatta(7); assert.equal(F.players.length, FULL); const ids = Array.from({ length: RIDERS }, () => F.join().id); assert.equal(new Set(ids).size, RIDERS); assert.equal(F.people, RIDERS); assert.equal(F.join(), null); for (const i of ids) F.leave(i); assert.equal(F.people, 0); assert.ok(F.players.length >= FULL - 1);
});
test('dalga kupası: online yarış başlar, biter, ödül verir ve sıradaki piste geçer; sekiz yarışta sekiz pist görülür', () => {
  const F = new Regatta(99), h = F.join(), seen = new Set([F.track.id]); run(F, GRID + .2, () => F.steer(h.id, 0)); assert.equal(F.phase, 1); let got = 0; run(F, 200, i => { if (F.round) return; got = h.got; F.mind(h, 0, null, h.who ||= { v: 1, lane: 0, wit: .5 }); F.steer(h.id, h.aim * TURN, h.turbo); }); assert.ok(F.round >= 1); assert.ok(got >= PRIZE[RIDERS - 1]); for (let i = 0; i < 8; i++) { seen.add(F.track.id); F.next(); } assert.equal(seen.size, 8); assert.ok(END > 4);
});
test('dalga kupası: iletiler yeri, sırayı ve turboyu taşır, küçük kalır', () => {
  const F = new Regatta(5), p = F.join(); run(F, GRID + 8); const h = unpack(hello(F, p.id)); assert.equal(h.no, F.track.no); assert.equal(h.phase, 1); assert.equal(h.laps, F.laps); const b = pack(F)(p.id), m = unpack(b); assert.ok(b.length < 260, String(b.length)); assert.equal(m.near.length, F.players.length); for (const q of m.near) { const o = F.seats[q.id]; assert.ok(Math.abs(q.s - o.s) < .2 && Math.abs(q.x - o.x) < .1 && Math.abs(q.h - o.h) < .1); } assert.equal(unpack(rules(3)).v, KIND);
});
test('dalga kupası: bu yarışı bilmeyen eski sunucu bağlanınca oyun cihazda robotlarla sürer', () => {
  const was = globalThis.WebSocket, made = []; globalThis.WebSocket = class { constructor(u) { this.url = u; this.readyState = 1; made.push(this); } send() {} close() { this.onclose?.(); } };
  try { for (const [first, on] of [[WORLDS.snake.rules(1), false], [null, false], [rules(1), true]]) { const heard = [], L = new Link(m => heard.push(m), 'wss://x/api/alan', WORLDS.surf), ws = made.at(-1); assert.match(ws.url, /\?alan=surf$/); if (first) ws.onmessage({ data: first.buffer }); ws.onmessage({ data: hello(new Regatta(3), 5).slice().buffer }); assert.equal(L.online, on); assert.equal(!!L.field, !on); assert.equal(heard[0].kind, 'hello'); L.close(); } } finally { globalThis.WebSocket = was; }
});
test('dalga kupası: on dilde yazısı ve sekiz pistin adı var, düğme yarışa götürür', () => {
  assert.equal(ONLINE_MODE.surf, 'arena'); for (const l of LANGS) { const P = playTexts(l); assert.ok(AREA[l].sees.surf, l); assert.deepEqual(Object.keys(P.surf).sort(), ['boost', 'fist', 'hand', 'last', 'left', 'ramp', 'start', 'stick', 'touch', 'wait', 'win']); for (const k of ['start', 'win', 'left']) assert.match(P.surf[k], /\{n\}/); assert.equal(new Set(TRACKS.map(t => P.versions.surf[t.id])).size, 8, l); }
});
const clock = f => { const was = performance.now, luck = Math.random; let now = 1000, seed = 7919; performance.now = () => now; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647; try { f(s => { now += s * 1000; }); } finally { performance.now = was; Math.random = luck; } };
// Orta karar oyuncu: virajda ortada kalmaya çalışır, yakındaki pile yönelir, düz yerde turbo açar.
const drive = (T_, me) => { const near = [...T_.gates, ...T_.ramps, ...T_.pils].filter(o => { const d = apart(T_, o.s, me.s); return d > 4 && d < 24; }).sort((a, b) => apart(T_, a.s, me.s) - apart(T_, b.s, me.s))[0]; return [Math.max(-1, Math.min(1, ((near?.x ?? 0) - me.x) * .35)), me.en > .3 && Math.abs(where(T_.M, me.s + 14).k) < .02]; };
test('dalga kupası: kupa dört ayrı pistte oynanır ve biter, yıldızlar ulaşılır; tek pist üç turdur', () => clock(() => {
  Object.assign(T, playTexts('tr')); for (const mode of ['klasik', 'sakin']) { const g = new Game('surf', 844, 390, null, { touch: true, mode, kind: 'kupa' }), seen = new Set(); g.wait = 0; let n = 0; while (!g.over && n++ < 30 * 900) { if (g.wait > 0) g.wait = 0; const Q = g.surf_; if (Q) { seen.add(Q.T.id); const [x, b] = drive(Q.T, Q.me); g.arrow = { x, y: 0 }; g.boost = b; } g.surf(1 / 30, []); } assert.ok(g.over, mode); assert.equal(seen.size, 4); console.log(mode, 'puan', g.score, 'yer', g.surf_.places.join(), 'süre', n / 30 | 0); assert.ok(g.score > 60, String(g.score)); }
  const g = new Game('surf', 844, 390, null, { touch: true, mode: 'klasik', kind: 'koy' }); g.surf(1 / 30, []); assert.equal(g.surf_.T.id, 'koy'); assert.equal(g.surf_.laps, 3); assert.equal(g.surf_.list.length, 1);
}));
test('dalga kupası: kamerada el yön verir, yumruk turbo açar; dokunmada düğmenin üstündeki parmak yönü değiştirmez', () => clock(() => {
  Object.assign(T, playTexts('tr')); const g = new Game('surf', 1280, 720, null, { mode: 'klasik', kind: 'gece' }); g.wait = 0; g.arrow = null; const hand = (x, k) => ({ c: { x, y: 400 }, l: Array.from({ length: 21 }, (_, i) => ({ x: x + (i % 4) * 10, y: 400 - (i > 4 ? k * (i % 4) * 30 : 0) })) }); g.surf(1 / 30, [hand(1100, 1)]); assert.ok(g.surf_.steer > .5); g.surf(1 / 30, [hand(180, 1)]); assert.ok(g.surf_.steer < -.5); g.surf(1 / 30, [hand(640, 1)]); assert.equal(g.surf_.steer, 0); g.surf(1 / 30, []); assert.equal(g.surf_.steer, 0);
}));
test('dalga kupası: online yarış robotlarla oynanır, kendi robotumuz sunucudakiyle aynı yerdedir, ödül gelir', () => clock(tick => {
  const g = new Game('surf', 844, 390, null, { touch: true, mode: 'arena' }); g.wait = 0; Object.assign(T, playTexts('tr')); g.surf(.03, []); const A = g.arena_, F = A.link.field, me = F.seats[A.id]; assert.ok(A.me && A.track && F); let far = 0, n = 0; for (let i = 0; i < 30 * 170 && !A.shown; i++) { tick(1 / 30); const [x, b] = drive(A.track, A.me); g.arrow = { x, y: 0 }; g.boost = b; g.surf(1 / 30, []); if (A.phase === 1 && F.phase === 1 && !A.me.end) { far += Math.hypot(A.me.s - me.s, A.me.x - me.x); n++; } } assert.ok(n > 600); assert.ok(far / n < 2.5, String(far / n)); assert.ok(A.shown, 'yarış bitmedi'); assert.ok(g.surf_.riders.length >= FULL); assert.ok(g.score >= PRIZE[7], String(g.score)); console.log('online puan', g.score, 'fark', (far / n).toFixed(2)); g.arenaShut(A);
}));
