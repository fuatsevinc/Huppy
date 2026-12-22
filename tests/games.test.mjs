// Oyun kuralları tarayıcısız sınanır: her oyun rastgele ellerle 90 saniye çalışır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CATALOG, CATEGORIES } from '../src/data/catalog.js';
import { Game, GAMES, SPRITES, ROLLS, spriteFile } from '../src/engine/games.js';
import { handAt } from '../src/engine/hand.js';
import { bodyAt } from '../src/engine/body.js';
import { SONGS, Fingers, bend, chart, fingering } from '../src/engine/music.js';

test('her oyunun içeriği ve kapağı var', () => {
  assert.equal(new Set(CATALOG.map(g => g.slug)).size, CATALOG.length);
  for (const g of CATALOG) {
    assert.match(g.slug, /^[a-z0-9-]+$/); assert.ok(CATEGORIES.some(c => c.id === g.category), g.slug);
    assert.ok(g.steps.length >= 3 && g.tips.length >= 3 && g.about.length > 60, g.slug);
    assert.ok(existsSync(new URL(`../public/kapaklar/${g.slug}.webp`, import.meta.url)), `${g.slug} kapağı yok: npm run thumbs`);
  }
});

test('oyunların kullandığı bütün resimler var', () => { for (const n of [...SPRITES, ...Object.values(ROLLS), ...GAMES.map(g => g.icon)]) assert.ok(existsSync(new URL('../public/' + spriteFile(n), import.meta.url)), `${n} yok: npm run thumbs`); });

for (const g of CATALOG.filter(g => g.id !== 'free' && g.category !== 'beden')) for (const [W, H] of [[1280, 720], [720, 1280]]) test(`${g.name} ${W}x${H} hatasız çalışır`, () => {
  const game = new Game(g.id, W, H, null), U = Math.min(W, H), t = [{ l: null, hs: 0 }, { l: null, hs: 0 }];
  for (let i = 0; i < 90 * 20; i++) {
    t.forEach((h, k) => { const s = U * .4; h.hs = s * .5; h.l = handAt(i % 60 < 30 ? 'open' : 'point', W * (.5 + .4 * Math.sin(i / (7 + k * 4))), H * (.6 + .35 * Math.cos(i / (9 + k * 3))), s); });
    game.update(.05, i % 200 < 20 ? [] : t);
    assert.ok(Number.isFinite(game.score) && game.score >= 0); for (const o of game.items) assert.ok(Number.isFinite(o.x + o.y));
  }
  if (g.id !== 'drums' && g.id !== 'piano' && g.id !== 'wave' && game.def.time) assert.ok(game.over, 'süreli oyun bitmeli');
  game.stop();
});

