// Sayı balonları: yukarıdaki sorunun cevabını taşıyan balonu patlat.
// Kamerada işaret parmağının ucu balonun üstünde kısa süre durunca patlar; yanından geçen el yanlış cevap vermez. Kamerasız dokunmak yeter.
import { fill, T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
GAMES.push({ id: 'quiz', icon: 'sayı', time: 60, modes: [{ id: 'say', stars: [4, 9, 16] }, { id: 'topla', stars: [4, 9, 16] }, { id: 'cikar', stars: [4, 8, 14] }, { id: 'carp', stars: [3, 7, 12] }] });
SPRITES.push('sayı');

const COLORS = ['#ff3d5a', '#1e7bff', '#1fc24a', '#ff8a14', '#b14bff'], THINGS = ['elma', 'portakal', 'limon', 'erik', 'yıldız'], HOLD = .45, MANY = { say: 3 };
// Her soru: yazısı, cevabı ve yanıltıcıların seçileceği yakın sayılar. level 1'den 5'e büyür.
const MAKE = {
  say: L => { const n = int(1, [3, 5, 7, 10, 10][L - 1]); return { n, thing: pickOne(THINGS), near: [n - 1, n + 1, n - 2, n + 2] }; },
  topla: L => { const n = int(2, [5, 8, 10, 15, 20][L - 1]), a = int(1, n - 1); return { text: `${a} + ${n - a}`, n, near: [n - 1, n + 1, n - 2, n + 2, ...(n > 10 ? [n - 10] : [])] }; },
  cikar: L => { const a = int(2, [5, 8, 10, 15, 20][L - 1]), b = int(1, a), n = a - b; return { text: `${a} − ${b}`, n, near: [n - 1, n + 1, n - 2, n + 2, ...(b > 2 && a < 11 ? [a] : [])] }; },
  carp: L => { const a = pickOne([[1, 2, 10], [2, 5, 10], [2, 3, 4, 5], [3, 4, 6, 7], [6, 7, 8, 9]][L - 1]), b = int(1, L < 2 ? 5 : 10), n = a * b; return { text: Math.random() < .5 ? `${a} × ${b}` : `${b} × ${a}`, n, near: [n + a, n - a, n + b, n - b, n + 1, n - 1] }; },
};
export function newQuestion(mode, level, last) {
  let q; for (let i = 0; i < 12; i++) { q = MAKE[mode](level); if ((q.text || q.n) !== last) break; }
  const low = mode === 'cikar' ? 0 : 1, near = [...new Set(q.near)].filter(v => v >= low && v !== q.n), want = MANY[mode] || 4, wrong = []; while (wrong.length < want - 1) { if (near.length) wrong.push(...near.splice(Math.random() * near.length | 0, 1)); else { const v = int(low, q.n + 6); if (v !== q.n && !wrong.includes(v)) wrong.push(v); } }
  const list = [q.n, ...wrong].map(n => ({ n, r: Math.random() })).sort((a, b) => a.r - b.r), first = int(0, 4);
  // y ekranın payı olarak tutulur: telefon dönünce balonlar yerinde kalır.
  return { ...q, key: q.text || q.n, age: 0, done: 0, balloons: list.map(({ n }, i) => ({ n, k: (first + i) % 5, y: 1.12 + (i % 2) * .16, w: Math.random() * TAU, hold: 0 })) };
}

Object.assign(Game.prototype, {
  quizPlace() { const { U, W, H } = this, tall = H > W; return tall ? { x: W / 2, y: U * .43, w: W * .92, h: U * .24, top: (U * .6) / H } : { x: W * .44, y: H * .125, w: Math.min(W * .37, U * .78), h: H * .2, top: .34 }; },
  // Balonların şu anki yeri ve boyu.
  quizSpots() { const { U, W, H } = this, B = this.quiz_?.balloons || [], lane = W / B.length, r = Math.min(lane * .44, U * .135); return B.map((b, i) => ({ b, r, x: lane * (i + .5) + Math.sin(b.w) * lane * .06, y: b.y * H })); },
  quiz(dt, hands) {
    this.stars = this.mode.stars; const { H } = this, Q = this.quiz_ ||= newQuestion(this.mode.id, this.level); Q.age += dt;
    if (Q.done) { Q.done -= dt; if (Q.done <= 0) this.quiz_ = newQuestion(this.mode.id, this.level, Q.key); else for (const b of Q.balloons) { b.w += dt * 1.6; if (b.n !== Q.n) b.y -= dt * .5; } return; }
    const top = this.quizPlace().top, spots = this.quizSpots(), rh = (spots[0].r * 1.1) / H, low = 1 - rh * 1.25, high = top + rh * 1.15;
    // Hızla içeri girer, sonra yavaşça yükselir; tepeye varan balon alttan yeniden gelir. Cevap hiç kaçmaz.
    for (const b of Q.balloons) { b.w += dt * 1.6; b.y -= dt * (b.y > low ? .75 : .045 + .008 * this.level); b.in = clamp((b.y - high) / .05, 0, 1); if (b.y < high) { b.y = 1 + rh * 1.4; b.hold = 0; } }
    for (const s of spots) {
      const { b } = s; if (b.y > low + .08 || b.in < .4) continue; const c = { x: s.x, y: b.y * H - s.r * .14 }, on = hands.some(h => Math.hypot(h.l[8].x - c.x, h.l[8].y - c.y) < s.r * (this.touch ? 1.1 : .95) && (!this.touch || h.tap));
      b.hold = on ? b.hold + dt : Math.max(0, b.hold - dt * 3); if (on && (this.touch || b.hold >= HOLD)) { this.quizPick(b, s); return; }
    }
  },
  quizPick(b, { x, r }) {
    const Q = this.quiz_, y = b.y * this.H; for (const o of Q.balloons) o.hold = 0;
    if (b.n !== Q.n) { Q.wrong = b.n; Q.done = 2.2; this.series = 0; this.say('miss'); return; }   // yanlışta puan gitmez, doğru cevap gösterilir
    Q.done = 1.1; Q.right = true; b.gone = true; this.popped(x, y - r * .14, COLORS[b.k], r); this.say('pop', 1.1); this.gain(1, x, y); this.right_ = (this.right_ || 0) + 1; this.bestSeries = Math.max(this.bestSeries, ++this.series);
    try { [0, 4, 7].forEach((n, i) => this.sound?.note(523 * 2 ** ((n + Math.min(this.series, 8)) / 12), .4, .4, i * .08, 'marimba')); } catch (e) { console.warn(e); }
    if (this.series % 5 === 0) { this.score += 2; this.pops.push({ t: fill(T.series, { n: this.series }) + ' +2', x: this.W / 2, y: this.H * .5, age: 0, c: '#7dff9b' }); this.confetti(); this.say('star'); }
    // Süreye değil doğru sayısına göre zorlaşır: yavaş oynayan çocuk zor soruya erken düşmez.
    if (this.right_ % 5 === 0 && this.level < 5) { this.level++; this.banner = { t: fill(T.level, { n: this.level }), at: this.clock }; }
  },
  quizDraw(x) {
    const Q = this.quiz_; if (!Q || this.over) return; const { U } = this, P = this.quizPlace(), text = (t, X, Y, size, c = '#fff', line = '#1c1430') => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .16; x.strokeStyle = line; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    for (const { b, r, x: X, y: Y } of this.quizSpots()) {
      if (b.gone) continue; const glow = Q.done && b.n === Q.n, s = r / 80 * 240, k = 1 + (glow ? .08 * Math.sin(this.clock * 9) : 0) + b.hold * .15; x.save(); x.translate(X, Y); x.rotate(Math.sin(b.w) * .06); x.scale(k, k); x.globalAlpha = (Q.done && !glow ? .55 : 1) * (glow ? 1 : b.in ?? 1); x.drawImage(sticker('balon' + b.k), -s / 2, -s / 2, s, s); text(b.n, 0, -r * .14, r * (b.n > 99 ? .66 : .86)); x.restore(); x.globalAlpha = 1;
      const f = glow ? 1 : clamp(b.hold / HOLD, 0, 1); if (f > .02) { x.strokeStyle = glow ? '#7dff9b' : '#ffcb2e'; x.lineWidth = U * .014; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y - r * .14, r * 1.16, -TAU / 4, -TAU / 4 + TAU * f); x.stroke(); }
    }
    x.fillStyle = '#fff'; x.strokeStyle = Q.done ? (Q.right ? '#1fc24a' : '#ff8a14') : '#1c1430'; x.lineWidth = U * .012; x.beginPath(); x.roundRect(P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, U * .04); x.fill(); x.stroke();
    if (Q.thing) {
      // Beşerli iki sıra: çocuk saymayı onluk çerçevesinde öğrenir. Cevap verilince sayı yanında çıkar.
      const w = P.w * (Q.done ? .74 : .94), c = Math.min(w / 5, P.h * (Q.n > 5 ? .47 : .8)), rows = Q.n > 5 ? 2 : 1, x0 = P.x - (Q.done ? P.w * .12 : 0); for (let i = 0; i < Q.n; i++) { const row = i / 5 | 0, inRow = Math.min(5, Q.n), X = x0 + (i % 5 - (inRow - 1) / 2) * c, Y = P.y + (row - (rows - 1) / 2) * c; x.drawImage(sprite(Q.thing), X - c * .48, Y - c * .48, c * .96, c * .96); }
      if (Q.done) text(Q.n, P.x + P.w * .37, P.y, P.h * .62, '#1c1430', '#fff');
    } else { const t = `${Q.text} = ${Q.done ? Q.n : '?'}`; text(t, P.x, P.y + P.h * .03, Math.min(P.h * .66, P.w / t.length * 1.55), Q.done ? (Q.right ? '#12803a' : '#c2410c') : '#1c1430', '#fff'); }
  },
});
