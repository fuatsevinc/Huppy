// Hatırlanan oyunlar ve ana sayfadaki arama.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Memory, KEY, PINS } from '../src/scripts/hatirla.js';
import { fold } from '../src/scripts/fold.js';

const make = (start = {}) => { const box = new Map(Object.entries(start)); let day = 100; const m = new Memory(() => ({ getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: k => box.delete(k) }), () => day); return { m, box, later: n => { day += n; } }; };

test('oyuncu istemeden cihaza hiçbir şey yazılmaz, isteyince o ana kadar oynadıkları da sayılır', () => {
  const { m, box } = make(); assert.equal(m.add('pop', 40), true); assert.equal(m.add('piano', 90), true); assert.equal(box.size, 0); assert.deepEqual(m.top(), []);
  assert.equal(m.start(), true); assert.deepEqual(m.top(), ['piano', 'pop']); assert.equal(m.add('pop', 200), false); assert.deepEqual(m.top(1), ['pop']); assert.deepEqual([...box.keys()], [KEY]);
});
test('unut deyince kayıt silinir ve yeniden sorulana kadar yazılmaz', () => { const { m, box } = make(); m.start(); m.add('pop', 40); m.forget(); assert.equal(box.size, 0); assert.equal(m.on, false); m.add('pop', 40); assert.equal(box.size, 0); });
test('seçilen favori en başa geçer, süre kaydını başlatmaz, çıkarınca ve unutunca silinir', () => {
  const { m, box } = make(); assert.equal(m.pin('scale', true), true); assert.equal(m.on, false); assert.deepEqual([...box.keys()], [PINS]); m.start(); m.add('pop', 500); m.add('scale', 10); m.pin('maze', true); m.pin('maze', true);
  assert.deepEqual(m.top(), ['maze', 'scale', 'pop']); m.pin('scale', false); assert.deepEqual(m.top(), ['maze', 'pop', 'scale']); m.pin('maze', false); assert.equal(box.has(PINS), false); m.pin('maze', true); m.forget(); assert.equal(box.size, 0);
  assert.deepEqual(make({ [PINS]: '{"a":1}' }).m.top(), []); assert.deepEqual(make({ [PINS]: '[1,"pop"]' }).m.top(), ['pop']); assert.equal(new Memory(() => { throw new Error('kapalı'); }).pin('pop', true), false);
});
test('eski favori zamanla yerini yenisine bırakır', () => { const { m, later } = make(); m.start(); m.add('chess', 300); later(60); m.add('pop', 100); assert.deepEqual(m.top(), ['pop', 'chess']); m.add('chess', 60); assert.deepEqual(m.top(), ['chess', 'pop']); });
test('bozuk kayıt ve kapalı depo oyunu bozmaz', () => {
  for (const bad of ['', 'x', '[]', '3', 'null']) assert.equal(make({ [KEY]: bad }).m.on, false, bad);
  assert.deepEqual(make({ [KEY]: '{"pop":[5,100],"a":"b","c":[1],"d":[null,2]}' }).m.top(), ['pop']);
  const shut = new Memory(() => { throw new Error('kapalı'); }); assert.equal(shut.add('pop', 9), true); assert.equal(shut.start(), false); assert.deepEqual(shut.top(), []); shut.forget();
  const { m } = make(); m.start(); assert.equal(m.add('pop', 0), false); assert.deepEqual(m.top(), []);
});
test('arama harf, aksan ve kana farkına bakmaz', () => { assert.equal(fold('  Köpük  PATLAT '), 'kopuk patlat'); assert.equal(fold('IŞIK ılık İz'), 'isik ilik iz'); assert.equal(fold('Đếm số'), 'dem so'); assert.equal(fold('パズル'), fold('ぱずる')); });
