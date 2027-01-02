// Bölümlü yolculukların ortak haritası: on bölümlük sayfalar, kazanılan yıldızlar, kilitli bölümler. Dokunarak ya da parmağı üstünde bekleterek seçilir.
// M: { page, pick, hold }, open: açık bölüm sayısı, total: bütün bölümler, stars: bölüm başına yıldız (0-3), tones: sayfa renkleri, ask: başlık.
const TAU = Math.PI * 2; export const PAGE = 10;
export function mapSigns(g, M) {
  const { U, W, H } = g, tall = H > W, cols = 5, dx = U * (tall ? .186 : .215), dy = U * (tall ? .25 : .27), x0 = W / 2, y0 = H * (tall ? .40 : .46);
  return [...Array.from({ length: PAGE }, (_, i) => ({ i: M.page * PAGE + i, x: x0 + (i % cols - 2) * dx, y: y0 + (i / cols | 0) * dy, r: U * (tall ? .074 : .086) })), { i: -1, x: tall ? x0 : x0 - dx * 3.05, y: tall ? y0 + dy * 2.05 : y0 + dy / 2, r: U * .078 }];
}
// pts: {x, y, tap}. Seçilen bölümü döndürür, seçim yoksa null.
export function mapStep(g, M, dt, pts, open, total) {
  const on = pts.flatMap(p => mapSigns(g, M).filter(b => b.i < open && Math.hypot(b.x - p.x, b.y - p.y) < b.r * 1.15).map(b => ({ b, tap: p.tap })))[0]; if (!on) { M.pick = null; M.hold = 0; return null; }
  const { b, tap } = on, need = g.touch ? .45 : 1; if (M.pick !== b.i) { M.pick = b.i; M.hold = 0; } M.hold += dt; if (!(tap && M.hold < 90) && M.hold < need) return null;
  if (b.i < 0) { if (M.hold < 90) { M.hold = 99; M.page = (M.page + 1) % Math.ceil(total / PAGE); g.say('whoosh', .6); } return null; }
  g.burst(b.x, b.y, '#ffcb2e', 18); g.say('go'); return b.i;
}
export function star(x, X, Y, r, on = true, turn = 0) {
  x.save(); x.translate(X, Y); x.rotate(turn); x.beginPath(); for (let i = 0; i < 10; i++) { const a = -TAU / 4 + i * TAU / 10, q = i % 2 ? r * .46 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.lineJoin = 'round';
  const c = x.createLinearGradient(0, -r, 0, r); if (on) { c.addColorStop(0, '#fff3a8'); c.addColorStop(.5, '#ffcb2e'); c.addColorStop(1, '#f08a12'); } else { c.addColorStop(0, '#4a4f70'); c.addColorStop(1, '#2b2f4a'); } x.strokeStyle = on ? '#7a3c05' : '#15172b'; x.lineWidth = r * .22; x.stroke(); x.fillStyle = c; x.fill(); x.restore();
}
export function mapDraw(g, x, M, { open, stars = [], tones, ask }) {
  const { U, W, H, clock } = g, tall = H > W, y0 = H * (tall ? .40 : .46); x.save(); x.fillStyle = '#0b1026a8'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; let z = U * .06; const font = () => { x.font = `700 ${z}px Rubik,system-ui,sans-serif`; }; font(); const wide = x.measureText(ask).width, max = W * (tall ? .92 : .5); if (wide > max) { z *= max / wide; font(); }
  const ty = y0 - U * .165; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(ask, W / 2, ty); x.fillStyle = '#fff'; x.fillText(ask, W / 2, ty);
  for (const b of mapSigns(g, M)) {
    const turn = b.i < 0, ok = b.i < open, last = b.i === open - 1, r = b.r * (last ? 1 + .05 * Math.sin(clock * 5) : 1), tone = turn ? tones[(M.page + 1) % tones.length] : ok ? tones[M.page] : '#4b5270'; x.globalAlpha = ok ? 1 : .6;
    const path = k => { x.beginPath(); turn ? x.roundRect(b.x - r * k, b.y - r * k, r * 2 * k, r * 2 * k, r * .5) : x.arc(b.x, b.y, r * k, 0, TAU); }; x.save(); x.translate(0, r * .1); path(1.04); x.fillStyle = '#0006'; x.fill(); x.restore(); path(1); x.fillStyle = tone; x.fill(); const s = x.createLinearGradient(0, b.y - r, 0, b.y + r); s.addColorStop(0, '#ffffff80'); s.addColorStop(.45, '#ffffff00'); s.addColorStop(1, '#00000050'); x.fillStyle = s; x.fill(); x.strokeStyle = last ? '#ffcb2e' : '#fff'; x.lineWidth = r * .1; x.stroke(); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = 'round';
    if (turn) { x.lineWidth = r * .2; x.beginPath(); x.moveTo(b.x - r * .4, b.y); x.lineTo(b.x + r * .4, b.y); x.moveTo(b.x + r * .08, b.y - r * .34); x.lineTo(b.x + r * .42, b.y); x.lineTo(b.x + r * .08, b.y + r * .34); x.stroke(); }
    else { x.font = `800 ${r * .95}px Baloo, Poppins, system-ui, sans-serif`; x.fillText(b.i + 1, b.x, b.y + r * .02); if (!ok) { x.fillStyle = x.strokeStyle = '#ffcb2e'; x.beginPath(); x.roundRect(b.x + r * .35, b.y + r * .42, r * .5, r * .4, r * .08); x.fill(); x.beginPath(); x.arc(b.x + r * .6, b.y + r * .42, r * .16, Math.PI, 0); x.lineWidth = r * .08; x.stroke(); } else for (let n = 0; n < 3; n++) star(x, b.x + (n - 1) * r * .56, b.y + r * (n === 1 ? 1.16 : 1.04), r * .25, n < (stars[b.i] || 0)); }
    x.globalAlpha = 1; if (M.pick === b.i && M.hold && M.hold < 90) { x.beginPath(); x.arc(b.x, b.y, r * (turn ? 1.45 : 1.2), -TAU / 4, -TAU / 4 + Math.min(1, M.hold / (g.touch ? .45 : 1)) * TAU); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .16; x.stroke(); }
  }
  x.restore();
}
