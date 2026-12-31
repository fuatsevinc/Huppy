// Huppio IQ Test'in soruları. Hepsi yazısızdır ve her oynayışta baştan kurulur; başka bir testten soru alınmadı.
// Soru: { kind, area, ask, stem, options, right }. stem hücre satırlarıdır, { k: 'ask' } cevabın yeridir. flash varsa önce o gösterilir, sonra kapanır.
// Şekiller düz nesnelerdir: çizimi iq-cizim.js yapar, tek doğru cevap olduğunu tests/iq.test.mjs soruyu baştan çözerek denetler.
export const AREAS = ['oruntu', 'mantik', 'sayi', 'uzay', 'hafiza'];
export const THINGS = {
  meyve: ['elma', 'portakal', 'limon', 'karpuz', 'üzüm'], hayvan: ['h-kedi', 'h-kopek', 'h-tavsan', 'h-inek', 'h-tilki', 'h-penguen'],
  tasit: ['araba', 'gemi', 'roket', 'tren'], calgi: ['davul', 'gitar', 'piyano', 'trompet'], giysi: ['c-bere', 'c-mont', 'c-tisort', 'c-eldiven'],
};
const ALL = Object.values(THINGS).flat(), CLEAR = ALL.filter(v => v !== 'portakal' && v !== 'karpuz');   // CLEAR: gölgesi başkasıyla karışmayanlar
// Dönünce başka görünen şekil yalnızca oktur; ötekiler kendi simetrisine göre sayılır.
const SAME = { daire: 1, kare: 90, ucgen: 120, yildiz: 72, besgen: 72, arti: 90, ok: 360 };
export const SHAPES = ['daire', 'kare', 'ucgen', 'yildiz', 'arti'];
export const sig = f => { const g = { ...f }; if (g.k === 'shape') { g.n ??= 1; g.f ??= 'dolu'; g.z ??= 1; g.r = ((g.r || 0) % SAME[g.s] + SAME[g.s]) % SAME[g.s]; } return JSON.stringify(Object.keys(g).sort().map(k => [k, g[k]])); };
const thing = v => ({ k: 'thing', v }), num = v => ({ k: 'num', v }), op = v => ({ k: 'op', v }), ASK = { k: 'ask' };

export const kit = rnd => {
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return { int, mix, pick: a => a[int(0, a.length - 1)], some: (a, n) => mix(a).slice(0, n) };
};

