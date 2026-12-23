// Küçük fizik motoru: devrilen kutular ve yuvarlanan toplar. Birim serbesttir, y aşağı doğrudur.
// Yöntem: ayıran eksenle temas bulma, ardından sıralı itmeler; bir önceki adımın itmeleri saklandığı için kuleler titremeden durur.
const SLOP = .006, PUSH = .2, ROUNDS = 12;

export const box = (x, y, w, h, o = {}) => { const m = w * h * (o.density ?? 1); return { x, y, a: 0, vx: 0, vy: 0, w: 0, hw: w / 2, hh: h / 2, im: 1 / m, ii: 12 / (m * (w * w + h * h)), fr: .6, e: .05, ...o }; };
export const disc = (x, y, r, o = {}) => { const m = Math.PI * r * r * (o.density ?? 1); return { x, y, a: 0, vx: 0, vy: 0, w: 0, r, im: 1 / m, ii: 2 / (m * r * r), fr: .5, e: .3, ...o }; };
const size = b => b.r ?? Math.hypot(b.hw, b.hh);
const corners = b => { const c = Math.cos(b.a), s = Math.sin(b.a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ({ x: b.x + c * b.hw * i - s * b.hh * j, y: b.y + s * b.hw * i + c * b.hh * j })); };
// Yüzler köşelerle aynı sıradadır: 0 üst, 1 sağ, 2 alt, 3 sol.
const faces = b => { const c = Math.cos(b.a), s = Math.sin(b.a); return [{ x: s, y: -c, h: b.hh, t: b.hw }, { x: c, y: s, h: b.hw, t: b.hh }, { x: -s, y: c, h: b.hh, t: b.hw }, { x: -c, y: -s, h: b.hw, t: b.hh }]; };
const deepest = (F, A, vs) => { let best = null; F.forEach((f, i) => { const d = Math.min(...vs.map(v => (v.x - A.x) * f.x + (v.y - A.y) * f.y)) - f.h; if (!best || d > best.d) best = { d, f, i }; }); return best; };

// Temas noktaları: { x, y, nx, ny, d, id }. n, a'dan b'ye bakar; d eksiyse iç içedirler.
export function touch(a, b) {
  const R = size(a) + size(b), dx = b.x - a.x, dy = b.y - a.y; if (dx * dx + dy * dy > R * R) return [];
  if (a.r && b.r) { const l = Math.hypot(dx, dy) || 1e-6, nx = dx / l, ny = dy / l; return [{ x: a.x + nx * a.r, y: a.y + ny * a.r, nx, ny, d: l - R, id: 0 }]; }
  if (b.r) {
    const c = Math.cos(a.a), s = Math.sin(a.a), u = dx * c + dy * s, v = dy * c - dx * s, p = Math.max(-a.hw, Math.min(a.hw, u)), q = Math.max(-a.hh, Math.min(a.hh, v)); let X = u - p, Y = v - q, l = Math.hypot(X, Y), d;
    if (l > 1e-6) { d = l - b.r; X /= l; Y /= l; } else { const i = a.hw - Math.abs(u), j = a.hh - Math.abs(v); if (i < j) { X = Math.sign(u) || 1; Y = 0; d = -i - b.r; } else { X = 0; Y = Math.sign(v) || 1; d = -j - b.r; } }
    if (d > 0) return []; const nx = X * c - Y * s, ny = X * s + Y * c; return [{ x: b.x - nx * b.r, y: b.y - ny * b.r, nx, ny, d, id: 0 }];
  }
  if (a.r) return touch(b, a).map(c => ({ ...c, nx: -c.nx, ny: -c.ny }));
  const va = corners(a), vb = corners(b), fa = faces(a), fb = faces(b), p = deepest(fa, a, vb); if (p.d > 0) return []; const q = deepest(fb, b, va); if (q.d > 0) return [];
  // Temasın sahibi kare kare değişmesin diye eşitlikte a seçilir.
  const flip = q.d > p.d + .008, ref = flip ? q : p, A = flip ? b : a, n = ref.f, vs = flip ? va : vb, side = (flip ? fa : fb).map(f => f.x * n.x + f.y * n.y), k = side.indexOf(Math.min(...side)), tx = -n.y, ty = n.x;
  let e = [vs[k], vs[(k + 1) % 4]].map(v => ({ x: v.x, y: v.y, t: (v.x - A.x) * tx + (v.y - A.y) * ty }));
  const cut = (v, o, T) => { const f = (T - v.t) / (o.t - v.t || 1e-9); return { x: v.x + (o.x - v.x) * f, y: v.y + (o.y - v.y) * f, t: T }; };
  if (Math.min(e[0].t, e[1].t) > n.t || Math.max(e[0].t, e[1].t) < -n.t) return []; e = e.map((v, i) => Math.abs(v.t) > n.t ? cut(v, e[1 - i], Math.sign(v.t) * n.t) : v);
  return e.map((v, i) => ({ x: v.x, y: v.y, nx: flip ? -n.x : n.x, ny: flip ? -n.y : n.y, d: (v.x - A.x) * n.x + (v.y - A.y) * n.y - n.h, id: (flip ? 64 : 0) + ref.i * 16 + k * 4 + i })).filter(c => c.d <= 0);
}

