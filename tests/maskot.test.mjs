import test from 'node:test';
import assert from 'node:assert/strict';

test('maskot kartlarda ve başlama ekranında: gereken parçalar iner, düz figür kalmaz', async () => {
  const { paint, scenes } = await import('../src/scripts/scenes.js'), { KUKLA } = await import('../src/engine/kukla.js');
  for (const id of ['kick', 'keeper', 'dodge', 'fight', 'pose']) {
    assert.ok(scenes[id][2].split(' ').includes(KUKLA.cocuk), id); let bad = 0;
    const ok = v => typeof v !== 'number' || Number.isFinite(v), x = new Proxy({}, { get: (_, k) => (...a) => { if (!a.every(ok)) bad++; return { addColorStop() {} }; }, set: () => true });
    globalThis.document ||= { createElement: () => ({ getContext: () => x }) };
    for (let t = 0; t < 7; t += .13) for (const target of [null, { x: 5, y: 50 }, { x: 95, y: 50 }]) paint(x, id, t, target); assert.equal(bad, 0, id);
  }
});
