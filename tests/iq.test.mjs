// Huppio IQ Test: her soru, üreten koda bakmadan yalnızca ekranda görünenden baştan çözülür; tam bir seçenek doğru çıkmalıdır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/engine/games.js';
import { Touch } from '../src/engine/touch.js';
import '../src/engine/handsfree.js';
import '../src/data/catalog.js';
import { AGES, AREAS, lengthOf, question, sig, test as makeTest, THINGS } from '../src/engine/iq-sorular.js';
import { tiles } from '../src/engine/iq-cizim.js';
import { HOLD, POINT, STAY } from '../src/engine/iq.js';

const seeded = s => { let a = (s + 1) * 7919; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mod = (v, n) => (v % n + n) % n, uniq = L => [...new Set(L)], kindOf = v => Object.keys(THINGS).find(k => THINGS[k].includes(v)), sum = L => L.reduce((a, b) => a + b, 0);
// Bir sayı dizisine uyan her basit kuralın sıradaki tahmini.
function nextNumbers(L) {
  const n = L.length, D = L.slice(1).map((v, i) => v - L[i]), out = [], same = A => uniq(A).length === 1; if (same(D)) out.push(L[n - 1] + D[0]); if (same(L.slice(1).map((v, i) => v / L[i]))) out.push(L[n - 1] * L[1] / L[0]);
  const E = D.slice(1).map((v, i) => v - D[i]); if (E.length > 1 && same(E)) out.push(L[n - 1] + D.at(-1) + E[0]); if (n > 4 && L.slice(2).every((v, i) => v === L[i] + L[i + 1])) out.push(L[n - 1] + L[n - 2]);
  if (D.length > 3 && D.slice(2).every((v, i) => v === D[i])) out.push(L[n - 1] + D.at(-2)); if (n > 5) { const at = i => L[i + 2] - L[i]; if (L.slice(4).every((_, i) => at(i) === at(i + 2))) out.push(L[n - 2] + at(n - 4)); } return uniq(out);
}
const TABLE = [() => 0, r => r, (r, c) => c, (r, c) => (r + c) % 3, (r, c) => (r + 2 * c) % 3];
function table(S) {
  const n = S.length, val = (f, k) => k === 'n' ? f.n ?? 1 : k === 'f' ? f.f ?? 'dolu' : f[k], out = { k: 'shape' };
  for (const k of ['s', 'c', 'n', 'f']) {
    const found = new Set(); for (const rule of n > 2 ? TABLE : TABLE.slice(0, 3)) { const M = new Map(); let ok = true; S.forEach((R, r) => R.forEach((f, c) => { if (f.k === 'ask') return; const g = rule(r, c), v = val(f, k); if (M.has(g) && M.get(g) !== v) ok = false; M.set(g, v); })); const g = rule(n - 1, n - 1); if (ok && M.has(g)) found.add(M.get(g)); }
    assert.equal(found.size, 1, `tablo: ${k} özelliği tek kurala uymalı`); out[k] = [...found][0];
  } return out;
}
const cells = f => JSON.stringify(tiles(f)), turns = f => [0, 1, 2, 3].map(i => cells({ ...f, r: f.r + i }));
// Delik, katların tersi sırayla açılır: önce son kat, sonra ilk kat.
function unfold(steps, punch) { let H = punch.holes.map(i => [i % 4, i / 4 | 0]); for (const s of steps.slice().reverse()) H = H.concat(H.map(([x, y]) => s.way === 'sol' ? [3 - x, y] : [x, 3 - y])); return uniq(H.map(([x, y]) => y * 4 + x)).sort((a, b) => a - b).join(); }
function solve(q) {
  const S = q.stem, L = S?.[0].filter(f => f.k !== 'ask'), is = f => { const s = sig(f); return o => sig(o) === s; }, after = (F, m) => { const d = mod(F[1] - F[0], m); F.slice(1).forEach((v, i) => assert.equal(mod(v - F[i], m), d)); return mod(F.at(-1) + d, m); };
  switch (q.kind) {
    case 'tekrar': { const K = L.map(sig), P = [1, 2, 3].filter(p => K.length > p && K.every((v, i) => i < p || v === K[i - p])), next = uniq(P.map(p => K[K.length - p])); assert.equal(next.length, 1); return o => sig(o) === next[0]; }
    case 'artan': return o => o.s === L[0].s && o.c === L[0].c && o.n === after(L.map(f => f.n), 99);
    case 'donen': { const r = after(L.map(f => f.r), 360), f = L.at(-2).f ?? 'dolu', alt = L.map(v => v.f ?? 'dolu'); alt.forEach((v, i) => i < 2 || assert.equal(v, alt[i - 2])); return o => mod(o.r, 360) === r && (o.f ?? 'dolu') === f; }
    case 'hizlanan': { const D = L.slice(1).map((f, i) => mod(f.r - L[i].r, 360)), up = after(D, 360); return o => mod(o.r, 360) === mod(L.at(-1).r + up, 360); }
    case 'ikili': L.forEach((f, i) => { if (i > 1) assert.equal(f.s, L[i - 2].s); if (i > 2) assert.equal(f.c, L[i - 3].c); }); return o => o.s === L.at(-2).s && o.c === L.at(-3).c;
    case 'gezen': { const a = after(L.map(f => f.a), 8), b = after(L.map(f => f.b), 8); L.forEach(f => assert.notEqual(f.a, f.b)); return o => o.a === a && o.b === b; }
    case 'uymayan': { const K = q.options.map(o => kindOf(o.v)); return o => K.filter(k => k === kindOf(o.v)).length === 1; }
    case 'tablo': return is(table(S));
    case 'silinen': { const V = S.map(r => r.map(f => f.on)); assert.equal(V[0][0] ^ V[0][1], V[0][2]); assert.equal(V[1][0] ^ V[1][1], V[1][2]); assert.equal(V[0][0] ^ V[1][0], V[2][0]); assert.equal(V[0][2] ^ V[1][2], V[2][0] ^ V[2][1]); return o => o.on === (V[2][0] ^ V[2][1]); }
    case 'encok': { const m = Math.max(...q.options.map(o => o.n)); return o => o.n === m; }
    case 'say': return o => (o.n ?? o.v) === L[0].n;
    case 'topla': return o => o.v === sum(L.filter(f => f.k === 'pile').map(f => f.n));
    case 'dizi': { const N = nextNumbers(L.map(f => f.v)); assert.equal(N.length, 1, `${L.map(f => f.v)} → ${N}`); return o => o.v === N[0]; }
    case 'denklem': {   // Meyvelere 1-9 arası değer verilir, bütün satırları tutturan tek değer aranır.
      const names = uniq(S.flat().filter(f => f.k === 'thing').map(f => f.v)), found = new Set(), left = (row, V) => sum(row.slice(0, row.findIndex(f => f.v === '=')).filter(f => f.k === 'thing').map(f => V[f.v]));
      for (let i = 0; i < 9 ** names.length; i++) { const V = Object.fromEntries(names.map((n, k) => [n, 1 + (i / 9 ** k | 0) % 9])); if (S.slice(0, -1).every(r => left(r, V) === r.at(-1).v)) found.add(left(S.at(-1), V)); } assert.equal(found.size, 1); return o => o.v === [...found][0]; }
    case 'golge': case 'yarim': return o => o.v === L[0].v;
    case 'ayna': { const w = tiles(L[0]), m = Math.max(...w.map(p => p[0])), want = JSON.stringify(w.map(([a, b]) => [m - a, b]).sort((p, q) => p[1] - q[1] || p[0] - q[0])); return o => cells(o) === want; }
    case 'dondur': { const T = turns(L[0]); return o => T.includes(cells(o)); }
    case 'kup': { const h = L[0].h; h.forEach((R, y) => R.forEach((v, x) => { if (y) assert.ok(v <= h[y - 1][x]); if (x) assert.ok(v <= R[x - 1]); })); return o => o.v === sum(h.flat()); }
    case 'katla': { const want = unfold(L.filter(f => f.k === 'fold'), L.at(-1)); return o => o.holes.join() === want; }
    case 'gordun': return o => q.flash[0].some(f => f.v === o.v);
    case 'eksilen': return o => q.flash[0].some(f => f.v === o.v) && !L.some(f => f.v === o.v);
    case 'desen': return is(q.flash[0][0]);
    case 'sirala': return o => o.v.join() === q.flash[0].map(f => f.v).join();
    case 'tersten': return o => o.v.join() === q.flash[0].map(f => f.v).reverse().join();
  } assert.fail(q.kind);
}

test('IQ testi: her yaşın her sorusunda tam bir doğru cevap vardır ve kart odur', () => {
  const kinds = new Set(); for (const age of Object.keys(AGES)) for (const area of AREAS) for (let r = 0; r < AGES[age][area].length; r++) for (let s = 0; s < 150; s++) {
    const q = question(age, area, r, seeded(s)), ok = solve(q), at = `${age} ${area} ${r} #${s} ${JSON.stringify(q)}`; kinds.add(q.kind); assert.equal(q.options.length, AGES[age].n, at); assert.equal(uniq(q.options.map(sig)).length, q.options.length, at); assert.deepEqual(q.options.map((o, i) => ok(o) ? i : -1).filter(i => i >= 0), [q.right], at);
  } assert.equal(kinds.size, 25);
});
test('IQ testi: beş alan eşit sorulur, doğru kartın yeri ezberlenemez, sorular tekrarda değişir', () => {
  for (const age of Object.keys(AGES)) { const A = makeTest(age, seeded(1)), B = makeTest(age, seeded(2)); assert.equal(A.length, lengthOf(age)); for (const a of AREAS) assert.equal(A.filter(q => q.area === a).length, A.length / 5); assert.notDeepEqual(A, B); const at = Array(AGES[age].n).fill(0); for (let s = 0; s < 60; s++) for (const q of makeTest(age, seeded(s))) at[q.right]++; const all = sum(at); for (const v of at) assert.ok(Math.abs(v / all - 1 / at.length) < .06, `${age} ${at}`); assert.ok(AGES[age].stars[2] <= A.length * POINT); }
});

const handAt = p => { const l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y + 60, z: 0 })); l[8] = { x: p.x, y: p.y, z: 0 }; return [{ side: 'Right', s: 90, l, p: l[9], v: { x: 0, y: 0 }, trail: [] }]; }, AWAY = handAt({ x: 4, y: 4 });
const open = (mode, W, H, touch = true) => { const g = new Game('iq', W, H, null, { touch, mode }), t = new Touch(); g.wait = 0; const step = (n = 1, hands) => { while (n--) g.update(1 / 60, hands || (touch ? t.hands(g, 1 / 60) : AWAY)); }; step(2); return { g, t, step, Q: () => g.iq_, tap: p => { t.press(9, p.x, p.y); step(2); t.release(9); step(2); }, ready: () => { for (let i = 0; g.iq_.phase !== 'sor' && !g.over && i < 1200; i++) step(); } }; };
const SCREENS = [[1280, 720], [1280, 591], [1280, 960], [720, 1280], [591, 1280], [960, 1280]];
test('IQ testi: kartlar ve tahta her ekrana sığar, üst üste binmez, dokunulacak kadar büyüktür', () => {
  for (const touch of [true, false]) for (const [W, H] of SCREENS) for (const mode of Object.keys(AGES)) { const { g, Q } = open(mode, W, H, touch); for (let i = 0; i < Q().list.length; i++) for (const phase of ['bak', 'sor']) {
    Object.assign(Q(), { i, q: Q().list[i], phase }); if (phase === 'bak' && !Q().q.flash) continue; const P = g.iqPlace(), at = `${mode} ${W}x${H} ${touch} ${Q().q.kind}`, L = [P.board, ...P.cards].filter(Boolean); for (const b of L) assert.ok(b.x - b.w / 2 >= 0 && b.x + b.w / 2 <= W && b.y - b.h / 2 > P.steps.y + P.steps.h && b.y + b.h / 2 <= H, at + JSON.stringify(b));
    L.forEach((a, k) => L.slice(k + 1).forEach(b => assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - .01 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - .01, at))); for (const c of P.cards) assert.ok(Math.min(c.w, c.h) > Math.min(W, H) * .11, `${at} kart ${Math.round(c.h)}`);
  } }
});
test('IQ testi: dokunarak, klavyeyle ve kamerada bekleyerek bitirilir; hatasız oynayan üç yıldız alır', () => {
  for (const mode of Object.keys(AGES)) {
    { const { g, Q, tap, ready } = open(mode, 1280, 720); while (!g.over) { ready(); if (g.over) break; tap(g.iqSpots()[Q().q.right]); assert.equal(Q().phase, 'cevap'); for (let i = 0; i < 20; i++) g.update(1 / 60, []); const n = Q().i; for (let i = 0; i < 400 && Q().i === n && !g.over; i++) g.update(1 / 60, []); } assert.equal(g.score, lengthOf(mode) * POINT); assert.ok(g.score >= g.stars[2]); assert.equal(g.iqReport().right, lengthOf(mode)); }
    { const { g, Q, step, ready } = open(mode, 720, 1280); while (!g.over) { ready(); if (g.over) break; g.iqPad = [{ card: Q().q.right + 1 }]; const n = Q().i; for (let i = 0; i < 400 && Q().i === n && !g.over; i++) step(); } assert.equal(g.score, lengthOf(mode) * POINT); }
    { const { g, Q, step } = open(mode, 1280, 720, false); for (let i = 0; i < 60 * 200 && !g.over; i++) step(1, Q().phase === 'sor' ? handAt(g.iqPlace().cards[Q().q.right]) : AWAY); assert.ok(g.over); assert.equal(g.score, lengthOf(mode) * POINT); }
  }
});
test('IQ testi: yanlış cevap puan götürmez, doğrusu gösterilir, soru bir kez sayılır', () => {
  const { g, Q, tap, ready } = open('yas7', 1280, 720); ready(); const wrong = (Q().q.right + 1) % 4, area = Q().q.area; tap(g.iqSpots()[wrong]); assert.equal(g.score, 0); assert.equal(Q().phase, 'cevap'); g.iqPad = [{ card: 1 }]; g.update(1 / 60, []); assert.equal(Q().marks[area].length, 1); assert.deepEqual(Q().marks[area], [false]); for (let i = 0; i < 400; i++) g.update(1 / 60, []); assert.equal(Q().i, 1); assert.ok(HOLD < STAY);
});
test('IQ testi: ekran dönünce aynı soruda sürer, sonuç alanları söyler ve IQ sayısı vermez', async () => {
  const { g, Q, tap, ready } = open('yas10', 1280, 720); for (let k = 0; k < 7; k++) { ready(); tap(g.iqSpots()[Q().q.right]); const n = Q().i; for (let i = 0; i < 400 && Q().i === n; i++) g.update(1 / 60, []); } const h = g.turned(720, 1280, {}); assert.equal(h.iq_.i, 7); assert.equal(h.score, 70); const R = h.iqReport(); assert.equal(R.right, 7); assert.equal(R.all, 20); assert.equal(R.A.length, 5);
  const load = async l => (await import(`../src/i18n/diller/${l}.js`)).default; for (const l of ['tr', 'en', 'de', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const D = await load(l), p = D.play || D.oyun || D; for (const k of ['next', 'odd', 'missing', 'most', 'count', 'count2', 'value', 'shadow', 'half', 'mirror', 'turn', 'cubes', 'fold', 'seen', 'gone', 'grid', 'order', 'back', 'look']) assert.ok(p.iqAsk[k], `${l} ${k}`); assert.deepEqual(Object.keys(p.iqAreas).sort(), [...AREAS].sort()); assert.ok(p.iqRight.includes('{n}') && p.iqRight.includes('{m}') && p.iqBest.includes('{a}') && p.iqGrow.includes('{a}') && p.iqEven && p.iqTry && p.iqNote, l); }
});