// Vücut oyunları: doğru oynayan puan alır, yerinden kıpırdamayan kaybeder.
const S = 430, HIP = 330, X = 640;
function playBody(id, move, seconds) {
  const g = new Game(id, 1280, 720, null), ask = new Set(); let prev = null;
  for (let i = 0; i < seconds * 25; i++) { const m = move?.(g, i / 25) || {}; const p = m.hidden ? null : bodyAt(m.q, m.x ?? X, m.y ?? HIP, S); g.body = p && { p, prev }; prev = p; g.update(.04, []); if (g.ask) ask.add(g.ask); if (g.over) break; }
  g.ask_ = ask; return g;
}
const smart = {
  dodge: g => { const w = g.walls?.find(w => !w.done); if (!w || w.t < w.T - .2) return { x: w?.kind === 'yan' ? X - w.side * 120 : X }; return w.kind === 'alt' ? { y: HIP - 45 } : w.kind === 'üst' ? { y: HIP + 80 } : { x: 640 - w.side * 120 }; },
  pose: g => ({ q: g.want || {} }),
};
smart.kick = (() => { let x = 640; return g => { const b = g.items[0]; if (b) x += Math.max(-25, Math.min(25, b.x - 85 - x)); return { x, q: b && b.vy > 0 && b.y > 500 ? { tr: 24, sr: 6 } : {} }; }; })();
smart.keeper = g => { const s = g.shots?.[0]; if (!s) return {}; const side = s.x > 640 ? 1 : -1; if (s.y > HIP + S * .13) { const a = 35, x = s.x - side * S * .37; return { x, q: side > 0 ? { tr: a, sr: a } : { tl: a, sl: a } }; } const sh = HIP - S * .33, a = Math.atan2(Math.abs(s.x - 640) - S * .11, s.y - sh) * 180 / Math.PI, x = s.x - side * (S * .11 + Math.sin(a * Math.PI / 180) * S * .3); return { x, q: side > 0 ? { ar: a, fr: a } : { al: a, fl: a } }; };
smart.fight = (() => { let k = 0; return g => { const t = g.pads_?.[0]; k = (k + 1) % 4; if (!t || k < 2) return {}; const side = t.x > 640 ? 1 : -1, o = t.foot ? { x: 640 + side * S * .065, y: HIP } : { x: 640 + side * S * .11, y: HIP - S * .33 }, a = Math.atan2(Math.abs(t.x - o.x), t.y - o.y) * 180 / Math.PI; return { q: t.foot ? (side > 0 ? { tr: a, sr: a } : { tl: a, sl: a }) : (side > 0 ? { ar: a, fr: a } : { al: a, fl: a }) }; }; })();
for (const id of ['kick', 'keeper', 'dodge', 'pose', 'fight']) test(`${id}: iyi oynayan puan alır`, () => { const g = playBody(id, smart[id], 60); assert.ok(g.score >= 8, `puan ${g.score}, can ${g.lives}`); });
for (const id of ['kick', 'keeper', 'dodge', 'pose']) test(`${id}: kıpırdamayan kaybeder`, () => { const g = playBody(id, null, 90); assert.ok(g.over, `bitmedi, puan ${g.score}`); });
test('vücut görünmeden oyun başlamaz, kaybolunca durur', () => {
  const g = playBody('keeper', () => ({ hidden: true }), 5); assert.equal(g.t, 0); assert.ok(g.ask_.has('Kameranın karşısına geç'));
  const near = playBody('keeper', () => ({ y: 560 }), 5); assert.equal(near.t, 0); assert.ok(near.ask_.has('Geri çekil, ayakların görünsün'));
  const gone = playBody('dodge', (_, s) => ({ hidden: s > 6 }), 15); assert.ok(gone.t < 3 && !gone.over);
});

// El oyunlarının ortak davranışı.
const hand = (x, y, s = 200, pose = 'open') => ({ l: handAt(pose, x, y, s), hs: s * .5 }), run = (g, s, tracks) => { for (let i = 0; i < s * 30; i++) g.update(1 / 30, typeof tracks === 'function' ? tracks(i / 30) : tracks); return g; };
const moveTo = (h, x, y) => { h.l = handAt('open', x, y, 200); };
test('el görünmeden oyun başlamaz, el inince bekler, dönünce sürer', () => {
  const g = run(new Game('slice', 1280, 720, null), 10, []); assert.equal(g.t, 0); assert.equal(g.lives, 3); assert.match(g.ask, /Elini/);
  const h = [hand(100, 700, 60)]; run(g, 5, h); assert.ok(g.t > 1); run(g, 1.6, []); const t = g.t, n = g.lives; run(g, 20, []); assert.equal(g.t, t); assert.equal(g.lives, n);
  run(g, .5, h); assert.equal(g.t, t, 'dönüşte kısa geri sayım olmalı'); run(g, 1.5, h); assert.ok(g.t > t || g.over);
});
test('iki elin sırası değişince boşuna vuruş sayılmaz', () => {
  const g = new Game('drums', 1280, 720, null), d = g.drumSet(), a = hand(d[5].x, d[5].y + 100), b = hand(d[6].x, d[6].y + 100); let n = 0; g.burst = () => n++;
  run(g, .5, [a, b]); n = 0; for (let i = 0; i < 40; i++) g.update(1 / 30, i % 2 ? [a, b] : [b, a]); assert.equal(n, 0);
});
test('davula inen el çalar, kalkan el üstteki zili çalmaz', () => {
  const g = new Game('drums', 1280, 720, null), s = g.drumSet().find(d => d.n === 'crash'), h = hand(s.x, s.y + 420); let n = []; g.sound = { drum: k => n.push(k) };
  run(g, .3, [h]); for (let i = 0; i <= 12; i++) { moveTo(h, s.x, s.y + 420 - i * 45); g.update(1 / 30, [h]); } assert.ok(!n.includes('crash'), 'kalkarken çaldı');
  run(g, .4, [h]); for (let i = 0; i <= 12; i++) { moveTo(h, s.x, s.y - 120 + i * 30); g.update(1 / 30, [h]); } assert.ok(n.includes('crash'), 'inerken çalmadı');
});
test('alanın sınırında titreyen parmak art arda çalmaz', () => {
  const g = new Game('piano', 1280, 720, null), k = g.keys()[4], h = { hs: 100, l: Array.from({ length: 21 }, () => ({ x: k.x + k.w / 2, y: k.y - 40 })) }; let n = 0; g.sound = { note: () => n++ };
  const put = y => { h.l = h.l.map(p => ({ x: p.x, y })); g.update(1 / 30, [h]); }; for (let i = 0; i < 10; i++) put(k.y - 40); for (let i = 0; i < 60; i++) put(k.y + (i % 2 ? 3 : -3)); assert.equal(n, 1);
});
test('taş kağıt makasta son elin sonucu görülür, sonra oyun biter', () => {
  const g = new Game('rps', 1280, 720, null), h = [hand(640, 600)], r = Math.random; Math.random = () => .99;   // bilgisayar hep makas, oyuncu hep kağıt
  try { run(g, 30, () => { if (g.lives === 0 && !g.over) g.saw = g.r?.res; return h; }); } finally { Math.random = r; } assert.ok(g.over); assert.equal(g.saw, 'Kaybettin'); assert.equal(g.score, 0);
});
test('peş peşe beşinci isabet 3 puan ekler, ara verince seri biter', () => {
  const g = new Game('pop', 1280, 720, null); for (let i = 0; i < 5; i++) { g.clock += 1; g.streak(0, 0); } assert.equal(g.score, 3); g.clock += 3; g.streak(0, 0); assert.equal(g.series, 1); assert.equal(g.bestSeries, 5);
});

