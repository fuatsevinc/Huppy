// Varil kulesi: maskot ahşap kuleye kendiliğinden tırmanır; katlarda yürür, merdivenden çıkar. Oyuncu tek şey yapar: dokununca robot zıplar, basılı tutunca durup bekler.
// Tepedeki mor robot varil yuvarlar. Kırık tahtadan atlamak, buhar kesilene kadar beklemek gerekir. Çekiç kısa süre her varili kırar. Her beş katta mor robota yetişilir, o da daha yukarı kaçar.
// Klasik: üç can. Süreli: 90 saniyede en çok puan, çarpınca yalnızca zaman gider. Sakin: ağır variller, kırık tahta ve buhar yoktur.
// Dünya: x sağa, y yukarı, birim metre; x ve y robotun altının yeridir. Görüntü barrel3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const HALF = 5.2, MORE = 1.2, HIGH = 3.7, TILT = .075, RUNG = HALF - 1.15, LEVEL = 5, ROLL = .42, HOP = 8.4, PULL = 24, STEP = 1 / 120;   // HALF, MORE: katın yarı eni ve üst ucunun payı. HIGH: iki kat arası. RUNG: merdivenin yeri. ROLL: varilin yarıçapı
// walk, climb: yürüme ve tırmanma hızı. roll: varilin hızı (ilk, bölüm başına artış, en çok). every: iki varil arası saniye (ilk, bölüm başına azalma, en az).
export const RULES = { klasik: { walk: 2.7, climb: 2.5, roll: [3.1, .22, 4.4], every: [4.2, .28, 2.5], traps: true }, sure: { walk: 3.1, climb: 3, roll: [3.5, .15, 4.2], every: [3.3, .1, 2.8], traps: true, free: true }, sakin: { walk: 2.3, climb: 2.2, roll: [2.3, .05, 2.5], every: [5.2, 0, 5.2], free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'barrel', icon: 'varil', lives: 3, plain: true, ownEnd: true, load: root => import('./barrel3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [35, 90, 200] }, { id: 'sure', how: 'barrelRush', def: { lives: 0, time: 90 }, stars: [60, 130, 200] }, { id: 'sakin', how: 'barrelCalm', def: { lives: 0, time: 90, calm: true }, stars: [60, 110, 160] }] });
SPRITES.push('varil', 'pil');
// Kat n: çift katlar sağa, tek katlar sola doğru yükselir. Robot hep yokuş yukarı yürür, variller ona doğru iner.
export const side = n => n % 2 ? -1 : 1;
export const ground = (n, x) => n * HIGH + TILT * side(n) * x;
export const rungs = n => [ground(n, side(n) * RUNG), ground(n + 1, side(n) * RUNG)];   // n. kattan yukarı çıkan merdivenin altı ve üstü

Object.assign(Game.prototype, {
  barrelRules() { return RULES[this.mode?.id] || RULES.klasik; },
  barrelStart() { const Q = { seed: Math.floor(Math.random() * 900), floors: [], casks: [], made: 0, n: 0, x: -HALF + 1, y: 0, vy: 0, on: true, up: null, face: 1, hold: false, was: false, ask: 9, t: 0, inv: 0, hit: 0, land: 0, hammer: 0, level: 0, next: 1.5, best: 0, step: 0, top: LEVEL, no: 0, throw: 0, win: 0, fell: 0, lead: 0 }; Q.y = ground(0, Q.x); this.barrelBuild(Q); this.barrelFill(Q); return Q; },
  // Katlar: her birinde piller, bazılarında kırık tahta, buhar ya da çekiç vardır. Bir katta en çok bir tuzak olur.
  barrelBuild(Q) {
    const R = this.barrelRules(); while (Q.floors.length < Q.n + LEVEL + 4) {
      const n = Q.floors.length, r = i => hash(n * 7.3 + i + Q.seed), s = side(n), F = { n, cells: [], hole: null, steam: null, hammer: null }, boss = n && n % LEVEL === 0, p = r(1); for (let i = 0; i < 3; i++) F.cells.push({ x: s * (-1.9 + i * 1.7 + r(2)), up: 1.15 });
      if (R.traps && n > 2 && !boss) { if (p < .34) { F.hole = { x: s * (-.6 + r(3) * 1.8), w: 1.15 }; } else if (p < .60) F.steam = { x: s * (.4 + r(3) * 1.2), at: r(4) * 3 }; } if (n > 1 && !boss && !F.hole && !F.steam && r(5) < .34) F.hammer = { x: s * -1.2 }; Q.floors.push(F);
    }
  },
  // Bölüm başında variller katlara önceden dağılır ki oyuncu boş kulede yürümesin.
  barrelFill(Q) { for (let n = Q.n + 1; n < Q.top; n++) Q.casks.push(this.barrelCask(Q, n, side(n) * (HALF - 2 - hash(n + Q.seed) * 4))); },
  barrelCask(Q, n, x) { return { no: Q.no++, n, x, y: ground(n, x), vy: 0, a: 0, fly: false, down: false, seen: false, gone: 0 }; },
  barrelSteam(Q, s) { const u = (Q.t + s.at) % 3.4; return u < 1.4 ? 2 : u > 2.8 ? 1 : 0; },   // 2: püskürüyor, 1: az sonra
  // Kamerada el yumulunca, kamerasız basınca (touch.js barrelHold yazar).
  barrelGrip(Q, hands) { if (this.touch) return !!this.barrelHold; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return false; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return Q.fist; },
  barrel(dt, hands) {
    const Q = this.barrel_ ||= this.barrelStart(), R = this.barrelRules(); this.stars = this.mode?.stars; Q.hold = this.barrelGrip(Q, hands); if (this.ending > 0) return; Q.t += dt; for (const k of ['inv', 'hit', 'hammer', 'throw', 'win']) Q[k] = Math.max(0, Q[k] - dt); Q.land = Math.max(0, Q.land - dt * 4); Q.ask += dt; if (Q.hold && !Q.was) { Q.ask = 0; } Q.was = Q.hold;
    for (let left = Math.min(dt, .05); left > 1e-6; left -= STEP) { const h = Math.min(STEP, left); this.barrelWalk(Q, R, h); this.barrelRoll(Q, R, h); } this.barrelMeet(Q, R);
    // Mor robot varil yuvarlar.
    Q.next -= dt; if (Q.next <= 0) { const [a, b, c] = R.every; Q.next = Math.max(c, a - b * Q.level) * (.85 + Math.random() * .35); if (Q.top - Q.n > 1) { const m = Q.top - 1, x = side(m) * (HALF + .3); Q.casks.push(this.barrelCask(Q, m, x)); Q.throw = .6; } }
    Q.casks = Q.casks.filter(c => c.gone < 1 && c.n > Q.n - 2 && c.y > Q.y - HIGH * 2.5);
  },
  barrelWalk(Q, R, h) {
    const wait = Q.hold && (Q.up !== null || Q.ask > .16), slow = Q.hit > 0 ? 0 : 1; if (Q.up !== null) {
      const [a, b] = rungs(Q.n); if (!wait && slow) { Q.y += R.climb * h; Q.step += h * R.climb; } if (Q.y >= b) { Q.y = b; Q.up = null; Q.on = true; Q.n++; this.barrelRise(Q); } return; }
    const s = side(Q.n), go = !wait && slow ? R.walk : 0; Q.face = s; if (Q.on) {
      if (Q.ask < .12 && slow) { Q.ask = .12; Q.on = false; Q.vy = HOP; this.say('whoosh', .55); } else {
        if (go) { Q.x += s * go * h; Q.step += go * h; } Q.y = ground(Q.n, Q.x); const F = Q.floors[Q.n]; if (F.hole && Math.abs(Q.x - F.hole.x) < F.hole.w / 2 - .12) { Q.on = false; Q.vy = 0; Q.drop = true; return; }
        if (s * Q.x >= RUNG) { Q.x = s * RUNG; Q.up = 0; Q.on = false; } }
    } else {
      // Havada da basılı tutan ileri gitmez, olduğu yere iner; yalnızca kırık tahtanın üstünden geçerken durmaz.
      const F = Q.floors[Q.n], over = F.hole && Math.abs(Q.x - F.hole.x) < 1.5; Q.vy -= PULL * h; Q.y += Q.vy * h; if (!Q.drop && (!wait || over)) Q.x += s * (slow ? R.walk : 0) * h; Q.x = clamp(Q.x, -HALF + .2, HALF - .2); const g = ground(Q.n, Q.x), hole = !Q.drop && F.hole && Math.abs(Q.x - F.hole.x) < F.hole.w / 2 - .12;
      if (Q.drop) { const m = Math.max(0, Q.n - 1), y = ground(m, Q.x); if (Q.y <= y) { Q.y = y; Q.n = m; Q.on = true; Q.drop = false; Q.vy = 0; Q.land = 1; Q.hit = .5; Q.fell++; Q.inv = Math.max(Q.inv, 1.2); this.say('bonk'); } }
      else if (Q.vy < 0 && Q.y <= g) { if (hole) { Q.drop = true; return; } Q.y = g; Q.on = true; Q.vy = 0; Q.land = 1; this.say('bonk', .25); if (s * Q.x >= RUNG) Q.x = s * RUNG; }
    }
  },
  // Yeni kata çıkınca puan; beşinci katta mor robot kaçar ve bölüm atlanır.
  barrelRise(Q) {
    if (Q.n > Q.best) { Q.best = Q.n; const p = this.barrelPoint(Q.x, Q.y + 2.2); this.gain(3, p.x, p.y); this.say('catch', .9); } this.barrelBuild(Q); if (Q.n < Q.top) return; Q.level++; Q.top += LEVEL; Q.win = 1.6; Q.inv = Math.max(Q.inv, 1.6); const p = this.barrelPoint(0, Q.y + 1.6); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 34); this.banner = { t: `${Q.level + 1}`, at: this.clock }; this.say('level'); this.series = Q.level; this.bestSeries = Math.max(this.bestSeries, Q.level); for (const c of Q.casks) c.gone = Math.max(c.gone, .01); Q.casks = []; this.barrelFill(Q); Q.next = 2;
  },
  barrelRoll(Q, R, h) {
    const [a, b, top] = R.roll, v = Math.min(top, a + b * Q.level); for (const c of Q.casks) {
      if (c.gone) { c.gone += h * 1.4; continue; } if (c.down) { c.y -= 3 * h; c.a += h * 4; const g = ground(c.n, c.x); if (c.y <= g) { c.y = g; c.down = false; } continue; }
      const s = side(c.n); if (c.fly) { c.vy -= PULL * h; c.y += c.vy * h; c.x += s * c.vx * h; const m = c.n - 1; if (m < 0) { c.gone = 1; continue; } const g = ground(m, c.x); if (c.y <= g) { c.y = g; c.n = m; c.fly = false; c.vy = 0; } continue; }
      // Öndekine çok yaklaşan varil yavaşlar: arka arkaya iki varil arasında inip yeniden zıplayacak yer kalır.
      const w = Q.casks.some(o => o !== c && !o.gone && o.n === c.n && !o.down && (c.x - o.x) * s > 0 && (c.x - o.x) * s < 4.2) ? v * .45 : v, was = c.x; c.x -= s * w * h; c.a += w * h / ROLL * s; c.y = ground(c.n, c.x);
      // Alttaki merdivenden kestirme: robot o merdivende ya da hemen dibindeyken seçilmez.
      const l = side(c.n - 1) * RUNG; if (c.n && (was - l) * (c.x - l) <= 0 && c.n > Q.n && !(Q.n === c.n - 1 && (Q.up !== null || Math.abs(Q.x - l) < 3.2)) && hash(c.no * 3.7 + c.n) < .3) { c.n--; c.down = true; c.x = l; continue; }
      if (-s * c.x > HALF + .35) { c.fly = true; c.vy = 0; c.vx = -.6; }
    }
  },
  barrelMeet(Q, R) {
    const at = (x, y) => this.barrelPoint(x, y), F = Q.floors[Q.n]; if (Q.up === null) { for (const c of F.cells) if (!c.got && Math.abs(c.x - Q.x) < .6 && Math.abs(ground(Q.n, c.x) + c.up - Q.y - .8) < 1.1) { c.got = true; const p = at(c.x, ground(Q.n, c.x) + c.up); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 7, .5); this.say('catch'); } if (F.hammer && !F.hammer.got && Math.abs(F.hammer.x - Q.x) < .6) { F.hammer.got = true; Q.hammer = 7; this.say('star'); } }
    for (const c of Q.casks) {
      if (c.gone) continue; const dx = Math.abs(c.x - Q.x), dy = c.y - Q.y; if (Q.hammer > 0 && dx < 1.3 && Math.abs(dy) < 1.2) { c.gone = .01; const p = at(c.x, c.y + .4); this.gain(3, p.x, p.y); this.burst(p.x, p.y, '#d59a55', 18); this.say('punch'); continue; }
      if (!Q.inv && dx < ROLL + .20 && dy < 1.25 && dy > -ROLL * 1.45) { c.gone = .01; const p = at(c.x, c.y + .4); this.burst(p.x, p.y, '#d59a55', 14); this.barrelHurt(Q, R); return; }
      if (!Q.on && Q.up === null && !Q.drop && !c.seen && c.n === Q.n && dx < .35 && dy < 0) { c.seen = true; const p = at(Q.x, Q.y + 2); this.gain(2, p.x, p.y); this.say('star', .9); } }
    if (F.steam && !Q.inv && Q.up === null && Math.abs(F.steam.x - Q.x) < .45 && Q.y - ground(Q.n, Q.x) < 1.7 && this.barrelSteam(Q, F.steam) === 2) this.barrelHurt(Q, R);
  },
  barrelHurt(Q, R) { Q.hit = R.free ? 1.6 : .8; Q.inv = R.free ? 2.1 : 2.4; Q.ask = 9; this.shake = .25; this.say('bonk'); if (R.free) { this.say('miss'); this.series = 0; } else this.lose(1); for (const c of Q.casks) if (!c.gone && c.n === Q.n && Math.abs(c.x - Q.x) < 3) c.gone = .01; },

  // ---- çizim: kamera robotla yükselir; dik ekranda kule ekranı doldurur
  barrelPlace() { const { W, H } = this, Q = this.barrel_, full = 2 * HALF + MORE * 2 + .9, s = Math.min(W / Math.min(full, Math.max(9.6, W / H * 16)), H / (HIGH * (H > W ? 3.4 : 2.75))), free = Math.max(0, full - W / s) / 2; return { s, x: W / 2, base: H * .70, cx: Math.max(-free, Math.min(free, Q.pan ?? 0)), cy: Q.look ?? 0 }; },
  barrelPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.barrelPlace(); return { x: P.x + (x - P.cx) * P.s, y: P.base - (y - P.cy) * P.s }; },
  barrelDraw(x, dt = .016) {
    const Q = this.barrel_ ||= this.barrelStart(), { W, H } = this, to = Q.up !== null || Q.drop ? Q.y : ground(Q.n, Q.x); Q.look = Q.look === undefined ? to : Q.look + (to - Q.look) * (1 - Math.exp(-dt * 3.2)); const ahead = Q.x + side(Q.up !== null ? Q.n + 1 : Q.n) * 1.6; Q.pan = Q.pan === undefined ? ahead : Q.pan + (ahead - Q.pan) * (1 - Math.exp(-dt * 2.2)); const art = this.view?.scene?.render?.({ Q, V: this.barrelPlace(), W, H, t: this.clock, dt, end: this.ending > 0, steam: s => this.barrelSteam(Q, s) }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.barrelFlat(x, Q); x.restore();
  },
  barrelFlat(x, Q) {
    const { W, H } = this, P = this.barrelPlace(), s = P.s, at = (a, b) => this.barrelPoint(a, b), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd6e8'); g.addColorStop(1, '#2f7f5c'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.lineCap = 'round';
    for (const F of Q.floors) { const n = F.n; if (Math.abs(n * HIGH - P.cy) > HIGH * 4) continue; const d = side(n), a = -d * HALF, b = d * (HALF + MORE), [y0, y1] = rungs(n), L = at(d * RUNG, y0), T = at(d * RUNG, y1); x.strokeStyle = '#e9c27a'; x.lineWidth = s * .1; for (const k of [-.3, .3]) { x.beginPath(); x.moveTo(L.x + k * s, L.y); x.lineTo(T.x + k * s, T.y); x.stroke(); } for (let y = y0 + .3; y < y1; y += .42) { const p = at(d * RUNG, y); x.beginPath(); x.moveTo(p.x - .3 * s, p.y); x.lineTo(p.x + .3 * s, p.y); x.stroke(); }
      x.strokeStyle = '#8a5528'; x.lineWidth = s * .28; for (const [u, v] of F.hole ? [[Math.min(a, b), F.hole.x - F.hole.w / 2], [F.hole.x + F.hole.w / 2, Math.max(a, b)]] : [[a, b]]) { const p = at(u, ground(n, u)), q = at(v, ground(n, v)); x.beginPath(); x.moveTo(p.x, p.y + s * .14); x.lineTo(q.x, q.y + s * .14); x.stroke(); }
      for (const c of F.cells) if (!c.got) { const p = at(c.x, ground(n, c.x) + c.up), k = s * .8; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } if (F.steam) { const u = this.barrelSteam(Q, F.steam), p = at(F.steam.x, ground(n, F.steam.x)); x.fillStyle = u === 2 ? '#ffffffc0' : u ? '#ffffff60' : '#ffffff18'; x.fillRect(p.x - s * .3, p.y - s * (u === 2 ? 2 : .5), s * .6, s * (u === 2 ? 2 : .5)); } if (F.hammer && !F.hammer.got) { const p = at(F.hammer.x, ground(n, F.hammer.x) + .9); x.fillStyle = '#e5484d'; x.fillRect(p.x - s * .3, p.y - s * .3, s * .6, s * .35); x.fillRect(p.x - s * .05, p.y, s * .1, s * .5); } }
    for (const c of Q.casks) { if (c.gone) continue; const p = at(c.x, c.y + ROLL); x.fillStyle = '#c9803b'; x.strokeStyle = INK; x.lineWidth = s * .06; x.beginPath(); x.arc(p.x, p.y, ROLL * s, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(p.x - Math.cos(c.a) * ROLL * s, p.y + Math.sin(c.a) * ROLL * s); x.lineTo(p.x + Math.cos(c.a) * ROLL * s, p.y - Math.sin(c.a) * ROLL * s); x.stroke(); }
    const p = at(Q.x, Q.y); if (!(Q.inv > 0 && Q.t * 12 % 2 < .7) && hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), p.x - s * .85, p.y - s * 1.6, s * 1.7, s * 1.7);
  },
});
