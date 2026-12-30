// Hızlı teker: maskot denizin üstündeki lunapark yolunda kendiliğinden koşar. Oyuncu tek şey yapar: basılı tutunca robot top olup hızla yuvarlanır, bırakınca zıplar.
// Yuvarlanırken ve havadayken kasaları kırar, yengeçleri fırlatır, hızı yeterse tam dönen halkadan geçer. Deniz kestanesinin üstünden zıplamak gerekir, o yuvarlanana da batar.
// Klasik: üç can, giderek hızlanır. Süreli: 90 saniyede en çok puan. Sakin: boşluk ve kestane yoktur, çarpınca yalnızca yavaşlar.
// Dünya: x ileri, y yukarı, birim metre; x ve y robotun altının yeridir. Görüntü dash3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), NEVER = -1e6;
export const FALL = 30, DIVE = 54, HOP = 12.2, LOOP = 3.4, NEED = 10.5, STEP = 1 / 240;   // LOOP: halkanın yarıçapı. NEED: halkaya girmek için gereken hız
// walk, roll: koşma ve yuvarlanma hızı. grow: yol uzadıkça en çok bu kat hızlanır. rest: iki engel arasındaki saniye (ilk, en az).
export const RULES = { klasik: { walk: 7.5, roll: 12, grow: 1.5, rest: [1.0, .62], holes: true }, sure: { walk: 8, roll: 13, grow: 1.2, rest: [.8, .6], holes: true, free: true }, sakin: { walk: 6, roll: 9.5, grow: 1.05, rest: [1.1, 1], free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'dash', icon: 'hizli-teker', lives: 3, plain: true, ownEnd: true, load: root => import('./dash3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [60, 200, 450] }, { id: 'sure', how: 'dashRush', def: { lives: 0, time: 90 }, stars: [110, 185, 230] }, { id: 'sakin', how: 'dashCalm', def: { lives: 0, time: 90, calm: true }, stars: [50, 100, 145] }] });
SPRITES.push('hizli-teker', 'pil');
// Yol parçaları: düz, eğim, rampa (sonu boşta biter) ve boşluk. Boşlukta yükseklik NEVER'dir.
const part = (Q, x) => { const L = Q.road; let i = clamp(Q.seen || 0, 0, L.length - 1); while (i < L.length - 1 && x >= L[i].b) i++; while (i > 0 && x < L[i].a) i--; Q.seen = i; return L[i]; };
const lift = (s, x) => { const u = clamp((x - s.a) / (s.b - s.a), 0, 1); return s.kind === 'egim' ? s.y + (s.z - s.y) * (.5 - .5 * Math.cos(u * Math.PI)) : s.kind === 'rampa' ? s.y + (s.z - s.y) * u ** 1.9 : s.y; };
export const ground = (Q, x) => { const s = part(Q, x); return s.kind === 'bosluk' ? NEVER : lift(s, x); };
export const slope = (Q, x) => { const s = part(Q, x); return s.kind === 'egim' || s.kind === 'rampa' ? (lift(s, x + .03) - lift(s, x - .03)) / (Math.min(s.b, x + .03) - Math.max(s.a, x - .03)) : 0; };
// Halkanın iki ayağı yan yana dursun diye yol önce kameraya, halkadan sonra geriye kayar.
export const aside = (Q, x) => { for (const o of Q.loops) { const d = x - o.x; if (Math.abs(d) < 7) { const u = 1 - Math.abs(d) / 7; return (d < 0 ? 1 : -1) * 1.0 * u * u * (3 - 2 * u); } } return 0; };
// İlk parçalar sırayla öğretir, sonra karışık gelir.
const TEACH = ['halkalar', 'kasa', 'kestane', 'cember', 'bosluk', 'yengec', 'rampa', 'yay'], CALM = ['halkalar', 'kasa', 'cember', 'yay', 'yengec', 'rampa'];

Object.assign(Game.prototype, {
  dashRules() { return RULES[this.mode?.id] || RULES.klasik; },
  dashPace(x) { const R = this.dashRules(); return 1 + (R.grow - 1) * clamp(x / 2600, 0, 1); },
  dashStart() { const Q = { road: [{ kind: 'duz', a: -60, b: 22, y: 0, z: 0 }], rings: [], foes: [], loops: [], pads: [], x: 0, y: 0, vx: 6, vy: 0, on: true, air: 0, ball: false, hold: false, was: false, ask: 9, loop: null, spin: 0, t: 0, far: 0, inv: 0, hit: 0, fell: 0, land: 0, fast: 0, no: 0, last: '', row: 0, got: -9, deep: 0, step: 0 }; this.dashGrow(Q); return Q; },
  dashGrow(Q) {
    const R = this.dashRules(), r = Math.random; while (Q.road.at(-1).b < Q.x + 95) {
      const n = Q.no++, x = Q.road.at(-1).b, y = Q.road.at(-1).z, p = this.dashPace(x), roll = R.roll * p, hard = clamp(x / 1800, 0, 1), list = R.calm ? CALM : TEACH; let kind = n < list.length ? list[n] : list[Math.floor(r() * list.length)]; while (kind === Q.last) kind = list[Math.floor(r() * list.length)]; Q.last = kind;
      let at = x, h = y; const add = (kind, w, z = h) => { Q.road.push({ kind, a: at, b: at + w, y: h, z }); at += w; h = z; }, ring = (X, up) => Q.rings.push({ x: X, y: h + up }), arc = (X, w, top, m = 5) => { for (let i = 0; i < m; i++) { const u = i / (m - 1) * 2 - 1; ring(X + u * w, top - (top - 1) * u * u * .8); } };
      if (kind === 'halkalar') { for (let i = 0; i < 6; i++) ring(x + 2 + i * 1.7, .95); add('duz', 14); }
      else if (kind === 'kasa') { const m = 1 + (r() < .3 + hard * .5 ? 1 : 0) + (r() < hard * .6 ? 1 : 0); for (let i = 0; i < m; i++) Q.foes.push({ kind, x: x + 4 + i * 1.25, y: h, tall: r() < .4 ? 2 : 1 }); for (let i = 0; i < 4; i++) ring(x + 6.5 + m * 1.25 + i * 1.7, .95); add('duz', 14 + m * 1.25); }
      else if (kind === 'yengec') { const m = 1 + (r() < hard * .8 ? 1 : 0); for (let i = 0; i < m; i++) Q.foes.push({ kind, x: x + 5 + i * 3.4, home: x + 5 + i * 3.4, y: h, a: r() * 9 }); arc(x + 5, 2.4, 3); add('duz', 13 + m * 3.4); }
      else if (kind === 'kestane') { const m = 1 + (r() < hard * .7 ? 1 : 0); for (let i = 0; i < m; i++) Q.foes.push({ kind, x: x + 5 + i * 1.3, y: h }); arc(x + 5 + (m - 1) * .65, 2.8, 3); add('duz', 12 + m * 1.3); }
      else if (kind === 'cember') { const X = x + 10; Q.pads.push({ x: x + 3.5, y: h }); Q.loops.push({ x: X, y: h, no: n }); for (let i = 0; i < 7; i++) { const a = (i + 1) / 8 * TAU; Q.rings.push({ x: X + (LOOP - .95) * Math.sin(a), y: h + LOOP - (LOOP - .95) * Math.cos(a), loop: n, a }); } add('duz', 22); }
      else if (kind === 'bosluk') { const w = 3 + 1.4 * hard + r() * .8; add('duz', 4); arc(at + w / 2, w / 2 + 1.1, 2.9); add('bosluk', w); add('duz', 10); }
      else if (kind === 'rampa') { const w = R.calm ? 0 : 5 + 2.5 * hard, z = h + 2.5; add('egim', 3, h); add('rampa', 9, z); for (let i = 0; i < 5; i++) ring(at + 1.6 + i * 1.8, 1.9 + .5 * i - .16 * i * i); if (w) add('bosluk', w); h = z - 2.2 - r(); add('duz', 17); }
      else { Q.pads.push({ x: x + 4, y: h, yay: true }); for (let i = 0; i < 6; i++) ring(x + 5 + i * 1.7, 4.4 + 1.5 * Math.sin((i + .6) / 6 * Math.PI)); add('duz', 20); }
      // Araya yumuşak bir iniş ya da çıkış girer; yol denizden uygun yükseklikte kalır.
      if (r() < .55 || h < -2.5 || h > 5) { const z = clamp(h + (r() - .5) * 7, -2, 4.5), w = 9 + Math.abs(z - h) * 2.6; if (r() < .6) for (let i = 0; i < 4; i++) { const u = (.25 + i * .17); Q.rings.push({ x: at + w * u, y: h + (z - h) * (.5 - .5 * Math.cos(u * Math.PI)) + .95 }); } add('egim', w, z); } add('duz', roll * (R.rest[0] + (R.rest[1] - R.rest[0]) * hard));
    }
    const back = Q.x - 34; while (Q.road.length > 2 && Q.road[1].b < back) { Q.road.shift(); Q.seen = 0; } for (const k of ['rings', 'foes', 'loops', 'pads']) if (Q[k].length && Q[k][0].x < back - 6) Q[k] = Q[k].filter(o => o.x > back - 6); Q.rings = Q.rings.filter(c => !c.got);
  },
  // Kamerada el yumulunca, kamerasız basınca (touch.js dashHold yazar).
  dashGrip(Q, hands) { if (this.touch) return !!this.dashHold; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return false; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return Q.fist; },
  dash(dt, hands) {
    const Q = this.dash_ ||= this.dashStart(), R = this.dashRules(); this.stars = this.mode?.stars; Q.hold = this.dashGrip(Q, hands); if (this.ending > 0) return; Q.t += dt; for (const k of ['inv', 'hit', 'fast']) Q[k] = Math.max(0, Q[k] - dt); Q.land = Math.max(0, Q.land - dt * 4); Q.ask += dt; if (Q.was && !Q.hold) Q.ask = 0; Q.was = Q.hold; this.dashGrow(Q);
    for (let left = Math.min(dt, .05); left > 1e-6; left -= STEP) this.dashStep(Q, R, Math.min(STEP, left));
    const m = Math.floor(Q.x / 10); if (m > Q.far) { if (Math.floor(m / 25) > Math.floor(Q.far / 25)) { this.banner = { t: `${Math.floor(m / 25) * 250} m`, at: this.clock }; this.say('level'); } Q.far = m; }
    for (const c of Q.rings) if (Math.abs(c.x - Q.x) < 1.2 && Math.abs(c.y - Q.y - .85) < 1.3 && (c.loop === undefined || Q.loop?.o.no === c.loop)) this.dashRing(Q, c); if (Q.loop) for (const c of Q.rings) if (!c.got && c.loop === Q.loop.o.no && Q.loop.a > c.a - .1) this.dashRing(Q, c);
    this.dashFoes(Q, R, dt);
  },
  dashRing(Q, c) { c.got = true; const p = this.dashPoint(c.x, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 7, .5); Q.row = Q.t - Q.got < .8 ? Math.min(12, Q.row + 1) : 0; Q.got = Q.t; this.say('catch', 1 + .05 * Q.row); },
  dashFoes(Q, R, dt) {
    for (const o of Q.foes) {
      if (o.kind === 'yengec' && !o.out) { o.a += dt; o.x = o.home + .9 * Math.sin(o.a * 1.3); } if (o.out) { o.out += dt; continue; } const dx = Math.abs(o.x - Q.x), up = Q.y - o.y; if (Q.loop || dx > .95) continue;
      if (o.kind === 'kestane') { if (dx < .78 && up < .62 && !Q.inv) { this.dashHurt(Q, R); if (R.free) Q.vx = 3; } continue; }
      const high = o.kind === 'kasa' ? o.tall * 1.05 : .8; if (up > high + .05 || up < -1) continue;
      if (Q.ball || Q.inv) { o.out = .001; const s = o.kind === 'kasa' ? 2 * o.tall : 3, p = this.dashPoint(o.x, o.y + .8); this.gain(s, p.x, p.y); this.burst(p.x, p.y, o.kind === 'kasa' ? '#d59a55' : '#ff7a3c', 16); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); const v = .95 + Math.min(.4, this.series * .03); if (o.kind === 'yengec') this.say('pop', v); else this.say('punch', v); if (!Q.on && Q.vy < 0 && o.kind === 'yengec') { Q.vy = 9.5; Q.air = .2; } }
      else { o.out = .001; const p = this.dashPoint(o.x, o.y + .8); this.burst(p.x, p.y, '#d59a55', 12); this.dashHurt(Q, R); }
    }
  },
  dashHurt(Q, R, fell) { this.series = 0; Q.hit = .8; Q.fast = 0; Q.inv = 2.2; Q.vx = 4; this.shake = .25; if (fell) this.say('splash'); else this.say('bonk'); if (!R.free) this.lose(1); else this.say('miss'); },
  dashStep(Q, R, h) {
    const p = this.dashPace(Q.x), walk = R.walk * p, roll = R.roll * p; if (Q.loop) {
      const o = Q.loop.o; Q.vx = Math.max(9.5, Q.vx - 11 * Math.sin(Q.loop.a) * h); Q.loop.a += Q.vx / (LOOP - .1) * h; const a = Q.loop.a; Q.x = o.x + LOOP * Math.sin(a); Q.y = o.y + LOOP * (1 - Math.cos(a)); Q.spin += Q.vx * h / .8; if (a >= TAU) { Q.loop = null; Q.x = o.x + .01; Q.y = o.y; Q.on = true; Q.ball = Q.hold; Q.ask = 9; Q.fast = 1; const s = this.dashPoint(o.x, o.y + 2.6); this.gain(5, s.x, s.y); this.burst(s.x, s.y, '#ffd23a', 24); this.say('star'); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); } return; }
    if (Q.on) {
      Q.ball = Q.hold; const k = slope(Q, Q.x), l = Math.hypot(1, k), want = (Q.ball ? roll : walk) * (Q.fast > 0 ? 1.18 : 1); let v = Q.vx * l; v += (want - v) * (v < want ? 3.4 : 1.6) * h - k / l * 7 * h; v = Math.max(R.walk * .5, v); Q.vx = v / l; Q.vy = Q.vx * k; const from = Q.x; Q.x += Q.vx * h; Q.spin += v * h / .8; Q.step += v * h;
      for (const o of Q.loops) if (!o.done && from < o.x && Q.x >= o.x) { o.done = true; if (Q.ball && v >= NEED * (R.calm ? .8 : 1)) { Q.loop = { o, a: 0 }; this.say('whoosh', .8); return; } }
      for (const o of Q.pads) if (!o.done && from < o.x && Q.x >= o.x) { o.done = true; if (o.yay) { Q.on = false; Q.ball = true; Q.air = .2; Q.ask = 9; Q.vy = 17; Q.vx = Math.max(Q.vx, walk); this.say('bounce'); } else { Q.fast = 1.3; Q.vx = Math.max(Q.vx, roll * 1.05); this.say('launch', .5); } }
      if (!Q.on) return; if (Q.ask < .14) { Q.ask = 9; Q.on = false; Q.ball = true; Q.air = 0; Q.vy = HOP + Math.max(0, Q.vy) * .8; this.say('whoosh', .55); return; }
      const g = ground(Q, Q.x); if (g < Q.y + Q.vy * h - .25) { Q.on = false; Q.ball = true; Q.air = 0; Q.y += Q.vy * h; Q.slip = true; } else Q.y = g;
    } else {
      Q.air += h; if (Q.slip && Q.ask < .14 && Q.air < .10) { Q.ask = 9; Q.vy = HOP; Q.slip = false; this.say('whoosh', .55); } Q.vy -= (Q.hold && Q.air > .12 ? DIVE : FALL) * h; const want = (Q.hold ? roll : walk) * (Q.fast > 0 ? 1.18 : 1); if (Q.vx < want) Q.vx += (want - Q.vx) * 1.2 * h; Q.x += Q.vx * h; const was = Q.y; Q.y += Q.vy * h; Q.spin += 15 * h; const g = ground(Q, Q.x);
      if (g > NEVER && Q.y <= g && was >= g - .8) { if (Q.air > .3) { Q.land = 1; this.say('bonk', .25); } Q.y = g; Q.on = true; Q.slip = false; Q.ball = Q.hold; Q.vy = 0; if (Q.ask < .14) { Q.ask = 9; Q.on = false; Q.ball = true; Q.air = 0; Q.vy = HOP; } }
      // Denize düşen robot boşluğun öbür yanında yola konur.
      else { const s = part(Q, Q.x), y = Q.road[Q.seen + 1]?.y ?? s.y, low = (s.kind === 'bosluk' ? Math.min(s.y, y) : s.y) - 5; if (Q.y < low) { const j = s.kind === 'bosluk' ? Q.road[Q.seen + 1] : s; Q.fell++; this.dashHurt(Q, R, true); Q.x = Math.max(Q.x, j.a + 1.2); Q.y = ground(Q, Q.x); Q.vy = 0; Q.on = true; Q.ball = false; Q.slip = false; } }
    }
  },

  // ---- çizim: hızlandıkça ve yükseldikçe kamera geri çekilir
  dashPlace() { const { W, H } = this, Q = this.dash_, z = Q.zoom || 1, s = (W > H ? Math.min(H / 11.5, W / 20) : W / 11) / z; return { s, x: W * (W > H ? .27 : .19) + (Q.pull || 0) * s, base: H * (W > H ? .70 : .62), cx: Q.x, cy: Q.look ?? 0 }; },
  dashPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.dashPlace(); return { x: P.x + (x - P.cx) * P.s, y: P.base - (y - P.cy) * P.s }; },
  dashDraw(x, dt = .016) {
    const Q = this.dash_ ||= this.dashStart(), { W, H } = this, e = k => 1 - Math.exp(-dt * k), g = Q.loop ? Q.loop.o.y : ground(Q, Q.x), base = g > NEVER ? g : Q.look ?? 0, high = Math.max(0, Q.y - base - 3); Q.zoom = (Q.zoom || 1) + (1 + Math.min(.4, high * .06 + Math.max(0, Q.vx - 13) * .02 + (Q.loop ? .10 : 0)) - (Q.zoom || 1)) * e(2.6); const to = base + Math.max(0, Q.y - base) * .35; Q.look = Q.look === undefined ? to : Q.look + (to - Q.look) * e(Q.loop ? 2 : 5);
    // Halkada dünya durur, robot döner: kamera halkanın ortasında bekler.
    const pull = Q.loop ? (Q.x - Q.loop.o.x) : 0; Q.pull = pull; const art = this.view?.scene?.render?.({ Q, V: this.dashPlace(), W, H, t: this.clock, dt, end: this.ending > 0 }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.dashFlat(x, Q); x.restore();
  },
  dashFlat(x, Q) {
    const { W, H } = this, P = this.dashPlace(), s = P.s, at = (a, b) => this.dashPoint(a, b), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4fb3f0'); g.addColorStop(.7, '#d9f3f6'); g.addColorStop(.72, '#1fa3b8'); g.addColorStop(1, '#0c6d8c'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.lineCap = 'round';
    x.strokeStyle = '#ef8f2f'; x.lineWidth = s * .34; for (const r of Q.road) { if (r.kind === 'bosluk') continue; const a = Math.max(r.a, P.cx - P.x / s - 1), b = Math.min(r.b, P.cx + (W - P.x) / s + 1); if (b <= a) continue; x.beginPath(); for (let i = 0; i <= 14; i++) { const p = at(a + (b - a) * i / 14, lift(r, a + (b - a) * i / 14)); x.lineTo(p.x, p.y + s * .17); } x.stroke(); }
    for (const o of Q.loops) { const p = at(o.x, o.y + LOOP); x.beginPath(); x.arc(p.x, p.y, (LOOP + .17) * s, 0, TAU); x.stroke(); } for (const o of Q.pads) { const p = at(o.x, o.y); x.fillStyle = o.yay ? '#e5484d' : '#17c3b2'; x.fillRect(p.x - s * .7, p.y - s * .25, s * 1.4, s * .25); }
    for (const o of Q.foes) { if (o.out) continue; const p = at(o.x, o.y); if (o.kind === 'kasa') { x.fillStyle = '#c98c4a'; x.strokeStyle = INK; x.lineWidth = s * .06; for (let i = 0; i < o.tall; i++) { x.fillRect(p.x - s * .5, p.y - s * (i + 1), s, s); x.strokeRect(p.x - s * .5, p.y - s * (i + 1), s, s); } } else { x.fillStyle = o.kind === 'yengec' ? '#e8542c' : '#4a2a6e'; x.beginPath(); if (o.kind === 'yengec') x.ellipse(p.x, p.y - s * .4, s * .6, s * .4, 0, 0, TAU); else for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = (i % 2 ? .4 : .8) * s; x.lineTo(p.x + r * Math.cos(a), p.y - s * .45 + r * Math.sin(a)); } x.fill(); } }
    for (const c of Q.rings) { const p = at(c.x, c.y), k = s * 1.1; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } const p = at(Q.x, Q.y); if (Q.loop) { p.x = P.x; p.y = P.base - (Q.y - P.cy) * s; } x.translate(p.x, p.y - .8 * s); if (Q.ball) x.rotate(Q.spin); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s, -s, s * 2, s * 2);
  },
});
