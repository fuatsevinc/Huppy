// "Taraftarı güldür" oyununun sözleri: on dilde tam, kısa ve kulüp adı olmadan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD, LINES, TEAMS } from '../src/engine/fan-lines.js';
import { readFileSync } from 'node:fs';
import { FOOD_IDS, PLAYS } from '../src/engine/fan-props.js';
import { unpack, Voice } from '../src/engine/voice.js';
import { setTexts } from '../src/i18n/oyun.js';
import { playTexts } from '../src/i18n/index.js';
import { Game } from '../src/engine/games.js';
import { Touch } from '../src/engine/touch.js';
import { PARTY, TOOLS, WISH } from '../src/engine/fans.js';
setTexts(playTexts('tr'));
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

test('taraftar yiyecekleri: her ülkenin yiyeceği, çalgısı ve altı sözü var; bir dilde en çok 70 söz seslendirilir', () => {
  assert.deepEqual(Object.keys(FOOD).sort(), [...LANGS].sort()); assert.equal(new Set(LANGS.map(l => FOOD[l].id)).size, LANGS.length);
  for (const l of LANGS) { const f = FOOD[l]; assert.match(f.id, /^[a-z-]+$/); for (const k of ['name', 'drum', 'voice']) assert.ok(f[k], `${l} ${k}`); assert.equal(f.lines.length, 6); for (const s of f.lines) good(s, `${l} yiyecek`); const all = [...Object.values(LINES[l]).flat(), ...f.lines, ...TEAMS[l].flatMap(t => t.lines)]; assert.equal(new Set(all).size, all.length, `${l} yinelenen söz`); assert.ok(all.length <= 70, `${l}: ${all.length} söz`); for (const s of all) assert.doesNotMatch(s, /\d/, `${l} rakam: ${s}`); }
});

test('taraftar sözlerinde kulüp adı geçmez', () => {
  const clubs = /fenerbah|\bfener\b|galatasaray|cimbom|beşiktaş|trabzonspor|bursaspor|bayern|dortmund|schalke|werder|leverkusen|arsenal|chelsea|liverpool|everton|west ham|aston villa|\bpsg\b|marseille|saint-étienne|real madrid|barcelona|\bbarça|atlético|betis|cádiz|juventus|\bjuve\b|\bmilan\b|\binter\b|napoli|\broma\b|ajax|feyenoord|\bpsv\b|flamengo|palmeiras|corinthians|cruzeiro|hà nội fc|urawa|浦和|ガンバ|広島|阪神/iu;
  for (const s of [LINES, FOOD, TEAMS].flatMap(o => JSON.stringify(o))) assert.doesNotMatch(s, clubs);
});

test('taraftar sesleri: her sözün hazır sesi var, fazlası yok; her ülkenin yiyeceği ve çalgısı çizili', () => {
  for (const l of LANGS) {
    const file = readFileSync(new URL(`../public/ses/taraftar/${l}.bin`, import.meta.url)), clips = unpack(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)), all = [...Object.values(LINES[l]).flat(), ...FOOD[l].lines, ...TEAMS[l].flatMap(t => t.lines)];
    assert.deepEqual([...clips.keys()].sort(), [...all].sort(), `${l}: söz değiştiyse sesi yeniden üretilmeli (tools/ses/OKU.md)`); assert.ok(file.length < 900 * 1024, l);
    let end = 0; for (const [s, c] of clips) { assert.ok(c.time > .4 && c.time < 5, `${l} ${s} ${c.time}`); assert.equal(file[c.at], 0xff, `${l} ${s}: mp3 başlangıcı`); end = c.at + c.bytes; } assert.equal(end, file.length, l);
    assert.ok(FOOD_IDS.includes(FOOD[l].id), l); assert.ok(PLAYS[l], l);
  }
});

test('taraftar sesi: sesli söz bitmeden yenisi başlamaz, bitince son şakanın sözü söylenir', () => {
  const s = fan(), { g } = s, Q = g.fans_, said = []; g.view = { scene: { say: t => { said.push(t); return 1.5; }, level: () => .5 } };
  Q.joy = 0; tap(s, 'glove', 16); assert.equal(said.length, 1); assert.ok(Q.voice); const first = Q.say.s; tap(s, 'tomato', 12); assert.equal(said.length, 1, 'söz kesilmez'); assert.equal(Q.say.s, first); s.step(110); assert.equal(said.length, 2); assert.ok(LINES.tr.tomato.includes(said[1]));
});

test('taraftar sesi: dosya inmezse ya da ses kapalıysa oyun sessizce sürer', async () => {
  const old = globalThis.fetch, warn = console.warn; console.warn = () => {}; globalThis.fetch = async () => ({ ok: false, status: 404 }); const v = new Voice('x'); await v.job; assert.equal(v.say('a', { ctx: { state: 'running' } }), 0); assert.equal(v.level(), 0); v.sleep(); globalThis.fetch = old; console.warn = warn;
});

