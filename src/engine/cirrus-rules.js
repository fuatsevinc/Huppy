// Bulut Destesi'nin kuralları: aynı renk ya da aynı sayı oynanır, elini ilk bitiren kazanır.
// Kart numarası: kopya * 100 + renk * 20 + değer. Değer 1-9 sayı, 10 rüzgâr, 11 yağmur; 80 gökkuşağıdır.
export const WIND = 10, RAIN = 11, BOW = 80, MOST = 12;
export const DECKS = {
  kolay: { men: 2, hand: 4, foe: 5, top: 5, wild: 0, extra: 0, rounds: 3, pace: 1.1, wit: 0, stars: [6, 14, 30] },
  orta: { men: 3, hand: 5, foe: 5, top: 7, wild: 4, extra: 1, rounds: 3, pace: .95, wit: .5, stars: [6, 14, 30] },
  zor: { men: 4, hand: 6, foe: 6, top: 9, wild: 4, extra: 2, rounds: 3, pace: .8, wit: 1, stack: true, stars: [6, 14, 30] },
  takim: { men: 4, hand: 5, foe: 5, top: 7, wild: 4, extra: 1, rounds: 3, pace: .85, wit: .8, team: true, stars: [6, 14, 30] },
};
export const code = c => c % 100, wild = c => code(c) === BOW, hue = c => wild(c) ? -1 : code(c) / 20 | 0, value = c => wild(c) ? -1 : code(c) % 20;
export const ally = (L, a, b) => a === b || !!L.team && (a + b) % 2 === 0;
export function shuffle(A, rnd) { for (let i = A.length - 1; i > 0; i--) { const j = Math.min(i, rnd() * (i + 1) | 0); [A[i], A[j]] = [A[j], A[i]]; } return A; }
export function cards(L) { const A = []; for (let h = 0; h < 4; h++) { for (let v = 1; v <= L.top; v++) A.push(h * 20 + v, 100 + h * 20 + v); for (let k = 0; k < L.extra; k++) A.push(k * 100 + h * 20 + WIND, k * 100 + h * 20 + RAIN); } for (let k = 0; k < L.wild; k++) A.push(k * 100 + BOW); return A; }
export function deal(L, rnd, first = 0) {
  const deck = shuffle(cards(L), rnd), hands = Array.from({ length: L.men }, (_, w) => deck.splice(0, w ? L.foe : L.hand)), i = deck.findIndex(c => value(c) > 0 && value(c) < WIND), open = deck.splice(i, 1);
  return { L, rnd, deck, hands, pile: open, hue: hue(open[0]), turn: first, owed: 0, drew: null, won: -1 };
}
export const top = S => S.pile.at(-1);
// Yağmur borcu varken, izin varsa yalnızca yağmur oynanır.
export const fits = (S, c) => S.owed ? !!S.L.stack && value(c) === RAIN : wild(c) || hue(c) === S.hue || value(c) > 0 && value(c) === value(top(S));
export const legal = (S, w = S.turn) => S.hands[w].filter(c => fits(S, c));
export const after = (S, w, n = 1) => (w + n) % S.L.men;
// Kartı oynar; sırası geçenin numarasını (rüzgâr) ya da -1 döndürür.
export function play(S, c, h) {
  const w = S.turn, H = S.hands[w]; H.splice(H.indexOf(c), 1); S.pile.push(c); S.hue = wild(c) ? h : hue(c); S.drew = null; if (value(c) === RAIN) S.owed += 2; if (!H.length) { S.won = w; return -1; }
  const gone = value(c) === WIND ? after(S, w) : -1; S.turn = after(S, w, gone < 0 ? 1 : 2); return gone;
}
// Desteden bir kart; deste biterse açık yığının altı karılıp yeniden deste olur. Eli dolu olan çekmez.
export function draw(S, w = S.turn) {
  if (S.hands[w].length >= MOST) return null; if (!S.deck.length) { const t = S.pile.pop(); S.deck = shuffle(S.pile, S.rnd); S.pile = [t]; } const c = S.deck.pop(); if (c === undefined) return null; S.hands[w].push(c); return c;
}
export function pass(S) { S.drew = null; S.turn = after(S, S.turn); }
export function soak(S) { const got = []; for (let n = S.owed; n > 0; n--) { const c = draw(S); if (c !== null) got.push(c); } S.owed = 0; pass(S); return got; }
export const favour = (S, w) => { const n = [0, 0, 0, 0]; for (const c of S.hands[w]) if (!wild(c)) n[hue(c)]++; return n.indexOf(Math.max(...n)); };
// Robotun seçimi: akıllı robot çok olan rengini oynar, rakibi az kartlıysa yağmur ve rüzgâr yollar, gökkuşağını sona saklar.
export function choose(S, w = S.turn) {
  const A = legal(S, w); if (!A.length) return null; if (S.rnd() >= S.L.wit) return A[Math.min(A.length - 1, S.rnd() * A.length | 0)];
  const f = favour(S, w), near = S.hands[after(S, w)].length <= 2, note = c => (wild(c) ? near ? 1 : -4 : 0) + (hue(c) === f ? 2 : 0) + (value(c) >= WIND ? near ? 5 : .5 : 0) + value(c) * .01; return A.reduce((a, b) => note(b) > note(a) ? b : a);
}
