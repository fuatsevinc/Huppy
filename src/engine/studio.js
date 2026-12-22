// Tel ve boya, kamerasız: odadaki nesnelerin yerinde dokununca seçilen, boyanan ve taşınan resimler durur.
// Boş yerden çekilen parmak tel gerer, telin üstünden geçen parmak onu çalar. Renk ve boyut skalaları player.js ile ortaktır.
import { sprite } from './games.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const THINGS = [['yıldız', .3, .3], ['elma', .7, .32], ['balon1', .5, .5], ['gitar', .29, .7], ['top', .71, .7]];
export const TOYS = THINGS.map(t => t[0]);

export class Studio {
  // ui: { strip(p), use(strip), focus(o), strs, active() }
  constructor(W, H, ui) { this.W = W; this.H = H; this.U = Math.min(W, H); this.ui = ui; this.id = 'free'; this.def = {}; this.acts = new Map(); this.reset(); }
  reset() { const { W, H, U } = this; this.items = THINGS.map(([n, x, y]) => ({ n, x: W * x, y: H * y, r: U * .11, scale: 1, scaleTo: 1, color: null, colorT: null, css: null, glow: 0, art: null })); this.acts.clear(); }
  itemAt(p) { return this.items.findLast(o => dist(o, p) < o.r * o.scale * 1.15); }
  lineAt(p) { const { strs } = this.ui; return strs.list.findLast(s => { const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = clamp(((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - s.a.x - t * dx, p.y - s.a.y - t * dy) < this.U * .035; }); }
  begin(p) {
    const { ui } = this, strip = ui.strip(p); if (strip) return { strip: true }; const end = ui.strs.end(p); if (end) return { end };
    const o = this.itemAt(p); if (o) { ui.focus(o); return { o, dx: o.x - p.x, dy: o.y - p.y }; } return { from: { ...p } };
  }
  step(points, now, dt) {
    const { ui, U, W, H } = this, seen = new Set();
    for (const p of points) {
      if (!p.on && !p.fresh && !p.hit) continue; seen.add(p); let a = this.acts.get(p); if (!a || p.hit) { if (a) this.end(a, now); this.acts.set(p, a = this.begin(p)); a.last = { x: p.x, y: p.y }; a.at = { ...a.last }; }
      const q = { x: p.x, y: p.y };
      if (a.strip) { const s = ui.strip(q); if (s) ui.use(s); }
      else if (a.end) Object.assign(a.end.s[a.end.k], q);
      else if (a.o) { a.o.x = clamp(q.x + a.dx, 0, W); a.o.y = clamp(q.y + a.dy, 0, H); }
      else if (dist(a.last, q) > 0) { const n = ui.strs.list.map(s => s.t0).join(); ui.strs.touch(a.last, q, now); if (n !== ui.strs.list.map(s => s.t0).join()) a.played = true; }
      a.last = q;
    }
    for (const [p, a] of this.acts) if (!seen.has(p)) { this.end(a, now); this.acts.delete(p); }
    for (const o of this.items) { o.scale += (o.scaleTo - o.scale) * (1 - Math.exp(-dt * 10)); o.glow = Math.max(0, o.glow - dt * 1.1); }
  }
  end(a, now) {
    if (!a.from || a.played) return; const { ui, U } = this;
    if (dist(a.from, a.last) > U * .14) { const s = ui.strs.add(a.from, a.last); ui.strs.pluck(s, .5, .4, now); return; }
    const s = this.lineAt(a.last); if (s) { ui.focus(s); ui.strs.pluck(s, .5, .4, now); }
  }
  // Boyanan resim: ışığı ve gölgesi kalır, rengi değişir. Renk değişince bir kez üretilir.
  art(o) {
    const img = sprite(o.n); if (!o.css) return img; const key = o.css.join(); if (o.art?.key === key) return o.art.c;
    const c = o.art?.c || document.createElement('canvas'), N = c.width = c.height = 300, x = c.getContext('2d'), light = (o.css[0] * .3 + o.css[1] * .59 + o.css[2] * .11) / 255; x.filter = `grayscale(1) brightness(${.55 + light * .9})`; x.drawImage(img, 0, 0, N, N); x.filter = 'none';
    x.globalCompositeOperation = 'color'; x.fillStyle = `rgb(${o.css})`; x.fillRect(0, 0, N, N); x.globalCompositeOperation = 'soft-light'; x.fillRect(0, 0, N, N); x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0, N, N); x.globalCompositeOperation = 'source-over'; o.art = { key, c }; return c;
  }
  draw(x) {
    const { U } = this, on = this.ui.active();
    for (const o of this.items) { const r = o.r * o.scale, s = r * 2.5; if (o === on || o.glow > 0) { x.strokeStyle = '#fff'; x.globalAlpha = o === on ? .9 : Math.min(1, o.glow); x.lineWidth = U * .007; x.setLineDash([U * .02, U * .016]); x.beginPath(); x.arc(o.x, o.y, r * 1.22, 0, TAU); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; } x.drawImage(this.art(o), o.x - s / 2, o.y - s / 2, s, s); }
    for (const a of this.acts.values()) if (a.from && !a.played && dist(a.from, a.last) > U * .03) { x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.setLineDash([U * .012, U * .014]); x.beginPath(); x.moveTo(a.from.x, a.from.y); x.lineTo(a.last.x, a.last.y); x.stroke(); x.setLineDash([]); }
  }
}
