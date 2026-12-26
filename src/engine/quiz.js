// Sayı balonları: yukarıdaki sorunun cevabını taşıyan balonu patlat.
// Kamerada işaret parmağının ucu balonun üstünde kısa süre durunca patlar; yanından geçen el yanlış cevap vermez. Kamerasız dokunmak yeter.
import { fill, T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
GAMES.push({ id: 'quiz', icon: 'sayı', time: 60, modes: [{ id: 'say', stars: [4, 9, 16] }, { id: 'topla', stars: [4, 9, 16] }, { id: 'cikar', stars: [4, 8, 14] }, { id: 'carp', stars: [3, 7, 12] }, { id: 'bol', stars: [3, 7, 12] }, { id: 'karisik', how: 'quizMix', stars: [4, 8, 14] }, { id: 'sakin', how: 'quizCalm', def: { time: 0, calm: true }, stars: [10, 14, 18] }] });
SPRITES.push('sayı');

const COLORS = ['#ff3d5a', '#1e7bff', '#1fc24a', '#ff8a14', '#b14bff'], THINGS = ['elma', 'portakal', 'limon', 'erik', 'yıldız'], HOLD = .45, CALM = 10, COUNT = .3;   // CALM: sakin sürümde soru sayısı, COUNT: sayarken bir nesneye ayrılan saniye
// Her soru: yazısı (soru işareti cevabın yeridir), cevabı, yanıltıcıların seçileceği yakın sayılar ve cevabı anlatan resim (why: işlem ve iki sayı). level 1'den 5'e büyür.
const TABLES = [[1, 2, 10], [2, 5, 10], [2, 3, 4, 5], [3, 4, 6, 7], [6, 7, 8, 9]], TOP = [5, 8, 10, 15, 20];
const MAKE = {
  sakin: L => { const n = int(1, [3, 4, 5, 5, 5][L - 1]); return { n, thing: pickOne(THINGS), near: [n - 1, n + 1, n - 2, n + 2], max: 5, many: L < 2 ? 2 : 3 }; },
  say: L => { const n = int(1, [3, 5, 7, 10, 10][L - 1]); return { n, thing: pickOne(THINGS), near: [n - 1, n + 1, n - 2, n + 2], many: 3 }; },
  topla: L => { const n = int(2, TOP[L - 1]), a = int(1, n - 1); return { text: `${a} + ${n - a} = ?`, n, why: ['+', a, n - a], near: [n - 1, n + 1, n - 2, n + 2, ...(n > 10 ? [n - 10] : [])] }; },
  cikar: L => { const a = int(2, TOP[L - 1]), b = int(1, a), n = a - b; return { text: `${a} − ${b} = ?`, n, low: 0, why: ['−', a, b], near: [n - 1, n + 1, n - 2, n + 2, ...(b > 2 && a < 11 ? [a] : [])] }; },
  carp: L => { const a = pickOne(TABLES[L - 1]), b = int(1, L < 2 ? 5 : 10), n = a * b; return { text: Math.random() < .5 ? `${a} × ${b} = ?` : `${b} × ${a} = ?`, n, why: ['×', a, b], near: [n + a, n - a, n + b, n - b, n + 1, n - 1] }; },
  bol: L => { const b = pickOne(TABLES[L - 1]), n = int(1, L < 2 ? 5 : 10); return { text: `${b * n} ${T.quizDivide} ${b} = ?`, n, why: ['×', b, n], near: [n - 1, n + 1, n - 2, n + 2, b] }; },
  // Eksik sayı: toplamanın ya da çıkarmanın ortasındaki sayı sorulur.
  eksik: L => { const s = int(2, TOP[L - 1]), n = int(1, s - 1), o = s - n; return Math.random() < .6 ? { text: `${o} + ? = ${s}`, n, why: ['+', o, n], near: [n - 1, n + 1, n - 2, n + 2, s] } : { text: `${s} − ? = ${o}`, n, why: ['−', s, n], near: [n - 1, n + 1, n - 2, n + 2, s] }; },
  karisik: L => MAKE[pickOne(['topla', 'cikar', ...(L > 1 ? ['eksik'] : []), ...(L > 2 ? ['carp', 'eksik'] : []), ...(L > 3 ? ['bol'] : [])])](L),
};
// Sorunun balonları: doğru cevap ve yakın sayılar, karışık sırada.
function deal(q) {
  const low = q.low ?? 1, max = q.max ?? Infinity, near = [...new Set(q.near)].filter(v => v >= low && v <= max && v !== q.n), wrong = []; while (wrong.length < (q.many || 4) - 1) { if (near.length) wrong.push(...near.splice(Math.random() * near.length | 0, 1)); else { const v = int(low, Math.min(max, q.n + 6)); if (v !== q.n && !wrong.includes(v)) wrong.push(v); } }
  const list = [q.n, ...wrong].map(n => ({ n, r: Math.random() })).sort((a, b) => a.r - b.r), first = int(0, 4);
  // y ekranın payı olarak tutulur: telefon dönünce balonlar yerinde kalır.
  return { ...q, age: 0, done: 0, said: 0, balloons: list.map(({ n }, i) => ({ n, k: (first + i) % 5, y: 1.12 + (i % 2) * .16, w: Math.random() * TAU, hold: 0 })) };
}
// last: son sorulanların anahtarı ya da listesi; bunlar yeniden gelmez.
export function newQuestion(mode, level, last = []) {
  const old = [last].flat(); let q; for (let i = 0; i < 20; i++) { q = MAKE[mode](level); q.key = q.text || q.n; if (!old.includes(q.key)) break; } return deal(q);
}

Object.assign(Game.prototype, {
  quizPlace() { const { U, W, H } = this, tall = H > W; return tall ? { x: W / 2, y: U * .43, w: W * .92, h: U * .24, top: (U * .6) / H } : { x: W * .44, y: H * .125, w: Math.min(W * .37, U * .78), h: H * .2, top: .34 }; },
  // Balonların şu anki yeri ve boyu.
  quizSpots() { const { U, W, H } = this, B = this.quiz_?.balloons || [], lane = W / B.length, r = Math.min(lane * .44, U * (this.def.calm ? .17 : .135)); return B.map((b, i) => ({ b, r, x: lane * (i + .5) + Math.sin(b.w) * Math.min(lane * .06, r * .3), y: b.y * H })); },
  // Yanlıştan sonra cevabın nedenini gösteren noktalar: soru kutusunun altına açılan bölümün ölçüleri.
  quizWhy() { const Q = this.quiz_; if (!Q?.why || !Q.done || Q.right) return null; const { U, H } = this, P = this.quizPlace(), [op, a, b] = Q.why, all = op === '+' ? a + b : a, rows = op === '×' ? Math.min(a, b) : Math.ceil(all / 10), cols = op === '×' ? Math.max(a, b) : Math.min(10, all), c = Math.min(P.w * .92 / cols, U * .085, (H - P.y - P.h / 2 - U * .03 - this.quizSpots()[0].r * 2.7) / rows); return { op, a, b, all, rows, cols, c, x: P.x - (cols - 1) / 2 * c, y: P.y + P.h / 2 + c * .55, h: rows * c + U * .03 }; },
  // Sıradaki soru. Yanılınan soru üç soru sonra bir kez daha gelir.
  quizNext() {
    const o = this.quiz_, m = o?.mem || { recent: [], miss: [], bad: 0, asked: 0 }; m.asked++; for (const q of m.miss) q.after--;
    const back = m.miss[0]?.after <= 0 && m.miss.shift(), Q = back ? { ...deal(back.q), back: true } : newQuestion(this.mode.id, this.level, m.recent);
    m.recent = [...m.recent, Q.key].slice(this.mode.id === 'say' || this.def.calm ? -1 : -4); Q.mem = m; this.quiz_ = Q;
  },
  quiz(dt, hands) {
    this.stars = this.mode.stars; const { H } = this, calm = this.def.calm; if (!this.quiz_) this.quizNext(); const Q = this.quiz_; Q.age += dt;
    // Parmağın biraz önceki yeri: duran parmağın üstüne kendisi gelen balon cevap sayılmaz.
    const was = this.quizWas ||= new Map(), seen = hands.filter(h => !h.lost), ids = new Set(hands.map(h => h.id)); for (const k of was.keys()) if (!ids.has(k)) was.delete(k);
    const moved = new Map(seen.map(h => { const p = h.l[8], o = was.get(h.id), k = Math.min(1, dt / .25); was.set(h.id, o ? { x: o.x + (p.x - o.x) * k, y: o.y + (p.y - o.y) * k } : { x: p.x, y: p.y }); return [h.id, o ? Math.hypot(p.x - o.x, p.y - o.y) : Infinity]; }));
    this.quizTips = this.touch ? [] : seen.map(h => ({ x: h.l[8].x, y: h.l[8].y }));
    if (Q.done) {
      Q.done -= dt; Q.shown += dt; if (Q.left) this.left = Q.left;   // cevap anlatılırken süre durur
      if (Q.thing && Q.said < Q.n && Q.shown > Q.said * Q.pace) { Q.said++; try { this.sound?.note(392 * 2 ** (Q.said * 2 / 12), .16, .3, 0, 'marimba'); } catch (e) { console.warn(e); } }
      const why = this.quizWhy(), rh = this.quizSpots()[0].r * 1.1 / H, floor = why ? Math.min(1 - rh * 1.2, (why.y - why.c * .55 + why.h) / H + rh * 1.2) : 0;
      if (Q.done <= 0 || !Q.right && Q.shown > .8 && this.touch && hands.some(h => h.tap)) { if (calm && Q.mem.asked >= CALM) this.finish(); else this.quizNext(); }
      else for (const b of Q.balloons) { b.w += dt * 1.6; if (b.n !== Q.n) b.y -= dt * .5; else if (b.y < floor) b.y = Math.min(floor, b.y + dt * 1.2); } return;
    }
    const top = this.quizPlace().top, spots = this.quizSpots(), rh = (spots[0].r * 1.1) / H, low = 1 - rh * 1.25, high = top + rh * 1.15, rest = (low + high) / 2;
    // Hızla içeri girer, sonra yavaşça yükselir; tepeye varan balon alttan yeniden gelir. Cevap hiç kaçmaz. Sakin sürümde balonlar yerinde salınır.
    for (const b of Q.balloons) { b.w += dt * 1.6; if (calm) { b.y = Math.max(rest, b.y - dt * .75); b.in = 1; continue; } b.y -= dt * (b.y > low ? .75 : .045 + .008 * this.level); b.in = clamp((b.y - high) / .05, 0, 1); if (b.y < high) { b.y = 1 + rh * 1.4; b.hold = 0; } }
    for (const s of spots) {
      const { b } = s; if (b.off || b.y > low + .08 || b.in < .4) continue; const c = { x: s.x, y: b.y * H - s.r * .14 }, still = b.still ||= new Map(); let on = false;
      for (const h of seen) {
        const p = h.l[8]; if (Math.hypot(p.x - c.x, p.y - c.y) >= s.r * (this.touch ? 1.1 : .95)) { still.delete(h.id); continue; } if (this.touch) { on ||= h.tap; continue; }
        if (!still.has(h.id)) still.set(h.id, moved.get(h.id) < s.r * .35 ? { x: p.x, y: p.y } : null); const q = still.get(h.id); if (q && Math.hypot(p.x - q.x, p.y - q.y) > s.r * .45) still.set(h.id, null); on ||= !still.get(h.id);
      }
      // Titreyip bir an dışarı çıkan parmak baştan başlamaz.
      b.hold = on ? b.hold + dt : Math.max(0, b.hold - dt * 1.2); if (on && (this.touch || b.hold >= HOLD)) { this.quizPick(b, s); return; }
    }
  },
  quizPick(b, { x, r }) {
    const Q = this.quiz_, y = b.y * this.H, M = Q.mem; for (const o of Q.balloons) o.hold = 0; Q.shown = 0;
    if (b.n !== Q.n) {
      this.series = 0; this.say('miss'); if (this.def.calm) { b.off = true; Q.hint = true; return; }   // sakin sürümde yanlış balon söner, çocuk yeniden dener
      // Yanlışta puan gitmez, doğru cevap nedeniyle gösterilir; art arda iki yanlışta sorular bir seviye kolaylaşır.
      Q.wrong = b.n; Q.pace = COUNT; Q.done = Q.thing ? Math.max(2.2, Q.n * COUNT + 1.2) : 3.4; Q.left = Math.floor(this.left) + Math.max(.1, this.left % 1); if (!Q.back) M.miss.push({ after: 3, q: Q }); if (++M.bad > 1 && this.level > 1) { this.level--; M.bad = 0; this.right_ = 0; } return;
    }
    Q.pace = Math.min(.18, .8 / Q.n); Q.done = this.def.calm ? 1.9 : 1.1; if (this.def.calm) Q.pace = COUNT; Q.right = true; M.bad = 0; b.gone = true; this.popped(x, y - r * .14, COLORS[b.k], r); this.say('pop', 1.1); this.gain(this.def.calm && !Q.hint ? 2 : 1, x, y); this.right_ = (this.right_ || 0) + 1; this.bestSeries = Math.max(this.bestSeries, ++this.series);
    try { [0, 4, 7].forEach((n, i) => this.sound?.note(523 * 2 ** ((n + Math.min(this.series, 8)) / 12), .4, .4, i * .08, 'marimba')); } catch (e) { console.warn(e); }
    const cheer = (t, k, c) => this.pops.push({ t, x: this.W / 2, y: this.H * k, age: -.5, c });
    if (this.def.calm) { this.level = Math.min(3, 1 + (M.asked / 3 | 0)); return; }
    if (this.series % 5 === 0) { this.score += 2; cheer(fill(T.series, { n: this.series }) + ' +2', .52, '#7dff9b'); this.confetti(); this.say('star'); }
    // Süreye değil doğru sayısına göre zorlaşır: yavaş oynayan çocuk zor soruya erken düşmez. Yazı sorunun üstüne binmesin diye ortada çıkar.
    if (this.right_ % 5 === 0 && this.level < 5) { this.level++; cheer(fill(T.level, { n: this.level }), .64, '#ffcb2e'); this.say('level'); }
  },
  quizDraw(x) {
    const Q = this.quiz_; if (!Q || this.over) return; const { U } = this, P = this.quizPlace(), calm = this.def.calm, why = this.quizWhy(), text = (t, X, Y, size, c = '#fff', line = '#1c1430') => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .16; x.strokeStyle = line; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    for (const { b, r, x: X, y: Y } of this.quizSpots()) {
      if (b.gone) continue; const glow = b.n === Q.n && (Q.done || calm && (Q.hint || Q.age > 7)), s = r / 80 * 240, k = 1 + (glow ? .08 * Math.sin(this.clock * 9) : 0) + b.hold * .15; x.save(); x.translate(X, Y); x.rotate(Math.sin(b.w) * .06); x.scale(k, k); x.globalAlpha = (b.off ? .25 : Q.done && !glow ? .55 : 1) * (glow ? 1 : b.in ?? 1); x.drawImage(sticker('balon' + b.k), -s / 2, -s / 2, s, s); text(b.n, 0, -r * (calm ? .3 : .14), r * (b.n > 99 ? .66 : .86));
      // Sakin sürümde rakamın altında o kadar nokta durur: rakamı bilmeyen çocuk da eşleştirir.
      if (calm) for (let i = 0; i < b.n; i++) { x.fillStyle = '#fff'; x.strokeStyle = '#1c1430'; x.lineWidth = r * .045; x.beginPath(); x.arc((i - (b.n - 1) / 2) * r * .25, r * .3, r * .095, 0, TAU); x.stroke(); x.fill(); } x.restore(); x.globalAlpha = 1;
      const f = glow && !b.hold ? 1 : clamp(b.hold / HOLD, 0, 1); if (f > .02) { x.strokeStyle = glow && !b.hold ? '#7dff9b' : '#ffcb2e'; x.lineWidth = U * .014; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y - r * .14, r * 1.16, -TAU / 4, -TAU / 4 + TAU * f); x.stroke(); }
    }
    // Balonlar eli örttüğü için işaret parmağının ucu balonların üstünde halkayla gösterilir.
    for (const p of this.quizTips || []) for (const [c, w] of [['#1c1430', .014], ['#ffcb2e', .008]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(p.x, p.y, U * .022, 0, TAU); x.stroke(); }
    x.fillStyle = '#fff'; x.strokeStyle = Q.done ? (Q.right ? '#1fc24a' : '#ff8a14') : '#1c1430'; x.lineWidth = U * .012; x.beginPath(); x.roundRect(P.x - P.w / 2, P.y - P.h / 2, P.w, P.h + (why ? why.h : 0), U * .04); x.fill(); x.stroke();
    if (why) for (let i = 0; i < (why.op === '×' ? why.rows * why.cols : why.all); i++) {
      const c = why.c, row = i / why.cols | 0, X = why.x + (i % why.cols) * c, Y = why.y + row * c - c * .05, out = why.op === '−' && i >= why.a - why.b, show = clamp(Q.shown * 6 - row * .7 - (out ? 2 : 0), 0, 1), second = why.op === '×' ? row % 2 : i >= why.a;
      x.globalAlpha = out ? 1 - .7 * show : show; x.fillStyle = second ? '#ff8a14' : '#1e7bff'; x.beginPath(); x.arc(X, Y, c * .38, 0, TAU); x.fill(); x.globalAlpha = 1;
      if (out && show) { const d = c * .3 * show; x.strokeStyle = '#e0243f'; x.lineWidth = c * .13; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - d, Y - d); x.lineTo(X + d, Y + d); x.moveTo(X + d, Y - d); x.lineTo(X - d, Y + d); x.stroke(); }
    }
    // Sakin sürümde süre yoktur, kaç soru kaldığını noktalar gösterir.
    if (calm) for (let i = 0; i < CALM; i++) { x.fillStyle = i < Q.mem.asked - (Q.right ? 0 : 1) ? '#ffcb2e' : '#ffffffa0'; x.strokeStyle = '#1c1430'; x.lineWidth = U * .006; x.beginPath(); x.arc(P.x + (i - (CALM - 1) / 2) * U * .045, P.y + P.h / 2 + U * .035, U * .013, 0, TAU); x.fill(); x.stroke(); }
    if (Q.thing) {
      // Beşerli iki sıra: çocuk saymayı onluk çerçevesinde öğrenir. Cevap verilince nesneler tek tek sayılır, sayı yanında büyür.
      const w = P.w * (Q.done ? .74 : .94), c = Math.min(w / 5, P.h * (Q.n > 5 ? .47 : .8)), rows = Q.n > 5 ? 2 : 1, x0 = P.x - (Q.done ? P.w * .12 : 0); for (let i = 0; i < Q.n; i++) { const row = i / 5 | 0, inRow = Math.min(5, Q.n), X = x0 + (i % 5 - (inRow - 1) / 2) * c, Y = P.y + (row - (rows - 1) / 2) * c; const g = c * (Q.done && i === Q.said - 1 && Q.said < Q.n ? 1.15 : .96); x.globalAlpha = Q.done && i >= Q.said ? .35 : 1; x.drawImage(sprite(Q.thing), X - g / 2, Y - g / 2, g, g); x.globalAlpha = 1; }
      if (Q.done && Q.said) text(Q.said, P.x + P.w * .37, P.y, P.h * .62, '#1c1430', '#fff');
    } else { const t = Q.done ? Q.text.replace('?', Q.n) : Q.text; text(t, P.x, P.y + P.h * .03, Math.min(P.h * .66, P.w / t.length * 1.55), Q.done ? (Q.right ? '#12803a' : '#c2410c') : '#1c1430', '#fff'); }
  },
});
