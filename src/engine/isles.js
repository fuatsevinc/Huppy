// Bulut adaları: maskot havada duran adalarda yürür, zıplar, bölümün sonundaki bayrağa varır. Yolda pil toplar, böceklerin üstüne basar.
// Klasik: altı bölüm, üç can; her bayrakta bir can geri gelir. Pil avı: 90 saniye, düşünce yalnızca zaman gider. Sakin: can gitmez, kenara gelince robot kendi zıplar.
// Görüntü üç boyutludur (isles3d.js); cihaz onu açamazsa aşağıdaki düz çizim sürer. Dünya: x ileri, y yukarı; adanın y değeri basılan yüzeydir.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const PULL = 25, JUMP = 10.4, RUN = 4.7, EDGE = .16, REACH = 1.55, DEATH = -5.5;   // REACH: robotun boyu
export const WIDTH = { s: 2.6, m: 4.4, l: 7 };
// Bölümler. Her ada: boy, önceki adaya uzaklık, yükseklik farkı, üstündekiler.
// p üstünde piller, a boşlukta pil yayı, b böcek, y yaylı mantar, h sağa sola gider, v inip çıkar, k yarı yol bayrağı.
const L = t => t.trim().split(/\s+/).map(q => { const [size, gap, up, on = ''] = q.split(','); return { size, gap: +gap, up: +up, on }; });
export const LEVELS = [
  'l,0,0 m,1.4,0,ap m,1.6,.5,a l,1.6,0,pb s,1.6,.6,a m,1.7,.6,ap l,1.7,-.8,k m,1.8,.4,ab s,1.8,.6,p m,1.8,-.6,a l,1.8,-.3',
  'l,0,0 m,1.7,.6,ap s,1.8,.7,a s,1.8,.7,p l,1.8,-1,b m,1.9,.3,ay m,1.4,2.7,p l,1.9,-1.4,k s,1.9,.5,a l,2,.4,pb m,2,-.7,a l,2,0',
  'l,0,0 s,1.8,.4,a s,2,0,hp l,2.2,.3,b m,1.9,.6,a s,2,0,hp s,2.2,.4,a l,2,-.8,kb m,1.9,.5,ay m,1.3,2.8,p s,2,-.8,a l,2,-.8',
  'l,0,0 m,1.9,.7,ab s,1.9,0,vp m,1.9,.7,a l,2,-.6,pb s,2,0,vp m,2,1,ay l,1.4,2.6,kp s,2,-.9,ha m,2.2,.2,b s,2,.7,a l,2.1,-.7',
  'l,0,0 s,2,.7,a s,2,.7,p s,2,.7,a l,2.1,-1.2,bp s,2,0,hp s,2.2,.5,va m,2,.3,b l,2,.6,kb m,2.1,-.5,ay s,1.4,2.8,p s,2.1,-.6,a m,2.1,-.8,b l,2.1,0',
  'l,0,0,b m,2,.8,ap s,2.1,0,ha s,2.3,.4,vp m,2.1,.5,ab s,2.2,.8,a l,2,-1.6,kbp s,2.1,.4,vp m,2,.7,ay m,1.4,2.9,bp s,2.2,-.8,ha s,2.3,-.3,p m,2.2,.6,ab l,2.2,-.7',
].map(L);
export const RULES = { klasik: {}, pil: { free: true, loop: true }, sakin: { free: true, soft: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'isles', icon: 'ada', lives: 3, plain: true, ownEnd: true, load: root => import('./isles3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [25, 70, 130] }, { id: 'pil', how: 'islesHunt', def: { lives: 0, time: 90 }, stars: [20, 50, 100] }, { id: 'sakin', how: 'islesCalm', def: { lives: 0, calm: true }, stars: [40, 90, 150] }] });
SPRITES.push('ada', 'pil');

// Bölümün yerleri. Sakin sürümde aralıklar daha dar, böcek ve hareketli ada yoktur.
export function lay(no, R = {}) {
  const isles = [], cells = [], bugs = []; let x = 0, y = 0;
  LEVELS[no % LEVELS.length].forEach((o, i) => {
    const w = WIDTH[o.size], gap = o.gap * (R.soft ? .8 : 1), on = R.soft ? o.on.replace(/[bhv]/g, '') : o.on, before = isles.at(-1), left = i ? before.x0 + before.w / 2 + (before.move === 'h' ? .7 : 0) + gap : -w / 2; y += o.up;
    const move = on.includes('h') ? 'h' : on.includes('v') ? 'v' : '', I = { no: i, x0: left + w / 2 + (move === 'h' ? .7 : 0), y0: y, w, size: o.size, move, seed: no * 31 + i * 7, spring: on.includes('y') ? w / 2 - .75 : null, half: on.includes('k'), dip: 0, push: 0 }; I.x = I.x0; I.y = I.y0; isles.push(I);
    if (on.includes('p')) for (const k of w > 4 ? [-1.1, 0, 1.1] : [-.5, .5]) cells.push({ isle: move ? i : null, dx: k, dy: .95, x: I.x0 + k, y: y + .95 });
    if (on.includes('a') && before) { const a = before.x0 + before.w / 2, b = left; for (const k of [-.1, .5, 1.1]) cells.push({ isle: null, x: a + (b - a) * k, y: Math.max(before.y0, y) + 1.75 + (k === .5 ? .45 : 0) }); }
    if (on.includes('b')) bugs.push({ isle: i, x: I.x0 + w * .2, y, dir: -1, a: 0 });
  });
  const end = isles.at(-1); return { isles, cells, bugs, flag: end.x0 + end.w / 2 - 1.6, top: end };
}

Object.assign(Game.prototype, {
  islesRules() { return RULES[this.mode?.id] || RULES.klasik; },
  islesStart(no = 0) { const M = lay(no, this.islesRules()); return { ...M, level: no, x: -1.6, y: 0, vx: 0, vy: 0, on: 0, safe: 0, face: 1, step: 0, air: 0, ask: 9, held: false, cut: false, inv: 0, bump: 0, land: 0, t: 0, win: 0, fall: 0, home: 0, go: false, armed: true, low: null, cam: { x: 1, y: 0 }, bopped: [] }; },
  islesPlace(I, t) { if (I.move === 'h') I.x = I.x0 + .7 * Math.sin(t * 1.25 + I.seed); if (I.move === 'v') I.y = I.y0 + .55 * Math.sin(t * 1.35 + I.seed); },
  // Bir zıplama isteği: yere değmeden az önce basılsa da sayılır (ask).
  islesJump() { const Q = this.isles_; if (Q && this.wait <= 0 && !this.over && !(this.ending > 0)) Q.ask = 0; },
  islesHurt(dx) {
    const Q = this.isles_, R = this.islesRules(); Q.inv = 1.7; Q.bump = .55; Q.vx = dx * 3.4; Q.vy = 6; Q.hurt = Q.t; Q.on = null; this.say('bonk'); const p = this.islesPoint(Q.x, Q.y + .8); this.burst(p.x, p.y, '#ffffff', 16); if (!R.free) { this.shake = .3; this.lose(1.2); }
  },
  // Çarpınca düşen ikinci bir can kaybetmez.
  // Buluta düştü: son bastığı sabit adaya bir bulutla geri gelir.
  islesFell() { const Q = this.isles_, R = this.islesRules(); this.say('whoosh', .6); if (!R.free && Q.t - (Q.hurt ?? -9) > 1.6) { this.lose(.9); if (this.ending > 0) return; } const I = Q.isles[Q.safe]; Q.x = I.x0; Q.y = I.y0 + 3.2; Q.vx = 0; Q.vy = 0; Q.on = null; Q.inv = 1.8; Q.fall = 1.1; Q.bump = 0; },
  isles(dt, hands) {
    const Q = this.isles_ ||= this.islesStart(), R = this.islesRules(); this.stars = this.mode?.stars; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.bump = Math.max(0, Q.bump - dt); Q.land = Math.max(0, Q.land - dt * 4); Q.fall = Math.max(0, Q.fall - dt); Q.ask += dt;
    let dir = 0, hold = false; if (this.touch) { dir = this.push_?.x || 0; hold = !!this.push_?.up; } else { const h = hands.find(h => !h.lost); if (h) { const k = (h.c.x / this.W - .5) * 2; dir = Math.abs(k) < .14 ? 0 : clamp((Math.abs(k) - .1) * 3, .35, 1) * Math.sign(k); const y = h.c.y / this.H; hold = true; if (y < .38) { if (Q.armed) { Q.ask = 0; Q.armed = false; } } else if (y > .45) Q.armed = true; } }
    if (this.ending > 0) { dir = 0; } if (dir) Q.go = true;
    const old = Q.isles.map(I => [I.x, I.y]); for (const I of Q.isles) { this.islesPlace(I, Q.t); I.dip += ((I.no === Q.on ? .07 : 0) - I.dip) * (1 - Math.exp(-dt * 9)); I.push = Math.max(0, I.push - dt * 2.5); }
    if (Q.win > 0) { this.islesWin(dt); return; }
    if (Q.on !== null) { const I = Q.isles[Q.on]; Q.x += I.x - old[Q.on][0]; Q.y = I.y; }
    // Sakin sürüm: robot kenara gelince kendi zıplar, oyuncu yalnızca yön verir.
    if (R.soft && Q.on !== null && dir > 0) { const I = Q.isles[Q.on], n = Q.isles[Q.on + 1]; if (n && I.spring === null && Q.x > I.x + I.w / 2 - .45) Q.ask = 0; }
    const want = Q.bump > 0 ? Q.vx : dir * RUN, k = Q.on !== null ? 14 : 7; Q.vx += (want - Q.vx) * (1 - Math.exp(-dt * k)); if (dir && Q.bump <= 0) Q.face = Math.sign(dir); Q.x = Math.max(Q.isles[0].x0 - Q.isles[0].w / 2 + .3, Q.x + Q.vx * dt); Q.step += Math.abs(Q.vx) * dt;
    Q.air = Q.on !== null ? 0 : Q.air + dt; const late = this.touch ? .11 : .2;
    if (Q.ask < .16 && (Q.on !== null || Q.air < late && !Q.held)) { Q.ask = 9; Q.vy = JUMP; Q.on = null; Q.held = true; Q.cut = false; Q.go = true; Q.air = late; this.say('whoosh', .55); }
    if (Q.on === null) {
      // Erken bırakılan zıplama alçak kalır; bu yalnızca kamerasız oyunda.
      if (this.touch && !hold && !Q.cut && Q.held && Q.vy > 4.5 && Q.air > late + .05 && !R.soft) { Q.vy *= .55; Q.cut = true; }
      Q.vy = Math.max(-13, Q.vy - PULL * dt * (Q.fall > 0 ? .35 : 1)); const y = Q.y; Q.y += Q.vy * dt;
      if (Q.vy <= 0) for (const I of Q.isles) if (Math.abs(Q.x - I.x) < I.w / 2 + EDGE && y >= old[I.no][1] - .05 && Q.y <= I.y) { this.islesLand(I); break; }
      if (!(this.ending > 0) && Q.on === null && Q.y < Math.min(...Q.isles.filter(I => Math.abs(I.x0 - Q.x) < 8).map(I => I.y0), 99) + DEATH) { this.islesFell(); return; }
    } else { const I = Q.isles[Q.on]; if (I.spring !== null && Math.abs(Q.x - I.x - I.spring) < .4) this.islesSpring(I); else if (Math.abs(Q.x - I.x) > I.w / 2 + EDGE) { Q.on = null; Q.vy = 0; Q.held = false; } }
    if (this.ending > 0) return;
    for (const c of Q.cells) { if (c.isle !== null) { const I = Q.isles[c.isle]; c.x = I.x + c.dx; c.y = I.y + c.dy; } if (Math.abs(c.x - Q.x) < .62 && c.y > Q.y - .25 && c.y < Q.y + REACH + .25) { c.got = true; const p = this.islesPoint(c.x, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#7dff9b', 9, .6); Q.run = Q.t - (Q.last ?? -9) < 1.2 ? (Q.run || 0) + 1 : 0; Q.last = Q.t; this.chime?.([0, 2, 4, 7, 9, 12][Math.min(5, Q.run)], .7); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); } } Q.cells = Q.cells.filter(c => !c.got);
    for (const b of Q.bugs) {
      const I = Q.isles[b.isle]; if (b.out) { b.out += dt; continue; } b.a += dt; b.x += b.dir * dt * .95; if (Math.abs(b.x - I.x) > I.w / 2 - .5) { b.dir = b.x > I.x ? -1 : 1; } b.y = I.y;
      if (Math.abs(b.x - Q.x) < .72 && Q.y < b.y + .7 && Q.y > b.y - .5) { if (Q.vy < 0 && Q.on === null && Q.y > b.y + .12) { b.out = .001; Q.vy = hold ? 9 : 7; Q.held = false; Q.air = 9; const p = this.islesPoint(b.x, b.y + .5); this.gain(2, p.x, p.y); this.burst(p.x, p.y, '#ffd766', 14, .7); this.say('pop'); } else if (!(Q.inv > 0)) { this.islesHurt(Q.x < b.x ? -1 : 1); return; } }
    } Q.bugs = Q.bugs.filter(b => !(b.out > .5));
    if (Q.x > Q.flag && Q.on === Q.top.no) { Q.win = .001; Q.vx = 0; Q.ask = 9; const p = this.islesPoint(Q.flag, Q.y + 2.4); this.gain(5, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 34); this.say('level'); this.party = Math.max(this.party || 0, 1.6); }
  },
  islesLand(I) {
    const Q = this.isles_, hard = Q.vy < -7; Q.y = I.y; Q.on = I.no; Q.held = false; Q.land = hard ? 1 : .6; Q.fall = 0; this.say('bounce', hard ? .5 : .3);
    if (I.spring !== null && Math.abs(Q.x - I.x - I.spring) < .62) { this.islesSpring(I); return; }
    if (!I.move) Q.safe = I.no; if (I.half && !I.lit) { I.lit = true; this.say('star'); const p = this.islesPoint(I.x, I.y + 1.5); this.burst(p.x, p.y, '#41f9de', 18); }
  },
  // Yaylı mantar: üstüne basınca ya da üstünden yürüyünce yükseğe fırlatır.
  islesSpring(I) { const Q = this.isles_; Q.vy = 14.4; Q.on = null; Q.held = false; Q.air = 9; Q.cut = true; I.push = 1; this.say('whoosh', 1.3); },
  // Bayrak: robot sevinir, sonra sıradaki bölüm başlar; altıncıdan sonra oyun biter.
  islesWin(dt) { const Q = this.isles_, R = this.islesRules(), n = Q.level + 1; Q.win += dt; Q.vx = 0; if (Q.on !== null) Q.y = Q.isles[Q.on].y; if (Q.win < 2.1) return; if (!R.free) this.lives = Math.min(this.def.lives, this.lives + 1); if (n >= LEVELS.length && !R.loop) { this.finish(); return; } this.isles_ = this.islesStart(n); this.banner = { t: `${n + 1} / ${R.loop ? '∞' : LEVELS.length}`, at: this.clock }; },

  // ---- çizim
  islesView() { const { W, H } = this, tall = H > W, s = H / (tall ? 11 : 7.4); return { s, x: W * (tall ? .36 : .36), base: H * (tall ? .60 : this.touch ? .66 : .60) }; },
  islesEye(dt) { const Q = this.isles_, C = Q.cam, e = k => 1 - Math.exp(-dt * k); const y = Q.on !== null ? Q.y : Q.y < C.y ? Math.max(Q.y, C.y - 3) : C.y + Math.max(0, Q.y - C.y - 2.2); C.x += (Q.x + Q.face * .5 - C.x) * e(5); C.y += (y - C.y) * e(Q.on !== null ? 4 : 2.5); return C; },
  islesPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const V = this.islesView(), C = this.isles_.cam; return { x: V.x + (x - C.x) * V.s, y: V.base - (y - C.y) * V.s }; },
  islesDraw(x, dt = .016) {
    const Q = this.isles_ ||= this.islesStart(); this.islesEye(Math.min(dt, .1)); const { W, H } = this, art = this.view?.scene?.render?.({ Q, V: this.islesView(), W, H, t: this.clock, dt, calm: this.over || this.ending > 0 }); this.deep_ = !!art; x.save();
    if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.islesFlat(x, Q); if (!Q.go && this.wait <= 0 && !this.over) this.islesAsk(x, Q); x.restore();
  },
  // Başlamadan önce: sağa giden ve yukarı bakan ok. Yazı yoktur, her dilde aynıdır.
  islesAsk(x, Q) {
    const r = this.U * .055 * (1 + .08 * Math.sin(this.clock * 6)), one = (px, py, a) => { x.save(); x.translate(px, py); x.fillStyle = '#ff3d7f'; x.strokeStyle = '#fff'; x.lineWidth = r * .13; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke(); x.rotate(a); x.fillStyle = '#fff'; x.beginPath(); for (const [u, v] of [[0, -.62], [.55, -.02], [.2, -.02], [.2, .55], [-.2, .55], [-.2, -.02], [-.55, -.02]]) x.lineTo(u * r, v * r); x.fill(); x.restore(); };
    const a = this.islesPoint(Q.x + 1.7, Q.y + .9), b = this.islesPoint(Q.x, Q.y + 2.5); one(a.x, a.y, Math.PI / 2); one(b.x, b.y, 0);
  },
  islesFlat(x, Q) {
    const { W, H } = this, V = this.islesView(), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f86d6'); g.addColorStop(1, '#fbe6d2'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    for (const I of Q.isles) { const p = this.islesPoint(I.x, I.y - I.dip), w = (I.w / 2 + .1) * V.s, h = (.5 + I.w * .28) * V.s; if (p.x < -w || p.x > W + w) continue; x.fillStyle = '#8a7460'; x.beginPath(); x.moveTo(p.x - w * .94, p.y); x.quadraticCurveTo(p.x - w * .6, p.y + h, p.x, p.y + h); x.quadraticCurveTo(p.x + w * .6, p.y + h, p.x + w * .94, p.y); x.fill(); x.fillStyle = '#6cae3a'; x.beginPath(); x.roundRect(p.x - w, p.y - .06 * V.s, w * 2, .34 * V.s, .16 * V.s); x.fill(); if (I.spring !== null) { x.fillStyle = '#ff5a6e'; x.beginPath(); x.ellipse(p.x + I.spring * V.s, p.y - .2 * V.s, .5 * V.s, .26 * V.s, 0, 0, TAU); x.fill(); } }
    for (const c of Q.cells) { const p = this.islesPoint(c.x, c.y), s = V.s * .8; x.drawImage(sprite('pil'), p.x - s / 2, p.y - s / 2, s, s); } for (const b of Q.bugs) { const p = this.islesPoint(b.x, b.y), r = .4 * V.s; x.fillStyle = '#d8344a'; x.beginPath(); x.ellipse(p.x, p.y, r * 1.15, r * (b.out ? .3 : 1), 0, Math.PI, TAU); x.fill(); }
    const f = this.islesPoint(Q.flag, Q.top.y); x.strokeStyle = '#fff'; x.lineWidth = V.s * .1; x.beginPath(); x.moveTo(f.x, f.y); x.lineTo(f.x, f.y - 2.6 * V.s); x.stroke(); x.fillStyle = '#ffb41f'; x.fillRect(f.x, f.y - 2.6 * V.s, V.s, .7 * V.s);
    const p = this.islesPoint(Q.x, Q.y), s = V.s * 1.7, n = Q.win ? 'robot-sevinc' : 'robot-merhaba'; if (!(Q.inv > 0 && this.clock * 12 % 2 < .7) && hasSprite(n)) x.drawImage(sprite(n), p.x - s / 2, p.y - s, s, s); else if (!hasSprite(n)) { x.fillStyle = INK; x.fillRect(p.x - s * .2, p.y - s, s * .4, s); }
  },
});
