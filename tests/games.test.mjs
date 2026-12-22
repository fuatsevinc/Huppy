// Oyun kuralları tarayıcısız sınanır: her oyun rastgele ellerle 90 saniye çalışır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CATALOG, CATEGORIES } from '../src/data/catalog.js';
import { Game, GAMES, SPRITES, ROLLS, spriteFile } from '../src/engine/games.js';
import { handAt } from '../src/engine/hand.js';
import { bodyAt } from '../src/engine/body.js';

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
