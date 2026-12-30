// Sponsorlar: liste doğru yazılmış, çeviriler eksiksiz, sponsor bağlantısı yalnızca sponsor sayfasında.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { SPONSOR_TEXTS } from '../src/i18n/sponsorlar.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { SPONSORS } from '../src/config/site.js';
import { DatabaseSync } from 'node:sqlite';
import { MAX, address } from '../src/data/sponsor.js';
import { day } from '../src/server/sayac.js';
import { FULL, KEEP } from '../src/server/sponsor.js';
import { onRequestPost as visit } from '../functions/api/sayac.js';
import { onRequestPost as post } from '../functions/api/sponsor.js';
import { onRequestGet as desk, onRequestPost as act } from '../functions/istatistik/sponsorlar.js';
import { onRequestGet as stats } from '../functions/istatistik/index.js';
const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');

for (const l of LANGS) test(`${l} sponsor yazıları eksiksiz`, () => {
  const t = SPONSOR_TEXTS[l]; assert.deepEqual(Object.keys(t), Object.keys(SPONSOR_TEXTS.tr)); assert.ok(Object.values(t).every(Boolean)); assert.deepEqual(Object.keys(t.form), Object.keys(SPONSOR_TEXTS.tr.form)); assert.deepEqual(Object.keys(t.form.fields), Object.keys(MAX)); assert.ok(Object.values({ ...t.form, ...t.form.fields }).every(Boolean));
  assert.deepEqual(Object.keys(t.video), Object.keys(SPONSOR_TEXTS.tr.video)); assert.deepEqual(Object.keys(t.video.film), Object.keys(SPONSOR_TEXTS.tr.video.film)); assert.ok(Object.values({ ...t.video, ...t.video.film }).every(Boolean) && t.video.intro.includes('13') && t.video.film.claim.includes('Huppio'));
  assert.equal(t.form.steps.length, 3); assert.ok(t.form.steps[2].includes('PayPal') && t.privacy.includes('PayPal'));
  assert.ok(t.form.note.includes('{n}') && t.privacy.includes('{n}') && t.privacy.includes('30'));
  assert.ok(t.title.length <= 52 && t.description.length <= 160, `${t.description.length}`); for (const s of [t.rule, t.join, t.form.note]) assert.match(s, /^[^[\]]*\[[^[\]]+\][^[\]]*$/);
  const all = JSON.stringify(t); assert.doesNotMatch(all, /—/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış');
});
test('sponsor listesi geçerli', () => { for (const s of SPONSORS) {
  assert.ok(s.name); assert.equal(new URL(s.url).protocol, 'https:'); assert.ok([s.w, s.h].every(n => Number.isInteger(n) && n >= 1 && n <= 12), `${s.name}: kare sayısı`);
  // Logo bizim sunucumuzdan gelir: sponsorun sunucusundan gelirse ziyaretçinin bilgisi ona gider.
  if (s.logo) {
    assert.match(s.logo, /^\/sponsor-logo\/[\w-]+\.(svg|webp|png)$/);
    // Dil yönlendirmesine giren adresteki resim açılmaz (public/_routes.json).
    assert.ok(!JSON.parse(read('public/_routes.json')).include.some(r => s.logo.startsWith(r.replace('*', '')) && r !== '/'), s.logo); assert.ok(existsSync(new URL(`public${s.logo}`, root)), s.logo);
  }
} });
test('sponsor yalnızca kendi sayfasında, işaretli', () => {
  const page = 'src/pages/[lang]/sponsorlar.astro', files = readdirSync(new URL('src/', root), { recursive: true }).filter(f => /\.(astro|js)$/.test(f)).map(f => `src/${f}`);
  assert.deepEqual(files.filter(f => /SPONSORS\.map/.test(read(f))), [page]); assert.match(read(page), /rel="sponsored noopener noreferrer"/); assert.match(read(page), /\{t\.ad\}/);
  assert.ok(JSON.parse(read('public/_routes.json')).include.includes('/sponsorlar/*')); assert.ok(read('src/pages/sitemap.xml.js').includes("'/sponsorlar/'")); assert.match(read('uygulama/hazirla.mjs'), /'sponsorlar'/);
});

const HOST = 'https://huppio.com', AUTH = { authorization: 'Basic ' + Buffer.from(':deneme').toString('base64') }, OFFER = { dil: 'tr', marka: 'Örnek', site: 'ornek.com', ad: 'Ayşe Yılmaz', eposta: 'ayse@ornek.com', metin: '' };
function setup() {
  const sql = new DatabaseSync(':memory:'), prepare = q => { let v = []; const s = { bind: (...a) => { v = a; return s; }, all: async () => ({ results: sql.prepare(q).all(...v) }), run: async () => sql.prepare(q).run(...v) }; return s; };
  const env = { DB: { prepare }, ASSETS: { fetch: async () => Response.json({}) }, ISTATISTIK_PAROLA: 'deneme' }, ask = (f, path, init) => f({ env, request: new Request(HOST + path, init) });
  return { env, sql, rows: () => sql.prepare('SELECT * FROM basvuru').all().map(r => ({ ...r })),
    send: async (more, headers) => { const r = await ask(post, '/api/sponsor', { method: 'POST', body: typeof more === 'string' ? more : JSON.stringify({ ...OFFER, ...more }), headers: { origin: HOST, 'user-agent': 'Mozilla/5.0 (iPhone)', ...headers } }); return [r.status, await r.json()]; },
    page: async (f = desk, path = '/istatistik/sponsorlar', headers = AUTH) => { const r = await ask(f, path, { headers }); return [r.status, await r.text()]; },
    drop: async (id, h) => (await ask(act, '/istatistik/sponsorlar', { method: 'POST', body: new URLSearchParams({ sil: id }), headers: { origin: HOST, ...AUTH, ...h } })).status };
}
test('başvuru saklanır, yalnızca parolayla görünür, silinir', async () => {
  const s = setup(); assert.deepEqual(await s.send(), [200, { tamam: true }]); await s.send();
  assert.deepEqual(s.rows(), [{ id: 1, gun: day(), ...OFFER, site: 'https://ornek.com/' }], 'iki kez basınca tek satır, başka bilgi yok');
  assert.equal((await s.page(desk, '/istatistik/sponsorlar', {}))[0], 401); const [code, html] = await s.page(); assert.equal(code, 200); assert.match(html, /Ayşe Yılmaz, <a href="mailto:ayse@ornek.com">/); assert.doesNotMatch(html, /undefined|NaN/);
  assert.match((await s.page(stats, '/istatistik/'))[1], /1 sponsor başvurusu var/);
  assert.equal(await s.drop(1, { origin: 'https://kotu.dev' }), 403); assert.equal(await s.drop(1, { authorization: '' }), 401); assert.equal(s.rows().length, 1); assert.equal(await s.drop(1), 303); assert.deepEqual(s.rows(), []);
});
test('bozuk başvuru alınmaz, yazılan kod çalışmaz', async () => {
  const s = setup(); for (const bad of ['{', 'null', { marka: ' ' }, { ad: '' }, { site: 'javascript:alert(1)' }, { site: 'ornek' }, { eposta: 'ayse' }, { eposta: 'a@b.de?bcc=x@y.de' }, { metin: 5 }, { metin: 'a'.repeat(MAX.metin + 1) }, { dil: 'xx' }]) assert.equal((await s.send(bad))[0], 400, JSON.stringify(bad));
  assert.equal((await s.send({ metin: 'a'.repeat(9000) }))[0], 413); assert.equal((await s.send({}, { origin: 'https://kotu.dev' }))[0], 403); assert.equal((await s.send({}, { 'user-agent': 'Googlebot/2.1' }))[0], 403);
  await s.send({ marka: '<script>x</script>', site: 'https://a.com/"><b>' }); assert.doesNotMatch((await s.page())[1], /<script|"><b>/); assert.equal(address('http://a.com/x'), 'http://a.com/x');
});
test('eski başvuru silinir, yer dolunca yenisi alınmaz, deneme adresinde kaydedilmez', async () => {
  const s = setup(); await s.send(); const add = s.sql.prepare("INSERT INTO basvuru (gun, dil, marka, site, ad, eposta, metin) VALUES (?, 'tr', ?, 'https://a.com/', 'a', 'a@b.de', '')");
  add.run(day(KEEP + 1), 'eski'); add.run(day(KEEP), 'sınırda'); await s.page(); assert.deepEqual(s.rows().map(r => r.marka), ['Örnek', 'sınırda']);
  for (let i = 2; i < FULL; i++) add.run(day(), 'm' + i); assert.deepEqual(await s.send({ marka: 'Yeni' }), [503, { hata: 'dolu' }]);
  delete s.env.DB; assert.deepEqual(await s.send(), [200, { tamam: true, deneme: true }]);
});
test('kimse başvurmasa da eski başvuru ve bakılmayan yorum günün ilk sayfa açılışında silinir', async () => {
  const s = setup(), hit = () => visit({ env: s.env, request: new Request(HOST + '/api/sayac', { method: 'POST', body: '{"sayfa":true}', headers: { origin: HOST, 'user-agent': 'Mozilla/5.0 (iPhone)' } }) }), left = t => s.sql.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n;
  await s.send(); s.sql.prepare('UPDATE basvuru SET gun = ?').run(day(KEEP + 1)); const say = s.sql.prepare("INSERT INTO yorum (gun, oyun, dil, metin, durum) VALUES (?, 'a', 'tr', 'b', ?)"); say.run(day(61), 'bekliyor'); say.run(day(61), 'yayinda'); say.run(day(60), 'bekliyor');
  await hit(); assert.equal(left('basvuru'), 0); assert.equal(left('yorum'), 2); await hit(); assert.equal(s.sql.prepare('SELECT acilis FROM sayfa').get().acilis, 2);
});
