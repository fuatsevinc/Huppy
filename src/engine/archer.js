// Hedef okçusu: maskot çayırda vantuzlu oklar atar. Basılı tutunca (kamerada yumruk yapınca) yay gerilir, nişan elin olduğu yere gider; bırakınca ok fırlar ve hedefe yapışır.
// Hedefler önce durur, sonra kayar, sallanır, çitin arkasından çıkar. Ok yolda zaman geçirir: kayan hedefin önüne nişan alınır. Rüzgâr oku yana iter, tulumu ve oku bunu gösterir.
// Klasik: üç can; boşa giden ok ve süresi dolan hedef can götürür. Süreli: 90 saniye. Sakin: hedefler ağır, rüzgâr yok, yakına düşen ok hedefe çekilir.
// Dünya: x sağa, y yukarı, z ileri, birim metre. Nişan, kameradan (EYE) çıkan doğrunun eğimidir: a yana, b yukarı. Görüntü archer3d.js içindedir; cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, soft = k => k * k * (3 - 2 * k);
export const EYE = { x: 0, y: 2.35, z: -5.2 }, SPEED = 36, DRAW = .32, SIDE = .30, LOW = -.13, HIGH = .30, FAR = 34;   // DRAW: yayın gerilme süresi. SIDE, LOW, HIGH: nişanın gidebildiği yer
export const RINGS = [[.27, 5, '#ffc928'], [.52, 3, '#ef3f34'], [.77, 2, '#2f8fe8'], [1.06, 1, '#ffffff']];
export const RULES = { klasik: { stay: [15, 6], many: 1, wind: 1 }, sure: { stay: [11, 7], many: 2, wind: 1, free: true }, sakin: { stay: [1e9, 1e9], many: 2, wind: 0, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'archer', icon: 'yay-hedef', lives: 3, plain: true, ownEnd: true, load: root => import('./archer3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [40, 150, 350] }, { id: 'sure', how: 'archerRush', def: { lives: 0, time: 90 }, stars: [70, 170, 280] }, { id: 'sakin', how: 'archerCalm', def: { lives: 0, time: 90, calm: true }, stars: [80, 160, 230] }] });
SPRITES.push('yay-hedef');
// Hedefin t anındaki yeri. up: ne kadar göründüğü (çitin arkasındaki hedef saklanır).
export function spot(o, t) {
  const v = o.go; if (o.k === 'kay') return { x: o.x0 + o.w * Math.sin(t * v / o.w + o.s), y: o.y0, z: o.z, up: 1 };
  if (o.k === 'sal') { const L = 2.4, g = .40 * Math.sin(t * v * .62 + o.s); return { x: o.x0 + L * Math.sin(g), y: o.y0 + L - L * Math.cos(g), z: o.z, up: 1, g }; }
  if (o.k === 'cik') { const u = ((t * v * .16 + o.s) % 1 + 1) % 1, up = soft(clamp(Math.min(u, .72 - u) * 9, 0, 1)); return { x: o.x0, y: o.y0 - (1 - up) * o.r * 2.3, z: o.z, up }; }
  return { x: o.x0, y: o.y0, z: o.z, up: 1 };
}
export const windAt = (Q, z) => Q.wind * .034 * z;
export const balloon = (b, t) => ({ x: b.x + b.dir * b.v * (t - b.t), y: b.y + .3 * Math.sin(t * 1.3 + b.s), z: b.z });
// Testteki yapay oyuncu: süresi en az kalan hedefi seçer, okun yolda geçireceği süreyi ve rüzgârı katar. Sonuç nişan eğimi ya da null.
export function aimAt(Q, wait = .12) {
  let best = null, left = 1e9; for (const o of Q.targets) if (!o.hit && !o.out && Q.t - o.t > .4) { const l = o.stay - (Q.t - o.t), T = Q.t + wait + o.z / SPEED, p = spot(o, T); if (p.up > .9 && l < left) { left = l; best = p; } }
  return best && { a: (best.x - windAt(Q, best.z) - EYE.x) / (best.z - EYE.z), b: (best.y - EYE.y) / (best.z - EYE.z) };
}

Object.assign(Game.prototype, {
  archerRules() { return RULES[this.mode?.id] || RULES.klasik; },
  archerStart() { const Q = { seed: Math.floor(Math.random() * 900), n: 0, t: 0, hits: 0, shots: 0, bulls: 0, chain: 0, a: 0, b: .06, draw: 0, held: 0, phase: 'bos', at: 0, arrow: null, targets: [], air: null, next: 9, wind: 0, blow: 0, path: [], joy: 0, sad: 0, auto: null, stuck: [] }; this.archerFill(Q); return Q; },
  archerRnd(Q) { return hash(Q.seed + 500 + Q.n++ * 1.37); },
  archerLevel(Q) { return Math.floor(Q.hits / 4); },
  archerFill(Q) {
    const R = this.archerRules(), L = this.archerLevel(Q), many = R.calm ? 2 : Math.min(3, R.many + (L >= 2) + (L >= 6)), live = Q.targets.filter(o => !o.hit && !o.out);
    while (live.length < many) { const lanes = [-.19, 0, .19].filter(a => !Q.targets.some(o => o.lane === a)); if (!lanes.length) return; const o = this.archerTarget(Q, R, L, live.length, lanes); Q.targets.push(o); live.push(o); }
  },
  // Yeni hedef: türler sırayla katılır, uzaklık ve küçüklük seviyeyle artar. Boş bir şeride konur ki hedefler üst üste binmesin.
  archerTarget(Q, R, L, others, lanes) {
    const kinds = ['dur', 'kay', 'sal', 'cik'], open = Math.min(4, R.calm ? 1 + (L >= 2) : 1 + L), k = Q.hits < 3 ? 'dur' : kinds[Math.floor(this.archerRnd(Q) * open)], far = Math.min(1, (R.calm ? .3 : .55 + L * .09)), z = 10 + this.archerRnd(Q) * 15 * far, d = z - EYE.z, r = Math.max(R.calm ? 1.05 : Math.max(.62, 1 - L * .03), d * (R.calm ? .058 : .042));
    const lane = lanes[Math.floor(this.archerRnd(Q) * lanes.length)], a = lane + (this.archerRnd(Q) - .5) * .03, y0 = k === 'cik' ? r + .95 : k === 'sal' ? 1.5 + r + this.archerRnd(Q) * d * .07 : r + .75 + this.archerRnd(Q) * d * (k === 'dur' ? .05 : .08);
    return { id: Q.n, k, lane, z, r, x0: a * d, y0, w: d * .042, s: this.archerRnd(Q) * TAU, go: R.calm ? .55 : Math.min(2.8, .9 + L * .12), t: Q.t, stay: Math.max(R.stay[1], R.stay[0] - L * .5) + others * 3, hit: null, out: 0 };
  },
  archerView() { const tall = this.H > this.W, k = this.H / 2 / (tall ? .60 : .404), s = tall ? -.02 : -.05; return { tall, k, s }; },
  archerPoint(x, y, z) { const V = this.archerView(), d = Math.max(.5, z - EYE.z); return { x: this.W / 2 + (x - EYE.x) / d * V.k, y: this.H / 2 - ((y - EYE.y) / d - V.s) * V.k, s: V.k / d }; },
  archerSight(a, b) { const V = this.archerView(); return { x: this.W / 2 + a * V.k, y: this.H / 2 - (b - V.s) * V.k }; },
  archerTo(x, y) { const V = this.archerView(); return { a: clamp((x - this.W / 2) / V.k, -SIDE, SIDE), b: clamp((this.H / 2 - y) / V.k + V.s, LOW, HIGH) }; },
  // Yayı tutan el: parmak ekrandayken ya da el yumrukken gergindir. Parmakta nişan biraz yukarıdadır ki hedefin üstü kapanmasın.
  archerHand(Q, hands) {
    const { W, H } = this; if (this.touch) { const p = this.archerPad; if (!p) return { hold: false }; const tap = p.tap; p.tap = null; if (tap) return { tap: this.archerTo(tap.x, tap.y) }; return { hold: p.on || p.key, dir: p.dir, to: p.on ? this.archerTo(p.x, p.y - (p.old > .16 ? Math.min(W, H) * .11 * Math.min(1, (p.old - .16) * 5) : 0)) : null }; }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (h && h.id !== Q.hand) Q.fist = false; Q.hand = h?.id ?? null; if (!h) { Q.fist = false; return { hold: false, gone: true }; } const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return { hold: Q.fist, to: this.archerTo(W / 2 + (h.c.x - W / 2) * 1.25, H / 2 + (h.c.y - H * .55) * 1.35) };
  },
  archer(dt, hands) {
    const Q = this.archer_ ||= this.archerStart(), R = this.archerRules(); this.stars = this.mode?.stars; const h = Math.min(dt, .05); Q.t += h; Q.at += h; Q.joy = Math.max(0, Q.joy - h); Q.sad = Math.max(0, Q.sad - h); Q.blow += (Q.wind - Q.blow) * (1 - Math.exp(-h * 2)); if (Q.arrow) this.archerFly(Q, R); if (this.ending > 0) return;
    const I = this.archerHand(Q, hands); if (I.tap && Q.phase !== 'uc') { Q.auto = I.tap; }
    // Nişan elin peşinden kayar. Yay uzun süre gergin kalınca kol yorulur, nişan hafifçe salınır.
    const to = Q.auto || I.to; if (to) { const e = 1 - Math.exp(-h * 16); Q.a += (to.a - Q.a) * e; Q.b += (to.b - Q.b) * e; } if (I.dir) { Q.a = clamp(Q.a + I.dir[0] * h * .26, -SIDE, SIDE); Q.b = clamp(Q.b - I.dir[1] * h * .26, LOW, HIGH); }
    Q.path.push({ a: Q.a, b: Q.b, t: Q.t }); while (Q.path[0].t < Q.t - .12) Q.path.shift();
    if (Q.phase === 'uc' && !Q.arrow && Q.at > .30) { Q.phase = 'bos'; Q.at = 0; }
    if (Q.phase === 'bos' && (I.hold || Q.auto)) { Q.phase = 'ger'; Q.at = 0; Q.draw = 0; this.say('tick', .7); }
    if (Q.phase === 'ger') { const u = Q.draw; Q.draw = Math.min(1, Q.draw + h / DRAW); if (u < 1 && Q.draw === 1) this.say('go', .35); if (Q.auto) { if (Q.draw === 1 && Q.at > .42) { Q.auto = null; this.archerLoose(Q, R, Q); } } else if (!I.hold) { if (I.gone || Q.draw < 1) { Q.phase = 'bos'; Q.at = 0; } else this.archerLoose(Q, R, this.touch ? Q : Q.path[0]); } } else Q.draw = Math.max(0, Q.draw - h * 6);
    // Hedeflerin süresi, balon ve yenileri.
    for (const o of Q.targets) { if (!o.hit && !o.out && Q.t - o.t > o.stay && !(Q.arrow?.on === o)) { o.out = Q.t; Q.chain = 0; this.series = 0; Q.sad = 1; const p = this.archerPoint(o.x0, o.y0, o.z); this.burst(p.x, p.y, '#cfd6e6', 10); if (R.free) this.say('miss', .6); else this.lose(.9); if (this.ending > 0) return; } }
    Q.targets = Q.targets.filter(o => o.hit ? Q.t - o.hit.t < 1.25 : o.out ? Q.t - o.out < .6 : true); this.archerFill(Q);
    if (!Q.air && Q.t > Q.next) { const dir = this.archerRnd(Q) < .5 ? -1 : 1, z = 15; Q.air = { dir, z, x: -dir * 8.5, y: 5.2 + this.archerRnd(Q) * 1.4, v: R.calm ? 1.3 : 2, t: Q.t, s: this.archerRnd(Q) * 9 }; } if (Q.air && Q.air.v * (Q.t - Q.air.t) > 17) { Q.air = null; Q.next = Q.t + 7; }
  },
  archerLoose(Q, R, s) {
    let { a, b } = s; Q.shots++; Q.phase = 'uc'; Q.at = 0; Q.draw = 0;
    // Sakin sürümde yakına bakan nişan hedefin ortasına doğru çekilir.
    if (R.calm) { let near = null, d0 = 1; for (const o of Q.targets) if (!o.hit && !o.out) { const p = spot(o, Q.t + o.z / SPEED), x = (p.x - EYE.x) / (p.z - EYE.z), y = (p.y - EYE.y) / (p.z - EYE.z), d = Math.hypot(x - a, y - b) / (o.r / (p.z - EYE.z)); if (d < 2.2 && d < d0 * 2.2) { d0 = d / 2.2; near = { x, y }; } } if (near) { a += (near.x - a) * .75; b += (near.y - b) * .75; } }
    Q.arrow = { a, b, t: Q.t, wind: Q.wind, z: 0, seen: new Set() }; this.say('whoosh', .8); this.say('kick', .25);
  },
  // Okun z uzaklığındaki yeri.
  archerRay(A, z) { return { x: EYE.x + A.a * (z - EYE.z) + A.wind * .034 * z, y: EYE.y + A.b * (z - EYE.z), z }; },
  archerFly(Q, R) {
    const A = Q.arrow, z = Math.min(FAR, (Q.t - A.t) * SPEED); let got = null;
    for (const o of [...Q.targets].sort((p, q) => p.z - q.z)) { if (o.hit || o.out || A.seen.has(o) || o.z > z) continue; A.seen.add(o); const p = spot(o, A.t + o.z / SPEED), w = this.archerRay(A, o.z), d = Math.hypot(w.x - p.x, w.y - p.y) / o.r; if (d <= RINGS[3][0] && p.up > .45) { got = { o, p, w, d }; break; } }
    if (!got && Q.air && !A.seen.has(Q.air) && z >= Q.air.z) { A.seen.add(Q.air); const p = balloon(Q.air, A.t + Q.air.z / SPEED), w = this.archerRay(A, p.z); if (Math.hypot(w.x - p.x, w.y - p.y) < .85) { const s = this.archerPoint(p.x, p.y, p.z); this.gain(5, s.x, s.y); this.burst(s.x, s.y, '#ff6fae', 26); this.say('pop'); Q.air = null; Q.next = Q.t + 9; Q.joy = 1; A.pop = true; } }
    A.z = z; if (got) this.archerHit(Q, R, got); else if (z >= FAR || this.archerRay(A, z).y < .05) { Q.arrow = null; Q.at = 0; if (!A.pop) this.archerMiss(Q, R, A, z); }
  },
  archerHit(Q, R, { o, p, w, d }) {
    const ring = RINGS.findIndex(q => d <= q[0]), [, v, c] = RINGS[ring], far = o.z > 18 ? 1 : 0; o.hit = { x: w.x - p.x, y: w.y - p.y, t: Q.t, at: p, ring }; Q.arrow = null; Q.at = 0; Q.hits++; Q.chain++; Q.bulls += ring === 0; Q.joy = ring === 0 ? 1.4 : .8; this.series = Q.chain; this.bestSeries = Math.max(this.bestSeries, Q.chain); const n = v + far + (Q.chain >= 5 ? 1 : 0), s = this.archerPoint(w.x, w.y, o.z); this.gain(n, s.x, s.y); this.burst(s.x, s.y, c, ring ? 12 : 26); this.say('bounce', .8); if (ring) this.say('catch'); else this.say('star');
    if (Q.hits % 4 === 0) { const L = this.archerLevel(Q); if (R.wind && L >= 2) { const m = .35 + Math.min(.65, L * .07); Q.wind = (this.archerRnd(Q) < .5 ? -1 : 1) * m * (.6 + this.archerRnd(Q) * .4); this.say('go', .5); } if (Q.hits % 12 === 0) { this.say('cheer', .7); this.confetti?.(); } }
  },
  archerMiss(Q, R, A, z) { const w = this.archerRay(A, z), s = this.archerPoint(w.x, Math.max(0, w.y), w.z); Q.chain = 0; this.series = 0; Q.sad = 1; this.burst(s.x, s.y, '#dfe8c8', 8); if (R.free) this.say('miss', .6); else this.lose(.9); },

  // ---- çizim
  archerDraw(x, dt = .016) {
    const Q = this.archer_ ||= this.archerStart(), { W, H } = this, M = Math.min(W, H), end = this.over || this.ending > 0, R = this.archerRules(), art = this.view?.scene?.render?.({ Q, V: this.archerView(), W, H, t: this.clock, dt, end, ray: z => this.archerRay(Q.arrow, z) }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.archerFlat(x, Q); x.lineCap = 'round';
    if (!end) {
      // Hedefin kalan süresi: üstünde kısalan yay.
      if (!R.calm) for (const o of Q.targets) { if (o.hit || o.out) continue; const left = 1 - (Q.t - o.t) / o.stay; if (left > .5) continue; const p = spot(o, Q.t), s = this.archerPoint(p.x, p.y, p.z), r = o.r * s.s * 1.22; if (p.up < .8) continue; x.strokeStyle = 'rgba(20,20,40,.35)'; x.lineWidth = M * .011; x.beginPath(); x.arc(s.x, s.y, r, 0, TAU); x.stroke(); x.strokeStyle = left < .2 ? '#ff4a3a' : '#ffd23a'; x.lineWidth = M * .008; x.beginPath(); x.arc(s.x, s.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * left * 2); x.stroke(); }
      // Nişan halkası: yay gerildikçe daralır, hazır olunca yeşillenir.
      const s = this.archerSight(Q.a, Q.b), on = Q.phase === 'ger', full = on && Q.draw === 1, r = M * (on ? .070 - .034 * Q.draw : .046); if (Q.phase !== 'uc') { x.globalAlpha = on ? 1 : .6; for (const [w, c] of [[M * .012, 'rgba(20,20,40,.55)'], [M * .006, full ? '#5cff8f' : '#ffffff']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(s.x, s.y, r, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, C = Math.cos(a), S = Math.sin(a); x.moveTo(s.x + C * r * .72, s.y + S * r * .72); x.lineTo(s.x + C * r * 1.35, s.y + S * r * 1.35); } x.stroke(); } x.fillStyle = full ? '#5cff8f' : '#fff'; x.beginPath(); x.arc(s.x, s.y, M * .006, 0, TAU); x.fill(); x.globalAlpha = 1; }
      // Rüzgâr: yönü ve gücü, bir ile üç arası ok başı.
      if (Math.abs(Q.wind) > .05) { const tall = H > W, r = clamp(M * .045, 18, 34), X = W / 2, Y = tall ? Math.max(H * .19, 132) : r * 1.6, d = Math.sign(Q.wind), n = Math.abs(Q.wind) > .72 ? 3 : Math.abs(Q.wind) > .42 ? 2 : 1; x.fillStyle = 'rgba(18,28,58,.74)'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = r * .09; x.beginPath(); x.roundRect(X - r * 2.2, Y - r, r * 4.4, r * 2, r); x.fill(); x.stroke(); x.lineWidth = r * .24; x.lineJoin = 'round'; for (let i = 0; i < 3; i++) { x.strokeStyle = i < n ? '#8fe6ff' : 'rgba(255,255,255,.22)'; const c = X + d * r * ((i - 1) * .95 + .16 * Math.sin(this.clock * 5 - i)); x.beginPath(); x.moveTo(c - d * r * .22, Y - r * .45); x.lineTo(c + d * r * .22, Y); x.lineTo(c - d * r * .22, Y + r * .45); x.stroke(); } }
    } x.restore();
  },
  archerFlat(x, Q) {
    const { W, H } = this, P = (a, b, c) => this.archerPoint(a, b, c), y0 = P(0, 0, 60).y; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#a9dcf7'; x.fillRect(0, 0, W, y0); x.fillStyle = '#6fb24a'; x.fillRect(0, y0, W, H - y0); x.globalAlpha = 1;
    for (const o of [...Q.targets].sort((a, b) => b.z - a.z)) { const p = o.hit?.at || spot(o, Q.t), s = P(p.x, p.y, p.z), g = P(p.x, 0, p.z), r = o.r * s.s * (o.out ? Math.max(0, 1 - (Q.t - o.out) * 2) : Math.min(1, (Q.t - o.t) * 4)); x.strokeStyle = '#8a5a33'; x.lineWidth = r * .18; x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(g.x, g.y); x.stroke(); for (let i = 3; i >= 0; i--) { x.fillStyle = RINGS[i][2]; x.beginPath(); x.arc(s.x, s.y, r * Math.min(1, RINGS[i][0]), 0, TAU); x.fill(); } if (o.hit) { x.fillStyle = INK; x.beginPath(); x.arc(s.x + o.hit.x * s.s, s.y - o.hit.y * s.s, r * .1, 0, TAU); x.fill(); } if (o.k === 'cik') { x.fillStyle = '#3f8a35'; const f = P(o.x0, .9, o.z); x.fillRect(f.x - r * 1.5, f.y, r * 3, g.y - f.y); } }
    if (Q.air) { const p = balloon(Q.air, Q.t), s = P(p.x, p.y, p.z); x.fillStyle = '#ff6fae'; x.beginPath(); x.ellipse(s.x, s.y, s.s * .6, s.s * .75, 0, 0, TAU); x.fill(); } if (Q.arrow) { const w = this.archerRay(Q.arrow, Q.arrow.z), s = P(w.x, w.y, w.z); x.fillStyle = '#ff5a2e'; x.beginPath(); x.arc(s.x, s.y, s.s * .14, 0, TAU); x.fill(); }
    const m = P(H > W ? -.55 : -.9, 0, 0), k = m.s * 1.9, n = Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) x.drawImage(sprite(n), m.x - k / 2, m.y - k, k, k);
  },
});