// ---- örüntü
function repeat(R, unit, shown, make) {   // unit: tekrar eden sıra, make(i): i'inci öğenin resmi
  const S = Array.from({ length: shown + 1 }, (_, i) => make(unit[i % unit.length])); return { kind: 'tekrar', ask: 'next', stem: [[...S.slice(0, shown), ASK]], right: S[shown] };
}
const pattern = (unit, shown) => R => { const t = R.some(ALL, 5), q = repeat(R, unit, shown, i => thing(t[i])); return { ...q, wrong: [...new Set(unit)].map(i => thing(t[i])).concat(thing(t[3]), thing(t[4])) }; };
const growing = R => { const s = R.pick(SHAPES), c = R.int(0, 3), a = R.int(1, 2), F = n => ({ k: 'shape', s, c, n }); return { kind: 'artan', ask: 'next', stem: [[...[0, 1, 2].map(i => F(a + i)), ASK]], right: F(a + 3), wrong: [a + 2, a + 4, a + 1].map(F) }; };
const sizes = R => { const s = R.pick(SHAPES), c = R.int(0, 3), F = z => ({ k: 'shape', s, c, z }), Z = R.pick([[.45, .72, 1], [1, .72, .45]]), q = repeat(R, [0, 1, 2], R.int(5, 6), i => F(Z[i])); return { ...q, wrong: [...Z.map(F), { ...F(1), c: (c + 1) % 4 }, { ...F(.45), c: (c + 1) % 4 }] }; };
const turning = steps => R => { const d = R.pick(steps), a = R.int(0, 7) * 45, c = R.int(0, 3), F = r => ({ k: 'shape', s: 'ok', c, r: (r % 360 + 360) % 360 }), end = a + d * 4; return { kind: 'donen', ask: 'next', stem: [[0, 1, 2, 3].map(i => F(a + d * i)).concat(ASK)], right: F(end), wrong: R.mix([45, -45, 180, 90, -90, 135]).map(e => F(end + e)) }; };
const twoCycles = R => { const s = R.some(SHAPES, 2), c = R.some([0, 1, 2, 3], 3), F = i => ({ k: 'shape', s: s[i % 2], c: c[i % 3] }), n = R.int(6, 7), g = F(n); return { kind: 'ikili', ask: 'next', stem: [[...Array.from({ length: n }, (_, i) => F(i)), ASK]], right: g, wrong: [{ ...g, s: s[(n + 1) % 2] }, { ...g, c: c[(n + 1) % 3] }, { ...g, s: s[(n + 1) % 2], c: c[(n + 2) % 3] }] }; };
const turnFill = R => { const d = R.pick([45, 90, -90, 135]), a = R.int(0, 7) * 45, c = R.int(0, 3), F = (i, e = 0, o = 0) => ({ k: 'shape', s: 'ok', c, r: ((a + d * i + e) % 360 + 360) % 360, f: (i + o) % 2 ? 'bos' : 'dolu' }); return { kind: 'donen', ask: 'next', stem: [[0, 1, 2, 3, 4].map(i => F(i)).concat(ASK)], right: F(5), wrong: R.mix([F(5, 0, 1), F(5, 180), F(5, 90, 1), F(5, d === 45 ? 90 : 45)]) }; };
const speeding = R => { const d = R.pick([45, -45]), a = R.int(0, 7) * 45, c = R.int(0, 3), F = r => ({ k: 'shape', s: 'ok', c, r: (r % 360 + 360) % 360 }), at = i => a + d * i * (i + 1) / 2; return { kind: 'hizlanan', ask: 'next', stem: [[0, 1, 2, 3].map(i => F(at(i))).concat(ASK)], right: F(at(4)), wrong: R.mix([45, -45, 90, 135, 180, -90]).map(e => F(at(4) + e)) }; };
const walkers = (A, B) => R => { const a = R.int(0, 7), da = R.pick(A), db = R.pick(B); let b = R.int(0, 7); const m = v => (v % 8 + 8) % 8, clear = b => [0, 1, 2, 3, 4].every(i => m(a + da * i) !== m(b + db * i)); for (let i = 0; i < 8 && !clear(b); i++) b = m(b + 1); if (!clear(b)) return walkers(A, B)(R); const F = (p, q) => ({ k: 'ring', a: m(p), b: m(q) }), x = a + da * 4, y = b + db * 4; return { kind: 'gezen', ask: 'next', stem: [[0, 1, 2, 3].map(i => F(a + da * i, b + db * i)).concat(ASK)], right: F(x, y), wrong: R.mix([[x + 1, y], [x, y + 1], [x, y - 1], [x - 1, y], [y, x]]).filter(([p, q]) => m(p) !== m(q)).map(p => F(...p)) }; };

