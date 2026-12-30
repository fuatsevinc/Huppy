// Sarmal kule: maskot kulenin önünde kendiliğinden zıplar. Oyuncu kuleyi döndürür, robot katlardaki boşluklardan aşağı iner.
// Klasik: üç can, her kule bir öncekinden zor. Süreli: 90 saniye. Sakin: geniş boşluklar, kızgın dilim yok.
// Dünya: robot hep önde, açı 0'dadır; kulenin dönüşü rot. Kat n, y = -n * GAP yüksekliğindedir. Görüntü helix3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const GAP = 3.1, PULL = 24, JUMP = 8.6, OUT = 2.45, CORE = .95, FEET = .13, STAY = 14;   // OUT, CORE: katın dış ve iç yarıçapı. FEET: ayakların açı olarak yarı eni. STAY: bu kadar zıplanan dilim kırılır
export const ways = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
// floors: kuledeki kat (ilk kule, her kulede artış). gap: boşluğun açısı (ilk, azalış, en az). hot: kızgın dilim olasılığı (ilk, artış, en çok). turn: dönen kat payı.
export const RULES = {
  klasik: { floors: [16, 3], gap: [1.35, .08, .85], hot: [.35, .14, .9], turn: .12 },
  sure: { floors: [18, 2], gap: [1.3, .06, .9], hot: [.3, .1, .75], turn: .1, free: true },
  sakin: { floors: [14, 2], gap: [1.75, .03, 1.5], hot: [0, 0, 0], turn: 0, free: true },
};
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'helix', icon: 'sarmal', lives: 3, plain: true, ownEnd: true, load: root => import('./helix3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', stars: [30, 80, 150] }, { id: 'sure', how: 'helixRush', def: { lives: 0, time: 90 }, stars: [30, 90, 160] }, { id: 'sakin', how: 'helixCalm', def: { lives: 0, time: 90, calm: true }, stars: [40, 100, 190] }] });
SPRITES.push('sarmal');

// Kulenin katları: her katta en az bir boşluk, kızgın dilimler boşluğun yanında ya da karşısında durur. İlk katta robotun altı hep doludur.
export function tower(no, R) {
  const r = Math.random, N = R.floors[0] + R.floors[1] * no, list = []; let at = 1.6 + r() * 1.2; for (let i = 0; i < N; i++) {
    const k = i / N, w = Math.max(R.gap[2], R.gap[0] - R.gap[1] * no) * (.9 + r() * .2), f = { no: i, gaps: [[at, w / 2]], hot: [], spin: 0, at: 0, gone: 0, stay: 0, push: 0 }; if (i && r() < .3) f.gaps.push([at + Math.PI * (.75 + r() * .5), w * .38]);
    if (i > 2) for (let n = 0; n < 2; n++) if (r() < Math.min(R.hot[2], R.hot[0] + R.hot[1] * no + k * .2) * (n ? .5 : 1)) { const h = .22 + r() * .22, a = at + (n ? Math.PI * (.6 + r() * .8) : (r() < .5 ? -1 : 1) * (w / 2 + h + .02)); if (f.gaps.every(([g, q]) => Math.abs(ways(a - g)) > q + h)) f.hot.push([a, h]); }
    if (i > 4 && r() < R.turn * (1 + no * .3)) f.spin = (r() < .5 ? -1 : 1) * (.35 + r() * .3); list.push(f); at += (r() < .5 ? -1 : 1) * (.7 + r() * 1.7); }
  return list;
}
// Robotun altında ne var: 'bos', 'kizgin' ya da 'dolu'.
export const under = (f, a) => { if (f.gone) return 'bos'; const u = a - f.at; if (f.gaps.some(([g, w]) => Math.abs(ways(u - g)) < w - FEET)) return 'bos'; return f.hot.some(([h, w]) => Math.abs(ways(u - h)) < w) ? 'kizgin' : 'dolu'; };

