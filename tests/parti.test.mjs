// Yasak Kelime ve Gizli Robot: tek telefonla ailece oynanan sözlü oyunların kelimeleri, akışı, gizliliği ve ekrana sığması.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { Game } from '../src/engine/games.js';
import { Touch } from '../src/engine/touch.js';
import '../src/engine/handsfree.js';
import '../src/data/catalog.js';
import { CARDS, FACES, draw, fresh, setWords } from '../src/engine/party.js';
import { LEADS, NOSAY, PASSES, TURNS } from '../src/engine/nosay.js';
import { CATCH, DECOY, FEWEST, MOST, ROUNDS, SUSPENSE } from '../src/engine/decoy.js';
import { LANGS, texts } from '../src/i18n/index.js';
import tr from '../src/i18n/kelimeler/tr.js';

const seeded = s => { let a = (s + 1) * 7919; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const SCREENS = [[1280, 720], [1280, 591], [1280, 960], [720, 1280], [591, 1280], [960, 1280]];
const handAt = p => { const l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y + 60, z: 0 })); l[8] = { x: p.x, y: p.y, z: 0 }; return [{ side: 'Right', s: 90, l, p: l[9], v: { x: 0, y: 0 }, trail: [] }]; }, AWAY = handAt({ x: 4, y: 4 });
setWords(tr);
const open = (id, mode, W = 720, H = 1280, touch = true) => {
  const g = new Game(id, W, H, null, { touch, mode }), t = new Touch(); g.wait = 0; const Q = () => g.partyState(), P = () => g.partyPlace(), step = (n = 1, hands) => { while (n--) g.update(1 / 60, hands || (touch ? t.hands(g, 1 / 60) : AWAY)); }; step(20);
  const tap = id => { const b = P().buttons.find(b => b.id === id); assert.ok(b, `${id} düğmesi yok: ${Q().phase}`); t.press(9, b.x, b.y); step(2); t.release(9); step(18); };
  const peek = (sec = .6) => { const B = P().board; t.press(9, B.x, B.y); step(Math.ceil(sec * 60)); const s = Q().peek; t.release(9); step(2); return s; };
  return { g, t, Q, P, step, tap, peek };
};
// Bir robot turunu oylamaya kadar götürür.
const talk = G => { while (G.Q().phase === 'ver') { G.peek(); G.tap('gordum'); } while (G.Q().phase === 'anlat') G.tap('sirada'); G.tap('oy'); };

test('kelimeler: on dilde aynı kartlar, dört ayrı yasak, tekrar yok', async () => {
  assert.deepEqual(readdirSync(new URL('../src/i18n/kelimeler/', import.meta.url)).map(f => f.slice(0, -3)).sort(), [...LANGS.map(l => l.id ?? l.code ?? l)].sort());
  const keys = Object.keys(texts('tr').play.party).sort();
  for (const l of LANGS) {
    const id = l.id ?? l.code ?? l, L = (await import(`../src/i18n/kelimeler/${id}.js`)).default.trim().split('\n').map(r => r.split('|')); assert.equal(L.length, CARDS.length, id); assert.equal(new Set(L.map(r => r[0].toLowerCase())).size, L.length, id + ': aynı ad iki kartta');
    for (const r of L) { assert.equal(r.length, 5, id + r); assert.ok(r.every(s => s && s === s.trim()), id + r); assert.equal(new Set(r.map(s => s.toLowerCase())).size, 5, id + r); }
    const T = texts(id).play.party; assert.deepEqual(Object.keys(T).sort(), keys, id); assert.deepEqual(Object.keys(T.kinds).sort(), [...new Set(CARDS.filter(c => c.pic).map(c => c.kind))].sort(), id); assert.equal(T.teams.length, 3, id);
    for (const [k, v] of [['got', '{n}'], ['together', '{n}'], ['win', '{a}'], ['hint', '{c}']]) assert.ok(T[k].includes(v), `${id} ${k}`);
  }
});
test('kelimeler: bir kart, ötekiler bitmeden yeniden gelmez', () => { fresh(); const r = seeded(3), L = CARDS.slice(0, 20), A = Array.from({ length: 20 }, () => draw(L, r).id); assert.equal(new Set(A).size, 20); assert.ok(L.includes(draw(L, r))); fresh(); });

