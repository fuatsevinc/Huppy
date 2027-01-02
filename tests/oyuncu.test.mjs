// Oyuncu kartı, puan, bölümler ve yazıları.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
import { Players, KEY, MAX, FACES, PAY, need, levelOf, clean, badges, purse, OWN, fresh } from '../src/scripts/oyuncu.js'; import { STAGED, STARS, MODE, targets, staged } from '../src/data/hedefler.js';
import { CATALOG } from '../src/data/catalog.js'; import { GAMES } from '../src/engine/games.js'; import { spriteFile } from '../src/engine/games.js'; import { PLAYER_TEXTS } from '../src/i18n/oyuncu.js'; import { LANGS } from '../src/i18n/index.js';
import { PARTS, SETS, WHO, PEOPLE, ANIMALS, TEN, LIGHT, EYES, WORN, starter, animal, valid, write, read as read_, known, itemId, level, price, setLevel, missing } from '../src/data/kostum.js'; import { ROBOT_TEXTS } from '../src/i18n/kostum.js';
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
test('robot kodu: bozuk ve sade tasarım boştur, her parça koda yazılıp okunur', () => {
  for (const bad of [undefined, null, 7, '', '000000', '00000', '0000000', 'zzzzzz', '00000Z', '<b>abc']) assert.equal(valid(bad), '', String(bad));
  for (const [k, list] of Object.entries(PARTS)) for (let i = 1; i < list.length; i++) { const code = write({ ...(['ten', 'sac'].includes(k) && { karakter: 1 }), [k]: i }); assert.equal(valid(code), code); assert.equal(read_(code)[k], i); } assert.ok(Object.values(PARTS).every(l => l.length <= 36));
  for (const p of WORN) { assert.equal(PARTS[p][0][1], 0); assert.equal(new Set(PARTS[p].map(x => x[0])).size, PARTS[p].length); for (let i = 1; i < PARTS[p].length; i++) assert.ok(known(itemId(p, i))); } for (const s of SETS) assert.ok(valid(write(s.look)), s.id); assert.equal(known('x1'), false); assert.equal(known('bz'), false);
});
test('kostüm puanla alınır: yetmezse alınmaz, seviye düşmez, alınan ikinci kez ödenmez', () => {
  const { p } = make(); assert.equal(p.dress('k1', '100000'), false); p.create('A', 'ayi'); p.finish('pop', MODE, 20, S); const was = p.mine.puan, hero = write(SETS[0].look); assert.ok(was < 1000); assert.equal(p.dress('k1', hero), false); assert.equal(p.mine.robot, ''); assert.equal(p.mine.harcanan, 0);
  assert.ok(p.dress('k1', '110110')); assert.deepEqual([p.mine.yuz, p.mine.harcanan], [OWN, 0]);   // renk, kasket ve atkı bedava
  const cat = write({ bas: 3 }); assert.ok(p.dress('k1', cat)); assert.deepEqual([p.mine.harcanan, purse(p.mine), p.mine.puan, p.mine.dolap], [80, was - 80, was, ['b3']]); p.dress('k1', ''); assert.equal(p.mine.yuz, FACES[0]); assert.ok(p.dress('k1', cat)); assert.equal(p.mine.harcanan, 80);
  p.create('B', 'tilki'); assert.deepEqual([p.mine.robot, p.mine.dolap], ['', []]); const c = make({ [KEY]: '{"kartlar":[{"id":"k1","ad":"A","yuz":"robotum","robot":"zz","dolap":["b3","b3","q9",4],"puan":10,"harcanan":99}]}' }).p.mine; assert.deepEqual([c.yuz, c.robot, c.dolap, purse(c)], [FACES[0], '', ['b3'], 0]);
});
test('kıyafet ve ekipman seviyelidir: puanı yetse de seviyesi gelmeyen alamaz', () => {
  for (const p of WORN) for (const [n, cost, at] of PARTS[p]) { assert.ok(at >= 1 && Number.isInteger(at), n); assert.equal(cost === 0, at === 1, n); assert.ok(cost <= need(at), `${n}: seviyeye yeni gelen, puanını harcamadıysa alabilmeli`); }
  const wear = (puan, code) => { const { p } = make({ [KEY]: JSON.stringify({ kartlar: [{ id: 'k1', ad: 'A', yuz: 'ayi', puan }] }) }); return p.dress('k1', code); }, gold = write({ bas: 15 }), at = need(level('bas', 15));
  assert.equal(wear(at - 1, gold), false); assert.ok(at - 1 > price('bas', 15)); assert.ok(wear(at, gold)); for (const s of SETS) { const cost = missing(s.look, []).cost, up = need(setLevel(s.look)); assert.ok(wear(Math.max(up, cost), write(s.look)), s.id); assert.equal(wear(Math.max(up, cost) - 1, write(s.look)), false, s.id); }
});
test('karakterler: kodu okunur, eski kodlar değişmez, hepsinin adı, resmi ve çizimi var', () => {
  const src = read('src/engine/karakter3d.js'); assert.deepEqual(WHO.slice(0, 11), ['robot', ...PEOPLE]); assert.ok(WHO.length <= 36 && new Set(WHO).size === WHO.length); assert.equal(EYES.length, LIGHT.length);
  for (const [i, w] of WHO.entries()) { assert.ok(existsSync(new URL(`../public/karakter/${w}.webp`, import.meta.url)), w); for (const l of LANGS) assert.ok(ROBOT_TEXTS[l].who[w], `${l} ${w}`); if (!i) continue; const code = write(starter(i)); assert.equal(code.length, 9, w); assert.equal(write(read_(code)), code); assert.equal(read_(code).karakter, i); assert.match(src, new RegExp(`\\b${w}\\(k, g, t`), w); assert.equal(animal(starter(i)), !!ANIMALS[w]); }
  assert.deepEqual(Object.keys(ROBOT_TEXTS.tr.who), WHO); assert.equal(valid('1000000'), ''); assert.equal(valid('100000011'), ''); assert.equal(valid('100000' + WHO.length.toString(36) + '00'), ''); assert.equal(valid('1000001' + TEN.length.toString(36) + '0'), ''); assert.equal(valid('100000100'), '100000100'); assert.equal(read_('100000').karakter, 0); assert.equal(write({ ...read_('100000'), ten: 3 }), '100000'); assert.equal(missing(starter(3), []).cost, 0);
});
test('robot yazıları her dilde tam, her parçanın adı ve çizimi var', () => {
  const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? flat(v, at + k + '.') : [[at + k, v]]), tr = new Map(flat(ROBOT_TEXTS.tr)), holes = s => (s.match(/\{\w+\}/g) || []).join(), src = read('src/engine/kostum3d.js'); assert.deepEqual(Object.keys(ROBOT_TEXTS).sort(), [...LANGS].sort());
  for (const l of LANGS) { const o = new Map(flat(ROBOT_TEXTS[l])); assert.deepEqual([...o.keys()], [...tr.keys()], l); for (const [k, v] of o) { assert.ok(v.trim(), `${l} ${k}`); assert.equal(holes(v), holes(tr.get(k)), `${l} ${k}`); if (l !== 'tr') assert.doesNotMatch(v, /[ğışİŞĞ]/, `${l} ${k}`); } }
  for (const p of WORN) { assert.deepEqual(PARTS[p].map(x => x[0]), Object.keys(ROBOT_TEXTS.tr[p])); for (const [n] of PARTS[p].slice(1)) assert.match(src, new RegExp(`\\b${n}(\\(k, g|: old)`), n); } assert.deepEqual(SETS.map(s => s.id), Object.keys(ROBOT_TEXTS.tr.sets));
});
test('oyun sonunda yeni kıyafet yalnızca yeni alınabilir olunca söylenir, mağazada her kostümün resmi var', () => {
  const c = (puan, harcanan = 0, dolap = []) => ({ puan, harcanan, dolap }); assert.equal(fresh(c(90), 20), false); assert.equal(fresh(c(100), 20), true); assert.equal(fresh(c(100, 100), 20), false); assert.equal(fresh(c(5000), 20), false); assert.equal(fresh(c(300), 20), true); for (const s of SETS) assert.ok(existsSync(new URL(`../public/kostum/${s.id}.webp`, import.meta.url)), s.id);
});
test('kart sunucuya gönderilmez', () => { for (const f of ['oyuncu', 'kart', 'robotum']) assert.doesNotMatch(read(`src/scripts/${f}.js`), /fetch|sendBeacon|XMLHttp|WebSocket|cookie/); });
