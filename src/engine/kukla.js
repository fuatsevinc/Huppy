// Maskotun kollu bacaklı hali: hazır parçalar bedenin 33 noktasına takılır. "cocuk" oyuncunun kendisidir, "buyuk" poz gösterir.
// Parçaları tools/maskot/kukla.mjs üretir. Resim inmediyse false döner, çağıran düz figürü çizer.
import { sprite, hasSprite } from './games.js';
import { SHEETS } from './kukla-data.js';
export const KUKLA = { cocuk: 'maskot-cocuk', buyuk: 'maskot-buyuk' };
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), HAND = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
// Oyunların el parçası: kaleci eldiven giyer, yumrukta el kapanır.
const HANDS = { keeper: 'eldiven', fight: 'yumruk' };

// a noktasından b noktasına uzanan parçanın yönü ve uzunluğu; parça resimde aşağı bakar.
const turn = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
export function drawKukla(x, p, S, { who = 'cocuk', face = 'bak', hands = 'el', tilt = 0, bob = 0 } = {}) {
  const name = KUKLA[who]; if (!hasSprite(name)) return false; const img = sprite(name), { ppu } = SHEETS[who], at = img.at || SHEETS[who].at, k = S / 10 / ppu;   // at: oyuncunun kendi robotunda parçaların yeri farklıdır
  // sx yana, sy uzunluğuna ölçek. Eksi sx parçayı aynalar.
  const part = (n, o, rot, sx = 1, sy = 1) => { const [a, b, w, h, u, v] = at[n]; x.save(); x.translate(o.x, o.y); x.rotate(rot); x.scale(sx * k, sy * k); x.drawImage(img, a, b, w, h, -u, -v, w, h); x.restore(); };
  // Uzuv eklemin altında uzar; omuz ve kalça yuvarlağı bozulmasın diye üstü hep aynı boydadır.
  const cap = (n, o, rot, sx) => { const [a, b, w, , u, v] = at[n]; x.save(); x.translate(o.x, o.y); x.rotate(rot); x.scale(sx * k, k); x.drawImage(img, a, b, w, v, -u, -v, w, v); x.restore(); };
  const long = (n, o, rot, sx, sy) => { const [a, b, w, h, u, v] = at[n]; x.save(); x.translate(o.x, o.y); x.rotate(rot); x.scale(sx * k, sy * k); x.drawImage(img, a, b + v - 1, w, h - v + 1, -u, -1, w, h - v + 1); x.restore(); };
  const limb = (n, a, b, L, s) => { const r = turn(a, b); cap(n, a, r, s); long(n, a, r, s, Math.max(.35, Math.hypot(b.x - a.x, b.y - a.y) / (S * L))); };
  x.save(); x.imageSmoothingQuality = 'high'; const sh = mid(p[11], p[12]), hip = mid(p[23], p[24]), sides = [[1, 0], [-1, 1]];
  if (at.sirt) part('sirt', sh, turn(sh, hip));
  for (const [s, o] of sides) { const a = p[27 + o], h = p[29 + o], t = p[31 + o], d = Math.sign(t.x - h.x) || s; limb('uyluk', p[23 + o], p[25 + o], .27, s); part('ayak', a, Math.max(-.7, Math.min(.7, Math.atan((t.y - h.y) / (Math.abs(t.x - h.x) || 1)))) * d, d); limb('baldir', p[25 + o], a, .28, s); }
  part('govde', sh, turn(sh, hip), 1, Math.hypot(hip.x - sh.x, hip.y - sh.y) / (S * .33));
  part(face, { x: p[0].x, y: p[0].y - bob * S }, turn(sh, hip) + tilt);
  for (const [s, o] of sides) { const e = p[13 + o], w = p[15 + o]; limb('ustkol', p[11 + o], e, .18, s); part(hands, w, turn(w, p[19 + o]), s); limb('onkol', e, w, .17, s); }
  x.restore(); return true;
}
// Takip çizgileri: el takibindeki gibi yeşil çizgi, kırmızı nokta. good verilirse doğru duran uzuv yeşil parlar.
export function drawLines(x, p, S, { who = 'cocuk', hands = 'el', good = null } = {}) {
  const sh = mid(p[11], p[12]), hip = mid(p[23], p[24]), w = S * .0085, u = S / 10, { pts } = SHEETS[who]; x.save(); x.lineCap = x.lineJoin = 'round';
  const path = ls => { x.beginPath(); for (const l of ls) l.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke(); }, dots = (l, r) => { x.fillStyle = '#ff2d46'; for (const q of l) { x.beginPath(); x.arc(q.x, q.y, r, 0, 2 * Math.PI); x.fill(); } };
  if (good) { x.strokeStyle = '#1fe04a'; x.lineWidth = S * .075; x.globalAlpha = .55; path(good.filter(g => g[1]).flatMap(g => g[0].map(([a, b]) => [p[a], p[b]]))); x.globalAlpha = 1; }
  // Boyun çizgisi çenede biter, yüz açık kalır.
  const chin = { x: sh.x + (p[0].x - sh.x) * .12, y: sh.y + (p[0].y - sh.y) * .12 }, bones = [[chin, sh, hip], [p[11], p[12], p[24], p[23], p[11]]]; for (const o of [0, 1]) bones.push([p[11 + o], p[13 + o], p[15 + o]], [p[23 + o], p[25 + o], p[27 + o], p[31 + o], p[29 + o], p[27 + o]]);
  for (const [c, q] of [['#0d2b1c', w * 1.9], ['#2be04a', w]]) { x.strokeStyle = c; x.lineWidth = q; path(bones); }
  dots([sh, hip, ...[11, 12, 13, 14, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32].map(i => p[i])], w * 1.45);
  for (const [s, o] of [[1, 0], [-1, 1]]) {
    const a = p[15 + o], r = turn(a, p[19 + o]), c = Math.cos(r), n = Math.sin(r), h = (pts[hands] || pts.el).map(([X, Y]) => ({ x: a.x + (X * s * c - Y * n) * u, y: a.y + (X * s * n + Y * c) * u }));
    handLines(x, h, w * .5); dots([a], w * 1.45);
  }
  x.restore();
}

