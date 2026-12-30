// Mini golf: maskot bahçedeki küçük sahalarda topu en az vuruşta deliğe sokmaya çalışır.
// Kamerada yumruk yapınca sopa tutulur, el geri çekilince vuruş gerilir, el açılınca top gider. Kamerasız aynı çekiş parmakla yapılır.
// Klasik: dokuz delik, az vuruş çok puan. Süreli: 90 saniyede en çok delik. Sakin: geniş delik, topun yolu uzun görünür.
// Dünya: saha x yönünde ortalanır, robot yakındadır, ileri doğru z artar; bir harf bir metrekaredir. Görüntü golf3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
import { T } from '../i18n/oyun.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, STEP = 1 / 240;
export const BALL = .11, FAST = 8.4, POST = .30, BLOCK = { w: .95, d: .34 }, HOLES = 9;   // BALL: topun yarıçapı, FAST: en sert vuruş, POST: zıplatan direk, BLOCK: kayan engel
export const RULES = { klasik: { cup: .20, max: 7, look: .45 }, sure: { cup: .22, max: 7, look: .45, rush: true }, sakin: { cup: .30, max: 9, look: 2.4, rush: true, slow: .6 } };
// Sahalar kolaydan zora. İlk satır en uzaktır. S top, H delik, s kum, w su, o zıplatan direk, ^v<> eğim (iniş yönü), m ve n kayan engel, W yel değirmeni, 1-4 kesik köşe (sol üst, sağ üst, sağ alt, sol alt), boşluk saha dışı.
export const COURSE = [
  [{ par: 2, map: ['.H.', '...', '...', '...', '.S.'] }, { par: 2, map: ['..H', '...', '...', '...', 'S..'] }],
  [{ par: 2, map: ['1...H.', '......', '..    ', '..    ', '..    ', 'S.    '] }, { par: 2, map: ['..H..', '.....', '..o..', '.....', 'o...o', '.....', '..S..'] }],
  [{ par: 2, map: ['..H..', '.....', 'sss..', 'sss..', '.....', '..sss', '.....', '..S..'] }, { par: 2, map: ['..H..', '.....', 'vvvvv', 'vvvvv', '.....', '.....', '..S..'] }],
  [{ par: 2, map: ['..H..', '.....', 'ww.ww', 'ww.ww', 'ww.ww', '.....', '..S..'] }, { par: 2, map: ['..H..', '.....', '..m..', '.....', '.....', '..S..'] }],
  [{ par: 2, map: ['..H..', '.....', '  W  ', '.....', '.....', '..S..'] }, { par: 3, map: ['1...2', '.....', '.. ..', '.. ..', 'S. .H'] }],
  [{ par: 3, map: ['...H.', '.....', '>>>>>', '>>>>>', '.....', '.S...'] }, { par: 3, map: ['..H..', '.....', '..m..', '.....', '..n..', '.....', '..S..'] }],
  [{ par: 3, map: ['     .H', '     ..', '1.....3', '..     ', '..     ', 'S.     '] }, { par: 3, map: ['..H..', '.....', '  W  ', '.....', 's...s', 'ww.ww', '.....', '..S..'] }],
  [{ par: 3, map: ['.H...', '.....', '.www.', '.www.', '.www.', '.....', '...S.'] }, { par: 3, map: ['..H..', '.....', '..m..', '.....', 'vvvvv', '.....', 'o...o', '..S..'] }],
  [{ par: 3, map: ['..H..', '.....', '  W  ', '.....', '.....', '  W  ', '.....', '..S..'] }, { par: 3, map: ['.....', '.^^^.', '.<H>.', '.vvv.', '.....', 's...s', '.....', '..S..'] }],
];
const PUSH = { '^': [0, 1], v: [0, -1], '<': [-1, 0], '>': [1, 0] }, FLIP = { '<': '>', '>': '<', 1: '2', 2: '1', 3: '4', 4: '3' }, FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'golf', icon: 'golfcu', plain: true, load: root => import('./golf3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', def: { lives: 0 }, stars: [30, 50, 68] }, { id: 'sure', how: 'golfRush', def: { lives: 0, time: 90 }, stars: [25, 55, 95] }, { id: 'sakin', how: 'golfCalm', def: { lives: 0, time: 120, calm: true }, stars: [30, 70, 120] }] });
SPRITES.push('golfcu');

