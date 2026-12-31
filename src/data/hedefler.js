// Bölümlü oyunlar: puanı açık uçlu olan oyunların klasik sürümünde on bölüm vardır. Her bölüm bir puan hedefidir, tek turda birden çok bölüm geçilebilir.
// Yeni bölümlü oyun eklemek için kimliğini listeye yaz. Turu ya da puanı sınırlı oyun eklenmez: son bölümlere ulaşılamaz.
export const MODE = 'klasik', COUNT = 10;
export const STAGED = ['pop', 'catch', 'slice', 'mole', 'ball', 'pong', 'kick', 'keeper', 'dodge', 'runner', 'copter', 'isles', 'hedge', 'strider', 'hopper', 'helix', 'climber', 'swing', 'jetpack', 'leap', 'hoops', 'tower', 'cargo', 'snake', 'cubes', 'harvest', 'meteor'];
export const staged = (id, mode) => mode === MODE && STAGED.includes(id);
// Sürümü olmayan oyunların yıldız eşikleri; games.js içindeki STARS ile aynıdır, tests/oyuncu.test.mjs karşılaştırır.
export const STARS = { simon: [3, 10, 21], rps: [1, 3, 6] };
// Yıldız eşiklerinden on hedef: 2., 5. ve 8. bölüm bir, iki ve üç yıldıza denk gelir, son ikisi onları aşar.
export function targets([a, b, c]) {
  const raw = [a / 2, a, a + (b - a) / 3, a + (b - a) * 2 / 3, b, b + (c - b) / 3, b + (c - b) * 2 / 3, c, c * 1.15, c * 1.3], out = [];
  for (const v of raw) out.push(Math.max(Math.ceil(v), (out.at(-1) || 0) + 1)); return out;
}
