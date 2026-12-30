// Tepe arabası: maskot arazi arabasıyla engebeli yolda gider. Oyuncu gaz ve fren verir; havadayken gaz burnu kaldırır, fren indirir.
// Klasik: üç can, yakıt pillerle dolar. Süreli: 90 saniyede en uzağa. Sakin: alçak tepeler, araba kendi doğrulur.
// Dünya: x ileri, y yukarı, birim metre. Araba tek gövdedir, iki tekerlek yaylıdır. Görüntü climber3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const WHEEL = .5, AXLE = 1.12, REST = .62, HEAD = 1.86, PULL = 13, TOP = 15.5, EVERY = 24;   // AXLE: tekerleğin ortadan uzaklığı. REST: yayın boşta uzunluğu. HEAD: başın gövde ortasından yüksekliği. EVERY: ilk pillerin aralığı, uzaklaştıkça açılır
const SPRING = 95, DAMP = 9.5, GRIP = 1.15, TURN = 1.05, STEP = 1 / 240;   // gövdenin kütlesi 1, TURN dönme ataleti
// hill: tepelerin boyu (ilk, artış, en çok). fuel: dolu yakıtın yettiği saniye, 0 ise yakıt yoktur.
export const RULES = { klasik: { hill: [.6, .0016, 1.7], fuel: 24 }, sure: { hill: [.6, .0009, 1.15], fuel: 0, free: true }, sakin: { hill: [.38, .0002, .55], fuel: 0, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'climber', icon: 'arazi-arabasi', lives: 3, plain: true, ownEnd: true, load: root => import('./climber3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [25, 70, 130] }, { id: 'sure', how: 'climberRush', def: { lives: 0, time: 90 }, stars: [40, 80, 110] }, { id: 'sakin', how: 'climberCalm', def: { lives: 0, time: 90, calm: true }, stars: [40, 80, 110] }] });
SPRITES.push('arazi-arabasi', 'pil');
// Yolun yüksekliği: birkaç dalga üst üste. Başlangıç düzdür, uzaklaştıkça tepeler büyür. at: yolun tohumu.
export const ground = (Q, x) => { const [a, b, c] = Q.hill, k = Math.min(c, a + Math.max(0, x) * b) * clamp((x - 10) / 26, 0, 1), s = Q.at; return k * (2.5 * Math.sin(x * .105 + s) + 1.35 * Math.sin(x * .213 + s * 2.3) + .42 * Math.sin(x * .47 + s * 4.1) + .10 * Math.sin(x * 1.31 + s)); };
export const slope = (Q, x) => (ground(Q, x + .05) - ground(Q, x - .05)) / .1;

Object.assign(Game.prototype, {
  climberRules() { return RULES[this.mode?.id] || RULES.klasik; },
  climberStart() { const R = this.climberRules(), Q = { hill: R.hill, at: Math.random() * 40, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, gas: 0, t: 0, far: 0, fuel: 1, dry: 0, crash: 0, inv: 0, air: 0, flip: 0, last: 0, cells: [], next: 1, till: EVERY, wheels: [{ c: 0, spin: 0, v: 0, on: true }, { c: 0, spin: 0, v: 0, on: true }] }; Q.y = ground(Q, 0) + WHEEL + REST + .1; return Q; },
  // Kamerada elin yeri pedaldır: ortanın sağı gaz, solu fren. Kamerasız basılan yan ve oklar (touch.js) climberGas değerini yazar.
  climberPedal(Q, hands) { if (this.touch) return this.climberGas || 0; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return 0; const d = (h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .22); return Math.abs(d) < .18 ? 0 : clamp(d, -1, 1); },
  climber(dt, hands) {
    const Q = this.climber_ ||= this.climberStart(), R = this.climberRules(); this.stars = this.mode?.stars; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); let go = this.climberPedal(Q, hands); if (this.ending > 0 || Q.crash > 0) go = 0;
    while (Q.till < Q.x + 70) { const n = Q.next++, x = Q.till + Math.random() * 6, up = n % 4 === 3 ? 2.2 : .9; Q.cells.push({ x, y: ground(Q, x) + up }); Q.till = x + EVERY + (R.fuel ? Math.min(130, x * .055) : 0); } Q.cells = Q.cells.filter(c => !c.got && c.x > Q.x - 25);
    if (R.fuel && !(this.ending > 0)) { Q.fuel = Math.max(0, Q.fuel - dt / R.fuel * (1 + Q.x / 1600) * (.55 + .45 * Math.abs(go))); if (!Q.fuel) go = 0; } Q.gas += (go - Q.gas) * (1 - Math.exp(-dt * 14));
    for (let left = Math.min(dt, .05); left > 1e-6; left -= STEP) this.climberStep(Q, R, Math.min(STEP, left));
    if (Q.crash > 0) { Q.crash -= dt; if (Q.crash <= 0) this.climberUp(Q); return; } if (this.ending > 0) return;
    const m = Math.floor(Q.x / 10); if (m > Q.far) { const p = this.climberPoint(Q.x, Q.y + 1.6); this.gain(m - Q.far, p.x, p.y); Q.far = m; if (m % 25 === 0) { this.banner = { t: `${m * 10} m`, at: this.clock }; this.say('level'); } }
    for (const c of Q.cells) if (Math.abs(c.x - Q.x) < 1.7 && Math.abs(c.y - Q.y - .3) < 1.6) { c.got = true; Q.fuel = 1; const p = this.climberPoint(c.x, c.y); this.gain(2, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 10, .6); this.say('catch', 1.1); }
    // Havada tam dönüş ödüldür.
    const on = Q.wheels.some(w => w.on); if (on) { const n = Math.round(Q.flip / TAU); if (n && Q.air > .5) { const p = this.climberPoint(Q.x, Q.y + 2); this.gain(5 * Math.abs(n), p.x, p.y); this.banner = { t: '+5', at: this.clock }; this.say('star'); } if (Q.air > .45) { this.say('bonk', .6); Q.land = 1; } Q.air = Q.flip = 0; } else { Q.air += dt; Q.flip += Q.w * dt; } Q.land = Math.max(0, (Q.land || 0) - dt * 4);
    // Baş yere değerse ya da araba ters kalırsa devrilmiş sayılır. Yakıt bitip araba durursa da can gider.
    const hx = Q.x - Math.sin(Q.a) * HEAD, hy = Q.y + Math.cos(Q.a) * HEAD; if (!R.calm && !Q.inv && hy < ground(Q, hx) + .28) this.climberCrash(Q, R, 'bonk'); else if (R.fuel && !Q.fuel && Math.hypot(Q.vx, Q.vy) < .6) { Q.dry += dt; if (Q.dry > 1.2) this.climberCrash(Q, R, 'miss'); } else Q.dry = 0;
  },
  climberCrash(Q, R, s) { const p = this.climberPoint(Q.x, Q.y + 1); this.burst(p.x, p.y, '#ffd23a', 18); this.shake = .3; this.say(s, .7); Q.crash = 1.3; Q.dry = 0; if (!R.free) this.lose(.8); },
  climberUp(Q) { Q.a = Math.atan(slope(Q, Q.x)); Q.y = ground(Q, Q.x) + WHEEL + REST + .5; Q.vx = Q.vy = Q.w = Q.air = Q.flip = 0; Q.inv = 1.4; Q.fuel = 1; },
  climberStep(Q, R, h) {
    const s = Math.sin(Q.a), c = Math.cos(Q.a), gas = Q.gas; let fx = 0, fy = -PULL, tq = 0; const push = (px, py, x, y) => { fx += x; fy += y; tq += (px - Q.x) * y - (py - Q.y) * x; };
    Q.wheels.forEach((w, i) => {
      const o = i ? AXLE : -AXLE, ax = Q.x + c * o, ay = Q.y + s * o, wx = ax + s * REST, wy = ay - c * REST, k = slope(Q, wx), l = Math.hypot(1, k), nx = -k / l, ny = 1 / l, d = WHEEL - (wy - ground(Q, wx)) * ny; w.on = d > 0; const vx = Q.vx - Q.w * (wy - Q.y), vy = Q.vy + Q.w * (wx - Q.x), vt = vx * ny - vy * nx; if (!w.on) { w.c = Math.max(0, w.c - h * 4); w.v += (gas * 34 - w.v) * h * 5; w.spin += w.v * h; return; }
      w.c = Math.min(d, REST - .08); const vn = vx * nx + vy * ny, N = Math.max(0, SPRING * d + (d > REST - .1 ? 700 * (d - REST + .1) : 0) - DAMP * vn), most = N * GRIP; let T = gas > 0 ? gas * 6.4 * Math.max(0, 1 - vt / TOP) : gas < 0 ? (vt > .4 ? gas * 9 : gas * 4 * Math.max(0, 1 + vt / 5)) : -clamp(vt * 1.2, -.9, .9); T = clamp(T, -most, most); push(wx - nx * WHEEL, wy - ny * WHEEL, nx * N + ny * T, ny * N - nx * T); w.v = vt / WHEEL; w.spin += w.v * h;
    });
    // Gövdenin alt köşeleri, burnu ve tavanı toprağa girmez.
    for (const [px, py] of [[1.75, -.05], [-1.7, -.05], [1.5, .5], [-1.45, .7], [0, HEAD]]) { const x = Q.x + c * px - s * py, y = Q.y + s * px + c * py, k = slope(Q, x), l = Math.hypot(1, k), d = (ground(Q, x) - y) / l; if (d > 0) { const vx = Q.vx - Q.w * (y - Q.y), vy = Q.vy + Q.w * (x - Q.x), vn = (vy - vx * k) / l, vt = (vx + vy * k) / l, N = Math.max(0, 260 * d - 12 * vn), T = -clamp(vt * 3, -.5, .5) * N; push(x, y, (-k * N + T) / l, (N + k * T) / l); } }
    const up = Q.wheels.every(w => !w.on); if (up) tq += gas * 4.6 * TURN; if (R.calm) { const want = Math.atan(slope(Q, Q.x + Q.vx * .15)), e = Math.atan2(Math.sin(want - Q.a), Math.cos(want - Q.a)); tq += (e * 16 - Q.w * 5) * TURN; }
    Q.vx += fx * h; Q.vy += fy * h; Q.w += tq / TURN * h; Q.w *= 1 - h * (up ? .5 : 1.6); Q.vx *= 1 - h * .03; Q.x += Q.vx * h; Q.y += Q.vy * h; Q.a += Q.w * h; if (Q.x < -6) { Q.x = -6; Q.vx = Math.max(0, Q.vx); }
  },

  // ---- çizim
  climberPlace() { const { W, H } = this, s = Math.min(H / 9.8, W / 8.6), Q = this.climber_; return { s, x: W * (W > H ? .36 : .30), base: H * .60, cx: Q.x, cy: Q.look ?? Q.y }; },
  climberPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.climberPlace(); return { x: P.x + (x - P.cx) * P.s, y: P.base - (y - P.cy) * P.s }; },
  climberDraw(x, dt = .016) {
    const Q = this.climber_ ||= this.climberStart(), { W, H } = this; Q.look = (Q.look ?? Q.y) + (Q.y - (Q.look ?? Q.y)) * (1 - Math.exp(-dt * 5)); const art = this.view?.scene?.render?.({ Q, V: this.climberPlace(), W, H, t: this.clock, dt, calm: this.climberRules().calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.climberFlat(x, Q); x.restore();
    if (this.touch && !this.over) this.climberPedals(x, Q); // Yakıt göstergesi.
    if (this.climberRules().fuel && !this.over) { const u = Math.min(W, H) * .01, w = Math.min(W * .34, u * 46), X = W / 2 - w / 2, Y = H > W ? H * .165 : u * 4, k = Q.fuel; x.save(); x.fillStyle = INK; x.beginPath(); x.roundRect(X - u, Y - u, w + u * 2, u * 6, u * 3); x.fill(); x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.roundRect(X, Y, w, u * 4, u * 2); x.fill(); if (k > .02) { x.fillStyle = k > .5 ? '#2fd07a' : k > .25 || this.clock * 3 % 1 < .5 ? '#ffb21f' : '#ff4b3a'; x.beginPath(); x.roundRect(X, Y, Math.max(u * 4, w * k), u * 4, u * 2); x.fill(); } const q = u * 9; if (hasSprite('pil')) x.drawImage(sprite('pil'), X - q * .8, Y + u * 2 - q / 2, q, q); x.restore(); }
  },
  // Kamerasız oyunda iki pedal: solda fren, sağda gaz. Basınca parlar, ekranın o yarısının tamamı basılır.
  climberPedals(x, Q) { const { W, H } = this, r = Math.min(W, H) * .078; for (const s of [-1, 1]) { const X = W / 2 + s * (W / 2 - r * 1.75), Y = H * (H > W ? .80 : .72), on = Q.gas * s > .15; x.save(); x.translate(X, Y); x.scale(on ? .93 : 1, on ? .93 : 1); x.globalAlpha = on ? .95 : .62; x.fillStyle = s > 0 ? '#1f9d57' : '#c8402f'; x.strokeStyle = '#fff'; x.lineWidth = r * .09; x.beginPath(); x.roundRect(-r * .8, -r, r * 1.6, r * 2, r * .42); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(s * r * .42, 0); x.lineTo(-s * r * .30, -r * .46); x.lineTo(-s * r * .30, r * .46); x.closePath(); x.fill(); x.restore(); } },
  climberFlat(x, Q) {
    const { W, H } = this, P = this.climberPlace(), s = P.s, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa9e6'); g.addColorStop(1, '#dcefff'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; for (const [d, c] of [[0, '#4f9a3a'], [.35, '#8a6440']]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 80; i++) { const X = i / 80 * W, p = this.climberPoint(P.cx + (X - P.x) / s, ground(Q, P.cx + (X - P.x) / s) - d); x.lineTo(X, p.y); } x.lineTo(W, H); x.fill(); }
    for (const c of Q.cells) { const p = this.climberPoint(c.x, c.y), k = s * 1.1; x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } const p = this.climberPoint(Q.x, Q.y); x.translate(p.x, p.y); x.rotate(-Q.a); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s * .75, -s * 1.7, s * 1.5, s * 1.5); x.fillStyle = '#ff7a1a'; x.beginPath(); x.roundRect(-1.7 * s, -.55 * s, 3.4 * s, .7 * s, .25 * s); x.fill(); Q.wheels.forEach((w, i) => { const X = (i ? AXLE : -AXLE) * s, Y = (REST - w.c) * s; x.fillStyle = '#17171c'; x.beginPath(); x.arc(X, Y, WHEEL * s, 0, TAU); x.fill(); x.strokeStyle = '#cfd6e4'; x.lineWidth = s * .08; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(w.spin) * s * .34, Y + Math.sin(w.spin) * s * .34); x.stroke(); });
  },
});
