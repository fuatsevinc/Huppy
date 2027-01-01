// Kamerasız oyunda baş parmakla kullanılan yön kolu ve karşısındaki iş düğmesi. Yön verilen her oyun kullanabilir: STICK listesine oyunun kimliği eklenir.
// Kol alt köşededir (çoğu oyunda sol), ama parmak o köşede nereye basarsa ortası oraya gelir; parmak uzaklaşınca arkasından sürüklenir, böylece ters yöne dönmek hep kısa bir harekettir.
// Oyuna g.arrow olarak birim yön verir; bu, ok tuşlarının verdiği yönle aynıdır. Ekranın kalanına dokunmak eskisi gibi çalışır. Farede kol yoktur.
export const STICK = new Set(['den', 'surf', 'snake', 'hilltop', 'caravan', 'warden']);
// Ortak alanlarda (arena) kol her oyunda vardır.
export const sticks = (id, mode) => STICK.has(id) || mode === 'arena';
const TAU = Math.PI * 2, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Kolu sağda olan oyunlar (Robot Konvoyu: oyuncudan gelen istek, HUP-416). Düğme o zaman soldadır.
export const RIGHT = new Set(['snake']);
// Duran kolun ve karşısındaki düğmenin yeri. Kayıt düğmesi ikisinin arasındadır (Player.astro, .kol).
export const stickPlace = ({ id, U, W, H }) => { const tall = H > W, x = U * (tall ? .21 : .27); return { x: RIGHT.has(id) ? W - x : x, y: H - U * (tall ? .4 : .22), r: U * (tall ? .15 : .16) }; };
export const actPlace = g => { const s = stickPlace(g), r = g.U * (g.H > g.W ? .115 : .12); return { x: g.W - s.x, y: s.y, r }; };

// Kolun köşesi: parmak burada nereye basarsa kolun ortası oraya gelir.
const corner = (p, g) => { const tall = g.H > g.W; return (RIGHT.has(g.id) ? g.W - p.x : p.x) < g.W * (tall ? .5 : .42) && p.y > g.H * (tall ? .62 : .5); };

export class Stick {
  constructor(finger = !!globalThis.matchMedia?.('(pointer: coarse)').matches) { this.finger = finger; this.clear(); }
  clear() { this.id = null; this.base = null; this.knob = null; this.dir = null; }
  // act bir düğme listesiyse ({ x, y, r, id }) sonuçtaki acts, bu karede basılan ve basılı duran düğmeleri verir: [kimlik, yeni mi].
  // Bir karedeki parmaklar. Kolu ya da düğmeyi tutan parmaklar öbürlerinden ayrılır: rest oyunun kendi dokunuşudur, act düğme basılı demektir.
  feed(points, g, act = false) {
    const R = stickPlace(g), B = actPlace(g), rest = [], acts = [], many = Array.isArray(act); let push = false, held = null, tap = null;
    for (const [id, p] of points) {
      if (p.mouse) continue; this.finger = true; const from = { x: p.x0, y: p.y0 };
      // Görev, parmağın ilk bastığı yere göre bir kez verilir; parmak sonra nereye kayarsa kaysın değişmez.
      if (p.fresh) p.key = many ? act.map(b => ({ b, d: D(from, b) / b.r })).filter(o => o.d < 1.3).sort((a, b) => a.d - b.d)[0]?.b.id : null; if (p.fresh) p.job = many ? p.key ? 'düğme' : corner(from, g) && (this.id == null || this.id === id) ? 'kol' : '' : act && D(from, B) < B.r * 1.6 ? 'düğme' : corner(from, g) && (this.id == null || this.id === id) ? 'kol' : '';
      if (p.job === 'düğme') { push ||= p.on || p.fresh; if (p.key && (p.on || p.fresh)) acts.push([p.key, !!p.fresh]); continue; } if (p.job !== 'kol') { rest.push(p); continue; }
      if (p.fresh) { this.id = id; this.base = D(from, R) < R.r * 1.15 ? { x: R.x, y: R.y } : from; this.dir = null; }
      if (this.id !== id) continue; if (p.on) held = p; else if (p.tapped && !this.dir) tap = { x: p.x, y: p.y };
    }
    if (held) {
      const b = this.base, d = D(held, b), dx = held.x - b.x, dy = held.y - b.y; if (d > R.r * .2) { this.dir = { x: dx / d, y: dy / d }; this.force = Math.min(1, .3 + .75 * d / R.r); }
      if (d > R.r) { b.x += dx / d * (d - R.r); b.y += dy / d * (d - R.r); } this.knob = { x: held.x, y: held.y };
    } else this.clear();
    return { dir: this.dir, push, tap, rest, acts, force: this.force };
  }
  draw(x, g) {
    if (!this.finger) return; const P = stickPlace(g), b = this.base || P, k = this.knob || b, r = P.r, on = !!this.base; x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha *= on ? .95 : .7;
    x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fillStyle = '#0d0a1659'; x.fill(); x.lineWidth = r * .06; x.strokeStyle = '#fff'; x.stroke();
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4, near = on && this.dir && Math.cos(a) * this.dir.x + Math.sin(a) * this.dir.y > .7; x.save(); x.translate(b.x, b.y); x.rotate(a); x.beginPath(); x.moveTo(r * .7, -r * .13); x.lineTo(r * .84, 0); x.lineTo(r * .7, r * .13); x.lineWidth = r * .08; x.strokeStyle = near ? '#ffcb2e' : '#fff'; x.stroke(); x.restore(); }
    x.beginPath(); x.arc(k.x, k.y, r * .44, 0, TAU); x.fillStyle = on ? '#ffcb2e' : '#fff'; x.fill(); x.lineWidth = r * .05; x.strokeStyle = '#1c1430'; x.stroke(); x.restore();
  }
}
