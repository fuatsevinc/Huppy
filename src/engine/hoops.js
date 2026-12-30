// Potaya at: maskot parktaki basket sahasında topu potaya atar. Pota her sayıdan sonra yer değiştirir, ileride sağa sola kayar.
// Kamerada el nişanı sağa sola götürür, yukarı hızlıca itince top gider. Kamerasız parmakla nişan alınıp yukarı kaydırılır ya da dokunulur.
// Klasik: üç can, kaçan top can götürür. Süreli: 90 saniyede en çok sayı. Sakin: geniş çember, pota kaymaz, kaçınca can gitmez.
// Dünya: robot x = 0, z = 0'dadır, potaya doğru z artar, yer y = 0. Görüntü hoops3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { T } from '../i18n/oyun.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, STEP = 1 / 240, G = 9.8;
export const BALL = .24, TOP = 3.05, WIDE = 2.3, FROM = { x: 0, y: 2.15, z: .45 }, FLY = 1.15, TUBE = .03, BOARD = { w: 1.8, y0: -.12, y1: 1.05, back: .16 };   // TOP: çemberin yüksekliği, WIDE: nişanın gidebildiği en uzak yan, FLY: havada kalma süresi, BOARD: çembere göre panya
export const RULES = { klasik: { rim: .52, move: true, lives: true }, sure: { rim: .54, move: true }, sakin: { rim: .64, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'hoops', icon: 'basketci', lives: 3, plain: true, ownEnd: true, load: root => import('./hoops3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', stars: [15, 50, 110] }, { id: 'sure', how: 'hoopsRush', def: { lives: 0, time: 90 }, stars: [30, 70, 120] }, { id: 'sakin', how: 'hoopsCalm', def: { lives: 0, time: 90, calm: true }, stars: [40, 80, 130] }] });
SPRITES.push('basketci');

// Çemberin t anındaki ortası. amp yana, lift yukarı aşağı kayma payıdır.
export const ring = (h, t) => ({ x: h.x + (h.amp ? Math.sin(t * h.w + h.at) * h.amp : 0), y: TOP + (h.lift ? Math.sin(t * h.w * .8 + h.at) * h.lift : 0), z: h.z });
// n sayıdan sonraki pota: önce sabit, 3 sayıdan sonra yer değiştirir, 7'den sonra kayar, 18'den sonra inip çıkar.
export function place(n, R, last) { const r = Math.random; if (n < 3) return { x: 0, z: 4.8, amp: 0, lift: 0, w: 1, at: 0 }; let x = (r() * 2 - 1) * 1.6; if (last && Math.abs(x - last.x) < .5) x = last.x > 0 ? x - .8 : x + .8; const k = R.move ? clamp((n - 6) / 24, 0, 1) : 0, amp = k > 0 ? .35 + .85 * k : 0; return { x: clamp(x, -1.6, 1.6) * (1 - amp * .45), z: 4.5 + r() * 1.5, amp, lift: R.move && n > 17 ? .22 : 0, w: .9 + .7 * k + Math.max(0, n - 30) * .02, at: r() * TAU }; }
// Hedefe tam FLY saniyede varan atış. off: gücün sapması (0 tam, + uzun, - kısa).
export function aim(to, off = 0) { return { ...FROM, vx: (to.x - FROM.x) / FLY, vz: (to.z - FROM.z) / FLY * (1 + off), vy: ((to.y - FROM.y) + .5 * G * FLY * FLY) / FLY * (1 + off * .45), spin: 0 }; }

