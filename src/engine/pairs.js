// Eşini bul: kapalı kartlardan ikisini aç, aynıysa senin olur. Tek başına, robota karşı ya da iki kişi sırayla oynanır.
import { fill, T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { TOYS } from './seek.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c1430', mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]), pickOne = a => a[Math.random() * a.length | 0];
GAMES.push({ id: 'pairs', icon: 'eş', glass: true, load: root => import('./pairs3d.js').then(m => m.open(root)), modes: [{ id: 'resim', stars: [15, 19, 25] }, { id: 'sayi', stars: [15, 19, 25] }, { id: 'robot', stars: [2, 4, 6] }, { id: 'iki', stars: [1, 5, 6] }] });
SPRITES.push('eş');
// Tek kişilik oyunda üç masa art arda gelir; iki oyunculu sürümlerde tek masa vardır; dokuz eş olduğu için berabere bitmez.
const BOARDS = [3, 4, 6], DUEL = 9, HOLD = .5, PEEK = 2.2, TEAM = ['#1e7bff', '#ff3d5a'];

Object.assign(Game.prototype, {
  pairsDuel() { return this.mode.id === 'robot' || this.mode.id === 'iki'; },
  pairsPlace() {
    const { U, W, H } = this, tall = H > W, n = this.pairs_?.cards.length || 6, x0 = W * (tall ? .035 : .17), x1 = W * (tall ? .965 : .9), y0 = tall ? U * (H > W * 1.9 ? .64 : .56) : H * .315, y1 = H * (tall ? .875 : .9);
    // En büyük kartı veren sütun sayısı seçilir; yarım kalan sıra olmaz.
    let best = null; for (let c = 2; c <= n / 2; c++) if (n % c === 0) { const r = n / c, s = Math.min((x1 - x0) / c, (y1 - y0) / r); if (!best || s > best.s) best = { c, r, s }; }
    const { c, r, s } = best, X = (x0 + x1) / 2 - c * s / 2, Y = (y0 + y1) / 2 - r * s / 2;
    return { s, at: Array.from({ length: n }, (_, i) => ({ x: X + (i % c + .5) * s, y: Y + ((i / c | 0) + .5) * s })), chips: tall ? { x: W * .64, y: U * (H > W * 1.9 ? .5 : .45) } : { x: W * .44, y: H * .115 }, bot: tall ? { x: W * .19, y: y0 - U * .03, s: U * (H > W * 1.9 ? .25 : .19) } : { x: W * .115, y: H * .66, s: Math.min(H * .25, W * .14) } };
  },
  pairsSpots() { const P = this.pairsPlace(); return (this.pairs_?.cards || []).map((c, i) => ({ c, i, ...P.at[i], r: P.s * .5 })); },
  pairsDeal() {
    const o = this.pairs_, duel = this.pairsDuel(), n = duel ? DUEL : BOARDS[(o?.round ?? -1) + 1], num = this.mode.id === 'sayi';
    const cards = (num ? mixed([1, 2, 3, 4, 5, 6, 7, 8, 9].slice(0, n + 3)).slice(0, n).flatMap(k => [{ k, form: 'rakam' }, { k, form: 'nesne' }]) : mixed(TOYS).slice(0, n).flatMap(k => [{ k }, { k }]));
    // İki oyunculu sürümde kartlar baştan gösterilmez.
    this.pairs_ = { cards: mixed(cards).map(c => ({ ...c, up: 0, open: false, won: 0, hold: 0, lock: false })), round: (o?.round ?? -1) + 1, open: [], wait: 0, miss: 0, found: 0, peek: duel ? 0 : PEEK, turn: 0, wins: [0, 0], known: {}, think: 1, end: 0 };
  },
  pairs(dt, hands) {
    this.stars = this.mode.stars; if (!this.pairs_) this.pairsDeal(); const Q = this.pairs_, bot = this.mode.id === 'robot' && Q.turn === 1; Q.peek = Math.max(0, Q.peek - dt);
    for (const c of Q.cards) { const to = c.open || c.won || Q.peek > 0 ? 1 : 0; c.up = clamp(c.up + Math.sign(to - c.up) * dt * 4.5, Math.min(c.up, to), Math.max(c.up, to)); }
    if (Q.end > 0) { if ((Q.end -= dt) <= 0) { if (this.pairsDuel() || Q.round >= BOARDS.length - 1) { Q.end = .001; this.finish(); } else { this.pairsDeal(); this.level = this.pairs_.round + 1; this.banner = { t: fill(T.level, { n: this.level }), at: this.clock }; } } return; }
    if (Q.peek > 0) return;
    if (Q.open.length === 2) { if ((Q.wait -= dt) <= 0) this.pairsClose(); return; }
    if (bot) { if ((Q.think -= dt) <= 0) { Q.think = .9; this.pairsOpen(this.pairsBot()); } return; }
    for (const { c, i, x, y, r } of this.pairsSpots()) {
      // Kamerada parmak kartın üstünde kısa süre durur; dokunuş hemen açar.
      const on = !c.open && !c.won && hands.some(h => Math.abs(h.l[8].x - x) < r * .92 && Math.abs(h.l[8].y - y) < r * .92 && (!this.touch || h.tap)); if (!on) { c.hold = Math.max(0, c.hold - dt * 3); continue; }
      c.hold += dt; if (this.touch || c.hold >= HOLD) { c.hold = 0; this.pairsOpen(i); return; }
    }
  },
  pairsOpen(i) {
    const Q = this.pairs_, c = Q.cards[i]; c.open = true; Q.open.push(i); this.say('tick'); for (const o of Q.cards) o.hold = 0;
    // Robot da unutur: açılan kartların yaklaşık üçte birini aklında tutar. Hafızası orta bir oyuncu çoğu oyunu kazanır.
    if (Math.random() < .35) Q.known[i] = c.k; if (Q.open.length === 2) Q.wait = Q.cards[Q.open[0]].k === c.k ? .55 : 1.25;
  },
  pairsClose() {
    const Q = this.pairs_, [a, b] = Q.open.map(i => Q.cards[i]), P = this.pairsPlace(), duel = this.pairsDuel(), who = Q.turn; Q.open = []; a.open = b.open = false;
    if (a.k !== b.k) { Q.miss++; this.series = 0; this.say('miss', .6); if (duel) { Q.turn = 1 - Q.turn; Q.think = 1; } return; }
    a.won = b.won = who + 1; Q.found++; Q.wins[who]++; for (const c of [a, b]) { const p = P.at[Q.cards.indexOf(c)]; this.burst(p.x, p.y, duel ? TEAM[who] : '#ffcb2e', 14); delete Q.known[Q.cards.indexOf(c)]; }
    const p = P.at[Q.cards.indexOf(b)]; this.say('catch', 1 + Q.found * .05); this.bestSeries = Math.max(this.bestSeries, ++this.series);
    if (this.mode.id === 'iki') this.score = Math.max(...Q.wins); else if (who === 0) this.gain(1, p.x, p.y);
    if (Q.found < Q.cards.length / 2) return; Q.end = 1.8;
    if (duel) { if (this.mode.id === 'iki' || Q.wins[0] >= Q.wins[1]) { this.confetti(); this.say('star'); } return; }
    // Masa bitince: az yanlışla bitiren daha çok puan alır.
    const n = Q.cards.length / 2, bonus = Q.miss <= n ? 5 : Q.miss <= n * 2 ? 3 : 1; this.score += bonus; this.pops.push({ t: '+' + bonus, x: this.W / 2, y: this.H * .5, age: 0, c: '#7dff9b' }); this.confetti(); this.say('star');
  },
  // Robotun açacağı kart: aklındaki eş, yoksa bilmediği bir kart.
  pairsBot() {
    const Q = this.pairs_, shut = Q.cards.map((c, i) => i).filter(i => !Q.cards[i].won && !Q.cards[i].open), first = Q.open[0], mate = i => shut.find(j => j !== i && Q.known[j] === Q.cards[i].k && (i === first || Q.known[i] === Q.cards[i].k));
    if (first !== undefined) { const m = mate(first); if (m !== undefined) return m; } else { const i = shut.find(i => mate(i) !== undefined); if (i !== undefined) return i; }
    const fresh = shut.filter(i => Q.known[i] === undefined); return pickOne(fresh.length ? fresh : shut);
  },
  pairsDraw(x) {
    const Q = this.pairs_; if (!Q || this.over) return; const { U } = this, P = this.pairsPlace(), duel = this.pairsDuel(), t0 = this.clock;
    const box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); x.fillStyle = c; x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } }, text = (t, X, Y, s, c) => { x.font = `800 ${s}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, X, Y); };
    x.save(); x.lineJoin = x.lineCap = 'round';
    const scene = this.view?.scene?.memo ? this.view.scene : null, ring = (c, X, Y, s) => { if (c.hold > .04) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .014; x.beginPath(); x.arc(X, Y, s * .34, -TAU / 4, -TAU / 4 + TAU * clamp(c.hold / HOLD, 0, 1)); x.stroke(); } };
    if (scene) {
      const now = performance.now(); scene.seat(P, this.W, this.H, !this.touch); const art = scene.render({ Q, duel, bot: this.mode.id === 'robot', t: t0, dt: Math.min(.1, (now - (this.pairsLast || now)) / 1000) }); this.pairsLast = now; x.globalAlpha = this.touch ? 1 : .92; x.drawImage(art, 0, 0, this.W, this.H); x.globalAlpha = 1; for (const { c, x: X, y: Y } of this.pairsSpots()) ring(c, X, Y, P.s * .9);
    } else for (const { c, x: X, y: Y } of this.pairsSpots()) {
      const s = P.s * .9, k = Math.abs(Math.cos(c.up * Math.PI)), face = c.up > .5, lift = Math.sin(c.up * Math.PI) * s * .06; x.save(); x.translate(X, Y - lift); x.scale(Math.max(.03, k), 1); x.fillStyle = '#0006'; x.beginPath(); x.roundRect(-s / 2, -s / 2 + s * .05 + lift, s, s, s * .13); x.fill();
      if (!face) {
        box(-s / 2, -s / 2, s, s, s * .13, '#7a4dff'); box(-s * .41, -s * .41, s * .82, s * .82, s * .09, '#9470ff', '#b9a2ff'); x.fillStyle = '#b9a2ff'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.beginPath(); x.arc(a * s * .3, b * s * .3, s * .035, 0, TAU); x.fill(); } const q = s * .5; x.drawImage(sprite('yıldız'), -q / 2, -q / 2, q, q);
      } else {
        if (c.won && !duel) x.globalAlpha = .75; box(-s / 2, -s / 2, s, s, s * .13, '#fff', c.won ? duel ? TEAM[c.won - 1] : '#1fc24a' : INK, c.won ? s * .06 : U * .006);
        if (c.form === 'rakam') text(c.k, 0, s * .04, s * .66, '#1e5fd8');
        else if (c.form === 'nesne') { const n = c.k, w = n < 2 ? 1 : n < 5 ? 2 : 3, h = Math.ceil(n / w), g = s * .84 / Math.max(w, h, 1.6); for (let i = 0; i < n; i++) { const row = i / w | 0, m = Math.min(w, n - row * w); x.drawImage(sprite('elma'), (i % w - (m - 1) / 2) * g - g / 2, (row - (h - 1) / 2) * g - g / 2, g, g); } }
        else { const q = s * .92; x.drawImage(sprite(c.k), -q / 2, -q / 2, q, q); }
      }
      x.restore(); ring(c, X, Y, s);
    }
    // Oyuncular: sırası gelen büyür; bitince kazanan yıldız alır.
    const { x: X, y: Y } = P.chips; if (duel) for (const i of [0, 1]) {
      const done = Q.end > 0, on = done ? Q.wins[i] >= Q.wins[1 - i] : Q.turn === i, w = U * .23, h = U * .115 * (on ? 1.12 + .03 * Math.sin(t0 * 6) : .9), cx = X + (i ? 1 : -1) * U * .135, r = h * .34; x.globalAlpha = on ? 1 : .6; box(cx - w / 2, Y - h / 2, w, h, h / 2, TEAM[i], on ? '#fff' : INK, U * .008);
      const fx = cx - w / 2 + h / 2; if (i && this.mode.id === 'robot') { x.strokeStyle = INK; x.lineWidth = U * .005; x.beginPath(); x.moveTo(fx, Y - r); x.lineTo(fx, Y - r * 1.3); x.stroke(); box(fx - r, Y - r * .85, r * 2, r * 1.7, r * .45, '#dfe8ff', INK, U * .005); x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(fx + k * r * .42, Y - r * .15, r * .2, 0, TAU); x.fill(); } x.beginPath(); x.moveTo(fx - r * .35, Y + r * .42); x.lineTo(fx + r * .35, Y + r * .42); x.stroke(); }
      else { x.fillStyle = '#fff'; x.beginPath(); x.arc(fx, Y, r, 0, TAU); x.fill(); x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(fx + k * r * .35, Y - r * .2, r * .13, 0, TAU); x.fill(); } x.strokeStyle = INK; x.lineWidth = r * .14; x.beginPath(); x.arc(fx, Y + r * .05, r * .45, .3, Math.PI - .3); x.stroke(); }
      text(Q.wins[i], cx + w * .22, Y + h * .04, h * .6, '#fff'); if (done && on) { const q = U * .1; x.drawImage(sprite('yıldız'), cx - q / 2, Y + h * .2, q, q); } x.globalAlpha = 1;
    } else for (let i = 0; i < BOARDS.length; i++) { x.fillStyle = i < Q.round || Q.end > 0 && i === Q.round ? '#1fc24a' : i === Q.round ? '#ffcb2e' : '#fff'; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.arc(X + (i - 1) * U * .08, Y, U * (i === Q.round ? .026 : .02), 0, TAU); x.fill(); x.stroke(); }
    x.restore();
  },
});
