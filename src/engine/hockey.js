// Hava hokeyi: masada kayan diski tokmağınla karşı kaleye at. Robota karşı, iki diskle ya da iki kişi aynı ekranda. Beş gol maçı bitirir.
import { T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c1430', LIGHT = ['#8cc4ff', '#ff9aaa'];
export const TEAM = ['#1e7bff', '#ff3d5a'];
GAMES.push({ id: 'hockey', icon: 'hokey', art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun'], load: () => import('./hockey3d.js').then(m => m.open()), modes: [{ id: 'kolay', stars: [2, 4, 5] }, { id: 'zor', stars: [1, 3, 5] }, { id: 'cift', stars: [2, 4, 5] }, { id: 'iki', stars: [1, 3, 5] }] });
SPRITES.push('hokey');
// Uzunluk birimi masanın enidir: u kendi kalemizden karşı kaleye, v bir kenardan ötekine 0–1.
// speed diskin en yüksek hızı; bot robotun beklerken, hit vururken hızı, aim nişandaki yanılması, late diski kaç saniyede bir gördüğü, bank kenardan sektirme payı, both iki diskli oyun.
export const PUCK = .062, MALLET = .092, MOUTH = .27;
const WINS = 5, STEPS = 4;
const RULES = { kolay: { speed: 1.6, bot: .3, hit: .95, aim: .2, late: .4, bank: .15 }, zor: { speed: 2.5, bot: .5, hit: 1.6, aim: .16, late: .24, bank: .45 }, cift: { speed: 1.4, bot: .4, hit: .9, aim: .17, late: .35, bank: .3, both: true }, iki: { speed: 1.9 } };

Object.assign(Game.prototype, {
  hockeyPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.45, y0 = tall ? U * (slim ? .56 : .48) : H * .235, w = W * (tall ? .85 : .78), h = H * (tall ? this.touch ? .855 : .80 : this.touch ? .865 : .80) - y0, S = tall ? Math.min(w, h / 1.25) : h, L = Math.min((tall ? h : w) / S, 1.95), X = tall ? W / 2 - S / 2 : W * .46 - S * L / 2, Y = tall ? y0 + (h - S * L) / 2 : y0;
    const P = { S, L, tall, x: X, y: Y, w: tall ? S : S * L, h: tall ? S * L : S, at: (u, v) => tall ? { x: X + v * S, y: Y + (L - u) * S } : { x: X + u * S, y: Y + v * S }, from: (x, y) => tall ? { u: L - (y - Y) / S, v: (x - X) / S } : { u: (x - X) / S, v: (y - Y) / S }, chips: tall ? { x: W / 2, y: U * (slim ? .44 : .36), h: U * .07 } : { x: W * .44, y: H * .115 } }, scene = this.view?.scene;
    // Üç boyutlu sahnede masanın noktaları kameranın gördüğü yerdedir.
    if (scene?.see) { scene.build(P, W, H, !this.touch); P.at = (u, v) => scene.see(u, v); P.from = (X, Y) => scene.from(X, Y); } return P;
  },
  // Disk, golü yiyenin önüne konur.
  hockeyServe(p, side) { const { L } = this.hockeyPlace(); Object.assign(p, { u: L / 2 + (side ? .3 : -.3), v: .5, vu: 0, vv: 0, wait: .9, slow: 0, stay: 0, trail: [] }); },
  hockey(dt, hands) {
    this.stars = this.mode.stars; const P = this.hockeyPlace(), { L } = P, R = RULES[this.mode.id], solo = this.mode.id !== 'iki';
    if (!this.hockey_) {
      this.hockey_ = { L, wins: [0, 0], end: 0, pucks: [], bot: { off: 0, next: 0 }, glow: [0, 0], mallets: [0, 1].map(i => ({ u: i ? L - .25 : .25, v: .5, vu: 0, vv: 0, hit: 0 })) };
      for (const side of R.both ? [0, 1] : [0]) { const p = {}; this.hockeyServe(p, side); this.hockey_.pucks.push(p); }
    }
    const Q = this.hockey_; if (Q.L !== L) { for (const o of [...Q.pucks, ...Q.mallets]) { o.u *= L / Q.L; o.trail = []; } Q.L = L; }
    Q.glow = Q.glow.map(g => Math.max(0, g - dt)); for (const m of Q.mallets) m.hit = Math.max(0, m.hit - dt * 4);
    if (Q.end > 0) { if ((Q.end -= dt) <= 0) { Q.end = .001; this.finish(); } return; }
    const pts = hands.map(h => P.from(h.c.x, h.c.y)), goals = [null, null], near = (m, a) => a.sort((p, q) => Math.hypot(p.u - m.u, p.v - m.v) - Math.hypot(q.u - m.u, q.v - m.v))[0] || null;
    // İki kişide her el masanın kendi yarısındaki tokmağı tutar.
    for (const i of solo ? [0] : [0, 1]) {
      const m = Q.mallets[i], k = this.pushed && (solo ? { x: this.pushed[0].x + this.pushed[1].x, y: this.pushed[0].y + this.pushed[1].y } : this.pushed[i]);
      if (k && (k.x || k.y)) { const l = Math.hypot(k.x, k.y), v = 1.5 * dt * 3; goals[i] = { u: m.u + (P.tall ? -k.y : k.x) / l * v, v: m.v + (P.tall ? k.x : k.y) / l * v, cap: 1.5 }; } else goals[i] = near(m, solo ? pts : pts.filter(p => p.u > L / 2 === !!i));
    }
    if (solo) goals[1] = this.hockeyBot(dt, R);
    Q.mallets.forEach((m, i) => {
      const g = goals[i], lo = i ? L / 2 + MALLET * .6 : MALLET, hi = i ? L - MALLET : L / 2 - MALLET * .6; if (!g) { m.vu = m.vv = 0; return; }
      let du = clamp(g.u, lo, hi) - m.u, dv = clamp(g.v, MALLET, 1 - MALLET) - m.v; const k = g.cap ? 1 : 1 - Math.exp(-dt * 28), d = Math.hypot(du, dv) * k, cap = (g.cap || 7) * dt, s = k * (d > cap ? cap / d : 1); du *= s; dv *= s;
      // Tokmak yolu adım adım alır, hızlı vuruş diskin içinden geçmez.
      m.vu = du / dt; m.vv = dv / dt;
    });
    for (let s = 0, h = dt / STEPS; s < STEPS; s++) { for (const m of Q.mallets) { m.u += m.vu * h; m.v += m.vv * h; } for (const p of Q.pucks) this.hockeySlide(p, h, R); if (Q.pucks.length > 1) this.hockeyClash(...Q.pucks); if (Q.end) break; }
    for (const p of Q.pucks) {
      if (p.wait > 0) { p.wait -= dt; continue; } p.trail.push({ u: p.u, v: p.v }); if (p.trail.length > 9) p.trail.shift();
      // Köşede duran disk ortaya doğru kayar. Aynı yarıda çok kalan diske kimse vurmuyor demektir, karşıya geçer; böylece maç hep biter.
      const far = p.u > L / 2; p.slow = Math.hypot(p.vu, p.vv) < .06 ? p.slow + dt : 0; p.stay = far === p.far ? p.stay + dt : 0; p.far = far; const away = p.stay > 12;
      if (away || p.slow > 4) { const u = L * (far !== away ? .7 : .3) - p.u, v = .5 + (away ? Math.random() * .8 - .4 : 0) - p.v, l = Math.hypot(u, v) || 1, k = away ? .7 : .35; p.slow = 0; if (away) p.stay = 0; p.vu = u / l * k; p.vv = v / l * k; }
    }
  },
  hockeyClash(a, b) {
    if (a.wait > 0 || b.wait > 0) return; const dx = b.u - a.u, dy = b.v - a.v, d = Math.hypot(dx, dy) || 1e-6; if (d >= PUCK * 2) return; const x = dx / d, y = dy / d, o = PUCK - d / 2, r = (a.vu - b.vu) * x + (a.vv - b.vv) * y; a.u -= x * o; a.v -= y * o; b.u += x * o; b.v += y * o;
    // Birbirini iten diskler masanın dışına çıkmaz.
    for (const p of [a, b]) { p.v = clamp(p.v, PUCK, 1 - PUCK); if (Math.abs(p.v - .5) >= MOUTH - PUCK * .6) p.u = clamp(p.u, PUCK, this.hockey_.L - PUCK); }
    if (r > 0) { a.vu -= r * x; a.vv -= r * y; b.vu += r * x; b.vv += r * y; this.say('puck'); }
  },
  hockeySlide(p, h, R) {
    if (p.wait > 0) return; const Q = this.hockey_, L = Q.L, r = PUCK, f = Math.exp(-h * .3); p.vu *= f; p.vv *= f; p.u += p.vu * h; p.v += p.vv * h;
    Q.mallets.forEach((m, i) => {
      const dx = p.u - m.u, dy = p.v - m.v, d = Math.hypot(dx, dy), D = r + MALLET; if (d >= D) return; const x = d > 1e-6 ? dx / d : i ? -1 : 1, y = d > 1e-6 ? dy / d : 0; p.u = m.u + x * D; p.v = m.v + y * D;
      const w = (p.vu - m.vu) * x + (p.vv - m.vv) * y; if (w < 0) { p.vu -= 1.9 * w * x; p.vv -= 1.9 * w * y; if (!m.hit) { const at = this.hockeyPlace().at(m.u + x * MALLET, m.v + y * MALLET); this.burst(at.x, at.y, LIGHT[i], 6, .4); this.say('puck'); } m.hit = 1; }
    });
    const V = Math.hypot(p.vu, p.vv); if (V > R.speed) { p.vu *= R.speed / V; p.vv *= R.speed / V; }
    const open = Math.abs(p.v - .5) < MOUTH - r * .6, wall = (k, lo, hi, s) => { if (p[k] < lo) { p[k] = lo; if (p[s] < 0) p[s] *= -.92; else return; } else if (p[k] > hi) { p[k] = hi; if (p[s] > 0) p[s] *= -.92; else return; } else return; if (V > .4) this.say('puck', 1.3); };
    if (p.u < 0 || p.u > L) wall('v', .5 - MOUTH + r, .5 + MOUTH - r, 'vv'); else wall('v', r, 1 - r, 'vv'); if (!open && p.u >= 0 && p.u <= L) wall('u', r, L - r, 'vu');
    // Duvarla tokmak arasında sıkışan disk yerinde kalır, tokmak geri çekilir.
    for (const m of Q.mallets) { const dx = m.u - p.u, dy = m.v - p.v, d = Math.hypot(dx, dy), D = r + MALLET; if (d < D - 1e-6 && d > 1e-6) { m.u = p.u + dx / d * D; m.v = p.v + dy / d * D; } }
    if (p.u < -r * .7 || p.u > L + r * .7) this.hockeyGoal(p, p.u > 0 ? 0 : 1);
  },
  hockeyGoal(p, who) {
    if (this.hockey_.end) return; const Q = this.hockey_, solo = this.mode.id !== 'iki', at = this.hockeyPlace().at(who ? .12 : Q.L - .12, .5); Q.wins[who]++; Q.glow[1 - who] = 1; this.hockeyServe(p, 1 - who);
    if (solo && !who) { this.gain(1, at.x, at.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); } else if (solo) this.series = 0; else this.score = Math.max(...Q.wins);
    if (!solo || !who) { this.burst(at.x, at.y, TEAM[who], 26, 1.1); this.say('star'); } else this.say('miss', .7);
    if (Q.wins[who] >= WINS) { Q.end = 1.8; if (!solo || !who) this.confetti(); }
  },
  // Robot: disk kendi yarısındaysa arkasına geçip vurur, değilse kalesinin önünde bekler. Hızı ve nişanı sınırlıdır, yani geçilebilir.
  hockeyBot(dt, R) {
    const Q = this.hockey_, L = Q.L, m = Q.mallets[1], B = Q.bot; if ((B.next -= dt) <= 0) { B.next = .5 + Math.random() * .5; B.off = (Math.random() * 2 - 1) * R.aim; B.bank = Math.random() < R.bank ? Math.random() < .5 ? -1 : 1 : 0; }
    if ((B.look = (B.look || 0) - dt) <= 0) { B.look = R.late; const q = Q.pucks.filter(q => !(q.wait > .3)).sort((a, b) => b.u + b.vu * .4 - a.u - a.vu * .4)[0]; B.seen = q && { ...q }; }
    const p = B.seen; if (!p) return { u: L - .25, v: .5, cap: R.bot };
    if (p.u > L / 2 && p.u > m.u - .02) return { u: L - MALLET, v: p.v + (p.v > .5 ? -.2 : .2), cap: R.hit };
    if (p.u > L / 2 && p.vu < .8) { const v = .5 + B.off + (B.bank || 0), d = Math.hypot(p.u, v - p.v); return { u: p.u + p.u / d * .05, v: p.v - (v - p.v) / d * .06 + B.off * .3, cap: R.hit }; }
    return { u: L - .24, v: .5 + (p.v - .5) * .6 + B.off, cap: R.bot };
  },
  hockeyDraw(x) {
    const Q = this.hockey_; if (!Q || this.over) return; const { U } = this, P = this.hockeyPlace(), { S, L, at } = P, lw = S * .012, scene = this.view?.scene, cam = !this.touch, now = performance.now(), dt = Math.min(.1, (now - (this.hockeyLast || now)) / 1000); this.hockeyLast = now;
    const line = (a, b) => { x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }, dot = (p, r, c, s, w = lw) => { x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w; x.stroke(); } };
    x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { const art = scene.render({ P, Q, W: this.W, H: this.H, cam, duo: this.mode.id === 'iki', t: this.clock, dt }); x.globalAlpha = cam ? .8 : 1; x.drawImage(art, 0, 0, this.W, this.H); x.globalAlpha = 1; } else this.hockeyFlat(x, { Q, P, line, dot, lw });
    // Golü atılan taraf parlarken yazı çıkar; üstte iki tarafın gol sayısı durur.
    for (const i of [0, 1]) {
      const on = Q.glow[1 - i] > 0, w = U * .2, h = U * .115 * (on ? 1.12 : 1), cx = P.chips.x + (i ? 1 : -1) * U * .115, Y = P.chips.y, bot = i && this.mode.id !== 'iki', f = cx + (i ? 1 : -1) * w * .24; x.beginPath(); x.roundRect(cx - w / 2, Y - h / 2, w, h, h / 2); x.fillStyle = TEAM[i]; x.fill(); x.strokeStyle = on ? '#fff' : INK; x.lineWidth = U * .008; x.stroke();
      const art = bot && sticker(Q.glow[0] > 0 ? 'robot-sevinc' : Q.glow[1] > 0 ? 'robot-uzgun' : 'robot-merhaba'); if (art) x.drawImage(art, f - h * .62, Y - h * .66, h * 1.24, h * 1.24); else if (bot) { x.strokeStyle = INK; x.lineWidth = U * .006; line({ x: f, y: Y - h * .3 }, { x: f, y: Y - h * .62 }); dot({ x: f, y: Y - h * .66 }, h * .09, '#ffcb2e', INK, U * .005); x.beginPath(); x.roundRect(f - h * .3, Y - h * .28, h * .6, h * .56, h * .12); x.fillStyle = '#fff'; x.fill(); x.stroke(); } else dot({ x: f, y: Y }, h * .32, '#ffe0b8', INK, U * .006);
      if (!art) { for (const s of [-1, 1]) dot({ x: f + s * h * .12, y: Y - h * .05 }, h * .05, INK); x.strokeStyle = INK; x.lineWidth = U * .005; x.beginPath(); x.arc(f, Y + h * .04, h * .13, .3, Math.PI - .3); x.stroke(); }
      x.font = `800 ${h * .8}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(Q.wins[i], cx - (i ? 1 : -1) * w * .2, Y + h * .05);
    }
    const g = Math.max(...Q.glow); if (g > 0) { const c = at(L / 2, .5), t = T.goal; x.font = `800 ${Math.min(S * .24, P.w * .22)}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = Math.min(1, g * 3); x.strokeStyle = INK; x.lineWidth = S * .04; x.strokeText(t, c.x, c.y); x.fillStyle = '#ffcb2e'; x.fillText(t, c.x, c.y); }
    x.restore();
  },
  // Sahne açılamazsa düz çizim.
  hockeyFlat(x, { Q, P, line, dot, lw }) {
    const { S, L, at } = P;
    const m = S * .035;
    x.fillStyle = '#0005'; x.beginPath(); x.roundRect(P.x - m, P.y - m + S * .03, P.w + m * 2, P.h + m * 2, S * .09); x.fill();
    // Kamerada masa biraz saydamdır, oyuncu elini görür.
    x.globalAlpha = this.touch ? 1 : .8; x.fillStyle = '#f1f8ff'; x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, S * .06); x.fill(); x.globalAlpha = 1;
    for (const i of [0, 1]) { const a = at(i ? L / 2 : 0, 0), b = at(i ? L : L / 2, 1); x.fillStyle = TEAM[i] + '16'; x.fillRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(a.x - b.x), Math.abs(a.y - b.y)); }
    x.strokeStyle = '#ff5a7a90'; x.lineWidth = lw; line(at(L / 2, .02), at(L / 2, .98)); dot(at(L / 2, .5), S * .16, null, '#ff5a7a90'); dot(at(L / 2, .5), S * .02, '#ff5a7a');
    for (const i of [0, 1]) { const c = at(i ? L : 0, .5), t = P.tall ? (i ? 0 : Math.PI) : (i ? Math.PI / 2 : -Math.PI / 2); x.strokeStyle = TEAM[i] + '80'; x.lineWidth = lw; x.beginPath(); x.arc(c.x, c.y, S * .3, t, t + Math.PI); x.stroke(); }
    x.strokeStyle = INK; x.lineWidth = m * 1.5; x.beginPath(); x.roundRect(P.x - m * .5, P.y - m * .5, P.w + m, P.h + m, S * .08); x.stroke(); x.strokeStyle = '#ffcb2e'; x.lineWidth = m * .8; x.stroke();
    for (const i of [0, 1]) { const e = (i ? L : 0) + (i ? m : -m) / S * .5, g = Q.glow[i]; x.lineCap = 'butt'; for (const [c, w, k] of [[INK, m * 1.9, MOUTH + .012], [g > 0 && Math.sin(g * 25) > 0 ? '#fff' : TEAM[i], m * 1.3, MOUTH]]) { x.strokeStyle = c; x.lineWidth = w; line(at(e, .5 - k), at(e, .5 + k)); } x.lineCap = 'round'; }
    for (const p of Q.pucks) {
      const wait = Math.max(0, p.wait), k = wait > 0 ? clamp((.9 - wait) * 4, 0, 1) : 1, o = at(p.u, p.v), r = S * PUCK * k; if (r < 1) continue;
      p.trail.forEach((q, i) => { x.globalAlpha = i / p.trail.length * .3; dot(at(q.u, q.v), r * (.4 + .5 * i / p.trail.length), '#ffb300'); }); x.globalAlpha = 1;
      dot({ x: o.x, y: o.y + r * .18 }, r, '#0004'); dot(o, r * .94, '#ffcb2e', INK, r * .14); dot(o, r * .68, '#ffe27a');
      // Diskin gözleri gittiği yöne bakar.
      const a = at(p.u + p.vu, p.v + p.vv), l = Math.hypot(a.x - o.x, a.y - o.y) || 1, q = Math.min(1, l / S * 3) * r * .12; for (const s of [-1, 1]) { dot({ x: o.x + s * r * .27, y: o.y - r * .08 }, r * .23, '#fff'); dot({ x: o.x + s * r * .27 + (a.x - o.x) / l * q, y: o.y - r * .08 + (a.y - o.y) / l * q }, r * .12, INK); }
    }
    Q.mallets.forEach((o, i) => { const c = at(o.u, o.v), r = S * MALLET * (1 + .08 * o.hit); dot({ x: c.x, y: c.y + r * .16 }, r, '#0004'); dot(c, r * .95, TEAM[i], INK, r * .09); dot(c, r * .7, LIGHT[i] + '70'); dot({ x: c.x, y: c.y - r * .06 }, r * .46, TEAM[i], INK, r * .08); dot({ x: c.x - r * .14, y: c.y - r * .22 }, r * .13, '#ffffffc0'); });
  },
});
