// Oyun bölümü sayfaları: çeviriler eksiksiz, seçkiler dolu, aramada kesilmeyecek uzunlukta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTS, GROUP_IDS, groupGames, homeGroup } from '../src/i18n/bolumler.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { CATALOG } from '../src/data/catalog.js';

const shape = (v, path = '') => typeof v === 'string' ? [path] : Object.entries(v).flatMap(([k, x]) => shape(x, `${path}.${k}`));
for (const l of LANGS) test(`${l} bölüm yazıları eksiksiz`, () => {
  assert.deepEqual(shape(TEXTS[l]), shape(TEXTS.tr)); const all = JSON.stringify(TEXTS[l]); assert.doesNotMatch(all, /—/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış');
  for (const id of GROUP_IDS) { const { head, description } = TEXTS[l][id]; assert.ok(head.length <= 52, head); assert.ok(description.length <= 160, `${description.length}: ${description}`); }
});
test('her seçki dolu ve her oyun bir bölüme bağlı', () => {
  for (const id of GROUP_IDS) { const g = groupGames(id, CATALOG); assert.ok(g.length >= 5 && g.every(Boolean), id); }
  for (const g of CATALOG) assert.ok(groupGames(homeGroup(g, 'tr').id, CATALOG).includes(g), g.id);
});
