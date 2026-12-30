// Bulut Kulesi: maskot vincin kancasında durur, altında sallanan katı bırakır; kat kulenin üstüne düşer, kule bulutlara yükselir.
// Klasik: üç can, vinç kendiliğinden sallanır ve hızlanır. Vinci sen götür: vinç eli ya da parmağı izler, kat ipin ucunda salınır, kule yirmi parçada biter. Sakin: on iki katlık kule, can yok, son parça çatıdır.
// Dünya: x sağa, y yukarı, kat WIDE enindedir; n. katın tabanı n * TALL yüksekliğindedir. Görüntü tower3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { boardText } from './checkers.js';
import { curled } from './swing.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const WIDE = 2.4, TALL = 1.42, HANG = 2.5, SWING = 2.3, FALL = 26, KINDS = 6, ROOF = 6, PULLUP = .85;   // HANG: sallanan katın tabanı kulenin tepesinden bu kadar yukarıdadır. PULLUP: kancanın yeni katı getirme süresi
// beat: salınım hızı (ilk, kat başına artış, en çok). fit: tam üstüne sayılan sapma. lean: bu kattan sonra kule sallanır. goal: kulenin kat sayısı.
export const RULES = {
  klasik: { beat: [1.2, .03, 3.3], fit: .2, lean: 8 },
  vinc: { fit: .22, lean: 7, drive: true, goal: 20 },
  sakin: { beat: [.9, .01, 1.02], fit: .42, lean: 1e9, goal: 12, calm: true },
};
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'tower', icon: 'vinc', lives: 3, plain: true, load: root => import('./tower3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', stars: [25, 70, 140] }, { id: 'vinc', how: 'towerDrive', stars: [25, 50, 80] }, { id: 'sakin', how: 'towerCalm', def: { lives: 0, calm: true }, stars: [20, 35, 50] }] });
SPRITES.push('vinc');

// Katların renkleri: duvar, koyu duvar, pervaz. Sahne de aynı sırayı kullanır.
export const LOOKS = [['#d9694a', '#a5452e', '#fff3df'], ['#f4dcae', '#cfae74', '#b5552f'], ['#2fb5a8', '#1a7f78', '#f2fffb'], ['#f0a93a', '#bf7a18', '#fff6e0'], ['#5f8fe0', '#3a62ad', '#eef5ff'], ['#e88fae', '#b95f80', '#fff4f8'], ['#8a5cd0', '#5f3a9c', '#ffd23a']];
// Düz çizilmiş kat: ana sayfa kartında, kapakta ve sahne açılamazsa. X, Y tabanın ortası, s bir birimin pikseli.
export function drawFloor(x, kind, X, Y, s, turn = 0) {
  const [a, b, c] = LOOKS[kind], w = WIDE * s, h = TALL * s; x.save(); x.translate(X, Y); if (turn) { x.translate(0, -h / 2); x.rotate(turn); x.translate(0, h / 2); } x.lineJoin = 'round'; x.lineWidth = s * .09; x.strokeStyle = INK;
  if (kind === ROOF) { x.beginPath(); x.moveTo(-w * .56, 0); x.lineTo(-w * .34, -h * .8); x.lineTo(w * .34, -h * .8); x.lineTo(w * .56, 0); x.closePath(); x.fillStyle = a; x.stroke(); x.fill(); x.fillStyle = b; for (let i = 1; i < 4; i++) x.fillRect(-w * (.54 - i * .05), -h * .2 * i, w * (1.08 - i * .1), h * .04); x.fillStyle = '#e9edf5'; x.fillRect(-s * .04, -h * 1.7, s * .08, h * .9); x.fillStyle = c; x.beginPath(); x.moveTo(s * .04, -h * 1.7); x.lineTo(s * .8, -h * 1.45); x.lineTo(s * .04, -h * 1.2); x.fill(); x.restore(); return; }
  x.beginPath(); x.roundRect(-w * .48, -h * .97, w * .96, h * .97, s * .1); x.stroke(); const g = x.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, a); g.addColorStop(.72, a); g.addColorStop(1, b); x.fillStyle = g; x.fill();
  x.fillStyle = c; x.beginPath(); x.roundRect(-w / 2, -h * .12, w, h * .12, s * .04); x.roundRect(-w / 2, -h, w, h * .1, s * .04); x.fill();
  const n = kind % 3 === 2 ? 3 : 2; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * w * (n > 2 ? .29 : .42), q = w * (n > 2 ? .1 : .13); x.fillStyle = c; x.beginPath(); if (n > 2) x.arc(u, -h * .54, q * 1.3, 0, TAU); else x.roundRect(u - q * 1.22, -h * .8, q * 2.44, h * .54, s * .06); x.fill(); const k = x.createLinearGradient(u - q, -h * .8, u + q, -h * .3); k.addColorStop(0, '#d8f4ff'); k.addColorStop(.5, '#5bb6ea'); k.addColorStop(1, '#2a6fb4'); x.fillStyle = k; x.beginPath(); if (n > 2) x.arc(u, -h * .54, q, 0, TAU); else x.roundRect(u - q, -h * .75, q * 2, h * .44, s * .03); x.fill(); if (n < 3) { x.fillStyle = c; x.fillRect(u - s * .02, -h * .75, s * .04, h * .44); x.fillStyle = '#3f9a45'; x.beginPath(); x.roundRect(u - q * 1.2, -h * .32, q * 2.4, h * .12, s * .06); x.fill(); } }
  x.restore();
}

