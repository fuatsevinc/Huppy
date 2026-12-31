// Renk hafızası: dört nilüfer sırayla açılıp ışır, aynı sıra tekrarlanır. Sahnesi lotus3d.js içinde; açılmazsa düz toplar çizilir.
import { Game, sprite } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430';
export const HUES = ['#ff3d5a', '#1e7bff', '#ffcb2e', '#1fc24a'];
// wait: oyuncu bu kadar saniye dokunmazsa ne olur. Sakin sürümde can gitmez, sıra yeniden gösterilir ve doğru çiçek ışıkla belli edilir.
export const RULES = { klasik: { wait: 7 }, ters: { wait: 7, back: true }, sakin: { wait: 6, calm: true } };
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };

// Kartta görünen küçük nilüfer. on: 0 yarı kapalı, 1 açık ve parlak.
export function drawLotus(x, u, v, r, i, on = 0) {
  x.save(); x.translate(u, v); if (on) { const g = x.createRadialGradient(0, 0, r * .2, 0, 0, r * 1.7); g.addColorStop(0, HUES[i]); g.addColorStop(1, HUES[i] + '00'); x.globalAlpha = .7 * on; x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 1.7, 0, TAU); x.fill(); x.globalAlpha = 1; }
  for (const [n, l, k] of [[9, 1, 0], [7, .74, .28], [5, .46, .55]]) for (let j = 0; j < n; j++) { x.save(); x.rotate((j + k) / n * TAU); const L = r * l * (.88 + .16 * on), w = L * .34, g = x.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, '#ffffff'); g.addColorStop(on ? .75 : .45, HUES[i]); x.fillStyle = g; x.strokeStyle = '#1c143040'; x.lineWidth = r * .03; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-w * 1.3, -L * .45, -w * .8, -L * .8, 0, -L); x.bezierCurveTo(w * .8, -L * .8, w * 1.3, -L * .45, 0, 0); x.fill(); x.stroke(); x.restore(); }
  x.fillStyle = '#ffd65a'; x.beginPath(); x.arc(0, 0, r * .16, 0, TAU); x.fill(); x.restore();
}