// Haritayı sahaya çevirir: kenar duvarları (uç uca olanlar tek parça), direkler, engeller, değirmenler.
export function lay({ map, par }, flip = false) {
  if (flip) map = map.map(r => [...r].reverse().map(c => FLIP[c] || c).join('')); const h = map.length, w = map[0].length, X = c => c - (w - 1) / 2, Z = r => h - 1 - r, at = (c, r) => map[r]?.[c] ?? ' ', L = { map, par, w, h, walls: [], posts: [], movers: [], mills: [], cells: [] };
  // Kesik köşenin dolu iki kenarı: 0 üst, 1 sağ, 2 alt, 3 sol.
  const full = { 1: [0, 3], 2: [0, 1], 3: [1, 2], 4: [2, 3] }, flat = {}, up = {};
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const k = at(c, r), x = X(c), z = Z(r); if (k === ' ') continue; L.cells.push({ k, x, z, c, r }); if (k === 'S') L.start = { x, z }; if (k === 'H') L.hole = { x, z }; if (k === 'o') L.posts.push({ x, z }); if (k === 'm' || k === 'n') L.movers.push({ x, z, at: k === 'n' ? Math.PI : 0, amp: w / 2 - BLOCK.w / 2 - .12, w: 1.25 }); if (k === 'W') L.mills.push({ x, z, at: L.mills.length * .8 });
    [[0, -1, 2], [1, 0, 3], [0, 1, 0], [-1, 0, 1]].forEach(([a, b, back], i) => { if (full[k]?.includes(i)) return; const n = at(c + a, r + b); if (n !== ' ' && !full[n]?.includes(back)) return; if (i % 2) (up[x + a / 2] ||= []).push([z - .5, z + .5]); else (flat[z - b / 2] ||= []).push([x - .5, x + .5]); });
    if (k === '1' || k === '3') L.walls.push([x - .5, z - .5, x + .5, z + .5]); if (k === '2' || k === '4') L.walls.push([x - .5, z + .5, x + .5, z - .5]);
  }
  const runs = l => l.sort((a, b) => a[0] - b[0]).reduce((o, s) => { const e = o.at(-1); if (e && Math.abs(e[1] - s[0]) < 1e-6) e[1] = s[1]; else o.push([...s]); return o; }, []); for (const [z, l] of Object.entries(flat)) for (const [a, b] of runs(l)) L.walls.push([a, +z, b, +z]); for (const [x, l] of Object.entries(up)) for (const [a, b] of runs(l)) L.walls.push([+x, a, +x, b]);
  return L;
}
export const kind = (L, x, z) => L.map[L.h - 1 - Math.round(z)]?.[Math.round(x + (L.w - 1) / 2)] ?? ' ';
export const slide = (m, t) => ({ x: m.x + Math.sin(t * m.w + m.at) * m.amp, v: Math.cos(t * m.w + m.at) * m.amp * m.w });
// Değirmenin dört kanadı döner; biri aşağıya gelince tünelin ağzı kapanır.
export const sail = (m, t) => (t + m.at) * .95, shut = (m, t) => { const q = Math.PI / 2, a = ((sail(m, t) % q) + q) % q; return Math.min(a, q - a) < .30; };

