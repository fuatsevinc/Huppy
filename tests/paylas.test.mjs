// Paylaş düğmesi: on dilin yazıları, tanıtım videosu listesi, videoları veren sunucu kodu ve maskotun sözleri.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS } from '../src/i18n/ulkeler.js';
import { SHARE } from '../src/i18n/paylas.js';
import { FILMS } from '../src/data/tanitim.js';
import { onRequestGet } from '../functions/tanitim/[[yol]].js';
import { CATALOG } from '../src/data/catalog.js';
import { lines, LINES } from '../tools/tanitim/soz.mjs';
const IDS = new Set(CATALOG.map(g => g.id));

test('paylaşma yazıları her dilde eksiksizdir', () => {
  const keys = Object.keys(SHARE.tr).sort(), holes = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const l of LANGS) { assert.deepEqual(Object.keys(SHARE[l] || {}).sort(), keys, l); for (const k of keys) { assert.equal(holes(SHARE[l][k]), holes(SHARE.tr[k]), `${l} ${k}`); assert.ok(l === 'tr' || SHARE[l][k] !== SHARE.tr[k], `${l} ${k} çevrilmemiş`); } }
});
test('video listesinde yalnızca sitedeki oyunlar vardır', () => { assert.ok(FILMS.surum >= 1); for (const [l, ids] of Object.entries(FILMS)) if (l !== 'surum') { assert.ok(LANGS.includes(l), l); assert.equal(new Set(ids).size, ids.length); for (const id of ids) assert.ok(IDS.has(id), id); } });
test('maskot her dilde her oyunu adıyla tanıtır ve sesin yapay zekâ ile üretildiği yazılır', () => {
  for (const l of LANGS) { const L = lines(l); assert.equal(Object.keys(L).length, CATALOG.length); assert.ok(LINES[l].ses); for (const [id, g] of Object.entries(L)) { assert.ok(g.soz.length >= 3, `${l} ${id}`); assert.ok(g.soz[0].includes(g.ad), `${l} ${id}`); assert.ok(g.soz.every(s => s.trim() && !/[{}]|undefined/.test(s)), `${l} ${id}`); } }
});
test('sunucu yalnızca listedeki videoyu verir, depo yoksa hata önbelleğe girmez', async t => {
  const list = FILMS.tr, seen = []; FILMS.tr = ['pop']; t.after(() => { FILMS.tr = list; });
  const VIDEOLAR = { get: async k => { seen.push(k); return { body: 'film', size: 4 }; } }, go = (yol, env = { VIDEOLAR }) => onRequestGet({ params: { yol }, env });
  for (const p of [['tr', 'kick.mp4'], ['tr', '../pop.mp4'], ['tr', 'pop'], ['surum', 'pop.mp4'], ['xx', 'pop.mp4'], ['tr', 'pop.mp4', 'x'], ['tr'], undefined]) assert.equal((await go(p)).status, 404, String(p));
  assert.equal(seen.length, 0); const r = await go(['tr', 'pop.mp4']); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'video/mp4'); assert.equal(await r.text(), 'film'); assert.deepEqual(seen, ['tr/pop.mp4']);
  for (const env of [{}, { VIDEOLAR: { get: async () => null } }]) { const bad = await go(['tr', 'pop.mp4'], env); assert.equal(bad.status, 502); assert.equal(bad.headers.get('cache-control'), 'no-store'); }
});
