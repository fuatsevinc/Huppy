// Yastık Fırtınası: odanın kuralları, ışıkta kimin yandığı, iletiler, eski sunucuyla uyum ve oyunun kendisi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEDS, bedOf, DARK, DAWN, Den, FULL, GRACE, hello, HOLD, HX, HY, KIND, LIGHT, LIT, MORN, moving, pack, PAY, PILLOWS, rules, SEATS, STEPS, TOYS, unpack, VISITS, WARN } from '../src/net/den.js';
import { D, TICK } from '../src/net/field.js';
import { Link } from '../src/net/link.js';
import { WORLDS } from '../src/net/worlds.js';
import { AREA } from '../src/i18n/cevrimici.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { playTexts } from '../src/i18n/index.js';
import { ONLINE_MODE } from '../src/data/online.js';
import { Game } from '../src/engine/games.js';
import { T } from '../src/i18n/oyun.js';
import { PLANS } from '../src/engine/den.js';
const run = (F, s, each = () => {}) => { for (let i = 0; i < s / TICK; i++) { each(i); F.step(TICK); } }, pillows = F => F.food.size + F.fly.length + F.players.reduce((n, p) => n + p.ammo, 0);
const alone = (x, y) => { const F = new Den(3, false), p = F.join({ x, y }); p.safe = 0; return [F, p]; };

