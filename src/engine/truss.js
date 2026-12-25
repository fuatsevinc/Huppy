// Köprünün hesabı: uçları mafsallı çubuklar. Her çubuğun çekme ya da basma kuvveti, rijitlik matrisi çözülerek bulunur.
// Birim: yolun bir parçası 1, arabanın ağırlığı 1. Yol y = 0'dadır, y aşağı artar.
export const STIFF = 60, WOBBLE = .3;   // WOBBLE: bundan çok kayan düğüm, köprünün ayakta duramadığını gösterir
// def: { n yol parçası, top üst düğümlerin x'leri, low yarın duvarındaki dayanaklar ('l', 'r'), pier nehirdeki ayakların x'leri }
export function plan({ n, top = [], low = '', pier = [] }) {
  const nodes = []; for (let i = 0; i <= n; i++) nodes.push({ x: i, y: 0, fix: i === 0 || i === n, road: true });
  for (const x of top) nodes.push({ x, y: -1 }); if (low.includes('l')) nodes.push({ x: 0, y: 1, fix: true }); if (low.includes('r')) nodes.push({ x: n, y: 1, fix: true }); for (const x of pier) nodes.push({ x, y: 1.2, fix: true, pier: true });
  const road = Array.from({ length: n }, (_, i) => [i, i + 1]), slots = [];
  nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j <= i || a.road && b.road || a.fix && b.fix && !(a.y < 0 || b.y < 0)) return; const l = Math.hypot(a.x - b.x, a.y - b.y), most = a.y > 0 || b.y > 0 ? (a.pier || b.pier ? 1.6 : 2.3) : 1.5; if (l <= most && !(a.y * b.y < 0)) slots.push([i, j]); }));
  return { n, nodes, road, slots };
}
// Gauss yok etmesi; küçük matrisler için yeter.
function solve(A, b) { const n = b.length; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } } for (let r = n - 1; r >= 0; r--) { for (let k = r + 1; k < n; k++) b[r] -= A[r][k] * b[k]; b[r] /= A[r][r]; } return b; }
// at: arabanın yoldaki yeri. force: çubuk başına kuvvet, artı çekme, eksi basma. move: düğümlerin kayması. ok: köprü ayakta mı?
export function loads({ nodes, n }, bars, at) {
  const id = nodes.map(() => -1); let m = 0; bars.forEach(([i, j]) => { for (const k of [i, j]) if (!nodes[k].fix && id[k] < 0) { id[k] = m; m += 2; } });
  const K = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => i === j ? 1e-4 : 0)), F = Array(m).fill(0), dir = bars.map(([i, j]) => { const a = nodes[i], b = nodes[j], l = Math.hypot(b.x - a.x, b.y - a.y); return { c: (b.x - a.x) / l, s: (b.y - a.y) / l, l }; });
  bars.forEach(([i, j], q) => { const { c, s, l } = dir[q], k = STIFF / l, t = [[id[i], -c], [id[i] + 1, -s], [id[j], c], [id[j] + 1, s]], has = [id[i] >= 0, id[i] >= 0, id[j] >= 0, id[j] >= 0]; t.forEach(([r, u], a) => { if (has[a]) t.forEach(([o, v], b) => { if (has[b]) K[r][o] += k * u * v; }); }); });
  if (at > 0 && at < n) { const i = Math.min(n - 1, Math.floor(at)), f = at - i; for (const [k, w] of [[i, 1 - f], [i + 1, f]]) if (id[k] >= 0) F[id[k] + 1] += w; }
  const u = m ? solve(K, F) : [], move = nodes.map((_, k) => id[k] < 0 ? { x: 0, y: 0 } : { x: u[id[k]], y: u[id[k] + 1] });
  return { move, ok: move.every(v => Math.hypot(v.x, v.y) < WOBBLE), force: bars.map(([i, j], q) => { const { c, s, l } = dir[q]; return STIFF / l * ((move[j].x - move[i].x) * c + (move[j].y - move[i].y) * s); }) };
}
// Araba baştan sona geçince köprü dayanır mı? limit: çubuğun taşıyacağı en büyük kuvvet.
export function holds(p, bars, limit) { for (let i = 1; i < p.n * 4; i++) { const r = loads(p, bars, i / 4); if (!r.ok || r.force.some(f => Math.abs(f) > limit)) return false; } return true; }
