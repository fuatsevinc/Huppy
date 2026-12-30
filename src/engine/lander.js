// Aya iniş: maskot ay modülünü ışıklı piste yumuşakça indirir. El ya da parmak modülün üstündeyse motor yanar, yandaysa modül o yana eğilip kayar, çekilince modül ağır ağır düşer.
// Her yerde üç pist vardır: geniş olan 10, orta 20, dar olan 30 puan. Yavaş inene ek puan verilir. Yakıt azalır, havadaki piller doldurur.
// Klasik: üç can. Süreli: 90 saniye, çarpınca yalnızca yeniden başlanır. Sakin: yakıt bitmez, modül yerden seker.
// Dünya: x sağa, y yukarı, birim metre; modülün yeri ayaklarının altıdır. Görüntü lander3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer; ikisi de landerCam kamerasını kullanır.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, soft = k => k * k * (3 - 2 * k);
export const EDGE = 30, STEP = .5, N = 161, FOOT = .95, HIGH = 1.9, FOV = 30, TILT = 9 * Math.PI / 180, PUSH = 4.4, SAFE = { vy: 2.3, vx: 1.5, a: .32 };   // EDGE: gidilebilen yarı en. FOOT: ayakların açıklığı, HIGH: modülün boyu. SAFE: sağlam inişin sınırları
// pull: yerçekimi ve bölüm başına artışı. tank: tam güçte kaç saniye yettiği. junk: kaçıncı bölümden sonra uçuşan kayaların geldiği.
export const RULES = { klasik: { pull: [1.5, .06], tank: 9, junk: 1 }, sure: { pull: [1.6, .05], tank: 9, junk: 2, free: true }, sakin: { pull: [1.15, 0], tank: 0, junk: 99, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'lander', icon: 'ay-modulu', lives: 3, plain: true, ownEnd: true, load: root => import('./lander3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [40, 150, 350] }, { id: 'sure', how: 'landerRush', def: { lives: 0, time: 90 }, stars: [30, 90, 140] }, { id: 'sakin', how: 'landerCalm', def: { lives: 0, time: 90, calm: true }, stars: [30, 90, 130] }] });
SPRITES.push('ay-modulu');
// Ay yüzeyi: STEP aralıkla yükseklikler. Pistlerin altı düzdür, aralarında tepeler vardır.
export const lie = (Q, x) => { const u = clamp((x + STEP * (N - 1) / 2) / STEP, 0, N - 1.001), i = Math.floor(u), k = u - i; return Q.land[i] * (1 - k) + Q.land[i + 1] * k; };
export function moon(seed, level) {
  const R = n => hash(seed + n * 1.73), rough = Math.min(1, .55 + level * .09), pads = [], kinds = [[4.4, 1], [3.5, 2], [2.9, 3]], order = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]][Math.floor(R(1) * 6)];
  order.forEach((k, i) => { const [w, m] = kinds[k]; pads.push({ x: -19 + i * 19 + (R(i + 2) - .5) * 6, w, m, y: m === 3 ? (R(9) < .5 ? .3 : 5.2 * rough) : 1 + R(i + 5) * 3 * rough }); });
  const land = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i * STEP - STEP * (N - 1) / 2; let h = 2.4 + rough * (2.6 * Math.sin(x * .21 + R(12) * 9) + 1.5 * Math.sin(x * .47 + R(13) * 9) + .6 * Math.sin(x * 1.1 + R(14) * 9)); for (let j = 0; j < 2; j++) { const m = (pads[j].x + pads[j + 1].x) / 2; h += rough * (2.2 + 3 * R(20 + j)) * Math.exp(-(((x - m) / 3) ** 2)); } h += 7 * soft(clamp((Math.abs(x) - EDGE + 3) / 8, 0, 1)); for (const p of pads) { const d = Math.abs(x - p.x) - p.w / 2 - .6, k = soft(clamp(d / 3.4, 0, 1)); h = p.y + (h - p.y) * k; } land[i] = Math.max(.2, h); } return { land, pads };
}
// Modülü bir piste indiren sürücü: testteki yapay oyuncu kullanır. turn: yana eğim (-1, 1), lift: motor (0, 1).
export function steer(Q, p) {
  const dx = p.x - Q.x, near = Math.abs(dx) < p.w / 2 - .7, alt = Q.y - p.y; let top = p.y; for (let x = Math.min(Q.x, p.x); x <= Math.max(Q.x, p.x); x += .5) top = Math.max(top, lie(Q, x)); const vx = near ? dx * .3 : clamp(dx * .35, -2.6, 2.6), vy = near ? -(.7 + .24 * Math.max(0, alt)) : clamp((top + 3.4 - Q.y) * .8, -2.4, 2); return { turn: clamp((vx - Q.vx) * .9, -1, 1), lift: clamp(Q.pull / PUSH + (vy - Q.vy) * .7, 0, 1) };
}