// ---- müzik
test('ezgiler ölçüye oturur, her ölçünün akoru vardır', () => { for (const s of Object.values(SONGS)) { const bars = s.end / s.bar; assert.ok(s.notes.every(n => n.d > 0 && (n.m === null || n.m > 50 && n.m < 90)), s.id); assert.ok(Math.abs(s.acc.length - bars) <= 1, `${s.id}: ${bars} ölçü, ${s.acc.length} akor`); } });
// Parmakları tek tek kapanan el. k: her parmağın kapanması, 0 açık, 1 yumruk.
const curled = (x, y, s, k = [0, 0, 0, 0], turn = 0) => { const o = handAt('open', x, y, s, turn).map(p => ({ ...p, z: 0 })); [5, 9, 13, 17].forEach((r, i) => { const a = Math.atan2(o[r + 3].y - o[r].y, o[r + 3].x - o[r].x), L = [1, 2, 3].map(j => Math.hypot(o[r + j].x - o[r + j - 1].x, o[r + j].y - o[r + j - 1].y)); let p = o[r]; [40, 105, 160].forEach((deg, j) => { const q = deg * k[i] * Math.PI / 180, l = L[j]; p = o[r + j + 1] = { x: p.x + Math.cos(a) * Math.cos(q) * l, y: p.y + Math.sin(a) * Math.cos(q) * l, z: p.z - Math.sin(q) * l }; }); }); return { l: o, hs: s * .53 }; };
test('kapanan parmak basar, yanındaki kıpırdayan parmak basmaz, açılınca bırakır', () => {
  for (const f of [0, 1, 2, 3]) for (const start of [0, .3]) { const F = new Fingers(), go = v => { let r; for (let i = 0; i < 8; i++) r = F.read(curled(0, 0, 200, [0, 1, 2, 3].map(i => start + (i === f ? v : Math.abs(i - f) === 1 ? v * .25 : 0))).l, 1 / 30); return r; }; for (let i = 0; i < 5; i++) go(0); assert.deepEqual(go(.65), [0, 1, 2, 3].map(i => i === f)); assert.ok(go(0).every(v => !v)); }
});
const sound = () => { const log = [], v = () => ({ set: m => log.push(m), end() {} }); return { log, breath: v, voice: v, wire: (k, m) => log.push(m), note: (f, v, d, w = 0) => log.push(f), drum() {}, fx() {} }; };
const twoHands = [{}, {}];   // el nesneleri kareler boyunca aynı kalmalı
const pressHands = (a, b, axis = 'y') => { const [p, q] = axis === 'y' ? [[500, 260, 1.5], [780, 500, -1.5]] : [[380, 420, .4], [860, 460, -.3]]; Object.assign(twoHands[0], curled(p[0], p[1], 220, a, p[2])); Object.assign(twoHands[1], curled(q[0], q[1], 220, b, q[2])); return twoHands; };
test('saksafon: basılan tuş nota çalar, bırakınca susar; ezgi sürümü sırayla ilerler', () => {
  const s = sound(), g = new Game('sax', 1280, 720, s, { mode: 'gercek' }), O = [0, 0, 0, 0]; run(g, 1, () => pressHands(O, O)); assert.equal(g.playing, null);
  run(g, .5, () => pressHands([.8, 0, 0, 0], O)); assert.equal(g.playing, 71); run(g, .5, () => pressHands([.8, .8, 0, 0], O)); assert.equal(g.playing, 69); run(g, .5, () => pressHands([.8, .8, .8, 0], [.8, 0, 0, 0])); assert.equal(g.playing, 65); run(g, .5, () => pressHands(O, O)); assert.equal(g.playing, null); assert.equal(s.log.at(-1), null);
  const t = new Game('sax', 1280, 720, sound(), { mode: 'jingle' }), got = []; for (let i = 0; i < 6; i++) { run(t, .4, () => pressHands(O, O)); run(t, .4, () => pressHands([0, i % 2 ? .8 : 0, 0, 0], [i % 2 ? 0 : .8, 0, 0, 0])); got.push(t.playing); } assert.deepEqual(got, SONGS.jingle.notes.slice(0, 6).map(n => n.m));
});
test('gerçek saksafon düzeni', () => { const p = n => Array.from({ length: 6 }, (_, i) => i < n); assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(n => fingering(p(n))), [null, 71, 69, 67, 65, 64, 62]); });
test('gitar: tellerin üstünden geçiş çalar, duran el çalmaz; sapta kayınca akor değişir', () => {
  const s = sound(), g = new Game('guitar', 1280, 720, s), a = {}, b = {}, put = (x, y) => { Object.assign(a, curled(x, 420, 200)); Object.assign(b, curled(900, y, 200)); return [a, b]; };
  run(g, 2, () => put(420, 480)); assert.equal(s.log.length, 0, 'duran el çaldı'); const far = g.zone; let n = 0; run(g, 2, t => put(420, 480 + Math.sin(t * 12) * 110)); n = s.log.length; assert.ok(n >= 24 && n <= 60, `${n} tel`); run(g, 1.5, () => put(650, 480)); assert.ok(g.zone < far, `${far} -> ${g.zone}`);
});
test('keman: yay çekilince ses gelir, durunca kesilir', () => {
  const s = sound(), g = new Game('violin', 1280, 720, s), a = {}, b = {}, put = x => { Object.assign(a, curled(420, 400, 200)); Object.assign(b, curled(860 + x, 520, 200)); return [a, b]; };
  run(g, 1, () => put(0)); assert.equal(s.log.at(-1), null); run(g, 1.3, t => put(Math.sin(t * 5) * 130)); assert.ok(s.log.some(m => m === 67)); run(g, 1.5, () => put(0)); assert.equal(s.log.at(-1), null);
});
test('ritim yağmuru: zamanında vuran üç yıldız alır, vurmayan puan almaz', () => {
  for (const song of Object.keys(SONGS)) for (const kind of ['kolay', 'orta', 'zor']) {
    const make = () => new Game('beat', 1280, 720, null, { mode: song, kind }), idle = [{ l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })), hs: 90 }]; let g = make(); run(g, 100, idle); assert.ok(g.over, song); assert.equal(g.score, 0, 'duran el puan aldı');
    g = make(); const h = [0, 1, 2, 3].map(() => ({ hs: 90, l: [] })); run(g, 100, () => { const R = g.rings(); h.forEach((q, i) => { const n = g.chart?.notes.find(n => n.lane === i && !n.done), on = n && Math.abs(n.t + .09 - (g.T + 1 / 30)) < .05; q.l = Array.from({ length: 21 }, () => ({ x: R[i].x, y: on ? R[i].y : R[i].y - R[i].r * 2.2 })); }); return h; }); assert.ok(g.score >= g.stars[2], `${song} ${kind}: ${g.score} / ${g.stars}`);
    const lanes = chart(SONGS[song], kind).notes.filter(n => n.lane >= 0); assert.ok(lanes.length > 12 && new Set(lanes.map(n => n.lane)).size > 2, `${song} ${kind}`);
  }
});