// Topu dt kadar yuvarlar. hit(ne, güç): 'duvar' | 'direk' | 'engel' | 'kanat' | 'su' | 'delik' | 'kum'. t sahanın saatidir.
export function roll(L, b, dt, { t = 0, cup = .2, calm = false, hit = () => {} } = {}) {
  for (let left = dt; left > 1e-9 && !b.in && !b.wet; left -= STEP) {
    const s = Math.min(STEP, left); t += s; const k = kind(L, b.x, b.z), p = PUSH[k]; if (p) { b.vx += p[0] * 2.5 * s; b.vz += p[1] * 2.5 * s; } const v = Math.hypot(b.vx, b.vz), slow = ((k === 's' ? 8 : 1.15) + v * .30) * s;
    if (v <= slow && !p) b.vx = b.vz = 0; else if (v > 0) { const q = Math.max(0, v - slow) / v; b.vx *= q; b.vz *= q; } b.x += b.vx * s; b.z += b.vz * s; b.way = (b.way || 0) + v * s; if ((b.qt = (b.qt || 0) + s) > .4) { b.quiet = Math.hypot(b.x - b.qx, b.z - b.qz) < .02; b.qt = 0; b.qx = b.x; b.qz = b.z; }
    const off = (nx, nz, deep, bounce, who, wall = 0) => { b.x += nx * deep; b.z += nz * deep; const u = b.vx * nx + b.vz * nz - wall; if (u < 0) { b.vx -= (1 + bounce) * u * nx; b.vz -= (1 + bounce) * u * nz; hit(who, -u); } };
    const seg = (x0, z0, x1, z1, bounce, who) => { const dx = x1 - x0, dz = z1 - z0, q = clamp(((b.x - x0) * dx + (b.z - z0) * dz) / (dx * dx + dz * dz), 0, 1), ex = b.x - x0 - dx * q, ez = b.z - z0 - dz * q, d = Math.hypot(ex, ez); if (d < BALL && d > 1e-6) off(ex / d, ez / d, BALL - d, bounce, who); };
    for (const w of L.walls) seg(...w, w[0] === w[2] || w[1] === w[3] ? .76 : .97, 'duvar');   // kesik köşe topu yavaşlatmadan çevirir
    for (const o of L.posts) { const ex = b.x - o.x, ez = b.z - o.z, d = Math.hypot(ex, ez); if (d < BALL + POST && d > 1e-6) off(ex / d, ez / d, BALL + POST - d, 1.05, 'direk'); }
    for (const m of L.movers) { const a = slide(m, t), ex = b.x - clamp(b.x, a.x - BLOCK.w / 2, a.x + BLOCK.w / 2), ez = b.z - clamp(b.z, m.z - BLOCK.d / 2, m.z + BLOCK.d / 2), d = Math.hypot(ex, ez); if (d < BALL) { if (d > 1e-6) off(ex / d, ez / d, BALL - d, .6, 'engel', a.v * ex / d); else { const g = b.z < m.z ? -1 : 1; off(0, g, BLOCK.d / 2 + BALL - Math.abs(b.z - m.z), .6, 'engel'); } } }
    for (const m of L.mills) if (shut(m, t)) for (const e of [-.5]) { const z = m.z + e; if (Math.abs(b.x - m.x) < .5 && Math.abs(b.z - z) < BALL) off(0, b.z < z ? -1 : 1, BALL - Math.abs(b.z - z), .55, 'kanat'); }
    if (k === 'w' && kind(L, b.x + .14 * Math.sign(b.vx || 1), b.z) === 'w' && [-.12, .12].every(o => kind(L, b.x + o, b.z) === 'w' && kind(L, b.x, b.z + o) === 'w')) { b.wet = true; hit('su', v); } if (k === 's' && b.last !== 's') hit('kum', v); b.last = k;
    const hx = L.hole.x - b.x, hz = L.hole.z - b.z, d = Math.hypot(hx, hz); if (d < cup) { if (v < (calm ? 5 : 3.6)) { b.in = true; hit('delik', v); } else if (d < cup * .8 && !b.lip) { b.lip = true; b.vx *= .72; b.vz *= .72; hit('kenar', v); } } else b.lip = false; if (d < cup * (calm ? 2.4 : 1.7) && d > 1e-6 && v < 2.4) { b.vx += hx / d * 5 * s; b.vz += hz / d * 5 * s; }
  }
  return b;
}
export const still = (L, b) => b.quiet || !b.vx && !b.vz && !PUSH[kind(L, b.x, b.z)];   // quiet: eğimde duvara dayanıp kalan top da durmuş sayılır
export const worth = (par, n) => n === 1 ? 10 : Math.max(1, 6 + (par - n) * 2);   // bir vuruşta 10, eşit vuruşta 6, her fazlası 2 eksik

