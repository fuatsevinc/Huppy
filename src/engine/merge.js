// Gezegen Birleştir: maskot uçan dairesinden cam kaba gezegen bırakır; aynı iki gezegen değince gerçek boy sırasındaki bir büyüğü olur.
// Klasik: üç can, hedef Güneş. Sakin: can yok, hedef Jüpiter. Süreli: iki dakika, hedef yok; iki Güneş değince süpernova olur.
// Dünya: x sağa (kabın ortası 0), y yukarı doğru eksi (kabın tabanı 0); birim kabın onda biridir. Görüntü merge3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite } from './games.js';
import { boardText } from './checkers.js';
import { World, box, disc } from './physics.js';
import { curled } from './swing.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), STEP = 1 / 120;
// Küçükten büyüğe gerçek boy sırası. NAME: T.planets içindeki yeri; Güneş'in adı ayrı yazıdır.
export const KINDS = ['merkur', 'mars', 'venus', 'dunya', 'neptun', 'uranus', 'saturn', 'jupiter', 'gunes'], SUN = 8, NAME = [0, 3, 1, 2, 7, 6, 5, 4];
export const TINT = ['#b9b1a8', '#e0683a', '#f3cf7a', '#2f8fe8', '#3a5fe6', '#9fe8ee', '#edcf92', '#d99a68', '#ffc02e'];
// Oyundaki boylar yalnızca sırayı gösterir: gerçekte Güneş, Merkür'ün 285 katı genişliktedir.
export const SIZE = [.48, .62, .79, .99, 1.24, 1.54, 1.9, 2.32, 2.8], WIDE = 10, LINE = 10, HANG = LINE + 1.45, HIGH = LINE + 5, WAIT = .55;
// goal: ulaşılınca oyun biter. drop: bırakılan gezegen türü sayısı. full: çizgiyi bu kadar saniye aşan kap taşmış sayılır.
export const RULES = { sakin: { goal: 7, drop: 4, full: 3 }, klasik: { goal: SUN, drop: 4, full: 1.8 }, sure: { drop: 4, full: 1.8 } };
export const worth = k => k * (k + 1) / 2;
const ART = [...KINDS.map(k => 'g-' + k), 'robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'merge', icon: 'gezegen-kap', art: ART, lives: 3, plain: true, load: root => import('./merge3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, ART); throw e; }), modes: [{ id: 'sakin', how: 'mergeCalm', def: { lives: 0, calm: true }, stars: [100, 220, 330] }, { id: 'klasik', stars: [250, 600, 1000] }, { id: 'sure', how: 'mergeRush', def: { lives: 0, time: 120 }, stars: [200, 450, 700] }] });
SPRITES.push('gezegen-kap');

// Düz gezegen: resim gelmediyse renkli top.
export function drawPlanet(x, k, X, Y, r, turn = 0) {
  const s = sprite('g-' + KINDS[k]); x.save(); x.translate(X, Y); x.rotate(turn); if (s?.width > 1) { const q = r * (k === 6 ? 2.5 : 2.12); x.drawImage(s, -q / 2, -q / 2, q, q); } else { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = TINT[k]; x.fill(); } x.restore();
}

