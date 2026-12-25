// Gönüllü ödeme sayfası: çeviriler eksiksiz, bağlantı boş ya da güvenilir bir Stripe adresi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAYMENT } from '../src/i18n/odeme.js';
import { PRINCIPLES } from '../src/i18n/ilkeler.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { PAY } from '../src/config/site.js';

for (const l of LANGS) test(`${l} ödeme sayfası eksiksiz`, () => {
  const t = PAYMENT[l], all = JSON.stringify(t); assert.deepEqual(Object.keys(t), Object.keys(PAYMENT.tr)); assert.equal(t.points.length, PAYMENT.tr.points.length); assert.ok(Object.values(t).flat().every(Boolean));
  assert.ok(t.description.length <= 160, t.description); assert.ok(t.leave.includes('{provider}')); assert.doesNotMatch(all, /—/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış');
  assert.ok(PRINCIPLES[l].items[3][1].includes(t.points[3]), 'ilkelerdeki sözle aynı olmalı');
});
test('ödeme bağlantısı boş ya da Stripe adresi', () => assert.match(PAY.link, /^$|^https:\/\/buy\.stripe\.com\/(?!test_)\w+$/));
test('ödeme açılınca ilkelerdeki "henüz açık değil" cümlesi kalkar', () => { if (PAY.link) assert.doesNotMatch(PRINCIPLES.tr.items[4][1], /henüz açık değil/); });
test('dilsiz adres yönlendirmede', () => assert.ok(JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url))).include.includes('/odeme/*')));