// ---- oyunun kuralları
const fan = (mode = 'klasik', W = 1280, H = 720, touch = true) => { const g = new Game('fans', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, touch ? t.hands(g, 1 / 60) : []); }; g.wait = 0; step(); return { g, t, step }; };
const tap = ({ g, t, step }, id, after = 30) => { const s = g.fansSpots().find(s => s.id === id); t.press(1, s.x, s.y); step(); t.release(1); step(after); };

test('taraftar: dokununca seçilen şaka robota gider, istenen şaka 5, öteki 1 puandır', () => {
  const s = fan(), { g } = s, Q = g.fans_; assert.equal(Q.tool, 'glove');
  for (const id of TOOLS) { g.lastGood = -9; Q.joy = 0; Q.wish = id; const n = g.score; tap(s, id); assert.equal(Q.tool, id); assert.equal(g.score, n + WISH, id + ': düğme şakayı hemen yapar'); assert.equal(Q.re.tool, id); assert.notEqual(Q.wish, id); assert.ok((id === 'food' ? FOOD.tr.lines : LINES.tr[id]).includes(Q.say.s), id); }
  Q.joy = 0; Q.wish = 'glove'; const n = g.score, hits = Q.hits; tap(s, 'body'); assert.equal(g.score, n + 1); assert.equal(Q.hits, hits + 1); tap(s, 'drum'); assert.equal(g.score, n + 2); assert.equal(Q.hits, hits + 1); assert.ok(LINES.tr.drum.includes(Q.say.s));
  s.t.press(1, 1270, 10); s.step(); s.t.release(1); s.step(30); assert.equal(g.score, n + 2, 'boşa giden şaka puan getirmez');
});

test('taraftar: neşe dolunca tribün bir kez coşar, sonra yeniden başlar; süre bitince oyun biter', () => {
  const s = fan(), { g } = s, Q = g.fans_; for (let i = 0; i < 6; i++) tap(s, Q.wish); assert.equal(Q.wins, 1); assert.ok(Q.party > 0); assert.equal(g.score, 6 * WISH + PARTY + 3, 'beşinci isabet serisi 3 puan ekler'); const n = g.score; tap(s, 'head'); assert.equal(g.score, n); s.step(200); assert.equal(Q.joy, 0); assert.equal(Q.party <= 0, true);
  const free = fan('serbest'); free.step(60 * 90); assert.equal(free.g.over, false); s.step(60 * 61); assert.equal(g.over, true);
});

test('taraftar: kamerada el savrulunca vurur, duran ya da kaybolan el vurmaz, top uzaktan atılır', () => {
  const run = (tool, at, lost = false) => { const g = new Game('fans', 1280, 720, null, { mode: 'serbest' }), h = { hs: 90, l: [], lost }; g.wait = 0; for (let i = 0; i < 60; i++) { const p = at(i / 60, g); h.l = Array.from({ length: 21 }, () => ({ ...p })); g.update(1 / 60, [h]); if (!i) g.fans_.tool = tool; g.fans_.own.clear(); } return g.fans_; };
  const head = g => g.fansSpots().find(s => s.id === 'head'); assert.equal(run('glove', (t, g) => { const { x, y } = head(g); return { x, y }; }).hits, 0);
  const swing = t => ({ x: 420 + t * 700, y: 300 }); assert.ok(run('glove', swing).hits >= 1); assert.equal(run('glove', swing, true).hits, 0);
  const flick = t => ({ x: 250 + Math.min(1, t * 6) * 230, y: 300 }); assert.equal(run('glove', flick).hits, 0); assert.ok(run('ball', flick).hits >= 1); assert.ok(run('tomato', flick).splats.length >= 1);
});

test('taraftar: yerler ekrana sığar, ekran dönünce oyun sürer', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const s = fan('klasik', W, H), P = s.g.fansPlace(), m = `${W}x${H}`; for (const b of P.tray) { assert.ok(b.x - b.r > 0 && b.x + b.r < W && b.y - b.r > 0 && b.y + b.r < H, m); assert.equal(s.g.fansPart(b), null, m); } for (let i = 1; i < 4; i++) assert.ok(Math.hypot(P.tray[i].x - P.tray[i - 1].x, P.tray[i].y - P.tray[i - 1].y) > P.tray[i].r * 2, m); assert.ok(P.z > Math.min(W, H) * .4, m); for (const id of ['head', 'body', 'drum']) assert.equal(s.g.fansPart(s.g.fansSpots().find(q => q.id === id)), id, m + id); }
  const s = fan(); tap(s, 'head'); const t = s.g.turned(720, 1280); assert.equal(t.fans_, s.g.fans_); assert.equal(t.score, s.g.score);
});