Object.assign(Game.prototype, {
  landerRules() { return RULES[this.mode?.id] || RULES.klasik; },
  landerStart() { const Q = { seed: Math.floor(Math.random() * 900), n: 0, t: 0, level: 0, no: 0, safe: 0, lost: 0, best: 0 }; this.landerStage(Q); return Q; },
  landerRnd(Q) { return hash(Q.seed + 400 + Q.n++ * 1.37); },
  landerStage(Q) {
    const R = this.landerRules(); Object.assign(Q, moon(Q.seed + Q.level * 17, Q.level), { pull: R.pull[0] + Math.min(8, Q.level) * R.pull[1], fuel: 1, down: 0, pad: null, cells: [], junk: [], sparks: [], fresh: 1 }); Q.no++; this.landerDrop(Q);
    for (let i = 0; i < 4; i++) { const x = -21 + i * 14 + (this.landerRnd(Q) - .5) * 7; Q.cells.push({ x, y: Math.max(lie(Q, x) + 3, 7 + this.landerRnd(Q) * 5) }); } for (let i = 0; i < Math.min(5, Q.level - R.junk + 1); i++) Q.junk.push({ x: (this.landerRnd(Q) - .5) * 2 * EDGE, y: 11.5 + this.landerRnd(Q) * 4, v: (this.landerRnd(Q) < .5 ? -1 : 1) * (.9 + this.landerRnd(Q) * .9), s: this.landerRnd(Q), r: .55 + this.landerRnd(Q) * .35 });
  },
  // Modül yukarıda, hiçbir pistin üstünde olmayan bir yerde başlar.
  landerDrop(Q) { const a = Q.pads, L = [(a[0].x + a[1].x) / 2, (a[1].x + a[2].x) / 2], x = L[Math.floor(this.landerRnd(Q) * 2)]; Object.assign(Q, { x, y: 17.5, vx: 0, vy: 0, a: 0, va: 0, lift: 0, turn: 0, crash: 0, inv: 1.5, spin: 0, look: Q.look && Q.no > 1 ? { x, y: 15 } : { x, y: 15 }, view: 17 }); },
  // Elin ya da parmağın modüle göre yeri (touch.js landerPad yazar).
  landerAim(Q, hands) {
    let p = this.landerPad; if (this.touch) { if (!p) return null; if (p.dir) return { turn: p.dir[0], lift: p.dir[1] < 0 ? 1 : 0 }; if (p.lift !== undefined) return p; } else { const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; if (!h) return null; p = h.c; }
    const o = this.landerPoint(Q.x, Q.y + HIGH * .5), M = Math.min(this.W, this.H), u = (p.x - o.x) / M, v = (o.y - p.y) / M, turn = clamp(Math.sign(u) * Math.max(0, Math.abs(u) - .03) / .24, -1, 1), side = v > -.14 ? Math.abs(turn) * Math.min(.6, Q.pull / PUSH * 1.1) : 0; return { turn, lift: Math.max(side, clamp((v - .04) / .22, 0, 1)) };
  },
  lander(dt, hands) {
    const Q = this.lander_ ||= this.landerStart(), R = this.landerRules(); this.stars = this.mode?.stars; if (this.ending > 0) return; Q.t += dt; const h = Math.min(dt, .05); Q.inv = Math.max(0, Q.inv - h); Q.fresh = Math.max(0, Q.fresh - h * 1.6);
    for (const j of Q.junk) { j.x += j.v * h; if (Math.abs(j.x) > EDGE + 4) j.x = -Math.sign(j.x) * (EDGE + 4); }
    // İndi: maskot dışarı çıkar, bayrak diker; sonra yeni yere uçulur.
    if (Q.down > 0) { Q.down += h; Q.lift *= Math.exp(-h * 8); if (Q.down > 3.6) { Q.level++; this.landerStage(Q); this.say('go'); } this.landerLook(Q, h); return; }
    if (Q.crash > 0) { Q.crash -= h; Q.a += Q.spin * h; Q.spin *= Math.exp(-h * 1.5); Q.vy -= Q.pull * h; Q.x += Q.vx * h; Q.y += Q.vy * h; const g = lie(Q, Q.x); if (Q.y < g) { Q.y = g; Q.vy = Math.abs(Q.vy) * .35; Q.vx *= .6; Q.spin *= .5; } if (Q.crash <= 0) { this.landerDrop(Q); Q.fuel = Math.max(Q.fuel, .7); } this.landerLook(Q, h); return; }
    const aim = this.landerAim(Q, hands) || { turn: 0, lift: 0 }, want = Q.fuel > 0 ? aim.lift : 0; Q.lift += (want - Q.lift) * (1 - Math.exp(-h * 14)); if (Q.lift < .01) Q.lift = 0; Q.turn = aim.turn; Q.va += ((aim.turn * .55 - Q.a) * 42 - Q.va * 11) * h; Q.a += Q.va * h; if (R.tank && Q.lift > .02) { Q.fuel = Math.max(0, Q.fuel - Q.lift * h / R.tank); if (!Q.fuel && !Q.dry) { Q.dry = true; this.say('buzz'); } } if (Q.fuel > .05) Q.dry = false;
    // Motorun sesi kısa kısa hışırtıdır.
    Q.hiss = (Q.hiss || 0) - h; if (Q.lift > .25 && Q.hiss <= 0) { Q.hiss = .42; this.say('whoosh', .5 + Q.lift * .4); }
    Q.vx += Math.sin(Q.a) * Q.lift * PUSH * h; Q.vy += (Math.cos(Q.a) * Q.lift * PUSH - Q.pull) * h; Q.vx *= Math.exp(-h * (Math.abs(aim.turn) < .1 ? .55 : .12)); Q.vx = clamp(Q.vx, -5, 5); Q.vy = clamp(Q.vy, -6, 4); Q.x += Q.vx * h; Q.y += Q.vy * h; if (Math.abs(Q.x) > EDGE) { Q.x = Math.sign(Q.x) * EDGE; Q.vx *= -.3; } if (Q.y > 21) { Q.y = 21; Q.vy = Math.min(0, Q.vy); }
    for (const c of Q.cells) if (Math.hypot(c.x - Q.x, c.y - Q.y - HIGH * .5) < 1.45) { const p = this.landerPoint(c.x, c.y); c.off = true; Q.fuel = Math.min(1, Q.fuel + .3); this.gain(3, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 14); this.say('catch'); } Q.cells = Q.cells.filter(c => !c.off);
    if (!Q.inv) for (const j of Q.junk) if (Math.hypot(j.x - Q.x, j.y - Q.y - HIGH * .5) < j.r + .8) { Q.vx = Math.sign(Q.x - j.x || 1) * 2.5; Q.vy = Math.sign(Q.y + HIGH * .5 - j.y) * 1.5; this.landerCrash(Q, R); return this.landerLook(Q, h); }
    this.landerTouch(Q, R); this.landerLook(Q, h);
  },
  // Ayaklar yere değdi mi? Pistte ve yavaşsa iniş, sertse kaza, pist dışında yumuşaksa sekme.
  landerTouch(Q, R) {
    const c = Math.cos(Q.a), s = Math.sin(Q.a), gap = Math.min(...[-1, 0, 1].map(k => Q.y - k * FOOT * s - lie(Q, Q.x + k * FOOT * c))); if (gap > 0) return; const p = Q.pads.find(p => Math.abs(Q.x - p.x) < p.w / 2 - FOOT * .55), easy = R.calm ? 1.6 : 1; Q.y -= gap;
    if (p && -Q.vy < SAFE.vy * easy && Math.abs(Q.vx) < SAFE.vx * easy && Math.abs(Q.a) < SAFE.a * easy) return this.landerDown(Q, p);
    if (R.calm || !p && -Q.vy < 1.7 && Math.abs(Q.vx) < 1.7) { const k = lie(Q, Q.x + .6) - lie(Q, Q.x - .6); Q.vy = Math.max(1.5, -Q.vy * .55); Q.vx = clamp(Q.vx * .4 - k * 1.1, -2, 2); this.say('bounce', .7); return; } if (Q.inv > 0 && Q.vy > -.1) return; this.landerCrash(Q, R);
  },
  landerDown(Q, p) { const s = this.landerPoint(Q.x, Q.y + HIGH), gentle = -Q.vy < 1.15; Object.assign(Q, { down: .001, pad: p, y: p.y, vx: 0, vy: 0, va: 0, a: 0, soft: gentle }); Q.safe++; this.gain(p.m * 10 + (gentle ? 5 : 0), s.x, s.y); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(s.x, s.y, '#ffd23a', 18 + p.m * 8); this.say('goal'); this.say('cheer', .7); },
  landerCrash(Q, R) { const s = this.landerPoint(Q.x, Q.y + HIGH * .5); Q.crash = 1.7; Q.lost++; Q.spin = (Q.vx >= 0 ? 1 : -1) * 4; Q.vy = Math.max(1.6, Q.vy * -.4); Q.lift = 0; this.series = 0; this.shake = .3; this.burst(s.x, s.y, '#ff9a3a', 24); this.say('boom', .6); this.say('miss'); if (!R.free) this.lose(1.2); },
  landerLook(Q, h) { const g = lie(Q, Q.x), alt = Math.max(0, Q.y - g), v = clamp(9.5 + alt * .75, 10, 18), k = 1 - Math.exp(-h * 2.6); Q.alt = alt; Q.view += (v - Q.view) * (1 - Math.exp(-h * 1.6)); Q.look.x += (clamp(Q.x + Q.vx * .5, -EDGE + 3, EDGE - 3) - Q.look.x) * k; Q.look.y += (Q.y + 1 - Math.min(alt, 7) * .42 - Q.look.y) * k; },

  // ---- çizim: kamera karşıdan, hafif yukarıdan bakar, yere yaklaştıkça yaklaşır
  landerCam() { const Q = this.lander_, v = Q?.view || 16, view = Math.max(v, v * .82 * this.H / this.W), d = view / 2 / Math.tan(FOV * Math.PI / 360), c = Q?.look || { x: 0, y: 12 }; return { x: c.x, y: c.y + Math.sin(TILT) * d, z: Math.cos(TILT) * d, view, d, tx: c.x, ty: c.y }; },
  landerPoint(x, y, z = 0) { const C = this.landerCam(), s = Math.sin(TILT), c = Math.cos(TILT), a = y - C.y, b = z - C.z, deep = Math.max(.1, -a * s - b * c), k = this.H / 2 / Math.tan(FOV * Math.PI / 360) / deep; return { x: this.W / 2 + (x - C.x) * k, y: this.H / 2 - (a * c - b * s) * k, s: k }; },
  landerDraw(x, dt = .016) {
    const Q = this.lander_ ||= this.landerStart(), { W, H } = this, M = Math.min(W, H), end = this.ending > 0, R = this.landerRules(), art = this.view?.scene?.render?.({ Q, C: this.landerCam(), W, H, t: this.clock, dt, end }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.landerFlat(x, Q); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (!end && !Q.down) {
      // Pistlerin puanı; ekranda pist yoksa kenarda ok.
      let any = false; for (const p of Q.pads) { const s = this.landerPoint(p.x, p.y), f = clamp(s.s * .8, 15, 34); if (s.x < 0 || s.x > W || s.y > H) continue; any = true; const Y = s.y + f * 1.15; x.font = `700 ${f}px Rubik,system-ui,sans-serif`; x.lineWidth = f * .24; x.strokeStyle = INK; x.fillStyle = ['', '#8ff6ff', '#ffd23a', '#ff9ad5'][p.m]; x.strokeText(p.m * 10, s.x, Y); x.fillText(p.m * 10, s.x, Y); } if (!any) { const p = Q.pads.reduce((a, b) => Math.abs(a.x - Q.x) < Math.abs(b.x - Q.x) ? a : b), s = this.landerPoint(p.x, p.y), o = this.landerPoint(Q.x, Q.y + 1), a = Math.atan2(s.y - o.y, s.x - o.x), r = M * .035 * (1 + .12 * Math.sin(this.clock * 6)); x.save(); x.translate(clamp(o.x + Math.cos(a) * M * .3, r * 2, W - r * 2), clamp(o.y + Math.sin(a) * M * .3, r * 2, H - r * 2)); x.rotate(a); x.fillStyle = '#ffd23a'; x.strokeStyle = INK; x.lineWidth = r * .28; x.beginPath(); x.moveTo(r, 0); x.lineTo(-r * .7, r * .8); x.lineTo(-r * .3, 0); x.lineTo(-r * .7, -r * .8); x.closePath(); x.stroke(); x.fill(); x.restore(); }
      // Modülün yanında yakıt çubuğu, yere yakınken hızı gösteren renkli ok: yeşil yumuşak, kırmızı hızlı.
      if (!(Q.crash > 0)) { const p = this.landerPoint(Q.x, Q.y + HIGH * .5), w = clamp(p.s * .24, 8, 16), l = clamp(p.s * 1.9, 52, 110), X = p.x - clamp(p.s * 1.75, 50, 130), Y = p.y - l / 2; if (R.tank) { const low = Q.fuel < .25 && this.clock * 6 % 2 < 1; x.fillStyle = 'rgba(28,20,48,.72)'; x.beginPath(); x.roundRect(X - w * .8, Y - w * .5, w * 1.6, l + w, w * .8); x.fill(); x.fillStyle = low ? '#ff5a4a' : Q.fuel < .25 ? '#ffb31a' : '#4dffa0'; const k = Math.max(w, l * Q.fuel); x.beginPath(); x.roundRect(X - w / 2, Y + l - k, w, k, w / 2); x.fill(); } if (Q.alt < 7 && Q.vy < -.2) { const c = -Q.vy < 1.15 ? '#4dffa0' : -Q.vy < SAFE.vy ? '#ffd23a' : '#ff5a4a', r = w * 1.2, Z = p.x + clamp(p.s * 1.75, 50, 130), n = c === '#ff5a4a' ? 3 : c === '#ffd23a' ? 2 : 1; x.strokeStyle = INK; for (let q = 0; q < 2; q++) { x.strokeStyle = q ? c : INK; x.lineWidth = r * (q ? .5 : .95); x.lineCap = 'round'; for (let i = 0; i < n; i++) { const y = p.y + (i - (n - 1) / 2) * r * 1.2; x.beginPath(); x.moveTo(Z - r, y - r * .45); x.lineTo(Z, y + r * .45); x.lineTo(Z + r, y - r * .45); x.stroke(); } } } }
    }
    const f = Math.max(Q.fresh, Q.down > 3.1 ? (Q.down - 3.1) * 2 : 0); if (f > 0 && !end) { x.globalAlpha = clamp(f, 0, 1); x.fillStyle = '#0b0a24'; x.fillRect(0, 0, W, H); } x.restore();
  },
  landerFlat(x, Q) {
    const { W, H } = this, at = (a, b) => this.landerPoint(a, b), m = (a, b) => (a % b + b) % b; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#0b0a24'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 70; i++) x.fillRect(m(i * 137.5 - Q.look.x * 5, W), m(i * 91.7 + Q.look.y * 5, H), 2, 2);
    x.fillStyle = '#a7a4ae'; x.strokeStyle = '#e4e1ea'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < N; i++) { const p = at(i * STEP - STEP * (N - 1) / 2, Q.land[i]); x.lineTo(p.x, p.y); } x.stroke(); x.lineTo(W * 3, H * 3); x.lineTo(-W * 3, H * 3); x.fill(); for (const p of Q.pads) { const a = at(p.x - p.w / 2, p.y), b = at(p.x + p.w / 2, p.y); x.strokeStyle = ['', '#8ff6ff', '#ffd23a', '#ff9ad5'][p.m]; x.lineWidth = 8; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
    for (const c of Q.cells) { const p = at(c.x, c.y), r = p.s * .32; x.fillStyle = '#4dffa0'; x.beginPath(); x.roundRect(p.x - r * .5, p.y - r, r, r * 2, r * .3); x.fill(); } for (const j of Q.junk) { const p = at(j.x, j.y); x.fillStyle = '#8d8792'; x.beginPath(); x.arc(p.x, p.y, p.s * j.r, 0, TAU); x.fill(); }
    const p = at(Q.x, Q.y), s = p.s; x.save(); x.translate(p.x, p.y); x.rotate(Q.a); if (Q.lift > .05) { x.fillStyle = '#ffb31a'; x.beginPath(); x.moveTo(-s * .25, -s * .4); x.lineTo(0, s * Q.lift * 1.4); x.lineTo(s * .25, -s * .4); x.fill(); } x.strokeStyle = '#dfe3ee'; x.lineWidth = s * .1; x.beginPath(); x.moveTo(-s * .5, -s * .7); x.lineTo(-s * .95, 0); x.moveTo(s * .5, -s * .7); x.lineTo(s * .95, 0); x.stroke(); x.fillStyle = '#e0a52e'; x.fillRect(-s * .65, -s * .95, s * 1.3, s * .5); x.fillStyle = '#e8ecf6'; x.beginPath(); x.arc(0, -s * 1.25, s * .6, 0, TAU); x.fill(); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s * .5, -s * 1.75, s, s); x.restore();
  },
});
