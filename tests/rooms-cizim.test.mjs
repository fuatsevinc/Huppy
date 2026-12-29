import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/engine/games.js';
import '../src/engine/rooms.js';
import '../src/data/catalog.js';

// Sahte tuval: çizilen her resim gerçekten var olmalı. Tarayıcıda olmayan resim bütün kareyi durdurur.
const pen = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'drawImage' ? (i => assert.ok(i, 'olmayan resim çizildi')) : k === 'measureText' ? (() => ({ width: 10 })) : k.toString().startsWith('create') ? (() => ({ addColorStop() {} })) : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
test('robot odaları: tahta bitince robotlar uçarken de çizim durmaz, kamerasız ve kamerayla', () => {
  const was = globalThis.document; globalThis.document = { createElement: () => { const x = pen(); return { width: 0, height: 0, getContext: () => x }; } };
  const el = [{ hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })) }];   // köşede duran el: kamerada el görünmeyince oyun bekler
  try {
    for (const touch of [true, false]) for (const mode of ['minik', 'kolay']) {
      const g = new Game('rooms', 1280, 720, null, { mode, touch }), seen = new Set(), run = () => { g.update(1 / 30, el); g.roomsDraw(pen()); seen.add(g.rooms_?.phase); }; g.wait = 0; g.met = true;
      for (let i = 0; i < 400 && !seen.has('catch'); i++) { run(); if (g.rooms_?.phase === 'play') g.roomsPut(g.roomsNext()); }
      for (let i = 0; i < 20; i++) run(); assert.ok(seen.has('catch'), `${mode} ${touch} ${[...seen]}`);
    }
  } finally { globalThis.document = was; }
});
