// Beğeni ve yorumlar: kurallar, sunucu, onay sayfası, çeviriler. Veritabanı yerine Node'un SQLite'ı kullanılır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { CATALOG } from '../src/data/catalog.js';
import { FACES, MAX, REASONS, clean, fault } from '../src/data/yorum.js';
import { COMMENTS } from '../src/i18n/yorumlar.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { day } from '../src/server/sayac.js';
import { liked } from '../src/server/istatistik.js';
import { WAITING } from '../src/server/yorum.js';
import { onRequestGet as list, onRequestPost as post } from '../functions/api/yorum.js';
import { onRequestGet as desk, onRequestPost as act } from '../functions/istatistik/yorumlar.js';
import { onRequestGet as stats } from '../functions/istatistik/index.js';

const HOST = 'https://huppio.com', KNOWN = Object.fromEntries(CATALOG.map(g => [g.id, { name: g.name, slug: g.slug }])), AUTH = { authorization: 'Basic ' + Buffer.from(':deneme').toString('base64') };
function setup() {
  const sql = new DatabaseSync(':memory:'), prepare = q => { let v = []; const s = { bind: (...a) => { v = a; return s; }, all: async () => ({ results: sql.prepare(q).all(...v) }), run: async () => sql.prepare(q).run(...v) }; return s; };
  const env = { DB: { prepare }, ASSETS: { fetch: async () => Response.json(KNOWN) }, ISTATISTIK_PAROLA: 'deneme' };
  const send = async (body, headers = {}) => { const r = await post({ env, request: new Request(HOST + '/api/yorum', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { origin: HOST, 'user-agent': 'Mozilla/5.0 (iPhone)', ...headers } }) }); return [r.status, await r.json()]; };
  const see = async (oyun = 'pop', dil = 'tr') => (await (await list({ env, request: new Request(`${HOST}/api/yorum?oyun=${oyun}&dil=${dil}`) })).json()).yorumlar?.map(y => y.metin);
  const page = async (h = AUTH) => { const r = await desk({ env, request: new Request(HOST + '/istatistik/yorumlar', { headers: h }) }); return [r.status, await r.text(), r.headers]; };
  const decide = async (is, id, h = {}) => (await act({ env, request: new Request(HOST + '/istatistik/yorumlar', { method: 'POST', body: new URLSearchParams({ is, id }), headers: { origin: HOST, ...AUTH, ...h } }) })).status;
  return { env, send, see, page, decide, rows: t => sql.prepare(`SELECT * FROM ${t}`).all().map(r => ({ ...r })), sql };
}
const say = (metin, more) => ({ tur: 'yorum', oyun: 'pop', dil: 'tr', metin, ...more });

