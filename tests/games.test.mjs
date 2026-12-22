// Oyun kuralları tarayıcısız sınanır: her oyun rastgele ellerle 90 saniye çalışır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CATALOG, CATEGORIES } from '../src/data/catalog.js';
import { Game } from '../src/engine/games.js';
import { handAt } from '../src/engine/hand.js';
import { bodyAt } from '../src/engine/body.js';

test('her oyunun içeriği ve kapağı var', () => {
  assert.equal(new Set(CATALOG.map(g => g.slug)).size, CATALOG.length);
  for (const g of CATALOG) {
    assert.match(g.slug, /^[a-z0-9-]+$/); assert.ok(CATEGORIES.some(c => c.id === g.category), g.slug);
    assert.ok(g.steps.length >= 3 && g.tips.length >= 3 && g.about.length > 60, g.slug);
    assert.ok(existsSync(new URL(`../public/thumbs/${g.slug}.webp`, import.meta.url)), `${g.slug} kapağı yok: npm run thumbs`);
  }
});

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
