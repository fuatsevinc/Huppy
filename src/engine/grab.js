// Havada tut, taşı, bırak: Terazi'nin üç boyutlu tutuşu. carry.js ile aynı grips kaydını kullanır, bu yüzden carried() burada da geçerlidir.
// Ölçü yalnızca başparmakla işaret parmağının arasıdır. Öbür parmaklar kıvrık kalsa da o ikisi açılınca ağırlık bırakılır; oyuncular böyle bırakıyor.
import { Game } from './games.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), D3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)), FINGERS = [8, 12, 16, 20], clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// gap: iki parmağın arası, fist: parmak uçlarının bileğe uzaklığı; ikisi de avuç boyuna göredir. Avuç derinlikle ölçülür, el kameraya eğilince kısalmaz.
export function pinchOf({ l }) {
  const palm = Math.max(D3(l[0], l[9]), D3(l[5], l[17]) * 1.3, 1);
  return { palm, gap: D(l[4], l[8]) / palm, fist: FINGERS.reduce((s, k) => s + D3(l[k], l[0]), 0) / 4 / palm, x: (l[4].x + l[8].x) / 2, y: (l[4].y + l[8].y) / 2, turn: Math.atan2(l[9].x - l[0].x, l[0].y - l[9].y) };
}
export const SHUT = .36, OPEN = .62;
// Takip aynı eli iki kez bulabilir; ikincisi ikinci bir ağırlık almasın. Bir şey tutan el önce gelir.
export const single = (hands, held) => [...hands].sort((a, b) => held(b) - held(a)).filter((h, i, all) => !all.slice(0, i).some(o => D(o.l[9], h.l[9]) < Math.max(o.hs, h.hs) * .8));
// Elin tutuşu: s bir önceki kareden kalan durum, p pinchOf ölçüsü. Eğik duran elde parmaklar tam birleşmez; hızlı kapanış ve yumruk da tutma sayılır.
export function squeeze(s, p, dt) {
  const was = s.shut; s.high = Math.max(p.gap, s.high - dt * 1.2);
  s.shut = was ? p.gap < OPEN : p.gap < SHUT || p.gap < .55 && (p.fist < 1.02 || s.high - p.gap > .4); s.since = s.shut && !was ? 0 : s.since + dt; return was;
}
// Tutan parmaklar açıldı mı? Tutuş sıkıysa açılma daha erken anlaşılır. Tek karelik titreme parçayı düşürmez.
export function letsGo(q, p, dt) {
  q.low = Math.min(p.gap, q.low + dt * .15); if (p.gap <= Math.max(OPEN, Math.min(q.low + .28, .8))) { q.open = q.frames = 0; return false; }
  q.open += dt; q.frames++; return q.frames > 1 && q.open > .07;
}
const turnBy = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