test('yastık: yataklar ve oyuncaklar odanın içindedir, birbirine değmez, kapının önü açıktır', () => {
  for (const b of BEDS) { assert.ok(Math.abs(b.x) + b.w < HX && Math.abs(b.y) + b.h < HY); for (const o of TOYS) assert.ok(Math.abs(o.x - b.x) > b.w + o.r + .6 || Math.abs(o.y - b.y) > b.h + o.r + .6, o.kind); assert.ok(b.y > 0 || Math.abs(b.x) - b.w > 2.5); } BEDS.forEach((a, i) => BEDS.slice(i + 1).forEach(b => assert.ok(Math.abs(a.x - b.x) >= a.w + b.w || Math.abs(a.y - b.y) >= a.h + b.h)));
});
test('yastık: ayak sesinden ışığa en az üç saniye vardır, sonra ışık yanar, söner ve sekizincisinde sabah olur', () => {
  assert.ok(WARN >= 3 && PLANS.sakin.warn > WARN && GRACE >= .5); const F = new Den(5), seen = []; let last = -1, at = 0; run(F, 260, () => { if (F.phase !== last) { if (last >= 0) seen.push([last, F.time - at]); last = F.phase; at = F.time; } }); assert.ok(seen.filter(s => s[0] === STEPS).every(s => s[1] > WARN - .1)); assert.ok(seen.filter(s => s[0] === LIGHT).every(s => Math.abs(s[1] - LIT) < .2)); const d = seen.findIndex(s => s[0] === DAWN); assert.equal(seen.slice(0, d).filter(s => s[0] === LIGHT).length, VISITS); assert.ok(Math.abs(seen[d][1] - MORN) < .2);
});
test('yastık: ışıkta yürüyen yanar; duran, yatakta olan ve payı içinde duran kurtulur ve puan alır', () => {
  const light = (x, y, walk) => { const [F, p] = alone(x, y); F.phase = STEPS; F.left = .01; run(F, LIT + .3, () => F.steer(p.id, F.phase === LIGHT && F.lit < walk ? (bedOf(p) && Math.sin(F.lit * 20) < 0 ? Math.PI : 0) : null)); return p; };
  assert.equal(light(0, 5, 9).falls, 1); assert.equal(light(0, 5, GRACE - .35).falls, 0); { const p = light(0, 5, 0); assert.equal(p.falls, 0); assert.equal(p.got, PAY.still); } { const b = BEDS[2], p = light(b.x, b.y, 2); assert.equal(p.falls, 0); assert.equal(p.got, PAY.bed); assert.ok(PAY.bed > PAY.still); }
});
test('yastık: yakalanan yatağa gider, sonra yeniden oynar; karanlıkta yürüyen yanmaz', () => {
  const [F, p] = alone(0, 5); F.phase = LIGHT; F.left = LIT; F.lit = 0; run(F, 1.2, () => F.steer(p.id, 0)); assert.equal(p.state, 'yandi'); assert.equal(F.throw(p), false); run(F, 1.5); assert.ok(p.slept && bedOf(p)); run(F, 4); assert.equal(p.state, 'yuru'); assert.ok(p.ammo > 0); const falls = p.falls; F.phase = DARK; F.left = 20; run(F, 6, () => F.steer(p.id, 0)); assert.equal(p.falls, falls);
});
test('yastık: her basış bir yastık atar, öndekine isabet eder, yerden yastık alınır, ışıkta atılmaz', () => {
  const [F, p] = alone(-9, 6); F.left = 60; const o = F.join({ x: -5, y: 6.5 }); o.safe = 0; p.ang = 0; p.ammo = 2; F.steer(p.id, null, true); F.steer(p.id, null, true); assert.equal(F.fly.length, 1); run(F, .5); assert.equal(p.got, PAY.hit); assert.ok(o.hit > 0 || o.safe > 0); F.steer(p.id, null, false); F.steer(p.id, null, true); assert.equal(p.ammo, 0); F.steer(p.id, null, false); run(F, 1); F.food.clear(); F.drop(p); run(F, .5, () => F.steer(p.id, Math.atan2([...F.food.values()][0]?.y - p.y || 0, [...F.food.values()][0]?.x - p.x || 1))); assert.ok(p.ammo >= 1 && p.ammo <= HOLD);
  p.cool = 0; p.ammo = 1; F.phase = LIGHT; F.left = 3; assert.equal(F.throw(p), false); assert.equal(F.fly.length, 0);
});
test('yastık: 24 kişi sığar, robotlar yer açar, yirmi beşinci giremez, yastık sayısı korunur', () => {
  const F = new Den(7); assert.equal(F.players.length, FULL); const ids = Array.from({ length: SEATS }, () => F.join().id); assert.equal(new Set(ids).size, SEATS); assert.equal(F.people, SEATS); assert.equal(F.join(), null); for (const i of ids) F.leave(i); assert.equal(F.people, 0); assert.equal(F.players.length, FULL);
  run(F, 120); assert.ok(pillows(F) >= PILLOWS && pillows(F) < PILLOWS + 40, String(pillows(F))); for (const p of F.players) assert.ok(Math.abs(p.x) < HX && Math.abs(p.y) < HY && p.ammo <= HOLD); assert.ok(F.players.some(p => p.got > 0));
});
test('yastık: robotlar çoğu zaman saklanır ama arada yakalanır; kimse hep yanmaz', () => {
  let falls = 0, n = 0; for (const seed of [1, 2, 3, 4]) { const F = new Den(seed); run(F, 190); falls += F.players.reduce((s, p) => s + p.falls, 0); n += F.players.length * VISITS; } assert.ok(falls > 3 && falls < n * .2, `${falls} / ${n}`);
});
test('yastık: iletiler yeri, evreyi ve uçan yastığı taşır, küçük kalır', () => {
  const F = new Den(5), p = F.join(); let big = 0; run(F, 9, () => { if (F.time > 1) big = Math.max(big, pack(F)(p.id).length); }); const h = unpack(hello(F, p.id)); assert.equal(h.id, p.id); assert.equal(h.food.length, F.food.size); assert.equal(h.phase, F.phase); const m = unpack(pack(F)(p.id)); assert.ok(big < 300, String(big)); assert.equal(m.near.length, F.players.length); assert.equal(m.visits, VISITS); assert.ok(Math.abs(m.left - F.left) < .02); for (const q of m.near) { const o = F.seats[q.id]; assert.ok(D(q, o) < .01); assert.equal(q.ammo, o.ammo); assert.equal(q.bot, o.bot); } assert.equal(m.fly.length, F.fly.length); assert.equal(unpack(rules(3)).v, KIND); assert.equal(new Set(Object.values(WORLDS).map(w => w.kind)).size, Object.keys(WORLDS).length);
});
test('yastık: bu odayı bilmeyen eski sunucu bağlanınca oyun cihazda robotlarla sürer', () => {
  const was = globalThis.WebSocket, made = []; globalThis.WebSocket = class { constructor(u) { this.url = u; this.readyState = 1; made.push(this); } send() {} close() { this.onclose?.(); } };
  try { for (const [first, on] of [[WORLDS.snake.rules(1), false], [null, false], [rules(1), true]]) { const heard = [], L = new Link(m => heard.push(m), 'wss://x/api/alan', WORLDS.den), ws = made.at(-1); assert.match(ws.url, /\?alan=den$/); if (first) ws.onmessage({ data: first.buffer }); ws.onmessage({ data: hello(new Den(3), 5).slice().buffer }); assert.equal(L.online, on); assert.equal(!!L.field, !on); assert.equal(heard[0].kind, 'hello'); L.close(); }
    const g = new Game('den', 844, 390, null, { touch: true, mode: 'klasik' }), n = made.length; globalThis.HUPPIO_ALAN = 'wss://x/api/alan'; g.den(.03, []); assert.equal(made.length, n, 'tek kişilik oyun sunucuya bağlanmaz'); assert.equal(g.arena_.total, FULL); g.arenaShut(); } finally { globalThis.WebSocket = was; delete globalThis.HUPPIO_ALAN; }
});
test('yastık: on dilde bütün yazılar var, düğme online odaya götürür', () => {
  assert.equal(ONLINE_MODE.den, 'arena'); const keys = Object.keys(playTexts('tr').den).sort(); for (const l of LANGS) { const P = playTexts(l); assert.ok(AREA[l].sees.den, l); assert.deepEqual(Object.keys(P.den).sort(), keys, l); assert.match(P.den.morning, /\{n\}/); assert.match(P.den.lights, /\{n\}.*\{t\}/); assert.ok(P.denCalm && P.versions.den.arena, l); }
});
const clock = f => { const was = performance.now, luck = Math.random; let now = 1000, seed = 7919; performance.now = () => now; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647; try { f(s => { now += s * 1000; }); } finally { performance.now = was; Math.random = luck; } };
// Orta karar oyuncu: yastık toplar, yakındakine atar, ayak sesinde en yakın yatağa gider; careless ise ışıkta da yürür.
const play = (g, careless) => { const A = g.arena_, M = A.me, go = q => { const d = D(q, M); g.arrow = d > .5 ? { x: (q.x - M.x) / d, y: (q.y - M.y) / d } : null; }; g.boost = false; if (careless) { g.arrow = { x: Math.cos(g.t || A.t), y: Math.sin(A.t) }; return; } if (A.phase >= LIGHT) { g.arrow = null; return; } if (A.phase === STEPS) { go([...BEDS].sort((a, b) => D(a, M) - D(b, M))[0]); return; } const o = g.den_.men.filter(o => !o.down).map(o => ({ x: o.x, y: o.z })).sort((a, b) => D(a, M) - D(b, M))[0], f = [...A.food.values()].sort((a, b) => D(a, M) - D(b, M))[0]; if (M.ammo && o) { go(o); g.boost = D(o, M) < 8 && Math.floor(A.t * 3) % 2 === 0; } else if (f) go(f); };
test('yastık: gece baştan sona oynanır, sabah olunca biter; yıldızlara ulaşılır', () => clock(tick => {
  Object.assign(T, playTexts('tr')); for (const mode of ['klasik', 'sakin']) { const g = new Game('den', 844, 390, null, { touch: true, mode }); let n = 0; g.den(.03, []); while (!g.over && n++ < 30 * 400) { tick(1 / 30); g.wait = 0; play(g); g.den(1 / 30, []); } assert.ok(g.over, mode); assert.ok(g.lives >= 2, `${mode} can ${g.lives}`); console.log(mode, 'puan', g.score, 'can', g.lives, 'süre', n / 30 | 0); const S = g.mode.stars; assert.ok(g.score >= S[1], `${mode} ${g.score}`); g.arenaShut(); }
}));
test('yastık: ışıkta hep yürüyen üç can sonra biter', () => clock(tick => {
  Object.assign(T, playTexts('tr')); const g = new Game('den', 844, 390, null, { touch: true, mode: 'klasik' }); let n = 0; g.den(.03, []); while (g.lives > 0 && n++ < 30 * 200) { tick(1 / 30); play(g, true); g.den(1 / 30, []); } assert.equal(g.lives, 0); assert.ok(g.ending > 0); assert.ok(n > 30 * 30); g.arenaShut();
}));
test('yastık: bırakınca robot durur, tuş bir kez atar, farede gösterilen yerde durur, kamerada el indirince durur', () => clock(tick => {
  Object.assign(T, playTexts('tr')); const mk = touch => { const g = new Game('den', 844, 390, null, { touch, mode: 'klasik' }); g.den(.03, []); const F = g.arena_.link.field; F.left = 60; return [g, F, F.seats[g.arena_.id]]; }, go = (g, s, hands = []) => { for (let i = 0; i < s * 30; i++) { tick(1 / 30); g.den(1 / 30, hands); } };
  { const [g, F, me] = mk(true); me.x = 0; me.y = 7; g.arena_.me.fix = true; go(g, .2); g.arrow = { x: 1, y: 0 }; go(g, 1); assert.ok(me.x > 3); g.arrow = null; go(g, .5); assert.ok(!moving(me) && g.arena_.dir === null); me.ammo = 2; go(g, .1); g.boost = true; go(g, 1); assert.ok(me.ammo >= 1 && g.arena_.threw === 1, 'basılı tutmak bir kez atar'); g.arenaShut(); }
  { const [g, F, me] = mk(true); me.x = 0; me.y = 7; g.arena_.me.fix = true; go(g, .6); const p = g.denSee({ x: 4, y: 7 }), at = g.denAt(p); assert.ok(D(at, { x: 4, y: 7 }) < .01); const l = Array.from({ length: 21 }, () => ({ ...p })), h = { l, c: p, lost: false }; go(g, 2, [h]); assert.ok(D(me, { x: 4, y: 7 }) < 1.3, `${me.x} ${me.y}`); assert.ok(!moving(me)); g.arenaShut(); }
  { const [g, F, me] = mk(false); me.x = 0; me.y = 7; g.arena_.me.fix = true; go(g, .4); const hand = k => { const o = g.denSee(g.arena_.me, .6), c = { x: o.x + 200, y: o.y }; return { c, lost: false, l: Array.from({ length: 21 }, (_, i) => ({ x: c.x + (i % 4) * 10, y: c.y - (i > 4 ? k * (i % 4) * 30 : 0) })) }; }; go(g, .6, [hand(1)]); assert.equal(g.arena_.dir !== null, true); assert.ok(me.x > 1); go(g, .5); assert.ok(!moving(me)); g.arenaShut(); }
}));
test('yastık: online odada kendi robotumuz sunucudakiyle aynı yerdedir', () => clock(tick => {
  Object.assign(T, playTexts('tr')); const g = new Game('den', 844, 390, null, { touch: true, mode: 'arena' }); g.den(.03, []); const A = g.arena_, me = A.link.field.seats[A.id]; let far = 0, n = 0; for (let i = 0; i < 30 * 60; i++) { tick(1 / 30); play(g); g.den(1 / 30, []); if (A.me.state === 'yuru' && me.state === 'yuru') { far += D(A.me, me); n++; } } assert.ok(far / n < .8, String(far / n)); assert.ok(g.score > 0); assert.equal(g.denNote().at(-1), T.arena.offline); g.arenaShut();
}));
test('yastık: üç boyut açılamazsa oda düz çizilir', () => clock(tick => {
  Object.assign(T, playTexts('tr')); const calls = [], x = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : (...a) => { calls.push(k); for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), String(k)); return { addColorStop() {} }; }, set: (o, k, v) => { o[k] = v; return true; } }); const g = new Game('den', 390, 844, null, { touch: true, mode: 'sakin' }); g.roomsBot = () => {}; g.wait = 0; for (let i = 0; i < 20; i++) { tick(1 / 30); g.den(1 / 30, []); } for (const p of [DARK, STEPS, LIGHT, DAWN]) { g.arena_.phase = p; g.den_.phase = p; g.denDraw(x, .03); } assert.ok(calls.length > 400); g.arenaShut();
}));
test('yastık: yatan robotun her karede yatağı vardır, yatağa varmadan yatmış sayılmaz', () => clock(tick => {
  Object.assign(T, playTexts('tr')); const g = new Game('den', 844, 390, null, { touch: true, mode: 'klasik' }); g.den(.03, []); let lain = 0; const F = g.arena_.link.field; for (let i = 0; i < 30 * 60; i++) { if (i % 300 === 60) { F.phase = LIGHT; F.left = 3; F.lit = 1; for (const q of F.players) if (q.state === 'yuru') Object.assign(q, { x: q.id % 2 ? 11 : -11, y: -7.6, vx: 9, vy: 0 }); g.lives = 3; } tick(1 / 30); play(g, true); g.den(1 / 30, []); for (const o of [g.den_.me, ...g.den_.men]) if (o.slept || o.tuck) { lain++; assert.ok(o.bed, `${o.id} yataksız yatıyor`); } } assert.ok(lain > 0); g.arenaShut();
}));
