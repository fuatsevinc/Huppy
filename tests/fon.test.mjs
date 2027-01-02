import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { FON, fonBox, fonUrl, sideUrl } from '../src/engine/fon.js';
import { CATALOG } from '../src/data/catalog.js';

const SCREENS = [[390, 844], [844, 390], [1280, 720], [768, 1024], [1280, 548], [720, 720]];
test('manzarası olan her oyun sitede var, yatay ve dik resmi yerinde ve küçük', () => {
  for (const id of Object.keys(FON)) {
    assert.ok(CATALOG.some(g => g.id === id), id);
    for (const [W, H] of [[16, 9], [9, 16]]) for (const u of [fonUrl(id, W, H), sideUrl(id, W, H)].filter(Boolean)) { const f = new URL('../public/' + u.split('?')[0], import.meta.url); assert.ok(existsSync(f), f.pathname); assert.ok(statSync(f).size < 300e3, f.pathname); }
  }
  assert.equal(fonUrl('yok', 9, 16), ''); assert.match(sideUrl('chain', 9, 16), /deniz-dikey/); assert.match(sideUrl('pop', 9, 16, 2), /balon-lunapark-dikey/); assert.equal(sideUrl('keeper', 9, 16), '');
});
test('manzara her ekranı boşluksuz kaplar, resmin oranı bozulmaz', () => {
  for (const id of Object.keys(FON)) for (const [W, H] of SCREENS) {
    const [w, h] = W > H ? [2048, 1152] : [1152, 2048], b = fonBox(id, w, h, W, H), e = .01;
    assert.ok(b.x <= e && b.y <= e && b.x + b.w >= W - e && b.y + b.h >= H - e, `${id} ${W}x${H}`); assert.ok(Math.abs(b.w / b.h - w / h) < 1e-6);
  }
});
test('gerçekçi sahada oyun kendi kesikli çizgisini çizmez', async () => {
  const { Game } = await import('../src/engine/games.js'), dashes = (g, draw) => { let n = 0; const x = new Proxy({}, { get: (_, k) => k === 'setLineDash' ? a => { if (a.length) n++; } : k === 'measureText' ? () => ({ width: 9 }) : () => ({ addColorStop() {} }), set: () => true }); draw(g, x); return n; };
  const g = new Game('kick', 390, 844, null, { touch: true, mode: 'klasik' }); g.base = { S: 200, foot: 700 }; g.S = 200; g.floor = 710; const ground = (o, x) => o.ground(x);
  g.view = { fon: false }; assert.equal(dashes(g, ground), 1); g.view = { fon: true }; assert.equal(dashes(g, ground), 0);
});