// Elin 21 noktası: el takibinin gösterdiği çizgi ve noktalar.
export function handLines(x, l, w) {
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#2be04a'; x.lineWidth = w; x.beginPath(); for (const c of HAND) c.forEach((i, k) => k ? x.lineTo(l[i].x, l[i].y) : x.moveTo(l[i].x, l[i].y)); x.stroke();
  x.fillStyle = '#ff2d46'; for (const q of l) { x.beginPath(); x.arc(q.x, q.y, w * 1.24, 0, 2 * Math.PI); x.fill(); }
}

// Oyuncunun yüzü oyunu izler: puan alınca sevinir, can gidince şaşırır, arada göz kırpar. Kafa, gittiği yöne biraz yatar.
export class Mood {
  constructor() { this.score = 0; this.lives = null; this.until = 0; this.face = 'bak'; this.x = null; this.tilt = 0; }
  see(g, x, S) {
    const t = g.clock || 0; if (t < this.last) Object.assign(this, new Mood()); this.last = t;
    if (this.lives != null && g.lives < this.lives) { this.face = 'saskin'; this.until = t + .9; } else if (g.score > this.score) { this.face = 'sevinc'; this.until = t + .9; } this.score = g.score; this.lives = g.lives;
    const v = this.x == null ? 0 : (x - this.x) / S; this.x = x; this.tilt += (Math.max(-.2, Math.min(.2, v * 5)) - this.tilt) * .15;
    return { hands: HANDS[g.id] || 'el', face: t < this.until ? this.face : g.over && g.lives === 0 ? 'saskin' : t % 3.4 > 3.27 ? 'kirp' : 'bak', tilt: this.tilt, bob: Math.sin(t * 2.4) * .004 };
  }
}
