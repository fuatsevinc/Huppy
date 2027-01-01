// Benekli Kanatlar'nun kuralları: taşın ucundaki böceğin beneği zincirin ucundakiyle aynıysa yanına konur, elini ilk bitiren kazanır.
// Taş numarası: a * 10 + b, a <= b. Zincir soldan sağa durur; her taşta l sol, r sağ böceğin beneğidir.
export const DECKS = {
  kolay: { men: 2, top: 4, hand: 5, rounds: 3, pace: 1.2, wit: 0, stars: [8, 20, 36] },
  orta: { men: 3, top: 6, hand: 6, rounds: 3, pace: 1, wit: .6, stars: [8, 20, 34] },
  besler: { men: 2, top: 6, hand: 7, rounds: 3, pace: 1, wit: .7, fives: true, stars: [15, 40, 65] },
};
export const ends = t => [t / 10 | 0, t % 10], dots = t => (t / 10 | 0) + t % 10, twin = t => (t / 10 | 0) === t % 10;
export function shuffle(A, rnd) { for (let i = A.length - 1; i > 0; i--) { const j = Math.min(i, rnd() * (i + 1) | 0); [A[i], A[j]] = [A[j], A[i]]; } return A; }
export function tiles(top) { const A = []; for (let a = 0; a <= top; a++) for (let b = a; b <= top; b++) A.push(a * 10 + b); return A; }
export function deal(L, rnd, first = 0) { const stock = shuffle(tiles(L.top), rnd); return { L, rnd, hands: Array.from({ length: L.men }, () => stock.splice(0, L.hand)), stock, chain: [], turn: first, drew: false, quiet: 0, won: -1, stuck: false }; }
// Taşın konabileceği uçlar: 0 sol, 1 sağ. Zincir boşsa her taş olur.
export function sides(S, t) { if (!S.chain.length) return [1]; const [a, b] = ends(t), l = S.chain[0].l, r = S.chain.at(-1).r; return [...a === l || b === l ? [0] : [], ...a === r || b === r ? [1] : []]; }
export const legal = (S, w = S.turn) => S.hands[w].filter(t => sides(S, t).length);
export const joined = (S, t, side) => { const [a, b] = ends(t); if (!S.chain.length) return { t, l: a, r: b }; return side ? a === S.chain.at(-1).r ? { t, l: a, r: b } : { t, l: b, r: a } : b === S.chain[0].l ? { t, l: a, r: b } : { t, l: b, r: a }; };
// Uçlardaki beneklerin toplamı; yan duran çift taş iki böceğiyle sayılır.
export function total(C) { if (!C.length) return 0; const a = C[0], b = C.at(-1); return C.length < 2 ? a.l + a.r : (twin(a.t) ? 2 : 1) * a.l + (twin(b.t) ? 2 : 1) * b.r; }
export const fives = C => { const n = total(C); return n && n % 5 === 0 ? n / 5 : 0; };
const turn = S => { S.turn = (S.turn + 1) % S.L.men; S.drew = false; };
// Taşı koyar, beşler sürümünde alınan beşliği döndürür.
export function play(S, t, side) {
  const H = S.hands[S.turn], m = joined(S, t, side); H.splice(H.indexOf(t), 1); if (side) S.chain.push(m); else S.chain.unshift(m); S.quiet = 0; if (!H.length) S.won = S.turn; else turn(S); return S.L.fives ? fives(S.chain) : 0;
}
export function draw(S) { S.drew = true; const t = S.stock.pop(); if (t === undefined) return null; S.hands[S.turn].push(t); return t; }
// Kimse koyamıyorsa oyun tıkanır: elinde en az benek kalan kazanır, eşitlikte oyuncu.
export function pass(S) { S.quiet++; turn(S); if (S.quiet < S.L.men || S.stock.length) return; const n = S.hands.map(H => H.reduce((a, t) => a + dots(t), 0)); S.stuck = true; S.won = n.indexOf(Math.min(...n)); }
// Robotun seçimi: beşlik almaya, sonra ağır ve çift taşlardan kurtulmaya bakar; elindeki böceklerle sürdürebileceği ucu yeğler.
export function choose(S) {
  const A = legal(S).flatMap(t => sides(S, t).map(side => ({ t, side }))); if (!A.length) return null; if (S.rnd() >= S.L.wit) return A[Math.min(A.length - 1, S.rnd() * A.length | 0)];
  const note = ({ t, side }) => { const m = joined(S, t, side), C = side ? [...S.chain, m] : [m, ...S.chain], open = side ? m.r : m.l; return (S.L.fives ? fives(C) * 12 : 0) + dots(t) * .8 + (twin(t) ? 3 : 0) + S.hands[S.turn].filter(q => q !== t && ends(q).includes(open)).length * 1.5; }; return A.reduce((a, b) => note(b) > note(a) ? b : a);
}

// ---- yerleşim. Birim bir böceğin kenarıdır: taş 2 x 1, çift taş yan durur. İlk taş ortadadır; sağ kol kenara gelince aşağı, sol kol yukarı döner.
// Her taş: { x, y, a }, a taşın sol böceğinden sağ böceğine giden yönün açısıdır.
export function lay(C, first, wide) {
  const out = Array(C.length), half = wide / 2, c = C[first]; if (!c) return out; const mid = twin(c.t); out[first] = { x: 0, y: 0, a: mid ? Math.PI / 2 : 0 };
  for (const s of [1, -1]) {
    // x kolun ucu, d yürüdüğü yön, tall ucundaki taşın yarı boyu
    let x = s * (mid ? .5 : 1), y = 0, d = s, tall = mid ? 1 : .5; for (let i = first + s; i >= 0 && i < C.length; i += s) {
      const two = twin(C[i].t), len = two ? 1 : 2; if (d * x + len <= half) { out[i] = { x: x + d * len / 2, y, a: two ? Math.PI / 2 : d * s > 0 ? 0 : Math.PI }; x += d * len; tall = two ? 1 : .5; continue; }
      // Köşe: taş ucun altına dik konur, sonra kol ters yöne yürür.
      const X = x - d * .5; y += s * tall; out[i] = { x: X, y: y + s, a: Math.PI / 2 }; y += s * 1.5; d = -d; x = X + d * .5; tall = .5;
    }
  }
  return out;
}
