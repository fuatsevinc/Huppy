// Robot bilardosu: maskot açıyı ve gücü seçer, beyaz topla renkli topları deliklere sokar.
// Kamerada yumruk ıstakayı tutar, el geri çekilince vuruş gerilir, el açılınca beyaz top gider. Kamerasız aynı çekiş parmakla yapılır.
// Klasik: üç can; beyaz top deliğe düşerse ya da üst üste üç vuruş boşa giderse can gider, her üç masada bir can geri gelir, delikler yavaş yavaş daralır. Süreli: 90 saniye. Sakin: geniş delik, uzun yol çizgisi.
// Dünya: masanın ortası sıfırdır; u uzun, v kısa yöndür, birim metre. Dik ekranda masa döner (billiardTurn). Görüntü billiard3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), STEP = 1 / 240;
export const LONG = 2.2, WIDE = 1.1, BALL = .085, FAST = 6.2, SOFT = .7, POST = .13, EMPTY = 3;   // LONG, WIDE: yarı en ve boy. FAST, SOFT: en sert ve en hafif vuruş. EMPTY: can götüren boş vuruş sayısı
export const HOLES = [-1, 0, 1].flatMap(i => [-1, 1].map(j => ({ u: i * (LONG + .03), v: j * (WIDE + (i ? .03 : .075)) })));
export const INKS = ['#ffc928', '#2f7fe8', '#ee3f34', '#8a4fd8', '#ff8a2a', '#27b06a', '#ff6fae', '#20b9c8'];
export const RULES = { klasik: { hole: .20, look: 1 }, sure: { hole: .21, look: 1, free: true }, sakin: { hole: .25, look: 2.4, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'billiard', icon: 'bilardo-top', lives: 3, plain: true, ownEnd: true, load: root => import('./billiard3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [40, 120, 250] }, { id: 'sure', how: 'billiardRush', def: { lives: 0, time: 90 }, stars: [25, 50, 80] }, { id: 'sakin', how: 'billiardCalm', def: { lives: 0, time: 120, calm: true }, stars: [30, 80, 125] }] });
SPRITES.push('bilardo-top');
const live = b => !b.in, speed = b => Math.hypot(b.x, b.y);

// Topları dt kadar yuvarlar. Deliğe yaklaşan renkli top hafifçe içeri çekilir, beyaz top için delik daha dardır. T: { balls, posts }. hit(ne, güç, top): 'top' | 'bant' | 'direk' | 'delik'.
export function roll(T, dt, hole, hit = () => {}) {
  for (let left = dt; left > 1e-9; left -= STEP) {
    const s = Math.min(STEP, left), B = T.balls.filter(live); for (const b of B) { const v = speed(b), n = Math.max(0, v - (.42 + v * .30) * s); if (v) { b.x *= n / v; b.y *= n / v; } if (n < .012) b.x = b.y = 0; b.u += b.x * s; b.v += b.y * s; }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j], a = q.u - p.u, b = q.v - p.v, d = Math.hypot(a, b); if (d >= BALL * 2 || d < 1e-9) continue; const n = a / d, m = b / d, over = BALL * 2 - d; p.u -= n * over / 2; p.v -= m * over / 2; q.u += n * over / 2; q.v += m * over / 2; const w = (p.x - q.x) * n + (p.y - q.y) * m; if (w <= 0) continue; const k = w * .97; p.x -= k * n; p.y -= k * m; q.x += k * n; q.y += k * m; hit('top', w, q, p); }
    for (const b of B) {
      let near = 9, H = null; for (const h of HOLES) { const d = Math.hypot(h.u - b.u, h.v - b.v); if (d < near) { near = d; H = h; } } const own = b.k < 0 ? hole * .74 : hole; if (near < hole * 1.7 && b.k >= 0 && speed(b) < 3) { b.x += (H.u - b.u) / near * 5 * s; b.y += (H.v - b.v) / near * 5 * s; } if (near < own || Math.abs(b.u) > LONG + .12 || Math.abs(b.v) > WIDE + .12) { b.in = H; b.x = b.y = 0; hit('delik', 1, b); continue; }
      if (near > own + .03) { const U = LONG - BALL, V = WIDE - BALL; if (Math.abs(b.u) > U) { const g = Math.sign(b.u); b.u = g * U; if (b.x * g > 0) { hit('bant', Math.abs(b.x), b); b.x *= -.80; } } if (Math.abs(b.v) > V) { const g = Math.sign(b.v); b.v = g * V; if (b.y * g > 0) { hit('bant', Math.abs(b.y), b); b.y *= -.80; } } }
      for (const o of T.posts) { const a = b.u - o.u, c = b.v - o.v, d = Math.hypot(a, c); if (d >= BALL + POST || d < 1e-9) continue; const n = a / d, m = c / d, w = b.x * n + b.y * m; b.u = o.u + n * (BALL + POST); b.v = o.v + m * (BALL + POST); if (w < 0) { b.x -= 1.95 * w * n; b.y -= 1.95 * w * m; o.t = 0; hit('direk', -w, b); } }
    }
  }
}
// Nişan çizgisi: beyaz topun ilk değdiği yer ve değdiği topun gideceği yön.
export function trace(T, a) {
  const c = T.balls[0], x = Math.cos(a), y = Math.sin(a); let best = 9, hit = null; const meet = (o, r) => { const p = o.u - c.u, q = o.v - c.v, t = p * x + q * y, h = p * p + q * q - t * t; if (t > 0 && h < r * r) { const d = t - Math.sqrt(r * r - h); if (d < best) { best = d; hit = o; } } };
  for (const o of T.balls) if (o !== c && !o.in) meet(o, BALL * 2); for (const o of T.posts) meet(o, BALL + POST); const wall = Math.min(x ? ((Math.sign(x) * (LONG - BALL)) - c.u) / x : 9, y ? ((Math.sign(y) * (WIDE - BALL)) - c.v) / y : 9); if (wall < best) { best = Math.max(0, wall); hit = null; }
  const u = c.u + x * best, v = c.v + y * best, ball = hit && T.balls.includes(hit) ? hit : null; return { u, v, d: best, ball, a: ball ? Math.atan2(ball.v - v, ball.u - u) : 0 };
}
// Testteki yapay oyuncu: her top ve delik için gereken açıyı bulur, yolu açık ve kesmesi en az olanı seçer.
export function choose(T) {
  const c = T.balls[0], free = (p, q, skip) => T.balls.concat(T.posts.map(o => ({ ...o, post: 1 }))).every(o => { if (skip.includes(o) || o.in) return true; const a = q.u - p.u, b = q.v - p.v, l = a * a + b * b || 1, t = clamp(((o.u - p.u) * a + (o.v - p.v) * b) / l, 0, 1); return Math.hypot(p.u + a * t - o.u, p.v + b * t - o.v) > BALL * (o.post ? 1 : 2) + (o.post ? POST : 0); }); let best = null, top = -1;
  for (const b of T.balls) if (b !== c && !b.in) for (const H of HOLES) { const h = { u: H.u * .985, v: H.v * .97 }, d = Math.hypot(h.u - b.u, h.v - b.v), g = { u: b.u - (h.u - b.u) / d * BALL * 2, v: b.v - (h.v - b.v) / d * BALL * 2 }, l = Math.hypot(g.u - c.u, g.v - c.v), cut = ((g.u - c.u) * (h.u - b.u) + (g.v - c.v) * (h.v - b.v)) / (l * d || 1); if (cut < .25 || Math.abs(g.u) > LONG - BALL * .6 || Math.abs(g.v) > WIDE - BALL * .6 || !free(c, g, [c, b]) || !free(b, h, [c, b])) continue; const s = cut * 2 - (l + d) * .22; if (s > top) { top = s; best = { a: Math.atan2(g.v - c.v, g.u - c.u), p: clamp((1.5 + (l + d) * .75 / cut - SOFT) / (FAST - SOFT), .15, 1) }; } }
  if (best) return best; const o = T.balls.slice(1).filter(live).sort((p, q) => Math.hypot(p.u - c.u, p.v - c.v) - Math.hypot(q.u - c.u, q.v - c.v))[0]; return { a: o ? Math.atan2(o.v - c.v, o.u - c.u) : 0, p: .6 };
}

Object.assign(Game.prototype, {
  billiardRules() { return RULES[this.mode?.id] || RULES.klasik; },
  billiardHole(Q, R) { return R.free ? R.hole : Math.max(.165, R.hole - Q.no * .005); },
  billiardTurn() { return this.H > this.W * 1.05; },
  billiardStart() { const Q = { no: 0, t: 0, at: 0, phase: 'diz', face: 0, power: 0, pull: null, grab: null, hist: [], shots: 0, n: 0, empty: 0, sunk: [], cueIn: false, fist: false, joy: 0, sad: 0, chain: 0, balls: [], posts: [], total: 0 }; this.billiardRack(Q); return Q; },
  // Yeni masa: toplar her masada biraz çoğalır; tek masalarda üçgen, çiftlerde dağınık dizilir. Üçüncü masadan sonra zıplatan direkler gelir. Altın top pil taşır.
  billiardRack(Q) {
    const R = this.billiardRules(), n = Math.min(9, 4 + Q.no), rnd = () => Math.random(), B = [{ u: -1.15, v: 0, x: 0, y: 0, k: -1 }], posts = []; if (Q.no >= 2 && !R.calm) for (const [u, v] of [[[0, 0]], [[-.2, -.5], [-.2, .5]], [[.35, 0], [-.45, -.55], [-.45, .55]]][Q.no % 3]) posts.push({ u, v, t: 9 });
    const ok = (u, v, r = BALL * 2.6) => B.every(b => Math.hypot(b.u - u, b.v - v) > r) && posts.every(o => Math.hypot(o.u - u, o.v - v) > BALL + POST + .05) && HOLES.every(h => Math.hypot(h.u - u, h.v - v) > .34);
    if (Q.no % 2 === 0 && Q.no) { let i = 0; for (let r = 0; i < n; r++) for (let j = 0; j <= r && i < n; j++, i++) B.push({ u: 1.0 + r * BALL * 1.76, v: (j - r / 2) * BALL * 2.04, x: 0, y: 0, k: i % INKS.length }); } else for (let i = 0; i < n; i++) { let u, v, g = 0; do { u = -.55 + rnd() * 2.45; v = (rnd() - .5) * 1.8; } while (!ok(u, v) && g++ < 200); B.push({ u, v, x: 0, y: 0, k: i % INKS.length }); }
    if (Q.no) B[1 + Math.floor(rnd() * n)].gold = true; Object.assign(Q, { balls: B, posts, phase: 'diz', at: 0, sunk: [], count: n }); this.billiardFace(Q);
  },
  billiardFace(Q) { const c = Q.balls[0], o = Q.balls.slice(1).filter(live).sort((p, q) => Math.hypot(p.u - c.u, p.v - c.v) - Math.hypot(q.u - c.u, q.v - c.v))[0]; if (o) Q.face = Math.atan2(o.v - c.v, o.u - c.u); },
  billiardHand(Q, hands) { if (this.touch) { const p = this.billiardPad; return p?.on ? { x: p.x, y: p.y, id: 't' + p.id } : null; } const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (h && h.id !== Q.hand) Q.fist = false; Q.hand = h?.id ?? null; if (!h) return null; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return Q.fist ? { x: h.c.x, y: h.c.y, id: h.id } : null; },
  billiard(dt, hands) {
    const Q = this.billiard_ ||= this.billiardStart(), R = this.billiardRules(), pad = this.touch ? this.billiardPad : null, h = this.billiardHand(Q, hands), S = Math.min(this.W, this.H) * (this.touch ? .36 : .30); this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); for (const o of Q.posts) o.t += dt; for (const b of Q.sunk) b.t += dt; if (this.ending > 0) return;
    if (Q.phase === 'diz' && Q.at > .9) { Q.phase = 'hazir'; Q.at = 0; }
    if (Q.phase === 'hazir') {
      if (h) { if (!Q.grab || Q.grab.id !== h.id) { Q.grab = { ...h }; Q.hist = []; this.say('tick', .5); } const x = (h.x - Q.grab.x) / S, y = (h.y - Q.grab.y) / S, p = Math.hypot(x, y); Q.pull = { p: Math.min(1, p), a: p > .06 ? this.billiardTurn() ? Math.atan2(-x, y) : Math.atan2(-y, -x) : Q.face, t: Q.t }; Q.hist.push(Q.pull); while (Q.hist[0].t < Q.t - .12) Q.hist.shift(); if (p > .06) Q.face = Q.pull.a; Q.power = Q.pull.p; }
      // Bırakınca vurur. Kamerada el açılırken kaydığı için az önceki çekiş geçerlidir; el görüntüden çıkarsa vuruş olmaz.
      else if (Q.grab) { const p = this.touch ? Q.pull : Q.hist[0], gone = !this.touch && Q.hand == null; Q.grab = Q.pull = null; Q.power = 0; if (p && p.p > .12 && !gone) this.billiardHit(Q, p.p, p.a); }
      else if (pad) { Q.face += (pad.dir || 0) * dt * (pad.slow ? .25 : 1.3); if (pad.held) { const u = pad.held / 1.1 % 2; Q.power = clamp(u < 1 ? u : 2 - u, .08, 1); } else if (pad.go) { this.billiardHit(Q, Q.power, Q.face); Q.power = 0; } else Q.power = 0; }
    } if (pad) pad.go = 0;
    if (Q.phase === 'vurus' && Q.at > .13) { const c = Q.balls[0]; Q.phase = 'yol'; Q.at = 0; c.x = Math.cos(Q.face) * Q.speed; c.y = Math.sin(Q.face) * Q.speed; Q.pots = 0; Q.cueIn = false; this.say('puck', .5 + Q.speed / FAST * .5); }
    if (Q.phase === 'yol') {
      let loud = 0; roll(Q, dt, this.billiardHole(Q, R), (who, v, b) => { if (who === 'delik') this.billiardPot(Q, b); else if (who === 'direk') { this.say('bounce', .7); } else if (v > .25) loud = Math.max(loud, who === 'top' ? v : v * .5); }); if (loud) this.say('puck', clamp(loud / 5, .12, .8));
      if (Q.at > .1 && Q.balls.every(b => b.in || !b.x && !b.y) || Q.at > 14) this.billiardRest(Q, R);
    }
  },
  billiardHit(Q, p, a) { Q.speed = SOFT + (FAST - SOFT) * p; Q.back = p; Q.face = a; Q.shots++; Q.n++; Q.phase = 'vurus'; Q.at = 0; this.say('whoosh', .4 + p * .3); },
  billiardPot(Q, b) {
    b.t = 0; Q.sunk.push(b); const p = this.billiardPoint(b.in.u, b.in.v); if (b === Q.balls[0]) { Q.cueIn = true; this.say('miss'); this.burst(p.x, p.y, '#ffffff', 12); return; }
    Q.pots++; Q.total++; Q.joy = 1.3; const n = (b.gold ? 6 : 3) + (Q.pots - 1) * 2; this.gain(n, p.x, p.y); this.burst(p.x, p.y, b.gold ? '#ffd23a' : INKS[b.k], b.gold ? 30 : 16); this.say('catch'); if (Q.pots > 1 || b.gold) this.say('star');
  },
  // Toplar durdu: boş vuruşlar sayılır, düşen beyaz top masaya döner, boşalan masa yeniden dizilir.
  billiardRest(Q, R) {
    for (const b of Q.balls) b.x = b.y = 0; let out = Q.cueIn; if (Q.pots) { Q.empty = 0; Q.chain++; } else { Q.chain = 0; if (++Q.empty >= EMPTY) { Q.empty = 0; out = true; } } this.series = Q.chain; this.bestSeries = Math.max(this.bestSeries, Q.chain);
    if (Q.cueIn) { const c = Q.balls[0]; let u = -1.15, v = 0; for (let i = 0; i < 80 && Q.balls.some(b => b !== c && !b.in && Math.hypot(b.u - u, b.v - v) < BALL * 2.3) || Q.posts.some(o => Math.hypot(o.u - u, o.v - v) < BALL + POST + .03); i++) { u = -1.6 + (i % 9) * .12; v = ((i / 9 | 0) % 9 - 4) * .2; } Object.assign(c, { u, v, in: null, x: 0, y: 0, back: Q.t }); Q.sunk = Q.sunk.filter(b => b !== c); Q.cueIn = false; Q.empty = 0; }
    const clear = Q.balls.slice(1).every(b => b.in); if (clear) { const p = this.billiardPoint(0, 0); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 36); this.say('goal'); this.say('cheer', .7); this.confetti?.(); Q.joy = 2; Q.no++; if (!R.free && this.lives < 3 && !out && Q.no % 3 === 0) this.lives++; }
    if (out) { Q.sad = 1.2; if (R.free) this.say('bonk', .5); else { this.lose(.9); if (this.ending > 0) return; } }
    if (clear) this.billiardRack(Q); else { Q.phase = 'hazir'; Q.at = 0; this.billiardFace(Q); }
  },

  // ---- çizim
  billiardPoint(u, v, y = 0) { if (this.deep_) return this.view.scene.spot(u, v, y, this.W, this.H); const { W, H } = this, k = this.billiardTurn(), s = k ? Math.min(W * .82 / 2.5, H * .66 / 4.7) : Math.min(W * .86 / 4.7, H * .70 / 2.5); return { x: W / 2 + (k ? v : u) * s, y: H * .56 + (k ? -u : v) * s, s }; },
  billiardDraw(x, dt = .016) {
    const Q = this.billiard_ ||= this.billiardStart(), { W, H } = this, R = this.billiardRules(), end = this.over || this.ending > 0, way = Q.phase === 'hazir' && !end ? trace(Q, Q.face) : null, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end, way, R, hole: this.billiardHole(Q, R), turn: this.billiardTurn() }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.billiardFlat(x, Q, R, way);
    if (!end) { // Üstteki kart: masada kalan toplar, klasikte boş vuruş hakkı.
      const u = clamp(Math.min(W, H) * .030, 12, 24), y = H > W ? Math.max(H * .17, 118) : u * 1.7, B = Q.balls.slice(1), m = R.free ? 0 : EMPTY, w = u * (B.length * 1.25 + (m ? m * 1.05 + 1.1 : 0) + .9), a = W / 2 - w / 2; x.fillStyle = '#10182ec8'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = u * .1; x.beginPath(); x.roundRect(a, y - u, w, u * 2, u); x.fill(); x.stroke(); B.forEach((b, i) => { const c = a + u * (1.08 + i * 1.25); x.globalAlpha = b.in ? .25 : 1; x.fillStyle = b.gold ? '#ffd23a' : INKS[b.k]; x.beginPath(); x.arc(c, y, u * .48, 0, TAU); x.fill(); x.fillStyle = '#ffffffc0'; x.beginPath(); x.arc(c - u * .15, y - u * .17, u * .13, 0, TAU); x.fill(); }); x.globalAlpha = 1; for (let i = 0; i < m; i++) { const c = a + w - u * (.95 + (m - 1 - i) * 1.05), on = i < m - Q.empty; x.strokeStyle = on ? '#8fe6ff' : '#ff6a5a'; x.lineWidth = u * .2; x.lineCap = 'round'; x.beginPath(); if (on) { x.moveTo(c - u * .25, y + u * .38); x.lineTo(c + u * .25, y - u * .38); } else { x.moveTo(c - u * .24, y - u * .24); x.lineTo(c + u * .24, y + u * .24); x.moveTo(c + u * .24, y - u * .24); x.lineTo(c - u * .24, y + u * .24); } x.stroke(); }
    } x.restore();
  },
  billiardFlat(x, Q, R, way) {
    const { W, H } = this, P = (a, b) => this.billiardPoint(a, b), s = P(0, 0).s, k = this.billiardTurn(), box = (e, f) => { const p = P(0, 0), a = (k ? WIDE : LONG) + e, b = (k ? LONG : WIDE) + e; x.fillStyle = f; x.beginPath(); x.roundRect(p.x - a * s, p.y - b * s, a * 2 * s, b * 2 * s, e * s + 2); x.fill(); }; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#5b3a2a'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; box(.22, '#8a4f2a'); box(0, '#1f8f6a'); const dot = (a, b, r, f) => { const p = P(a, b); x.fillStyle = f; x.beginPath(); x.arc(p.x, p.y, r * s, 0, TAU); x.fill(); }; for (const h of HOLES) dot(h.u, h.v, R.hole, '#14161c'); for (const o of Q.posts) dot(o.u, o.v, POST, '#ff5a3c');
    if (way) { const c = P(Q.balls[0].u, Q.balls[0].v), g = P(way.u, way.v); x.strokeStyle = '#ffffffb0'; x.lineWidth = 2; x.beginPath(); x.moveTo(c.x, c.y); x.lineTo(g.x, g.y); if (way.ball) { const q = P(way.ball.u, way.ball.v), e = P(way.ball.u + Math.cos(way.a) * .4 * R.look, way.ball.v + Math.sin(way.a) * .4 * R.look); x.moveTo(q.x, q.y); x.lineTo(e.x, e.y); } x.stroke(); const b = P(Q.balls[0].u - Math.cos(Q.face) * (.16 + Q.power * .5), Q.balls[0].v - Math.sin(Q.face) * (.16 + Q.power * .5)), d = P(Q.balls[0].u - Math.cos(Q.face) * 1.6, Q.balls[0].v - Math.sin(Q.face) * 1.6); x.strokeStyle = '#e8c088'; x.lineWidth = s * .05; x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(d.x, d.y); x.stroke(); }
    for (const b of Q.balls) if (!b.in) { dot(b.u, b.v, BALL, b.k < 0 ? '#ffffff' : b.gold ? '#ffd23a' : INKS[b.k]); dot(b.u - .02, b.v - .02, BALL * .25, '#ffffffa0'); } const n = Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba', z = Math.min(W, H) * .2; if (hasSprite(n)) x.drawImage(sprite(n), 8, H - z - 8, z, z);
  },
});