// ---- mantık
const odd = pairs => R => { const [a, b] = R.mix(R.pick(pairs)), out = thing(R.pick(THINGS[b])); return n => ({ kind: 'uymayan', ask: 'odd', stem: null, right: out, wrong: R.some(THINGS[a], n - 1).map(thing) }); };
const FAR = [['meyve', 'tasit'], ['hayvan', 'tasit'], ['hayvan', 'meyve'], ['meyve', 'giysi']], NEAR = [['calgi', 'giysi'], ['tasit', 'calgi'], ['giysi', 'hayvan'], ['calgi', 'meyve'], ['tasit', 'giysi']];
// Tablo: her özellik (şekil, renk, sayı, dolgu) satıra, sütuna ya da çapraza göre değişir.
export const RULE = { row: (r, c) => r, col: (r, c) => c, cap: (r, c) => (r + c) % 3, ters: (r, c) => (r + 2 * c) % 3 };
const matrix = (n, rules) => R => {
  const V = { s: R.some(SHAPES, 3), c: R.some([0, 1, 2, 3], 3), n: R.pick([[1, 2, 3], [3, 2, 1]]), f: R.mix(['dolu', 'bos', 'cizgi']) }, base = { k: 'shape', s: V.s[0], c: V.c[0] }, F = (r, c) => { const o = { ...base }; for (const [k, rule] of Object.entries(rules)) o[k] = V[k][RULE[rule](r, c) % n]; return o; };
  const right = F(n - 1, n - 1), wrong = [], K = Object.keys(rules); for (const k of K) for (const v of V[k].slice(0, n)) if (v !== right[k]) wrong.push({ ...right, [k]: v });
  if (K.length > 1) wrong.push({ ...right, [K[0]]: V[K[0]].slice(0, n).find(v => v !== right[K[0]]), [K[1]]: V[K[1]].slice(0, n).find(v => v !== right[K[1]]) });
  return { kind: 'tablo', ask: 'missing', stem: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r === n - 1 && c === n - 1 ? ASK : F(r, c))), framed: true, right, wrong: R.mix(wrong) };
};
// Üst üste konan çizgiler: iki resimde de olan çizgi silinir. Satır ve sütun aynı kurala uyar.
const overlay = R => {
  const bits = v => Array.from({ length: 8 }, (_, i) => v >> i & 1).reduce((a, b) => a + b, 0); let a, b, c, d; do { [a, b, c, d] = [0, 0, 0, 0].map(() => R.int(1, 255)); } while (![a, b, c, d].every(v => bits(v) > 1 && bits(v) < 5) || !(a & b) || !(c & d) || ![a ^ b, c ^ d, a ^ c, b ^ d, a ^ b ^ c ^ d].every(v => bits(v) > 0 && bits(v) < 6) || ((a ^ b) | (c ^ d)) === (a ^ b ^ c ^ d) || new Set([a, b, c, d]).size < 4);
  const F = on => ({ k: 'lines', on }), x = a ^ b, y = c ^ d, right = x ^ y, more = 1 << R.int(0, 7); return { kind: 'silinen', ask: 'missing', stem: [[a, b, x].map(F), [c, d, y].map(F), [F(a ^ c), F(b ^ d), ASK]], framed: true, right: F(right), wrong: [x | y, right ^ more, (a ^ c) | (b ^ d), x & y, right ^ (more === 128 ? 1 : more * 2), x].filter(v => v).map(F) };
};

