// Tut, taşı, bırak: parça taşınan bütün oyunların ortak temeli.
// Kamerada parça çimdikle ya da yumrukla tutulur; başparmakla işaret parmağı açılınca, öbür parmaklar kıvrık kalsa da bırakılır. Parmaklarını kapatamayan oyuncu parçanın üstünde
// bekleyerek de alır. Dokunarak oynarken sürüklenir ya da önce parçaya, sonra yerine dokunulur; ikincisi klavyede de çalışır.
import { Game } from './games.js';
import { pinchOf, squeeze, letsGo, single } from './grab.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), FINGERS = [8, 12, 16, 20];

// Elin kapalı olup olmadığı; sapan ve yakından bakma kullanır. Sınır, el kapalıyken gevşer: titreyen parmak parçayı düşürmesin.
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
    const G = this.grips ||= new Map(), out = [];
    for (const t of G.keys()) if (!things.includes(t) || t.fixed) G.delete(t);
    if (this.chosen && (!things.includes(this.chosen) || this.chosen.fixed)) this.chosen = null;
    if (this.touch) this.carryTouch(dt, hands, things, out); else this.carryHand(dt, hands, things, out, magnet);
    const k = 1 - Math.exp(-dt * 9); for (const t of things) if (!G.has(t)) { t.x += (t.hx - t.x) * k; t.y += (t.hy - t.y) * k; }
    return out;
  },
  // p'nin altındaki en yakın boş parça.
  carryUnder(things, p, pad) { return things.filter(t => !t.fixed && !this.grips.has(t) && D(t, p) < t.r * 1.15 + pad).sort((a, b) => D(a, p) - D(b, p))[0]; },
  carryTake(t, id, by, p, more) { this.grips.set(t, { id, by, x0: p.x, y0: p.y, far: false, ...more }); this.chosen = null; this.idle = 0; this.say('tick'); },
  carryFar(t, q, p) { if (D(p, { x: q.x0, y: q.y0 }) > Math.max(t.r, this.U * .05)) q.far = true; },

  carryTouch(dt, hands, things, out) {
    const { U, grips: G } = this;
    // Parça parmağı biraz geriden izler; bırakılan yer parmağın son yeridir, yavaş cihazda da şaşmasın.
    const drop = (t, x, y) => { G.delete(t); this.idle = 0; out.push({ thing: t, x, y }); };
    for (const h of hands) {
      const p = h.l[8], g = [...G].find(([, q]) => q.id === h.id);
      if (!g) {
        if (!h.tap) continue; const t = this.carryUnder(things, p, U * .02);
        if (t) this.carryTake(t, h.id, 'tap', p); else if (this.chosen) { const c = this.chosen; this.chosen = null; drop(c, p.x, p.y); } continue;
      }
      const [t, q] = g, k = 1 - Math.exp(-dt * 24); this.idle = 0; this.carryFar(t, q, p); q.x = p.x; q.y = p.y; t.x += (p.x - t.x) * k; t.y += (p.y - U * .03 - t.y) * k;
    }
    for (const [t, q] of [...G]) if (!hands.some(h => h.id === q.id)) { if (q.far) drop(t, q.x ?? t.x, q.y ?? t.y); else { G.delete(t); this.chosen = t; } }
  },

  // by: 'shut' parmaklar kapalı, parça iki parmağın arasında; 'rest' el açık, parça işaret parmağının ucunda.
  carryHand(dt, hands, things, out, magnet) {
    const { U, grips: G } = this, S = this.hold_ ||= new Map(), gripOf = id => [...G].find(([, q]) => q.id === id), live = single(hands.filter(h => !h.lost), h => gripOf(h.id) ? 1 : 0);
    const spot = (h, p, by) => by === 'rest' ? { x: h.l[8].x, y: h.l[8].y } : { x: p.x, y: p.y };
    const take = (t, h, by, p) => { const c = spot(h, p, by); this.carryTake(t, h.id, by, c, { x: c.x, y: c.y, low: p.gap, open: 0, frames: 0, slack: 0, lost: 0, still: 0, at: c }); };
    for (const id of S.keys()) if (!live.some(h => h.id === id)) S.delete(id);

    for (const h of live) {
      const p = pinchOf(h); let s = S.get(h.id); if (!s) S.set(h.id, s = { shut: false, since: 9, high: p.gap, age: 0, on: null, left: null, dwell: 0, block: false }); s.age += dt;
      const was = squeeze(s, p, dt); let g = gripOf(h.id);
      // El bir an kaybolup yeni bir el gibi bulununca parça elden düşmez. Baştan beri görünen başka bir el onu devralmaz.
      if (!g) { g = [...G].find(([, q]) => q.lost > 0 && s.age <= q.lost + dt * 1.5 && !live.some(o => o.id === q.id) && D(q, spot(h, p, q.by)) < U * .35); if (g) { g[1].id = h.id; s.block = true; } }
      if (!g) {
        const t = s.shut ? this.carryUnder(things, p, h.hs * .22) : this.carryUnder(things, h.l[8], h.hs * .15);
        if (!t) { s.block = false; s.on = s.left = null; s.dwell = 0; continue; }
        if (s.shut !== was) s.dwell = 0; if (s.shut && !was) s.block = false;
        if (t !== s.on) { s.on = t; s.dwell = 0; s.block = t === s.left; } else s.dwell += dt;
        // Kapanan el hemen alır, kapalı gelen el parçanın üstünde kısa bir an durunca. Bırakılan parça, el üstünden çekilmeden beklemeyle yeniden alınmaz. Yanındaki başka parça ise alınır.
        if (s.shut && s.since < .3 || !s.block && s.dwell > (s.shut || magnet ? .2 : .8)) { s.dwell = 0; take(t, h, s.shut ? 'shut' : 'rest', p); }
        continue;
      }
      const [t, q] = g, letGo = () => { s.block = true; s.left = t; s.dwell = 0; s.on = t; G.delete(t); this.idle = 0; out.push({ thing: t, x: q.x, y: q.y }); }; q.lost = 0; this.idle = 0;
      if (q.by === 'rest' && s.shut) { q.by = 'shut'; q.low = p.gap; q.open = q.frames = q.slack = 0; }
      const c = spot(h, p, q.by); this.carryFar(t, q, c);
      if (q.by === 'rest') {
        q.x = c.x; q.y = c.y; if (!magnet) { if (D(c, q.at) > U * .035) { q.at = c; q.still = 0; } else q.still += dt; if (q.far && q.still > .9) { letGo(); continue; } }
      } else {
        if (letsGo(q, p, dt)) { if (magnet && !q.far) { q.by = 'rest'; q.at = c; q.still = 0; } else { letGo(); continue; } }
        // Açılan parmaklar parçayı yana itmesin: parmaklar açılırken parça yerinde kalır. Gevşek tutan el ise onu taşımayı sürdürür.
        q.slack = p.gap < q.low + .25 ? 0 : q.slack + dt; if (!q.slack || q.slack > .25 && !q.open) { q.x = c.x; q.y = c.y; }
      }
      const k = 1 - Math.exp(-dt * 24); t.x += (q.x - t.x) * k; t.y += (q.y - t.y) * k;
    }
    for (const [t, q] of [...G]) if (!live.some(h => h.id === q.id) && (q.lost += dt) > .8) { G.delete(t); this.idle = 0; out.push({ thing: t, x: q.x, y: q.y }); }
  },
  carried(t) { return !!this.grips?.has(t); },
});
