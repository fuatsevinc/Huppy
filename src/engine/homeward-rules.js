// Robotlar Eve Dönüyor'un kuralları: robotlar hep dümdüz yürür, duvarda geri döner, boşlukta düşer. Yola konan parçalar yolu değiştirir.
// Harita: '#' toprak (kazılır), '=' taş, '~' su, '.' boş, 'S' kapı, 'H' ev. Üç kattan yüksekten şemsiyesiz düşen ve suya giren robot kapıya döner.
export const KINDS = ['tahta', 'yay', 'don', 'semsiye', 'kurek'], TEAM = 5, GAP = 2, SAFE = 2;
// Parçalar: [[tür, x, y], …]. Tahta boşluğu kapatır; öbürleri robotun yürüdüğü kareye konur.
export const grid = L => ({ w: L[0].length, h: L.length, at: (x, y) => x < 0 || y < 0 || x >= L[0].length || y >= L.length ? null : L[y][x], find: c => { const y = L.findIndex(r => r.includes(c)); return [L[y].indexOf(c), y]; } });
const firm = c => c === '#' || c === '=';
export function legal(L, kind, x, y, put = []) {
  const G = grid(L), c = G.at(x, y); if (c !== '.' || put.some(p => p[1] === x && p[2] === y)) return false; const wood = (a, b) => put.some(p => p[0] === 'tahta' && p[1] === a && p[2] === b), up = G.at(x, y - 1), low = G.at(x, y + 1);
  if (kind === 'tahta') return !firm(low) && up !== null && !firm(up) && !wood(x, y - 1) && !put.some(p => p[1] === x && p[2] === y - 1) && [-1, 1].some(d => firm(G.at(x + d, y)) || wood(x + d, y));
  return kind === 'kurek' ? low === '#' : firm(low) || wood(x, y + 1);
}
// Bütün yürüyüş baştan hesaplanır: her robot sırası gelince bir iş yapar. acts: [{ t, len, k, x, y, d, … }], len işin kaç adım sürdüğüdür, sonuç: kaç robot evde.
export function march(L, put = [], team = TEAM, most = 160) {
  const G = grid(L), [sx, sy] = G.find('S'), tool = new Map(put.map(p => [p[1] + ',' + p[2], p[0]])), dug = new Map(), solid = (x, y) => { const c = G.at(x, y); return x < 0 || x >= G.w || (c === '#' ? !dug.has(x + ',' + y) : c === '=') || tool.get(x + ',' + y) === 'tahta'; };
  const R = Array.from({ length: team }, () => ({ x: sx, y: sy, d: 1, umb: false, out: null, acts: [], seen: new Set(), busy: 0 })); let t = 0;
  for (; t < most && R.some(r => !r.out); t++) R.forEach((r, i) => {
    if (r.out || t < i * GAP || t < r.busy) return; const go = (k, o = {}) => { const a = { t, k, len: 1, x: r.x, y: r.y, d: r.d, umb: r.umb, ...o }; r.acts.push(a); r.busy = t + a.len; }, { x, y } = r, k = tool.get(x + ',' + y), key = [x, y, r.d, r.umb, dug.size].join(); if (r.seen.has(key)) { r.out = 'dongu'; return; } r.seen.add(key);
    if (k === 'semsiye') r.umb = true; if (k === 'don' && !r.turned) { r.d = -r.d; r.turned = true; go('don'); return; }
    // Düşüş: altı boşalınca ilk sert yere kadar
    const fall = (fx, fy, act, o) => { let e = fy; while (e < G.h && !solid(fx, e + 1) && G.at(fx, e) !== '~' && e + 1 < G.h) e++; const n = e - fy, wet = G.at(fx, e) === '~' || !solid(fx, e + 1), hard = !wet && n > SAFE && !r.umb, used = n > SAFE && r.umb; go(act, { ...o, len: 1 + (used ? n : n > 1 ? 1 : 0), tx: fx, ty: e, n, wet, hard, used }); r.x = fx; r.y = e; r.turned = false; if (used) r.umb = false; if (wet || hard) r.out = wet ? 'su' : 'dustu'; };
    if (k === 'kurek' && G.at(x, y + 1) === '#' && !dug.has(x + ',' + (y + 1))) { dug.set(x + ',' + (y + 1), t); fall(x, y, 'kaz'); return; }
    if (!solid(x, y + 1)) { fall(x, y, 'dus'); return; }
    if (k === 'yay' && !solid(x, y - 1)) for (const u of [1, 2]) { if (u === 2 && solid(x, y - 2)) break; if (y - u < 0) break; const a = x + r.d; if (a >= 0 && a < G.w && !solid(a, y - u) && solid(a, y - u + 1)) { go('zip', { tx: a, ty: y - u, n: 0 }); r.x = a; r.y = y - u; r.turned = false; if (G.at(a, y - u) === 'H') r.out = 'ev'; return; } }
    const a = x + r.d; if (solid(a, y)) { r.d = -r.d; go('carp'); return; } if (solid(a, y + 1)) { go('yuru', { tx: a, ty: y, n: 0 }); r.x = a; r.turned = false; } else fall(a, y, 'yuru'); if (!r.out && G.at(r.x, r.y) === 'H') r.out = 'ev';
  });
  for (const r of R) { r.out ||= 'dongu'; r.end = r.acts.length ? r.acts.at(-1).t + r.acts.at(-1).len : 0; } return { robots: R, home: R.filter(r => r.out === 'ev').length, dug, end: Math.max(...R.map(r => r.end)) };
}
// Çözüm arar: eldeki parçalar yalnızca yürünen yola konur. En çok n çözüm döner; need verilirse ondan kısa bir çözüm bulununca arama biter.
export function solve(L, tray, n = 99, need = 0) {
  const out = new Map(), been = new Set(); let stop = false; const key = p => p.map(q => q.join()).sort().join(';'); const go = (put, left) => {
    const k = key(put); if (stop || been.has(k) || out.size >= n) return; been.add(k); const r = march(L, put, 1).robots[0]; if (r.out === 'ev') { if (march(L, put).home === TEAM) { out.set(k, put); if (put.length < need) stop = true; } return; } const spots = new Map(); for (const a of r.acts) for (const [x, y] of [[a.x, a.y], [a.tx ?? a.x, a.ty ?? a.y]]) { spots.set(x + ',' + y, [x, y]); if (a.n) for (let u = 0; u <= a.n; u++) spots.set((a.tx) + ',' + (a.ty - u), [a.tx, a.ty - u]); if (a.n || a.wet) spots.set(a.tx + ',' + (a.y + 1), [a.tx, a.y + 1]); }
    for (const kind of KINDS) if (left[kind]) for (const [x, y] of spots.values()) if (legal(L, kind, x, y, put)) go([...put, [kind, x, y]], { ...left, [kind]: left[kind] - 1 });
  }; go([], tray); return [...out.values()].sort((a, b) => a.length - b.length);
}
