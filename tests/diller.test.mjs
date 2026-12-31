// Dil seçimi ve çevirilerin eksiksizliği.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LANGS, COUNTRIES, pickLang } from '../src/i18n/ulkeler.js';
import { INFO, texts } from '../src/i18n/index.js';
import { onRequest } from '../functions/_middleware.js';

test('her ülke kendi resmi diliyle açılır', () => {
  for (const [country, lang] of Object.entries({ TR: 'tr', DE: 'de', AT: 'de', US: 'en', GB: 'en', FR: 'fr', MX: 'es', AR: 'es', IT: 'it', NL: 'nl', BR: 'pt', PT: 'pt', VN: 'vi', JP: 'ja' })) assert.equal(pickLang({ country, accept: 'ko,tr;q=0.5' }), lang, country);
});
test('birden çok resmi dilde tarayıcının dili, yoksa en yaygını seçilir', () => {
  assert.equal(pickLang({ country: 'CH' }), 'de'); assert.equal(pickLang({ country: 'CH', accept: 'fr-CH,fr;q=0.9,de;q=0.5' }), 'fr'); assert.equal(pickLang({ country: 'CH', accept: 'tr-TR,it;q=0.4' }), 'it');
  assert.equal(pickLang({ country: 'BE', accept: 'en' }), 'nl'); assert.equal(pickLang({ country: 'CA', accept: 'de;q=0.3,fr;q=0' }), 'en');
});
test('çevrilmemiş dilde İngilizce, bilinmeyen ülkede tarayıcının dili', () => {
  assert.equal(pickLang({ country: 'KR', accept: 'ko,de;q=0.8' }), 'en'); assert.equal(pickLang({ country: 'CY', accept: 'el' }), 'en'); assert.equal(pickLang({ country: 'CY', accept: 'tr' }), 'tr');
  assert.equal(pickLang({ country: 'T1', accept: 'ko,es;q=0.8' }), 'es'); assert.equal(pickLang({ country: 'XX' }), 'en'); assert.equal(pickLang(), 'en');
});
test('elle seçilen dil ülkenin önüne geçer, bozuk seçim sayılmaz', () => { assert.equal(pickLang({ chosen: 'tr', country: 'DE' }), 'tr'); assert.equal(pickLang({ chosen: 'xx', country: 'DE' }), 'de'); });
test('ülke tablosu düzgün', () => { assert.ok(COUNTRIES.size > 240); for (const [c, l] of COUNTRIES) { assert.match(c, /^[A-Z]{2}$/); assert.ok(l.length && l.every(x => /^[a-z]{2,3}$/.test(x)), c); } });

test('sunucu yönlendirmesi adresi ve aramayı korur, önbelleğe girmez', () => {
  const go = (path, headers) => onRequest({ request: new Request('https://ornek.dev' + path, { headers }) });
  const r = go('/oyun/kaleci/?a=1', { 'cf-ipcountry': 'DE' }); assert.equal(r.status, 301); assert.equal(go('/', { 'cf-ipcountry': 'DE' }).status, 302); assert.equal(r.headers.get('location'), '/de/oyun/kaleci/?a=1'); assert.match(r.headers.get('cache-control'), /no-store/);
  assert.equal(go('/', { 'cf-ipcountry': 'DE', cookie: 'a=b; dil=tr' }).headers.get('location'), '/tr/'); assert.equal(go('/', { 'cf-ipcountry': 'DE', cookie: 'mdil=tr' }).headers.get('location'), '/de/');
});
test('www ve eski adres huppio.com’a gider, deneme adresleri yerinde kalır', () => {
  const go = u => onRequest({ request: new Request(u, { headers: { 'cf-ipcountry': 'DE' } }) }).headers.get('location');
  assert.equal(go('https://www.huppio.com/oyun/kaleci/?a=1'), 'https://huppio.com/de/oyun/kaleci/?a=1'); assert.equal(go('https://huppio.pages.dev/'), 'https://huppio.com/de/'); assert.equal(go('https://huppio.com/'), '/de/'); assert.equal(go('https://claude-x.huppio.pages.dev/'), '/de/');
});
test('sunucu kodu dil yazan adreslerde ve dosyalarda çalışmaz', () => { const { include } = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url))); for (const r of include) assert.ok(!LANGS.some(l => r.startsWith(`/${l}/`)) && r !== '/*', r); });

// Bütün diller Türkçeyle aynı anahtarları, liste boylarını, {yer tutucuları} ve bağlantıları taşımalı.
const shape = (v, path = '') => typeof v === 'string' ? [[path, (v.match(/\{\w+\}|href="[^"]+"/g) || []).sort().join(' '), (v.match(/<\w+/g) || []).sort().join('')]] : Object.entries(v).flatMap(([k, x]) => shape(x, `${path}.${k}`));
const want = shape(texts('tr'));
for (const l of LANGS.filter(l => l !== 'tr')) test(`${l} çevirisi eksiksiz`, () => {
  assert.deepEqual(shape(texts(l)), want); const all = JSON.stringify(texts(l)); assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış'); assert.doesNotMatch(all, /—/);
  assert.notEqual(texts(l).play.watch, texts(l).play.turn);
});
test('her dilin adı ve paylaşım görseli var', () => { for (const l of LANGS) { assert.ok(INFO[l].name && INFO[l].locale); assert.ok(existsSync(new URL(`../public/og/${l}.jpg`, import.meta.url)), `${l} paylaşım görseli yok: npm run thumbs -- og`); } });
test('motorda çevrilmeden ekrana yazılan yazı yok', () => {
  for (const f of ['games', 'more', 'body', 'music', 'player']) { const s = readFileSync(new URL(`../src/engine/${f}.js`, import.meta.url), 'utf8'); assert.deepEqual(s.match(/(?:\bt: |\btext\(|label\(x, |toast\(|hint\(|textContent = )['`][^'`$]*\p{L}{2}[^'`]*['`]/gu) || [], [], f); }
});