// Topu dt kadar ilerletir. h çemberin ortası, rim yarıçapı. hit('çember' | 'panya' | 'yer' | 'file', güç).
export function fly(b, h, rim, dt, hit = () => {}) {
  for (let left = dt; left > 1e-9; left -= STEP) {
    const s = Math.min(STEP, left), y0 = b.y; b.vy -= G * s; b.x += b.vx * s; b.y += b.vy * s; b.z += b.vz * s; b.spin += s * 7;
    const B = h.z + rim + BOARD.back; if (b.z + BALL > B && b.z < B + .1 && Math.abs(b.x - h.x) < BOARD.w / 2 + BALL * .5 && b.y > h.y + BOARD.y0 - BALL * .5 && b.y < h.y + BOARD.y1 + BALL * .5 && b.vz > 0) { b.z = B - BALL; hit('panya', b.vz); b.vz *= -.52; b.vx *= .85; }
    // Çember: topun ortasına en yakın çember noktası.
    const dx = b.x - h.x, dz = b.z - h.z, d = Math.hypot(dx, dz) || 1e-6, px = h.x + dx / d * rim, pz = h.z + dz / d * rim, ex = b.x - px, ey = b.y - h.y, ez = b.z - pz, l = Math.hypot(ex, ey, ez);
    if (l < BALL + TUBE && l > 1e-6) { const nx = ex / l, ny = ey / l, nz = ez / l, v = b.vx * nx + b.vy * ny + b.vz * nz; b.x = px + nx * (BALL + TUBE); b.y = h.y + ny * (BALL + TUBE); b.z = pz + nz * (BALL + TUBE); if (v < 0) { b.vx -= 1.5 * v * nx; b.vy -= 1.5 * v * ny; b.vz -= 1.5 * v * nz; b.rim = true; hit('çember', -v); } }
    if (!b.in && b.vy < 0 && y0 >= h.y && b.y < h.y && d < rim) { b.in = true; hit('file', -b.vy); } if (b.in && b.y < h.y && b.y > h.y - .55) { const k = Math.exp(-s * 9); b.vx = b.vx * k + (h.x - b.x) * 6 * s; b.vz = b.vz * k + (h.z - b.z) * 6 * s; b.vy *= Math.exp(-s * 2.2); }
    if (b.y < BALL) { b.y = BALL; if (b.vy < 0) { if (b.vy < -.6) hit('yer', -b.vy); b.vy *= -.66; b.vx *= .86; b.vz *= .86; b.floor = (b.floor || 0) + 1; } }
  }
}

