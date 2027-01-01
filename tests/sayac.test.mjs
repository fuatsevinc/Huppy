// Oyun sayacı: tarayıcı tarafı, sunucu tarafı, istatistik sayfası ve popüler sıra. Veritabanı yerine Node'un SQLite'ı kullanılır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Counter, counts } from '../src/scripts/sayac.js';
import { parse, Visit } from '../src/scripts/kaynak.js';
import { day, device, rank, read } from '../src/server/sayac.js';
import { columns, time } from '../src/server/istatistik.js';
import { order } from '../src/data/populer.js';
import { CATALOG, FEATURED } from '../src/data/catalog.js'; import { ADDED, FRESH, OLDER, fresh } from '../src/data/yeni.js'; import { ONLINE_MODE } from '../src/data/online.js';
import { onRequestPost } from '../functions/api/sayac.js';
import { onRequestGet as populer } from '../functions/api/populer.js';
import { onRequestGet as ozet } from '../functions/api/ozet.js';
import { onRequestGet as sayfa } from '../functions/istatistik/index.js';
import { onRequest } from '../functions/_middleware.js';

const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1', android: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36',
  tab: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36', mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36',
  samsung: 'Mozilla/5.0 (SMART-TV; LINUX; Tizen 8.0) AppleWebKit/537.36 Chrome/108.0.0.0 TV Safari/537.36', lg: 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36', fire: 'Mozilla/5.0 (Linux; Android 9; AFTKA) AppleWebKit/537.36 Silk/120 like Chrome/120 Safari/537.36',
};
const KNOWN = Object.fromEntries(CATALOG.map(g => [g.id, { name: g.name, slug: g.slug }])), HOST = 'https://huppio.com';
function setup() {
  const sql = new DatabaseSync(':memory:'), prepare = q => { let v = []; const s = { bind: (...a) => { v = a; return s; }, all: async () => ({ results: sql.prepare(q).all(...v) }), run: async () => sql.prepare(q).run(...v) }; return s; };
  const env = { DB: { prepare }, ASSETS: { fetch: async () => Response.json(KNOWN) }, ISTATISTIK_PAROLA: 'deneme-şifre' };
  const post = (body, ua = UA.iphone, headers = {}) => onRequestPost({ env, request: new Request(HOST + '/api/sayac', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { origin: HOST, 'user-agent': ua, ...headers } }) });
  const see = (q = '', pass = 'deneme-şifre') => sayfa({ env, request: new Request(HOST + '/istatistik/' + q, { headers: pass ? { authorization: 'Basic ' + Buffer.from('fuat:' + pass).toString('base64') } : {} }) });
  return { env, post, see, rows: () => sql.prepare('SELECT * FROM oynanma ORDER BY oyun, cihaz').all().map(r => ({ ...r })) };
}

