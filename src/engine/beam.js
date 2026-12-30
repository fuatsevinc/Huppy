// Işık Pası: iki denizaltı karanlık denizde bir ışık halkasını birbirine yollar.
// Ekranın sol yarısındaki el soldaki, sağ yarısındaki el sağdaki denizaltıyı yükseltip alçaltır: iki kişi, tek kişi iki elle ya da robotla oynanır.
// Rakip ve süre yoktur; her yakalanan halka denizi biraz daha aydınlatır.
import { drawItem } from './differ.js';
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-tamam', 'ördek', 'yıldız'], STARS = [10, 18, 26];
GAMES.push({ id: 'beam', icon: 'ışık', art: ART, front: true, load: root => import('./beam3d.js').then(m => m.open(root)), modes: ['minik', 'kolay', 'zor', 'robot'].map(id => ({ id, stars: STARS })) });
SPRITES.push('ışık');

export const THROWS = 16;
// fly: uçuş süresi, hold: yollamadan önceki bekleme, reach: yakalama payı (denizaltı boyu), wave: akıntı, jelly: denizanası sayısı.
export const RULES = {
  minik: { fly: 3.4, hold: 2, reach: 1.3, wave: .06, jelly: 0, home: true }, kolay: { fly: 2.7, hold: 1.6, reach: 1.05, wave: .14, jelly: 0 },
  zor: { fly: 2, hold: 1.5, reach: .75, wave: .24, jelly: 2 }, robot: { fly: 2.4, hold: 1.6, reach: .9, wave: .18, jelly: 1 },
};
// Halkanın yolu: y0'dan çıkar, akıntı onu kıvırır. y 0 ile 1 arasında denizin yüksekliğidir, u yolun ne kadarının geçtiğidir.
export const path = (c, y0, u) => clamp(y0 + c.drift * u + c.amp * Math.sin(u * Math.PI), 0, 1);
export const jellyAt = (j, t) => .5 + .38 * Math.sin(t * j.w + j.p);
export function makeThrow(mode) {
  const R = RULES[mode], c = { amp: rnd(-1, 1) * R.wave, drift: rnd(-1, 1) * R.wave * 1.6 }, y = rnd(.14, .86);
  return { cur: c, star: { u: .5, y: path(c, y, .5), from: y, got: 0 }, jelly: Array.from({ length: R.jelly }, (_, i) => ({ u: R.jelly > 1 ? [.26, .74][i] : .27, w: rnd(.7, 1.1), p: rnd(0, TAU) })) };
}

