// Oyuncu kartı, puan, bölümler ve yazıları.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
import { Players, KEY, MAX, FACES, PAY, need, levelOf, clean, badges } from '../src/scripts/oyuncu.js'; import { STAGED, STARS, MODE, targets, staged } from '../src/data/hedefler.js';
import { CATALOG } from '../src/data/catalog.js'; import { GAMES } from '../src/engine/games.js'; import { spriteFile } from '../src/engine/games.js'; import { PLAYER_TEXTS } from '../src/i18n/oyuncu.js'; import { LANGS } from '../src/i18n/index.js';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), S = [10, 20, 40];
const make = (start = {}) => { const box = new Map(Object.entries(start)); return { box, p: new Players(() => ({ getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: k => box.delete(k) })) }; };

test('kart açılmadan cihaza hiçbir şey yazılmaz, açılınca o ana kadarki puan karta geçer', () => {
  const { p, box } = make(), r = p.finish('pop', MODE, 20, S); assert.equal(box.size, 0); assert.equal(r.saved, false); assert.ok(r.points > 0);
  const c = p.create('  Ayı   Can ', 'ayi'); assert.equal(c.ad, 'Ayı Can'); assert.equal(c.puan, r.points); assert.deepEqual([...box.keys()], [KEY]); assert.equal(p.guest.puan, 0); assert.equal(p.finish('pop', MODE, 20, S).saved, true);
});
test('puan: tur, yıldız, ilk kez alınan yıldız ve geçilen bölüm; aynı bölüm ikinci kez ödenmez', () => {
  const { p } = make(); const a = p.finish('pop', MODE, 20, S); assert.deepEqual([a.passed, a.next], [5, { no: 6, goal: targets(S)[5] }]); assert.equal(a.points, PAY.play + 2 * PAY.star + 2 * PAY.first + 5 * PAY.stage);
  const b = p.finish('pop', MODE, 20, S); assert.equal(b.points, PAY.play + 2 * PAY.star); assert.equal(b.passed, 0); assert.equal(p.finish('pop', MODE, 0, S), null); assert.equal(p.finish('sax', 'serbest', 5, undefined), null);
  assert.equal(p.finish('pop', MODE, 999, S).next, null); assert.equal(p.next('pop', 'sakin', S), null); assert.equal(p.finish('chess', 's1', 30, [6, 16, 28]).passed, 0);
});
test('seviye eşikleri', () => { assert.deepEqual([1, 2, 3, 4].map(need), [0, 100, 300, 600]); assert.deepEqual([0, 99, 100, 299, 300].map(levelOf), [1, 1, 2, 2, 3]); });
test('kardeşler ayrı kart kullanır, silinen kart gider, son kart silinince kayıt kalmaz', () => {
  const { p, box } = make(); p.create('A', 'ayi'); p.finish('pop', MODE, 20, S); const was = p.mine.puan; p.create('B', 'tilki'); assert.equal(p.mine.puan, 0); p.choose('k1'); assert.equal(p.mine.puan, was); assert.ok(p.edit('k1', 'C', 'kirpi')); assert.equal(p.mine.ad, 'C');
  while (p.list.length < MAX) p.create('X', 'ayi'); assert.equal(p.create('Fazla', 'ayi'), null); assert.equal(new Set(p.list.map(c => c.id)).size, MAX); for (const c of p.list) p.remove(c.id); assert.equal(box.size, 0); assert.equal(p.mine, null);
});
test('bozuk kayıt ve kapalı depo oyunu bozmaz', () => {
  for (const bad of ['', 'x', '[]', '3', 'null', '{"kartlar":3}', '{"kartlar":[null,{"id":4}]}']) assert.equal(make({ [KEY]: bad }).p.mine, null, bad);
  const c = make({ [KEY]: '{"secili":"z","kartlar":[{"id":"k1","ad":7,"yuz":"yok","puan":"9","yildiz":[1],"bolum":{"pop-klasik":99}}]}' }).p.mine; assert.deepEqual([c.ad, c.yuz, c.puan, c.yildiz, c.bolum['pop-klasik']], ['7', FACES[0], 0, {}, 10]);
  const shut = new Players(() => { throw new Error('kapalı'); }); assert.equal(shut.create('A', 'ayi'), null); assert.ok(shut.finish('pop', MODE, 20, S).points); assert.equal(clean('a'.repeat(40)).length, 16);
});
test('bölümlü oyunların klasik sürümü var, on hedef artarak gider, 2., 5. ve 8. bölüm yıldızlara denk gelir', () => {
  assert.equal(new Set(STAGED).size, STAGED.length);
  for (const id of STAGED) { const g = GAMES.find(g => g.id === id), m = g?.modes?.find(m => m.id === MODE); assert.ok(m?.stars, id); assert.ok(CATALOG.some(c => c.id === id)); const t = targets(m.stars); assert.equal(t.length, 10); assert.ok(t.every((v, i) => Number.isInteger(v) && v > (t[i - 1] || 0)), id); assert.deepEqual([t[1], t[4], t[7]], m.stars, id); assert.ok(staged(id, MODE)); }
  const src = read('src/engine/games.js'); for (const [id, v] of Object.entries(STARS)) assert.ok(src.includes(`${id}: [${v.join(', ')}]`), id);
});
test('rozetler ilerlemeyi gösterir, tamamlanınca durur', () => {
  const b = Object.fromEntries(badges({ yildiz: { 'pop-klasik': 3, 'pop-renk': 2, 'chess-s1': 0 }, bolum: { 'pop-klasik': 10 } }).map(x => [x.id, x])); assert.ok(b.ilk.done && b.uc.done && b.son.done && b.bolum.done); assert.deepEqual([b.bes.now, b.yildiz.now, b.yildiz.done], [2, 5, false]);
});
test('kart yazıları her dilde tam, yer tutucular aynı, sayfa yönlendirmede ve site haritasında', () => {
  const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? flat(v, at + k + '.') : [[at + k, v]]), tr = new Map(flat(PLAYER_TEXTS.tr)), holes = s => (s.match(/\{\w+\}/g) || []).sort().join();
  assert.deepEqual(Object.keys(PLAYER_TEXTS).sort(), [...LANGS].sort());
  for (const l of LANGS) { const o = new Map(flat(PLAYER_TEXTS[l])); assert.deepEqual([...o.keys()], [...tr.keys()], l); for (const [k, v] of o) { assert.ok(v, `${l} ${k}`); assert.equal(holes(v), holes(tr.get(k)), `${l} ${k}`); if (l !== 'tr') assert.doesNotMatch(v, /[ğışİŞĞ]/, `${l} ${k}`); assert.doesNotMatch(v, /—/); } assert.ok(o.get('description').length <= 160, l); }
  assert.ok(JSON.parse(read('public/_routes.json')).include.includes('/oyuncu/*')); assert.ok(read('src/pages/sitemap.xml.js').includes("'/oyuncu/'")); for (const f of FACES) assert.ok(existsSync(new URL('../public/' + spriteFile(f), import.meta.url)), f);
});
test('kart sunucuya gönderilmez', () => { for (const f of ['oyuncu', 'kart']) assert.doesNotMatch(read(`src/scripts/${f}.js`), /fetch|sendBeacon|XMLHttp|WebSocket|cookie/); });
