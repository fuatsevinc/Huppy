// Yayın ilkeleri: çeviriler eksiksiz, README aynı sözü veriyor, site bu sözlere uyuyor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRINCIPLES } from '../src/i18n/ilkeler.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { ADS } from '../src/config/site.js';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

for (const l of LANGS) test(`${l} yayın ilkeleri eksiksiz`, () => {
  const t = PRINCIPLES[l], all = JSON.stringify(t); assert.deepEqual(Object.keys(t), Object.keys(PRINCIPLES.tr));
  assert.equal(t.items.length, PRINCIPLES.tr.items.length); assert.ok(t.items.every(i => i.length === 2 && i.every(Boolean)));
  assert.ok(t.title.length <= 52, t.title); assert.ok(t.description.length <= 160, `${t.description.length}: ${t.description}`);
  assert.ok(t.contact.includes('{email}') && t.updated.includes('{updated}')); assert.doesNotMatch(all, /—/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış');
});
test('README sayfadaki ilkelerin aynısını taşır', () => { const readme = read('README.md'); for (const [head, text] of PRINCIPLES.tr.items) assert.ok(readme.includes(`**${head}.** ${text}`), head); });
test('ilkeler sayfası yönlendirmede ve site haritasında', () => { assert.ok(JSON.parse(read('public/_routes.json')).include.includes('/ilkeler/*')); assert.ok(read('src/pages/sitemap.xml.js').includes("'/ilkeler/'")); });
test('söz verildiği gibi reklam ağı bağlı değil', () => { assert.equal(ADS.publisherId, '', 'Reklam açmak yayın ilkelerine aykırı: önce Fuat karar verir, ilkeler sayfası değişir'); assert.equal(ADS.h5Games, false); });