Object.assign(Game.prototype, {
  golfRules() { return RULES[this.mode?.id] || RULES.klasik; },
  golfStart() { const Q = { no: 0, t: 0, at: 0, phase: 'goster', pull: null, grab: null, hist: [], face: 0, power: 0, shots: 0, card: [], n: 0, last: null, fist: false }; this.golfHole(Q); return Q; },
  // Sıradaki saha: her basamakta iki sahadan biri, bazen aynadaki gibi ters.
  golfHole(Q) { const i = Q.no < COURSE.length ? Q.no : 3 + Math.floor(Math.random() * (COURSE.length - 3)), two = COURSE[i], pick = two[Math.random() < .5 ? 0 : 1]; Q.hole = lay(pick, Math.random() < .5); Q.ball = { ...Q.hole.start, vx: 0, vz: 0 }; Q.from = { ...Q.hole.start }; Q.shots = 0; Q.phase = 'goster'; Q.at = 0; Q.clock = Q.clock || 0; Q.pull = null; Q.grab = null; this.golfFace(Q); },
  // Yeni vuruşta yön: arada saha varsa delik, yoksa ileri.
  golfFace(Q) { const b = Q.ball, h = Q.hole.hole, d = Math.hypot(h.x - b.x, h.z - b.z); let free = true; for (let u = 0; u < d; u += .2) if (kind(Q.hole, b.x + (h.x - b.x) * u / d, b.z + (h.z - b.z) * u / d) === ' ') free = false; Q.face = free && d > .05 ? Math.atan2(h.x - b.x, h.z - b.z) : 0; },
  // Çeken el ya da parmak: { x, y, id }. Kamerada yumruk tutar, açılınca bırakır.
  golfHand(Q, hands) { if (this.touch) { const p = this.golfPad; return p?.on ? { x: p.x, y: p.y, id: 't' + p.id } : null; } const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (h && h.id !== Q.hand) Q.fist = false; Q.hand = h?.id ?? null; Q.seen = h ? { x: h.c.x, y: h.c.y } : null; if (!h) return null; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return Q.fist ? { x: h.c.x, y: h.c.y, id: h.id } : null; },
  golf(dt, hands) {
    const Q = this.golf_ ||= this.golfStart(), R = this.golfRules(), pad = this.touch ? this.golfPad : null, h = this.golfHand(Q, hands), b = Q.ball, S = Math.min(this.W, this.H) * (this.touch ? .36 : .30); this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; Q.clock += dt * (R.slow || 1); if (this.ending > 0) return;
    if (Q.phase === 'goster' && (Q.at > (R.rush ? .9 : 1.7) || Q.at > .35 && (h || pad?.held))) { Q.phase = 'hazir'; Q.at = 0; }
    if (Q.phase === 'hazir') {
      if (h) { if (!Q.grab || Q.grab.id !== h.id) { Q.grab = { ...h }; Q.hist = []; if (!this.touch) this.say('tick', .5); } const x = (h.x - Q.grab.x) / S, y = (h.y - Q.grab.y) / S, p = Math.hypot(x, y); Q.pull = { p: Math.min(1, p), a: p > .06 ? Math.atan2(-x, y) : Q.face, t: Q.t }; Q.hist.push(Q.pull); while (Q.hist[0].t < Q.t - .12) Q.hist.shift(); if (p > .06) Q.face = Q.pull.a; Q.power = Q.pull.p; }
      // Bırakınca vurur. Kamerada el açılırken kaydığı için az önceki çekiş geçerlidir; el görüntüden çıkarsa vuruş olmaz.
      else if (Q.grab) { const p = this.touch ? Q.pull : Q.hist[0]; const gone = !this.touch && Q.hand == null; Q.grab = Q.pull = null; Q.power = 0; if (p && p.p > .12 && !gone) this.golfHit(Q, p.p, p.a); }
      else if (pad) { Q.face += (pad.dir || 0) * dt * 1.5; if (pad.held) { const u = pad.held / 1.1 % 2; Q.power = clamp(u < 1 ? u : 2 - u, .08, 1); } else if (pad.go) { this.golfHit(Q, Q.power, Q.face); Q.power = 0; } else Q.power = 0; }
    } if (pad) pad.go = 0;
    if (Q.phase === 'vurus' && Q.at > .2) { Q.phase = 'yol'; Q.at = 0; const v = Q.speed; b.vx = Math.sin(Q.face) * v; b.vz = Math.cos(Q.face) * v; b.way = 0; b.quiet = false; b.qt = 0; b.qx = b.x; b.qz = b.z; this.say('puck', .5 + v / FAST * .6); }
    if (Q.phase === 'yol') {
      roll(Q.hole, b, dt, { t: Q.clock - dt, cup: R.cup, calm: !!R.slow, hit: (who, v) => { if (v < .35 && who !== 'delik' && who !== 'su') return; if (who === 'duvar') this.say('puck', clamp(v / 7, .15, .6)); else if (who === 'direk') { this.say('bounce', .7); Q.bump = Q.t; } else if (who === 'engel' || who === 'kanat') this.say('bonk', .6); else if (who === 'su') this.say('splash'); else if (who === 'kum') this.say('whoosh', .3); else if (who === 'kenar') this.say('clatter', .3); } });
      if (b.in) this.golfIn(Q, R); else if (b.wet) { Q.phase = 'su'; Q.at = 0; } else if (Q.at > .1 && still(Q.hole, b) || Q.at > 14) { b.vx = b.vz = 0; this.golfRest(Q, R); }
    }
    if (Q.phase === 'su' && Q.at > .9) { Object.assign(b, { ...Q.from, vx: 0, vz: 0, wet: false }); this.golfRest(Q, R); }
    if (Q.phase === 'girdi' && Q.at > (R.rush ? 1.0 : 1.7)) { Q.no++; if (!R.rush && Q.no >= HOLES) { Q.end = true; this.ending = 1.8; return; } this.golfHole(Q); this.say('pop', .4); }
  },
  golfHit(Q, p, a) { Q.speed = 1.1 + (FAST - 1.1) * p; Q.face = a; Q.from = { x: Q.ball.x, z: Q.ball.z }; Q.shots++; Q.n++; Q.phase = 'vurus'; Q.at = 0; this.say('whoosh', .5 + p * .4); },
  golfRest(Q, R) { if (Q.shots >= R.max) { Q.card.push(0); Q.last = { n: Q.shots, pts: 0, t: Q.t }; Q.phase = 'girdi'; Q.at = 0; this.series = 0; this.say('miss', .6); return; } Q.phase = 'hazir'; Q.at = 0; this.golfFace(Q); },
  golfIn(Q, R) {
    const n = worth(Q.hole.par, Q.shots), p = this.golfPoint(Q.hole.hole.x, .5, Q.hole.hole.z), one = Q.shots === 1; Q.card.push(n); Q.last = { ok: true, one, n: Q.shots, pts: n, t: Q.t }; Q.phase = 'girdi'; Q.at = 0; this.series = Q.shots <= Q.hole.par ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(n, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', one ? 34 : 18, 1); this.say('goal'); if (one) { this.banner = { t: T.golfAce, at: this.clock }; this.say('cheer'); this.confetti(); }
  },

  // ---- çizim
  golfPoint(x, y, z) { if (this.deep_) return this.view.scene.point(x, y, z, this.W, this.H); const { W, H } = this, L = this.golf_.hole, s = Math.min(W * .8 / L.w, H * .74 / L.h); return { x: W / 2 + x * s, y: H * .55 + ((L.h - 1) / 2 - z) * s - y * s * .3, s }; },
  // Topun gideceği yolun noktaları; engeller sayılmaz.
  golfPath(Q, R, step = .05) { const b = { ...Q.ball, way: 0 }, v = 1.1 + (FAST - 1.1) * Q.power, out = []; b.vx = Math.sin(Q.face) * v; b.vz = Math.cos(Q.face) * v; const L = { ...Q.hole, movers: [], mills: [] }; for (let t = 0; t < R.look && !b.in && !b.wet; t += step) { roll(L, b, step, { cup: R.cup, calm: !!R.slow }); out.push({ x: b.x, z: b.z }); } return out; },
  golfDraw(x, dt = .016) {
    const Q = this.golf_ ||= this.golfStart(), { W, H } = this, R = this.golfRules(), path = Q.phase === 'hazir' && Q.power > .05 ? this.golfPath(Q, R) : null, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end: this.over || this.ending > 0, cup: R.cup, path }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.golfFlat(x, Q, R, path); if (Q.phase !== 'goster' || Q.at > 1) this.golfCard(x, Q, R); x.restore();
  },
  // Kaçıncı delik, kaç vuruş: üst ortada küçük bayrak ve toplar.
  golfCard(x, Q, R) { const { W, H } = this, u = Math.min(W, H) * .032, y = H * (H > W ? .155 : .07), n = R.max, w = u * (n * .9 + 5.2), a = W / 2 - w / 2; x.fillStyle = '#10243acc'; x.beginPath(); x.roundRect(a, y - u, w, u * 2, u); x.fill(); x.fillStyle = '#ff5a3c'; x.beginPath(); x.moveTo(a + u * 1.1, y - u * .65); x.lineTo(a + u * 2.2, y - u * .25); x.lineTo(a + u * 1.1, y + u * .1); x.fill(); x.fillStyle = '#fff'; x.fillRect(a + u * .98, y - u * .65, u * .14, u * 1.35); x.font = `700 ${u * 1.15}px Rubik, system-ui, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(R.rush ? `${Q.no + 1}` : `${Math.min(HOLES, Q.no + 1)}/${HOLES}`, a + u * 2.5, y + u * .06); for (let i = 0; i < n; i++) { x.beginPath(); x.arc(a + w - u * (.9 + (n - 1 - i) * .9), y, u * .32, 0, TAU); x.fillStyle = i < Q.shots ? i < Q.hole.par ? '#ffd23a' : '#ff8a5c' : '#ffffff40'; x.fill(); if (i === Q.hole.par - 1) { x.strokeStyle = '#fff'; x.lineWidth = u * .1; x.stroke(); } } },
  golfFlat(x, Q, R, path) {
    const { W, H } = this, L = Q.hole, P = (a, c) => this.golfPoint(a, 0, c), s = P(0, 0).s; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#4f8f3a'; x.fillRect(0, 0, W, H); for (const c of L.cells) { const p = P(c.x, c.z); x.fillStyle = c.k === 's' ? '#e8cf8f' : c.k === 'w' ? '#3aa5e0' : PUSH[c.k] ? '#3f9f55' : '#58c46c'; x.fillRect(p.x - s / 2 - .5, p.y - s / 2 - .5, s + 1, s + 1); } x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = s * .09; x.lineCap = 'round'; for (const [a, b, c, d] of L.walls) { const p = P(a, b), q = P(c, d); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); }
    const dot = (a, c, r, f) => { const p = P(a, c); x.fillStyle = f; x.beginPath(); x.arc(p.x, p.y, r * s, 0, TAU); x.fill(); }; dot(L.hole.x, L.hole.z, R.cup, '#12301c'); for (const o of L.posts) dot(o.x, o.z, POST, '#ff5a3c'); x.fillStyle = '#7a4fc0'; for (const m of L.movers) { const p = P(slide(m, Q.clock).x, m.z); x.fillRect(p.x - BLOCK.w * s / 2, p.y - BLOCK.d * s / 2, BLOCK.w * s, BLOCK.d * s); } for (const m of L.mills) { const p = P(m.x, m.z - .5); x.fillStyle = shut(m, Q.clock) ? '#e3423a' : '#ffffff50'; x.fillRect(p.x - s / 2, p.y - s * .06, s, s * .12); }
    for (const p of path || []) dot(p.x, p.z, .05, '#fff'); const b = Q.ball; if (!b.in && !b.wet) dot(b.x, b.z, BALL * 1.3, '#fff'); const p = P(b.x, b.z), k = s * 1.1, n = Q.last?.ok && Q.phase === 'girdi' ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) x.drawImage(sprite(n), p.x - k * 1.2, p.y - k * .8, k, k);
  },
});
