// Sponsorlar: liste doğru yazılmış, çeviriler eksiksiz, sponsor bağlantısı yalnızca sponsor sayfasında.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { SPONSOR_TEXTS } from '../src/i18n/sponsorlar.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { SPONSORS } from '../src/config/site.js';
const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');

for (const l of LANGS) test(`${l} sponsor yazıları eksiksiz`, () => {
  const t = SPONSOR_TEXTS[l]; assert.deepEqual(Object.keys(t), Object.keys(SPONSOR_TEXTS.tr)); assert.ok(Object.values(t).every(Boolean));
  assert.ok(t.title.length <= 52 && t.description.length <= 160, `${t.description.length}`); for (const s of [t.rule, t.join]) assert.match(s, /^[^[\]]*\[[^[\]]+\][^[\]]*$/);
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