Object.assign(Game.prototype, {
  beamPlace() {
    const { U, W, H } = this, tall = H > W, s = U * (tall ? .095 : .115), y = tall ? U * .56 : H * .27, end = tall ? H - U * .36 : H * .8;
    return { s, y, h: end - y, tall, sub: [s * 1.34, W - s * 1.34], ring: [s * 2.75, W - s * 2.75], chips: { x: tall ? W / 2 : W * (Math.min(globalThis.innerWidth || W, globalThis.innerHeight || H) < 500 ? .34 : .44), y: tall ? U * .43 : H * .11 } };
  },
  beamSpots() { const L = this.beam_, P = this.beamPlace(); return L ? [0, 1].map(i => ({ x: P.sub[i], y: P.y + L.sub[i].y * P.h })) : []; },
  beamDeal() { const L = this.beam_; Object.assign(L, makeThrow(this.mode.id), { phase: 'hold', t: 0, wait: rnd(.25, .5), aim: rnd(-.05, .05) }); },
  // Halkanın o andaki yeri, piksel olarak.
  beamRing() {
    const L = this.beam_, P = this.beamPlace(), a = P.ring[L.from], b = P.ring[1 - L.from], X = u => a + (b - a) * u; if (L.phase === 'hold') return { x: a, y: P.y + L.sub[L.from].y * P.h, u: 0 };
    return { x: X(L.u), y: P.y + L.y * P.h, u: L.u };
  },
  beam(dt, hands) {
    this.stars = this.mode.stars; const mode = this.mode.id, R = RULES[mode], P = this.beamPlace(); if (!this.beam_) { this.beam_ = { i: 0, from: 0, sub: [0, 1].map(() => ({ y: .5, to: .5, v: 0, glow: 0 })), done: [], shine: 0, end: 0 }; this.beamDeal(); }
    const L = this.beam_, bot = mode === 'robot'; L.t += dt; const lit = L.done.filter(Boolean).length / THROWS; L.shine += (lit - L.shine) * (1 - Math.exp(-dt * 2));
    // Her el kendi yarısındaki denizaltıyı götürür. Robotla oynarken bütün ekran soldakinindir.
    for (const h of hands) { const p = h.l[8], k = bot || p.x < this.W / 2 ? 0 : 1; L.sub[k].to = clamp((p.y - P.y) / P.h, 0, 1); L.sub[k].met = true; }
    if (this.touch && this.pushed) this.pushed.forEach((v, k) => { if (v.y) { const s = L.sub[bot ? 0 : k]; s.to = clamp(s.y + v.y * .12, 0, 1); s.met = true; } });
    if (bot) this.beamBot(L);
    for (const [k, s] of L.sub.entries()) { const v = (bot && k ? .62 : 2.2) * dt, d = (s.to - s.y) * (1 - Math.exp(-dt * 12)), was = s.y; s.y += clamp(d, -v, v); s.v += ((s.y - was) / dt - s.v) * .15; s.glow = Math.max(0, s.glow - dt); }
    if (L.end) { L.end += dt; if (L.end > 2.4) this.finish(); return; }
    if (L.phase === 'hold') { if (L.t >= R.hold && !(bot && L.from && L.t < 9 && this.beamBlocked())) { L.phase = 'fly'; L.t = 0; L.u = 0; L.y0 = L.y = L.sub[L.from].y; this.say('pop', .5); } return; }
    if (L.phase === 'lost') { L.u += dt * .12; L.y += dt * (L.hit ? .25 : .05); if (L.t > 1.1) this.beamNext(false); return; }
    L.u = Math.min(1, L.t / R.fly); L.y = path(L.cur, L.y0, L.u); const to = L.sub[1 - L.from];
    // Miniklerde halka yolun sonunda denizaltıya kendi yanaşır, hiç kaçmaz.
    if (R.home) { const f = clamp((L.u - .55) / .4, 0, 1); L.y += (to.y - L.y) * f * f * (3 - 2 * f); }
    const r = this.beamRing(); if (!L.star.got && Math.hypot(r.x - this.W / 2, r.y - P.y - L.star.y * P.h) < P.s * .85) { L.star.got = this.clock; this.gain(1, r.x, r.y - P.s); this.burst(r.x, r.y, '#ffe27a', 18, .8); this.say('star', .7); }
    for (const j of L.jelly) { const X = P.ring[L.from] + (P.ring[1 - L.from] - P.ring[L.from]) * j.u, Y = P.y + jellyAt(j, this.clock) * P.h; if (Math.hypot(r.x - X, r.y - Y) < P.s * .72) { L.hit = true; L.phase = 'lost'; L.t = 0; this.burst(r.x, r.y, '#ff9ac8', 20, .7); this.say('miss'); this.series = 0; return; } }
    if (L.u >= 1) {
      if (Math.abs(L.y - to.y) * P.h > P.s * R.reach) { L.phase = 'lost'; L.t = 0; this.say('miss', .6); this.series = 0; return; }
      to.glow = 1; this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(1, r.x, r.y - P.s); this.burst(r.x, r.y, '#fff3a8', 22, .9); this.say('catch', 1 + Math.min(10, this.series) * .05); this.beamNext(true);
    }
  },
  beamNext(ok) { const L = this.beam_; L.done.push(ok); L.from = 1 - L.from; L.i++; L.hit = false; if (L.i >= THROWS) { L.end = .001; L.phase = 'hold'; this.confetti(); this.say('star'); return; } this.beamDeal(); },
  // Halka şimdi yollansa denizanasına çarpar mı? Robot, yol açılana kadar bekler.
  beamBlocked() {
    const L = this.beam_, P = this.beamPlace(), y0 = L.sub[L.from].y, w = Math.abs(P.ring[1] - P.ring[0]), { fly } = RULES[this.mode.id];
    for (let i = 0; i <= 60; i++) { const u = i / 60, y = path(L.cur, y0, u); if (L.jelly.some(j => Math.hypot((u - j.u) * w, (y - jellyAt(j, this.clock + u * fly)) * P.h) < P.s * .85)) return true; } return false;
  },
  // Robot arkadaş: yakalarken halkanın varacağı yere gider, yollarken yıldızı hedefler. Biraz geç başlar ve yavaştır.
  beamBot(L) { const s = L.sub[1]; if (L.end) return; if (L.from === 1) { if (L.phase === 'hold' && L.t > L.wait) s.to = clamp(L.star.from + L.aim, 0, 1); } else if (L.phase === 'fly' && L.t > L.wait) s.to = path(L.cur, L.y0, 1); },

  // ---- çizim
  beamSub(x, X, Y, s, o) {
    const { flip, c, rider, tilt, glow, t } = o; x.save(); x.translate(X, Y + Math.sin(t * 2 + X) * s * .04); if (flip) x.scale(-1, 1); x.rotate(tilt); x.scale(s, s); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = .08; const fin = f => { x.fillStyle = f; x.fill(); x.stroke(); }, box = (a, b, w, h, r, f) => { x.beginPath(); x.roundRect(a, b, w, h, r); fin(f); };
    // Pervane döner, burundaki ışık yolu gösterir.
    const k = Math.abs(Math.sin(t * 9)) * .3 + .12; for (const v of [-1, 1]) { x.beginPath(); x.ellipse(-1.02, v * .24, .09, k, 0, 0, TAU); fin('#ffcb2e'); }
    x.beginPath(); x.moveTo(-.7, -.2); x.lineTo(-.98, -.1); x.lineTo(-.98, .2); x.lineTo(-.7, .32); x.closePath(); fin('#5b5676');
    x.fillStyle = '#d9f6ff'; x.beginPath(); x.arc(.02, -.42, .52, 0, TAU); x.fill(); x.stroke(); x.save(); x.beginPath(); x.arc(.02, -.42, .48, 0, TAU); x.clip(); x.translate(.02, -.42); if (flip) x.scale(-1, 1); if (rider === 'ördek') x.drawImage(sprite(rider), -.62, -.6, 1.24, 1.24); else { const m = sprite(rider), q = m.naturalWidth; if (q) x.drawImage(m, q * .12, 0, q * .76, q * .7, -.55, -.52, 1.1, 1.02); } x.restore();
    x.fillStyle = '#ffffff90'; x.beginPath(); x.ellipse(-.22, -.68, .07, .14, .6, 0, TAU); x.fill();
    x.beginPath(); x.ellipse(0, .22, .88, .46, 0, 0, TAU); fin(c); x.save(); x.beginPath(); x.ellipse(0, .22, .84, .42, 0, 0, TAU); x.clip(); x.fillStyle = '#ffffff40'; x.fillRect(-1, -.2, 2, .2); x.fillStyle = '#00000020'; x.fillRect(-1, .42, 2, .4); x.restore();
    for (const a of [-.42, .02]) { x.beginPath(); x.arc(a, .24, .15, 0, TAU); fin('#aee6ff'); } box(.62, .06, .32, .32, .1, glow ? '#fff3a8' : '#ffcb2e'); x.restore();
    if (glow > 0) { x.strokeStyle = `rgba(255,243,168,${glow})`; x.lineWidth = s * .08; x.beginPath(); x.arc(X, Y, s * (1.2 + (1 - glow) * .9), 0, TAU); x.stroke(); }
  },
  beamHalo(x, X, Y, r, t, a = 1) {
    x.save(); x.globalAlpha *= a; const g = x.createRadialGradient(X, Y, r * .3, X, Y, r * 2.6); g.addColorStop(0, '#fff6b8d0'); g.addColorStop(.4, '#ffe27a60'); g.addColorStop(1, '#ffe27a00'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r * 2.6, 0, TAU); x.fill();
    const w = 1 + Math.sin(t * 5) * .06; for (const [c, q] of [[INK, .5], ['#ffcb2e', .36], ['#fffbe0', .14]]) { x.strokeStyle = c; x.lineWidth = r * q; x.beginPath(); x.ellipse(X, Y, r * .82 * w, r * w, 0, 0, TAU); x.stroke(); } x.restore();
  },
  // Halka yollanana kadar dolan yeşil çember.
  beamWait(x, ring, s, R) { x.strokeStyle = '#7dff9b'; x.lineWidth = this.U * .009; x.beginPath(); x.arc(ring.x, ring.y, s * .82, -TAU / 4, -TAU / 4 + TAU * clamp(this.beam_.t / R.hold, 0, 1)); x.stroke(); },
  // Üç boyutlu deniz (beam3d.js). Kamerada su yarı saydamdır, oyuncu arkasında görünür.
  beamDeep(x, scene, P) {
    const L = this.beam_, { U, W, H } = this, { s } = P, t = this.clock, cam = !this.touch, bot = this.mode.id === 'robot', now = performance.now(), dt = Math.min(.1, (now - (this.beamLast || now)) / 1000), ring = this.beamRing(), a = P.ring[L.from], b = P.ring[1 - L.from], S = L.star, k = S.got ? (t - S.got) * 2 : 0; this.beamLast = now;
    if (cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(30,150,190,${.30 + L.shine * .1})`); g.addColorStop(1, 'rgba(4,50,96,.62)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const subs = L.sub.map((o, i) => { const robot = i === (bot ? 1 : 0); return { x: P.sub[i], y: P.y + o.y * P.h, tilt: clamp(o.v * .25, -.3, .3), glow: o.glow, robot, mood: L.end || o.glow > 0 ? 'sevinc' : L.phase === 'lost' && i !== L.from ? 'uzgun' : 'mutlu' }; });
    x.globalAlpha = cam ? .88 : 1; x.drawImage(scene.render({ W, H, U, s, cam, t, dt, shine: L.shine, subs, ring: L.end ? null : { x: ring.x, y: ring.y, r: s * (.44 + (L.phase === 'hold' ? .05 * clamp(L.t / RULES[this.mode.id].hold, 0, 1) : 0)), a: L.phase === 'lost' ? clamp(1 - L.t, 0, 1) : 1 }, star: L.end || k >= 1 ? null : { x: W / 2, y: P.y + S.y * P.h, r: s * .78, k }, jelly: L.end ? [] : L.jelly.map(j => ({ x: a + (b - a) * j.u, y: P.y + jellyAt(j, t) * P.h, r: s * .55 })) }), 0, 0, W, H); x.globalAlpha = 1;
  },
  beamDraw(x) {
    const L = this.beam_; if (!L || this.over) return; const { U, W, H } = this, P = this.beamPlace(), { s } = P, t = this.clock, mode = this.mode.id, R = RULES[mode], px = y => P.y + y * P.h, shine = L.shine, mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * shine)).join();
    const scene = this.view?.scene; x.save(); x.lineCap = x.lineJoin = 'round'; if (scene) this.beamDeep(x, scene, P); else {
    // Deniz: başta karanlık, her yakalanan halkayla aydınlanır. Kamerada oyuncu suyun arkasında görünür.
    x.globalAlpha = this.touch ? 1 : .58; const sea = x.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, `rgb(${mix([22, 34, 92], [92, 214, 246])})`); sea.addColorStop(1, `rgb(${mix([10, 12, 48], [20, 104, 168])})`); x.fillStyle = sea; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.fillStyle = `rgba(255,255,255,${.03 + shine * .09})`; for (const k of [.12, .42, .74]) { x.beginPath(); x.moveTo(W * k, 0); x.lineTo(W * (k + .1), 0); x.lineTo(W * (k + .2), H); x.lineTo(W * (k + .02), H); x.fill(); }
    x.fillStyle = `rgb(${mix([44, 40, 92], [240, 213, 150])})`; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 24; i++) x.lineTo(W * i / 24, H - U * .075 + Math.sin(i * .8) * U * .014); x.lineTo(W, H); x.fill();
    // Işık çoğaldıkça balıklar ortaya çıkar.
    ['#ff8a14', '#ff9ac8', '#ffcb2e', '#e5203a', '#8b5cf0', '#ff8a14', '#ffcb2e', '#ff9ac8'].forEach((c, i) => { const f = clamp(shine * 9 - i, 0, 1); if (!f) return; const dir = i % 2 ? -1 : 1, X = ((i * .37 + dir * t * (.018 + i % 3 * .006)) % 1.2 + 1.2) % 1.2 - .1; x.globalAlpha = f * .6; drawItem(x, { kind: 'fish', x: X * W, y: px([.04, .97, .3, .72, .15, .85, .5, .6][i]), s: s * .42, c, n: i % 3, flip: dir < 0, turn: 0 }, t); }); x.globalAlpha = 1; }
    if (mode !== 'robot') { x.strokeStyle = '#ffffff30'; x.lineWidth = U * .005; x.setLineDash([U * .02, U * .025]); x.beginPath(); x.moveTo(W / 2, P.y - s * .4); x.lineTo(W / 2, P.y + P.h + s * .4); x.stroke(); x.setLineDash([]); }
    const ring = this.beamRing(), a = P.ring[L.from], b = P.ring[1 - L.from], fly = L.phase === 'fly', hold = L.phase === 'hold';
    if (!L.end) {
      // Akıntının yolu noktalarla görünür. Zor sürümde yalnızca başı bellidir.
      const y0 = hold ? L.sub[L.from].y : L.y0, far = mode === 'zor' ? .5 : 1; if (L.phase !== 'lost') for (let i = 1; i < 15; i++) { const u = i / 14; if (u > far || fly && u < L.u) continue; const q = hold ? .35 + .65 * clamp(L.t * 3 - u * 1.5, 0, 1) : 1; x.fillStyle = `rgba(255,243,168,${.75 * q})`; x.beginPath(); x.arc(a + (b - a) * u, px(path(L.cur, y0, u)), U * .0065, 0, TAU); x.fill(); }
      // Halkanın varacağı yer kolay sürümlerde yanıp söner.
      if (fly && mode !== 'zor' && !R.home) { x.strokeStyle = `rgba(255,243,168,${.45 + .35 * Math.sin(t * 9)})`; x.lineWidth = U * .008; x.beginPath(); x.arc(b, px(path(L.cur, L.y0, 1)), s * .55, 0, TAU); x.stroke(); }
      const S = L.star, got = S.got ? (t - S.got) * 3 : 0; if (got < 1 && !scene) { const q = s * 1.9 * (1 + got * .7) * (1 + Math.sin(t * 4) * .04); x.save(); x.globalAlpha = 1 - got; x.translate(W / 2, px(S.y)); x.rotate(Math.sin(t * 2) * .15 + got * 2); x.drawImage(sticker('yıldız'), -q / 2, -q / 2, q, q); x.restore(); }
      if (!scene) for (const j of L.jelly) { const X = a + (b - a) * j.u, Y = px(jellyAt(j, t)), r = s * .55, w = Math.sin(t * 5 + j.p) * .1; x.save(); x.translate(X, Y); x.strokeStyle = INK; for (const [c, q] of [[INK, .2], ['#ff9ac8', .1]]) { x.strokeStyle = c; x.lineWidth = r * q; for (let i = -1; i < 2; i++) { x.beginPath(); x.moveTo(i * r * .5, 0); x.quadraticCurveTo(i * r * .5 + r * w * 3, r * .6, i * r * .5 - r * w * 2, r * 1.2); x.stroke(); } } x.fillStyle = '#ff7ab8'; x.strokeStyle = INK; x.lineWidth = r * .12; x.beginPath(); x.moveTo(-r * (1 + w), r * .1); x.bezierCurveTo(-r * (1 + w), -r * 1.3, r * (1 + w), -r * 1.3, r * (1 + w), r * .1); x.quadraticCurveTo(0, r * .35, -r * (1 + w), r * .1); x.closePath(); x.fill(); x.stroke(); x.fillStyle = INK; for (const v of [-1, 1]) { x.beginPath(); x.arc(v * r * .32, -r * .28, r * .11, 0, TAU); x.fill(); } x.restore(); }
    }
    if (!scene) L.sub.forEach((o, k) => { const cheer = L.end || o.glow > 0, sad = L.phase === 'lost' && k !== L.from, robot = mode === 'robot' ? k === 1 : k === 0; this.beamSub(x, P.sub[k], px(o.y), s, { flip: k === 1, c: k ? '#ffb81c' : '#2f7bff', rider: robot ? cheer ? 'robot-sevinc' : sad ? 'robot-uzgun' : 'robot-tamam' : 'ördek', tilt: clamp(o.v * .25, -.3, .3), glow: o.glow, t }); });
    // İlk paslarda kimin nereyi oynatacağı oklarla gösterilir.
    if (L.i < 2 && !L.end) L.sub.forEach((o, k) => { if (mode === 'robot' && k || o.met && L.i) return; const up = Math.abs(Math.sin(t * 3)) * s * .14; for (const v of [-1, 1]) { const Y = px(o.y) + v * (s * 1.22 + up), X = P.sub[k], q = s * .24; x.beginPath(); x.moveTo(X - q, Y - v * q * .6); x.lineTo(X, Y + v * q * .6); x.lineTo(X + q, Y - v * q * .6); for (const [c, w] of [[INK, .2], ['#fff', .11]]) { x.strokeStyle = c; x.lineWidth = s * w; x.stroke(); } } });
    if (scene) { if (hold && !L.end) this.beamWait(x, ring, s, R); } else if (L.phase === 'lost') this.beamHalo(x, ring.x, ring.y, s * .46, t, clamp(1 - L.t, 0, 1)); else if (!L.end) { this.beamHalo(x, ring.x, ring.y, s * (.46 + (hold ? .06 * clamp(L.t / R.hold, 0, 1) : 0)), t); if (hold) this.beamWait(x, ring, s, R); }
    const gap = Math.min(U * .043, W * .5 / THROWS); for (let i = 0; i < THROWS; i++) { x.fillStyle = i < L.done.length ? L.done[i] ? '#ffd84d' : '#5b5676' : i === L.i ? '#fff' : '#ffffff50'; x.strokeStyle = INK; x.lineWidth = U * .005; x.beginPath(); x.arc(P.chips.x + (i - (THROWS - 1) / 2) * gap, P.chips.y, gap * .34, 0, TAU); x.fill(); x.stroke(); }
    x.restore();
  },
});
