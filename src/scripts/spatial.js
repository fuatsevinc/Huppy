// Yön tuşlarıyla gezinme: televizyon kumandaları tarayıcıya ok tuşu ve Enter gönderir.
const DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

export function moveFocus(key, root = document) {
  const d = DIR[key]; if (!d) return false;
  const all = [...root.querySelectorAll('a[href],button:not(:disabled),summary')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  const cur = all.includes(document.activeElement) ? document.activeElement : null;
  if (!cur) { (all.find(e => e.matches('[data-ilk]')) || all[0])?.focus(); return true; }
  const c = r => [(r.left + r.right) / 2, (r.top + r.bottom) / 2], [x, y] = c(cur.getBoundingClientRect());
  let best = null, score = Infinity;
  for (const e of all) {
    if (e === cur) continue;
    const [a, b] = c(e.getBoundingClientRect()), along = (a - x) * d[0] + (b - y) * d[1], off = Math.abs((a - x) * d[1]) + Math.abs((b - y) * d[0]);
    if (along > 4 && off < along * 3 && along + off * 2.5 < score) { score = along + off * 2.5; best = e; }
  }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  return true;
}
