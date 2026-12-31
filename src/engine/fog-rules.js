// Sisteki Tekneler'in kuralları: n × n karelik koy, içinde birbirine değmeyen düz tekneler. Kare numarası satır * n + sütundur.
// Işık tutulan kare: 1 su, 2 tekne, 3 bulunan teknenin çevresi (orada tekne olamaz, sis kendiliğinden kalkar).
export const BAYS = {
  kolay: { n: 5, fleet: [3, 2, 2], echo: true, rounds: 2, pace: 1.5, wit: .15, stars: [10, 24, 44] },
  orta: { n: 6, fleet: [3, 3, 2, 2], rounds: 2, pace: 1.3, wit: .5, stars: [12, 30, 54] },
  zor: { n: 8, fleet: [4, 3, 3, 2, 2], rounds: 2, pace: 1.1, wit: .9, stars: [16, 36, 66] },
  tek: { n: 7, fleet: [4, 3, 2, 2], echo: true, solo: true, lamps: 14, rounds: 3, pace: 1, wit: 0, stars: [20, 50, 88] },
};
const near = (n, i) => { const r = i / n | 0, c = i % n, A = []; for (let a = Math.max(0, r - 1); a <= Math.min(n - 1, r + 1); a++) for (let b = Math.max(0, c - 1); b <= Math.min(n - 1, c + 1); b++) A.push(a * n + b); return A; };
// Bir teknenin sığabileceği bütün yerler.
const spans = (n, len) => { const A = []; for (let v = 0; v < 2; v++) for (let a = 0; a < n; a++) for (let b = 0; b + len <= n; b++) A.push({ v, cells: Array.from({ length: len }, (_, k) => v ? (b + k) * n + a : a * n + b + k) }); return A; };
export function bay(L, rnd = Math.random) {
  const { n, fleet } = L; for (;;) {
    const at = new Int8Array(n * n).fill(-1), shut = new Uint8Array(n * n), boats = []; for (const len of fleet) { const A = spans(n, len).filter(s => s.cells.every(i => !shut[i])); if (!A.length) break; const s = A[Math.min(A.length - 1, rnd() * A.length | 0)]; s.cells.forEach(i => { at[i] = boats.length; for (const j of near(n, i)) shut[j] = 1; }); boats.push({ len, v: s.v, cells: s.cells, hit: 0, done: false, flip: rnd() < .5 }); }
    if (boats.length === fleet.length) return { n, at, boats, shot: new Uint8Array(n * n) };
  }
}
export const steps = (B, i) => { let d = 99; for (let j = 0; j < B.at.length; j++) if (B.at[j] >= 0) d = Math.min(d, Math.abs((j / B.n | 0) - (i / B.n | 0)) + Math.abs(j % B.n - i % B.n)); return d; };
export const clear = B => B.boats.every(b => b.done);
// Fener tut. Bakılmış karede null, yoksa { hit, boat, done }.
export function shine(B, i) {
  if (B.shot[i]) return null; const k = B.at[i]; B.shot[i] = k < 0 ? 1 : 2; if (k < 0) return { hit: false, boat: null, done: false }; const b = B.boats[k]; b.hit++; b.done = b.hit === b.len;
  if (b.done) for (const c of b.cells) for (const j of near(B.n, c)) if (!B.shot[j]) B.shot[j] = 3; return { hit: true, boat: b, done: b.done };
}
// Nerede tekne olabilir? Yalnızca görünenlere bakar. echo: sudaki sayılardan daha yakında tekne yoktur.
export function chance(B, echo = false) {
  const { n, shot } = B, W = new Float32Array(n * n), open = [], shut = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) { if (shot[i] === 1 || shot[i] === 3) shut[i] = 1; if (shot[i] === 2) { if (B.boats[B.at[i]].done) shut[i] = 1; else open.push(i); } if (echo && shot[i] === 1) { const d = steps(B, i); for (let j = 0; j < n * n; j++) if (Math.abs((j / n | 0) - (i / n | 0)) + Math.abs(j % n - i % n) < d) shut[j] = 1; } }
  for (const b of B.boats) if (!b.done) for (const s of spans(n, b.len)) if (s.cells.every(i => !shut[i])) { const k = s.cells.filter(i => open.includes(i)).length; if (open.length && !k) continue; for (const i of s.cells) if (!shot[i]) W[i] += 1 + k * k * 40; } return W;
}
export function seek(B, rnd = Math.random, wit = 1, echo = false) { const free = [...B.shot.keys()].filter(i => !B.shot[i]); if (rnd() < wit) { const W = chance(B, echo), m = Math.max(...W), A = free.filter(i => W[i] === m && m > 0); if (A.length) return A[Math.min(A.length - 1, rnd() * A.length | 0)]; } return free[Math.min(free.length - 1, rnd() * free.length | 0)]; }
