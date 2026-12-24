// Sihirli fener: gece ormanında el bir fener olur, çalıların arkasına saklanan hayvanlar ışıkla bulunur.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .8, PICK = .5, NIGHTS = 5, SPOTS = 10, STARTLE = .3;
// Fenerin renkleri. Renkli sürümde hayvan yalnızca kendi renginde görünür, öteki ışıkta kapkara kalır.
export const LIGHTS = [['#ff4a4a', 'daire'], ['#3fdc5a', 'kare'], ['#4a8dff', 'ucgen']];
const WILD = ['h-ayi', 'h-tilki', 'h-tavsan', 'h-kurbaga', 'h-kus', 'h-fare', 'h-tirtil', 'h-yilan'];
// power: pilin süresi (saniye). shy: ürkek hayvanın ilk çıktığı gece; ışığı görünce bir kez başka yere kaçar.
export const RULES = { kolay: { n: [3, 4, 5, 6, 7], power: 60, shy: 2 }, renk: { n: [3, 4, 5, 6, 7], power: 80, shy: 2, colors: true } };
GAMES.push({ id: 'lamp', icon: 'fener', art: WILD, behind: true, modes: [{ id: 'kolay', stars: [6, 10, 14] }, { id: 'renk', stars: [6, 10, 14] }] });
SPRITES.push('fener');