test('Yasak Kelime: her sürüm, bir, iki ve üç takımla dokunarak biter; puan bilinen kart sayısıdır', () => {
  for (const mode of Object.keys(NOSAY)) for (const teams of [1, 2, 3]) {
    const G = open('nosay', mode), { g, Q, P, step, tap } = G; tap('takim' + teams); let n = 0; const pts = Array(teams).fill(0);
    for (let turn = 0; turn < teams * TURNS; turn++) {
      assert.equal(Q().phase, 'hazir'); tap('basla'); assert.equal(Q().passes, PASSES); const a = Q().card; tap('bildi'); n++; pts[turn % teams]++; assert.notEqual(Q().card, a); assert.equal(g.score, n);
      assert.equal(P().buttons.some(b => b.id === 'yasak'), NOSAY[mode].bans > 0); if (NOSAY[mode].bans) { tap('yasak'); assert.equal(g.score, n, 'yasak kelime puan götürmez'); } else assert.ok(Q().card.pic, 'okuyamayana resimsiz kart çıkmaz');
      for (let i = 0; i < PASSES + 2; i++) tap('pas'); assert.equal(Q().passes, 0); step(NOSAY[mode].time * 60); assert.equal(Q().phase, 'ozet'); assert.equal(Q().got.length, 1); tap('sirada');
    }
    assert.ok(g.over); assert.deepEqual(Q().pts, pts); assert.equal(g.score, teams * TURNS);
  }
});
test('Yasak Kelime: basılı kalan parmak ya da çift dokunuş ikinci kartı saymaz', () => {
  const G = open('nosay', 'kolay'), { g, t, Q, P, step, tap } = G; tap('takim1'); tap('basla'); const b = P().buttons.find(b => b.id === 'bildi'); t.press(9, b.x, b.y); step(90); assert.equal(g.score, 1); t.release(9); step(20);
  for (let i = 0; i < 2; i++) { t.press(9, b.x, b.y); step(2); t.release(9); step(2); } assert.equal(g.score, 2);
});

test('Gizli Robot: tek robot vardır, kelimeyi görmez; resimli sürümde yalnızca bir resim ve aynı türden farklıdır', () => {
  for (const mode of Object.keys(DECOY)) for (let s = 0; s < 60; s++) {
    const { g, Q } = open('decoy', mode); Q().n = FEWEST + s % (MOST - FEWEST + 1); Q().pts = Array(Q().n).fill(0); g.decoyDeal(seeded(s)); const q = Q(); assert.ok(q.robot >= 0 && q.robot < q.n); assert.ok(!FACES.slice(0, q.n).includes(q.card.id), 'oyuncunun hayvanı kelime olmaz');
    if (DECOY[mode].twin) { assert.ok(q.twin?.pic && q.card.pic); assert.equal(q.twin.kind, q.card.kind); assert.notEqual(q.twin, q.card); assert.ok(!FACES.slice(0, q.n).includes(q.twin.id)); } else assert.equal(q.twin, null); assert.equal(q.options.length, 4); assert.equal(new Set(q.options).size, 4); assert.ok(q.options.includes(q.card));
  } fresh();
});
test('Gizli Robot: kart yalnızca parmak üstündeyken açılır, bakmadan geçilmez, çift dokunuş sıradakini atlamaz', () => {
  const { t, Q, P, step, tap, peek } = open('decoy', 'klasik'); tap('basla'); assert.equal(Q().phase, 'ver'); tap('gordum'); assert.equal(Q().who, 0, 'bakmadan geçilmez'); assert.equal(Q().peek, false); assert.equal(peek(), true); assert.equal(Q().peek, false, 'parmak kalkınca kapanır');
  const b = P().buttons[0]; for (let i = 0; i < 3; i++) { t.press(9, b.x, b.y); step(2); t.release(9); step(2); } assert.equal(Q().who, 1); assert.equal(Q().peek, false); assert.equal(Q().seen, 0);
  const B = P().board; step(20); t.press(9, B.x, B.y); step(5); assert.ok(Q().peek); t.move(9, P().buttons[0].x, P().buttons[0].y); step(2); assert.equal(Q().peek, false, 'parmak karttan kayınca kapanır');
});
test('Gizli Robot: beş tur dokunarak biter; bulan, kaçan ve kelimeyi bilen robot doğru puan alır', () => {
  for (const mode of Object.keys(DECOY)) {
    const G = open('decoy', mode, 1280, 720), { g, Q, step, tap } = G; tap('cok'); tap('az'); tap('az'); tap('az'); assert.equal(Q().n, FEWEST); for (let i = 0; i < 12; i++) tap('cok'); assert.equal(Q().n, MOST); while (Q().n > 4) tap('az'); tap('basla'); let score = 0; const pts = [0, 0, 0, 0];
    for (let r = 0; r < ROUNDS; r++) {
      if (r === 1) { while (Q().phase === 'ver') { G.peek(); tap('gordum'); } while (Q().phase === 'anlat') tap('sirada'); assert.equal(Q().said, 4 * DECOY[mode].laps); tap('tur'); assert.equal(Q().phase, 'anlat'); while (Q().phase === 'anlat') tap('sirada'); assert.equal(Q().said, 8 * DECOY[mode].laps); tap('oy'); } else talk(G);
      const q = Q(), hit = r !== 2, knew = r === 3 && !DECOY[mode].twin; tap('o' + (hit ? q.robot : (q.robot + 1) % 4)); step(Math.ceil(SUSPENSE * 60) + 20);
      if (hit && !DECOY[mode].twin) { assert.equal(q.phase, 'tahmin'); const i = q.options.findIndex(c => (c === q.card) === knew); tap('t' + i); } assert.equal(q.phase, 'son'); if (hit) { score += CATCH; pts.forEach((_, i) => { if (i !== q.robot || knew) pts[i]++; }); } else pts[q.robot] += 2; assert.deepEqual(q.pts, pts); assert.equal(g.score, score); tap(r < ROUNDS - 1 ? 'yeni' : 'bitir');
    } assert.ok(g.over); assert.equal(g.score, 40);
  }
});

