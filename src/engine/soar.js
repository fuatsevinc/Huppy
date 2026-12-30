// Tepe uçuşu: kanatlı maskot çimenli tepelerden kayar. Oyuncu tek şey yapar: basılı tutunca robot ağırlaşıp dalar ve inişte hızlanır, bırakınca tepeden havalanıp süzülür.
// Klasik: üç can, arkadan fırtına bulutu gelir, yetişirse can gider. Süreli: 90 saniyede en uzağa. Sakin: bulut yoktur, robot kendiliğinden de yol alır.
// Dünya: x ileri, y yukarı, birim metre; x ve y robotun altının yeridir. Görüntü soar3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const LIGHT = 9, HEAVY = 34, TOP = 34, STEP = 1 / 240, START = 45;   // LIGHT, HEAVY: süzülürken ve dalarken yer çekimi. START: fırtınanın ilk uzaklığı
// floor: yerdeki en düşük hız. storm: fırtınanın hızı (ilk, saniyede artış, en çok).
export const RULES = { klasik: { floor: 5, storm: [9, .075, 28] }, sure: { floor: 5.5, free: true }, sakin: { floor: 8.5, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'soar', icon: 'suzulen', lives: 3, plain: true, ownEnd: true, load: root => import('./soar3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [180, 450, 900] }, { id: 'sure', how: 'soarRush', def: { lives: 0, time: 90 }, stars: [210, 300, 400] }, { id: 'sakin', how: 'soarCalm', def: { lives: 0, time: 90, calm: true }, stars: [200, 290, 390] }] });
SPRITES.push('suzulen', 'pil');
// Tepeler: her birinin eni ve boyu tohumdan gelir; tepe noktaları arasında kosinüs eğrisi vardır. knot: n. tepenin ya da vadinin yeri.
export const knot = (Q, n) => { const L = Q.knots; while (L.length <= n) { const i = L.length, p = L[i - 1], h = hash(i * 1.7 + Q.at), top = i % 2 === 0; if (i === 1) { L.push({ x: 26, y: -5 }); continue; } L.push({ x: p.x + 15 + 9 * h, y: top ? 3.2 + 4.6 * hash(i * 3.1 + Q.at) : -4.5 - 1.8 * h }); } return L[n]; };
const seg = (Q, x) => { let n = Q.hint || 1; while (knot(Q, n).x < x) n++; while (n > 1 && knot(Q, n - 1).x >= x) n--; return Q.hint = n; };
export const ground = (Q, x) => { const n = seg(Q, x), a = knot(Q, n - 1), b = knot(Q, n), u = clamp((x - a.x) / (b.x - a.x), 0, 1); return a.y + (b.y - a.y) * (.5 - .5 * Math.cos(u * Math.PI)); };
export const slope = (Q, x) => (ground(Q, x + .05) - ground(Q, x - .05)) / .1;

Object.assign(Game.prototype, {
  soarRules() { return RULES[this.mode?.id] || RULES.klasik; },
  soarStart() { const Q = { at: Math.floor(Math.random() * 900), knots: [{ x: 0, y: 5 }], hint: 1, cells: [], clouds: [], made: 2, x: 1, y: 0, vx: 7, vy: 0, a: 0, on: true, air: 0, hold: false, t: 0, far: 0, storm: -START, inv: 0, row: 0, land: 0, fast: 0, high: 0, hit: 0, tip: 0 }; Q.y = ground(Q, 1); this.soarGrow(Q); return Q; },
  // Piller vadide yamacı izler ya da iki tepe arasında havada yay çizer; bulutlar yükseğe çıkanı ödüllendirir.
  soarGrow(Q) {
    while (knot(Q, Q.made).x < Q.x + 150) { const n = Q.made; Q.made += 2; const v = knot(Q, n - 1), t = knot(Q, n), r = i => hash(n * 5.3 + i + Q.at); if (r(1) < .55) for (let i = -2; i <= 2; i++) { const x = v.x + i * 1.9; Q.cells.push({ x, y: ground(Q, x) + 1.1 }); } else for (let i = 0; i < 4; i++) { const u = i / 3; Q.cells.push({ x: t.x + 2 + i * 3, y: t.y + 3.4 + 2.2 * Math.sin((.2 + u * .7) * Math.PI) }); } if (r(2) < .5) Q.clouds.push({ x: t.x + 6 + r(3) * 9, y: 15 + r(4) * 3, n }); }
    const back = Q.x - 40; Q.cells = Q.cells.filter(c => !c.got && c.x > back); Q.clouds = Q.clouds.filter(c => c.x > back);
  },
  // Kamerada el yumulunca, kamerasız basınca (touch.js soarHold yazar).
  soarGrip(Q, hands) { if (this.touch) return !!this.soarHold; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return false; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return Q.fist; },
  soar(dt, hands) {
    const Q = this.soar_ ||= this.soarStart(), R = this.soarRules(); this.stars = this.mode?.stars; Q.hold = this.soarGrip(Q, hands); if (this.ending > 0) return; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.land = Math.max(0, Q.land - dt * 3); Q.fast = Math.max(0, Q.fast - dt); Q.hit = Math.max(0, Q.hit - dt); this.soarGrow(Q); for (let left = Math.min(dt, .05); left > 1e-6; left -= STEP) this.soarStep(Q, R, Math.min(STEP, left));
    const m = Math.floor(Q.x / 10); if (m > Q.far) { this.score += m - Q.far; Q.far = m; if (m % 50 === 0) { this.banner = { t: `${m * 10} m`, at: this.clock }; this.say('level'); } }
    for (const c of Q.cells) if (Math.abs(c.x - Q.x) < 1.3 && Math.abs(c.y - Q.y - .8) < 1.5) { c.got = true; const p = this.soarPoint(c.x, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 7, .5); Q.tip = Q.t - (Q.got ?? -9) < .8 ? Math.min(9, Q.tip + 1) : 0; this.say('catch', 1 + .06 * Q.tip); Q.got = Q.t; }
    for (const c of Q.clouds) if (!c.got && Math.abs(c.x - Q.x) < 2.8 && Math.abs(c.y - Q.y - .8) < 1.9) { c.got = true; const p = this.soarPoint(c.x, c.y); this.gain(5, p.x, p.y); this.burst(p.x, p.y, '#ffffff', 22); this.say('star'); }
    if (R.storm) { const [a, k, top] = R.storm; Q.storm += Math.min(top, a + k * Q.t) * dt; if (Q.storm < Q.x - 70) Q.storm = Q.x - 70; if (Q.storm > Q.x - 2 && !Q.inv) { const p = this.soarPoint(Q.x, Q.y + 1); this.burst(p.x, p.y, '#b9a6ff', 24); this.shake = .3; Q.hit = .9; Q.inv = 2.4; Q.row = 0; this.series = 0; this.say('boom', .8); Q.storm = Q.x - START; Q.vx = Math.max(Q.vx, 13); this.lose(1); } }
  },
  soarStep(Q, R, h) {
    const g = Q.hold ? HEAVY : LIGHT; if (Q.on) {
      const k = slope(Q, Q.x), l = Math.hypot(1, k); let v = Q.vx * l; v += (-k / l * g * (k > 0 ? .62 : 1) - v * .035) * h; if (v < R.floor) v = Math.min(R.floor, v + 24 * h); v = Math.min(TOP, v); Q.vx = v / l; Q.vy = Q.vx * k; const x = Q.x + Q.vx * h, y = Q.y + Q.vy * h - g * h * h, gy = ground(Q, x); if (gy < y - 1e-5) { Q.on = false; Q.air = 0; Q.y = y; Q.high = Q.y; } else Q.y = gy; Q.x = x; Q.a += (Math.atan(k) - Q.a) * Math.min(1, h * 16);
    } else {
      Q.air += h; Q.vy -= g * h; Q.vx = Math.min(TOP, Q.vx * (1 - .012 * h)); Q.x += Q.vx * h; Q.y += Q.vy * h; Q.high = Math.max(Q.high, Q.y); Q.a += (clamp(Math.atan2(Q.vy, Q.vx), -.95, .75) - Q.a) * Math.min(1, h * 7); const gy = ground(Q, Q.x); if (Q.y <= gy) {
        const k = slope(Q, Q.x), l = Math.hypot(1, k), v = (Q.vx + Q.vy * k) / l, bump = (Q.vx * k - Q.vy) / l; Q.y = gy; Q.on = true; const n = Math.max(R.floor, v); Q.vx = n / l; Q.vy = Q.vx * k; if (Q.air > .45) { Q.land = Math.min(1, bump / 12);
          // Yamaçla aynı yöne inen hiç yavaşlamaz: güzel iniş.
          if (k < -.10 && bump < 12 && v > 11) { Q.row++; Q.fast = 1.2; Q.vx *= 1.06; const p = this.soarPoint(Q.x, Q.y + 2.4), s = Math.min(5, 1 + Q.row); this.gain(s, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 12); this.say('star', .9 + .06 * Math.min(8, Q.row)); this.series = Q.row; this.bestSeries = Math.max(this.bestSeries, Q.row); } else { if (bump > 13) { Q.row = 0; this.series = 0; } this.say('bonk', .25); } }
      }
    }
  },

  // ---- çizim: yükseldikçe kamera geri çekilir, fırtına yaklaşınca robot sağa kayar ki bulut görünsün
  soarPlace() { const { W, H } = this, Q = this.soar_, z = Q.zoom || 1, s = (W > H ? Math.min(H / 12.5, W / 19) : W / 11.5) / z; return { s, x: W * (W > H ? .28 + .15 * (Q.near || 0) : .29 + .18 * (Q.near || 0)), base: H * (W > H ? .74 : .66), cx: Q.x, cy: Q.look ?? -2 }; },
  soarPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.soarPlace(); return { x: P.x + (x - P.cx) * P.s, y: P.base - (y - P.cy) * P.s }; },
  soarDraw(x, dt = .016) {
    const Q = this.soar_ ||= this.soarStart(), { W, H } = this, up = Math.max(0, Q.y - 6), e = 1 - Math.exp(-dt * 2.6); Q.zoom = (Q.zoom || 1) + (1 + Math.min(.9, up * .055 + Math.max(0, Q.vx - 14) * .012) - (Q.zoom || 1)) * e; const gap = this.soarRules().storm ? clamp((32 - (Q.x - Q.storm)) / 20, 0, 1) : 0; Q.near = (Q.near || 0) + (gap - (Q.near || 0)) * (1 - Math.exp(-dt * 1.8)); const to = Q.y - clamp((Q.y + 6) / 14, 0, 1.5) * 4.4 * Q.zoom; Q.look = Q.look === undefined ? to : Q.look + (to - Q.look) * (1 - Math.exp(-dt * 4)); const art = this.view?.scene?.render?.({ Q, V: this.soarPlace(), W, H, t: this.clock, dt, end: this.ending > 0, storm: this.soarRules().storm ? Q.storm : null }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.soarFlat(x, Q); if (Q.near > .02) { const g = x.createLinearGradient(0, 0, W * .5, 0); g.addColorStop(0, `rgba(44,30,92,${.62 * Q.near})`); g.addColorStop(1, 'rgba(44,30,92,0)'); x.fillStyle = g; x.fillRect(0, 0, W * .5, H); } x.restore();
  },
  soarFlat(x, Q) {
    const { W, H } = this, P = this.soarPlace(), s = P.s, at = (a, b) => this.soarPoint(a, b), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb4ee'); g.addColorStop(1, '#fdf0cf'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; for (const c of Q.clouds) { const p = at(c.x, c.y); x.fillStyle = c.got ? '#ffffff70' : '#fff'; for (const [a, b, r] of [[-1.3, 0, .9], [0, .4, 1.3], [1.4, 0, .9]]) { x.beginPath(); x.arc(p.x + a * s, p.y - b * s, r * s, 0, TAU); x.fill(); } }
    x.fillStyle = '#6fb53c'; x.strokeStyle = '#3f7d22'; x.lineWidth = s * .2; x.beginPath(); x.moveTo(-9, H + 9); for (let i = 0; i <= 90; i++) { const X = i / 90 * W, w = P.cx + (X - P.x) / s, p = at(w, ground(Q, Math.max(0, w))); x.lineTo(X, p.y); } x.lineTo(W + 9, H + 9); x.fill(); x.stroke(); for (const c of Q.cells) { const p = at(c.x, c.y), k = s * 1.2; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } if (this.soarRules().storm) { const p = at(Q.storm, 0); if (p.x > -s * 9) { const q = x.createLinearGradient(p.x - s * 9, 0, p.x, 0); q.addColorStop(0, '#2a2348'); q.addColorStop(1, '#2a234800'); x.fillStyle = q; x.fillRect(0, 0, p.x, H); } }
    const p = at(Q.x, Q.y); x.translate(p.x, p.y - .8 * s); x.rotate(-Q.a); x.fillStyle = '#ff7a1a'; x.strokeStyle = INK; x.lineWidth = s * .08; x.beginPath(); x.moveTo(.4 * s, -.2 * s); x.lineTo(-1.2 * s, (Q.hold ? -.5 : -1.7) * s); x.lineTo(-.6 * s, 0); x.closePath(); x.fill(); x.stroke(); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s, -s, s * 2, s * 2);
  },
});
