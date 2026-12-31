// Boya bölgesi: maskot kocaman bir tuvalin üstünde rulosuyla boya sürer. Kendi renginden çıkınca arkasında ıslak bir çizgi bırakır; kendi rengine dönünce çizginin içi boyanır.
// Klasik: üç can. Rakip robot, kapanmamış çizginin üstünden geçerse bir can gider; oyuncu da rakibin çizgisini keserse onun boyası silinir. Tuvalin GOAL kadarı boyanınca yeni tuvale geçilir.
// Süreli: 90 saniye, çizgi silinince can gitmez. Sakin: rakipler çizgiye dokunmaz.
// Dünya: x sağa, z oyuncuya doğru; tuvalin ortası (0, 0). Tuval karelere bölünür: own boyanın sahibi, line kapanmamış çizginin sahibi, when boyanın yüzeye çıktığı an. Görüntü area3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer; ikisi de areaCam kamerasını kullanır.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const CELL = .4, NX = 100, NZ = 75, LX = NX * CELL / 2, LZ = NZ * CELL / 2, FOV = 30, TILT = 57 * Math.PI / 180, BRUSH = .8, HOME = 2.6, GOAL = .45, PACE = 5.2, WORTH = 15;   // WORTH: bir puan eden kare sayısı
// Sahiplerin rengi: 1 oyuncu, 2 ve sonrası rakipler.
export const PAINT = ['#ffffff', '#12b9c9', '#ff4d5e', '#ffb31a', '#8a52f0', '#5cc23a', '#ff6fb5', '#2f6fe0', '#a5642f', '#5b6780'];   // son dördü yalnızca ortak tuvalde
// foes: rakip sayısı (ilk, tuval başına artış, en çok); quick: hızları; bold: oyuncunun çizgisini kovalama isteği; reach: ne kadar uzağa çıktıkları.
export const RULES = { klasik: { foes: [2, 1, 4], quick: 3.3, bold: .35, reach: 4.5 }, sure: { foes: [2, .5, 3], quick: 3.3, bold: .30, reach: 4.5, free: true }, sakin: { foes: [1, .5, 2], quick: 2.4, bold: 0, reach: 3.5, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'area', icon: 'boya-robot', lives: 3, plain: true, ownEnd: true, load: root => import('./area3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [80, 250, 600] }, { id: 'sure', how: 'areaRush', def: { lives: 0, time: 90 }, stars: [80, 200, 330] }, { id: 'sakin', how: 'areaCalm', def: { lives: 0, time: 90, calm: true }, stars: [100, 220, 320] }, { id: 'arena', stars: [60, 200, 450], def: { lives: 3 } }] });   // arena: çevrimiçi ortak tuval, area-arena.js ve net/mural.js
SPRITES.push('boya-robot');
export const cellOf = (x, z) => clamp(Math.floor((z + LZ) / CELL), 0, NZ - 1) * NX + clamp(Math.floor((x + LX) / CELL), 0, NX - 1), midOf = c => ({ x: (c % NX + .5) * CELL - LX, z: (Math.floor(c / NX) + .5) * CELL - LZ });
// Bir dairenin kapladığı kareler.
export function disc(x, z, r, f) { const a = Math.max(0, Math.floor((x - r + LX) / CELL)), b = Math.min(NX - 1, Math.floor((x + r + LX) / CELL)), c = Math.max(0, Math.floor((z - r + LZ) / CELL)), d = Math.min(NZ - 1, Math.floor((z + r + LZ) / CELL)); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const u = (i + .5) * CELL - LX - x, v = (j + .5) * CELL - LZ - z; if (u * u + v * v <= r * r) f(j * NX + i); } }
// Sınırla çevrili kareler: tuvalin kenarından, id'nin boyasına ve çizgisine basmadan ulaşılamayan her yer.
export function closed(own, line, id) {
  const out = new Uint8Array(NX * NZ), s = [], add = c => { if (!out[c] && own[c] !== id && line[c] !== id) { out[c] = 1; s.push(c); } }; for (let i = 0; i < NX; i++) { add(i); add((NZ - 1) * NX + i); } for (let j = 0; j < NZ; j++) { add(j * NX); add(j * NX + NX - 1); }
  while (s.length) { const c = s.pop(), i = c % NX; if (i) add(c - 1); if (i < NX - 1) add(c + 1); if (c >= NX) add(c - NX); if (c < NX * (NZ - 1)) add(c + NX); } const L = []; for (let c = 0; c < out.length; c++) if (!out[c] && own[c] !== id) L.push(c); return L;
}
const near = (Q, x, z, f) => { let best = null, d = 1e9; for (let c = 0; c < NX * NZ; c++) { if (!f(c)) continue; const u = (c % NX + .5) * CELL - LX - x, v = (Math.floor(c / NX) + .5) * CELL - LZ - z, q = u * u + v * v; if (q < d) { d = q; best = c; } } return best === null ? null : { ...midOf(best), d: Math.sqrt(d) }; };
// Bir boyacının gideceği yer. B onun aklıdır: çıkacağı yolun köşeleri. Hem rakipler hem testteki yapay oyuncu kullanır. rnd: 0-1 arası sayı veren işlev.
export function guide(Q, me, B, rnd, { reach = 4.5, bold = 0, care = 3 } = {}) {
  const id = me.id, home = Q.own[cellOf(me.x, me.z)] === id, out = me.trail > 0;
  // Kapanmamış çizgisine yaklaşan biri varsa eve döner.
  if (out) { const danger = Q.men.some(o => o !== me && !(o.gone > 0) && !(Q.calm && o.id > 1) && (me.id === 1 || o.id === 1) && (Math.hypot(o.x - me.x, o.z - me.z) < care || B.path?.some(p => p.past && Math.hypot(o.x - p.x, o.z - p.z) < care * .8))); if (danger || !B.path?.some(p => !p.past)) { B.path = null; const h = near(Q, me.x, me.z, c => Q.own[c] === id); if (h) return { x: h.x + (h.x - me.x) / (h.d || 1) * .7, z: h.z + (h.z - me.z) / (h.d || 1) * .7, back: true }; } }
  // Yakındaki yabancı çizgiyi keser.
  if (bold && (B.brave ?? 0) < bold) { const h = near(Q, me.x, me.z, c => Q.line[c] && Q.line[c] !== id && (id === 1 || Q.line[c] === 1)); if (h && h.d < (id === 1 ? 5 : 6)) return { x: h.x, z: h.z, cut: true }; }
  if (B.path) { const p = B.path.find(p => !p.past); if (p) { if (Math.hypot(p.x - me.x, p.z - me.z) < .5) p.past = true; else return p; } if (!home) return { x: me.x, z: me.z }; B.path = null; }
  // Yeni bir tur: çıkılacak dikdörtgenlerden en çok yeni kare kazandıranı.
  B.brave = rnd(); let best = null; for (let i = 0; i < 12; i++) {
    const a = rnd() * TAU, c = Math.cos(a), s = Math.sin(a), side = (rnd() < .5 ? -1 : 1) * reach * (.8 + .5 * rnd()), start = { x: me.x, z: me.z }; let d = 0; while (d < 30 && Q.own[cellOf(start.x + c * d, start.z + s * d)] === id && Math.abs(start.x + c * d) < LX && Math.abs(start.z + s * d) < LZ) d += .4; const far = d + reach * (.7 + .5 * rnd()), P = (u, v) => ({ x: clamp(start.x + c * u - s * v, -LX + .5, LX - .5), z: clamp(start.z + s * u + c * v, -LZ + .5, LZ - .5) }), A = P(far, 0), D = P(far, side), E = P(Math.max(0, d - 1.2), side); let n = 0; for (let u = 0; u < 4; u++) for (let v = 0; v < 4; v++) { const q = P(d + (far - d) * (u + .5) / 4, side * (v + .5) / 4), k = Q.own[cellOf(q.x, q.z)]; n += k === id ? 0 : k ? 1.15 : 1; } const v = n / (d + 14) * (.8 + .4 * rnd()); if (!best || v > best.v) best = { v, path: [A, D, E] };
  } B.path = best.path.map(p => ({ ...p, past: false })); return B.path[0];
}
const man = (id, x, z, o = {}) => ({ id, x, z, vx: 0, vz: 0, face: 0, step: 0, trail: 0, gone: 0, inv: 0, fast: 0, think: 0, want: null, mind: {}, ...o });
Object.assign(Game.prototype, {
  areaRules() { return RULES[this.mode?.id] || RULES.klasik; },
  areaStart() { const Q = { seed: Math.floor(Math.random() * 900), n: 0, t: 0, level: 0, lost: 0, cut: 0, win: 0, zoom: 0, no: 0 }; this.areaSheet(Q); return Q; },
  areaRnd(Q) { return hash(Q.seed + Q.n++ * 1.37); },
  // Yeni tuval: herkesin yuvarlak bir ev boyası olur.
  areaSheet(Q) {
    const R = this.areaRules(), [a, b, most] = R.foes, N = NX * NZ; Q.no++; Q.win = 0; Q.calm = !!R.calm; Q.own = new Uint8Array(N); Q.line = new Uint8Array(N); Q.when = new Float32Array(N).fill(-9); Q.share = 0; Q.part = 0; Q.look = { x: 0, z: 2 }; Q.me = man(1, 0, 2, { inv: 1.5 }); Q.men = [Q.me]; Q.cells = [];
    const spots = [[-13, -8], [13, -8], [13, 9], [-13, 9]], off = Math.floor(this.areaRnd(Q) * 4); for (let i = 0; i < Math.min(most, Math.floor(a + b * Q.level)); i++) { const [x, z] = spots[(i * 2 + (i > 1 ? 1 : 0) + off) % 4]; Q.men.push(man(i + 2, x, z)); } for (const o of Q.men) this.areaHome(Q, o); while (Q.cells.length < 6) this.areaCell(Q);
  },
  areaHome(Q, o) { disc(o.x, o.z, HOME, c => { if (Q.own[c] === 1 && o.id !== 1) return; Q.own[c] = o.id; Q.when[c] = Q.t; }); this.areaCount(Q); },
  areaCell(Q) { Q.cells.push({ x: (this.areaRnd(Q) - .5) * 2 * (LX - 1.5), z: (this.areaRnd(Q) - .5) * 2 * (LZ - 1.5), born: Q.t }); },
  areaCount(Q) { const n = new Array(7).fill(0); for (const v of Q.own) n[v]++; for (const o of Q.men || []) o.size = n[o.id]; Q.share = n[1] / Q.own.length; },
  // Elin ya da parmağın robota göre yeri: robot o yöne, uzaklık kadar hızlı koşar (touch.js areaPad yazar).
  areaAim(Q, hands) {
    let p = this.areaPad; if (this.touch) { if (!p) return [0, 0]; if (p.dir) { const d = Math.hypot(...p.dir) || 1; return [p.dir[0] / d, p.dir[1] / d]; } } else { const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return [0, 0]; p = h.c; }
    const o = this.areaPoint(Q.me.x, Q.me.z), dx = p.x - o.x, dy = (p.y - o.y) * 1.14, d = Math.hypot(dx, dy), k = clamp((d / Math.min(this.W, this.H) - .03) / .14, 0, 1); return d ? [dx / d * k, dy / d * k] : [0, 0];
  },
  area(dt, hands) {
    if (this.mode?.id === 'arena') { this.mural(dt, hands); return; } const Q = this.area_ ||= this.areaStart(), R = this.areaRules(), me = Q.me; this.stars = this.mode?.stars; if (this.ending > 0) return; Q.t += dt; const h = Math.min(dt, .05); if (Q.win > 0) { Q.win -= dt; if (Q.win <= 0) { Q.level++; this.areaSheet(Q); this.say('go'); return; } }
    const [ax, az] = this.areaAim(Q, hands), rnd = () => this.areaRnd(Q);
    for (const o of Q.men) {
      o.inv = Math.max(0, o.inv - h); o.fast = Math.max(0, o.fast - h); if (o.gone > 0) { o.gone -= h; if (o.gone <= 0) this.areaBack(Q, o); continue; }
      let wx = ax, wz = az, v = PACE * (o.fast > 0 ? 1.35 : 1); if (o.id > 1) { o.think -= h; if (o.think <= 0) { o.think = .16; o.want = guide(Q, o, o.mind, rnd, { reach: R.reach + Q.level * .3, bold: Math.min(.8, R.bold + Q.level * .1), care: 2.6 }); } const w = o.want, d = Math.hypot(w.x - o.x, w.z - o.z); v = R.quick + Math.min(1.2, .22 * Q.level); wx = d > .1 ? (w.x - o.x) / d : 0; wz = d > .1 ? (w.z - o.z) / d : 0; if (Q.win > 0) wx = wz = 0; }
      const k = 1 - Math.exp(-h * 10); o.vx += (wx * v - o.vx) * k; o.vz += (wz * v - o.vz) * k; o.x = clamp(o.x + o.vx * h, -LX + .3, LX - .3); o.z = clamp(o.z + o.vz * h, -LZ + .3, LZ - .3); o.step += Math.hypot(o.vx, o.vz) * h; if (Q.win > 0) continue;
      const c = cellOf(o.x, o.z); if (Q.own[c] === o.id) { if (o.trail > 0) this.areaClose(Q, o); } else disc(o.x, o.z, BRUSH, c => { if (Q.own[c] !== o.id && !Q.line[c]) { Q.line[c] = o.id; o.trail++; } });
    }
    // Çizginin üstünden geçen, sahibini durdurur.
    if (!(Q.win > 0)) for (const o of Q.men) { if (o.gone > 0) continue; const b = Q.line[cellOf(o.x, o.z)]; if (!b || b === o.id) continue; const p = Q.men.find(q => q.id === b); if (!p || p.gone > 0 || p.inv > 0 || Q.calm && p === me) continue; if (p === me) this.areaLost(Q, R, o); else this.areaWipe(Q, p, o); }
    if (!(me.gone > 0)) Q.cells = Q.cells.filter(c => { if (Math.hypot(c.x - me.x, c.z - me.z) > .95) return true; const p = this.areaPoint(c.x, c.z); this.gain(3, p.x, p.y - Math.min(this.W, this.H) * .05); this.say('catch'); me.fast = 3; return false; }); Q.fresh = (Q.fresh || 0) + h; if (Q.fresh > 4) { Q.fresh = 0; if (Q.cells.length < 6) this.areaCell(Q); }
    if (Q.share >= GOAL && !(Q.win > 0) && !(me.gone > 0)) { const p = this.areaPoint(me.x, me.z); Q.win = 2.4; me.inv = 9; this.areaDry(Q, me); this.gain(20, p.x, p.y - Math.min(this.W, this.H) * .18); this.say('cheer'); this.say('level'); this.burst(p.x, p.y, '#ffd23a', 40); }
    const k = 1 - Math.exp(-h * 4.5); Q.look.x += (clamp(me.x, -LX + 5, LX - 5) - Q.look.x) * k; Q.look.z += (clamp(me.z, -LZ + 4, LZ - 4) - Q.look.z) * k; Q.zoom += (this.areaSpan(Q) - Q.zoom) * (1 - Math.exp(-h * 1.5));
  },
  areaDry(Q, o) { for (let c = 0; c < Q.line.length; c++) if (Q.line[c] === o.id) Q.line[c] = 0; o.trail = 0; },
  // Çizgi eve ulaştı: çizgi ve içinde kalan her yer boyanır. Boya çizgiden içeri doğru yayılarak çıkar.
  areaClose(Q, o) {
    const L = closed(Q.own, Q.line, o.id), was = o.trail; this.areaDry(Q, o); for (const c of L) { const m = midOf(c); Q.own[c] = o.id; Q.when[c] = Q.t + Math.hypot(m.x - o.x, m.z - o.z) * .035; } this.areaCount(Q); for (const p of Q.men) if (p.id > 1 && p !== o && !(p.gone > 0) && p.size < 8) this.areaWipe(Q, p, o); if (Q.me.size < 8 && o !== Q.me && !(Q.me.gone > 0)) this.areaLost(Q, this.areaRules(), o); if (o.id !== 1 || !L.length) return;
    Q.part += L.length / WORTH; const n = Math.floor(Q.part); Q.part -= n; if (n) { const p = this.areaPoint(o.x, o.z); this.gain(n, p.x, p.y - Math.min(this.W, this.H) * .12); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(p.x, p.y, PAINT[1], Math.min(36, 8 + n)); } this.say('splash', Math.min(1, .35 + was / 400)); if (n > 12) this.say('star', .7);
  },
  // Rakibin boyası silinir, biraz sonra başka yerde yeniden başlar. Oyuncu yaptıysa puan verir.
  areaWipe(Q, p, by) { if (Q.calm && by.id > 1) return; const s = this.areaPoint(p.x, p.z); p.gone = 3; p.by = by; p.goneAt = Q.t; p.mind = {}; this.areaDry(Q, p); for (let c = 0; c < Q.own.length; c++) if (Q.own[c] === p.id) { Q.own[c] = 0; Q.when[c] = Q.t; } this.areaCount(Q); if (by.id !== 1) return; Q.cut++; this.gain(10, s.x, s.y); this.burst(s.x, s.y, PAINT[p.id], 30); this.say('pop'); this.say('cheer', .6); },
  areaLost(Q, R, by) { const me = Q.me, p = this.areaPoint(me.x, me.z); me.gone = 1.4; me.by = by; me.goneAt = Q.t; this.areaDry(Q, me); Q.lost++; this.series = 0; this.shake = .28; this.burst(p.x, p.y, PAINT[by.id], 26); this.say('slice', .6); this.say('miss'); if (!R.free) this.lose(1); },
  areaBack(Q, o) {
    const others = Q.men.filter(p => p !== o && !(p.gone > 0)), far = p => Math.min(99, ...others.map(q => Math.hypot(q.x - p.x, q.z - p.z))); let best = null; const mine = o.id === 1 && o.size >= 30; for (let i = 0; i < 60; i++) { const p = { x: (this.areaRnd(Q) - .5) * 2 * (LX - 3), z: (this.areaRnd(Q) - .5) * 2 * (LZ - 3) }, w = Q.own[cellOf(p.x, p.z)], v = far(p) + (mine ? w === 1 ? 100 : 0 : w === 1 ? -20 : w ? 0 : 8); if (!best || v > best.v) best = { ...p, v }; }
    if (mine && best.v < 90) { const p = near(Q, 0, 0, c => Q.own[c] === 1); if (p) best = p; } Object.assign(o, { x: best.x, z: best.z, vx: 0, vz: 0, gone: 0, inv: 2.2, by: null, fast: 0, mind: {}, trail: 0 }); if (!mine) this.areaHome(Q, o);
  },

  // ---- çizim: kamera yukarıdan eğik bakar, bölge büyüdükçe biraz uzaklaşır
  areaSpan(Q) { if (Q.vast) return Math.max(13, 12.4 * Math.min(1.5, this.H / this.W * .72)); const s = 11.5 + 4.5 * Math.min(1, Q.share / GOAL); return Math.max(s, s * .72 * this.H / this.W); },
  areaCam() { const Q = this.area_, view = Q?.zoom || (Q ? Q.zoom = this.areaSpan(Q) : 12), d = view / 2 / Math.tan(FOV * Math.PI / 360), c = Q?.look || { x: 0, z: 0 }; return { x: c.x, y: Math.sin(TILT) * d, z: c.z + Math.cos(TILT) * d, view, d, tx: c.x, tz: c.z }; },
  areaPoint(x, z, y = 0) { const C = this.areaCam(), s = Math.sin(TILT), c = Math.cos(TILT), a = y - C.y, b = z - C.z, deep = Math.max(.1, -a * s - b * c), k = this.H / 2 / Math.tan(FOV * Math.PI / 360) / deep; return { x: this.W / 2 + (x - C.x) * k, y: this.H / 2 - (a * c - b * s) * k, s: k }; },
  areaDraw(x, dt = .016) {
    if (this.mode?.id === 'arena' && !this.muralReady()) return; const Q = this.area_ ||= this.areaStart(), { W, H } = this, end = this.ending > 0, art = this.view?.scene?.render?.({ Q, C: this.areaCam(), W, H, t: this.clock, dt, end, calm: !!Q.calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.areaFlat(x, Q); if (this.arena_) this.muralOver(x);
    // Robotun başının üstünde: tuvalin boyanan payı, sonunda yıldız.
    if (!Q.vast && !end && !(Q.me.gone > 0)) { const p = this.areaPoint(Q.me.x, Q.me.z, 3.7), w = clamp(p.s * 2.0, 64, 170), a = w * .11, X = p.x - w / 2, Y = Math.max(a, p.y), k = clamp(Q.share / GOAL, 0, 1); x.fillStyle = 'rgba(28,20,48,.72)'; x.beginPath(); x.roundRect(X - a * .35, Y - a * .85, w + a * .7, a * 1.7, a); x.fill(); x.fillStyle = '#ffffff44'; x.beginPath(); x.roundRect(X, Y - a / 2, w, a, a / 2); x.fill(); x.fillStyle = k >= 1 ? '#ffd23a' : '#2fe0f0'; x.beginPath(); x.roundRect(X, Y - a / 2, Math.max(a, w * k), a, a / 2); x.fill(); x.fillStyle = '#ffd23a'; x.strokeStyle = INK; x.lineWidth = a * .28; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = a * (i % 2 ? .62 : 1.4), b = i / 10 * TAU - Math.PI / 2; x.lineTo(X + w + Math.cos(b) * r, Y + Math.sin(b) * r); } x.closePath(); x.stroke(); x.fill(); }
    x.restore();
  },
  areaFlat(x, Q) {
    const { W, H } = this, at = (a, b, y) => this.areaPoint(a, b, y); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#b98352'; x.fillRect(0, 0, W, H); x.fillStyle = '#f7f1e3'; x.beginPath(); for (const [a, b] of [[-LX, -LZ], [LX, -LZ], [LX, LZ], [-LX, LZ]]) { const p = at(a + (Q.ox || 0), b + (Q.oz || 0)); x.lineTo(p.x, p.y); } x.fill();
    for (let j = 0; j < NZ; j++) { const a = j * CELL - LZ + (Q.oz || 0), p = at(0, a), q = at(0, a + CELL); if (q.y < 0 || p.y > H) continue; for (let i = 0; i < NX;) { const c = j * NX + i, v = Q.own[c] || Q.line[c] + 10; let e = i + 1; while (e < NX && (Q.own[c - i + e] || Q.line[c - i + e] + 10) === v) e++; if (v !== 10) { x.globalAlpha = (this.touch ? 1 : .75) * (v > 10 ? .55 : 1); x.fillStyle = PAINT[v % 10]; const u = i * CELL - LX + (Q.ox || 0), w = e * CELL - LX + (Q.ox || 0), k = at(u, a + CELL / 2), l = at(w, a + CELL / 2); x.fillRect(k.x, p.y, l.x - k.x + .5, q.y - p.y + .8); } i = e; } } x.globalAlpha = 1;
    for (const c of Q.cells) { const p = at(c.x, c.z), r = p.s * .3; x.fillStyle = '#4dffa0'; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.roundRect(p.x - r * .5, p.y - r, r, r * 2, r * .3); x.fill(); x.stroke(); }
    for (const o of [...Q.men].sort((a, b) => a.z - b.z)) { if (o.gone > 0) continue; const p = at(o.x, o.z), k = p.s * 1.9; if (o.id === 1 && hasSprite('robot-merhaba')) { x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k * .9, k, k); continue; } x.fillStyle = PAINT[o.tone || o.id]; x.strokeStyle = INK; x.lineWidth = Math.max(2, p.s * .08); x.beginPath(); x.arc(p.x, p.y - p.s * .5, p.s * .55, 0, TAU); x.fill(); x.stroke(); }
  },
});