Object.assign(Game.prototype, {
  lampPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, colors = RULES[this.mode.id].colors, top = wide ? H * .29 : U * (slim ? .61 : .52), end = wide ? H * .875 : H - U * (slim ? .3 : .25), all = end - top;
    const cols = wide ? 5 : slim ? 2 : 4, rows = wide ? 2 : slim ? 5 : 3, bar = colors ? wide ? W * .13 : all * (slim ? .15 : .23) : 0, x0 = W * .03, fw = (wide ? W * .89 - bar : W) - x0 * 2 + (wide ? x0 : 0), fh = wide ? all : all - bar, cw = fw / cols, ch = fh / rows, r = Math.min(cw * .42, ch * .46);
    // Telefonda ikişerli sıralar yana kayar, tablette 3-4-3 dizilir; orman ızgara gibi durmaz.
    const at = i => { if (cols === 4) { const q = i < 3 ? 0 : i < 7 ? 1 : 2, c = i - [0, 3, 7][q], n = q === 1 ? 4 : 3; return { x: W / 2 + (c - (n - 1) / 2) * cw, y: top + (q + .5) * ch }; } const c = i % cols, q = i / cols | 0; return { x: x0 + (c + .5) * cw + (wide ? 0 : (q % 2 ? 1 : -1) * cw * .06), y: top + (q + .5) * ch + (wide ? (c % 2 ? 1 : -1) * ch * .03 : 0) }; };
    const lamps = !colors ? [] : LIGHTS.map((_, i) => wide ? { x: x0 + fw + bar * .5, y: top + (i + .5) * all / 3, r: Math.min(bar * .44, all / 6 * .88) } : { x: W * (.5 + (i - 1) * .28), y: end - bar * .48, r: Math.min(bar * .46, W * .12) });
    return { top, end, cols, rows, cw, ch, r, at, lamps, beam: Math.max(r * 1.3, U * .17), text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, stars: wide ? { x: W * .36, y: H * .085, r: Math.min(H * .035, W * .02) } : { x: W * .42, y: U * (slim ? .45 : .385), r: U * .032 } };
  },
  // Işığın gidebileceği yerler, sonra renk düğmeleri.
  lampSpots() { const Q = this.lamp_; if (!Q || Q.phase !== 'ara') return []; const P = this.lampPlace(); return [...Array.from({ length: SPOTS }, (_, i) => ({ id: 'y' + i, i, r: P.r, ...P.at(i) })), ...P.lamps.map((l, i) => ({ id: 'f' + i, color: i, ...l }))]; },
  lampDeal() {
    const o = this.lamp_, k = (o?.k ?? -1) + 1, R = RULES[this.mode.id], n = R.n[k], at = mixed([...Array(SPOTS).keys()]), tint = mixed(Array.from({ length: n }, (_, i) => i % LIGHTS.length));
    this.lamp_ = { k, beasts: mixed(WILD).slice(0, n).map((pic, i) => ({ pic, at: at[i], c: R.colors ? tint[i] : -1, shy: k >= R.shy && i === 0, lit: 0, seen: false, run: 9, found: 0 })), props: mixed([0, 1, 2, 3, 4, 0, 1, 2, 3, 4]), light: o?.light || { x: .5, y: .5 }, color: o?.color ?? 0, power: 1, phase: 'ara', t: 0, dark: o ? 0 : 1, hold: {}, locks: [], over: false };
  },
  lampLeft() { return this.lamp_.beasts.filter(b => !b.found).length; },
  lampStars() { const p = this.lamp_.power; return p > .5 ? 3 : p > .2 ? 2 : 1; },
  lampRay() { const Q = this.lamp_, P = this.lampPlace(); return { x: Q.light.x * this.W, y: Q.light.y * this.H, r: P.beam * (Q.power > 0 ? 1 : .8) }; },
  lamp(dt, hands) {
    this.stars = this.mode.stars; if (!this.lamp_) this.lampDeal(); const Q = this.lamp_, R = RULES[this.mode.id]; Q.t += dt; for (const b of Q.beasts) b.run += dt;
    if (Q.phase === 'sabah') { Q.dark = Math.max(0, Q.dark - dt * 1.2); if (Q.t > 3.2) { if (Q.k >= NIGHTS - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.lampDeal(); } return; }
    Q.dark = Math.min(1, Q.dark + dt * 1.6); if (Q.t < .7) return; Q.power = Math.max(0, Q.power - dt / R.power);
    const seen = hands.filter(h => !h.lost), P = this.lampPlace(), over = (h, l) => Math.hypot(h.l[8].x - l.x, h.l[8].y - l.y) < l.r * 1.05; Q.locks = Q.locks.filter(l => seen.some(h => over(h, l)));
    // Renk düğmesinin üstündeki parmak feneri oraya götürmez.
    let onLamp = false; for (const l of this.lampSpots().filter(s => s.color != null)) { const on = seen.some(h => over(h, l)); onLamp ||= on; if (!on || Q.locks.some(o => o.id === l.id) || this.touch && !seen.some(h => h.tap && over(h, l))) { if (!on) Q.hold[l.id] = 0; continue; } Q.hold[l.id] = this.touch ? 1 : (Q.hold[l.id] || 0) + dt / PICK; if (Q.hold[l.id] < 1) continue; Q.hold[l.id] = 0; Q.locks.push(l); if (Q.color !== l.color) { Q.color = l.color; for (const b of Q.beasts) b.lit = 0; this.chime(l.color * 4, .5); } }
    const h = seen.find(h => !P.lamps.some(l => over(h, l))); if (h) { const k = h.tap || h.fresh ? 1 : 1 - Math.exp(-dt * 16); Q.light.x += (h.l[8].x / this.W - Q.light.x) * k; Q.light.y += (h.l[8].y / this.H - Q.light.y) * k; }
    // Kamerada el kaybolunca ışık yerinde kalır ama hayvan bulunmaz.
    const ray = this.lampRay(), works = this.touch || !!h || onLamp;
    for (const b of Q.beasts) {
      if (b.found || b.run < .7) continue; const p = P.at(b.at), d = Math.hypot(ray.x - p.x, ray.y - p.y), on = works && d < ray.r * .85 && (b.c < 0 || b.c === Q.color); if (!on) { b.lit = Math.max(0, b.lit - dt * 1.5); continue; } b.lit += dt;
      if (b.shy && b.lit > STARTLE) { const free = mixed([...Array(SPOTS).keys()].filter(i => !Q.beasts.some(o => o.at === i) && Math.hypot(P.at(i).x - ray.x, P.at(i).y - ray.y) > ray.r * 1.2)); b.shy = false; if (free.length) { b.from = b.at; b.at = free[0]; b.lit = 0; b.run = 0; b.ran = true; this.say('bounce', .6); continue; } }
      if (b.lit >= HOLD) { b.found = this.clock || 1e-6; const m = this.mode.id === 'renk' ? LIGHTS[b.c][0] : '#ffe14d'; this.burst(p.x, p.y, m, 20); this.chime((Q.beasts.length - this.lampLeft()) * 2 + 2, .55); if (!this.lampLeft()) this.lampDawn(); }
    }
  },
  lampDawn() { const Q = this.lamp_, n = this.lampStars(); Q.won = n; Q.phase = 'sabah'; Q.t = 0; Q.hold = {}; this.say('star'); this.gain(n, this.W / 2, this.H * .5); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; },
  // Işığın altında kapkara kalan hayvan varsa renk değiştirmek gerekir.
  lampBlack() { const Q = this.lamp_, P = this.lampPlace(), ray = this.lampRay(); return Q.beasts.some(b => !b.found && b.run > .7 && b.c >= 0 && b.c !== Q.color && Math.hypot(ray.x - P.at(b.at).x, ray.y - P.at(b.at).y) < ray.r * .85); },
  lampWord() { const Q = this.lamp_, w = T.lampWords; return Q.phase === 'sabah' ? w[3] : this.lampBlack() ? w[1] : Q.beasts.some(b => b.ran && b.run < 1.8) ? w[2] : w[0].replace('{n}', this.lampLeft()); },

  // ---- çizim
  lampDraw(x) {
    const Q = this.lamp_; if (!Q || this.over) return; const { U, W, H } = this, P = this.lampPlace(), t = this.clock, cam = !this.touch, dawn = Q.phase === 'sabah', ray = this.lampRay(), colors = RULES[this.mode.id].colors, hue = colors ? LIGHTS[Q.color][0] : null, S = P.r * 2;
    const fit = (s, X, Y, z, w) => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = '#fff'; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; const C = this.lampWood(P, W, H); x.globalAlpha = cam ? .72 : 1; x.drawImage(C.back, 0, 0, W, H); x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el hayvanların arkasında
    if (hue && !dawn) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = hue; x.beginPath(); x.arc(ray.x, ray.y, ray.r * 1.1, 0, TAU); x.fill(); x.restore(); }
    // Hayvan çalının arkasından başını uzatır; bulununca bütünüyle çıkar. Işıktan uzakta hiç çizilmez, yoksa parlak ekranda karanlıkta da seçilir.
    Q.beasts.forEach((b, i) => { const p = P.at(b.at), up = b.found ? clamp((t - b.found) * 3, 0, 1) : 0, s = S * (.8 + .18 * up), wob = b.lit > 0 && !b.found ? Math.sin(t * 30) * .05 : Math.sin(t * 2 + i) * .03, hop = b.found ? Math.abs(Math.sin(t * 5 + i)) * P.r * .1 : 0; if (b.run < .7) return; const near = dawn || b.found ? 1 : clamp((ray.r * 1.3 - Math.hypot(p.x - ray.x, p.y - ray.y)) / (ray.r * .3), 0, 1); if (!near) return; x.save(); x.globalAlpha = near; x.translate(p.x, p.y - P.r * (.12 + .06 * up) - hop); x.rotate(wob); x.drawImage(b.c < 0 || dawn ? sticker(b.pic) : this.lampTint(b.pic, b.found || b.c === Q.color ? LIGHTS[b.c][0] : '#05030c'), -s / 2, -s / 2, s, s); x.restore(); });
    Q.props.forEach((k, i) => { const p = P.at(i), gone = Q.beasts.some(b => b.found && b.at === i), shake = Q.beasts.some(b => b.run < .7 && (b.from === i || b.at === i)) ? Math.sin(t * 40) * P.r * .04 : 0; x.drawImage(C.props[k], p.x - S * .62 + shake, p.y - S * .62 + (gone ? P.r * .3 : 0), S * 1.24, S * 1.24); });
    if (hue && !dawn) { x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = .55; x.fillStyle = hue; x.beginPath(); x.arc(ray.x, ray.y, ray.r * 1.1, 0, TAU); x.fill(); x.restore(); }
    this.lampNight(x, P, ray, cam);
    if (!dawn) {
      // Karanlıkta ara sıra parlayan gözler nereye bakılacağını sezdirir.
      Q.beasts.forEach((b, i) => { if (b.found) return; if (b.run < .7) { const u = b.run / .7, a = P.at(b.from), c = P.at(b.at); eyes(x, a.x + (c.x - a.x) * u, a.y + (c.y - a.y) * u - Math.abs(Math.sin(u * Math.PI * 3)) * P.r * .5, P.r * .1, 1); return; } const u = (t * .23 + i * .37) % 1, p = P.at(b.at); if (u < .22 && Math.hypot(p.x - ray.x, p.y - ray.y) > ray.r) eyes(x, p.x, p.y - P.r * .3, P.r * .09, Math.min(1, u * 12, (.22 - u) * 12)); });
      for (let i = 0; i < 7; i++) { const a = t * .3 + i * 2.1, X = W * (.5 + .46 * Math.sin(a + i)), Y = (P.top + P.end) / 2 + (P.end - P.top) * .46 * Math.sin(a * 1.3 + i * 3), q = .5 + .5 * Math.sin(t * 3 + i * 2); x.globalAlpha = .75 * q; x.fillStyle = '#e8ff7a'; x.beginPath(); x.arc(X, Y, U * .005, 0, TAU); x.fill(); } x.globalAlpha = 1;
      x.beginPath(); x.arc(ray.x, ray.y, ray.r, 0, TAU); x.strokeStyle = (hue || '#ffe9a0') + '90'; x.lineWidth = U * .008; x.stroke();
      for (const b of Q.beasts) if (!b.found && b.lit > .04) { const p = P.at(b.at); for (const [c, w] of [[INK, .024], ['#ffe14d', .014]]) { x.beginPath(); x.arc(p.x, p.y, P.r * .92, -TAU / 4, -TAU / 4 + TAU * clamp(b.lit / HOLD, 0, 1)); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
      P.lamps.forEach((l, i) => { const on = Q.color === i, [c, m] = LIGHTS[i], r = l.r * (on ? 1 : .86); x.beginPath(); x.arc(l.x, l.y, r, 0, TAU); x.fillStyle = on ? c : '#2b2447'; x.fill(); x.strokeStyle = on ? '#fff' : c; x.lineWidth = U * .01; x.stroke(); mark(x, m, l.x, l.y, r * .46, on ? '#fff' : c); const h = Q.hold['f' + i] || 0; if (h > .03 && cam) { x.beginPath(); x.arc(l.x, l.y, r * 1.02, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ffe14d'; x.lineWidth = U * .016; x.stroke(); } });
    }
    const Tx = P.text; fit(this.lampWord(), Tx.x, Tx.y, Tx.z, Tx.w); const n = dawn ? Q.won : this.lampStars(), St = P.stars; for (let i = 0; i < 3; i++) mark(x, 'yildiz', St.x + (i - 1) * St.r * 2.5, St.y, St.r * (dawn && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffe14d' : '#ffffff60');
    const bx = St.x + St.r * 4.6, bw = St.r * 4.6, bh = St.r * 1.5, p = Q.power; x.beginPath(); x.roundRect(bx, St.y - bh / 2, bw, bh, bh * .3); x.fillStyle = '#1c1430c0'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke(); x.beginPath(); x.roundRect(bx + bw + U * .003, St.y - bh * .22, bh * .22, bh * .44, bh * .1); x.fillStyle = '#fff'; x.fill(); if (p > .01) { x.beginPath(); x.roundRect(bx + bh * .16, St.y - bh * .34, (bw - bh * .32) * p, bh * .68, bh * .18); x.fillStyle = p > .5 ? '#4fdc5f' : p > .2 ? '#ffc21f' : '#ff4d5e'; x.fill(); } x.restore();
  },
  // Gece örtüsü: ışığın, bulunan hayvanların ve renk düğmelerinin olduğu yer açık kalır.
  lampNight(x, P, ray, cam) {
    const Q = this.lamp_; if (Q.dark <= 0) return; const { W, H } = this, k = .25, c = this.lampDark ||= document.createElement('canvas'), w = Math.ceil(W * k), h = Math.ceil(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const y = c.getContext('2d'); y.globalCompositeOperation = 'copy'; y.fillStyle = cam ? '#090620e0' : '#090620f2'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'destination-out';
    const hole = (X, Y, r, a) => { const g = y.createRadialGradient(X * k, Y * k, r * k * .55, X * k, Y * k, r * k); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect((X - r) * k, (Y - r) * k, r * 2 * k, r * 2 * k); }; if (Q.phase === 'ara') hole(ray.x, ray.y, ray.r * 1.08, 1); for (const b of Q.beasts) if (b.found) { const p = P.at(b.at); hole(p.x, p.y, P.r * 1.15, .8); }
    x.globalAlpha = Q.dark; x.drawImage(c, 0, 0, W, H); x.globalAlpha = 1;
  },
  // Renkli ışıkta hayvan tek renge boyanır; yanlış ışıkta kapkaradır.
  lampTint(pic, color) { const key = pic + color, C = this.lampTints ||= {}; if (C[key]) return C[key]; const img = sprite(pic), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 300; x.drawImage(img, 0, 0, 300, 300); if (color === '#05030c') { x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, 300, 300); } else { x.globalCompositeOperation = 'color'; x.fillStyle = color; x.fillRect(0, 0, 300, 300); x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0, 300, 300); } if (img.naturalWidth) C[key] = c; return c; },
  // Orman ve saklanma yerleri ekran başına bir kez çizilir.
  lampWood(P, W, H) {
    const key = [W, H, this.mode.id].join(); if (this.lampBase?.key === key) return this.lampBase; const back = document.createElement('canvas'); back.width = W; back.height = H; wood(back.getContext('2d'), W, H, P); const N = Math.max(120, Math.min(420, P.r * 2.6 | 0));
    return this.lampBase = { key, back, props: [0, 1, 2, 3, 4].map(k => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.scale(N / 200, N / 200); x.lineJoin = x.lineCap = 'round'; cover(x, k); return c; }) };
  },
  // Işığın merkezi parmağın ucundadır.
  lampFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
const spread = i => { const v = Math.sin(i * 91.7 + 47.3) * 24634.6345; return v - Math.floor(v); };
function wood(x, W, H, P) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fd0f5'); g.addColorStop(.3, '#c9f0d8'); g.addColorStop(.34, '#8fcf6a'); g.addColorStop(1, '#4f9a45'); x.fillStyle = g; x.fillRect(0, 0, W, H); const base = H * .34;
  for (let i = 0; i < 14; i++) { const X = (i + spread(i)) / 14 * W, w = W * (.012 + spread(i + 20) * .012) + 6, y = base + spread(i + 40) * H * .05; x.fillStyle = '#7a5232'; x.fillRect(X - w / 2, 0, w, y); x.fillStyle = i % 2 ? '#3f8f45' : '#57a850'; for (let j = 0; j < 3; j++) { x.beginPath(); x.ellipse(X + (j - 1) * w * 3, H * (.03 + spread(i * 3 + j) * .13), w * 4.4, H * .075, 0, 0, TAU); x.fill(); } }
  for (let q = 0; q < P.rows; q++) { const y = P.top + (q + 1) * P.ch - P.r * .12; x.fillStyle = q % 2 ? '#3d8339' : '#46923f'; x.beginPath(); x.moveTo(0, y + P.r * .3); for (let i = 0; i <= 16; i++) x.lineTo(i / 16 * W, y - P.r * .24 + Math.sin(i * 1.3 + q * 2) * P.r * .06); x.lineTo(W, y + P.r * .3); x.fill(); }
  for (let i = 0; i < 46; i++) { const X = spread(i + 60) * W, Y = P.top + spread(i + 110) * (H - P.top), r = 3 + spread(i) * 4; if (i % 3) { x.strokeStyle = '#2f7a35'; x.lineWidth = 2.5; x.beginPath(); for (const d of [-1, 0, 1]) { x.moveTo(X, Y); x.lineTo(X + d * r, Y - r * 2.4); } x.stroke(); } else { x.fillStyle = ['#ff9ac0', '#ffe14d', '#ffffff'][i % 9 / 3 | 0]; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(X + Math.cos(j * 1.257) * r, Y + Math.sin(j * 1.257) * r, r * .6, 0, TAU); x.fill(); } } }
}
// Saklanma yerleri, 200'lük karede; üst yarısı boş kalır ki hayvanın başı görünsün.
function cover(x, k) {
  x.strokeStyle = INK; x.lineWidth = 4; const blob = (c, a) => { x.beginPath(); for (const [X, Y, r] of a) { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, TAU); } x.stroke(); x.fillStyle = c; x.fill(); };
  if (k === 0) { blob('#2f8f3f', [[52, 150, 28], [86, 134, 30], [122, 136, 30], [152, 152, 26], [100, 158, 34]]); x.fillStyle = '#5fc45a'; for (const [X, Y] of [[60, 140], [92, 124], [128, 128], [108, 152], [148, 146]]) { x.beginPath(); x.ellipse(X, Y, 11, 7, -.5, 0, TAU); x.fill(); } x.fillStyle = '#ff4d6a'; for (const [X, Y] of [[74, 156], [118, 144], [140, 164], [96, 142]]) { x.beginPath(); x.arc(X, Y, 5, 0, TAU); x.fill(); } }
  else if (k === 1) { x.beginPath(); x.moveTo(28, 178); x.quadraticCurveTo(26, 132, 62, 122); x.quadraticCurveTo(96, 104, 134, 120); x.quadraticCurveTo(176, 134, 172, 178); x.closePath(); x.fillStyle = '#8f97ab'; x.fill(); x.stroke(); x.beginPath(); x.moveTo(46, 148); x.quadraticCurveTo(70, 124, 104, 122); x.strokeStyle = '#d5dbe8'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#5da84f'; x.beginPath(); x.ellipse(136, 172, 30, 9, 0, 0, TAU); x.fill(); }
  else if (k === 2) { x.beginPath(); x.roundRect(46, 120, 108, 60, 12); x.fillStyle = '#8a5a34'; x.fill(); x.stroke(); x.beginPath(); x.ellipse(100, 122, 54, 15, 0, 0, TAU); x.fillStyle = '#e0b27c'; x.fill(); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#a86f3c'; for (const r of [.7, .4]) { x.beginPath(); x.ellipse(100, 122, 54 * r, 15 * r, 0, 0, TAU); x.stroke(); } x.beginPath(); x.moveTo(70, 146); x.lineTo(70, 172); x.moveTo(98, 150); x.lineTo(98, 174); x.moveTo(128, 144); x.lineTo(128, 170); x.stroke(); }
  else if (k === 3) { for (const [X, s] of [[62, .8], [122, 1.05]]) { x.beginPath(); x.roundRect(X - 13 * s, 178 - 46 * s, 26 * s, 46 * s, 8); x.fillStyle = '#fff3dc'; x.fill(); x.stroke(); x.beginPath(); x.moveTo(X - 42 * s, 178 - 38 * s); x.quadraticCurveTo(X, 178 - 104 * s, X + 42 * s, 178 - 38 * s); x.closePath(); x.fillStyle = '#e8413c'; x.fill(); x.stroke(); x.fillStyle = '#fff'; for (const [a, b, r] of [[-18, -48, 6], [4, -58, 7], [22, -46, 5]]) { x.beginPath(); x.arc(X + a * s, 178 + b * s, r * s, 0, TAU); x.fill(); } } }
  else for (let i = 0; i < 13; i++) { const X = 34 + i * 11, h = 44 + (i * 37 % 24), d = (i - 6) * 1.6; x.beginPath(); x.moveTo(X - 9, 180); x.quadraticCurveTo(X - 4 + d, 180 - h * .6, X + d * 2, 180 - h); x.quadraticCurveTo(X + 7 + d, 180 - h * .5, X + 9, 180); x.closePath(); x.fillStyle = i % 2 ? '#4fb24a' : '#74cf5c'; x.fill(); x.lineWidth = 3; x.stroke(); }
}
function eyes(x, X, Y, r, a) { x.save(); x.globalAlpha = a; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(X + s * r * 1.5, Y, r, r * 1.15, 0, 0, TAU); x.fillStyle = '#f6ff8a'; x.fill(); x.beginPath(); x.ellipse(X + s * r * 1.5, Y, r * .32, r * .85, 0, 0, TAU); x.fillStyle = '#12102a'; x.fill(); } x.restore(); }
function mark(x, kind, X, Y, r, c) { x.beginPath(); if (kind === 'daire') x.arc(X, Y, r, 0, TAU); else if (kind === 'kare') x.rect(X - r * .88, Y - r * .88, r * 1.76, r * 1.76); else if (kind === 'ucgen') { x.moveTo(X, Y - r); x.lineTo(X + r, Y + r * .8); x.lineTo(X - r, Y + r * .8); } else for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