test('oyun sürerken ayaklar kadrajdan çıkarsa oyun durur, can gitmez', () => {
  for (const id of ['kick', 'keeper', 'dodge', 'fight', 'pose']) {
    const g = new Game(id, 1280, 720, null); let prev = null; const step = feet => { const p = bodyAt({}, X, HIP, S); if (!feet) for (const i of [27, 28, 29, 30, 31, 32]) p[i].v = .05; g.body = { p, prev }; prev = p; g.update(.04, []); };
    for (let i = 0; i < 125; i++) step(true); assert.ok(g.t > 0, id); const { t, lives } = g; for (let i = 0; i < 250; i++) step(false);
    assert.equal(g.t, t, id); assert.equal(g.lives, lives, id); assert.equal(g.ask, 'Geri çekil, ayakların görünsün', id); for (let i = 0; i < 40; i++) step(true); assert.ok(g.t > t || g.over, id + ' sürmeli');
  }
});
test('ekran dönünce her oyunda puan, can ve süre korunur, oyun sürer', () => {
  for (const { id } of CATALOG.filter(g => g.id !== 'free')) {
    const body = GAMES.find(g => g.id === id).body, a = new Game(id, 1280, 720, null), play = (g, s) => { for (let i = 0; i < s * 25; i++) { const z = Math.min(g.W, g.H) / 720; if (body) { const p = bodyAt({}, g.W / 2, g.H * .46, 430 * z); g.body = { p, prev: p }; } g.update(.04, body ? [] : [hand(g.W * .5, g.H * .6)]); if (g.over) break; } };
    play(a, 7); a.score = 37; const b = a.turned(720, 1280); assert.equal(b.W, 720); assert.equal(b.score, 37, id); assert.equal(b.lives, a.lives, id); assert.equal(b.left, a.left, id); assert.equal(b.t, a.t, id); assert.equal(b.kind, a.kind); assert.equal(b.mode, a.mode);
    if (a.over) { assert.ok(b.over); continue; } if (!b.def.free) assert.ok(b.wait > 0, id + ' geri sayım'); play(b, 9); assert.ok(b.t > a.t || b.over, id + ' sürmedi'); assert.ok(Number.isFinite(b.score)); b.stop();
  }
});