Object.assign(Game.prototype, {
  mergeRules() { return RULES[this.mode?.id] || RULES.klasik; },
  mergeStart() {
    const w = new World(42), wall = o => w.add(box(...o, { im: 0, ii: 0, fr: .35, e: .05 })); wall([0, 5, 40, 10]); wall([-WIDE / 2 - 5, -15, 10, 60]); wall([WIDE / 2 + 5, -15, 10, 60]);
    const Q = { w, balls: [], t: 0, rest: 0, x: 0, want: 0, kind: 0, next: 0, phase: 'oyna', at: 0, chain: 0, last: -9, top: 0, made: 0, no: 9, word: 0, name: 0, joy: 0, danger: 0, flash: [], fist: true, drops: 0, n: 1, pull: 1 }; Q.kind = this.mergePick(); Q.next = this.mergePick(); return Q;
  },
  mergePick() { return Math.random() * this.mergeRules().drop | 0; },
  mergeSay(Q, i, name = 0) { Q.word = i; Q.name = name; Q.no = 0; },
  mergeName(k) { return k === SUN ? T.mergeWords[8] : T.planets[NAME[k]]; },
  // Kamerada elin yeri daireyi götürür, yumruk bırakır. Kamerasız parmağın yeri ve kalkışı okunur (touch.js).
  mergeInput(Q, hands) {
    const P = this.mergePlace(), wide = x => (x - P.x) / P.s; if (this.touch) { const p = this.mergePad || {}; if (p.x != null) Q.want = wide(p.x); else if (p.dir) Q.want += p.dir * 8 * this.dt_; const go = !!p.go; p.go = false; if (go && p.x != null) Q.x = this.mergeEdge(Q, Q.want); return go; }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (h?.id !== Q.hand) { Q.hand = h?.id ?? null; Q.fist = true; } if (!h) return false; const k = curled(h.l), was = Q.fist; Q.fist = Q.fist ? k < 1.42 : k < 1.24;
    if (!Q.fist && k > 1.5) Q.want = (h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .30) * WIDE / 2; return Q.fist && !was;
  },
  mergeEdge(Q, x) { const m = WIDE / 2 - SIZE[Q.kind] - .02; return clamp(x, -m, m); },
  merge(dt, hands) {
    this.dt_ = dt; const Q = this.merge_ ||= this.mergeStart(), R = this.mergeRules(); this.stars = this.mode?.stars; Q.t += dt; Q.no += dt; Q.at += dt; Q.rest -= dt; Q.joy = Math.max(0, Q.joy - dt); Q.pull = Math.min(1, Q.pull + dt / .35);
    const go = this.mergeInput(Q, hands); Q.want = this.mergeEdge(Q, Q.want); Q.x += (Q.want - Q.x) * (1 - Math.exp(-dt * 16)); Q.x = this.mergeEdge(Q, Q.x); for (const f of Q.flash) f.age += dt; Q.flash = Q.flash.filter(f => f.age < .6); this.mergeRoll(Q, dt); if (this.ending > 0) return;
    if (Q.phase === 'son') { if (Q.at > .5 && Q.at < 2.4 && Q.done !== Math.floor(Q.at * 2)) { Q.done = Math.floor(Q.at * 2); this.confetti(); } if (Q.at > 3.2) this.finish(); return; }
    this.mergeJoin(Q, R); if (Q.phase === 'son') return;
    if (go && Q.rest <= 0) { const b = this.mergeAdd(Q, Q.kind, Q.x, -HANG); b.vy = 4; Q.kind = Q.next; Q.next = this.mergePick(); Q.rest = WAIT; Q.pull = 0; Q.drops++; this.say('whoosh', 1.2); }
    // Çizgiyi aşan ve yerleşmiş gezegen sayacı doldurur.
    let worst = 0; for (const b of Q.balls) { b.age += dt; b.over = b.y - b.r < -LINE && b.age > 1 ? (b.over || 0) + dt : 0; worst = Math.max(worst, b.over); } Q.danger = worst / R.full; if (Q.danger > .3 && Q.no > 1.6) this.mergeSay(Q, 4); if (Q.danger >= 1) this.mergeSweep(Q);
  },
  mergeAdd(Q, kind, x, y) { const r = SIZE[kind], b = disc(x, y, r, { kind, density: 1 / r, fr: .35, e: .12, damp: .8, age: 0, born: Q.t, id: Q.n++ }); Q.w.asleep = false; Q.w.quiet = 0; Q.w.add(b); Q.balls.push(b); return b; },
  mergeRoll(Q, dt) { Q.acc = Math.min(.1, (Q.acc || 0) + dt); while (Q.acc >= STEP) { Q.acc -= STEP; Q.w.step(STEP); } for (const h of Q.w.hits) if (h.speed > 7 && Q.t - (Q.bump || 0) > .09) { Q.bump = Q.t; this.say('tick', clamp(h.speed / 22, .3, 1)); } Q.w.hits.length = 0; },
  mergeDrop(Q, ...l) { for (const b of l) Q.w.remove(b); Q.balls = Q.balls.filter(b => !l.includes(b)); },
  mergeJoin(Q, R) {
    for (let i = 0; i < Q.balls.length; i++) for (let j = i + 1; j < Q.balls.length; j++) {
      const a = Q.balls[i], b = Q.balls[j]; if (a.kind !== b.kind || Q.t - a.born < .07 || Q.t - b.born < .07 || Math.hypot(a.x - b.x, a.y - b.y) > a.r * 2 + .035) continue;
      const k = a.kind + 1, r = SIZE[k] ?? 3, m = WIDE / 2 - r, X = clamp((a.x + b.x) / 2, -m, m), Y = Math.min(-r, (a.y + b.y) / 2), p = this.mergeAt(X, Y); this.mergeDrop(Q, a, b); Q.chain = Q.t - Q.last < 1.3 ? Q.chain + 1 : 1; Q.last = Q.t; this.series = Q.chain; this.bestSeries = Math.max(this.bestSeries, Q.chain); Q.joy = Math.max(Q.joy, .7);
      Q.flash.push({ x: X, y: Y, r, kind: Math.min(k, SUN), age: 0 }); this.gain(worth(k) + Math.min(5, Q.chain - 1), p.x, p.y); this.burst(p.x, p.y, TINT[Math.min(k, SUN)], 10 + k * 3); this.say(k > 4 ? 'star' : 'pop', clamp(1.5 - k * .09 + Q.chain * .06, .7, 1.9));
      if (k > SUN) { this.confetti(); this.shake = .2; continue; } const c = this.mergeAdd(Q, k, X, Y); c.vx = (a.vx + b.vx) / 2; c.vy = Math.min(0, (a.vy + b.vy) / 2) - 1.5; c.a = a.a;
      if (k > Q.top) { Q.top = k; if (k > 2) { this.mergeSay(Q, 3, k); Q.joy = 1.4; this.say('level'); } }
      if (k === R.goal) { Q.phase = 'son'; Q.at = 0; Q.joy = 9; this.gain(R.goal === SUN ? 200 + this.lives * 100 : 50, p.x, p.y - this.U * .1); this.mergeSay(Q, 6, k); this.confetti(); } return;
    }
  },
  // Taşan kap: robot küçükleri ve çizgiyi aşanları toplar, oyun sürer.
  mergeSweep(Q) {
    const out = Q.balls.filter(b => b.kind < 3 || b.y - b.r < -LINE + .3); for (const b of out) { const p = this.mergeAt(b.x, b.y); this.burst(p.x, p.y, TINT[b.kind], 6); Q.flash.push({ x: b.x, y: b.y, r: b.r, kind: b.kind, age: .15 }); } this.mergeDrop(Q, ...out); for (const b of Q.balls) b.over = 0;
    Q.danger = 0; Q.rest = 1.1; Q.chain = 0; this.shake = .25; this.mergeSay(Q, 5); if (this.def.lives || this.lives > 0) this.lose(.9); else this.say('miss', .8);
  },
  mergeWord() { const Q = this.merge_, w = T.mergeWords, R = this.mergeRules(), x = i => w[i].replace('{x}', this.mergeName(Q.name)); if (Q.no < (Q.word === 6 ? 4 : Q.word === 4 ? 1.2 : 2)) return x(Q.word); if (Q.drops < 2) return w[this.touch ? 1 : 0]; if (Q.top < 2) return w[2]; return R.goal ? w[7].replace('{x}', this.mergeName(R.goal)) : ''; },

  // ---- çizim
  // Kabın ekrandaki yeri. x: kabın ortası, base: tabanı, s: bir birimin pikseli. Kamerada kayıt düğmesinin üstünde biter.
  mergePlace() {
    const { W, H, U } = this, cam = !this.touch;
    if (W > H) { const s = Math.min(H * (cam ? .86 : .94) / (HIGH + 1.4), W * .40 / WIDE); return { s, x: W * .47, base: H * (cam ? .875 : .955) - s * .7, wide: true, strip: { x: W * .845, y: H * (H < 500 ? .67 : .56), w: W * .25, rows: [5, 4], h: Math.min(H * .1, W * .046) }, next: { x: W * .845, y: H * (H < 500 ? .50 : .41), r: Math.min(H * .055, W * .026) }, text: { x: W * .845, y: H * (H < 500 ? .83 : .78), z: H * .046, w: W * .27, lines: 3 } }; }
    const slim = H > W * 1.4, top = U * (slim ? .58 : .395), end = H - U * (slim ? cam ? .31 : .16 : cam ? .27 : .06), s = Math.min((end - top) / (HIGH + .8), W * .92 / (WIDE + .7)); return { s, x: W / 2, base: top + HIGH * s + (end - top - (HIGH + .8) * s) * .4, wide: false, strip: { x: W * .42, y: U * (slim ? .40 : .27), w: W * .74, rows: [9], h: W * .078 }, next: { x: W * .905, y: U * (slim ? .40 : .27), r: W * .047 }, text: { x: W / 2, y: U * (slim ? .51 : .355), z: U * .046, w: W * .94, lines: 1 } };
  },
  mergeAt(x, y, P = this.mergePlace()) { return { x: P.x + x * P.s, y: P.base + y * P.s }; },
  mergeDraw(x, dt = .016) {
    const Q = this.merge_ ||= this.mergeStart(), { W, H } = this, P = this.mergePlace(), t = this.clock, R = this.mergeRules(), art = this.view?.scene?.render?.({ Q, P, W, H, t, dt, cam: !this.touch, held: Q.phase !== 'son' }); x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.mergeMirror(x, P); } else this.mergeFlat(x, Q, P);
    if (!this.over) {
      // Sıra şeridi: yapılanlar parlak, hedefin çevresi sarı.
      const S = P.strip, n = Math.max(...S.rows), gap = S.w / n; let k = 0; S.rows.forEach((m, j) => { const y = S.y + (j - (S.rows.length - 1) / 2) * S.h * 1.25, w = gap * m; x.beginPath(); x.roundRect(S.x - w / 2 - S.h * .1, y - S.h * .56, w + S.h * .2, S.h * 1.12, S.h * .56); x.fillStyle = '#0a1030b0'; x.fill(); for (let i = 0; i < m; i++, k++) { const X = S.x - w / 2 + gap * (i + .5), on = k <= Q.top || k < R.drop, r = Math.min(gap, S.h) * (.27 + k * .016), goal = k === R.goal; if (goal) { x.beginPath(); x.arc(X, y, Math.min(gap, S.h) * (.47 + .02 * Math.sin(t * 4)), 0, TAU); x.strokeStyle = '#ffd23a'; x.lineWidth = S.h * .07; x.stroke(); } x.globalAlpha = on ? 1 : .42; drawPlanet(x, k, X, y, r); x.globalAlpha = 1; } });
      const N = P.next; x.beginPath(); x.arc(N.x, N.y, N.r * 1.25, 0, TAU); x.fillStyle = '#0a1030b0'; x.fill(); x.strokeStyle = '#7de8ff'; x.lineWidth = N.r * .12; x.stroke(); drawPlanet(x, Q.next, N.x, N.y, N.r * (.6 + Q.next * .1)); if (P.wide) boardText(x, T.mergeWords[9], { x: N.x, y: N.y - N.r * 1.95, z: N.r * .62, w: W * .22, lines: 1 }, '#d8f4ff');
      if (!(this.wait > 0)) { const w = this.mergeWord(); if (w) boardText(x, w, P.text, Q.no < 2 && Q.word === 4 ? '#ffb3a8' : Q.no < 4 && (Q.word === 3 || Q.word === 6) ? '#ffe14d' : '#fff'); }
    } x.restore();
  },
  // Oyuncunun görüntüsü: dik ekranda kabın altında, kayıt düğmesinin solunda durur ki gezegenleri örtmesin.
  mergeMirror(x, P) { if (P.wide) { this.wildMirror(x); return; } const { H, U } = this, f = this.view.frame, r = U * .105, X = U * .15, Y = H - U * .15, k = r * 2.1 / Math.min(f.width, f.height); x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.clip(); x.drawImage(f, X - f.width * k / 2, Y - f.height * k / 2, f.width * k, f.height * k); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = U * .009; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); },
  // Sahne açılamazsa düz çizim.
  mergeFlat(x, Q, P) {
    const { W, H } = this, { s } = P, g = x.createLinearGradient(0, 0, 0, H), L = P.x - WIDE / 2 * s, t = P.base - LINE * s; g.addColorStop(0, '#10133f'); g.addColorStop(1, '#4a2a7a'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.fillStyle = '#ffffff1c'; x.fillRect(L, t - s, WIDE * s, (LINE + 1) * s); x.strokeStyle = '#bfeaff'; x.lineWidth = s * .16; x.lineJoin = 'round'; x.beginPath(); x.moveTo(L - s * .08, t - s); x.lineTo(L - s * .08, P.base + s * .08); x.lineTo(L + WIDE * s + s * .08, P.base + s * .08); x.lineTo(L + WIDE * s + s * .08, t - s); x.stroke();
    x.setLineDash([s * .3, s * .25]); x.strokeStyle = Q.danger > .2 ? '#ff5a6e' : '#ffffff70'; x.lineWidth = s * .07; x.beginPath(); x.moveTo(L, t); x.lineTo(L + WIDE * s, t); x.stroke(); if (Q.phase !== 'son') { x.strokeStyle = '#7de8ff80'; x.beginPath(); x.moveTo(P.x + Q.x * s, P.base - HANG * s); x.lineTo(P.x + Q.x * s, P.base); x.stroke(); } x.setLineDash([]);
    for (const b of Q.balls) drawPlanet(x, b.kind, P.x + b.x * s, P.base + b.y * s, b.r * s * Math.min(1, .6 + (Q.t - b.born) * 3), b.a); const X = P.x + Q.x * s, Y = P.base - HANG * s; if (Q.phase !== 'son') drawPlanet(x, Q.kind, X, Y, SIZE[Q.kind] * s * Q.pull); const bot = sprite(Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'); x.fillStyle = '#c9d3e6'; x.strokeStyle = INK; x.lineWidth = s * .08; x.beginPath(); x.ellipse(X, Y - s * 1.35, s * 1.5, s * .32, 0, 0, TAU); x.fill(); x.stroke(); if (bot?.width > 1) x.drawImage(bot, X - s * 1.2, Y - s * 3.55, s * 2.4, s * 2.4);
  },
});
