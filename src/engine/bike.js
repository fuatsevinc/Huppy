// Vadide bisiklet: oyuncu maskotun gözünden, yağmurda ıslanmış dağ yolunda bisiklet sürer. Pedal kendiliğinden döner, oyuncu gidonu tutar.
// Üç yolda da üç can vardır ve bisiklet giderek hızlanır. Süreli: 90 saniye. Sakin: can yok, engele çarpınca yalnızca yavaşlar, bisiklet yolun ortasına kendi döner.
// s: alınan yol (metre), x: yolun ortasından uzaklık (sağ artı). mid() yolun vadideki yerini verir. Görüntü bike3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Üç manzara: şelaleli vadi, yeşil yayla, yağmurlu köy. Süreli ve sakin sürümde yol her seferinde değişir.
export const PLACES = ['vadi', 'yayla', 'koy'];
let turn = 0;
export const HALF = 3.5, EDGE = 6.2, LANES = [-2.2, 0, 2.2], GATE = 300, SEE = 260;
// v: hız (ilk, metre başına artış, en çok). gap: engeller arası metre (ilk, en az). two: iki şeridi birden kapatma payı.
const ROAD = { v: [11, .0035, 21], gap: [46, 27], two: .5 };
export const RULES = { vadi: ROAD, yayla: ROAD, koy: ROAD, sure: { v: [13, .002, 16], gap: [44, 32], two: .3, free: true }, sakin: { v: [8.5, .001, 10], gap: [60, 48], two: 0, free: true, calm: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'bike', icon: 'bisiklet', lives: 3, plain: true, ownEnd: true, load: root => import('./bike3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [...PLACES.map(id => ({ id, stars: [40, 130, 300] })), { id: 'sure', how: 'bikeRush', def: { lives: 0, time: 90 }, stars: [60, 120, 170] }, { id: 'sakin', how: 'bikeCalm', def: { lives: 0, time: 90, calm: true }, stars: [30, 60, 85] }] });
SPRITES.push('bisiklet', 'pil');
// Yolun vadideki yeri: iki yana yumuşakça kıvrılır, hafifçe iner çıkar. slant: yolun yana eğimi (metre başına metre).
export const mid = s => 15 * Math.sin(s * .0135) + 8 * Math.sin(s * .0291 + 1.3) + 2.2 * Math.sin(s * .061 + .4) - 9.2;
export const slant = s => (mid(s + .5) - mid(s - .5));
export const bend = s => (mid(s + 3) - 2 * mid(s) + mid(s - 3)) / 9;
export const rise = s => 1.5 * Math.sin(s * .0125 + .6) + .8 * Math.sin(s * .031 + 2);

Object.assign(Game.prototype, {
  bikeRules() { return RULES[this.mode?.id] || RULES.vadi; },
  bikeStart() { const id = this.mode?.id, Q = { place: PLACES.includes(id) ? id : PLACES[turn++ % 3], s: 0, x: 1.4, v: 5, vx: 0, steer: 0, t: 0, things: [], cells: [], pools: [], stars: [], till: 38, no: 0, gate: 1, inv: 0, hit: 0, joy: 0, wet: 0, pedal: 0, free: 1 }; this.bikeGrow(Q, this.bikeRules()); return Q; },
  // Sıradaki engeller: en az bir şerit hep açıktır, piller o şeridi gösterir. Kapının çevresi boş kalır.
  bikeGrow(Q, R) {
    const r = Math.random; while (Q.till < Q.s + SEE) {
      const n = Q.no++, hard = clamp(Q.till / 1800, 0, 1), near = Math.round(Q.till / GATE) * GATE; if (near > 0 && Math.abs(Q.till - near) < 16) Q.till = near + 18; const s = Q.till, two = r() < R.two * (.35 + .65 * hard) && n > 2; let open = Q.free + (r() < .5 ? -1 : 1); if (open < 0 || open > 2 || r() < .15) open = Q.free === 1 ? (r() < .5 ? 0 : 2) : 1;
      const shut = [0, 1, 2].filter(i => i !== open), pick = two ? shut : [shut[r() * 2 | 0]], kinds = ['kaya', 'saman', 'cit']; for (const i of pick) Q.things.push({ kind: kinds[r() * 3 | 0], s: s + (r() - .5) * 2, x: LANES[i] + (r() - .5) * .3, no: n, a: r() * TAU, hit: 0 });
      if (n % 2 === 0) Q.things.push({ kind: 'kaya', s: s + 9 + r() * 12, x: (n % 4 ? -1 : 1) * (EDGE - 1), no: -1, a: r() * TAU, hit: 0 });   // çimden giden de kayalara rastlar
      const far = R.gap[0] + (R.gap[1] - R.gap[0]) * hard, x = LANES[open]; for (let i = -1; i <= 2; i++) Q.cells.push({ s: s + i * 2.6, x }); if (n % 5 === 3) Q.stars.push({ s: s + far * .5, x: LANES[r() * 3 | 0] }); else if (n % 2) Q.pools.push({ s: s + far * .52, x: LANES[r() * 3 | 0] * .9, a: r() * TAU, w: .85 + r() * .35 }); Q.free = open; Q.till = s + far * (.9 + r() * .25);
    }
    const back = Q.s - 6; Q.things = Q.things.filter(o => o.s > back); Q.cells = Q.cells.filter(o => !o.got && o.s > back); Q.stars = Q.stars.filter(o => !o.got && o.s > back); Q.pools = Q.pools.filter(o => o.s > back - 4);
  },
  // Yön: -1 sol, 1 sağ. İki el görünürse gidon gibi: hangi el aşağıdaysa o yana döner. Tek elde elin ortadan uzaklığı. Kamerasız parmağın yeri ya da oklar (touch.js bikeWheel yazar).
  bikeSteer(hands) {
    if (this.touch) return clamp(this.bikeWheel || 0, -1, 1); const l = hands.filter(h => !h.lost), soft = d => { const k = clamp((Math.abs(d) - .07) / .93, 0, 1); return Math.sign(d) * k; }; if (!l.length) return 0;
    if (l.length > 1) { const [a, b] = [...l].sort((p, q) => p.c.x - q.c.x), dx = b.c.x - a.c.x; if (dx > this.U * .16) return soft(clamp(Math.atan2(b.c.y - a.c.y, dx) / .55, -1, 1)); } const h = l.find(h => h.id === this.bikeHand) || l[0]; this.bikeHand = h.id; return soft(clamp((h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .27), -1, 1));
  },
  bike(dt, hands) {
    const Q = this.bike_ ||= this.bikeStart(), R = this.bikeRules(), h = Math.min(dt, .05); this.stars = this.mode?.stars; Q.t += h; Q.inv = Math.max(0, Q.inv - h); Q.hit = Math.max(0, Q.hit - h); Q.joy = Math.max(0, Q.joy - h); Q.wet = Math.max(0, Q.wet - h); if (this.ending > 0) { Q.v *= Math.exp(-h * 3); Q.s += Q.v * h; return; }
    const w = this.bikeSteer(hands); Q.steer += (w - Q.steer) * (1 - Math.exp(-h * 11)); this.bikeGrow(Q, R); const grass = Math.abs(Q.x) > HALF + .25, top = Math.min(R.v[2], R.v[0] + Q.s * R.v[1]) * (grass ? .5 : 1) * (Q.joy > 0 ? 1.08 : 1); Q.v += (top - Q.v) * (1 - Math.exp(-h * (Q.v > top ? 2.4 : 1)));
    // Virajda yol oyuncuyu dışarı iter; sakin sürümde bisiklet ortaya kendi döner.
    let want = Q.steer * (3.2 + Q.v * .24) - bend(Q.s) * Q.v * Q.v * .55 * (R.calm ? .15 : 1); if (R.calm) want += -Q.x * .5 * (1 - Math.min(1, Math.abs(Q.steer) * 3)); Q.vx += (want - Q.vx) * (1 - Math.exp(-h * 7)); Q.x += Q.vx * h; if (Math.abs(Q.x) > EDGE) { Q.x = Math.sign(Q.x) * EDGE; Q.vx = -Math.sign(Q.x) * 1.2; } const was = Q.s; Q.s += Q.v * h; Q.pedal += Q.v * h * .42; if (grass && !Q.grass) this.say('whoosh', .4); Q.grass = grass;
    const at = (o, a, b) => Math.abs(o.s - Q.s) < a && Math.abs(o.x - Q.x) < b, up = (o, y) => this.bikePoint(o.s, o.x, y);
    for (const o of Q.cells) if (at(o, .9, .95)) { o.got = true; const p = up(o, .8); this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 8, .5); Q.row = Q.t - (Q.last ?? -9) < .9 ? Math.min(9, (Q.row || 0) + 1) : 0; Q.last = Q.t; this.say('catch', 1 + .06 * Q.row); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); }
    for (const o of Q.stars) if (at(o, 1, 1.1)) { o.got = true; Q.joy = 1.2; const p = up(o, 1); this.gain(5, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 20); this.say('star'); }
    for (const o of Q.pools) if (!o.got && at(o, 1.3, 1.25 * o.w)) { o.got = Q.t; Q.wet = .7; const p = up(o, .3); this.gain(2, p.x, p.y); this.burst(p.x, p.y, '#cfe6f2', 18, .9); this.say('splash', .8); }
    for (const o of Q.things) if (!o.hit && !Q.inv && at(o, .75, .98)) { o.hit = Q.t; Q.inv = 2; Q.hit = .7; this.series = 0; Q.v *= R.calm ? .45 : .25; this.shake = R.calm ? .12 : .3; const p = up(o, .6); this.burst(p.x, p.y, o.kind === 'saman' ? '#e3c25a' : '#d9dde4', 24); this.say('bonk', .9); if (!R.free) { this.lose(1.1); if (this.ending > 0) return; } }
    // Her 300 metrede köy kapısı: 10 puan; üç canlı yollarda iki kapıda bir can döner.
    if (Q.s >= Q.gate * GATE && was < Q.gate * GATE) { const p = this.bikePoint(Q.s + 6, Q.x, 2.2); this.gain(10, p.x, p.y); this.banner = { t: `${Q.gate * GATE} m`, at: this.clock }; this.say('level'); this.burst(p.x, p.y, '#ffd23a', 24); if (!R.free && Q.gate % 2 === 0 && this.lives < 3) this.lives++; Q.gate++; }
  },

  // ---- çizim
  bikePoint(s, x, y = 0) { if (this.deep_) return this.view.scene.point(mid(s) + x, rise(s) + y, -s, this.W, this.H); const Q = this.bike_, { W, H } = this, d = Math.max(.6, s - Q.s + 3), k = Math.min(W, H) * .95 / d; return { x: W / 2 + (mid(s) + x - mid(Q.s) - Q.x - slant(Q.s) * (s - Q.s)) * k, y: H * .42 + (1.7 - y) * k, s: k }; },
  bikeDraw(x, dt = .016) {
    const Q = this.bike_ ||= this.bikeStart(), { W, H } = this, end = this.over || this.ending > 0, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, playing: this.wait <= 0 && !end, over: this.over, fell: this.def.lives > 0 && this.lives <= 0 }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.bikeFlat(x, Q); x.restore();
  },
  bikeFlat(x, Q) {
    const { W, H } = this, at = (s, u, y) => this.bikePoint(s, u, y), band = (a, b, c) => { x.beginPath(); for (let d = 0; d <= 120; d += 4) { const p = at(Q.s + d, a); x.lineTo(p.x, p.y); } for (let d = 120; d >= 0; d -= 4) { const p = at(Q.s + d, b); x.lineTo(p.x, p.y); } x.fillStyle = c; x.fill(); }, g = x.createLinearGradient(0, 0, 0, H * .45); g.addColorStop(0, '#6f7f90'); g.addColorStop(1, '#d5dfe6'); x.globalAlpha = this.touch ? 1 : .65; x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#4b5663'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .16, H * .05); x.lineTo(W * .42, H * .43); x.lineTo(0, H * .43); x.moveTo(W, 0); x.lineTo(W * .84, H * .05); x.lineTo(W * .58, H * .43); x.lineTo(W, H * .43); x.fill(); x.fillStyle = '#5f8f3c'; x.fillRect(0, H * .43, W, H); band(-HALF - .3, HALF + .3, '#e8ecef'); band(-HALF, HALF, '#3b4048'); x.globalAlpha = 1;
    for (let s = Math.ceil(Q.s / 8) * 8; s < Q.s + 110; s += 8) { const a = at(s, -.07), b = at(s + 3, .07); x.fillStyle = '#f0b93a'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(at(s, .07).x, a.y); x.lineTo(b.x, b.y); x.lineTo(at(s + 3, -.07).x, b.y); x.fill(); }
    const all = [...Q.things, ...Q.cells.map(c => ({ ...c, kind: 'pil' })), ...Q.stars.map(c => ({ ...c, kind: 'yıldız' })), ...Q.pools.map(c => ({ ...c, kind: 'su' }))].filter(o => o.s > Q.s && o.s < Q.s + 110).sort((a, b) => b.s - a.s); for (const o of all) { const p = at(o.s, o.x), k = p.s; if (o.kind === 'su') { x.fillStyle = '#a9c4d6'; x.beginPath(); x.ellipse(p.x, p.y, k * o.w, k * .16, 0, 0, TAU); x.fill(); } else if (o.kind === 'pil' || o.kind === 'yıldız') x.drawImage(sprite(o.kind), p.x - k * .45, p.y - k * 1.1, k * .9, k * .9); else { x.fillStyle = { kaya: '#77808c', saman: '#d9b650', cit: '#d8342a' }[o.kind]; x.strokeStyle = INK; x.lineWidth = Math.max(1, k * .05); x.beginPath(); x.roundRect(p.x - k * .65, p.y - k, k * 1.3, k, k * (o.kind === 'cit' ? .08 : .4)); x.fill(); x.stroke(); } }
    const U = Math.min(W, H), t = Q.steer * .25; x.translate(W / 2, H * .9); x.rotate(t); x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = U * .045; x.beginPath(); x.moveTo(-U * .3, U * .06); x.quadraticCurveTo(-U * .33, -U * .04, -U * .22, 0); x.lineTo(U * .22, 0); x.quadraticCurveTo(U * .33, -U * .04, U * .3, U * .06); x.stroke(); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -U * .1, -U * .1, U * .2, U * .2);
  },
});