// ---- sayı
const most = R => n => { const v = R.pick(THINGS.meyve), top = R.int(5, 6), low = R.some([1, 2, 3], n - 1), F = m => ({ k: 'pile', v, n: m }); return { kind: 'encok', ask: 'most', stem: null, right: F(top), wrong: low.map(F) }; };
const howMany = (lo, hi, F) => R => { const n = R.int(lo, hi); return { kind: 'say', ask: 'count', stem: [[{ k: 'pile', v: R.pick(['elma', 'portakal', 'limon', 'h-kedi', 'araba']), n }]], right: F(n), wrong: R.mix([n - 1, n + 1]).concat(n + 2, n - 2).filter(v => v > 0).map(F) }; };
const together = R => { const a = R.int(2, 5), b = R.int(1, Math.min(4, 9 - a)), v = R.pick(['elma', 'portakal', 'limon']), n = a + b; return { kind: 'topla', ask: 'count2', stem: [[{ k: 'pile', v, n: a }, op('+'), { k: 'pile', v, n: b }]], right: num(n), wrong: [n - 1, n + 1, n + 2, a].map(num) }; };
const series = S => R => { const [L, W] = S(R); return { kind: 'dizi', ask: 'next', stem: [[...L.slice(0, -1).map(num), ASK]], right: num(L.at(-1)), wrong: R.mix([...new Set(W)].filter(v => v > 0 && v !== L.at(-1))).map(num) }; };
const line = (f, n) => Array.from({ length: n }, (_, i) => f(i));
const step = (steps, from, to) => series(R => { const d = R.pick(steps), a = d < 0 ? R.int(to - 4, to) - d * 4 : R.int(from, to), L = line(i => a + d * i, 5), e = L[4]; return [L, [e + 1, e - 1, e + d, e + 2, e - 2]]; });
const zigzag = series(R => { const p = R.int(4, 7), q = R.int(1, 3), a = R.int(2, 9), L = [a]; for (let i = 0; i < 6; i++) L.push(L.at(-1) + (i % 2 ? -q : p)); const e = L.at(-1), w = L.at(-2); return [L, [w + p, w - q, e + 1, e - 1, e + 2].filter(v => v !== e)]; });
const times = series(R => { const k = R.pick([2, 2, 3]), a = R.int(2, k > 2 ? 4 : 7), L = line(i => a * k ** i, 5), e = L[4]; return [L, [L[3] + L[2], e - L[2], e + a, e - k, L[3] * (k + 1)]]; });
const growingStep = series(R => { const a = R.int(1, 9), d = R.int(1, 3), k = R.int(1, 2), L = [a]; for (let i = 0; i < 5; i++) L.push(L.at(-1) + d + i * k); const e = L[5], l = L[4]; return [L, [l + l - L[3], e + k, e + 1, e - 2, e + 3]]; });
const twoBefore = series(R => { const L = [R.int(1, 4), R.int(3, 7)]; for (let i = 0; i < 4; i++) L.push(L.at(-1) + L.at(-2)); const e = L[5]; return [L, [L[4] * 2, L[4] + L[2], e + 1, e - 2, e + 3]]; });
const braided = series(R => { const a = R.int(2, 9), b = R.int(20, 40), p = R.int(2, 5), q = R.pick([3, 4, 5, 6]), L = line(i => i % 2 ? b - q * (i >> 1) : a + p * (i >> 1), 7 + R.int(0, 1)), e = L.at(-1), l = L.at(-2); return [L, [l + p, l - q, e + 1, e - 1, e + 2].filter(v => v !== e)]; });
const FRUITS = THINGS.meyve;
const puzzle2 = R => { const [A, B] = R.some(FRUITS, 2).map(thing), a = R.int(2, 9); let b; do b = R.int(1, 9); while (a === b); return { kind: 'denklem', ask: 'value', stem: [[A, op('+'), A, op('='), num(a * 2)], [A, op('+'), B, op('='), num(a + b)], [B, op('='), ASK]], right: num(b), wrong: [a, b + 1, b > 1 ? b - 1 : b + 3, b + 2].map(num) }; };
const puzzle3 = R => { const [A, B, C] = R.some(FRUITS, 3).map(thing), [a, b, c] = R.some([2, 3, 4, 5, 6, 7, 8, 9], 3), n = a + b + c, p = op('+'), e = op('='); return { kind: 'denklem', ask: 'value', stem: [[A, p, A, p, A, e, num(a * 3)], [A, p, B, p, B, e, num(a + 2 * b)], [B, p, C, p, C, e, num(b + 2 * c)], [A, p, B, p, C, e, ASK]], right: num(n), wrong: R.mix([n + 1, n - 1, n + 2, n - 2, n + 3]).map(num) }; };

