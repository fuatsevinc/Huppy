// Ritim zıplayışı: maskot ışıklı sahnede kendiliğinden koşar, oyuncu müziğin vuruşunda dokunur, robot engellerin üstünden atlar.
// Klasik: üç can, müzik giderek hızlanır. Süreli: 90 saniyede en çok puan. Sakin: seyrek engel, çarpınca can gitmez.
// Zaman adımla ölçülür: bir adım, bir zıplayışın süresidir ve müziğin bir (kamerayla ve Sakin'de iki) vuruşuna eşittir. Engelin ortası iki adımın arasındadır, yani tam vuruşta zıplayan her zaman geçer.
// Dünya: x = adım * wide, y sahnenin zemininden yukarı, robot 1,7 birim boyundadır. Görüntü rhythm3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { TUNES } from './sfx.js';
import { curled } from './swing.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const AIR = .95, HOP = 2.05, G = 8 * HOP / AIR ** 2, UP = 4 * HOP / AIR, BOX = 1.1, CONE = .62, PERFECT = .13, BPM = TUNES.ritim.bpm;   // AIR: zıplayışın süresi (adım), HOP: yüksekliği, G ve UP: adım başına çekim ve kalkış hızı, BOX: hoparlörün boyu, CONE: koninin çarpan boyu
// tiers: hangi adımdan sonra hangi zorluk açılır. pace: müziğin hızı (ilk, bölüm başına artış, en çok).
export const RULES = { klasik: { tiers: [0, 24, 72, 136], pace: [1, .016, 1.5] }, sure: { tiers: [0, 16, 64, 999], pace: [1, .008, 1.15], free: true }, sakin: { tiers: [0, 40, 999, 999], pace: [1, 0, 1], free: true, calm: true } };
// Bölümler, sekiz adım. k: koni, K: iki koni, b: boşluk, B: hoparlöre çıkış, =: hoparlör sürer, H: üst üste ikinci hoparlör, c: hoparlörün üstünde koni, y: zıplatan davul, o: havadaki halkada ikinci zıplayış.
export const PARTS = [
  ['..k...k.', 'k...k...', '..k.k...', '..B==...', '..b...k.'],
  ['k.k...k.', '..b...k.', '.B===.k.', 'y..k..k.', 'k.b...k.', '.B=c=...'],
  ['kkk...k.', 'K.k.b.k.', '.B=H==..', '.B=c=.k.', 'y..b.kk.', 'kk.b.kk.'],
  ['kkkkK...', 'bo..k.k.', '.Bcc=.kk', 'K.K.K.k.', 'y..kbkb.', 'bob..kk.', 'BH=.kkk.']
];
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'rhythm', icon: 'ritimci', lives: 3, plain: true, ownEnd: true, load: root => import('./rhythm3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [40, 120, 260] }, { id: 'sure', how: 'rhythmRush', def: { lives: 0, time: 90 }, stars: [90, 140, 185] }, { id: 'sakin', how: 'rhythmCalm', def: { lives: 0, time: 90, calm: true }, stars: [30, 48, 64] }] });
SPRITES.push('ritimci', 'pil');
// Bölümü engellere çevirir; at: ilk adımı.
export const lay = (part, at) => { const out = [], add = o => out.push({ ...o, done: false }); let b = null, high = 0; [...part].forEach((c, i) => { const n = at + i; if (b && !'=cH'.includes(c)) { b.to = n - .1; b = null; high = 0; } if (c === 'k' || c === 'K') add({ kind: 'koni', n, q: n + .5, two: c === 'K', y: 0 }); if (c === 'b') add({ kind: 'bosluk', n, q: n + .22, to: n + (part[i + 1] === 'o' ? 1.74 : .78) }); if (c === 'o') add({ kind: 'halka', n, q: n, y: 1.5 }); if (c === 'y') { add({ kind: 'davul', n, q: n }); for (const k of [.72, 1, 1.28]) add({ kind: 'koni', n, q: n + k, y: 0, quiet: k !== 1 }); } if (c === 'B' || c === 'H') { if (b) b.to = n + .56; high++; add(b = { kind: 'kutu', n, q: n + .56, to: n + 9, h: high * BOX }); b = out.at(-1); } if (c === 'c') add({ kind: 'koni', n, q: n + .5, y: b.h }); }); if (b) b.to = at + part.length - .1; return out; };

Object.assign(Game.prototype, {
  rhythmRules() { return RULES[this.mode?.id] || RULES.klasik; },
  // Bir adımda kaç vuruş olduğu: kamerada el geç görüldüğü için zıplayış uzun, pencere geniştir.
  rhythmSpan() { return !this.touch || this.rhythmRules().calm ? 2 : 1; },
  rhythmStart() { const span = this.rhythmSpan(); return { t: 0, span, wide: span === 2 ? 6.6 : 4.8, b: 0, q: 0, y: 0, vy: 0, up: false, press: -9, off: 0, made: 4, no: 0, items: [], cells: [], chain: 0, best: 0, inv: 0, bump: 0, land: 0, spin: 0, glow: 0, was: false, run: 0, sync: false, last: -9 }; },
  rhythmGrow(Q, R) {
    while (Q.made < Q.q + 13) { const lv = R.tiers.filter(n => Q.made >= n).length, r = Math.random, from = Math.max(0, lv - 2), T = PARTS[from + (r() * (lv - from)) | 0]; let part = T[(r() * T.length) | 0]; if (part === Q.part) part = T[(T.indexOf(part) + 1) % T.length]; Q.part = part; const list = lay(part, Q.made); Q.items.push(...list); for (const o of list) if (!o.quiet && o.kind !== 'kutu' && o.kind !== 'davul' && r() < .55) Q.cells.push({ q: o.kind === 'bosluk' ? o.n + .5 : o.q, y: (o.y || 0) + (o.kind === 'halka' ? 1.6 : 2.5) }); else if (o.kind === 'kutu') Q.cells.push({ q: o.q + .7, y: o.h + .9 }); for (let i = 1; i < part.length; i++) if (part[i] === '.' && part[i - 1] === '.' && r() < .5) Q.cells.push({ q: Q.made + i, y: .9 }); Q.made += part.length; }
    for (const k of ['items', 'cells']) Q[k] = Q[k].filter(o => !o.got && (o.to ?? o.q) > Q.q - 3);
  },
  // Dokunma ya da tuş (touch.js çağırır). Vuruşa ne kadar yakın olduğu kaydedilir.
  rhythmTap() { const Q = this.rhythm_; if (Q && !(this.ending > 0)) Q.press = Q.q; },
  // Bastığı yerdeki zemin: hoparlörün üstü, sahne ya da boşluk (null).
  rhythmFloor(Q, q, y) { let f = 0; for (const o of Q.items) if (o.kind === 'bosluk' && q > o.q && q < o.to) f = null; for (const o of Q.items) if (o.kind === 'kutu' && q > o.q - .06 && q < o.to && y > o.h - .38) f = Math.max(f ?? 0, o.h); return f; },
  rhythm(dt, hands) {
    const Q = this.rhythm_ ||= this.rhythmStart(), R = this.rhythmRules(), dead = this.ending > 0; this.stars = this.mode?.id === 'sure' && Q.span > 1 ? [32, 52, 72] : this.mode?.stars; this.pace = Math.min(R.pace[2], R.pace[0] + Math.floor(Q.q / 8) * R.pace[1] * Q.span); Q.t += dt; Q.bump = Math.max(0, Q.bump - dt); Q.land = Math.max(0, Q.land - dt * 5); Q.glow = Math.max(0, Q.glow - dt * 2.5);
    // Kamerada el yumulunca zıplar.
    if (!this.touch) { const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; const k = h ? curled(h.l) : 9; Q.fist = Q.fist ? k < 1.42 : k < 1.24; if (Q.fist && !Q.was) this.rhythmTap(); Q.was = Q.fist; }
    // Oyunun vuruşu duyulan müziğe uyar: başta hemen, sonra gözle görülmeyecek kadar yavaş.
    let step = dt * BPM * this.pace / 60; const ear = this.sound?.heard?.('ritim', this.pace); if (ear != null && Number.isFinite(ear)) { let e = ((ear / 2 - Q.b) % 4 + 6) % 4 - 2; if (!Q.sync) { Q.sync = true; if (Q.b < 1) { Q.b += e; Q.q = Q.b / Q.span; e = step = 0; } } step += clamp(e * 2.5, -.35, .35) * dt; } step = Math.max(0, step);
    if (dead) step *= clamp((this.ending - .6) / .8, 0, 1); const beat = Math.floor(Q.b); Q.b += step; if (Math.floor(Q.b) !== beat) Q.glow = 1; const all = step / Q.span; Q.inv = Math.max(0, Q.inv - all); this.rhythmGrow(Q, R);
    for (let left = all; left > 1e-9; left -= .02) this.rhythmStep(Q, R, Math.min(.02, left), dead); if (!Q.up) Q.run += all * Q.wide;
  },
  rhythmStep(Q, R, h, dead) {
    Q.q += h; const was = Q.y, floor = this.rhythmFloor(Q, Q.q, Q.y);
    if (Q.up) { Q.vy -= G * h; Q.y += Q.vy * h; Q.spin += h; if (floor !== null && Q.vy <= 0 && was >= floor - .4 && Q.y <= floor) { Q.y = floor; Q.vy = 0; Q.up = false; Q.land = 1; Q.off = Q.q; } } else if (floor === null || Q.y > floor + .02) { if (Q.q - Q.off > .1) { Q.up = true; Q.vy = 0; Q.spin = 0; Q.drop = true; } } else { Q.y = floor; Q.off = Q.q; }
    if (dead) return; const fresh = Q.q - Q.press;
    if (!Q.up && fresh < .24) this.rhythmJump(Q, UP);
    for (const o of Q.items) {
      const d = Q.q - o.q; if (o.kind === 'davul' && !o.done && Math.abs(d) < .05 && Q.y < .1) { o.done = true; o.hit = Q.t; Q.y = 0; Q.up = true; Q.drop = false; Q.spin = 0; Q.vy = G; Q.press = -9; Q.big = true; this.say('bounce', 1.1); this.rhythmScore(Q, o, 1); }
      if (o.kind === 'halka' && !o.done && Math.abs(d) < .3 && Q.up && fresh < .26 && Math.abs(Q.y + .9 - o.y) < 1.7) { o.done = true; o.hit = Q.t; Q.vy = UP; Q.spin = 0; Q.drop = Q.big = false; Q.press = -9; this.say('star', 1.1); this.rhythmScore(Q, o, 2); }
      if (o.kind === 'koni' && !(Q.inv > 0) && Math.abs(d) * Q.wide < (o.two ? .82 : .42) && Q.y < o.y + CONE && Q.y > o.y - .5) { this.rhythmHit(Q, R, o); break; }
      if (o.kind === 'kutu' && !(Q.inv > 0) && d > -.05 && d < .02 && Q.y < o.h - .38) { this.rhythmHit(Q, R, o); Q.y = o.h; Q.vy = UP * .6; Q.up = true; Q.spin = 0; break; }
      if (!o.done && !o.quiet && o.kind !== 'davul' && o.kind !== 'halka' && d > .3) { o.done = true; if (!o.bad) this.rhythmScore(Q, o, 1); }
    }
    for (const c of Q.cells) if (Math.abs(c.q - Q.q) * Q.wide < .8 && Math.abs(c.y - Q.y - .9) < 1.15) { c.got = true; const p = this.rhythmPoint(0, c.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 7, .6); this.chime?.([0, 4, 7, 12][Math.floor(Q.q) & 3], .35); }
    if (Q.y < -2.6) { const o = Q.items.find(o => o.kind === 'bosluk' && Q.q > o.q - .1 && Q.q < o.to + .4); if (o) o.bad = true; Q.y = -2.6; Q.vy = UP * 1.5; Q.up = true; Q.spin = 0; this.rhythmHit(Q, R, null, true); }
  },
  rhythmJump(Q, v) {
    const e = Math.abs(Q.press - Math.round(Q.press)); Q.vy = v; Q.up = true; Q.spin = 0; Q.drop = Q.big = false; const n = Math.round(Q.press); Q.press = -9; this.say('puck', 1.25);
    if (e < PERFECT && n !== Q.last && Q.items.some(o => o.n === n && o.kind !== 'davul' && !o.done)) { Q.last = n; Q.good = 1; Q.shine = Q.t; Q.beats = (Q.beats || 0) + 1; const p = this.rhythmPoint(0, Q.y); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#ffd83d', 10, .6); }
  },
  rhythmScore(Q, o, n) { Q.chain++; this.bestSeries = Math.max(this.bestSeries, Q.chain); const p = this.rhythmPoint(0, Q.y + 1.9); this.gain(n, p.x, p.y); if (Q.chain % 25 === 0) { this.banner = { t: `${Q.chain}`, at: this.clock }; this.say('level'); this.confetti(); } },
  rhythmHit(Q, R, o, fell = false) { if (o) o.bad = true; Q.inv = 2.6; Q.bump = .5; Q.chain = 0; const p = this.rhythmPoint(0, Math.max(0, Q.y) + .8); this.burst(p.x, p.y, '#ff8a5a', 18); this.shake = .22; this.say(fell ? 'flap' : 'bonk', .9); if (!R.free) this.lose(1.5); },

  // ---- çizim
  // Ekranın dünyadaki yeri: s bir birimin pikseli, x robotun durduğu yer, base sahne zemininin ekrandaki yeri.
  rhythmPlace() { const { W, H } = this, s = Math.min(H / 8.3, W / 11); return { s, x: W * (W > H ? .27 : .25), base: H * (W > H ? .74 : .63) }; },
  rhythmPoint(x, y) { if (this.deep_) return this.view.scene.point(x + this.rhythm_.q * this.rhythm_.wide, y, this.W, this.H); const P = this.rhythmPlace(); return { x: P.x + x * P.s, y: P.base - y * P.s }; },
  rhythmDraw(x, dt = .016) { const Q = this.rhythm_ ||= this.rhythmStart(), { W, H } = this; if (!Q.items.length) this.rhythmGrow(Q, this.rhythmRules()); const art = this.view?.scene?.render?.({ Q, V: this.rhythmPlace(), W, H, t: this.clock, dt, end: this.ending > 0, score: this.score }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.rhythmFlat(x, Q); x.restore(); },
  rhythmFlat(x, Q) {
    const { W, H } = this, P = this.rhythmPlace(), s = P.s, at = (q, y) => this.rhythmPoint((q - Q.q) * Q.wide, y), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1250'); g.addColorStop(1, '#a03a8c'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { const h = s * (2 + (i * 37 % 5)), X = ((i * W / 11 - Q.q * Q.wide * s * .15) % (W * 1.25) + W * 1.25) % (W * 1.25) - W * .12; x.fillStyle = '#2a1c66'; x.fillRect(X, P.base - h, W / 13, h); }
    x.fillStyle = `rgba(80,${120 + 100 * Q.glow},255,1)`; const holes = Q.items.filter(o => o.kind === 'bosluk'); let a = 0; for (const o of [...holes, null]) { const e = o ? at(o.q, 0).x : W; if (e > a) x.fillRect(a, P.base, e - a, H - P.base); if (o) a = Math.max(a, at(o.to, 0).x); } x.globalAlpha = 1;
    for (const o of Q.items) { const p = at(o.q, o.y || 0); if (o.kind === 'kutu') { const e = at(o.to, 0); x.fillStyle = '#3b3f58'; x.fillRect(p.x, P.base - o.h * s, e.x - p.x, o.h * s); x.fillStyle = '#ff5fae'; x.fillRect(p.x, P.base - o.h * s, e.x - p.x, s * .1); } if (o.kind === 'koni') for (const k of o.two ? [-.42, .42] : [0]) { x.fillStyle = '#ff8a1f'; x.beginPath(); x.moveTo(p.x + (k - .4) * s, p.y); x.lineTo(p.x + k * s, p.y - s); x.lineTo(p.x + (k + .4) * s, p.y); x.fill(); } if (o.kind === 'davul') { x.fillStyle = '#ffd83d'; x.fillRect(p.x - s * .7, p.y - s * .25, s * 1.4, s * .3); } if (o.kind === 'halka') { x.strokeStyle = o.done ? '#fff6' : '#5ff0ff'; x.lineWidth = s * .14; x.beginPath(); x.arc(p.x, p.y - s * .4, s * .6, 0, TAU); x.stroke(); } }
    for (const c of Q.cells) { const p = at(c.q, c.y), k = s * .8; x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } const p = at(Q.q, Q.y), k = s * 1.9; if (hasSprite('robot-merhaba') && !(Q.inv > 0 && this.clock * 12 % 2 < .7)) x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k * .95, k, k);
  },
});
