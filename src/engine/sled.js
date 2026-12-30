// Kar kızağı: maskot kızakla karlı yamaçtan durmadan kayar. Oyuncu tek şey yapar: dokununca kızak zıplar, basılı tutunca havada geriye takla atar.
// Klasik: üç can, giderek hızlanır. Süreli: 90 saniyede en uzağa. Sakin: uçurum yoktur, kızak kendi doğrulur, kayaya çarpınca yalnızca yavaşlar.
// Dünya: x ileri, y yukarı, birim metre; x ve y kızağın altının yeridir. Görüntü sled3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), turn = v => Math.atan2(Math.sin(v), Math.cos(v));
export const PULL = 19, JUMP = 8.8, SPIN = 6.6, RAMP = 6, LIP = 1.7, ROCK = .85, STEP = 1 / 240;   // RAMP, LIP: rampanın boyu ve yüksekliği. ROCK: kayanın yarı eni
// v: hız (ilk, metre başına artış, en çok). gap: engeller arası metre (ilk, en az). hole: uçurumun payı. level: inişte bağışlanan açı.
export const RULES = { klasik: { v: [10, .003, 15.5], gap: [28, 23], hole: .30, level: 1.0 }, sure: { v: [11.5, .002, 15], gap: [27, 23], hole: .22, level: 1.1, free: true }, sakin: { v: [8.5, .0008, 10], gap: [32, 28], hole: 0, level: 9, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'sled', icon: 'kizakci', lives: 3, plain: true, ownEnd: true, load: root => import('./sled3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [60, 180, 350] }, { id: 'sure', how: 'sledRush', def: { lives: 0, time: 90 }, stars: [150, 260, 350] }, { id: 'sakin', how: 'sledCalm', def: { lives: 0, time: 90, calm: true }, stars: [70, 140, 185] }] });
SPRITES.push('kizakci', 'pil');
// Yamaç: durmadan iner, üstünde yumuşak dalgalar vardır. at: yolun tohumu. ground rampaları da sayar.
export const hill = (Q, x) => { const k = clamp((x - 6) / 40, 0, 1), s = Q.at; return -.27 * x * clamp((x + 20) / 40, .3, 1) + k * (1.9 * Math.sin(x * .072 + s) + .85 * Math.sin(x * .163 + s * 2.1)); };
const rise = u => u <= 0 || u >= 1 ? 0 : LIP * u * u * (1.6 - .6 * u);
export const ground = (Q, x) => { let y = hill(Q, x); for (const o of Q.things) if (o.kind === 'rampa' && x > o.x - RAMP && x < o.x) y += rise((x - o.x + RAMP) / RAMP); return y; };
export const slope = (Q, x) => (ground(Q, x + .04) - ground(Q, x - .10)) / .14;
export const over = (Q, x) => Q.things.find(o => o.kind === 'ucurum' && x > o.x && x < o.x + o.w);

Object.assign(Game.prototype, {
  sledRules() { return RULES[this.mode?.id] || RULES.klasik; },
  sledStart() { const Q = { at: Math.random() * 40, things: [], cells: [], till: 34, no: 0, last: '', x: 0, y: 0, vx: 7, vy: 0, a: 0, w: 0, on: true, air: 0, flip: 0, t: 0, far: 0, ask: 9, was: false, inv: 0, crash: 0, land: 0, chain: 0, boost: 0, how: '' }; Q.y = ground(Q, 0); Q.a = Math.atan(slope(Q, 0)); this.sledGrow(Q, this.sledRules()); return Q; },
  // Sıradaki engeller. Rampadan sonra uçulacak kadar boş yer kalır, uçurumlar art arda gelmez, ilk engel her zaman rampadır.
  sledGrow(Q, R) {
    while (Q.till < Q.x + 190) {
      const n = Q.no++, r = Math.random, x = Q.till, hard = clamp(x / 1400, 0, 1), p = r(), kind = !n ? 'rampa' : n > 2 && p < R.hole * (.5 + .5 * hard) && Q.last !== 'ucurum' ? 'ucurum' : p > .72 && Q.last !== 'rampa' ? 'rampa' : 'kaya', o = { no: n, kind, x, w: 0, hit: false, s: .85 + r() * .3 }; Q.last = kind; let far = R.gap[0] + (R.gap[1] - R.gap[0]) * hard;
      if (kind === 'ucurum') { o.w = 4.5 + 3 * hard + r(); far += o.w; } Q.things.push(o);
      // Piller atlanacak yayı gösterir; rampadan sonra uçuş yolundadır.
      if (kind === 'rampa') { far += 14; for (let i = 0; i < 5; i++) Q.cells.push({ x: x + 2 + i * 2.1, up: 3.0 + 1.1 * Math.sin((i + 1) / 6 * Math.PI) - i * .12 }); } else { const m = x + o.w / 2, w = o.w / 2 + 2.6; for (let i = -1; i <= 1; i++) Q.cells.push({ x: m + i * w * .62, up: 2.25 - .7 * i * i }); }
      if (n % 3 === 1) for (let i = 0; i < 4; i++) Q.cells.push({ x: x + far * .5 + i * 1.5 + o.w / 2, up: .75 }); Q.till = x + far * (.92 + r() * .25);
    }
    const back = Q.x - 32; Q.things = Q.things.filter(o => o.x + o.w > back); Q.cells = Q.cells.filter(c => !c.got && c.x > back);
  },
  sledCell(Q, c) { return hill(Q, c.x) + c.up; },
  // Kamerada el yumulunca, kamerasız basınca (touch.js sledHold yazar).
  sledGrip(Q, hands) { if (this.touch) return !!this.sledHold; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return false; const k = curled(h.l); Q.fist = Q.fist ? k < 1.42 : k < 1.24; return Q.fist; },
  sled(dt, hands) {
    const Q = this.sled_ ||= this.sledStart(), R = this.sledRules(), hold = this.sledGrip(Q, hands); this.stars = this.mode?.stars; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.land = Math.max(0, Q.land - dt * 4); Q.boost = Math.max(0, Q.boost - dt); Q.ask += dt; if (hold && !Q.was) Q.ask = 0; Q.was = hold; this.sledGrow(Q, R);
    if (Q.crash > 0) { Q.crash -= dt; if (Q.how === 'dustu') { Q.vy -= PULL * dt; Q.y += Q.vy * dt; Q.x += Q.vx * .3 * dt; Q.a -= dt * 2; } else { Q.vx *= Math.exp(-dt * 3.5); Q.x += Q.vx * dt; Q.y = Math.max(ground(Q, Q.x), Q.y); Q.a += turn(Math.atan(slope(Q, Q.x)) - Q.a) * Math.min(1, dt * 6); } if (Q.crash <= 0 && !(this.ending > 0)) this.sledUp(Q); else if (this.ending > 0 && Q.how === 'dustu' && Q.crash < .6) { this.sledUp(Q); Q.inv = 0; } return; } if (this.ending > 0) return;
    for (let left = Math.min(dt, .05); left > 1e-6 && !Q.crash; left -= STEP) this.sledStep(Q, R, Math.min(STEP, left), hold);
    const m = Math.floor(Q.x / 10); if (m > Q.far) { this.score += m - Q.far; Q.far = m; if (m % 50 === 0) { this.banner = { t: `${m * 10} m`, at: this.clock }; this.say('level'); } }
    for (const c of Q.cells) if (Math.abs(c.x - Q.x) < 1.15 && Math.abs(this.sledCell(Q, c) - Q.y - .9) < 1.35) { c.got = true; const p = this.sledPoint(c.x, this.sledCell(Q, c)); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 7, .5); this.say('catch', 1 + .06 * (Q.row = Q.t - (Q.got ?? -9) < .8 ? Math.min(9, (Q.row || 0) + 1) : 0)); Q.got = Q.t; }
  },
  sledStep(Q, R, h, hold) {
    const top = Math.min(R.v[2], R.v[0] + Math.max(0, Q.x) * R.v[1]) + (Q.boost > 0 ? 3 : 0);
    if (Q.on) {
      const k = slope(Q, Q.x), l = Math.hypot(1, k); let v = Q.vx * l; v += (-k / l * 7 + (top - v) * .9) * h; v = Math.max(4, v); Q.vx = v / l; Q.vy = Q.vx * k; const x = Q.x + Q.vx * h, y = Q.y + Q.vy * h - PULL * h * h; Q.a += turn(Math.atan(k) - Q.a) * Math.min(1, h * 22);
      if (Q.ask < .14) { Q.ask = 9; Q.on = false; Q.vy = Math.max(Q.vy, -1.5) + JUMP; Q.air = 0; Q.flip = 0; Q.w = 0; Q.free = true; this.say('whoosh', .7); }
      else if (over(Q, x)) { Q.on = false; Q.air = 0; Q.flip = 0; Q.w = 0; Q.free = false; } else { const g = ground(Q, x); if (g < y - .004 && Q.vy > ground(Q, x + .3) - g) { Q.on = false; Q.air = 0; Q.flip = 0; Q.w = 0; Q.free = false; if (slope(Q, Q.x) > k - .001 && k > .05) this.say('whoosh', .5); } else Q.y = g; }
      Q.x = x;
    } else {
      Q.air += h; Q.vy -= PULL * h; Q.x += Q.vx * h; Q.y += Q.vy * h; if (Q.ask < .14 && !Q.free && Q.air < .12 && Q.vy < 3) { Q.ask = 9; Q.vy = Math.max(Q.vy, -1.5) + JUMP; Q.free = true; this.say('whoosh', .7); }
      // Basılı tutunca geriye döner, bırakınca burnu yamaca doğru iner.
      const spin = hold && Q.air > .16, want = Math.atan(slope(Q, Q.x + Q.vx * .25)), e = turn(want - Q.a); if (spin) Q.w += (SPIN * (R.calm ? 1.2 : 1) - Q.w) * Math.min(1, h * 9); else { const to = clamp(e * (R.calm ? 9 : 3.4), -5, 5); Q.w += (to - Q.w) * Math.min(1, h * (R.calm ? 14 : 6)); } Q.a += Q.w * h; Q.flip += Q.w * h;
      const hole = over(Q, Q.x), g = ground(Q, Q.x); if (hole) { if (Q.y < Math.min(hill(Q, hole.x), hill(Q, hole.x + hole.w)) - 1.1) { this.sledCrash(Q, R, 'dustu'); return; } } else if (Q.y <= g) {
        if (g - Q.y > .9) { this.sledCrash(Q, R, 'dustu'); return; } const off = turn(Q.a - Math.atan(slope(Q, Q.x))); Q.y = g; Q.on = true; if (Math.abs(off) > R.level && !Q.inv) { this.sledCrash(Q, R, 'devrildi'); return; } const k = slope(Q, Q.x), n = Math.max(0, Math.floor((Q.flip + 1.5) / TAU)); if (Q.air > .3) { Q.land = Math.min(1, Q.air); this.say('bonk', .35); }
        if (n) { Q.chain++; Q.boost = 1.6; Q.vx += 2; const p = this.sledPoint(Q.x, Q.y + 2.4), s = 5 * n * (Q.chain > 1 ? 2 : 1); this.gain(s, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 18); this.banner = { t: `${(n > 1 ? many(n) : '')}+${s}`, at: this.clock }; this.say('star'); this.series = Q.chain; this.bestSeries = Math.max(this.bestSeries, Q.chain); } else if (Q.air > .5) { Q.chain = 0; } Q.vx = Math.max(5, (Q.vx + Q.vy * k) / (1 + k * k)); Q.vy = Q.vx * k;
      }
    }
    for (const o of Q.things) if (o.kind === 'kaya' && !o.hit && !Q.inv && Math.abs(Q.x - o.x) < ROCK * o.s + .35 && Q.y < hill(Q, o.x) + .92 * o.s) { o.hit = true; if (R.calm) { Q.vx *= .45; this.say('bonk', .6); this.shake = .15; const p = this.sledPoint(o.x, hill(Q, o.x) + .6); this.burst(p.x, p.y, '#ffffff', 14); } else this.sledCrash(Q, R, 'kaya'); return; }
  },
  sledCrash(Q, R, how) { const p = this.sledPoint(Q.x, Q.y + .8); this.burst(p.x, p.y, '#ffffff', 26); this.shake = .3; Q.crash = 1.25; Q.how = how; Q.chain = 0; this.series = 0; if (how === 'dustu') this.say('miss', .9); else this.say('bonk', .9); if (!R.free) this.lose(1); },
  // Kaza sonrası kızak engelin ötesinde, düz yamaçta yeniden başlar.
  sledUp(Q) { let x = Q.x + 1; for (const o of Q.things) if (x > o.x - RAMP - 3 && x < o.x + o.w + 4) x = o.x + o.w + 4; Object.assign(Q, { x, y: ground(Q, x), vx: 7.5, w: 0, on: true, air: 0, flip: 0, crash: 0, how: '', inv: 1.8, ask: 9, boost: 0 }); Q.a = Math.atan(slope(Q, x)); Q.vy = Q.vx * slope(Q, x); },

  // ---- çizim
  sledPlace() { const { W, H } = this, s = W > H ? Math.min(H / 10.4, W / 15) : W / 10, Q = this.sled_; return { s, x: W * (W > H ? .28 : .21), base: H * (W > H ? .60 : .56), cx: Q.x, cy: Q.look ?? Q.y }; },
  sledPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.sledPlace(); return { x: P.x + (x - P.cx) * P.s, y: P.base - (y - P.cy) * P.s }; },
  sledDraw(x, dt = .016) {
    const Q = this.sled_ ||= this.sledStart(), { W, H } = this, to = Q.on ? Q.y : Math.max(hill(Q, Q.x), Q.y - 2.2); Q.look = Q.look === undefined ? to : Math.abs(to - Q.look) > 30 ? to : Q.look + (to - Q.look) * (1 - Math.exp(-dt * 7)); const art = this.view?.scene?.render?.({ Q, V: this.sledPlace(), W, H, t: this.clock, dt, end: this.ending > 0, cells: Q.cells.map(c => ({ x: c.x, y: this.sledCell(Q, c) })) }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.sledFlat(x, Q); x.restore();
  },
  sledFlat(x, Q) {
    const { W, H } = this, P = this.sledPlace(), s = P.s, at = (a, b) => this.sledPoint(a, b), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6da9e8'); g.addColorStop(1, '#e4f0ff'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = '#f4f8ff'; x.strokeStyle = '#a9c0e0'; x.lineWidth = s * .1; const n = 110; let open = false; x.beginPath();
    for (let i = 0; i <= n; i++) { const X = i / n * W, wx = P.cx + (X - P.x) / s, gone = over(Q, wx), p = at(wx, ground(Q, wx)); if (gone) { if (open) { x.lineTo(X, H); open = false; } continue; } if (!open) { x.moveTo(X, H); open = true; } x.lineTo(X, p.y); } if (open) x.lineTo(W, H); x.fill(); for (const o of Q.things) if (o.kind === 'kaya') { const p = at(o.x, hill(Q, o.x)); x.fillStyle = '#5d6678'; x.beginPath(); x.ellipse(p.x, p.y, ROCK * o.s * s, .95 * o.s * s, 0, Math.PI, TAU); x.fill(); }
    for (const c of Q.cells) { const p = at(c.x, this.sledCell(Q, c)), k = s * .9; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } const p = at(Q.x, Q.y); x.translate(p.x, p.y); x.rotate(-Q.a); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s * .8, -s * 1.8, s * 1.6, s * 1.6); x.fillStyle = '#d8342a'; x.strokeStyle = INK; x.lineWidth = s * .06; x.beginPath(); x.roundRect(-1.1 * s, -.42 * s, 2.2 * s, .24 * s, .1 * s); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-1.1 * s, -.04 * s); x.lineTo(1.1 * s, -.04 * s); x.quadraticCurveTo(1.45 * s, -.1 * s, 1.35 * s, -.5 * s); x.stroke();
  },
});
const many = n => `x${n} `;
