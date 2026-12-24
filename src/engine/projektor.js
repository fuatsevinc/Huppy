// Projektörle oynama: kameranın gördüğü yansıyan görüntüyü bulur, üstüne uzanan eli ya da ayağı dokunuşa çevirir.
// Bu dosyada tarayıcıya bağlı bir şey yoktur, hesaplar tests/projektor.test.mjs ile denenir. Ekranı: src/scripts/projektor.js
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---- dört köşe
// Dört nokta çiftinden perspektif dönüşümü (3x3, son sayı 1). Köşeler üst üste ya da aynı çizgideyse null.
export function homography(from, to) {
  const m = from.flatMap((p, i) => { const q = to[i]; return [[p.x, p.y, 1, 0, 0, 0, -p.x * q.x, -p.y * q.x, q.x], [0, 0, 0, p.x, p.y, 1, -p.x * q.y, -p.y * q.y, q.y]]; });
  for (let c = 0; c < 8; c++) {
    let r = c; for (let i = c + 1; i < 8; i++) if (Math.abs(m[i][c]) > Math.abs(m[r][c])) r = i;
    if (Math.abs(m[r][c]) < 1e-9) return null; [m[c], m[r]] = [m[r], m[c]];
    for (let i = 0; i < 8; i++) if (i !== c) { const k = m[i][c] / m[c][c]; if (k) for (let j = c; j < 9; j++) m[i][j] -= k * m[c][j]; }
  }
  return [...m.map((r, i) => r[8] / r[i]), 1];
}
export const project = (h, p) => { const w = h[6] * p.x + h[7] * p.y + h[8]; return { x: (h[0] * p.x + h[1] * p.y + h[2]) / w, y: (h[3] * p.x + h[4] * p.y + h[5]) / w }; };

const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
// Köşeler sırayla dizilmiş ve dışbükey mi? Elle taşınan köşe karşıya geçerse yer hesabı bozulur.
export const convex = q => { const s = q.map((p, i) => Math.sign(cross(p, q[(i + 1) % 4], q[(i + 2) % 4]))); return s[0] !== 0 && s.every(v => v === s[0]); };

// Işık yandığında en çok aydınlanan tek parça alan. gain: karenin aydınlık farkı.
function brightest(gain, w, h) {
  const top = Float32Array.from(gain).sort()[Math.floor(gain.length * .98)]; if (top < 12) return null;   // oda çok aydınlık ya da projektör görünmüyor
  const on = gain.map(v => v > top * .5 ? 1 : 0), seen = new Uint8Array(w * h); let best = [];
  for (let s = 0; s < on.length; s++) {
    if (!on[s] || seen[s]) continue; const part = [s]; seen[s] = 1;
    for (let n = 0; n < part.length; n++) { const i = part[n], x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < on.length && on[j] && !seen[j]) { seen[j] = 1; part.push(j); } }
    if (part.length > best.length) best = part;
  }
  return best.length > w * h * .02 ? best : null;
}
// Alanı en iyi dolduran dörtgen: 32 yöndeki uç noktalardan en büyük alanlı dördü.
function corners(part, w) {
  const ends = []; for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let b = -1e9, p; for (const i of part) { const v = (i % w) * c + (i / w | 0) * s; if (v > b) { b = v; p = i; } } const q = { x: p % w + .5, y: (p / w | 0) + .5 }; if (!ends.some(e => e.x === q.x && e.y === q.y)) ends.push(q); }
  let most = 0, best = null; const n = ends.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) { const v = Math.abs((ends[c].x - ends[a].x) * (ends[d].y - ends[b].y) - (ends[c].y - ends[a].y) * (ends[d].x - ends[b].x)); if (v > most) { most = v; best = [ends[a], ends[b], ends[c], ends[d]]; } }
  return best;
}
// dark: ekran siyahken, full: beyazken, left: yalnızca sol yarı, top: yalnızca üst yarı beyazken kameranın gördüğü gri kareler (w×h).
// Döndürdüğü köşeler kamera karesinde 0-1 arası, ekrandaki sırayla: sol üst, sağ üst, sağ alt, sol alt. Kamera ters ya da yan dursa da doğru çıkar. Bulamazsa null.
export function findScreen({ dark, full, left, top }, w, h) {
  const gain = Float32Array.from(full, (v, i) => v - dark[i]), part = brightest(gain, w, h); if (!part) return null;
  const quad = corners(part, w); if (!quad || !convex(quad)) return null;
  const mid = { x: quad.reduce((s, p) => s + p.x, 0) / 4, y: quad.reduce((s, p) => s + p.y, 0) / 4 };
  // Köşenin biraz içindeki parlaklık, o köşenin ekranın hangi yanında olduğunu söyler.
  const lit = (img, p) => { let a = 0, b = 0; const X = p.x + (mid.x - p.x) * .3 | 0, Y = p.y + (mid.y - p.y) * .3 | 0; for (let y = Math.max(0, Y - 2); y <= Math.min(h - 1, Y + 2); y++) for (let x = Math.max(0, X - 2); x <= Math.min(w - 1, X + 2); x++) { const i = y * w + x; a += img[i] - dark[i]; b += gain[i]; } return a > b / 2; };
  const out = [[1, 1], [0, 1], [0, 0], [1, 0]].map(([l, t]) => quad.filter(p => lit(left, p) === !!l && lit(top, p) === !!t));
  return out.every(a => a.length === 1) ? out.map(([p]) => ({ x: p.x / w, y: p.y / h })) : null;
}