test('yorum kuralları: uzunluk, bağlantı, iletişim bilgisi', () => {
  for (const s of ['Çok güzel oyun, 5 yaşındaki oğlum bayıldı!', 'Harika.Çok eğlendik', '👍', '楽しいです。', '10 numara 5 yıldız', 'Puanım 12500 oldu', 'Eğlenceli... tekrar oynarız', 'Rất hay!', 'Saat 10.30’da oynadık']) assert.equal(fault(clean(s)), '', s);
  for (const [s, why] of [['', 'kisa'], ['a', 'kisa'], ['...', 'kisa'], ['a'.repeat(MAX + 1), 'uzun'], ['bak https://x.y', 'baglanti'], ['www.kotu', 'baglanti'], ['ornek.com adresine gel', 'baglanti'], ['beni bul @ayse', 'iletisim'], ['a@b.de', 'iletisim'], ['0171 234 56 78 ara', 'iletisim'], ['٠١٢٣٤٥٦٧ ara', 'iletisim']]) assert.equal(fault(clean(s)), why, s);
  assert.equal(clean('  a\n\n b\u202e\u200bc\t'), 'a bc');
});
test('yorum onaylanmadan görünmez, onaylanınca yalnızca kendi oyununda ve dilinde görünür', async () => {
  const s = setup(); assert.deepEqual(await s.see(), []); assert.deepEqual(await s.send(say('  Çok\n güzel ')), [200, { tamam: true }]); assert.deepEqual(await s.see(), []);
  assert.deepEqual(s.rows('yorum'), [{ id: 1, gun: day(), oyun: 'pop', dil: 'tr', metin: 'Çok güzel', durum: 'bekliyor', sikayet: 0, neden: null, bakildi: 0 }]);   // kişiye ait sütun yok
  assert.equal(await s.decide('yayinla', 1), 303); assert.deepEqual(await s.see(), ['Çok güzel']); assert.deepEqual(await s.see('kick'), []); assert.deepEqual(await s.see('pop', 'de'), []);
  await s.send(say('Çok güzel')); assert.equal(s.rows('yorum').length, 1, 'aynı yazı ikinci kez girmez');
  await s.decide('sil', 1); assert.deepEqual(s.rows('yorum'), []);
});
test('şikâyet edilen yorum gizlenir; yönetici bıraktıysa bir daha kendiliğinden gizlenmez', async () => {
  const s = setup(); await s.send(say('Güzel oyun')); await s.send({ tur: 'sikayet', id: 1, neden: 'kirici' }); assert.equal(s.rows('yorum')[0].sikayet, 0, 'yayında olmayan bildirilemez');
  await s.decide('yayinla', 1); assert.equal((await s.send({ tur: 'sikayet', id: 1, neden: 'kisisel' }))[0], 200); assert.deepEqual(await s.see(), []); assert.match((await s.page())[1], /Şikâyet: Kişisel bilgi var\. Sen bakana kadar/);
  await s.decide('yayinla', 1); assert.deepEqual(await s.see(), ['Güzel oyun']); await s.send({ tur: 'sikayet', id: 1, neden: 'baska' }); assert.deepEqual(await s.see(), ['Güzel oyun']); assert.match((await s.page())[1], /Şikâyet edilenler \(1\)/);
});
test('bozuk ve yabancı istekler reddedilir', async () => {
  const s = setup(); await s.send(say('Güzel'));
  for (const [b, h, code, hata] of [['{', {}, 400, 'gecersiz'], ['null', {}, 400, 'gecersiz'], [say('Güzel', { oyun: 'toString' }), {}, 400, 'gecersiz'], [say('Güzel', { dil: 'xx' }), {}, 400, 'gecersiz'], [say(5), {}, 400, 'gecersiz'], [say('x.com'), {}, 400, 'baglanti'], [say('a'.repeat(5000)), {}, 413, 'uzun'], [say('Yeni'), { origin: 'https://kotu.dev' }, 403, 'gecersiz'], [say('Yeni'), { 'user-agent': 'Googlebot/2.1' }, 403, 'gecersiz'], [{ tur: 'tepki', oyun: 'pop', tepki: 'yok' }, {}, 400, 'gecersiz'], [{ tur: 'sikayet', id: '1', neden: 'baska' }, {}, 400, 'gecersiz']]) assert.deepEqual(await s.send(b, h), [code, { hata }]);
  assert.equal(s.rows('yorum').length, 1); assert.equal(await s.see('yok'), undefined);
});
test('sıra dolunca yeni yorum alınmaz, bakılmayan eski yorum silinir', async () => {
  const s = setup(); await s.send(say('ilk yorum')); const add = s.sql.prepare("INSERT INTO yorum (gun, oyun, dil, metin, durum) VALUES (?, 'pop', 'tr', ?, 'bekliyor')");
  for (let i = 1; i < WAITING; i++) add.run(day(i < 10 ? 61 : 60), 'yorum ' + i); assert.equal((await s.send(say('sığar')))[0], 200); assert.equal(s.rows('yorum').length, WAITING - 8);
  for (let i = 0; i < 8; i++) add.run(day(), 'dolgu ' + i); assert.deepEqual(await s.send(say('sığmaz')), [503, { hata: 'dolu' }]);
  await s.decide('yayinla', 1); assert.equal(await s.decide('temizle', ''), 303); assert.deepEqual(s.rows('yorum').map(r => r.metin), ['ilk yorum']);
});
test('onay sayfası parolasız açılmaz, başka siteden düğmeye basılamaz, yorumdaki kod çalışmaz', async () => {
  const s = setup(); await s.send(say('<script>alert(1)</script> "güzel"')); assert.equal((await s.page({}))[0], 401); assert.equal(await s.decide('yayinla', 1, { authorization: '' }), 401);
  for (const origin of ['https://kotu.dev', 'null']) assert.equal(await s.decide('yayinla', 1, { origin }), 403); assert.equal(s.rows('yorum')[0].durum, 'bekliyor');
  const [status, html, h] = await s.page(); assert.equal(status, 200); assert.doesNotMatch(html, /<script|undefined|NaN/); assert.match(html, /&#60;script&#62;/); assert.match(h.get('content-security-policy'), /form-action 'self'/); assert.equal(h.get('referrer-policy'), 'same-origin'); assert.match(h.get('cache-control'), /no-store/);
});
test('beğeniler günlük toplanır ve istatistikte oyun oyun görünür', async () => {
  const s = setup(); for (const [oyun, tepki] of [['pop', 'bayildim'], ['pop', 'bayildim'], ['pop', 'sevmedim'], ['kick', 'guzel']]) assert.equal((await s.send({ tur: 'tepki', oyun, tepki }))[0], 200);
  assert.deepEqual(s.rows('tepki').find(r => r.tepki === 'bayildim'), { gun: day(), oyun: 'pop', tepki: 'bayildim', sayi: 2 }); await s.send(say('Güzel'));
  assert.deepEqual(liked([{ oyun: 'a', tepki: 'guzel', sayi: 9 }, { oyun: 'b', tepki: 'bayildim', sayi: 1 }], [{ oyun: 'c', sayi: 2 }]).map(o => [o.id, o.oy, o.yorum]), [['b', 1, 0], ['a', 9, 0], ['c', 0, 2]]);
  const html = await (await stats({ env: s.env, request: new Request(HOST + '/istatistik/?gun=7', { headers: AUTH }) })).text(); assert.match(html, /1 yorum seni bekliyor/); assert.ok(html.includes(`${KNOWN.pop.name}</th><td><b>2</b></td><td>0</td><td>1</td><td>%67</td><td>1</td>`)); assert.doesNotMatch(html, /undefined|NaN/);
});
test('veritabanı olmayan deneme adresinde hiçbir şey kaydedilmez', async () => {
  const s = setup(); delete s.env.DB; assert.deepEqual(await s.send(say('Güzel')), [200, { tamam: true, deneme: true }]); assert.deepEqual(await s.send(say('x.com')), [400, { hata: 'baglanti' }]); assert.deepEqual(await s.see(), []); assert.equal((await s.page())[0], 503);
});
const shape = v => typeof v === 'string' ? (v.match(/\{\w+\}/g) || []).join() : Array.isArray(v) ? v.map(shape) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]));
for (const l of LANGS) test(`${l} yorum yazıları eksiksiz`, () => {
  assert.deepEqual(shape(COMMENTS[l]), shape(COMMENTS.tr)); assert.equal(COMMENTS[l].faces.length, FACES.length); assert.equal(COMMENTS[l].reasons.length, REASONS.length);
  const all = JSON.stringify(COMMENTS[l]); assert.doesNotMatch(all, /—|""/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış'); for (const n of ['60', '30']) assert.ok(COMMENTS[l].privacy[1].includes(n));
});
test('uygulamada yorum bölümü yok', () => { for (const f of ['pages/[lang]/oyun/[slug].astro', 'pages/[lang]/aileler.astro', 'components/Info.astro']) assert.match(readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), /APP/); });