test('röntgen merceği: söylenen parmak puan alır, yanlış parmak ceza vermez, bilgi okunurken süre durur', () => {
  const g = new Game('xray', 1280, 720, null), h = { hs: 130, l: handAt('open', 640, 700, 260) }, tip = [4, 8, 12, 16, 20, 0], bring = part => { const s = g.star(), l = handAt('open', 0, 0, 260), p = l[tip[part]]; h.l = l.map(q => ({ x: q.x + s.x - p.x, y: q.y + s.y - p.y })); };
  const step = s => { for (let i = 0; i < s * 30; i++) g.update(1 / 30, [h]); }; step(3.3); const left = g.left; step(2); assert.ok(Math.abs(g.left - left) < .1, 'bilgi okunurken süre durmalı'); step(1.5); assert.ok(g.quest);
  const part = g.quest.part; bring((part + 1) % 5); step(1); assert.equal(g.score, 0); assert.ok(g.laugh > 0, 'yanlış kemik gülmeli'); bring(part); step(.4); assert.equal(g.score, 2); assert.match(g.fact, /27/);
  step(3); assert.notEqual(g.quest.part, part); step(3.2); bring(g.quest.part); step(.4); assert.equal(g.score, 3, 'parlayınca 1 puan');
});
test('röntgen merceği kenarından çimdiklenince taşınır', () => {
  const g = new Game('xray', 1280, 720, null), h = { hs: 100, l: handAt('open', 200, 600, 200) }; for (let i = 0; i < 100; i++) g.update(1 / 30, [h]); const L = g.glass(), x0 = L.x, put = (x, y, open) => { h.l = handAt('open', x, y + 150, 200); h.l[4] = { x: x - open, y }; h.l[8] = { x: x + open, y }; g.update(1 / 30, [h]); };
  put(x0 - L.r, L.y, 8); for (let i = 0; i <= 10; i++) put(x0 - L.r - i * 12, L.y, 8); assert.ok(Math.abs(L.x - (x0 - 120)) < 3, `x ${L.x}`); put(x0 - L.r - 120, L.y, 60); put(x0, L.y, 60); assert.ok(L.x < x0 - 100, 'bırakılınca yerinde kalmalı');
});
