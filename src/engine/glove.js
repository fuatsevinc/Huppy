// Oyuncunun eli koyu, yarı saydam bir eldiven gibi görünür: ince beyaz kenar, parmak araları belli, bileğe doğru silinir; bilekte ışıklı yuvarlak bir simge durur.
// Kayıtta glove: true olan oyunda player.js kameradaki gerçek eli öne alır ve üstüne bunu çizer. Fareyle oynarken de aynı el gösterilebilir (handAt noktalarıyla).
const FINGERS = [[1, 2, 3, 4], [17, 18, 19, 20], [13, 14, 15, 16], [9, 10, 11, 12], [5, 6, 7, 8]], PALM = [0, 1, 2, 5, 9, 13, 17], WIDE = [.25, .19, .21, .225, .225], TAU = Math.PI * 2;
let pad = null, ink = null;
// hands: [{ l: 21 nokta, hs: bilekten orta parmak köküne uzaklık }]. glow: simgenin halkası ne kadar dolu (0-1), tone: halkanın rengi.
export function drawGlove(x, hands, W, H, { glow = 1, tone = '#3df5c0', clock = 0 } = {}) {
  if (!hands.length) return; pad ||= document.createElement('canvas'); ink ||= document.createElement('canvas'); for (const c of [pad, ink]) if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const z = pad.getContext('2d'), k = ink.getContext('2d');
  for (const { l, hs } of hands) {
    const xs = l.map(p => p.x), ys = l.map(p => p.y), m = hs * .45, X = Math.max(0, Math.min(...xs) - m | 0), Y = Math.max(0, Math.min(...ys) - m | 0), w = Math.min(W, Math.max(...xs) + m) - X | 0, h = Math.min(H, Math.max(...ys) + m) - Y | 0; if (!(w > 1 && h > 1)) continue;
    const e = Math.max(2, hs * .034), dark = '#201d33a8'; z.save(); z.beginPath(); z.rect(X, Y, w, h); z.clip(); z.clearRect(X, Y, w, h); z.lineCap = z.lineJoin = 'round';
    const line = f => { z.beginPath(); f.forEach((i, j) => z[j ? 'lineTo' : 'moveTo'](l[i].x, l[i].y)); };
    // Saydam dolgu üst üste binince koyulaşmasın: her parça önce yerini siler, sonra tek seferde boyar.
    const solid = (shape, lw, white) => { if (white) { z.fillStyle = z.strokeStyle = '#f2f4ff'; shape(lw + e * 2); } z.globalCompositeOperation = 'destination-out'; z.fillStyle = z.strokeStyle = '#000'; shape(lw); z.globalCompositeOperation = 'source-over'; };
    solid(t => { line(PALM); z.closePath(); z.lineWidth = t; z.fill(); z.stroke(); }, hs * .22, true); FINGERS.forEach((f, i) => solid(t => { line(f); z.lineWidth = t; z.stroke(); }, hs * WIDE[i], true)); solid(t => { line(PALM); z.closePath(); z.lineWidth = t; z.fill(); z.stroke(); }, hs * .2, false); FINGERS.forEach((f, i) => solid(t => { line([f[0], f[1]]); z.lineWidth = t; z.stroke(); }, hs * WIDE[i], false));
    // Bilekte kenar çizgisi silinir.
    const a = l[0], c = l[9]; z.globalCompositeOperation = 'destination-out'; const g = z.createRadialGradient(a.x, a.y, hs * .1, a.x, a.y, hs * .42); g.addColorStop(0, '#000'); g.addColorStop(.6, '#000a'); g.addColorStop(1, '#0000'); z.fillStyle = g; z.fillRect(X, Y, w, h);
    z.restore();
    // Koyu dolgu çizgilerin altına girer, bileğe doğru açılır. Parçalar ayrı tuvalde birleşir ki üst üste geldikleri yer koyulaşmasın.
    k.save(); k.beginPath(); k.rect(X, Y, w, h); k.clip(); k.clearRect(X, Y, w, h); k.lineCap = k.lineJoin = 'round'; k.strokeStyle = k.fillStyle = '#000'; FINGERS.forEach((f, i) => { k.beginPath(); f.forEach((n, j) => k[j ? 'lineTo' : 'moveTo'](l[n].x, l[n].y)); k.lineWidth = hs * WIDE[i] + e; k.stroke(); }); k.beginPath(); PALM.forEach((n, j) => k[j ? 'lineTo' : 'moveTo'](l[n].x, l[n].y)); k.closePath(); k.lineWidth = hs * .22 + e; k.fill(); k.stroke(); const s = k.createLinearGradient(a.x, a.y, a.x + (c.x - a.x) * .6, a.y + (c.y - a.y) * .6); s.addColorStop(0, '#201d3300'); s.addColorStop(1, dark); k.globalCompositeOperation = 'source-in'; k.fillStyle = s; k.fillRect(X, Y, w, h); k.restore();
    x.drawImage(ink, X, Y, w, h, X, Y, w, h); x.drawImage(pad, X, Y, w, h, X, Y, w, h);
    emblem(x, l, hs, glow, tone, clock);
  }
}
// Simge: koyu taş, çevresinde ışık halkası, içinde antenli robot yüzü. El yan dönünce halka da yassılaşır.
function emblem(x, l, hs, glow, tone, clock) {
  const a = l[0], c = l[9], L = Math.hypot(c.x - a.x, c.y - a.y) || 1, flat = Math.min(1, Math.max(.35, Math.hypot(l[5].x - l[17].x, l[5].y - l[17].y) / (hs * .62))), r = hs * .21; x.save(); x.translate(a.x + (c.x - a.x) * .14, a.y + (c.y - a.y) * .14); x.transform(-(c.y - a.y) / L, (c.x - a.x) / L, -(c.x - a.x) / L, -(c.y - a.y) / L, 0, 0); x.scale(-flat, -1); x.lineCap = x.lineJoin = 'round';
  x.fillStyle = '#b58a4e'; x.beginPath(); x.arc(0, 0, r * 1.18, 0, TAU); x.fill(); x.fillStyle = '#0d1020'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); const p = .8 + .2 * Math.sin(clock * 3); x.strokeStyle = '#ffffff22'; x.lineWidth = r * .17; x.beginPath(); x.arc(0, 0, r * .9, 0, TAU); x.stroke(); x.strokeStyle = tone; x.globalAlpha = .35 * p; x.lineWidth = r * .42; x.beginPath(); x.arc(0, 0, r * .92, -TAU / 4, -TAU / 4 + TAU * glow); x.stroke(); x.globalAlpha = 1; x.lineWidth = r * .15; x.stroke();
  x.strokeStyle = x.fillStyle = '#ffb648'; x.lineWidth = r * .1; x.beginPath(); x.roundRect(-r * .44, -r * .2, r * .88, r * .62, r * .24); x.moveTo(0, r * .46); x.lineTo(0, r * .6); x.stroke(); for (const q of [-.18, .18]) { x.beginPath(); x.arc(r * q, r * .11, r * .09, 0, TAU); x.fill(); } x.beginPath(); x.arc(0, r * .62, r * .09, 0, TAU); x.fill(); x.restore();
}