Object.assign(Game.prototype, {
  // zone(x, y): orada bırakılırsa bir yere konur mu? Açık elle bekleyerek taşıyan oyuncu yalnızca orada bırakır.
  // Döndürdüğü: { out: bırakılanlar [{ thing, x, y }], over: parmakların altındaki boş parçalar, free: hiçbir şey tutmayan eller [{ id, shut, fresh, x, y }] }.
  grab(dt, hands, things, zone) {
    const { U } = this, G = this.grips ||= new Map(), M = this.pinch_ ||= new Map(), out = [], over = [], free = [], gripOf = id => [...G].find(([, q]) => q.id === id);
    const under = (p, pad) => things.filter(t => !t.fixed && !G.has(t) && D(t, p) < t.r + pad).sort((a, b) => D(a, p) - (a.z || 0) * .2 - D(b, p) + (b.z || 0) * .2)[0];
    const take = (t, h, by, p) => { G.set(t, { id: h.id, by, x0: p.x, y0: p.y, dx: t.x - p.x, dy: t.y - p.y, size0: p.palm, size: p.palm, turn0: p.turn, turn: 0, low: p.gap, open: 0, frames: 0, lost: 0, still: 0, far: false, at: { x: p.x, y: p.y }, safe: { x: p.x, y: p.y }, near: 1, age: 0 }); this.idle = 0; this.say('tick'); };
    const drop = (t, q) => { G.delete(t); out.push({ thing: t, ...q.safe }); };
    for (const t of G.keys()) if (!things.includes(t) || t.fixed) G.delete(t);
    for (const id of M.keys()) if (!hands.some(h => h.id === id)) M.delete(id);
    const seen = new Set(), live = single(hands.filter(h => !h.lost), h => gripOf(h.id) ? 1 : 0);

    for (const h of live) {
      const p = pinchOf(h), s = M.get(h.id) || { shut: false, since: 9, high: p.gap, on: null, dwell: 0, block: false, at: { x: p.x, y: p.y } }; M.set(h.id, s);
      const was = squeeze(s, p, dt); let g = gripOf(h.id);
      // El bir an kaybolup başka yerde bulununca ağırlık elden düşmez.
      if (!g) { g = [...G].find(([, q]) => q.lost > 0 && !hands.some(o => o.id === q.id && !o.lost) && D(q.last || q.at, p) < U * .45); if (g) g[1].id = h.id; }
      if (!g) {
        const t = under(p, U * .03 + h.hs * .22); if (t) over.push(t); free.push({ id: h.id, shut: s.shut, fresh: s.shut && !was, x: p.x, y: p.y, near: !!t });
        if (!t) { s.on = null; s.dwell = 0; s.block = false; continue; }
        if (t !== s.on || D(p, s.at) > U * .05) { s.on = t; s.dwell = 0; s.at = { x: p.x, y: p.y }; } else s.dwell += dt;
        if (!s.shut && was) s.block = false;
        // Kapalı gelen el de ağırlığın üstünde kısa bir an durunca alır.
        if (s.shut && (s.since < .35 || s.dwell > .2)) { take(t, h, 'shut', p); seen.add(h.id); } else if (!s.shut && !s.block && s.dwell > 1.1) { s.dwell = 0; take(t, h, 'rest', p); seen.add(h.id); }
        continue;
      }
      const [t, q] = g; seen.add(h.id); q.lost = 0; q.age += dt; q.last = { x: p.x, y: p.y }; this.idle = 0; if (D(p, { x: q.x0, y: q.y0 }) > Math.max(t.r, U * .05)) q.far = true;
      const letGo = () => { s.block = true; s.dwell = 0; s.on = null; drop(t, q); };
      if (q.by === 'rest') {
        q.safe = { x: p.x, y: p.y }; if (p.gap < SHUT) { q.by = 'shut'; q.low = p.gap; } if (D(p, q.at) > U * .05) { q.at = { x: p.x, y: p.y }; q.still = 0; } else q.still += dt;
        if (q.far && q.still > (zone(p.x, p.y) ? .45 : 1.3)) { letGo(); continue; }
      } else {
        if (letsGo(q, p, dt)) { letGo(); continue; }
        // Açılan parmaklar ağırlığı yana itmesin: bırakılan yer, parmaklar açılmadan önceki yerdir.
        if (p.gap < q.low + .25) q.safe = { x: p.x, y: p.y };
      }
      // El kameraya yaklaşınca ağırlık da yaklaşır, el dönünce ağırlık da döner.
      const k = 1 - Math.exp(-dt * 22), slow = 1 - Math.exp(-dt * 7), pull = Math.exp(-q.age * 9); q.size += (p.palm - q.size) * slow; q.near = clamp(q.size / q.size0, .84, 1.7); q.turn += (clamp(turnBy(p.turn, q.turn0), -1, 1) - q.turn) * slow;
      t.x += (p.x + q.dx * pull - t.x) * k; t.y += (p.y + t.r * .5 * (1 - pull) + q.dy * pull - t.y) * k;
    }
    // Kadrajdan çıkan el ağırlığı bir süre havada tutar; sonra ağırlık o yere bırakılmış sayılır.
    for (const [t, q] of [...G]) if (!seen.has(q.id) && (q.lost += dt) > .9) drop(t, q);
    const home = 1 - Math.exp(-dt * 9); for (const t of things) if (!G.has(t)) { t.x += (t.hx - t.x) * home; t.y += (t.hy - t.y) * home; }
    return { out, over, free };
  },
});