// ---- uzay
const shadow = R => n => { const [v, ...o] = R.some(CLEAR, n); return { kind: 'golge', ask: 'shadow', stem: [[{ k: 'thing', v, dark: true }]], right: thing(v), wrong: o.map(thing) }; };
const halfOf = R => n => { const [v, ...o] = R.some(ALL, n); return { kind: 'yarim', ask: 'half', stem: [[{ k: 'thing', v, half: true }]], right: thing(v), wrong: o.map(thing) }; };
// Kareli parçalar: hiçbiri çevrilerek kendi aynasına dönmez.
export const PIECES = { L: [[0, 0], [0, 1], [0, 2], [1, 2]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], N: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]], Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]] };
const piece = (s, r, m, c) => ({ k: 'piece', s, r: r % 4, m: !!m, c });
const mirror = R => { const s = R.pick(['L', 'P', 'F']), r = R.int(0, 3), c = R.int(0, 3); return { kind: 'ayna', ask: 'mirror', stem: [[piece(s, r, false, c), { k: 'mirror' }, ASK]], right: { ...piece(s, r, false, c), flip: true }, wrong: [piece(s, r, false, c), piece(s, r + 2, false, c), { ...piece(s, r + 2, false, c), flip: true }] }; };
const turned = (names, easy) => R => { const s = R.pick(names), r = R.int(0, 3), c = R.int(0, 3), t = R.mix([0, 1, 2, 3]), other = R.pick(names.filter(k => k !== s)); return { kind: 'dondur', ask: 'turn', stem: [[piece(s, r, false, c)]], right: piece(s, r + R.int(1, 3), false, c), wrong: easy ? [piece(s, t[0], true, c), piece(other, t[1], false, c), piece(s, t[2], true, c)] : t.map(k => piece(s, k, true, c)) }; };
// Küpler arkaya doğru yükselir; her sütunun tepesi görünür, altta kalanlar akılla sayılır.
const cubes = (w, top, lo, hi) => R => { let h, n; do { h = []; for (let y = 0; y < w; y++) { h.push([]); for (let x = 0; x < w; x++) h[y].push(R.int(0, Math.min(top, y ? h[y - 1][x] : top, x ? h[y][x - 1] : top))); } n = h.flat().reduce((a, b) => a + b, 0); } while (n < lo || n > hi || h[0][0] < Math.min(2, top)); const seen = h.flat().filter(Boolean).length; return { kind: 'kup', ask: 'cubes', stem: [[{ k: 'cubes', h, c: R.int(0, 3) }]], right: num(n), wrong: [...new Set([seen, n - 1, n + 1, n + 2, n - 2])].filter(v => v > 0 && v !== n).map(num) }; };
// Kâğıt 4x4'lük yerlere bölünür; sol yarı sağın, sonra üst yarı altın üstüne katlanır.
const fold = (twice, punches) => R => {
  const spots = []; for (let y = twice ? 2 : 0; y < 4; y++) for (let x = 2; x < 4; x++) spots.push([x, y]); const at = R.some(spots, punches), key = L => [...new Set(L.map(([x, y]) => y * 4 + x))].sort((a, b) => a - b), F = L => ({ k: 'paper', holes: key(L) });
  const open = (L, fx, fy) => { let o = [...L]; if (fx) o = o.concat(o.map(([x, y]) => [fx(x), y])); if (fy) o = o.concat(o.map(([x, y]) => [x, fy(y)])); return o; }, m = v => 3 - v, slide = v => v - 2, right = open(at, m, twice && m);
  return { kind: 'katla', ask: 'fold', stem: [[{ k: 'fold', way: 'sol' }, ...(twice ? [{ k: 'fold', way: 'ust', half: true }] : []), { k: 'punch', twice, holes: key(at) }]], right: F(right), wrong: R.mix(twice ? [open(at, m), open(at, slide, slide), open(at, m, slide), open(at, slide, m)] : [at, open(at, slide), open(at, null, m), open(at.map(([x, y]) => [x, y]), v => 3 - v, null).map(([x, y], i) => i >= at.length ? [x, 3 - y] : [x, y])]).map(F) };
};

