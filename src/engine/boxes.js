// Nokta ve kutu: iki direğin arasına sırayla çit çekilir. Bir bahçeyi dört yanından kapatan orayı alır ve bir daha oynar.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', TEAM = ['#1e7bff', '#ff3d5a'], TILE = ['#b9dcff', '#ffc2cd'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
export const HOLD = .6, WIN = 3;
// Bahçe sayısı hep tektir, berabere kalınmaz. take: robotun hazır bahçeyi görme, slip: dalgınlıkla rastgele oynama payı.
export const RULES = { kolay: { cols: 3, rows: 3, boards: 3, take: .7, slip: .45 }, zor: { cols: 5, rows: 3, boards: 2, take: 1, slip: .06 }, iki: { cols: 5, rows: 3, boards: 1 } };
GAMES.push({ id: 'boxes', icon: 'cit', art: ['ordek', 'ayi', 'robot-sevinc'], front: true, modes: [{ id: 'kolay', stars: [8, 15, 22] }, { id: 'zor', stars: [8, 15, 22] }, { id: 'iki', stars: [8, 10, 12] }] });
SPRITES.push('cit');
// Çitler: a ve b direkleri, boxes komşu olduğu bahçeler.
export function fences(cols, rows) {
  const out = [], box = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows ? [r * cols + c] : [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c < cols; c++) out.push({ a: [c, r], b: [c + 1, r], boxes: [...box(c, r - 1), ...box(c, r)] });
  for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) out.push({ a: [c, r], b: [c, r + 1], boxes: [...box(c - 1, r), ...box(c, r)] }); return out;
}
const sides = (F, up, n) => { const S = Array(n).fill(0); F.forEach((f, i) => { if (up[i]) for (const b of f.boxes) S[b]++; }); return S; };
// Bu çitten sonra rakibin üst üste alabileceği bahçe sayısı.
export function gift(F, up, n, i) { const U = [...up]; U[i] = 1; let got = 0; for (;;) { const S = sides(F, U, n), k = F.findIndex((f, j) => !U[j] && f.boxes.some(b => S[b] === 3)); if (k < 0) return got; got += F[k].boxes.filter(b => S[b] === 3).length; U[k] = 1; } }
export function robotFence(mode, F, up, n) {
  const R = RULES[mode], S = sides(F, up, n), free = F.map((_, i) => i).filter(i => !up[i]), ready = free.filter(i => F[i].boxes.some(b => S[b] === 3)); if (ready.length && Math.random() < R.take) return pickOne(ready);
  if (Math.random() < R.slip) return pickOne(free); const safe = free.filter(i => F[i].boxes.every(b => S[b] < 2)); if (safe.length) return pickOne(safe);
  const cost = free.map(i => [gift(F, up, n, i), i]), least = Math.min(...cost.map(c => c[0])); return pickOne(cost.filter(c => c[0] === least))[1];
}

