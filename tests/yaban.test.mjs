// Hayvan hikâyeleri: her hikâye kamerayla ve dokunarak bitirilebiliyor mu, kurallar ve on dilin yazıları tamam mı.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { Game, GAMES } from '../src/engine/games.js';
import '../src/data/catalog.js';
import { Touch } from '../src/engine/touch.js';
import { ANIMALS, KINDS, WILD } from '../src/engine/wild-animals.js';
import { LANES, ROAR, STILL, starsOf } from '../src/engine/wild.js';
import { FILM } from '../src/engine/wild-end.js';
const LANGS = ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja'], DT = 1 / 60;
const quiet = f => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const start = (id, mode, touch, W = 1280, H = 720) => { const g = new Game(id, W, H, null, { touch, mode }); g.wait = 0; return g; };
const hand = (g, x, y) => { const h = { id: 1, hs: g.U * .13, lost: false, tap: false, c: { x, y }, l: Array.from({ length: 21 }, () => ({ x, y, z: 0 })) }; h.p = h.l; return h; };
// Yapay oyuncu: kuralların beklediğini yapar. Dönen nokta elin ekrandaki yeridir, tap yeni dokunuştur.
function brain(g, me) {
  const Q = g.wild_, { W, H } = g, S = g.wildStory(), low = H * .7; if (Q.phase === 'yeniden') return { x: W / 2, y: low };
  if (Q.phase !== 'oyna') { const n = g.wildCard().next; return Q.t > .8 ? { x: n.x, y: n.y, tap: true } : { x: W / 2, y: low }; }
  if (S.kind === 'ulu') return { x: W * .8, y: H * (.72 - .42 * (Q.notes?.[0]?.v ?? .5)) };
  if (S.kind === 'sula') return g.wildTargets().sort((a, b) => b.o.wet - a.o.wet)[0] || { x: W / 2, y: low };
  if (S.kind === 'kukre') return { x: W / 2, y: Q.breath >= 1 && Q.things.some(o => o.k === 'foe' && !o.done) && Q.things.every(o => o.done || o.z < ROAR - 1) ? H * .2 : low };
  if (STILL.has(S.kind)) { const all = g.wildTargets().sort((a, b) => a.o.z - b.o.z), a = Q.scent ? null : S.kind === 'kaz' ? all.find(t => t.o.good) : all[0]; return a ? { x: a.x, y: a.y, tap: true } : { x: W / 2, y: H * .1 }; }
  if (Q.watch) return me.last || { x: W / 2, y: low };
  const next = Q.things.filter(o => !o.done && o.at - Q.s > -.2 && o.at - Q.s < 12), bad = next.filter(o => ['block', 'fall', 'hawk', 'trash'].includes(o.k)), fork = next.find(o => o.k === 'fork'), good = next.find(o => o.k === 'food'), hop = next.find(o => o.k === 'hop'), step = next.find(o => o.k === 'step'), ring = next.find(o => o.k === 'ring'), deep = ANIMALS[g.id].swim && ((next.find(o => o.k === 'log') ? 1.7 : (ring || next.find(o => o.k === 'food'))?.y - .45) || .8), jump = next.find(o => ['gap', 'log'].includes(o.k) && o.at - Q.s < 2.4 || o.k === 'snap' && o.at - Q.s < 5 || o.k === 'hop' && o.at - Q.s < 2.2 && Math.abs(o.x - Q.px) < .7);
  const free = LANES.filter(x => !bad.some(o => o.at - Q.s < 8 && Math.abs(o.x - x) < 1)), want = step ? step.x : ring ? ring.x : fork ? fork.x : hop && free.some(x => Math.abs(x - LANES[hop.lane]) < .3) ? LANES[hop.lane] : good && free.some(x => Math.abs(x - good.x) < .3) ? good.x : free.sort((a, b) => Math.abs(a - Q.px) - Math.abs(b - Q.px))[0] ?? 0;
  return { x: (want / 1.75 / 2.9 + .5) * W, y: deep ? H * (.80 - Math.max(.05, deep) / 1.9 * .5) : jump ? H * .25 : low };
}
function run(id, mode, touch, W, H, think = brain, max = 240) {
  const g = start(id, mode, touch, W, H), me = {}, t = new Touch(); let n = 0, was = null;
  while (n++ < max * 60 && !g.over && g.mode.id === mode && g.wild_?.phase !== 'bitti') {
    const p = g.wild_ ? think(g, me) : { x: W / 2, y: H * .7 }; me.last = p; let hs;
    if (touch) { if (p.tap && n % 12 === 0) { t.press(1, p.x, p.y); was = true; } else if (was && p.tap) { t.release(1); was = false; } else if (!p.tap) { if (!was) { t.press(1, p.x, p.y); was = true; } else t.move(1, p.x, p.y); } hs = t.hands(g, DT); } else hs = [hand(g, p.x, p.y)];
    g.update(DT, hs);
  }
  return { g, time: n / 60 };
}
test('her hikâye iki yolla ve iki ekranda bitirilir', () => quiet(() => {
  for (const id of WILD) for (const s of ANIMALS[id].stories) for (const touch of [true, false]) for (const [W, H] of [[1280, 720], [720, 1280]]) {
    const { g, time } = run(id, s.id, touch, W, H); assert.equal(g.wild_.phase, 'bitti', `${id} ${s.id} dokunma ${touch} ${W}: ${g.wild_.got}/${s.goal}, can ${g.lives}`); assert.ok(g.score >= g.stars[1], `${id} ${s.id} puan ${g.score}`); assert.ok(time > 15 && time < 130, `${id} ${s.id} ${time | 0} saniye`); if (process.env.SURE) console.log(id, s.id, touch, W, time | 0, g.lives, g.score);
  }
}));
test('hiçbir şey yapmayan oyuncu canını yitirir ama yalnızca o hikâye yeniden başlar, ilk hikâyede can gitmez', () => quiet(() => {
  for (const id of WILD) for (const s of ANIMALS[id].stories) { if (['topla', 'saklan', 'kaz', 'kur', 'yakala', 'balik', 'ulu', 'sula', 'halka'].includes(s.kind)) continue; const g = start(id, s.id, true); let again = false; for (let i = 0; i < 120 * 60 && !again; i++) { g.update(DT, []); again = g.wild_.phase === 'yeniden'; } assert.ok(again, `${id} ${s.id}`); for (let i = 0; i < 180; i++) g.update(DT, []); assert.equal(g.mode.id, s.id); assert.equal(g.wild_.phase, 'oyna'); assert.equal(g.lives, 3); assert.ok(!g.over); }
  const g = start(WILD[0], '1-1', true); for (let i = 0; i < 90 * 60 && g.mode.id === '1-1'; i++) { g.update(DT, []); if (g.mode.id === '1-1') assert.equal(g.lives, 3); }
}));
test('yeni hikâyenin ve yeniden başlamanın ilk anında hız bir sayıdır, yoksa koşan hayvan ekrandan silinir', () => quiet(() => {
  for (const id of WILD) for (const s of ANIMALS[id].stories) { const g = start(id, s.id, true); g.wildEnter(); assert.equal(g.wild_.speed, 0, `${id} ${s.id}`); g.wild_.phase = 'yeniden'; g.wild_.t = 2.4; g.update(DT, []); assert.ok(Number.isFinite(g.wild_.speed)); if (s.id !== '2-5') { g.wildNext(); assert.ok(Number.isFinite(g.wild_.speed)); } }
}));
test('hikâye bitince sıradaki gelir, sonuncudan sonra oyun biter', () => quiet(() => {
  const id = WILD[0], g = start(id, '1-1', false), step = p => g.update(DT, [hand(g, p.x, p.y)]), store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } }; try {
    ANIMALS[id].stories.forEach((s, i) => { step({ x: 0, y: 700 }); assert.equal(g.mode.id, s.id); g.wild_.phase = 'oyna'; g.score = s.goal; g.wildWin(); assert.equal(g.wild_.phase, 'film'); for (let k = 0; k < 14 * 60 && g.wild_.phase === 'film'; k++) step({ x: 0, y: 700 }); assert.equal(g.wild_.phase, 'bitti'); assert.equal(g.score, s.goal + 6); assert.equal(g.wild_.stars, 3); for (let k = 0; k < 40; k++) step({ x: 0, y: 700 }); const n = g.wildCard().next; for (let k = 0; k < 40 && g.mode.id === s.id && !g.over; k++) step(n); assert.equal(g.over, i === 9); });
    assert.deepEqual(Object.keys(store).filter(k => k.startsWith('rekor')).sort(), ANIMALS[id].stories.map(s => Game.key(id, null, { id: s.id }, false)).sort()); } finally { delete globalThis.localStorage; }
}));
test('klavye: oklar yürütür, yukarı ve boşluk zıplatır; yerinde durulan hikâyede imleç gezer', () => quiet(() => {
  const g = start(WILD[0], '1-3', true), t = new Touch(), go = n => { for (let i = 0; i < n; i++) g.update(DT, t.hands(g, DT)); }; go(3); g.wild_.phase = 'oyna'; g.wild_.next = 1e6; go(5); assert.ok(t.key('ArrowLeft', true, g)); go(30); assert.ok(g.wild_.px < -.8); t.key('ArrowLeft', false, g); for (const k of ['ArrowUp', ' ']) { t.key(k, true, g); go(8); assert.ok(g.wild_.y > .3, k); t.key(k, false, g); go(80); assert.equal(g.wild_.y, 0); }
}));
test('ilk hikâyeler tehlikesiz yolu hep bırakır, yıldızlara ulaşılır', () => { for (const id of WILD) for (const s of ANIMALS[id].stories) { const st = starsOf(s); assert.ok(st[0] < st[1] && st[1] < st[2] && st[2] <= s.goal + 6); assert.ok(KINDS.includes(s.kind)); } });
test('on dilde her hikâyenin adı, başlangıcı ve sonu var', async () => {
  for (const id of WILD) {
    const all = (await import(`../src/i18n/yaban/${ANIMALS[id].file}.js`)).default, ids = ANIMALS[id].stories.map(s => s.id); assert.equal(ids.length, 10); assert.deepEqual(GAMES.find(g => g.id === id).modes.map(m => m.id), ids); assert.deepEqual(ids, ['1-1', '1-2', '1-3', '1-4', '1-5', '2-1', '2-2', '2-3', '2-4', '2-5']); assert.deepEqual(Object.keys(all), LANGS);
    for (const l of LANGS) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(t.play.versions[id]), ids); assert.deepEqual(Object.keys(all[l]), ids); for (const k of ids) { assert.ok(t.play.versions[id][k].startsWith(k + ' ')); assert.equal(all[l][k].length, 2); for (const w of all[l][k]) assert.ok(w.length > 15 && w.length < 190, `${l} ${k}`); } for (const k of ['wildAgain', 'wildStill', 'wildSmell', 'wildWhere', 'wildJump', 'wildTracks', 'wildHear', 'wildPounce', 'wildLight', 'wildCurl', 'wildPack', 'wildTail', 'wildRoar', 'wildSpray', 'wildMum', ...KINDS.map(k => 'wild_' + k), ...ANIMALS[id].stories.map(s => s.how).filter(Boolean)]) assert.match(t.play[k], /\S/, l + k); }
  }
});
test('çekirge: zıplamadan yakalanmaz, kaçırınca can gitmez, aynı yolda zıplayınca yakalanır', () => quiet(() => {
  const g = start('fox', '1-2', false); let jump = false; const step = () => { const Q = g.wild_, o = Q?.things.find(o => o.k === 'hop'); if (Q) Q.things = Q.things.filter(o => o.k !== 'block'); g.update(DT, [hand(g, ((o ? LANES[o.lane] : 0) / 1.75 / 2.9 + .5) * g.W, jump && o && o.at - Q.s < 2.2 ? g.H * .25 : g.H * .7)]); };
  step(); g.wild_.phase = 'oyna'; for (let i = 0; i < 20 * 60; i++) step(); assert.equal(g.wild_.got, 0); assert.equal(g.lives, 3); jump = true; for (let i = 0; i < 15 * 60; i++) step(); assert.ok(g.wild_.got >= 2, `${g.wild_.got}`);
}));
test('yerleşim: ok düğmesi ekranda kalır, dik ekranda sayaç sağdaki düğmeye uzanmaz', () => quiet(() => {
  for (const [W, H] of [[390, 844], [844, 390], [640, 1280], [720, 1280], [720, 960], [1280, 590], [1280, 720]]) {
    const g = start(WILD[0], '1-1', true, W, H); g.update(DT, []); for (const phase of ['anlat', 'bitti']) { g.wild_.phase = phase; const { x, y, r } = g.wildCard().next, R = r * 1.2; assert.ok(x - R > 0 && x + R < W && y - R > 0 && y + R < H, `${W}x${H} ${phase}`); }
    const b = g.wildBarAt(); assert.ok(b.x + b.w < W * .45 || W > H, `${W}x${H} çubuk`); assert.ok(b.text.x + g.U * .28 < W * .55, `${W}x${H} sayaç`); if (H > W) assert.ok(b.text.y < H * .25 - g.U * .03, `${W}x${H} yazılar`);
  }
}));
test('son sahne: 10-15 saniye sürer, düğmeyle geçilir, yuva, yedirme ve sarılma resimleri tamdır', () => quiet(() => {
  assert.ok(FILM >= 10 && FILM <= 15); for (const id of WILD) { const A = ANIMALS[id]; assert.ok(A.cubs.length >= 2 && A.cubs.every(([x, y]) => x > .2 && x < .8 && y > .1 && y < .5), id); const has = n => existsSync(new URL(`../public/yaban/${n}.webp`, import.meta.url)); for (const [n, F] of [['yemek', A.feed], ['kucak', A.hug]]) { assert.ok(has(`${A.file}-${n}`), `${id} ${n}`); assert.ok(F.length === A.cubs.length + 1 && F.every(([u, v, r]) => u - r > 0 && u + r < 1 && v > .1 && v < .75), `${id} ${n}`); } if (A.run) for (const n of ['kos', 'son']) assert.ok(has(`${n}-${A.file}`), `${id} ${n}`); }
  for (const skip of [false, true]) { const g = start('fox', '1-1', true); g.update(DT, []); g.wild_.phase = 'oyna'; g.wildWin(); let n = 0; while (g.wild_.phase === 'film' && n++ < 1000) { const p = g.wildCard().next, h = hand(g, p.x, p.y); h.tap = skip; g.update(DT, skip ? [h] : []); } assert.equal(g.wild_.phase, 'bitti'); assert.ok(skip ? n < 90 : Math.abs(n / 60 - FILM) < .1, `${n}`); }
}));
