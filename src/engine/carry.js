// Tut, taşı, bırak: parça taşınan bütün oyunların ortak temeli.
// Kamerada parça çimdikle ya da yumrukla tutulur, el açılınca bırakılır. Parmaklarını kapatamayan oyuncu parçanın üstünde
// bekleyerek de alır. Dokunarak oynarken sürüklenir ya da önce parçaya, sonra yerine dokunulur; ikincisi klavyede de çalışır.
import { Game } from './games.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), FINGERS = [8, 12, 16, 20];

// Elin kapalı olup olmadığı. Sınır, el kapalıyken gevşer: titreyen parmak parçayı düşürmesin.
export function closed(h, was) {
  const l = h.l, pinch = D(l[4], l[8]) / h.hs, fist = FINGERS.reduce((s, k) => s + D(l[k], l[0]), 0) / 4 / h.hs;
  return pinch < (was ? .42 : .28) || fist < (was ? 1.3 : 1.1);
}
const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const grip = h => D(h.l[4], h.l[8]) / h.hs < .5 ? middle(h.l[4], h.l[8]) : FINGERS.every(k => D(h.l[k], h.l[0]) / h.hs < 1.4) ? h.c : h.l[8];

Object.assign(Game.prototype, {
  // things: { x, y, r, hx, hy, fixed }. hx, hy parçanın boştayken durduğu yerdir; fixed olan alınamaz.
  // magnet: küçükler için; dokunmak almaya yeter ve el durunca bırakılmaz.
  // Döndürdüğü liste bu karede bırakılanlardır: { thing, x, y }. Bırakılan yeri değerlendirmek oyunun işidir.
  carry(dt, hands, things, { magnet = false } = {}) {
    const { U, touch } = this, G = this.grips ||= new Map(), S = this.hold_ ||= new Map(), out = [], free = t => !t.fixed && !G.has(t);
    const under = (p, pad) => things.filter(t => free(t) && D(t, p) < t.r * 1.15 + pad).sort((a, b) => D(a, p) - D(b, p))[0];
    const take = (t, h, by, p) => { G.set(t, { id: h.id, by, x0: p.x, y0: p.y, age: 0, open: 0, lost: 0, still: 0, far: false, at: { ...p } }); this.chosen = null; this.idle = 0; this.say('tick'); };
    // Parça eli biraz geriden izler; bırakılan yer elin son yeridir, yavaş cihazda da şaşmasın.
    const drop = (t, x, y) => { const q = G.get(t); x ??= q?.x ?? t.x; y ??= q?.y ?? t.y; G.delete(t); this.idle = 0; out.push({ thing: t, x, y }); };
    for (const t of G.keys()) if (!things.includes(t) || t.fixed) G.delete(t);
    if (this.chosen && (!things.includes(this.chosen) || this.chosen.fixed)) this.chosen = null;
    for (const id of S.keys()) if (!hands.some(h => h.id === id)) S.delete(id);

    for (const h of hands) {
      const s = S.get(h.id) || { shut: false, since: 9, on: null, dwell: 0, block: false }; S.set(h.id, s);
      const p = touch ? h.l[8] : grip(h), was = s.shut; s.shut = touch || closed(h, was); s.since = s.shut && !was ? 0 : s.since + dt;
      let g = [...G].find(([, g]) => g.id === h.id);
      // El bir an kaybolup yeniden bulununca parça elden düşmez.
      if (!g && !touch) { g = [...G].find(([t, g]) => g.lost > 0 && D(t, p) < U * .3); if (g) { g[1].id = h.id; s.block = true; } }
      if (!g) {
        const t = under(p, touch ? U * .02 : h.hs * .15);
        if (touch) { if (h.tap) { if (t) take(t, h, 'tap', p); else if (this.chosen) { const c = this.chosen; this.chosen = null; drop(c, p.x, p.y); } } continue; }
        if (s.shut && s.since < .3 && t) { take(t, h, 'shut', p); continue; }
        // Bırakılan parça, el üstünden çekilmeden yeniden alınmaz.
        if (!t) { s.block = false; s.on = null; s.dwell = 0; } else if (t !== s.on) { s.on = t; s.dwell = 0; } else if (!s.block && (s.dwell += dt) > (magnet ? .2 : .8)) { s.dwell = 0; take(t, h, 'rest', p); }
        continue;
      }
      const [t, q] = g; q.lost = 0; q.age += dt; this.idle = 0; if (D(p, { x: q.x0, y: q.y0 }) > Math.max(t.r, U * .05)) q.far = true;
      const letGo = () => { s.block = true; s.dwell = 0; drop(t); };
      if (q.by === 'rest') {
        if (s.shut) { q.by = 'shut'; q.open = 0; } else if (!magnet) { if (D(p, q.at) > U * .035) { q.at = { ...p }; q.still = 0; } else q.still += dt; if (q.far && q.still > .9) { letGo(); continue; } }
      } else if (!touch) {
        if (s.shut) q.open = 0; else if ((q.open += dt) > .1) { if (magnet && !q.far) q.by = 'rest'; else { letGo(); continue; } } else continue;   // açılırken parça yerinden oynamaz
      }
      const k = 1 - Math.exp(-dt * 24); q.x = p.x; q.y = p.y; t.x += (p.x - t.x) * k; t.y += (p.y - (touch ? U * .03 : 0) - t.y) * k;
    }
    for (const [t, q] of [...G]) if (!hands.some(h => h.id === q.id)) {
      if (touch) { if (q.far) drop(t); else { G.delete(t); this.chosen = t; } } else if ((q.lost += dt) > .8) drop(t);
    }
    const k = 1 - Math.exp(-dt * 9); for (const t of things) if (!G.has(t)) { t.x += (t.hx - t.x) * k; t.y += (t.hy - t.y) * k; }
    return out;
  },
  carried(t) { return !!this.grips?.has(t); },
});
