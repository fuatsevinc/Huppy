// Yaylı robot: maskotun ayaklarında yay vardır, bastığı her buluttan kendiliğinden zıplar. Oyuncu onu sağa sola götürüp bir üst buluta indirir.
// Klasik: üç can, bulutlar seyrekleşir. Süreli: 75 saniyede en yükseğe. Sakin: geniş bulutlar, düşünce can gitmez.
// Dünya: x ortadan uzaklık (en çok HALF), y yükseklik; bir birim aşağı yukarı robotun yarı boyudur. Görüntü hopper3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const HALF = 3.3, PULL = 21, JUMP = 11.6, REACH = JUMP * JUMP / 2 / PULL, SPRING = 19, STAY = 12;   // STAY: klasikte yükselmeden bu kadar zıplayınca bastığı bulut dağılır
// step: bulutlar arası yükseklik (ilk, her sırada artış, en çok). wide: bulutun yarı eni (ilk, azalış, en az). move, thin: kayan ve dağılan bulutun en çok payı. storm: kaç sırada bir şimşekli bulut.
export const RULES = {
  klasik: { step: [1.5, .006, 2.45], wide: [1.15, .003, .78], move: .4, thin: .3, storm: 9 },
  sure: { step: [1.6, .006, 2.45], wide: [1.15, .003, .8], move: .35, thin: .25, storm: 0, free: true },
  sakin: { step: [1.4, .002, 1.7], wide: [1.5, .001, 1.3], move: .15, thin: 0, storm: 0, free: true },
};
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'hopper', icon: 'yayli', lives: 3, plain: true, ownEnd: true, load: root => import('./hopper3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [40, 90, 160] }, { id: 'sure', how: 'hopperRush', def: { lives: 0, time: 75 }, stars: [50, 100, 150] }, { id: 'sakin', how: 'hopperCalm', def: { lives: 0, time: 75, calm: true }, stars: [50, 120, 200] }] });
SPRITES.push('yayli', 'pil');
// Bulutun o andaki yeri: kayanlar sağa sola gider.
export const spot = (c, t) => c.amp ? c.x + Math.sin(t * c.v + c.at) * c.amp : c.x;

Object.assign(Game.prototype, {
  hopperRules() { return RULES[this.mode?.id] || RULES.klasik; },
  hopperStart() { const Q = { x: 0, y: .02, vx: 0, vy: 0, t: 0, face: 1, top: 0, best: 0, cam: 0, no: 1, from: { x: 0, y: 0 }, clouds: [{ no: 0, x: 0, y: 0, w: 2.6, kind: 'sis' }], cells: [], storms: [], last: null, squash: 0, inv: 0, lift: 0, chain: 0, soar: 0 }; Q.last = Q.clouds[0]; return Q; },
  // Dağılan bulut üç saniye sonra yeniden toplanır, böylece yol hiç kapanmaz.
  // Yeni bulut her zaman bir öncekinden sıçrayıp varılacak yerdedir; dağılan bulut art arda gelmez.
  hopperGrow(Q, R) {
    while (Q.from.y < Q.cam + 17) {
      const n = Q.no++, r = Math.random, w = Math.max(R.wide[2], R.wide[0] - n * R.wide[1]), step = Math.min(R.step[2], R.step[0] + n * R.step[1]) * (.88 + r() * .24), hard = clamp(n / 60, 0, 1), y = Q.from.y + step; let x = Q.from.x + (r() * 2 - 1) * 3.6; if (Math.abs(x) > HALF - w * .5) x = Q.from.x - Math.sign(x) * (1 + r() * 2); x = clamp(x, -HALF + w * .5, HALF - w * .5);
      const p = r(), kind = n > 6 && n % 14 === 0 ? 'yay' : n > 8 && p < R.thin * hard && !Q.wasThin ? 'ince' : n > 5 && p > 1 - R.move * (.35 + .65 * hard) ? 'kayan' : 'bulut', c = { no: n, x, y, w: kind === 'yay' ? Math.max(1, w) : w, kind, at: r() * 9, push: 0, gone: 0 }; if (kind === 'kayan') { c.amp = Math.min(1.1 + hard * .5, HALF - .2); c.x = clamp(x, -HALF + c.amp, HALF - c.amp); c.v = .8 + hard * .5; } Q.wasThin = kind === 'ince'; Q.clouds.push(c);
      if (n % 3 === 1 && kind !== 'kayan') Q.cells.push({ x: x * .6 + Q.from.x * .4, y: y + 1.5 }); if (R.storm && n > 14 && n % R.storm === 4) { const s = x > 0 ? -1 : 1; Q.storms.push({ x: s * (HALF - .9), y: y + .9, amp: .5, v: .9, at: r() * 9 }); } Q.from = { x: c.x, y };
    }
    Q.clouds = Q.clouds.filter(c => c.y > Q.cam - 6 || c === Q.last); Q.cells = Q.cells.filter(c => !c.got && c.y > Q.cam - 5); Q.storms = Q.storms.filter(s => s.y > Q.cam - 5);
  },
  // Gidilecek yer: kamerada elin yeri, kamerasız parmağın yeri. Ok tuşlarında yön (touch.js hopperGo yazar).
  hopperAim(Q, hands) { if (this.touch) return this.hopperGo || null; const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.want) || l[0]; Q.want = h?.id ?? null; return h ? { x: (h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.1) * .32) * HALF } : null; },
  hopper(dt, hands) {
    const Q = this.hopper_ ||= this.hopperStart(), R = this.hopperRules(); this.stars = this.mode?.stars; Q.t += dt; Q.squash = Math.max(0, Q.squash - dt * 4.5); Q.inv = Math.max(0, Q.inv - dt); Q.soar = Math.max(0, Q.soar - dt); for (const c of Q.clouds) { c.push = Math.max(0, (c.push || 0) - dt * 2.4); if (c.gone && (c.gone += dt * 2.2) > 6) c.gone = c.tired ? 4 : 0; } this.hopperGrow(Q, R);
    if (this.ending > 0) { Q.vy -= PULL * .5 * dt; Q.y += Q.vy * dt; return; }
    const A = this.hopperAim(Q, hands), v = !A ? 0 : A.dir ? A.dir * 6.2 : clamp((clamp(A.x, -HALF, HALF) - Q.x) * 7, -8.5, 8.5); Q.vx += (v - Q.vx) * (1 - Math.exp(-dt * 11)); Q.x += Q.vx * dt; if (Math.abs(Q.x) > HALF) { Q.x = Math.sign(Q.x) * HALF; Q.vx = 0; } if (Math.abs(Q.vx) > .8) Q.face = Math.sign(Q.vx);
    // Düşünce balon robotu son bastığı buluta geri getirir.
    if (Q.lift > 0) { const c = Q.last; Q.lift -= dt; Q.y += (c.y + 2.2 - Q.y) * (1 - Math.exp(-dt * 4)); Q.x += (spot(c, Q.t) - Q.x) * (1 - Math.exp(-dt * 6)); Q.vy = 0; if (Q.lift <= 0) Q.inv = 1.2; this.hopperCam(Q, dt); return; }
    const y0 = Q.y; Q.vy -= PULL * dt; Q.y += Q.vy * dt;
    if (Q.vy < 0) for (const c of Q.clouds) if (!c.gone && y0 >= c.y - .02 && Q.y <= c.y && Math.abs(Q.x - spot(c, Q.t)) < c.w + .32) { this.hopperLand(Q, c); break; }
    for (const c of Q.cells) if (Math.abs(c.x - Q.x) < .85 && Math.abs(c.y - Q.y - .8) < 1.05) { c.got = true; const p = this.hopperPoint(c.x, c.y); this.gain(3, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 9, .6); this.say('catch', 1.1); }
    for (const s of Q.storms) if (!Q.inv && !Q.soar && Math.abs(spot(s, Q.t) - Q.x) < .95 && Math.abs(s.y - Q.y - .7) < .95) { const p = this.hopperPoint(Q.x, Q.y + 1); Q.inv = 1.4; Q.vy = Math.min(Q.vy, -4); s.hit = Q.t; this.burst(p.x, p.y, '#ffe04d', 20); this.shake = .25; this.say('buzz', .8); this.hopperFall(Q, R); if (this.ending > 0) return; break; }
    if (Q.y < Q.cam - 3.2) this.hopperFall(Q, R); this.hopperCam(Q, dt);
  },
  hopperLand(Q, c) {
    Q.y = c.y; Q.vy = c.kind === 'yay' ? SPRING : JUMP; Q.squash = 1; c.push = 1; if (c.kind === 'yay') { Q.soar = 1.1; this.say('launch', .8); } else this.say('bounce', .85 + (c.no % 5) * .06); if (c.kind === 'ince') c.gone = .01; else Q.last = c; Q.stay = c.no > Q.top ? 0 : (Q.stay || 0) + 1; if (Q.stay >= STAY && !this.hopperRules().free) { c.gone = .01; c.tired = true; }
    if (c.no > Q.top) { const n = c.no - Q.top, p = this.hopperPoint(Q.x, c.y); Q.top = c.no; this.gain(n, p.x + (Q.x > 0 ? -1.5 : 1.5) * this.hopperPlace().s, p.y); Q.chain++; this.bestSeries = Math.max(this.bestSeries, Q.chain); const k = Math.floor(c.no / 25); if (k > (Q.mark || 0)) { Q.mark = k; this.banner = { t: String(k * 25), at: this.clock }; this.say('level'); } } else Q.chain = 0;
  },
  hopperFall(Q, R) { Q.chain = 0; Q.lift = 1.1; Q.vy = 0; if (Q.last.kind === 'ince') Q.last = Q.clouds.filter(c => !c.gone && c.kind !== 'ince').sort((a, b) => Math.abs(a.y - Q.y) - Math.abs(b.y - Q.y))[0]; this.say('miss', .7); Q.last.gone = Q.stay = 0; for (const c of Q.clouds) if (c.tired) c.tired = c.gone = 0; if (R.free) return; this.shake = .25; if (this.lives <= 1) Q.lift = 0; this.lose(1.3); },
  hopperCam(Q, dt) { const want = Math.max(Q.last.y - .4, Q.soar > 0 ? Q.y - 2.6 : Math.min(Q.y - 3.4, Q.last.y + 1.2)); Q.cam += (want - Q.cam) * (1 - Math.exp(-dt * (want < Q.cam ? 5 : 4))); },

  // ---- çizim
  // Ekranın dünyadaki yeri: s bir birimin pikseli.
  hopperPlace() { const { W, H } = this, s = Math.min(H / 9.4, W / 7.4); return { s, x: W / 2, base: H * (H > W ? .74 : .80) }; },
  hopperPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.hopperPlace(); return { x: P.x + x * P.s, y: P.base - (y - this.hopper_.cam) * P.s }; },
  hopperDraw(x, dt = .016) { const Q = this.hopper_ ||= this.hopperStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, V: this.hopperPlace(), W, H, t: this.clock, dt, free: this.hopperRules().free }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.hopperFlat(x, Q); x.restore(); },
  hopperFlat(x, Q) {
    const { W, H } = this, P = this.hopperPlace(), s = P.s, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f78cf'); g.addColorStop(1, '#cfe6fb'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    const puff = (X, y, w, c) => { const p = this.hopperPoint(X, y); x.fillStyle = c; x.beginPath(); for (const [a, b, r] of [[-.6, .16, .3], [0, .2, .42], [.6, .16, .3], [-.3, .02, .3], [.3, .02, .3]]) { x.moveTo(p.x + a * w * s + r * s, p.y + b * s); x.arc(p.x + a * w * s, p.y + (b + .16) * s, r * s, 0, TAU); } x.fill(); };
    for (const c of Q.clouds) { x.globalAlpha = c.gone ? Math.max(0, 1 - c.gone) : c.kind === 'ince' ? .6 : 1; puff(spot(c, Q.t), c.y - (c.push || 0) * .15, c.w, c.kind === 'yay' ? '#ffd76b' : c.kind === 'kayan' ? '#ffe3f0' : '#fff'); } x.globalAlpha = 1; for (const o of Q.storms) puff(spot(o, Q.t), o.y, .8, '#55507a'); for (const c of Q.cells) { const p = this.hopperPoint(c.x, c.y), k = s * .9; x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); }
    const p = this.hopperPoint(Q.x, Q.y), k = s * 1.9; x.strokeStyle = INK; x.lineWidth = s * .08; x.beginPath(); for (let i = 0; i <= 6; i++) x.lineTo(p.x + (i % 2 ? .18 : -.18) * s, p.y - i * .06 * s * (1 - Q.squash * .5)); x.stroke(); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k - .2 * s, k, k);
  },
});
