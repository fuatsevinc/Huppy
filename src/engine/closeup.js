// Yakından bak: oyundaki bir nesne büyür; elle, parmakla ya da tuşla çevrilir, yaklaşır ve uzaklaşır. O sırada oyun bekler.
// Burada yalnızca hareketin kuralları ve düz çizim var. Üç boyutlu görüntü closeup3d.js'ten gelir ve ilk açılışta iner; inene kadar nesnenin resmi durur.
// Bir oyunun bu ekranı açabilmesi için <kimlik>Closeups yöntemi yeter: [{ name: resim adı, label: altına yazılacak ad ya da boş }].
import './carry.js';
import { closed } from './carry.js';
import { sticker } from './games.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif';
export const NEAREST = 2.8, FARTHEST = .55, STEP = 1.35, TILT = 1.25;
const TURN = 1.15, STILL = .9;   // TURN: nesnenin yarıçapı kadar kayma kaç radyan çevirir
// Baş ve işaret parmağının arası, elin boyuna göre. Kapalı parmak en uzak, açık el en yakın.
const spread = gap => FARTHEST + (NEAREST - FARTHEST) * clamp((gap - .35) / .85, 0, 1) ** 1.2;

export class Closeup {
  constructor(list, i = 0) { this.list = list; this.show(i); }
  get item() { return this.list[this.i]; }
  show(i) { this.i = (i + this.list.length) % this.list.length; Object.assign(this, { yaw: 0, pitch: 0, vy: 0, vp: 0, zoom: .3, want: 1, t: 0, pair: null, size: null, turned: this.turned || 0, zoomed: this.zoomed || false }); this.last = new Map(); }
  next(d = 1) { if (this.list.length > 1) this.show(this.i + d); }
  closer(k) { this.want = clamp(this.want * k, FARTHEST, NEAREST); this.zoomed = true; }
  place(W, H) { const U = Math.min(W, H); return { x: W / 2, y: H * (W > H ? .54 : .5), r: U * (W > H ? .3 : .31) }; }
  // hands: kamerada { l, hs }, dokunarak oynarken { x, y }. keys: basılı ok tuşlarının toplamı.
  step(dt, hands, W, H, { touch = false, keys = null } = {}) {
    if (!(dt > 0)) return; const P = this.place(W, H), U = Math.min(W, H); this.t += dt;
    const pts = hands.map(h => touch ? { h, x: h.x, y: h.y } : { h, x: (h.l[0].x + h.l[9].x * 2) / 3, y: (h.l[0].y + h.l[9].y * 2) / 3, hs: h.hs }), before = this.last; this.last = new Map(pts.map(p => [p.h, { x: p.x, y: p.y }]));
    this.grip = null; let free = true;
    if (pts.length > 1) {   // iki el ya da iki parmak: araları açılınca yaklaşır
      const [a, b] = pts, d = Math.max(U * .04, D(a, b)); this.size = null; this.vy = this.vp = 0; free = false; this.grip = [a, b];
      if (!this.pair || this.pair.a !== a.h || this.pair.b !== b.h) this.pair = { a: a.h, b: b.h, d, z: this.want }; else { this.want = clamp(this.pair.z * d / this.pair.d, FARTHEST, NEAREST); if (Math.abs(d / this.pair.d - 1) > .1) this.zoomed = true; }
    } else {
      this.pair = null; const p = pts[0]; if (!p) this.size = null; else {
        if (!touch) this.pinch(p, dt, U); const o = before.get(p.h), far = D(p, P) > P.r * Math.max(1, this.zoom) + (p.hs || 0) * .8;
        if (o && !far && !this.size?.open) { const dx = p.x - o.x, dy = p.y - o.y; if (Math.hypot(dx, dy) > (touch ? 0 : U * .06 * dt)) this.spin(dx / P.r * TURN / dt, dy / P.r * TURN / dt, dt); else this.vy = this.vp = 0; free = false; }
      }
    }
    if (keys && (keys.x || keys.y)) { this.spin(keys.x * 1.8, keys.y * 1.4, dt); free = false; }
    // Bırakılan nesne kısa süre kendi hızıyla döner. Hiç dokunulmadıysa çevrilebildiği görülsün diye ağır ağır döner.
    if (free) { const k = Math.exp(-dt * 1.7); this.vy *= k; this.vp *= Math.exp(-dt * 4); this.yaw += this.vy * dt; this.pitch = clamp(this.pitch + this.vp * dt, -TILT, TILT); if (!this.turned) this.yaw += dt * .35; }
    this.zoom += (this.want - this.zoom) * (1 - Math.exp(-dt * 9));
  }
  spin(vy, vp, dt) { vy = clamp(vy, -14, 14); vp = clamp(vp, -10, 10); this.vy += (vy - this.vy) * .5; this.vp += (vp - this.vp) * .5; this.yaw += vy * dt; this.pitch = clamp(this.pitch + vp * dt, -TILT, TILT); this.turned += Math.hypot(vy, vp) * dt; }
  // Tek elle: parmaklar birleştirilip aynı yerde açılınca nesne parmakların arası kadar büyür. Birleşik parmakla taşımak ise çevirir; sonra açılan parmak boyu değiştirmez.
  pinch(p, dt, U) {
    const h = p.h, gap = D(h.l[4], h.l[8]) / h.hs, s = this.size; if (s && s.h !== h) this.size = null;
    if (!this.size) { const shut = closed(h, false) && gap < .28; if (shut && this.apart) this.size = { h, x: p.x, y: p.y, gap, still: 0, open: false }; this.apart = !shut && gap > .42; return; }
    if (!s.open && D(p, s) > U * .06) { this.size = null; this.apart = false; return; }
    if (Math.abs(gap - s.gap) > .06) { s.gap = gap; s.still = 0; if (gap > .42) s.open = true; } else s.still += dt;
    if (s.open) { this.want = spread(gap); this.zoomed = true; this.vy = this.vp = 0; if (s.still > STILL) { this.size = null; this.apart = false; } }
  }
  // ---- çizim. art: üç boyutlu görüntü (alan boyunda) ya da boş.
  draw(x, W, H, art, dim = .6) {
    const { x: X, y: Y, r } = this.place(W, H), U = Math.min(W, H); x.save(); x.globalAlpha = dim; const g = x.createRadialGradient(X, Y, 0, X, Y, Math.hypot(W, H) * .6); g.addColorStop(0, '#3a2390'); g.addColorStop(1, '#0a0b2e'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    if (art) x.drawImage(art, 0, 0, W, H); else { const s = r * 2.4 * 1.2 * this.zoom; x.drawImage(sticker(this.item.name), X - s / 2, Y - s / 2, s, s); }
    x.restore();
  }
  words(x, W, H, tip) {
    const U = Math.min(W, H), wide = W > H, y = wide ? H * .085 : U * .42, line = (s, Y, z, c, w) => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.strokeText(s, W / 2, Y); x.fillStyle = c; x.fillText(s, W / 2, Y); };
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = U * .014; if (this.item.label) line(this.item.label, y, U * .075, '#ffcb2e', W * (wide ? .42 : .9));
    if (this.turned < 1.2 || !this.zoomed) line(tip, y + (this.item.label ? U * .075 : 0), U * .042, '#fff', W * (wide ? .46 : .92));
    if (this.grip) { const [a, b] = this.grip; for (const [c, w] of [[INK, .012], ['#ffcb2e', .006]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } } x.restore();
  }
}
