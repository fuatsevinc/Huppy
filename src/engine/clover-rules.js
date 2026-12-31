// Yonca Turu'nun kuralları: 32 taşlık yonca biçimli yol, dört yaprak, her yaprakta bir yuva. Robot turu bitirince kendi renkli yolundan eve girer.
// Yer: -1 yuvada, 0..31 yolda (0 kendi çıkış taşı), HOME evde. Zar fazla gelse de eve girilir, fazlası boşa gitmez.
export const TRACK = 32, QUARTER = 8, HOME = 32, TRIES = 3;
// seats: oynayan yapraklar, men: robot sayısı, out: yuvadan çıkaran zarlar, bite: yakalama var mı, wit: rakibin iyi hamleyi seçme payı.
export const RACES = {
  kolay: { seats: [0, 2], men: 2, out: [1, 2, 3, 4, 5, 6], bite: false, wit: 0 },
  orta: { seats: [0, 1, 2, 3], men: 2, out: [5, 6], bite: true, wit: .35 },
  zor: { seats: [0, 1, 2], men: 3, out: [5, 6], bite: true, wit: 1 },
  iki: { seats: [0, 2], men: 3, out: [5, 6], bite: true, wit: 1 },
};
export const start = L => ({ L, at: L.seats.map(() => Array.from({ length: L.men }, (_, i) => i ? -1 : 0)), turn: 0, tries: L.seats.map(() => 0), again: 0 });
export const stone = (L, who, p) => (L.seats[who] * QUARTER + 1 + p) % TRACK;
export const safe = i => i % QUARTER === 1;   // çıkış taşlarında kimse yakalanmaz
// Zarla oynayabilecek robotlar. Üst üste iki kez çıkamayan üçüncüde her zarla çıkar.
export function moves(S, die, who = S.turn) {
  const { L } = S, free = L.out.includes(die) || S.tries[who] >= TRIES - 1; return S.at[who].flatMap((p, i) => p === HOME || p < 0 && !free ? [] : [{ i, from: p, to: p < 0 ? 0 : Math.min(HOME, p + die) }]);
}
// Bir taşa basınca oradaki rakipler.
export function prey(S, who, to) { const { L } = S; if (!L.bite || to < 0 || to >= HOME) return []; const c = stone(L, who, to); return safe(c) ? [] : S.at.flatMap((A, w) => w === who ? [] : A.flatMap((p, i) => p >= 0 && p < HOME && stone(L, w, p) === c ? [{ who: w, i, from: p }] : [])); }
export function play(S, m) { const who = S.turn, hit = prey(S, who, m.to); S.at[who][m.i] = m.to; for (const h of hit) S.at[h.who][h.i] = -1; S.tries[who] = 0; return hit; }
export const done = (S, who) => S.at[who].every(p => p === HOME);
// Sıra kimde: 6 atan bir kez daha atar, en çok iki kez üst üste.
export function next(S, die, moved) { if (moved && die === 6 && S.again < 2 && !done(S, S.turn)) { S.again++; return true; } if (!moved && S.at[S.turn].every(p => p < 0 || p === HOME)) S.tries[S.turn]++; S.again = 0; S.turn = (S.turn + 1) % S.L.seats.length; return false; }
// Arkasındaki altı taşta rakip varsa o taş tehlikelidir.
export function risk(S, who, p) { const { L } = S; if (!L.bite || p < 0 || p >= HOME || safe(stone(L, who, p))) return 0; const c = stone(L, who, p); let n = 0; S.at.forEach((A, w) => { if (w !== who) for (const q of A) if (q >= 0 && q < HOME) { const d = (c - stone(L, w, q) + TRACK) % TRACK; if (d > 0 && d < 7 && q + d < HOME) n++; } }); return n; }
export const worth = (S, m, who = S.turn) => prey(S, who, m.to).reduce((a, h) => a + 30 + h.from, 0) + (m.to === HOME ? 34 : 0) + (m.from < 0 ? 26 : 0) + (risk(S, who, Math.max(0, m.from)) - risk(S, who, m.to)) * (6 + m.from * .5) + (m.to < HOME && safe(stone(S.L, who, m.to)) ? 4 : 0) + m.from * .12;
export const best = (S, M) => M.reduce((a, m) => !a || worth(S, m) > worth(S, a) ? m : a, null);
export const choose = (S, M, rnd) => M.length < 2 || rnd() >= S.L.wit ? M[rnd() * M.length | 0] : best(S, M);

// ---- biçim. Ortası (0,0), kenarı yaklaşık 1 olan alanda; y aşağı bakar, yol saat yönünde gider.
export const edge = a => .93 - .30 * Math.cos(4 * a);   // yapraklar çaprazda, girintiler eksende
export const STONES = (() => {
  const n = 2000, L = [0], pt = k => { const a = Math.PI / 2 + k / n * Math.PI / 2, r = edge(a); return [Math.cos(a) * r, Math.sin(a) * r]; }; for (let k = 1; k <= n; k++) { const [a, b] = pt(k - 1), [c, d] = pt(k); L.push(L[k - 1] + Math.hypot(c - a, d - b)); }
  const Q = Array.from({ length: QUARTER }, (_, i) => pt(L.findIndex(v => v >= L[n] * i / QUARTER))), out = []; for (let k = 0; k < 4; k++) for (const [x, y] of Q) out.push(k === 0 ? { x, y } : k === 1 ? { x: -y, y: x } : k === 2 ? { x: -x, y: -y } : { x: y, y: -x }); return out;
})();
export const GAP = Math.hypot(STONES[3].x - STONES[4].x, STONES[3].y - STONES[4].y);
const spin = (k, x, y) => [[x, y], [-y, x], [-x, -y], [y, -x]][k];
// Yuvadaki yerler yaprağın içinde, evdeki yerler girintiden ortaya inen renkli yoldadır.
export function nest(seat, i, men) { const c = .73, a = men === 1 ? 0 : i / men * Math.PI * 2 + Math.PI * .25, r = men > 2 ? .135 : .115, [x, y] = spin(seat, -c * Math.SQRT1_2 + Math.cos(a) * r, c * Math.SQRT1_2 + Math.sin(a) * r); return { x, y }; }
export const heart = seat => { const [x, y] = spin(seat, -.73 * Math.SQRT1_2, .73 * Math.SQRT1_2); return { x, y }; };
export function berth(seat, i, men) { const [x, y] = spin(seat, 0, .19 + (i + (men < 3 ? .35 : 0)) * .145); return { x, y }; }
export const spot = (L, who, i, p, rank = i) => p < 0 ? nest(L.seats[who], i, L.men) : p >= HOME ? berth(L.seats[who], rank, L.men) : STONES[stone(L, who, p)];