Object.assign(Game.prototype, {
  hoopsRules() { return RULES[this.mode?.id] || RULES.klasik; },
  hoopsStart() { const h = place(0, this.hoopsRules()); return { phase: 'hazir', at: 0, t: 0, x: 0, hoop: h, from: null, slide: 1, ball: null, old: [], made: 0, chain: 0, path: [], n: 0, power: 0, net: -9, last: null, rattle: -9, clean: false }; },
  // Çemberin o anki yeri: yeni yerine yumuşakça kayar.
  hoopsRing(Q, t = Q.t) { const a = ring(Q.hoop, t); if (!Q.from || Q.slide >= 1) return a; const k = Q.slide * Q.slide * (3 - 2 * Q.slide), b = Q.from; return { x: b.x + (a.x - b.x) * k, y: b.y + (a.y - b.y) * k, z: b.z + (a.z - b.z) * k }; },
  hoopsHand(Q, hands) { const { W, H } = this; if (this.touch) { const p = this.hoopsPad; return p?.on ? { x: p.x / W, y: p.y / H, id: 't' + p.id } : null; } const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; return h ? { x: h.c.x / W, y: h.c.y / H, id: h.id } : null; },
  hoops(dt, hands) {
    const Q = this.hoops_ ||= this.hoopsStart(), R = this.hoopsRules(), h = this.hoopsHand(Q, hands), pad = this.touch ? this.hoopsPad : null; this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; Q.slide = Math.min(1, Q.slide + dt * 1.7); const now = this.hoopsRing(Q);
    for (const b of Q.old) { b.age += dt; fly(b, now, R.rim, dt); } Q.old = Q.old.filter(b => b.age < 1.6);
    if (h) { if (h.id !== Q.path.id) { Q.path = []; Q.path.id = h.id; } Q.path.push({ x: h.x, y: h.y, t: Q.t }); while (Q.path[0].t < Q.t - .16) Q.path.shift(); } else Q.path = [];
    if (this.ending > 0) { if (Q.ball) fly(Q.ball, now, R.rim, dt); return; }
    // Nişan: elin ekrandaki yeri topun gideceği yandır; ekranda nereye bakıyorsa oraya gider.
    const span = this.hoopsSpan ? this.hoopsSpan(now) : this.touch ? .62 : .7, to = v => clamp((v - .5) / (span / 2) * WIDE, -WIDE, WIDE), key = pad?.dir || 0;
    if (Q.phase === 'hazir') {
      if (h) Q.x += (to(h.x) - Q.x) * (1 - Math.exp(-dt * 16)); Q.x = clamp(Q.x + key * dt * 2.2, -WIDE, WIDE); Q.power = pad?.held ? Math.min(1, pad.held / .5) : 0;
      const a = Q.path[0], up = a ? a.y - h.y : 0, m = [...Q.path].reverse().find(p => p.t <= Q.t - .05) || a;   // hız, itişten önceki duruş sayılmasın diye son 0,05 saniyeden ölçülür
      if (Q.at > .2 && up > .14 && Q.path.length > 2) { Q.x = to(a.x * .6 + h.x * .4); this.hoopsThrow(Q, R, Math.max(.01, (m.y - h.y) / Math.max(.03, Q.t - m.t))); } else if (pad?.go) { if (h || pad.tapX != null) Q.x = to(pad.tapX ?? h.x); this.hoopsThrow(Q, R, 0); }
    }
    if (pad) { pad.go = 0; pad.tapX = null; }
    if (Q.phase === 'atis' && Q.at > .16) { Q.phase = 'hava'; Q.at = 0; this.say('whoosh', .9); }
    if (Q.phase === 'hava') {
      const b = Q.ball; fly(b, now, R.rim, dt, (who, v) => { if (who === 'çember') { Q.rattle = Q.t; this.say('clatter', clamp(v / 9, .15, .5)); } else if (who === 'panya') { Q.thud = Q.t; this.say('puck', .7); } else if (who === 'yer') this.say('bounce', clamp(v / 9, .2, .8)); });
      if (b.in && !b.told) { b.told = true; this.hoopsScore(Q, R, now, !b.rim); } if (b.told ? b.y < now.y - 1.1 : b.floor || Q.at > 3.2 || b.y < 1.2 && b.vy < 0) { if (!b.told) this.hoopsMiss(Q, R, now); b.age = 0; Q.old.push(b); Q.ball = null; Q.n++; Q.path = []; if (!(this.ending > 0)) { Q.phase = 'hazir'; Q.at = 0; } }
    }
  },
  // speed: elin saniyede çıktığı ekran boyu. Orta hız tam gider, çok yavaşı kısa, çok hızlısı uzun kalır. Sakin sürümde hız önemsizdir.
  hoopsThrow(Q, R, speed) { const h = this.hoopsRing(Q, Q.t + FLY + .16), off = !speed || R.calm ? 0 : clamp(speed < 1.25 ? (speed - 1.25) * .16 : speed > 4.2 ? (speed - 4.2) * .035 : 0, -.09, .10), d = Q.x - h.x, x = R.calm && Math.abs(d) < 1 ? h.x + d * .5 : Q.x; Q.ball = { ...aim({ x, y: h.y, z: h.z }, off), aimed: x }; Q.phase = 'atis'; Q.at = 0; },
  hoopsScore(Q, R, h, clean) {
    Q.made++; Q.chain++; Q.net = Q.t; Q.clean = clean; Q.last = { ok: true, clean, t: Q.t }; const n = (clean ? 3 : 2) + (Q.chain >= 3 ? 1 : 0), p = this.hoopsPoint(h.x, h.y + .7, h.z); this.series = Q.chain; this.bestSeries = Math.max(this.bestSeries, Q.chain); this.gain(n, p.x, p.y); this.burst(p.x, this.hoopsPoint(h.x, h.y - .2, h.z).y, clean ? '#ffd23a' : '#ffffff', clean ? 22 : 12, .7); this.say(clean ? 'star' : 'catch'); this.chime?.([0, 4, 7, 12, 16, 19][Math.min(5, Q.chain - 1)], .5);
    if (Q.chain % 5 === 0) { this.banner = { t: T.hoopsFire, at: this.clock }; this.say('cheer'); this.confetti(); } Q.move = Q.t + .45; Q.from = h; const next = place(Q.made, R, Q.hoop); if (Q.made >= 3) { Q.hoop = next; Q.slide = -.75; } else Q.slide = 1;
  },
  hoopsMiss(Q, R) { Q.chain = 0; this.series = 0; Q.last = { ok: false, t: Q.t }; if (R.lives) this.lose(.9); else this.say('miss', .6); },

  // ---- çizim
  hoopsPoint(x, y, z) { if (this.deep_) return this.view.scene.point(x, y, z, this.W, this.H); const { W, H } = this, k = 4.6 / (4.6 + z), s = Math.min(W * .22, H * .24); return { x: W / 2 + x * s * k * 1.4, y: H * .92 - (1 - k) * H * .20 - y * s * k }; },
  hoopsDraw(x, dt = .016) {
    const Q = this.hoops_ ||= this.hoopsStart(), { W, H } = this, R = this.hoopsRules(), art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end: this.over || this.ending > 0, rim: R.rim, calm: R.calm, h: this.hoopsRing(Q) }); this.deep_ = !!art; if (art) this.hoopsSpan = h => { const a = this.hoopsPoint(-1, h.y, h.z).x, b = this.hoopsPoint(1, h.y, h.z).x; return clamp((b - a) / W * WIDE, .3, 1.1); }; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.hoopsFlat(x, Q, R); x.restore();
  },
  hoopsFlat(x, Q, R) {
    const { W, H } = this, h = this.hoopsRing(Q), P = (a, b, c) => this.hoopsPoint(a, b, c), s = P(1, h.y, h.z).x - P(0, h.y, h.z).x; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#8fd0f5'; x.fillRect(0, 0, W, H); const f = P(0, 0, 12).y; x.fillStyle = '#d9773f'; x.fillRect(0, f, W, H - f); x.globalAlpha = 1;
    const a = P(h.x - .9, h.y + BOARD.y1, h.z), b = P(h.x + .9, h.y + BOARD.y0, h.z), g = P(h.x, 0, h.z + .6); x.strokeStyle = '#5a6377'; x.lineWidth = s * .14; x.beginPath(); x.moveTo(g.x, g.y); x.lineTo(g.x, b.y); x.stroke(); x.fillStyle = '#fff'; x.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); x.strokeStyle = '#e3423a'; x.lineWidth = s * .06; x.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); const c = P(h.x, h.y, h.z);
    const ball = b => { const q = P(b.x, b.y, b.z), r = BALL * (P(1, b.y, b.z).x - P(0, b.y, b.z).x); x.fillStyle = '#ef7d22'; x.beginPath(); x.arc(q.x, q.y, r, 0, TAU); x.fill(); x.strokeStyle = '#3a1c10'; x.lineWidth = r * .08; x.stroke(); }; if (Q.ball) ball(Q.ball); for (const b of Q.old) ball(b); x.strokeStyle = '#ff5a1f'; x.lineWidth = s * .07; x.beginPath(); x.ellipse(c.x, c.y, R.rim * s, R.rim * s * .3, 0, 0, TAU); x.stroke();
    if (Q.phase === 'hazir') { const m = P(Q.x, h.y, h.z); x.strokeStyle = '#fff'; x.setLineDash([s * .1, s * .1]); x.beginPath(); x.moveTo(P(0, 2, 0).x, P(0, 2, 0).y); x.lineTo(m.x, m.y); x.stroke(); x.setLineDash([]); ball({ ...FROM }); } const p = P(0, 0, 0), k = Math.min(W, H) * .3, n = Q.last?.ok && Q.t - Q.last.t < 1 ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) x.drawImage(sprite(n), p.x - k / 2, p.y - k, k, k);
  },
});
