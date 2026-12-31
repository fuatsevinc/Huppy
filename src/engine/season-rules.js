// Mevsim Merdiveni'nin kuralları: dağıtma, izin verilen hamleler, geri alınabilir durum ve çözüm arama. Çizim yoktur.
// Kart kimliği: mevsim * 13 + sayı - 1. Mevsimler: 0 bahar, 1 yaz, 2 sonbahar, 3 kış. Yaz ve sonbahar sıcak, bahar ve kış serin karttır.
export const suit = c => c / 13 | 0, rank = c => c % 13 + 1, warm = c => suit(c) === 1 || suit(c) === 2;
// top: en büyük sayı. cols: sütun. mix: sıcak ile serin sırayla gelir. kings: boş sütuna yalnızca en büyük kart konur. deck: deste var mı.
export const SETS = {
  kolay: { top: 6, cols: 6, mix: false, kings: false, deck: false, rounds: 3, stars: [200, 540, 780] },
  klasik: { top: 10, cols: 6, mix: true, kings: false, deck: true, rounds: 2, stars: [250, 500, 950] },
  usta: { top: 13, cols: 7, mix: true, kings: true, deck: true, rounds: 1, stars: [150, 350, 600] },
};
export const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Durum: cols kart dizileri, down her sütunda kaç kartın kapalı olduğu, deck kapalı deste, open açık deste, home her mevsimde en son sayı.
export function dealt(L, seed) {
  const rnd = seeded(seed * 7919), all = []; for (let s = 0; s < 4; s++) for (let n = 0; n < L.top; n++) all.push(s * 13 + n); for (let i = all.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [all[i], all[j]] = [all[j], all[i]]; }
  const S = { cols: Array.from({ length: L.cols }, () => []), down: Array(L.cols).fill(0), deck: [], open: [], home: [0, 0, 0, 0] }; if (L.deck) { for (let i = 0; i < L.cols; i++) { S.cols[i] = all.splice(0, i + 1); S.down[i] = i; } S.deck = all; } else all.forEach((c, i) => S.cols[i % L.cols].push(c)); return S;
}
export const copy = S => ({ cols: S.cols.map(c => [...c]), down: [...S.down], deck: [...S.deck], open: [...S.open], home: [...S.home] });
export const next = (L, a, b) => rank(a) === rank(b) + 1 && (!L.mix || warm(a) !== warm(b));
// i'den sütunun sonuna kadar olan kartlar sıralıysa birlikte taşınır.
export const run = (L, S, c, i) => { const C = S.cols[c]; if (i < S.down[c] || i >= C.length) return false; for (let k = i; k + 1 < C.length; k++) if (!next(L, C[k], C[k + 1])) return false; return true; };
export const fits = (L, S, card, c) => { const C = S.cols[c]; return C.length ? S.down[c] < C.length && next(L, C.at(-1), card) : !L.kings || rank(card) === L.top; };
export const homes = (S, card) => S.home[suit(card)] === rank(card) - 1;
// Hamle: { from: sütun ya da 'open', i, to: sütun ya da 'home' }, ya da { draw: true }.
export function legal(L, S, m) {
  if (m.draw) return S.deck.length + S.open.length > 0; const C = m.from === 'open' ? S.open : S.cols[m.from]; if (!C?.length) return false; const i = m.from === 'open' ? C.length - 1 : m.i; if (m.from !== 'open' && !run(L, S, m.from, i)) return false;
  return m.to === 'home' ? i === C.length - 1 && homes(S, C[i]) : m.to !== m.from && fits(L, S, C[i], m.to);
}
// Hamleyi yapar; bir kart açıldıysa onu döndürür.
export function play(S, m) {
  if (m.draw) { if (S.deck.length) S.open.push(S.deck.pop()); else { S.deck = S.open.reverse(); S.open = []; } return null; }
  const got = m.from === 'open' ? [S.open.pop()] : S.cols[m.from].splice(m.i); if (m.to === 'home') S.home[suit(got[0])]++; else S.cols[m.to].push(...got);
  if (m.from !== 'open') { const C = S.cols[m.from]; if (C.length && S.down[m.from] === C.length) { S.down[m.from]--; return C.at(-1); } } return null;
}
export function moves(L, S) {
  const out = [], put = (from, i, card, last) => { if (last && homes(S, card)) out.push({ from, i, to: 'home' }); let empty = false; for (let c = 0; c < L.cols; c++) { if (c === from || !fits(L, S, card, c)) continue; if (!S.cols[c].length) { if (empty || from !== 'open' && i === 0) continue; empty = true; } out.push({ from, i, to: c }); } };
  if (S.open.length) put('open', S.open.length - 1, S.open.at(-1), true); for (let c = 0; c < L.cols; c++) for (let i = S.cols[c].length - 1; i >= S.down[c] && run(L, S, c, i); i--) put(c, i, S.cols[c][i], i === S.cols[c].length - 1); if (S.deck.length + S.open.length) out.push({ draw: true }); return out;
}
export const solved = (L, S) => S.home.every(n => n === L.top);
// Yalnızca yuvaya koyarak biter mi? Biterse o hamleler.
export function tidy(L, S0) { if (S0.deck.length || S0.open.length || S0.down.some(n => n)) return null; const S = copy(S0), out = []; for (;;) { const c = S.cols.findIndex(C => C.length && homes(S, C.at(-1))); if (c < 0) break; const m = { from: c, i: S.cols[c].length - 1, to: 'home' }; play(S, m); out.push(m); } return solved(L, S) ? out : null; }
const mark = S => S.cols.map((c, i) => S.down[i] + ':' + c.join()).sort().join('|') + '/' + S.open.length + '.' + S.deck.length;
// Rastgele ama akıllı denemelerle bir çözüm arar; bulamazsa null. Bulunamaması çözümün olmadığını kanıtlamaz.
export function solve(L, S0, rnd, tries = 60) {
  for (let go = 0; go < tries; go++) {
    const S = copy(S0), path = [], seen = new Set([mark(S)]); let idle = 0;
    while (path.length < 420) {
      if (solved(L, S)) return path; const all = moves(L, S), low = Math.min(...S.home); let best = null, top = -1e9;
      for (const m of all) {
        let v = rnd() * 14; if (m.draw) v += 4; else { const C = m.from === 'open' ? S.open : S.cols[m.from], card = C[m.from === 'open' ? C.length - 1 : m.i], flips = m.from !== 'open' && m.i > 0 && m.i === S.down[m.from], clears = m.from !== 'open' && m.i === 0; if (m.to === 'home') v += rank(card) <= low + 2 ? 60 : 24; else if (m.from === 'open') v += 16; else v += flips ? 30 + S.down[m.from] : clears ? 12 : -6; if (m.to !== 'home' && !S.cols[m.to].length) v -= 14; }
        if (v > top) { const T = copy(S); play(T, m); const k = mark(T); if (seen.has(k)) continue; top = v; best = { m, k }; }
      }
      if (!best) break; seen.add(best.k); play(S, best.m); path.push(best.m); idle = best.m.draw ? idle + 1 : 0; if (idle > S.deck.length + S.open.length + 2) break;
    }
  } return null;
}
// Çözümü olduğu bilinen yeni bir dağıtım.
export function deal(L, rnd) { for (let go = 0; ; go++) { const seed = 1 + (rnd() * 1e6 | 0), S = dealt(L, seed), path = solve(L, S, rnd, 40); if (path || go > 80) return { seed, S, path }; } }
