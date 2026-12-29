// Oyun bölümü sayfaları: çeviriler eksiksiz, seçkiler dolu, aramada kesilmeyecek uzunlukta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTS, GROUP_IDS, groupGames, groups, homeGroup, neighbours } from '../src/i18n/bolumler.js';
import { QUESTIONS } from '../src/i18n/sorular.js';
import { FAMILIES } from '../src/i18n/aileler.js';
import { SEARCH, FREE, PLAY, heading, summary } from '../src/i18n/aramalar.js';
import { LANGS } from '../src/i18n/ulkeler.js';
import { readFileSync } from 'node:fs';
import { texts, INFO } from '../src/i18n/index.js';
import { catalog, CATALOG } from '../src/data/catalog.js';

const shape = (v, path = '') => typeof v === 'string' ? [path] : Object.entries(v).flatMap(([k, x]) => shape(x, `${path}.${k}`));
for (const l of LANGS) test(`${l} bölüm yazıları eksiksiz`, () => {
  assert.deepEqual(shape(TEXTS[l]), shape(TEXTS.tr)); const all = JSON.stringify(TEXTS[l]); assert.doesNotMatch(all, /—/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış');
  for (const id of GROUP_IDS) { const { head, description } = TEXTS[l][id]; assert.ok(head.length <= 52, head); assert.ok(description.length <= 160, `${description.length}: ${description}`); }
});
for (const l of LANGS) test(`${l} soru cevap sayfası eksiksiz`, () => {
  const q = QUESTIONS[l]; assert.deepEqual(shape(q), shape(QUESTIONS.tr)); const all = JSON.stringify(q); assert.doesNotMatch(all, /—/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış');
  assert.ok(q.home.length <= 52, q.home); for (const d of [q.homeText, q.description]) assert.ok(d.length <= 160, `${d.length}: ${d}`);
  assert.ok(all.includes(texts(l).ui.startTouch), 'cevaptaki düğme adı oyundakiyle aynı olmalı');
});
for (const l of LANGS) test(`${l} aile sayfası ve aranan adlar eksiksiz`, () => {
  const f = FAMILIES[l], all = JSON.stringify([f, SEARCH[l], FREE[l]]); assert.deepEqual(shape(f), shape(FAMILIES.tr)); assert.deepEqual(Object.keys(SEARCH[l]), Object.keys(SEARCH.tr)); assert.ok(!('undefined' in SEARCH[l]), 'ORDER içinde eksik oyun var, adlar kaymış'); assert.ok(Object.values(SEARCH[l]).every(Boolean));
  assert.doesNotMatch(all, /—/); if (l !== 'tr') assert.doesNotMatch(all, /[ğışİŞĞ]/, 'Türkçe yazı kalmış'); assert.equal(all.split('{ads}').length, 2);
  assert.ok(f.title.length <= 52, f.title); assert.ok(f.description.length <= 160, `${f.description.length}: ${f.description}`);
  assert.ok(all.includes(texts(l).ui.startTouch)); assert.ok(f.qa.at(-1)[1].includes(texts(l).games.foam.name), 'önerilen oyunun adı değişmiş');
  assert.equal(new Set(Object.values(SEARCH[l])).size, Object.keys(SEARCH[l]).length, 'iki oyun aynı adla aranamaz');
});
test('dilsiz adresi olan her sayfa yönlendirmede yazılı', () => {
  const { include } = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url)));
  for (const p of ['/oyunlar/*', '/sorular/*', '/aileler/*']) assert.ok(include.includes(p), p);
});
test('her seçki dolu ve her oyun bir bölüme bağlı', () => {
  for (const id of GROUP_IDS) { const g = groupGames(id, CATALOG); assert.ok(g.length >= 5 && g.every(Boolean), id); }
  for (const g of CATALOG) assert.ok(groupGames(homeGroup(g, 'tr').id, CATALOG).includes(g), g.id);
});
for (const l of LANGS) test(`${l} oyun başlıkları ve açıklamaları aramada kesilmez, birbirinden farklıdır`, () => {
  const games = catalog(l), all = games.map(g => summary(g, l, INFO[l].stop)), max = l === 'ja' ? 90 : 160;
  for (const [i, d] of all.entries()) { assert.ok(d.length <= max, `${games[i].id} ${d.length}: ${d}`); assert.ok(d.startsWith(games[i].how) && d.endsWith(PLAY[l])); }
  assert.equal(new Set(all).size, all.length); for (const n of Object.values(SEARCH[l])) assert.ok(heading(n, l).length <= 60, n);
  for (const g of groups(l)) assert.doesNotMatch(JSON.stringify(g.qa), /[{}]/);
});
test('her oyuna başka oyun sayfalarından bağlantı gelir', () => {
  const seen = new Map(CATALOG.map(g => [g.id, 0])); for (const g of CATALOG) { const n = neighbours(g, CATALOG, 6); assert.equal(n.length, 6); assert.ok(!n.includes(g)); for (const o of n) seen.set(o.id, seen.get(o.id) + 1); }
  assert.deepEqual([...seen].filter(([, n]) => n < 3), []);
});