test('klavyeyle: oklar düğmeler arasında gezer, Enter basar, kart Enter ile açılıp kapanır', () => {
  const key = (g, id) => { for (let i = 0; i < 40; i++) { const Q = g.partyState(), P = g.partyPlace(), L = [...P.peek ? [{ id: 'kart', ...P.board }] : [], ...P.buttons], a = L.find(b => b.id === Q.pad), b = L.find(b => b.id === id); if (a === b) { g.partyPad = [{ go: true }]; return; } const dx = a ? b.x - a.x : 1, dy = a ? b.y - a.y : 0; g.partyPad = [{ move: Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)] }]; g.update(1 / 60, []); } assert.fail('ulaşılamadı: ' + id); };
  for (const [W, H] of [[720, 1280], [1280, 720]]) {
    { const { g, Q, step } = open('nosay', 'klasik', W, H); key(g, 'takim2'); step(20); assert.equal(Q().teams, 2); key(g, 'basla'); step(20); key(g, 'bildi'); step(20); assert.equal(g.score, 1); }
    { const { g, Q, step } = open('decoy', 'klasik', W, H); key(g, 'cok'); step(20); assert.equal(Q().n, 5); key(g, 'basla'); step(20); key(g, 'kart'); step(40); assert.ok(Q().peek); key(g, 'gordum'); step(20); assert.equal(Q().who, 1); assert.equal(Q().peek, false); }
  }
});
test('kamerada: parmak düğmede bekleyince basılır, kartta bekleyince açılır', () => {
  const { g, Q, P, step } = open('decoy', 'klasik', 1280, 720, false), hold = (b, sec) => { step(5); step(Math.ceil(sec * 60), handAt(b)); }; hold(P().buttons.find(b => b.id === 'basla'), 1.4); assert.equal(Q().phase, 'ver'); hold(P().board, .3); assert.equal(Q().peek, false); hold(P().board, 1.8); assert.ok(Q().peek); step(3); assert.equal(Q().peek, false); hold(P().buttons[0], 1.4); assert.equal(Q().who, 1); assert.ok(!g.over);
});