Object.assign(Game.prototype, {
  towerRules() { return RULES[this.mode?.id] || RULES.klasik; },
  towerStart() { const Q = { t: 0, floors: [], junk: [], phase: 'cek', at: PULLUP * .5, p: Math.random() * TAU, x: 0, a: 0, w: 0, u: 0, uv: 0, want: 0, kind: 0, fall: null, streak: 0, best: 0, cx: 0, sway: 0, n: 0, cam: 0, squash: 0, no: 9, word: 0, joy: 0, err: 0, fist: false, done: 0 }; this.towerNext(Q, true); return Q; },
  // Yeni kat: aynı görünüş art arda gelmez, sakin kulenin son parçası çatıdır.
  towerNext(Q, first) { const R = this.towerRules(), last = Q.kind; Q.kind = R.goal && Q.floors.length >= R.goal - 1 ? ROOF : first ? 0 : (last + 1 + (Math.random() * (KINDS - 1) | 0)) % KINDS; if (R.drive && !first) { Q.want = Q.u = clamp((Math.random() < .5 ? -1 : 1) * (1.5 + Math.random() * .7), -2.4, 2.4); Q.a = 0; Q.w = 0; } },
  // Kulenin tepesi: sapmalar birikir, uzun kule hafifçe sallanır. i. katın sallanma payı aşağı indikçe azalır.
  towerBend(Q, i) { return Q.sway * clamp((i - Q.n + 10) / 10, 0, 1) ** 1.7; },
  towerTop(Q) { const f = Q.floors.at(-1); return f ? f.x + this.towerBend(Q, Q.floors.length) : 0; },
  // Kamerada yumruk, kamerasız dokunuş (touch.js) katı bırakır. Vinci götürme sürümünde elin ya da parmağın yeri de okunur.
  towerInput(Q, hands) {
    const R = this.towerRules(), P = this.towerPlace(), wide = x => clamp((x - P.x) / P.s, -2.9, 2.9);
    if (this.touch) { const p = this.towerPad || {}; if (R.drive) { if (p.x != null) Q.want = wide(p.x); else if (p.dir) Q.want = clamp(Q.want + p.dir * 3.4 * this.dt_, -2.9, 2.9); } const go = !!p.go; p.go = false; return go; }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (h?.id !== Q.hand) { Q.hand = h?.id ?? null; Q.fist = true; } if (!h) return false; const k = curled(h.l), was = Q.fist; Q.fist = Q.fist ? k < 1.42 : k < 1.24;
    if (R.drive && !Q.fist) Q.want = clamp((h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .30) * 2.6, -2.9, 2.9); return Q.fist && !was;
  },
  tower(dt, hands) {
    this.dt_ = dt; const Q = this.tower_ ||= this.towerStart(), R = this.towerRules(), e = k => 1 - Math.exp(-dt * k), n = Q.floors.length; this.stars = this.mode?.stars; Q.t += dt; Q.no += dt; Q.at += dt; Q.squash = Math.max(0, Q.squash - dt * 3.2); Q.joy = Math.max(0, Q.joy - dt);
    const go = this.towerInput(Q, hands), high = clamp((n - R.lean) / 22, 0, 1), amp = n > R.lean ? high * .42 + Math.min(.30, Q.err * .55) * (.4 + .6 * high) : 0; Q.amp = (Q.amp || 0) + (amp - (Q.amp || 0)) * e(1.2); Q.sway = Q.amp * Math.sin(Q.t * 1.15 + high * .4); Q.n += (n - Q.n) * e(6); Q.cam += (Math.max(0, n * TALL) - Q.cam) * e(3.4); Q.cx += ((Q.floors.at(-1)?.x || 0) - Q.cx) * e(3);
    // Salınım: klasikte kanca iki yana gidip gelir. Vinci götürürken kat sarkaç gibi arkadan gelir.
    if (R.drive) { const v = clamp((Q.want - Q.u) * 7, -5.2, 5.2), a = (v - Q.uv) * 9; Q.uv += a * dt; Q.u += Q.uv * dt; const wind = n > 4 ? (Math.sin(Q.t * .83 + 2) + .7 * Math.sin(Q.t * 2.15)) * Math.min(4.5, (n - 4) * .11) : 0; Q.w += (-13 * Math.sin(Q.a) - a * Math.cos(Q.a) * .55 + wind) / 2.6 * dt - Q.w * 1.5 * dt; Q.a = clamp(Q.a + Q.w * dt, -.8, .8); Q.x = Q.cx + Q.u + Math.sin(Q.a) * 2.6; }
    else { const b = Math.min(R.beat[2], R.beat[0] + R.beat[1] * n); Q.p += b * dt; Q.u = 0; Q.x = Q.cx + Math.sin(Q.p) * SWING; Q.a = Math.sin(Q.p) * .24; }
    for (const j of Q.junk) { j.vy -= FALL * .8 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.turn += j.spin * dt; } Q.junk = Q.junk.filter(j => j.y > Q.cam - 14); if (this.ending > 0) return;
    if (Q.phase === 'son') { if (Q.at > .5 && Q.done < Math.floor(Q.at * 2) && Q.at < 2.4) { Q.done = Math.floor(Q.at * 2); this.confetti(); } if (Q.at > 3.2) this.finish(); return; }
    if (Q.phase === 'cek' && Q.at > PULLUP) { Q.phase = 'sal'; Q.at = 0; }
    if (go && Q.phase === 'sal') { Q.phase = 'dus'; Q.at = 0; Q.fall = { kind: Q.kind, x: Q.x, y: n * TALL + HANG, vy: 0, turn: Q.a * .35 }; this.say('whoosh', 1); }
    if (Q.fall) { const f = Q.fall; f.vy -= FALL * dt; f.y += f.vy * dt; f.turn *= 1 - e(9); if (f.y <= n * TALL) this.towerLand(Q, R, f, n); }
  },
  towerLand(Q, R, f, n) {
    const top = this.towerTop(Q), d = f.x - top, off = Math.abs(d), first = !n; Q.fall = null; Q.phase = 'cek'; Q.at = 0; const p = this.towerPoint(top, (n + .6) * TALL);
    if (!first && off > WIDE * .5 || first && off > 2.6) {
      const s = Math.sign(d) || 1; Q.junk.push({ kind: f.kind, x: f.x, y: n * TALL, vx: s * (off < WIDE ? 1.7 : .2), vy: off < WIDE ? 1.5 : f.vy, turn: 0, spin: -s * (off < WIDE ? 2.6 : .4) }); Q.streak = 0; this.towerSay(Q, 6); this.shake = .2; this.towerNext(Q); if (R.calm) this.say('miss', .7); else this.lose(.9); return;
    }
    const good = first || off <= R.fit, dx = first ? f.x * .3 : good ? 0 : R.calm ? d * .5 : d, x = (first ? 0 : Q.floors.at(-1).x) + dx; Q.floors.push({ kind: f.kind, x, at: Q.t, good }); Q.squash = 1; Q.err = Q.err * .8 + Math.abs(dx) * .2;
    if (good && !first) { Q.streak++; Q.best = Math.max(Q.best, Q.streak); this.series = Q.streak; this.bestSeries = Math.max(this.bestSeries, Q.streak); Q.joy = 1; Q.err *= .5; this.gain(1 + Math.min(4, Q.streak), p.x, p.y); this.burst(p.x, this.towerPoint(top, n * TALL).y, '#ffd23a', 14 + Math.min(4, Q.streak) * 5); this.say('star', .95 + Math.min(6, Q.streak) * .07); this.towerSay(Q, 4); }
    else { Q.streak = 0; this.series = 0; this.gain(1, p.x, p.y); this.say('boom', 1.5); if (!first && off > WIDE * .22) { this.shake = .12; this.towerSay(Q, 5); } }
    const m = Q.floors.length; if (R.goal && m >= R.goal) { Q.phase = 'son'; this.gain(5, p.x, p.y - this.U * .1); this.say('level'); this.towerSay(Q, 9); return; }
    if (m % 10 === 0) { this.level = m / 10 + 1; this.gain(5, p.x, p.y - this.U * .1); this.say('level'); this.confetti(); this.towerSay(Q, 7); } else if (R.goal && m === R.goal - 1) this.towerSay(Q, 8); this.towerNext(Q);
  },
  towerSay(Q, i) { Q.word = i; Q.no = 0; },
  towerWord() { const Q = this.tower_, w = T.towerWords, R = this.towerRules(); if (Q.no < (Q.word === 7 || Q.word === 8 || Q.word === 9 ? 2.6 : 1.5)) return w[Q.word].replace('{n}', Q.floors.length); return Q.floors.length < 4 || Q.at > 7 ? w[(R.drive ? 2 : 0) + (this.touch ? 1 : 0)] : ''; },

  // ---- çizim
  // Ekranın dünyadaki yeri: kulenin tepesi hep aynı yüksekliktedir.
  towerPlace() { const { W, H, U } = this, wide = W > H, s = Math.min(H / (wide ? 12.4 : 14), W / 6.9); return { s, x: W / 2, base: wide ? Math.min(H * .66, H - 3.4 * s) : H * .71, text: wide ? { x: W * .83, y: H * .50, z: H * .052, w: W * .26, lines: 4 } : { x: W * (this.touch ? .5 : .62), y: H - U * .42, z: U * .056, w: W * (this.touch ? .92 : .68), lines: 2 } }; },
  towerPoint(x, y) { if (this.deep_) return this.view.scene.point(x, y, this.W, this.H); const P = this.towerPlace(), Q = this.tower_; return { x: P.x + (x - (Q?.cx ?? 0)) * P.s, y: P.base - (y - (Q?.cam ?? 0)) * P.s }; },
  // Kancanın yüksekliği: katı bırakınca yukarı çıkar, yenisiyle iner. 0 yerinde, 1 ekranın dışında; ilk yarıda boştur.
  towerLift(Q) { if (Q.phase === 'son') return { up: Math.min(.12, Q.at * .1), empty: true }; if (Q.phase === 'dus') return { up: Math.min(.1, Q.at * .2), empty: true }; if (Q.phase !== 'cek') return { up: 0, empty: false }; const k = Q.at / PULLUP; return k < .45 ? { up: mix(.1, 1, (k / .45) ** 2), empty: true } : { up: (1 - clamp((k - .45) / .55, 0, 1)) ** 2.2, empty: false }; },
  towerDraw(x, dt = .016) {
    const Q = this.tower_ ||= this.towerStart(), { W, H } = this, P = this.towerPlace(), R = this.towerRules(), art = this.view?.scene?.render?.({ Q, V: P, W, H, t: this.clock, dt, lift: this.towerLift(Q), top: this.towerTop(Q), bend: i => this.towerBend(Q, i), guide: Q.phase === 'sal' && (R.calm || Q.floors.length < 3) }); this.deep_ = !!art;
    x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.towerFlat(x, Q, P); const w = this.over || this.wait > 0 ? '' : this.towerWord(); if (w) boardText(x, w, P.text, Q.no < 1.5 && Q.word === 4 ? '#ffe14d' : Q.no < 1.5 && Q.word === 6 ? '#ffd0d6' : '#fff'); x.restore();
  },
  towerFlat(x, Q, P) {
    const { W, H } = this, { s } = P, at = (a, b) => this.towerPoint(a, b), up = clamp(Q.cam / 60, 0, 1), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, up > .5 ? '#22357a' : '#3f9be0'); g.addColorStop(1, up > .5 ? '#c77aa8' : '#d5f0ff'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.fillStyle = '#ffffffb0'; for (let i = 0; i < 9; i++) { const X = ((i * 317 + Q.t * 12) % (W + 300)) - 150, Y = (((i * 233 + Q.cam * s * .5) % (H + 200)) + H + 200) % (H + 200) - 100; x.beginPath(); x.ellipse(X, Y, s * 1.6, s * .5, 0, 0, TAU); x.moveTo(X + s * 1.5, Y - s * .3); x.ellipse(X + s * .7, Y - s * .3, s * .8, s * .5, 0, 0, TAU); x.fill(); }
    const b = at(0, 0); x.fillStyle = '#5fae4a'; x.beginPath(); x.ellipse(b.x, b.y + s * .6, s * 4.4, s * .9, 0, 0, TAU); x.fill(); Q.floors.forEach((f, i) => { const p = at(f.x + this.towerBend(Q, i), i * TALL); if (p.y < H + s * 3) drawFloor(x, f.kind, p.x, p.y, s); }); for (const j of Q.junk) { const p = at(j.x, j.y); drawFloor(x, j.kind, p.x, p.y, s, j.turn); } if (Q.fall) { const p = at(Q.fall.x, Q.fall.y); drawFloor(x, Q.fall.kind, p.x, p.y, s, -Q.fall.turn); }
    const L = this.towerLift(Q), y = Q.cam + HANG + L.up * 7, p = at(Q.x, y), h = at(Q.x, y + TALL + 1), k = s * 1.7; x.strokeStyle = INK; x.lineWidth = s * .07; x.beginPath(); x.moveTo(at(Q.cx + (Q.x - Q.cx) * .5, 0).x, -10); x.lineTo(h.x, h.y); if (!L.empty) { x.lineTo(p.x - s, p.y - TALL * s); x.moveTo(h.x, h.y); x.lineTo(p.x + s, p.y - TALL * s); } x.stroke(); if (!L.empty) drawFloor(x, Q.kind, p.x, p.y, s, -Q.a * .35); if (hasSprite('robot-merhaba')) x.drawImage(sprite(Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'), h.x - k / 2, h.y - k, k, k);
  },
});
