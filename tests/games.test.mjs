// Oyun kuralları tarayıcısız sınanır: her oyun rastgele ellerle 90 saniye çalışır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CATALOG, CATEGORIES } from '../src/data/catalog.js';
import { Game } from '../src/engine/games.js';
import { handAt } from '../src/engine/hand.js';

test('her oyunun içeriği ve kapağı var', () => {
  assert.equal(new Set(CATALOG.map(g => g.slug)).size, CATALOG.length);
  for (const g of CATALOG) {
    assert.match(g.slug, /^[a-z0-9-]+$/); assert.ok(CATEGORIES.some(c => c.id === g.category), g.slug);
    assert.ok(g.steps.length >= 3 && g.tips.length >= 3 && g.about.length > 60, g.slug);
    assert.ok(existsSync(new URL(`../public/thumbs/${g.slug}.webp`, import.meta.url)), `${g.slug} kapağı yok: npm run thumbs`);
  }
});

for (const g of CATALOG.filter(g => g.id !== 'free')) for (const [W, H] of [[1280, 720], [720, 1280]]) test(`${g.name} ${W}x${H} hatasız çalışır`, () => {
  const game = new Game(g.id, W, H, null), U = Math.min(W, H), t = [{ l: null, hs: 0 }, { l: null, hs: 0 }];
  for (let i = 0; i < 90 * 20; i++) {
    t.forEach((h, k) => { const s = U * .4; h.hs = s * .5; h.l = handAt(i % 60 < 30 ? 'open' : 'point', W * (.5 + .4 * Math.sin(i / (7 + k * 4))), H * (.6 + .35 * Math.cos(i / (9 + k * 3))), s); });
    game.update(.05, i % 200 < 20 ? [] : t);
    assert.ok(Number.isFinite(game.score) && game.score >= 0); for (const o of game.items) assert.ok(Number.isFinite(o.x + o.y));
  }
  if (g.id !== 'drums' && g.id !== 'piano' && g.id !== 'wave' && game.def.time) assert.ok(game.over, 'süreli oyun bitmeli');
  game.stop();
});