test('ekran: kart ve düğmeler her ekrana sığar, üst üste binmez, dokunulacak kadar büyüktür', () => {
  for (const touch of [true, false]) for (const [W, H] of SCREENS) for (const [id, modes] of [['nosay', NOSAY], ['decoy', DECOY]]) for (const mode of Object.keys(modes)) for (const n of id === 'nosay' ? [1, 3] : [3, 6, 10]) {
    const { g, Q } = open(id, mode, W, H, touch), q = Q(); if (id === 'nosay') Object.assign(q, { teams: n, pts: Array(n).fill(0), card: CARDS[0] }); else { q.n = n; q.pts = Array(n).fill(0); g.decoyDeal(seeded(n)); }
    for (const phase of id === 'nosay' ? ['kur', 'hazir', 'anlat', 'ozet'] : ['kur', 'ver', 'anlat', 'karar', 'oy', 'ac', 'tahmin', 'son']) {
      q.phase = phase; const P = g.partyPlace(), L = [P.board, ...P.buttons].filter(Boolean), at = `${id} ${mode} ${W}x${H} ${touch} ${phase} ${n}`; for (const b of L) assert.ok(b.x - b.w / 2 >= 0 && b.x + b.w / 2 <= W && b.y - b.h / 2 > P.text.y && b.y + b.h / 2 <= H, at + JSON.stringify(b));
      if (P.wide) for (const b of P.buttons) assert.ok(b.y - b.h / 2 >= P.pill - .01, at + ' sürüm düğmesinin altında'); L.forEach((a, k) => L.slice(k + 1).forEach(b => assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - .01 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - .01, at + a.id + b.id))); for (const b of P.buttons) assert.ok(Math.min(b.w, b.h) > Math.min(W, H) * .1, `${at} ${b.id} ${Math.round(b.w)}x${Math.round(b.h)}`);
    }
  } fresh();
});
test('telefon döndürülünce oyun kaldığı yerden sürer', () => {
  const { g, Q, tap } = open('nosay', 'kolay'); tap('takim2'); tap('basla'); tap('bildi'); const c = Q().card; const k = g.turned(1280, 720, { mode: 'kolay' }); assert.equal(k.partyState(), Q()); assert.equal(k.nosay_.card, c); assert.equal(k.score, 1); assert.equal(k.mode.id, 'kolay');
});
test('çizim: sahne inmeden de her ekran hatasız ve sonlu sayılarla çizilir; gizli kart kapalıyken kelime yazılmaz', () => {
  const said = [], grad = { addColorStop() {} }, x = new Proxy({ canvas: { width: 1, height: 1 } }, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? s => ({ width: String(s).length * 10 }) : /Gradient$/.test(k) ? () => grad : (...a) => { for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)} ${a}`); if (k === 'fillText') said.push(String(a[0])); }, set: (o, k, v) => { o[k] = v; if (typeof v === 'number') assert.ok(Number.isFinite(v), String(k)); return true; } });
  for (const [W, H] of [[720, 1280], [1280, 591]]) {
    { const { g, tap, step, Q } = open('nosay', 'klasik', W, H); const d = () => { said.length = 0; g.nosayDraw(x); }; d(); tap('takim2'); d(); tap('basla'); d(); assert.ok(said.length > 5); tap('bildi'); d(); step(3600); d(); assert.equal(Q().phase, 'ozet'); g.endAt = 0; g.nosayResult(x); }
    { const G = open('decoy', 'klasik', W, H), { g, t, Q, P, tap, step } = G, d = () => { said.length = 0; g.decoyDraw(x); return said.join(' '); }; d(); tap('basla'); Q().robot = 1; const name = tr.trim().split('\n')[CARDS.indexOf(Q().card)].split('|')[0]; assert.ok(!d().includes(name)); const B = P().board; t.press(9, B.x, B.y); step(40); assert.ok(d().includes(name)); t.release(9); step(2); assert.ok(!d().includes(name)); tap('gordum'); t.press(9, B.x, B.y); step(40); assert.ok(!d().includes(name), 'robot kelimeyi görmez'); t.release(9); step(2); for (const phase of ['anlat', 'karar', 'oy', 'ac', 'tahmin', 'son']) { Q().phase = phase; Q().pick = 0; d(); } g.endAt = 0; g.decoyResult(x); }
  } assert.equal(LEADS.length, 3);
});