export class World {
  constructor(g = 10) { this.g = g; this.bodies = []; this.old = new Map(); this.hits = []; this.asleep = false; this.quiet = 0; this.n = 1; }
  add(b) { b.key = this.n++; this.bodies.push(b); return b; }
  remove(b) { this.bodies = this.bodies.filter(o => o !== b); this.asleep = false; this.quiet = 0; }
  // Bütün sahne birlikte uyur ve uyanır. Uyuyan sahnede yalnız free gövdeler yürür; biri bir şeye değince sahne uyanır.
  step(dt) {
    const B = this.bodies, live = b => b.im && (!this.asleep || b.free);
    if (this.asleep && B.some(b => b.free && B.some(o => o !== b && o.im && !o.free && touch(b, o).length))) this.asleep = false;
    this.quiet = this.asleep ? 1 : this.quiet; for (const b of B) if (live(b)) { b.vy += this.g * dt; const k = 1 - (b.damp ?? .4) * dt; b.w *= k; }
    const next = new Map(), C = [];
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (!live(a) && !live(b) || a.free && b.free) continue; const pts = touch(a, b); if (!pts.length) continue; const key = a.key * 4096 + b.key, was = this.old.get(key), now = new Map(); next.set(key, now); let speed = 0;
      const ia = live(a) ? a.im : 0, ib = live(b) ? b.im : 0, ja = live(a) ? a.ii : 0, jb = live(b) ? b.ii : 0;
      for (const p of pts) {
        const ax = p.x - a.x, ay = p.y - a.y, bx = p.x - b.x, by = p.y - b.y, tx = -p.ny, ty = p.nx, mass = (x, y) => { const u = ax * y - ay * x, v = bx * y - by * x; return 1 / (ia + ib + ja * u * u + jb * v * v); };
        const c = { a, b, ia, ib, ja, jb, ax, ay, bx, by, nx: p.nx, ny: p.ny, tx, ty, mn: mass(p.nx, p.ny), mt: mass(tx, ty), fr: Math.sqrt(a.fr * b.fr), pn: 0, pt: 0 }, vn = (b.vx - b.w * by - a.vx + a.w * ay) * p.nx + (b.vy + b.w * bx - a.vy - a.w * ax) * p.ny;
        speed = Math.max(speed, -vn); c.want = Math.max(-PUSH / dt * Math.min(0, p.d + SLOP), vn < -1 ? -vn * Math.max(a.e, b.e) : 0); const o = was?.get(p.id); if (o) { c.pn = o.pn; c.pt = o.pt; push(c, p.nx * c.pn + tx * c.pt, p.ny * c.pn + ty * c.pt); } now.set(p.id, c); C.push(c);
      }
      if (!was) this.hits.push({ a, b, speed, x: pts[0].x, y: pts[0].y });
    }
    for (let n = 0; n < ROUNDS; n++) for (const c of C) {
      const { a, b } = c; let vx = b.vx - b.w * c.by - a.vx + a.w * c.ay, vy = b.vy + b.w * c.bx - a.vy - a.w * c.ax, old = c.pn; c.pn = Math.max(0, old + c.mn * (c.want - vx * c.nx - vy * c.ny)); push(c, c.nx * (c.pn - old), c.ny * (c.pn - old));
      vx = b.vx - b.w * c.by - a.vx + a.w * c.ay; vy = b.vy + b.w * c.bx - a.vy - a.w * c.ax; old = c.pt; const top = c.fr * c.pn; c.pt = Math.max(-top, Math.min(top, old - c.mt * (vx * c.tx + vy * c.ty))); push(c, c.tx * (c.pt - old), c.ty * (c.pt - old));
    }
    let calm = true; for (const b of B) if (live(b)) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; if (b.free || Math.hypot(b.vx, b.vy) + Math.abs(b.w) * .3 > .12) calm = false; }
    this.old = next; this.quiet = calm ? this.quiet + dt : 0; if (!this.asleep && this.quiet > .5) { this.asleep = true; for (const b of B) if (!b.free) b.vx = b.vy = b.w = 0; }
  }
}
function push(c, x, y) { const { a, b } = c; a.vx -= x * c.ia; a.vy -= y * c.ia; a.w -= (c.ax * y - c.ay * x) * c.ja; b.vx += x * c.ib; b.vy += y * c.ib; b.w += (c.bx * y - c.by * x) * c.jb; }