Object.assign(Game.prototype, {
  pads() {
    const { U, W, H } = this, wide = W > H; this.set ||= HUES.map((c, i) => ({ i, c, f: [330, 392, 494, 587][i], hit: 0 }));
    this.set.forEach((p, i) => { p.x = W * (i % 2 ? (wide ? .72 : .75) : (wide ? .28 : .25)); p.y = H * (i < 2 ? (wide ? .38 : .4) : (wide ? .76 : .66)); p.r = U * (wide ? .15 : .17); }); return this.set;
  },
  simonRules() { return RULES[this.mode?.id] || RULES.klasik; },
  // Sıradaki doğru renk; ters sürümde sondan başa gidilir.
  simonNext() { return this.seq[this.simonRules().back ? this.seq.length - 1 - this.at : this.at]; },
  simon(dt, hands) {
    const P = this.pads(), R = this.simonRules(), light = p => { p.hit = 1; try { this.sound?.note(p.f, .8, .7); } catch (e) { console.warn(e); } };
    for (const p of P) p.hit = Math.max(0, p.hit - dt * 2.4);
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (!this.seq) { this.seq = [Math.random() * 4 | 0]; this.show = 0; this.next = .6; this.slips = 0; if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('simon', null, null, this.touch))); }
    const hits = this.strikes(hands, P, dt, (p, a, b) => seg(p, a, b) < p.r); this.next -= dt;
    if (this.show < this.seq.length) { this.phase = T.watch; if (this.next <= 0) { light(P[this.seq[this.show++]]); this.next = Math.max(R.calm ? .7 : .38, (R.calm ? .95 : .75) - this.seq.length * .03); this.at = 0; } return; }
    if (this.next > 0) return; if (!this.mine) { this.mine = true; this.phase = R.back ? T.simonTurn : T.turn; this.idle = 0; } this.idle += dt;
    const wrong = () => { this.show = 0; this.next = 1.2; this.mine = false; this.phase = T.rewatch; this.slips = (this.slips || 0) + 1; this.oops = this.clock; if (R.calm) this.say('tick'); else { this.shake = .3; this.lose(); } };
    if (this.idle > R.wait) { wrong(); return; }
    for (const [p] of hits) {
      this.idle = 0; if (p.i !== this.simonNext()) { wrong(); return; }
      light(p); this.burst(p.x, p.y, p.c, 12, .7); if (++this.at === this.seq.length) { this.gain(this.seq.length, p.x, p.y); this.seq.push(Math.random() * 4 | 0); this.show = 0; this.next = 1.1; this.mine = false; this.slips = 0; this.joy = this.clock; this.phase = T.bravo; return; }
    }
  },
  // Sakin sürümde yanıldıktan sonra sıradaki çiçek hafifçe parlar.
  simonHint() { return this.mine && !this.over && this.simonRules().calm && this.slips > 0 ? this.simonNext() : -1; },
  simonDraw(x) {
    const { U, W, H } = this, P = this.pads(), wide = W > H, scene = this.view?.scene?.pond ? this.view.scene : null, hint = this.simonHint();
    if (scene) { const dt = this.clock - (this.drawn ?? this.clock); this.drawn = this.clock; scene.seat(P, W, H, U, !this.touch); x.drawImage(scene.render({ pads: P, hint, joy: this.clock - (this.joy ?? -9) < 1.1, oops: this.clock - (this.oops ?? -9) < 1.1, t: this.clock, dt }), 0, 0, W, H); }
    else this.simonFlat(x, P, hint);
    if (this.wait > 0 || this.over || !this.seq) return; const y = H * (wide ? .70 : .53), size = U * .07; this.label(x, this.phase || '', W / 2, y, Math.min(size, W * (wide ? .30 : .8) / Math.max(1, (this.phase || '').length * .6)));
    // Sıranın neresindeyiz: her renk için bir nokta.
    const n = this.seq.length - (this.show || this.phase !== T.bravo ? 0 : 1), done = this.mine ? this.at : this.show, gap = Math.min(U * .042, U * .5 / n); for (let i = 0; i < n; i++) { x.beginPath(); x.arc(W / 2 + (i - (n - 1) / 2) * gap, y + U * .075, gap * .3, 0, TAU); x.fillStyle = i < done ? '#ffe14d' : '#ffffff40'; x.fill(); x.lineWidth = U * .004; x.strokeStyle = INK; x.stroke(); }
  },
  simonFlat(x, P, hint) {
    const { U } = this;
    for (const p of P) { const r = p.r * (1 + p.hit * .1), s = r * 2.5; if (p.hit > .02) { x.globalAlpha = p.hit; const g = x.createRadialGradient(p.x, p.y, r * .8, p.x, p.y, r * 1.6); g.addColorStop(0, p.c); g.addColorStop(1, p.c + '00'); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, r * 1.6, 0, TAU); x.fill(); } x.globalAlpha = this.view?.fon ? .9 + p.hit * .1 : .72 + p.hit * .28; x.drawImage(sprite('renk' + p.i), p.x - s / 2, p.y - s / 2, s, s); x.globalAlpha = 1; if (p.hit > .1) { x.globalAlpha = p.hit * .55; x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x, p.y, r * .92, 0, TAU); x.fill(); x.globalAlpha = 1; } }
    if (hint >= 0) { const p = P[hint]; x.strokeStyle = '#ffffff'; x.globalAlpha = .55 + .4 * Math.sin(this.clock * 6); x.lineWidth = U * .012; x.beginPath(); x.arc(p.x, p.y, p.r * 1.08, 0, TAU); x.stroke(); x.globalAlpha = 1; }
  },
});
