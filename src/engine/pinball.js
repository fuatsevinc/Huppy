// Robot tilti: maskot cam topun içindedir, oyuncu iki kolu kaldırarak onu masada tutar, lambalara ve pillere değdirir.
// Kamerada soldaki elin yumruğu sol kolu, sağdakinin yumruğu sağ kolu kaldırır. Kamerasız ekranın sol ve sağ yarısına basılır, klavyede sol ve sağ ok.
// Klasik: üç can, kolların arasından düşen top can götürür, her yeni bölümde ara biraz açılır. Süreli: 90 saniye. Sakin: yavaş top, dar ara, iki kol birlikte kalkar.
// Dünya: u sağa, v masanın yukarısına doğrudur, sıfır alt kenardır. Görüntü pinball3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), STEP = 1 / 600;
export const SIDE = 1.1, LANE = .9, MID = -.1, TOP = 3.1, SHOULDER = 2.35, BALL = .092, ARM = .035, REST = -.50, LIFT = .52, SAVE = 6;   // SIDE: yarı en. LANE: fırlatma kanalının duvarı. MID: kolların ortası. SAVE: düşen topun can götürmediği ilk saniyeler
export const RULES = { klasik: { pull: 2.3, gap: .132, wide: .012, top: 4.6 }, sure: { pull: 2.5, gap: .132, wide: .006, top: 4.8, free: true }, sakin: { pull: 1.35, gap: .10, wide: 0, top: 3.5, free: true, calm: true, pair: true } };
export const DOMES = [{ u: MID - .32, v: 1.98 }, { u: MID + .32, v: 1.98 }, { u: MID, v: 2.40 }].map(o => ({ ...o, r: .145 }));
export const LAMPS = [-.46, 0, .46].map(d => ({ u: MID + d, v: 2.76 - Math.abs(d) * .3 }));
export const CELLS = [1.42, 1.62, 1.82].flatMap(v => [{ u: -SIDE, v, n: 1 }, { u: LANE, v, n: -1 }]);
export const PORT = { u: .60, v: 2.42, r: .115 };
export const SLINGS = [-1, 1].map(s => [[MID + s * .74, 1.28], [MID + s * .44, .80], [MID + s * .74, .96]]);
const PIVOT = .47, FOOT = .42;
// Masanın kenarları: üstteki yay, yan duvarlar, kollara inen eğik yollar.
export const RAILS = (() => { const L = [[-SIDE, .84, -SIDE, SHOULDER], [SIDE, 0, SIDE, SHOULDER], [LANE, 0, LANE, 2.2], [-SIDE, .84, MID - PIVOT, FOOT + .045], [LANE, .84, MID + PIVOT, FOOT + .045]], n = 28; for (let i = 0; i < n; i++) { const p = i / n * Math.PI, q = (i + 1) / n * Math.PI; L.push([Math.cos(p) * SIDE, SHOULDER + Math.sin(p) * (TOP - SHOULDER), Math.cos(q) * SIDE, SHOULDER + Math.sin(q) * (TOP - SHOULDER)]); } return L; })();
const GATE = [LANE, 2.2, SIDE, 2.5], FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'pinball', icon: 'tilt-top', lives: 3, plain: true, ownEnd: true, load: root => import('./pinball3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [15, 80, 180] }, { id: 'sure', how: 'pinballRush', def: { lives: 0, time: 90 }, stars: [25, 75, 120] }, { id: 'sakin', how: 'pinballCalm', def: { lives: 0, time: 120, calm: true }, stars: [45, 100, 140] }] });
SPRITES.push('tilt-top');

export const pivot = (s, gap) => ({ u: MID + s * PIVOT, v: FOOT, l: (PIVOT - gap - ARM) / Math.cos(REST) });
// Bir doğru parçasına değen topu dışarı iter ve sektirir. w: yüzeyin o noktadaki hızı.
const bump = (b, a, c, d, e, r, k, w) => { const x = d - a, y = e - c, t = clamp(((b.u - a) * x + (b.v - c) * y) / (x * x + y * y || 1), 0, 1), p = a + x * t, q = c + y * t; let n = b.u - p, m = b.v - q; const h = Math.hypot(n, m), R = BALL + r; if (h >= R || h < 1e-9) return 0; n /= h; m /= h; b.u = p + n * R; b.v = q + m * R; const [i, j] = w ? w(p, q) : [0, 0], f = (b.x - i) * n + (b.y - j) * m; if (f >= 0) return .0001; b.x -= (1 + k) * f * n; b.y -= (1 + k) * f * m; return -f; };
// Topu dt kadar yürütür. T: { ball, arms, port, fresh }; hit(ne, güç, sıra).
export function drive(T, dt, R, hold, gap, hit = () => {}) {
  const b = T.ball;
  T.tired = Math.max(0, (T.tired || 0) - dt * .7);   // yaylar topu aralarında sonsuza dek oynatmasın diye art arda vuruşta yorulur
  for (let left = dt; left > 1e-9; left -= STEP) {
    const s = Math.min(STEP, left); T.arms.forEach((o, i) => { const was = o.a; o.a = clamp(o.a + (hold[i] ? 15 : -9) * s, REST, LIFT); o.w = (o.a - was) / s; }); if (b.in) continue;
    b.y -= R.pull * s; const v = Math.hypot(b.x, b.y), max = T.fresh ? 5 : R.top; if (v > max) { b.x *= max / v; b.y *= max / v; } b.u += b.x * s; b.v += b.y * s;
    for (const [i, l] of RAILS.entries()) { const f = bump(b, l[0], l[1], l[2], l[3], .012, i > 4 ? .12 : .38); if (f > .5) hit('kenar', f); }
    if (!T.fresh) bump(b, ...GATE, .012, .4); else if (b.u < LANE - .12) T.fresh = false;
    DOMES.forEach((o, i) => { const n = b.u - o.u, m = b.v - o.v, d = Math.hypot(n, m), r = BALL + o.r; if (d >= r || d < 1e-9) return; b.u = o.u + n / d * r; b.v = o.v + m / d * r; const f = b.x * n / d + b.y * m / d; if (f < 0) { const k = Math.max(-2 * f, -f + (R.calm ? 1.5 : 2.1)); const z = (Math.random() - .5) * .5, X = n / d * Math.cos(z) - m / d * Math.sin(z), Y = n / d * Math.sin(z) + m / d * Math.cos(z); b.x += k * X; b.y += k * Y; hit('kubbe', 1, i); } });
    SLINGS.forEach((q, i) => { for (let j = 0; j < 3; j++) { const p = q[j], e = q[(j + 1) % 3], f = bump(b, p[0], p[1], e[0], e[1], .03, .35); if (f > .3 && !j) { const s = i ? -1 : 1, z = .56 + (Math.random() - .5) * .5, x = Math.cos(z) * s, y = Math.sin(z), g = b.x * x + b.y * y, k = R.calm ? 1.1 : 1.8; if (T.tired < 2.2 && g < k) { T.tired += 1; b.x += (k - g) * x; b.y += (k - g) * y; } hit('yay', f, i); } } });
    T.arms.forEach((o, i) => { const s1 = i ? 1 : -1, p = pivot(s1, gap), e = [p.u - s1 * Math.cos(o.a) * p.l, p.v + Math.sin(o.a) * p.l], w = -s1 * o.w, f = bump(b, p.u, p.v, e[0], e[1], ARM, o.w > 1 ? .25 : .18, (x, y) => [-(y - p.v) * w, (x - p.u) * w]); if (f > 1.2 && o.w > 1) hit('kol', f, i); });
    CELLS.forEach((o, i) => { if (Math.abs(b.v - o.v) < .10 && Math.abs(b.u - o.u) < BALL + .03 && (o.n < 0 ? b.u < LANE : true)) hit('pil', 1, i); });
    LAMPS.forEach((o, i) => { if (Math.hypot(b.u - o.u, b.v - o.v) < .13) hit('lamba', 1, i); });
    if (T.star && Math.hypot(b.u - T.star.u, b.v - T.star.v) < BALL + .09) hit('yildiz', 1);
    if (!(T.shut > 0) && Math.hypot(b.u - PORT.u, b.v - PORT.v) < PORT.r * .8) { b.in = true; b.x = b.y = 0; hit('delik', 1); }
    if (b.v < -.12 && b.u < LANE) { b.in = true; hit('dus', 1); }
  }
}

Object.assign(Game.prototype, {
  pinballRules() { return RULES[this.mode?.id] || RULES.klasik; },
  pinballGap(Q, R) { return Math.min(.17, R.gap + R.wide * (Q.no || 0)); },
  pinballStart() { const Q = { t: 0, no: 0, phase: 'bekle', at: 0, arms: [{ a: REST, w: 0 }, { a: REST, w: 0 }], hold: [false, false], was: false, fists: new Map(), lamps: [0, 0, 0], cells: [0, 0, 0, 0, 0, 0], glow: { dome: [9, 9, 9], sling: [9, 9], port: 9, lamp: [9, 9, 9], cell: Array(6).fill(9) }, joy: 0, sad: 0, combo: 0, shots: 0, falls: 0, idle: 0, shut: 0, star: null, starIn: 6, trail: [] }; this.pinballSet(Q); return Q; },
  pinballSet(Q) { Q.ball = { u: (LANE + SIDE) / 2, v: .30, x: 0, y: 0 }; Q.fresh = true; Q.phase = 'bekle'; Q.at = 0; Q.combo = 0; Q.trail.length = 0; },
  // Hangi kol kalkık: kamerada yumruk yapan elin durduğu yarı, dokunmada basılan yarı.
  pinballHold(Q, hands, R) {
    const o = [false, false]; if (this.touch) { const p = this.pinballPad; if (p) { o[0] = !!p.l; o[1] = !!p.r; } } else { const on = new Set(); for (const h of hands) { if (h.lost) continue; const k = curled(h.l), f = Q.fists.get(h.id) ? k < 1.42 : k < 1.24; Q.fists.set(h.id, f); on.add(h.id); if (f) o[h.c.x < this.W / 2 ? 0 : 1] = true; } for (const id of Q.fists.keys()) if (!on.has(id)) Q.fists.delete(id); }
    if (R.pair && (o[0] || o[1])) o[0] = o[1] = true; return o;
  },
  pinball(dt, hands) {
    const Q = this.pinball_ ||= this.pinballStart(), R = this.pinballRules(), b = Q.ball, G = Q.glow; this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); Q.shut -= dt; G.port += dt; for (const k of ['dome', 'sling', 'lamp', 'cell']) for (let i = 0; i < G[k].length; i++) G[k][i] += dt; if (this.ending > 0) return;
    const hold = this.pinballHold(Q, hands, R), any = hold[0] || hold[1]; if (hold[0] && !Q.hold[0] || hold[1] && !Q.hold[1]) this.say('clatter', .35); Q.hold = hold;
    if (Q.phase === 'bekle' && any && !Q.was && Q.at > .35) { Q.phase = 'oyun'; Q.at = 0; Q.shots++; b.y = (R.calm ? 3.1 : 4.0) + Math.random() * .8; this.say('launch', .8); }
    Q.was = any;
    if (Q.phase === 'delik') { b.u += (PORT.u - b.u) * Math.min(1, dt * 14); b.v += (PORT.v - b.v) * Math.min(1, dt * 14); if (Q.at > .9) { const a = -2.2 - Math.random() * .5; Object.assign(b, { in: false, x: Math.cos(a) * 1.7, y: Math.sin(a) * 1.7 }); Q.shut = 2.5; Q.phase = 'oyun'; G.port = 0; this.say('puck'); } }
    // Gezen yıldız: yavaşça salınır, top değince puan verir, sonra başka yerde yeniden çıkar.
    if (Q.star) { const s = Q.star; s.t += dt; s.u = s.c + Math.sin(s.t * 1.1) * .32; s.v = s.d + Math.sin(s.t * 1.7) * .08; } else if (Q.phase === 'oyun' && (Q.starIn -= dt) <= 0) Q.star = { t: 0, c: MID + (Math.random() - .5) * .3, d: 1.35 + Math.random() * .25, u: MID, v: 1.4 };
    if (Q.phase === 'bekle') { drive(Q, dt, { ...R, pull: 0 }, hold, this.pinballGap(Q, R)); b.x = b.y = 0; b.u = (LANE + SIDE) / 2; b.v = .30; return; }
    const seen = new Set(); drive(Q, dt, R, hold, this.pinballGap(Q, R), (who, f, i) => { const k = who + i; if (seen.has(k)) return; seen.add(k); this.pinballHit(Q, R, who, f, i); });
    if (Q.phase !== 'oyun') return; Q.trail.unshift({ u: b.u, v: b.v }); if (Q.trail.length > 14) Q.trail.pop();
    // Kanaldan çıkamayan top geri iner; bir yerde takılan top hafifçe itilir.
    if (Q.fresh && b.v < .3 && b.y <= 0) { this.pinballSet(Q); return; } Q.idle = Math.hypot(b.x, b.y) < .06 && !any ? Q.idle + dt : 0; if (Q.idle > 1.5) { b.x += Math.random() - .5; b.y += 1.2; Q.idle = 0; }
  },
  pinballHit(Q, R, who, f, i) {
    const G = Q.glow, b = Q.ball, P = this.pinballPoint(b.u, b.v), get = (n, c, k = 12) => { this.gain(n, P.x, P.y); this.burst(P.x, P.y, c, k); };
    if (who === 'kenar') { if (f > 1) this.say('tick', clamp(f / 6, .1, .5)); } else if (who === 'kol') this.say('kick', .5);
    else if (who === 'yay') { if (G.sling[i] > .12) this.say('bounce', .6); G.sling[i] = 0; }
    else if (who === 'kubbe') { if (G.dome[i] < .08) return; G.dome[i] = 0; Q.combo++; get(1, '#ffd23a', 8); this.say('pop', .8); }
    else if (who === 'pil') { if (G.cell[i] < .4) return; G.cell[i] = 0; if (Q.cells[i]) { this.say('tick', .5); return; } Q.cells[i] = 1; get(2, '#5fe08a', 14); this.say('catch'); this.pinballFull(Q); }
    else if (who === 'lamba') { if (G.lamp[i] < .5 || Q.lamps[i]) { G.lamp[i] = Math.min(G.lamp[i], .3); return; } G.lamp[i] = 0; Q.lamps[i] = 1; get(2, '#8fe6ff', 14); this.say('star', .7); this.pinballFull(Q); }
    else if (who === 'yildiz') { Q.star = null; Q.starIn = 5; Q.joy = 1; get(4, '#ffd23a', 24); this.say('star'); }
    else if (who === 'delik') { Q.phase = 'delik'; Q.at = 0; G.port = 0; Q.joy = 1; get(3, '#c08bff', 24); this.say('whoosh'); }
    else if (who === 'dus') this.pinballFall(Q, R);
  },
  // Üç lamba ve altı pil yanınca bölüm biter: ek puan gelir, hepsi yeniden söner, klasikte iki bölümde bir can döner.
  pinballFull(Q) { if (Q.lamps.includes(0) || Q.cells.includes(0)) return; const p = this.pinballPoint(MID, 1.7); Q.lamps.fill(0); Q.cells.fill(0); Q.no++; Q.joy = 2.2; this.gain(12, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 40); this.say('goal'); this.say('cheer', .7); this.confetti?.(); if (!this.pinballRules().free && this.lives < 3 && Q.no % 2 === 0) this.lives++; },
  pinballFall(Q, R) { Q.falls++; const early = Q.at < SAVE && !R.free && !Q.saved; Q.saved = early; Q.sad = R.free || early ? .6 : 1.2; if (R.free || early) this.say('bonk', .5); else { this.say('miss'); this.lose(.9); if (this.ending > 0) { Q.phase = 'dustu'; return; } } this.pinballSet(Q); },

  // ---- çizim
  pinballPoint(u, v, y = 0) { if (this.deep_) return this.view.scene.spot(u, v, y, this.W, this.H); const { W, H } = this, s = Math.min(W * .94 / 2.35, H * .80 / 3.3); return { x: W / 2 + u * s, y: H * .97 - v * s, s }; },
  pinballDraw(x, dt = .016) {
    const Q = this.pinball_ ||= this.pinballStart(), { W, H } = this, R = this.pinballRules(), end = this.over || this.ending > 0, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end, R, gap: this.pinballGap(Q, R) }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.pinballFlat(x, Q, R);
    x.restore();
  },
  pinballFlat(x, Q, R) {
    const { W, H } = this, P = (a, b) => this.pinballPoint(a, b), s = P(0, 0).s, line = (l, w, c) => { x.strokeStyle = c; x.lineWidth = w * s; x.lineCap = 'round'; x.beginPath(); l.forEach((q, i) => { const p = P(q[0], q[1]); if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.stroke(); }, dot = (a, b, r, f) => { const p = P(a, b); x.fillStyle = f; x.beginPath(); x.arc(p.x, p.y, r * s, 0, TAU); x.fill(); };
    x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#241a4a'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; for (const l of RAILS) line([[l[0], l[1]], [l[2], l[3]]], .03, '#cfd8ff'); SLINGS.forEach((q, i) => line([...q, q[0]], .06, Q.glow.sling[i] < .15 ? '#ffffff' : '#ff6fae')); dot(PORT.u, PORT.v, PORT.r, '#8a4fd8'); LAMPS.forEach((o, i) => dot(o.u, o.v, .07, Q.lamps[i] ? '#8fe6ff' : '#3c4a7a')); CELLS.forEach((o, i) => line([[o.u + o.n * .02, o.v - .06], [o.u + o.n * .02, o.v + .06]], .05, Q.cells[i] ? '#5fe08a' : '#7a86b0')); DOMES.forEach((o, i) => dot(o.u, o.v, o.r, Q.glow.dome[i] < .15 ? '#ffffff' : '#ff8a2a'));
    Q.arms.forEach((o, i) => { const g = i ? 1 : -1, p = pivot(g, this.pinballGap(Q, R)); line([[p.u, p.v], [p.u - g * Math.cos(o.a) * p.l, p.v + Math.sin(o.a) * p.l]], ARM * 2, '#ffc928'); }); if (Q.star) dot(Q.star.u, Q.star.v, .08, '#ffd23a'); const b = Q.ball, p = P(b.u, b.v), n = Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba', z = BALL * 2.4 * s; if (b.v > -.1) { dot(b.u, b.v, BALL, '#dff6ff'); if (hasSprite(n)) x.drawImage(sprite(n), p.x - z / 2, p.y - z / 2, z, z); }
  },
});
