// Pınardan Bahçeye'nin kuralları: taşların üstünde açık su yolları vardır, su pınardan başlayıp birbirine bakan uçlardan dallanarak akar.
// Kareler satır * n + sütun ile numaralanır. Yönler: 0 yukarı, 1 sağ, 2 aşağı, 3 sol. Ekrana bağlı değildir.
export const ENDS = { I: [0, 2], L: [0, 1], T: [0, 1, 2], E: [0], S: [0] };   // E: çiçek havuzu, S: pınar; ikisi de dönmez
export const ends = t => t ? ENDS[t.k].map(e => (e + t.rot) % 4) : [];
export const turns = t => !!t && t.k !== 'E' && t.k !== 'S';
export const next = (n, i, d) => { const r = (i / n | 0) + [-1, 0, 1, 0][d], c = i % n + [0, 1, 0, -1][d]; return r < 0 || c < 0 || r >= n || c >= n ? -1 : r * n + c; };
// Saat yönünde kaç çeyrek tur sonra istenen duruşa gelir.
export const need = (t, rot) => { if (!turns(t)) return 0; const d = (rot - t.rot + 4) % 4; return t.k === 'I' ? d % 2 : d; };
// Uçlardan taşın türünü ve dönüşünü bulur.
export function shape(open) { const o = [...open].sort((a, b) => a - b), k = o.length === 1 ? 'E' : o.length === 3 ? 'T' : (o[1] - o[0]) === 2 ? 'I' : 'L'; for (let rot = 0; rot < 4; rot++) if (ENDS[k].every(e => o.includes((e + rot) % 4))) return { k, rot }; }

// Su nereye varır: wet[kare] = { from: geldiği kare, e: suyun girdiği uç, d: uzaklık }; leaks: suyun boşa aktığı açık uçlar.
export function flow(n, tiles) {
  const root = tiles.findIndex(t => t?.k === 'S'), wet = new Map([[root, { from: -1, e: -1, d: 0 }]]), leaks = [], line = [root];
  for (const i of line) for (const e of ends(tiles[i])) { if (wet.get(i).e === e) continue; const j = next(n, i, e), back = e + 2 & 3; if (j < 0 || !ends(tiles[j]).includes(back)) { leaks.push({ i, e }); continue; } if (!wet.has(j)) { wet.set(j, { from: i, e: back, d: wet.get(i).d + 1 }); line.push(j); } }
  return { root, wet, leaks };
}

// Bahçe: bütün kareleri gezen rastgele bir ağaçtan k çiçeğe giden yollar seçilir; böylece çözüm kesin vardır. far: en yakın çiçeğin uzaklığı, size: su yolunun en az ve en çok karesi, fill: boş kareye konan şaşırtıcı taş payı.
export function garden({ n, k, far, size, fill = 0 }, rnd = Math.random) {
  for (;;) {
    const root = rnd() < .5 ? rnd() * n | 0 : (rnd() * n | 0) * n, from = new Array(n * n).fill(-2), kids = Array.from({ length: n * n }, () => 0), stack = [root]; from[root] = -1;
    while (stack.length) { const i = stack.at(-1), can = i === root && kids[i] || kids[i] > 1 ? [] : [0, 1, 2, 3].map(d => next(n, i, d)).filter(j => j >= 0 && from[j] === -2); if (!can.length) { stack.pop(); continue; } const j = can[rnd() * can.length | 0]; from[j] = i; kids[i]++; stack.push(j); if (rnd() < .4) stack.splice(0, stack.length, ...stack.sort(() => rnd() - .5)); }
    const deep = i => { let d = 0; while (from[i] >= 0) { i = from[i]; d++; } return d; }, leaf = from.map((f, i) => i).filter(i => from[i] >= 0 && !kids[i] && deep(i) >= far); if (leaf.length < k) continue;
    const goals = []; while (goals.length < k) goals.push(...leaf.splice(rnd() * leaf.length | 0, 1)); const used = new Set([root]); for (let g of goals) while (g >= 0) { used.add(g); g = from[g]; } if (used.size < size[0] || used.size > size[1]) continue;
    const open = Array.from({ length: n * n }, () => []); for (const i of used) if (from[i] >= 0) { const e = [0, 1, 2, 3].find(d => next(n, from[i], d) === i); open[from[i]].push(e); open[i].push(e + 2 & 3); }
    const sol = open.map(o => o.length ? shape(o) : null); sol[root].k = 'S'; const tiles = sol.map(t => { if (!t) return rnd() < fill ? { k: rnd() < .35 ? 'I' : 'L', rot: rnd() * 4 | 0 } : null; const q = { ...t }; if (turns(q) && rnd() < .85) q.rot = (t.rot + 1 + (t.k === 'I' ? 0 : rnd() * 3 | 0)) % 4; return q; });
    const par = tiles.reduce((a, t, i) => a + (sol[i] ? need(t, sol[i].rot) : 0), 0), F = flow(n, tiles); if (par < n || goals.some(g => F.wet.has(g))) continue; return { n, root, goals, sol, tiles, par };
  }
}
// İpucu: pınardan başlayarak çözümdeki yerinde durmayan ilk taş.
export function clue({ n, sol, tiles, root }) { const S = flow(n, sol); for (const i of S.wet.keys()) if (i !== root && need(tiles[i], sol[i].rot)) return i; return -1; }