Object.assign(Game.prototype, {
  boxesPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, R = RULES[this.mode.id], top = wide ? H * .285 : U * (slim ? .61 : .52), end = wide ? H * .885 : H - U * (slim ? .3 : .25), nx = wide ? R.cols : R.rows, ny = wide ? R.rows : R.cols, s = Math.min((end - top) / (ny + .12), W * (wide ? .8 : .93) / (nx + .12)), x0 = W / 2 - nx * s / 2, y0 = (top + end) / 2 - ny * s / 2;
    // Dik ekranda tahta yan çevrilir; kural tarafı bunu bilmez.
    const at = (c, r) => wide ? { x: x0 + c * s, y: y0 + r * s } : { x: x0 + r * s, y: y0 + c * s };
    return { s, x0, y0, w: nx * s, h: ny * s, at, box: i => at(i % R.cols + .5, (i / R.cols | 0) + .5), text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, chips: wide ? { x: W * .4, y: H * .085, h: Math.min(H * .085, W * .05) } : { x: W * .5, y: U * (slim ? .45 : .385), h: U * .085 } };
  },
  boxesMine() { const Q = this.boxes_; return Q.phase === 'oyun' && Q.t > .4 && (this.mode.id === 'iki' || Q.turn === 0); },
  boxesSpots() { const Q = this.boxes_; if (!Q || !this.boxesMine()) return []; const P = this.boxesPlace(); return Q.F.map((f, i) => { const a = P.at(...f.a), b = P.at(...f.b); return { id: 'c' + i, i, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: P.s * .34 }; }).filter(p => !Q.up[p.i]); },
  boxesDeal() {
    const o = this.boxes_, R = RULES[this.mode.id], F = fences(R.cols, R.rows), k = (o?.k ?? -1) + 1, n = R.cols * R.rows;
    this.boxes_ = { k, F, n, up: F.map(() => 0), who: F.map(() => -1), own: Array(n).fill(-1), age: Array(n).fill(0), born: F.map(() => 9), turn: k % 2, pts: [0, 0], wins: o?.wins || [0, 0], hold: F.map(() => 0), think: 1.2, again: 9, idle: 0, phase: 'oyun', t: 0, over: false };
  },
  boxes(dt, hands) {
    this.stars = this.mode.stars; if (!this.boxes_) this.boxesDeal(); const Q = this.boxes_, R = RULES[this.mode.id]; Q.t += dt; Q.again += dt; Q.born = Q.born.map(v => v + dt); Q.own.forEach((w, i) => { if (w >= 0) Q.age[i] += dt; });
    if (Q.phase === 'bitti') { if (Q.t > 2.8) { if (Q.k >= R.boards - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.boxesDeal(); } return; }
    if (this.mode.id !== 'iki' && Q.turn === 1) { if ((Q.think -= dt) <= 0) this.boxesPut(robotFence(this.mode.id, Q.F, Q.up, Q.n)); return; }
    Q.idle += dt; const seen = hands.filter(h => !h.lost), spots = this.boxesSpots();
    // Parmağa en yakın çit seçilir; iki çitin arasında kalan parmak ikisini birden doldurmaz.
    const aimed = new Set(); for (const h of seen) { if (this.touch && !h.tap) continue; const p = h.l[8], [best] = spots.map(c => [Math.hypot(p.x - c.x, p.y - c.y), c]).sort((a, b) => a[0] - b[0]); if (best && best[0] < best[1].r * (this.touch ? 1.5 : 1.05)) aimed.add(best[1].i); }
    for (const c of spots) { if (!aimed.has(c.i)) { Q.hold[c.i] = Math.max(0, Q.hold[c.i] - dt * 3); continue; } Q.hold[c.i] += dt / HOLD; if (this.touch || Q.hold[c.i] >= 1) { this.boxesPut(c.i); return; } }
  },
  boxesPut(i) {
    const Q = this.boxes_, who = Q.turn, P = this.boxesPlace(), duo = this.mode.id === 'iki'; if (Q.up[i]) return; Q.up[i] = 1; Q.who[i] = who; Q.born[i] = 0; Q.hold.fill(0); Q.idle = 0; Q.think = .85;
    const S = sides(Q.F, Q.up, Q.n), got = Q.F[i].boxes.filter(b => S[b] === 4 && Q.own[b] < 0); if (!got.length) { Q.turn = 1 - who; this.say('pop', who ? .8 : 1.1); return; }
    for (const b of got) { Q.own[b] = who; Q.pts[who]++; const p = P.box(b); this.burst(p.x, p.y, TEAM[who], 14, .7); if (duo) this.score = Math.max(...Q.pts); else if (!who) this.gain(1, p.x, p.y); } Q.again = 0; this.chime(Q.pts[who] * 2 % 14, who && !duo ? .3 : .55); if (Q.own.includes(-1)) return;
    // Bütün bahçeler kapandı.
    const w = Q.pts[0] > Q.pts[1] ? 0 : 1; Q.phase = 'bitti'; Q.t = 0; Q.won = w; Q.wins[w]++; if (duo || !w) { this.confetti(); this.say('star'); if (!duo) { this.gain(WIN, this.W / 2, this.H * .5); this.bestSeries = Math.max(this.bestSeries, ++this.series); } } else { this.series = 0; this.say('miss', .6); }
  },
  // İpucu: kolay sürümde beklenince kapanmaya hazır bahçenin çiti parlar.
  boxesHint() { const Q = this.boxes_; if (this.mode.id !== 'kolay' || !this.boxesMine() || Q.idle < 5) return -1; const S = sides(Q.F, Q.up, Q.n); return Q.F.findIndex((f, i) => !Q.up[i] && f.boxes.some(b => S[b] === 3)); },
  boxesWord() { const Q = this.boxes_, w = T.boxesWords, duo = this.mode.id === 'iki'; if (Q.phase === 'bitti') return w[duo ? 7 + Q.won : 3 + Q.won]; if (duo) return w[5 + Q.turn]; return Q.turn ? w[1] : Q.again < 2.5 ? w[2] : w[0]; },

  // ---- çizim
  boxesDraw(x) {
    const Q = this.boxes_; if (!Q || this.over) return; const { U, W, H } = this, P = this.boxesPlace(), { s } = P, t = this.clock, cam = !this.touch, duo = this.mode.id === 'iki', who = duo ? ['ordek', 'ayi'] : ['ordek', 'robot-sevinc'], hint = this.boxesHint(), mine = this.boxesMine();
    const fit = (str, X, Y, z, w, c, edge) => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(str).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (edge) { x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(str, X, Y); } x.fillStyle = c; x.fillText(str, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .45 : 1; if (!this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fd0f7'); g.addColorStop(1, '#d6f7c4'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffffa0'; for (const [a, b, r] of [[.1, .3, .05], [.9, .42, .06], [.06, .72, .045], [.93, .8, .05]]) for (const k of [-1, 0, 1]) { x.beginPath(); x.arc(W * a + k * r * U + Math.sin(t * .3 + a * 9) * U * .01, H * b, r * U * (k ? .7 : 1), 0, TAU); x.fill(); } }
    const m = s * .14; x.globalAlpha = cam ? .55 : 1; x.beginPath(); x.roundRect(P.x0 - m, P.y0 - m, P.w + 2 * m, P.h + 2 * m, s * .2); x.fillStyle = '#5fb84f'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke();
    // Bahçeler: boş olanlar çim, alınanlar sahibinin renginde.
    Q.own.forEach((w, i) => { const p = P.box(i), q = s * .88, k = w < 0 ? 1 : clamp(Q.age[i] * 4, 0, 1), pop = w < 0 ? 0 : 1 + .3 * Math.sin(k * Math.PI), win = Q.phase === 'bitti' && w === Q.won; x.globalAlpha = cam ? w < 0 ? .5 : .85 : 1; x.beginPath(); x.roundRect(p.x - q / 2, p.y - q / 2, q, q, s * .1); x.fillStyle = w < 0 ? (i % 2 ? '#8ada6a' : '#7ccf5e') : TILE[w]; x.fill(); if (w < 0) return; x.strokeStyle = TEAM[w]; x.lineWidth = s * .035; x.stroke(); x.globalAlpha = 1; const d = s * .82 * k * pop, y = p.y - (win ? Math.abs(Math.sin(t * 5 + i)) * s * .08 : 0); x.drawImage(sprite(who[w]), p.x - d / 2, y - d / 2, d, d); }); x.globalAlpha = 1;
    // Çitler: boş yerde kesik çizgi, bekledikçe direkten direğe uzar.
    Q.F.forEach((f, i) => {
      const a = P.at(...f.a), b = P.at(...f.b), ux = (b.x - a.x) / s, uy = (b.y - a.y) / s, line = (u, c, w) => { x.beginPath(); x.moveTo(a.x + ux * s * .1, a.y + uy * s * .1); x.lineTo(a.x + ux * s * (.1 + .8 * u), a.y + uy * s * (.1 + .8 * u)); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
      if (Q.up[i]) { const u = clamp(Q.born[i] * 6, .05, 1); line(u, INK, s * .13); line(u, TEAM[Q.who[i]], s * .085); line(u, '#ffffff70', s * .02); return; }
      const h = Q.hold[i]; if (hint === i) { line(1, `rgba(255,225,77,${.55 + .4 * Math.sin(t * 7)})`, s * .1); } else { x.setLineDash([s * .03, s * .1]); line(1, mine ? '#ffffffe0' : '#ffffff80', s * .035); x.setLineDash([]); } if (h > .03) { line(clamp(h, 0, 1), INK, s * .13); line(clamp(h, 0, 1), TEAM[Q.turn], s * .085); }
    });
    const R = RULES[this.mode.id]; for (let c = 0; c <= R.cols; c++) for (let r = 0; r <= R.rows; r++) { const p = P.at(c, r); x.beginPath(); x.arc(p.x, p.y, s * .085, 0, TAU); x.fillStyle = '#fff4d6'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .03; x.stroke(); }
    // Oyuncular ve bahçeleri; sırası gelen büyür.
    const C = P.chips; for (const w of [0, 1]) { const on = Q.phase === 'bitti' ? Q.won === w : Q.turn === w, h = C.h * (on ? 1.08 + .03 * Math.sin(t * 6) : .88), bw = h * 2.3, X = C.x + (w ? 1 : -1) * C.h * 1.45; x.globalAlpha = on ? 1 : .7; x.beginPath(); x.roundRect(X - bw / 2, C.y - h / 2, bw, h, h / 2); x.fillStyle = TEAM[w]; x.fill(); x.strokeStyle = on ? '#fff' : INK; x.lineWidth = U * .006; x.stroke(); x.drawImage(sticker(who[w]), X - bw * .46, C.y - h * .55, h * 1.1, h * 1.1); fit(String(Q.pts[w]), X + bw * .22, C.y + h * .04, h * .72, bw * .4, '#fff'); x.globalAlpha = 1; }
    const L = P.text; fit(this.boxesWord(), L.x, L.y, L.z, L.w, '#fff', true); x.restore();
  },
});