// ---- hafıza
const time = n => 2.2 + n * .8;
const seen = count => R => n => { const t = R.some(ALL, count + n - 1); return { kind: 'gordun', ask: 'seen', flash: [t.slice(0, count).map(thing)], time: time(count), stem: null, right: thing(t[R.int(0, count - 1)]), wrong: t.slice(count).map(thing) }; };
const gone = count => R => n => { const t = R.some(ALL, count + n - 1), i = R.int(0, count - 1), left = t.slice(0, count).filter((_, k) => k !== i); return { kind: 'eksilen', ask: 'gone', flash: [t.slice(0, count).map(thing)], time: time(count), stem: [R.mix(left).map(thing)], right: thing(t[i]), wrong: t.slice(count).map(thing) }; };
const grid = (n, count) => R => { const on = R.some(Array.from({ length: n * n }, (_, i) => i), count).sort((a, b) => a - b), F = on => ({ k: 'grid', n, on: [...on].sort((a, b) => a - b), c: 0 }), free = R.mix(Array.from({ length: n * n }, (_, i) => i).filter(i => !on.includes(i))), wrong = [0, 1, 2, 3].map(i => F(on.map((v, k) => k === i % count ? free[i] : v))); return { kind: 'desen', ask: 'grid', flash: [[F(on)]], time: time(count), stem: null, right: F(on), wrong }; };
const order = (count, back) => R => { const t = R.some(ALL, count), F = v => ({ k: 'sira', v }), good = back ? [...t].reverse() : t, swap = i => { const a = [...good]; [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a; }; return { kind: back ? 'tersten' : 'sirala', ask: back ? 'back' : 'order', flash: [t.map(thing)], time: time(count + 1), stem: null, wide: true, right: F(good), wrong: [...(back ? [F(t)] : []), ...R.mix(Array.from({ length: count - 1 }, (_, i) => i)).map(i => F(swap(i))), F([...good.slice(1), good[0]])] }; };

const dots = n => ({ k: 'dots', n }), rows = { s: 'row', c: 'col' };
// Yaş grupları. n: seçenek sayısı. Her alanda bir satır, satırdaki sıra turların zorluğudur.
export const AGES = {
  yas0: { n: 3, young: true, stars: [40, 70, 90], oruntu: [pattern([0, 1], 4), pattern([0, 0, 1], 6)], mantik: [odd(FAR), odd(FAR)], sayi: [most, howMany(2, 4, dots)], uzay: [shadow, halfOf], hafiza: [seen(1), seen(2)] },
  yas5: { n: 4, young: true, stars: [60, 110, 140], oruntu: [pattern([0, 1, 1], 6), pattern([0, 1, 2], 6), growing], mantik: [odd(NEAR), matrix(2, rows), matrix(2, { s: 'row', n: 'col' })], sayi: [howMany(4, 9, num), together, step([1, 2, -1], 1, 6)], uzay: [shadow, mirror, cubes(2, 2, 3, 6)], hafiza: [seen(3), gone(3), gone(4)] },
  yas7: { n: 4, stars: [60, 110, 140], oruntu: [turning([90, -90, 45]), twoCycles, turnFill], mantik: [matrix(3, rows), matrix(3, { s: 'cap', c: 'row' }), matrix(3, { s: 'cap', c: 'ters' })], sayi: [step([3, 4, 5, 10, -2, -3], 2, 12), puzzle2, zigzag], uzay: [cubes(3, 2, 6, 11), turned(['L', 'P', 'F'], true), fold(false, 1)], hafiza: [grid(3, 3), order(3), grid(4, 4)] },
  yas10: { n: 4, stars: [80, 140, 180], oruntu: [turnFill, walkers([1, -1], [2, -2]), speeding, walkers([3, -3], [-2, 2, 1, -1])], mantik: [matrix(3, { s: 'cap', c: 'ters' }), matrix(3, { s: 'cap', c: 'ters', n: 'col' }), overlay, matrix(3, { s: 'ters', c: 'cap', n: 'row', f: 'cap' })], sayi: [times, growingStep, puzzle3, braided], uzay: [turned(['F', 'N', 'Y', 'P']), cubes(3, 3, 11, 19), fold(true, 1), fold(true, 2)], hafiza: [grid(4, 5), order(4), grid(5, 6), order(4, true)] },
};
export const lengthOf = age => AGES[age].oruntu.length * AREAS.length;
// Bir soru: seçeneklerin hepsi birbirinden farklıdır, doğrusu rastgele yerdedir.
export function question(age, area, round, rnd = Math.random) {
  const A = AGES[age], R = kit(rnd); for (let i = 0; i < 60; i++) {
    let q = A[area][round](R); if (typeof q === 'function') q = q(A.n); const seen = new Set([sig(q.right)]), wrong = []; for (const w of q.wrong) { const s = sig(w); if (!seen.has(s) && wrong.length < A.n - 1) { seen.add(s); wrong.push(w); } } if (wrong.length < A.n - 1) continue;
    const options = R.mix([q.right, ...wrong]); return { ...q, area, round, options, right: options.indexOf(q.right), wrong: undefined };
  } throw new Error(`soru kurulamadı: ${age} ${area} ${round}`);
}
// Bütün test: alanlar sırayla gelir, her turda soru zorlaşır. Tekrarda aynı sorular gelmez.
export const test = (age, rnd) => AGES[age].oruntu.flatMap((_, r) => AREAS.map(a => question(age, a, r, rnd)));
