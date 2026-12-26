// "Taraftarı güldür" oyununun sözleri: on dilde tam, kısa ve kulüp adı olmadan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LINES, TEAMS } from '../src/engine/fan-lines.js';
const LANGS = ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja'], KEYS = ['glove', 'spin', 'foot', 'ball', 'tomato', 'drum', 'idle', 'win'], MAX = 45;
const good = (s, m) => { assert.equal(typeof s, 'string', m); assert.ok(s.trim() === s && s.length > 2, m); assert.ok([...s].length <= MAX, `${m}: ${[...s].length} harf, "${s}"`); };

test('taraftar sözleri: her dilde her tepki için en az beş kısa ve farklı söz var', () => {
  assert.deepEqual(Object.keys(LINES).sort(), [...LANGS].sort());
  for (const l of LANGS) { assert.deepEqual(Object.keys(LINES[l]), KEYS, l); const all = []; for (const k of KEYS) { assert.ok(LINES[l][k].length >= 5, `${l} ${k}`); for (const s of LINES[l][k]) { good(s, `${l} ${k}`); all.push(s); } } assert.equal(new Set(all).size, all.length, `${l} yinelenen söz`); }
});

test('taraftar takımları: her dilde beş renk çifti, her birinin adı ve iki sözü var', () => {
  assert.deepEqual(Object.keys(TEAMS).sort(), [...LANGS].sort());
  for (const l of LANGS) { assert.equal(TEAMS[l].length, 5, l); assert.equal(new Set(TEAMS[l].map(t => t.id)).size, 5, l); for (const t of TEAMS[l]) { for (const c of [t.a, t.b]) assert.match(c, /^#[0-9a-f]{6}$/, `${l} ${t.id}`); assert.notEqual(t.a, t.b); good(t.name, `${l} ${t.id} ad`); assert.equal(t.lines.length, 2); for (const s of t.lines) good(s, `${l} ${t.id}`); } }
});

test('taraftar sözlerinde kulüp adı geçmez', () => {
  const clubs = /fenerbah|\bfener\b|galatasaray|cimbom|beşiktaş|trabzonspor|bursaspor|bayern|dortmund|schalke|werder|leverkusen|arsenal|chelsea|liverpool|everton|west ham|aston villa|\bpsg\b|marseille|saint-étienne|real madrid|barcelona|\bbarça|atlético|betis|cádiz|juventus|\bjuve\b|\bmilan\b|\binter\b|napoli|\broma\b|ajax|feyenoord|\bpsv\b|flamengo|palmeiras|corinthians|cruzeiro|hà nội fc|urawa|浦和|ガンバ|広島|阪神/iu;
  for (const s of [LINES, TEAMS].flatMap(o => JSON.stringify(o))) assert.doesNotMatch(s, clubs);
});
