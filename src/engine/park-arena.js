// Şişme parkur'un çevrimiçi halkası: 40 ve daha çok robot aynı parkurda. Kurallar net/lap.js içinde; bağlantı, adlar, sıralama, harita ve turbo düğmesi snake-arena.js ile ortaktır.
// Görüntü tek kişilik oyunundur: gelen bilgi her karede park_ içine yazılır, park3d.js ya da düz çizim onu gösterir.
import { Game, hasSprite, sprite } from './games.js';
import { boardText } from './checkers.js';
import { KITS } from './snake-arena.js';
import { apart, EDGE, lay, OPEN, PITCH, PRIZE, ring, run, SLOT } from '../net/lap.js';
import { arm, ball, DISC, FIST, fist, GAP, gap, HALF, KINDS, MOB, POLES, post, PULL, RAFT, raft } from '../net/hurdles.js';
import { D } from '../net/field.js';
import { fill, T } from '../i18n/oyun.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TONES = ['#ff4b4b', '#ffae1f', '#4a7dff', '#a55bff', '#ff6fb1', '#3fbf5a', '#ff7a2e', '#5cc9ff', '#e8d23a'];
KITS.park = { keep: 'lapKeep', fix: 'lapFix', hear: 'lapHear', see: 'lapSee', at: 'lapAt', land: 'lapLand', spot: p => ring(p.x, p.y), free: true, high: true, worn: true };
const body = () => ({ x: 0, n: 0, y: 0, vx: 0, vn: 0, step: 0, down: 0, inv: 0, wet: 0, done: 0, fell: false });
Object.assign(Game.prototype, {
  lapKeep(A) { const M = A.me; return M ? { ...(M.state === 'yuru' && { x: M.x, y: M.y }), m: M.n, got: A.got || 0, falls: A.falls || 0 } : {}; },
  lapStart() { return { vast: true, level: 0, t: 0, win: 0, wait: 0, fell: 0, course: [], end: 1e9, me: body(), foes: [], cells: [], slots: null, all: new Map(), free: Array.from({ length: MOB }, (_, i) => i) }; },
  // A.clk: sunucunun saati, saniye. Engellerin yeri yalnızca buna bağlıdır.
  lapHear(A, m) {
    if (m.kind === 'hello') { A.track = lay(m.seed); A.gone = new Set(m.away); A.clk = m.clock; A.tick = m.clock & 65535; A.zero = null; A.round = null; return; } if (m.kind !== 'step' || !A.track) return; A.clk += (m.ms - A.tick) & 65535; A.tick = m.ms; if (A.zero == null) A.zero = A.clk / 1000;
    for (const g of m.gone) { A.gone.add(g.no); if (g.by === A.id && this.park_?.me && !A.took?.has(g.no)) this.lapPick(A, g.no); } for (const i of m.back) { A.gone.delete(i); A.took?.delete(i); }
    A.heat = m.heat; if (A.round != null && m.round !== A.round) { A.podium = m.podium.filter(i => i < 255).map(i => ({ id: i, bot: !A.map.some(p => p.id === i && !p.bot) })); A.cheer = 6; const at = m.podium.indexOf(A.id); A.place = at < 0 ? A.was : at + 1; } A.round = m.round; A.was = m.rank;
  },
  lapPick(A, i) { const c = A.track.cells[i], p = this.parkPoint(c.x, this.lapFar(-c.y), .8); (A.took ||= new Set()).add(i); this.burst(p.x, p.y, '#4dffa0', 7, .5); this.say('catch'); },
  lapNow(A) { return A.zero == null ? 0 : A.zero + performance.now() / 1000 - (A.lead ?? performance.now() / 1000); },
  // Halkadaki bir yerin, kendi robotumuza en yakın düz karşılığı.
  lapFar(n) { const N = -(this.arena_?.me?.y ?? 0); return N + apart(n, N); },
  // Kendi robotumuz hemen koşar; sunucudaki yeri kısa süre önceki yerimizle karşılaştırılır, arası açıldıysa yavaşça oraya kaydırılır.
  lapFix(A, p) {
    const M = A.me, state = p.down ? 'dustu' : 'yuru', q = { x: p.x, y: M ? M.y + apart(p.y, M.y) : p.y }; if (!M || M.fix || M.state !== state) { A.me = { id: A.id, ...q, h: p.h, n: p.n, vx: 0, vy: 0, hv: 0, ang: p.ang, aim: M?.aim ?? null, rest: 0, dash: 0, down: 0, inv: p.soft ? 1.5 : 0, soft: p.soft, state, walk: M?.walk || 0, path: [] }; return; }
    M.soft = p.soft; M.n = p.n; if (p.down) return; if (p.tumble && !M.down) { M.down = .5; M.dash = 0; A.bang = true; } A.off3 = M.h < -.6 && p.h > -.2 ? (A.off3 || 0) + 1 : 0; const best = [M, ...M.path].reduce((b, o) => D(o, q) < D(b, q) ? o : b), e = { x: q.x - best.x, y: q.y - best.y }; if (Math.hypot(e.x, e.y) > 4 || A.off3 > 5) { Object.assign(M, q, { h: p.h, hv: 0, vx: 0, vy: 0, path: [] }); A.off3 = 0; return; }
    for (const o of [M, ...M.path]) { o.x += e.x * .16; o.y += e.y * .16; }
  },
  lap(dt, hands) {
    this.stars = this.mode.stars; const A = this.arena_ || this.arenaOpen(), Q = this.park_?.vast ? this.park_ : this.park_ = this.lapStart(); A.t += dt; A.happy += dt; A.seen = performance.now(); if (!A.me) return;
    if (this.ending > 0 || this.caught_) { this.arenaRest = true; A.dir = null; } this.arenaAim(A, this.arenaTurbo(A, hands)); A.link.step(dt, A.dir ?? null, performance.now(), A.turbo); const M = A.me, h = Math.min(dt, .1), t = this.lapNow(A); M.aim = A.dir ?? null; M.turbo = A.turbo;
    if (M.state === 'yuru' && A.track) { M.leap = M.bang = false; run(A.track, M, t, h); if (M.leap) this.say('whoosh', .7); if (M.bang) A.bang = true; M.path.unshift({ x: M.x, y: M.y, t: A.t }); while (M.path.length && A.t - M.path.at(-1).t > .6) M.path.pop(); } else { M.hv -= PULL * h; M.h = Math.max(-9, M.h + M.hv * h); }
    if (A.bang) { A.bang = false; this.shake = .22; this.say('bonk'); this.series = 0; } this.lapShow(A, Q, h, t);
    if (A.gain) { const at = this.lapSee(M, 1); this.series += A.gain; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(A.gain, at.x, at.y); if (A.gain > 1) this.say('star', .8); A.gain = 0; }
    if (A.fell) { A.fell = false; A.hurt = 0; Q.fell++; this.say('splash'); this.series = 0; this.lose(1.3); } if (A.hurt != null && (A.hurt += dt) > 1.5) A.hurt = null;
    if (A.cheer > 0) { if (A.cheer === 6) { this.say(A.place <= 3 ? 'cheer' : 'level'); if (A.place <= 3) this.confetti(); if (A.place <= 10 && !this.over) this.banner = { t: `${A.place}. +${PRIZE[A.place - 1]}`, at: this.clock }; } A.cheer -= dt; }
  },
  // Gelen bilgiyi tek kişilik oyunun anladığı biçime çevirir. foes: her robot, görünür kaldıkça aynı sırada kalır.
  lapShow(A, Q, h, t) {
    const M = A.me, me = Q.me; Q.t = t; if (A.track && Q.track !== A.track) { Q.track = A.track; Q.slots = A.track.slots; Q.course = A.track.slots; } M.walk = (M.walk || 0) + Math.hypot(M.vx, M.vy) * h; Object.assign(me, { x: M.x, n: -M.y, y: M.h, vx: M.vx, vn: -M.vy, step: M.walk, down: M.down, inv: M.soft && A.dir != null ? 1 : 0, wet: M.state === 'yuru' ? 0 : 1, fell: M.state !== 'yuru' });
    const live = new Set(), others = this.arenaOthers(A).map(p => ({ ...p, n: this.lapFar(-p.y) })).filter(p => p.n - me.n > -9 && p.n - me.n < 60).sort((a, b) => Math.abs(a.n - me.n) - Math.abs(b.n - me.n)).slice(0, MOB); for (const p of others) live.add(p.id);
    for (const [id, b] of Q.all) if (!live.has(id)) { Q.all.delete(id); Q.free.push(b.spot); Object.assign(b, { n: me.n - 60, y: -9, gone: true }); }
    for (const p of others) { let b = Q.all.get(p.id); if (!b) { b = Q.foes[Q.free[0]]; const spot = Q.free.shift(); while (Q.foes.length <= spot) Q.foes.push({ ...body(), n: me.n - 60, y: -9 }); b = Q.foes[spot]; Object.assign(b, body(), { spot, x: p.x, n: p.n, y: p.h, gone: false, face3: undefined, wave: p.down }); Q.all.set(p.id, b); } const k = Math.max(h, .001), vx = clamp((p.x - b.x) / k, -14, 14), vn = clamp((p.n - b.n) / k, -14, 14); b.vx += (vx - b.vx) * .25; b.vn += (vn - b.vn) * .25; b.step += Math.hypot(b.vx, b.vn) * h; b.down = p.tumble ? Math.max(.1, (b.down || .75) - h) : 0; Object.assign(b, { id: p.id, look: p.look, x: p.x, n: p.n, y: p.h, wet: p.down ? 1 : 0 }); }
    Q.cells = []; if (A.track) for (const c of A.track.cells) { if (A.gone.has(c.no) || A.took?.has(c.no)) continue; const n = this.lapFar(-c.y); if (n < me.n - 7 || n > me.n + 60) continue; if (M.state === 'yuru' && M.h > -.1 && Math.hypot(c.x - me.x, n - me.n) < .8) { this.lapPick(A, c.no); continue; } Q.cells.push({ x: c.x, n }); }
  },
  lapSee(o, up = 0) { const mine = o.id === this.arena_.id && o === this.arena_.me; const n = mine ? -o.y : this.lapFar(-o.y), q = this.parkPoint(o.x, n, (up ? 2.35 : 0) + Math.max(-2, o.h || 0)); q.behind = n < this.park_.look?.n - 6; return q; },
  lapAt(p) { const M = this.arena_.me, s = this.deep_ && this.view.scene.spot3?.(p, this.W, this.H); if (s) return { x: s.x, y: -s.n }; const me = this.parkPoint(M.x, -M.y, 0); return { x: M.x + (p.x - me.x) / me.s, y: M.y + (p.y - me.y) / me.s * 2 }; },
  lapLand() { return this.lapLand_ ||= { w: 100, h: 100, ox: 50, oy: 50, dot: '#20243ab0', color: '#25a9c8d8', places: [], draw: (x, X, Y, w) => { x.beginPath(); x.arc(X + w / 2, Y + w / 2, w * .38, 0, Math.PI * 2); x.lineWidth = w * .17; x.strokeStyle = '#ffb3d2'; x.stroke(); }, tone: (id, me) => me ? '#ffd21f' : TONES[id % 9] }; },
  // Çizimden önce: oyun daha başlamadan bağlantı kurulur ve ilk durum gösterilir. false: gösterecek bir şey yok.
  lapReady() {
    if (this.over && !this.arena_) return !!this.park_?.slots; const A = this.arena_ || this.arenaOpen(), Q = this.park_?.vast ? this.park_ : this.park_ = this.lapStart(); if (this.over) { this.arenaShut(A); this.arena_ = null; return !!Q.slots; }
    const now = performance.now(); A.seen = now; if (!A.t && !A.link.field) A.link.step(0, null, now); if (!A.me || !A.track) return false; if (!Q.slots || !A.t) this.lapShow(A, Q, .02, this.lapNow(A)); return true;
  },
  lapOver(x) {
    const A = this.arena_, M = A.me; if (!M || this.caught_) return; const P = this.snakePlace(), Q = this.park_, others = this.arenaOthers(A).filter(p => !p.down && Q.all.has(p.id)); x.save(); this.arenaTags(x, M.state === 'yuru' ? [...others, M] : others, P); if (this.kol && A.dir != null && A.hurt == null) this.arenaArrow(x, A, P); this.arenaBoard(x, A, P); if (this.touch) this.arenaButton(x, A); const s = this.lapWord(); const pen = s && this.arenaPen(x, A.hurt == null && A.cheer > 0 && A.podium?.[0]); if (pen) boardText(pen, s, P.text, A.hurt != null ? '#ffd0d6' : '#fff'); x.restore();
  },
  // Üç boyut açılamazsa: aynı halka düz şekillerle, uzaktan yakına.
  lapFlat(x, Q) {
    const { W, H } = this, L = Q.look, t = Q.t, P = (a, n, u = 0) => this.parkPoint(a, n, u), near = L.n - 7, far = L.n + 46, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd8f5'); g.addColorStop(.2, '#d8f3fb'); g.addColorStop(.21, '#1b9fc0'); g.addColorStop(1, '#0d6f9c'); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    const quad = (x0, x1, n0, n1, c) => { n0 = Math.max(n0, near); if (n1 <= n0) return; x.fillStyle = c; x.beginPath(); for (const [a, n] of [[x0, n0], [x1, n0], [x1, n1], [x0, n1]]) { const p = P(a, n); x.lineTo(p.x, p.y); } x.fill(); }, wall = (x0, x1, n, up, c) => { const a = P(x0, n), b = P(x1, n), h = a.s * up; x.fillStyle = c; x.fillRect(a.x, a.y - h, b.x - a.x, h); }, dot = (a, n, u, r, c) => { const p = P(a, n, u); x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, r * p.s, 0, TAU); x.fill(); }, list = [], put = (n, f) => { if (n > near && n < far) list.push([n, f]); };
    (Q.slots || []).forEach((row, s) => {
      const base = this.lapFar(s * SLOT + SLOT / 2) - SLOT / 2; if (base > far || base + SLOT < near) return; quad(-EDGE, EDGE, base, base + OPEN, s ? '#ff8fb8' : '#ffffff'); row.forEach((o, i) => {
        const X = (i - 1) * PITCH, n = base + o.n, m = n + o.L / 2, k = o.kind; quad(X - HALF, X + HALF, base + OPEN, n, '#ff8fb8'); quad(X - HALF, X + HALF, n + o.L, base + SLOT, '#ff8fb8'); if (!KINDS[k].sea) quad(X - HALF, X + HALF, n, n + o.L, '#ffd45e'); if (k === 'sal') for (const j of [0, 1]) { const c = X + raft(o, j, t); quad(c - RAFT, c + RAFT, n + j * o.L / 2, n + (j + 1) * o.L / 2, '#7be0c3'); }
        if (k === 'disk') { x.fillStyle = '#7be0c3'; x.beginPath(); for (let q = 0; q < 28; q++) { const p = P(X + DISC * Math.cos(q / 28 * TAU), Math.max(near, m + DISC * Math.sin(q / 28 * TAU))); x.lineTo(p.x, p.y); } x.fill(); } if (k === 'cark') put(m, () => { const a = arm(o, t), e = [1, -1].map(q => P(X + q * 4.3 * Math.cos(a), Math.max(near, m + q * 4.3 * Math.sin(a)), .6)); x.strokeStyle = '#e5484d'; x.lineCap = 'round'; x.lineWidth = P(X, m, .6).s * .45; x.beginPath(); for (const p of e) x.lineTo(p.x, p.y); x.stroke(); });
        if (k === 'sarkac') for (const j of [0, 1]) put(n + 2.5 + j * 4, () => dot(X + ball(o, j, t), n + 2.5 + j * 4, 1, 1, '#7a4be0')); if (k === 'duvar') put(m, () => { const c = gap(o, t); wall(X - HALF, X + c - GAP, m, 1.9, '#3f8cff'); wall(X + c + GAP, X + HALF, m, 1.9, '#3f8cff'); }); if (k === 'direk') put(m, () => POLES.forEach((c, j) => wall(X + c - 1, X + c + 1, m, 1.9 * post(o, j, t), '#ff7a45'))); if (k === 'yumruk') for (const j of [0, 1]) put(n + 2.2 + j * 3.6, () => { const q = j ? -1 : 1; dot(X + q * (HALF - FIST * fist(o, j, t)) + q * .6, n + 2.2 + j * 3.6, .8, .7, '#e5484d'); });
      });
    });
    for (const c of Q.cells) put(c.n, () => { const p = P(c.x, c.n, .7), s = p.s * .8; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - s / 2, p.y - s / 2, s, s); }); for (const b of [Q.me, ...Q.foes]) if (b.y > -4) put(b.n, () => { const p = P(b.x, b.n, b.y), s = p.s * 1.9; if (b !== Q.me) dot(b.x, b.n, b.y + .1, .5, TONES[b.id % 9]); if (hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), p.x - s / 2, p.y - s, s, s); }); list.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
  },
  lapWord() {
    const A = this.arena_, w = T.lap, a = T.arena; if (A.hurt != null) return this.lives > 0 ? w.hit : w.last; if (A.cheer > 0 && A.podium?.length) return fill(w.win, { n: this.arenaName(A.podium[0]) }); if (A.dir == null) return this.wait > 0 ? '' : this.kol ? a.goStick : this.touch ? a.goTouch : a.goHand; if (A.heat <= 10) return fill(w.left, { n: A.heat });
    if (A.t < 9) return w.eat; if (A.t < 17) return w.care; if (A.t < 40 && !A.boosted && A.link.fast) return this.touch ? w.boost : w.fist; return A.rank === 1 && A.me.n > 40 ? w.first : '';
  },
});