// ---- görüntünün üstündeki eller ve ayaklar
// Beden takibinin 33 noktasından seçilir. Kol aşağı sarkarken el görüntünün önünde dursa da sayılmaz.
export function limbs(l, floor) {
  const ok = p => p && (p.visibility ?? 1) > .5;
  if (floor) return [31, 32].map(i => ok(l[i]) ? l[i] : null);
  return [[19, 11, 23], [20, 12, 24]].map(([hand, shoulder, hip]) => { const p = l[hand], a = l[shoulder], b = l[hip]; return ok(p) && (!ok(a) || !ok(b) || p.y < a.y + (b.y - a.y) * .75) ? p : null; });
}

// Kamera elin duvara değip değmediğini göremez. El bir yerde kısa süre durunca dokunmuş sayılır:
// dur (basar), kımıldamazsan bırakır; basılıyken taşı, yine durunca bırakır.
export const PRESS = 280, TAP = 600, DROP = 550, LOST = 250;
export class Limb {
  constructor() { this.reset(); }
  reset() { Object.assign(this, { x: 0, y: 0, in: false, on: false, moved: false, lock: false, seen: 0, at: 0, ax: 0, ay: 0 }); }
  // p: ekrandaki yer, görüntünün dışında ya da görünmüyorsa null. unit: ekranın kısa kenarı. held: durdukça çalan çalgılarda el hep basılıdır.
  // Sırayla olan işleri döndürür: 'move', 'down', 'up', 'leave'.
  step(p, now, unit, held = false) {
    if (!p) { if (!this.in || now - this.seen < LOST) return []; this.reset(); return ['leave']; }
    const out = ['move'];
    if (!this.in) Object.assign(this, { in: true, x: p.x, y: p.y, ax: p.x, ay: p.y, at: now });
    // Titremeyi yumuşatır, hızlı harekette geride kalmaz.
    const k = Math.min(1, .3 + dist(p, this) / (unit * .08)); this.x += (p.x - this.x) * k; this.y += (p.y - this.y) * k; this.seen = now;
    if (dist(this, { x: this.ax, y: this.ay }) > unit * .045) { this.ax = this.x; this.ay = this.y; this.at = now; this.lock = false; if (this.on) this.moved = true; }
    const still = now - this.at;
    if (held) { if (!this.on) { this.on = true; out.push('down'); } }
    else if (!this.on) { if (!this.lock && still >= PRESS) { this.on = true; this.moved = false; this.at = now; out.push('down'); } }
    else if (still >= (this.moved ? DROP : TAP)) { this.on = false; this.lock = true; out.push('up'); }
    return out;
  }
  // Basmaya ne kadar kaldı, 0-1. Ekrandaki halka bunu gösterir.
  ready(now) { return this.on ? 1 : this.lock || !this.in ? 0 : Math.min(1, (now - this.at) / PRESS); }
}