test('tur en az beş saniye sürerse sayılır, süre baştan eklenir', () => {
  const sent = [], c = new Counter(d => sent.push(d)), how = { dokunma: true, tv: false };
  c.start('pop', how); for (let i = 0; i < 40; i++) c.add(.1); c.flush(); assert.deepEqual(sent, []);
  c.start('pop', how); for (let i = 0; i < 100; i++) c.add(.1); c.start('pop', how); for (let i = 0; i < 60; i++) c.add(.1); c.start('kick', how);
  assert.deepEqual(sent, [{ oyun: 'pop', tur: 2, saniye: 16, dokunma: true, tv: false }]);
  for (let i = 0; i < 80; i++) c.add(.1); c.flush(); c.flush(); for (let i = 0; i < 30; i++) c.add(.1); c.flush();   // ekran kapanıp açılınca tur ikinci kez sayılmaz
  assert.deepEqual(sent.slice(1).map(s => [s.oyun, s.tur, s.saniye]), [['kick', 1, 8], ['kick', 0, 3]]);
});
test('yalnızca yayındaki site ve denemeleri sayar', () => { for (const h of ['huppio.com', 'huppio.pages.dev', 'claude-x.huppio.pages.dev']) assert.ok(counts(h), h); for (const h of ['localhost', '', 'huppio.com.kotu.dev', 'kotuhuppio.pages.dev']) assert.ok(!counts(h), h); });
test('cihaz türü', () => {
  assert.deepEqual(Object.entries(UA).map(([, u]) => device(u)), ['telefon', 'telefon', 'tablet', 'bilgisayar', 'televizyon', 'televizyon', 'televizyon']);
  assert.equal(device(UA.mac, true), 'televizyon'); assert.equal(device(UA.iphone, true), 'telefon');
});
test('aynı günün oyunları tek satırda toplanır, kişiye ait bir şey yazılmaz', async () => {
  const s = setup(), d = { oyun: 'pop', tur: 1, saniye: 40, dokunma: false, tv: false };
  assert.equal((await s.post(d)).status, 204); await s.post({ ...d, tur: 2, saniye: 60 }); await s.post(d, UA.mac); await s.post({ ...d, tv: true }, UA.mac);
  assert.deepEqual(s.rows(), [['bilgisayar', 1, 40], ['telefon', 3, 100], ['televizyon', 1, 40]].map(([cihaz, tur, saniye]) => ({ gun: day(), oyun: 'pop', cihaz, dokunma: 0, tur, saniye })));
});
test('bozuk, yabancı ve izlenmek istemeyen istekler sayılmaz', async () => {
  const s = setup(), d = { oyun: 'pop', tur: 1, saniye: 40 }; await s.post(d);
  for (const [b, u, h] of [['{'], ['null'], [{ ...d, oyun: 'yok' }], [{ ...d, oyun: 'toString' }], [{ ...d, tur: -1 }], [{ ...d, tur: 1e9 }], [{ ...d, saniye: '4' }], [{ ...d, tur: 0, saniye: 0 }], [d, 'Googlebot/2.1'], [d, UA.mac, { origin: 'https://kotu.dev' }], [d, UA.mac, { 'sec-gpc': '1' }], [d, UA.mac, { dnt: '1' }]]) assert.equal((await s.post(b, u, h)).status, 204);
  assert.equal(s.rows().length, 1); assert.equal(read(JSON.stringify({ ...d, saniye: 80000 }), KNOWN).saniye, 7200);
  assert.equal((await onRequestPost({ env: {}, request: new Request(HOST, { method: 'POST' }) })).status, 204);
});
test('istatistik sayfası parolasız açılmaz', async () => {
  const s = setup(); for (const p of [null, '', 'yanlış']) { const r = await s.see('', p); assert.equal(r.status, 401); assert.match(r.headers.get('www-authenticate'), /^Basic/); }
  s.env.ISTATISTIK_PAROLA = ''; assert.equal((await s.see('', '')).status, 503); assert.equal((await s.see()).status, 503);
});
test('istatistik sayfası oyunları sıralar, cihaza göre de sıralar', async () => {
  const s = setup(); let html = await (await s.see()).text(); assert.match(html, /sayılan oyun yok/);
  await s.post({ oyun: 'pop', tur: 9, saniye: 400 }); await s.post({ oyun: 'kick', tur: 4, saniye: 900, tv: true }, UA.mac);
  const names = h => [...h.matchAll(/<th scope="row">([^<]+)/g)].map(m => m[1]), r = await s.see(); assert.equal(r.status, 200); assert.match(r.headers.get('cache-control'), /no-store/); html = await r.text();
  assert.deepEqual(names(html), [KNOWN.pop.name, KNOWN.kick.name]); assert.deepEqual(names(await (await s.see('?gun=7&sirala=televizyon')).text()), [KNOWN.kick.name, KNOWN.pop.name]);
  for (const q of ['?gun=1', '?gun=0', '?gun=90', '?gun=x&sirala="><script>']) { const t = await (await s.see(q)).text(); assert.equal(names(t).length, 2, q); assert.doesNotMatch(t, /<script|NaN|undefined/, q); }
});
test('grafik sütunları dönemi eksiksiz kaplar', () => {
  const rows = [{ gun: '2026-12-01', tur: 3, saniye: 9, cihaz: 'telefon' }, { gun: '2026-12-23', tur: 2, saniye: 9, cihaz: 'tablet' }];
  assert.equal(columns(rows, 28, '2026-12-23').list.length, 28); const w = columns(rows, 90, '2026-12-23'); assert.equal(w.step, 7); assert.equal(w.list.length, 13); assert.equal(w.list.reduce((n, c) => n + c.tur, 0), 5); assert.equal(columns(rows, 0, '2026-12-23').list[0].from, '2026-12-01');
});
test('az veriyle sıra değişmez, yeterince veriyle popülerler öne geçer', async () => {
  const row = (oyun, tur) => ({ oyun, tur, saniye: tur }); assert.deepEqual(rank([row('kick', 199)]), []); assert.deepEqual(rank([row('kick', 150), row('scale', 300), row('pop', 19)]), ['scale', 'kick']);
  const ids = p => order(CATALOG, p).map(g => g.id); assert.equal(ids([])[1], FEATURED[0]); assert.equal(ids(['scale', 'yok', 'kick'])[1], 'scale'); assert.ok(ids(['scale', 'yok', 'kick']).indexOf('kick') < 7);
  const s = setup(); assert.deepEqual(await (await populer({ env: s.env })).json(), []); await s.post({ oyun: 'scale', tur: 200, saniye: 900 }); assert.deepEqual(await (await populer({ env: s.env })).json(), ['scale']); assert.deepEqual(await (await populer({ env: {} })).json(), []);
});
test('yeni, tutan ve online oyunlar önde karışık durur, hiçbir oyun kaybolmaz', () => {
  assert.equal(CATALOG.length, OLDER + ADDED.length, 'yeni oyunun kimliğini src/data/yeni.js içindeki ADDED listesinin başına yaz'); for (const id of [...ADDED, ...FEATURED]) assert.ok(CATALOG.some(g => g.id === id), id);
  const many = CATALOG.map(g => g.id).reverse();   // herkesin popüler olduğu günde de yeniler ve online oyunlar önde kalmalı
  for (const p of [[], ['snake', 'slice', 'sling', 'pop', 'keeper', 'sax'], many]) {
    const all = order(CATALOG, p), top = all.slice(0, 7), news = fresh(CATALOG); assert.equal(all.length, CATALOG.length); assert.equal(new Set(all).size, all.length);
    assert.ok(top.filter(g => news.includes(g)).length >= 3); assert.ok(top.filter(g => ONLINE_MODE[g.id]).length >= 3); assert.ok(news.every(g => all.indexOf(g) < FRESH * 3)); assert.ok(news.includes(all[0]));
  }
});
test('sayaç ve istatistik adresleri dil yönlendirmesine girmez', () => { for (const p of ['/api/sayac', '/api/populer', '/istatistik/']) assert.equal(onRequest({ request: new Request(HOST + p), next: () => 'geçti' }), 'geçti'); });
test('gün Almanya saatine göredir', () => { const t = Date.parse('2026-12-23T23:30:00Z'); assert.equal(day(0, t), '2026-12-24'); assert.equal(day(27, t), '2026-11-27'); });
test('kaynak adresten okunur, sitede taşınır, bir geliş ve ilk oyunu bir kez sayılır', () => {
  assert.equal(parse('?k=ayse-yilmaz'), null); assert.equal(parse('?k=toString'), null); assert.equal(parse('?k=tiktok.9'), null); assert.equal(parse(''), null);
  const sent = [], v = new Visit('?k=tiktok'), c = new Counter(d => sent.push(v.tag(d)), () => v.began());
  assert.deepEqual(v.arrive(), { kaynak: 'tiktok', acilis: true }); assert.equal(v.arrive(), null);
  assert.equal(v.carry(HOST + '/tr/?a=1#oyunlar', HOST), HOST + '/tr/?a=1&k=tiktok.2#oyunlar'); for (const u of ['https://baska.dev/', 'mailto:a@b.de', 'blob:' + HOST + '/x']) assert.equal(v.carry(u, HOST), u);
  c.start('pop', {}); for (let i = 0; i < 60; i++) c.add(.1); assert.match(v.carry(HOST + '/', HOST), /k=tiktok\.3$/); c.start('kick', {}); for (let i = 0; i < 60; i++) c.add(.1); c.flush();
  assert.deepEqual(sent.map(s => [s.kaynak, s.basladi]), [['tiktok', true], ['tiktok', false]]);
  const later = new Visit('?k=tiktok.3'); assert.equal(later.arrive(), null); later.began(); assert.equal(later.tag({}).basladi, false);
  const none = new Visit(''); none.began(); assert.equal(none.arrive(), null); assert.deepEqual(none.tag({ tur: 1 }), { tur: 1 }); assert.equal(none.carry(HOST + '/', HOST), HOST + '/');
});
test('bağlantıyla gelenler ayrı tabloda toplanır ve istatistikte görünür', async () => {
  const s = setup(), d = { oyun: 'pop', tur: 2, saniye: 30 }; assert.match(await (await s.see()).text(), /sayılan bir geliş yok/);
  for (let i = 0; i < 4; i++) await s.post({ kaynak: 'tiktok', acilis: true }); await s.post({ ...d, kaynak: 'tiktok', basladi: true }); await s.post({ ...d, kaynak: 'tiktok' }); await s.post({ ...d, kaynak: 'yok', basladi: true }); await s.post({ kaynak: 'yok', acilis: true }); await s.post({ kaynak: 'tiktok', acilis: true }, 'AdsBot-Google (+http://www.google.com/adsbot.html)');
  const all = (await s.env.DB.prepare('SELECT * FROM ziyaret').all()).results.map(r => ({ ...r })); assert.deepEqual(all, [{ gun: day(), kaynak: 'tiktok', acilis: 4, basladi: 1, tur: 4, saniye: 60 }]);
  assert.equal(s.rows()[0].tur, 6); const html = await (await s.see('?gun=7')).text(); assert.match(html, /TikTok<\/th><td><b>4<\/b><\/td><td>1<\/td><td>%25<\/td><td>4<\/td>/); assert.doesNotMatch(html, /NaN|undefined/);
});
test('eski veritabanında yeni tablo kendiliğinden kurulur', async () => {
  const s = setup(); await s.post({ oyun: 'pop', tur: 1, saniye: 9 }); await s.env.DB.prepare('DROP TABLE ziyaret').run(); assert.equal((await s.see()).status, 200); assert.equal(s.rows().length, 1);
});
test('sayfa açılışları yalnızca günlük toplam olarak sayılır', async () => {
  const s = setup(); for (const [b, u, h] of [[{ sayfa: true }], [{ sayfa: true, oyun: 'pop', tur: 1, saniye: 9 }, UA.mac], [{ sayfa: 5 }], [{ sayfa: true }, 'Googlebot/2.1'], [{ sayfa: true }, UA.mac, { dnt: '1' }], [{ sayfa: true }, UA.mac, { origin: 'https://kotu.dev' }]]) assert.equal((await s.post(b, u, h)).status, 204);
  assert.deepEqual((await s.env.DB.prepare('SELECT * FROM sayfa').all()).results.map(r => ({ ...r })), [{ gun: day(), acilis: 2 }]);
  assert.match(await (await s.see('?gun=7')).text(), /Sayfa açılışları<\/h2><p><b>2<\/b>/);
});
test('herkese açık özet günlük toplamları ve popülerleri verir, başka bir şey vermez', async () => {
  const s = setup(), ask = env => ozet({ env, request: new Request(HOST + '/api/ozet?x=1'), waitUntil() {} }); assert.equal((await ask({})).status, 503);
  let d = await (await ask(s.env)).json(); assert.equal(d.gunler.length, 28); assert.equal(d.gunler.at(-1).gun, day()); assert.deepEqual(d.oyunlar, []);
  await s.post({ sayfa: true }); await s.post({ oyun: 'pop', tur: 2, saniye: 30, kaynak: 'tiktok' }); await s.post({ oyun: 'pop', tur: 1, saniye: 9 }, UA.mac); await s.post({ oyun: 'kick', tur: 1, saniye: 50 });
  const r = await ask(s.env); assert.match(r.headers.get('cache-control'), /max-age=300/); d = await r.json();
  assert.deepEqual(Object.keys(d), ['zaman', 'gunler', 'oyunlar']); assert.deepEqual(d.gunler.at(-1), { gun: day(), sayfa: 1, tur: 4, saniye: 89 }); assert.deepEqual(d.gunler[0], { gun: day(27), sayfa: 0, tur: 0, saniye: 0 });
  assert.deepEqual(d.oyunlar, [{ ad: KNOWN.pop.name, adres: `/tr/oyun/${KNOWN.pop.slug}/`, tur: 3 }, { ad: KNOWN.kick.name, adres: `/tr/oyun/${KNOWN.kick.slug}/`, tur: 1 }]);
});

test('istatistik: süre saat, dakika ve saniyeye doğru bölünür', () => {
  assert.equal(time(55), '55 sn'); assert.equal(time(59.6), '1 dk 0 sn'); assert.equal(time(119.7), '2 dk 0 sn');
  assert.equal(time(3599.6), '1 sa 0 dk'); assert.equal(time(81 * 60), '1 sa 21 dk'); assert.equal(time(115 * 60), '1 sa 55 dk'); assert.equal(time(7199), '1 sa 59 dk');
});