Object.assign(Game.prototype, {
  helixRules() { return RULES[this.mode?.id] || RULES.klasik; },
  helixStart(no = 0) { return { no, floors: tower(no, this.helixRules()), rot: 0, want: 0, t: 0, y: 1.6, vy: 0, next: 0, combo: 0, cam: 0, squash: 0, inv: 0, won: 0, burn: 0, bits: [] }; },
  // Kamerada elin yeri kulenin dönüşünü doğrudan verir: soldan sağa bir geçiş bir turdan fazladır. Kamerasız sürükleme ve oklar (touch.js) helixBy ile döndürür.
  helixAim(Q, hands) { if (this.touch) { Q.want += this.helixBy || 0; this.helixBy = 0; return; } const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (!h) { Q.hand = null; return; } const v = (h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .30) * Math.PI * 1.15; if (Q.hand !== h.id) { Q.hand = h.id; Q.off = Q.want - v; } Q.off *= .995; Q.want = v + Q.off; },
  helix(dt, hands) {
    const Q = this.helix_ ||= this.helixStart(), R = this.helixRules(); this.stars = this.mode?.stars; Q.t += dt; Q.squash = Math.max(0, Q.squash - dt * 5); Q.inv = Math.max(0, Q.inv - dt); Q.burn = Math.max(0, Q.burn - dt); for (const f of Q.floors) { f.at += f.spin * dt; f.push = Math.max(0, f.push - dt * 3); if (f.gone) f.gone += dt; }
    this.helixAim(Q, hands); Q.rot += (Q.want - Q.rot) * (1 - Math.exp(-dt * 16)); if (this.ending > 0) return;
    if (Q.won) { Q.won += dt; Q.y = -Q.floors.length * GAP + Math.abs(Math.sin(Q.won * 6)) * .7; if (Q.won > 1.9) { const n = this.helixStart(Q.no + 1); n.rot = n.want = Q.rot - Math.round(Q.rot / TAU) * TAU; n.floors[0].at = -n.rot; n.hand = Q.hand; n.off = (Q.off || 0) - Math.round(Q.rot / TAU) * TAU; this.helix_ = n; this.level = n.no + 1; this.banner = { t: String(n.no + 1), at: this.clock }; } this.helixCam(Q, dt); return; }
    Q.vy = Math.max(-19, Q.vy - PULL * dt); let y = Q.y + Q.vy * dt;
    while (Q.next < Q.floors.length && y <= -Q.next * GAP) {
      const f = Q.floors[Q.next], fy = -Q.next * GAP, smash = Q.combo >= 3, what = under(f, -Q.rot);
      if (what === 'bos') { this.helixPass(Q, f); continue; }
      if (smash) { f.gone = .01; f.broke = true; Q.combo = 0; this.helixPass(Q, f, 2); Q.combo = 0; Q.vy = JUMP; y = fy; Q.squash = 1; this.shake = .2; this.say('boom', 1.1); this.burst(this.W / 2, this.helixPoint(fy).y, '#ffb02e', 26); break; }
      y = fy; Q.combo = 0; Q.squash = 1; f.push = 1;
      if (what === 'kizgin' && !Q.inv) { Q.vy = JUMP * 1.05; Q.inv = 1.3; Q.burn = .9; const p = this.helixPoint(fy + 1); this.burst(p.x, p.y, '#ff5a2e', 18); this.say('buzz', .8); this.shake = .25; if (!R.free) { this.lose(.4); if (this.ending > 0) return; } else this.say('miss', .7); }
      else { Q.vy = JUMP; this.say('bounce', 1); if (++f.stay >= STAY) { f.gone = .01; f.broke = true; } } break;
    }
    Q.y = y; if (Q.next >= Q.floors.length && Q.y <= -Q.floors.length * GAP) { Q.y = -Q.floors.length * GAP; Q.won = .001; const p = this.helixPoint(Q.y + 1.5); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#ffd23a', 40); this.say('level'); }
    this.helixCam(Q, dt);
  },
  // Bir katı geçmek: art arda geçilen her kat daha çok puan getirir. Üç kat art arda geçilince robot sıradaki katı kırar.
  helixPass(Q, f, n = 1) { Q.next++; Q.combo++; f.gone ||= .01; const p = this.helixPoint(-f.no * GAP); this.gain(n * Math.min(Q.combo, 4), p.x + Math.min(this.W, this.H) * .16, p.y); this.bestSeries = Math.max(this.bestSeries, Q.combo); this.say(Q.combo > 2 ? 'whoosh' : 'tick', .9 + Math.min(Q.combo, 6) * .08); },
  helixCam(Q, dt) { const want = Math.min(Q.cam, Math.max(-Q.next * GAP, Q.y - .2)); Q.cam += (want - Q.cam) * (1 - Math.exp(-dt * 9)); if (Q.y < Q.cam - 1.4) Q.cam = Q.y + 1.4; },

  // ---- çizim
  helixPlace() { const { W, H } = this, s = Math.min(H / 10.8, W / 6.4); return { s, x: W / 2, base: H * .50 }; },
  helixPoint(y) { if (this.deep_) return this.view.scene.point(0, y, this.W, this.H); const P = this.helixPlace(); return { x: P.x, y: P.base - (y - this.helix_.cam) * P.s }; },
  helixDraw(x, dt = .016) { const Q = this.helix_ ||= this.helixStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, V: this.helixPlace(), W, H, t: this.clock, dt }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.helixFlat(x, Q); x.restore(); },
  helixFlat(x, Q) {
    const { W, H } = this, { s } = this.helixPlace(), g = x.createLinearGradient(0, 0, 0, H), T = .30; g.addColorStop(0, '#2a7fb8'); g.addColorStop(1, '#0d3a63'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = '#e9ddc6'; x.fillRect(W / 2 - CORE * s, 0, CORE * 2 * s, H);
    for (const f of [...Q.floors].reverse()) { if (f.gone) continue; const p = this.helixPoint(-f.no * GAP); if (p.y < -s * 2 || p.y > H + s * 2) continue; const e = p.y + OUT * T * s * -1, n = 60; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = a + TAU / n + .01, m = a + Math.PI / n, k = under({ ...f, gaps: f.gaps.map(([c, w]) => [c, w + FEET]) }, m); if (k === 'bos') continue; const q = a => [W / 2 + Math.sin(a + Q.rot) * OUT * s, e + Math.cos(a + Q.rot) * OUT * T * s]; x.fillStyle = k === 'kizgin' ? '#ff4d2e' : i % 2 ? '#39c3a4' : '#33b598'; x.beginPath(); x.moveTo(W / 2, e); x.lineTo(...q(a)); x.lineTo(...q(b)); x.fill(); } }
    const y = -Q.floors.length * GAP, z = this.helixPoint(y); x.fillStyle = '#ffd23a'; x.beginPath(); x.ellipse(W / 2, z.y - OUT * T * s, OUT * 1.2 * s, OUT * 1.2 * T * s, 0, 0, TAU); x.fill(); const p = this.helixPoint(Q.y), k = s * 1.7; if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), p.x - k / 2, p.y - k * (1 - Q.squash * .12), k, k * (1 - Q.squash * .12)); else { x.fillStyle = INK; x.beginPath(); x.arc(p.x, p.y - s * .6, s * .6, 0, TAU); x.fill(); }
  },
});
