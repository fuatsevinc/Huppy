// Ritmi tekrarla: robot kısa bir ritim çalar, oyuncu aynı davulları aynı aralıklarla çalar.
// Renk hafızasından farkı: burada sıra kadar vuruşların arası da önemlidir.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), one = a => a[Math.random() * a.length | 0];
const TIPS = [4, 8, 12, 16, 20], LEAD = .9, AHEAD = .12, HELP = 2, MOST = 16, LONGEST = 8;   // HELP: kaç yanlıştan sonra robot yavaşlar ve sıradaki davulu gösterir; MOST, LONGEST: çocuğun ritminde en çok vuruş ve saniye
// Davullar kalından inceye dizilir. Sayı, klavyedeki tuşudur.
export const DRUMS = [{ n: 'floor', c: '#8f5bff' }, { n: 'tom1', c: '#ff8412' }, { n: 'snare', c: '#2f86ff' }, { n: 'hat', c: '#ffcb2e' }];
// Her harf bir sekizliktir: x vuruş, - boşluk. bpm: dakikadaki dörtlük. tol: kaç sekizlik kayma hoş görülür. ear: notalar gösterilmez, kulakla çalınır.
const beats = s => s.split(' ');
export const RULES = {
  kolay: { pads: [0, 2], bpm: 84, tol: .6, maps: ['x-x-x', 'x-x---x x---x-x', 'x-x-x-x', 'x-x-x---x x---x-x-x', 'x-x---x-x', 'x---x---x-x x-x---x---x', 'x-x-x-x---x x---x-x-x-x', 'x-x---x-x---x'].map(beats) },
  zor: { pads: [0, 1, 2], bpm: 88, tol: .42, maps: ['x-xx-x xx-x-x', 'x-x-xx-x xx--xx-x', 'xx-xx-x x-xxx-x', 'x---xx-x-x x-xx---x-x', 'xxx-x-xx x-xx-xxx', 'x-xx-xx-x xx-xx--x-x', 'xx-x-xx-x-x x-xxx-xx--x', 'x-xx-x-xx-x-x xx-xx-x-xxx'].map(beats) },
  // calm: yalnızca sıra sayılır, yanlış davul ceza değildir. free: ritmi çocuk bulur, robot tekrarlar.
  sakin: { pads: [0, 2], bpm: 72, tol: Infinity, calm: true, maps: ['x-x', 'x-x', 'x-x x---x', 'x-x-x', 'x-x---x x---x-x', 'x-x-x', 'x-x-x---x', 'x-x-x-x'].map(beats) },
  sen: { pads: [0, 1, 2, 3], bpm: 96, tol: Infinity, free: true, maps: Array(8).fill([]) },
  usta: { pads: [0, 1, 2, 3], bpm: 96, tol: .36, ear: true, maps: ['x--x--x xx-x--x', 'x-x--x-x x--x-xx', 'xx--x-x-x x--xx-x-x', 'x--x--x-x- x-xx--x-x', 'xx-x--xx-x x--x-xx-x', 'x--x--x-xx-x xx--xx--x-x', 'x-xx-x--x-xx xx-x-xx--x-x', 'x--x--xx-x-xx-x xx-x--x-xx-x--x'].map(s => beats(s).map(b => b.replace(/-+$/, ''))) },
};
GAMES.push({ id: 'echo', music: true, icon: 'baget', art: ['robot-merhaba', 'robot-dusun', 'robot-sevinc'], behind: true, modes: [{ id: 'kolay' }, { id: 'zor' }, { id: 'usta' }, { id: 'sen', how: 'echoFree' }, { id: 'sakin', how: 'echoCalm' }].map(m => ({ ...m, stars: [10, 16, 22] })) });
SPRITES.push('baget');

// Kalıptaki her vuruşa bir davul seçer: { at: kaçıncı sekizlik, d: davul }. Hep aynı davul gelmez.
export function deal(beat, pads) { const at = [...beat].flatMap((c, i) => c === 'x' ? [i] : []); for (;;) { const l = at.map(a => ({ at: a, d: one(pads) })); if (new Set(l.map(q => q.d)).size > 1) return l; } }
// Çalınan zamanlar kalıba oturuyor mu: her vuruşun sekizlik cinsinden kayması. Herkes biraz hızlı ya da yavaş çalabilir, el takibi gecikebilir;
// bu yüzden önce ortak hız ve başlangıç bulunur, yalnızca vuruşların birbirine göre yeri ölçülür.
export function drift(want, got) {
  const n = want.length, mean = l => l.reduce((s, v) => s + v, 0) / n, a = mean(want), b = mean(got), v = want.reduce((s, w) => s + (w - a) ** 2, 0) || 1, k = clamp(want.reduce((s, w, i) => s + (w - a) * (got[i] - b), 0) / v, .75, 1.35);
  return want.map((w, i) => (got[i] - b) / k - (w - a));
}

Object.assign(Game.prototype, {
  echoPlace() {
    const { U, W, H } = this, n = RULES[this.mode.id].pads.length;
    if (W > H) { const cw = W * .9 / n, r = Math.min(cw * .42, H * .185); return { pads: Array.from({ length: n }, (_, i) => ({ x: W * .5 + (i - (n - 1) / 2) * Math.min(cw, r * 2.7), y: H * .625, r })), lane: { x: W * .2, y: H * .3, w: W * .76, h: H * .15 }, text: { x: W * .4, y: H * .2, z: H * .062, w: W * .42 }, stars: { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) }, robot: { x: W * .1, y: H * .3, z: Math.min(H * .32, W * .17) } }; }
    const slim = H > W * 1.5, end = H - U * (slim ? .3 : .235), cols = slim ? 2 : n, rows = Math.ceil(n / cols), ly = U * (slim ? .7 : .55), lh = U * (slim ? .2 : .17), y0 = ly + lh + U * .03, rh = (end - y0) / rows, r = Math.min(W * .94 / cols * .43, rh / 1.3);
    return { pads: Array.from({ length: n }, (_, i) => { const row = i / cols | 0, inRow = row < rows - 1 ? cols : n - cols * (rows - 1); return { x: W * .5 + (i % cols - (inRow - 1) / 2) * Math.min(W * .94 / cols, r * 2.6), y: y0 + rh * row + rh / 2 - r * .12, r }; }), lane: { x: W * .03, y: ly, w: W * .94, h: lh }, text: { x: W * .6, y: U * (slim ? .59 : .5), z: U * .055, w: W * .72 }, stars: { x: W * (slim ? .6 : .5), y: U * (slim ? .47 : .4), r: U * .034 }, robot: { x: W * .12, y: U * (slim ? .57 : .47), z: U * (slim ? .24 : .16) } };
  },
  // Vurulan yerler. Aynı nesneler kalır: art arda vuruş süresi üstlerinde tutulur.
  echoSpots() { const Q = this.echo_; if (!Q) return []; this.echoPlace().pads.forEach((p, i) => Object.assign(Q.pads[i] ||= { i, hit: 0 }, p)); return Q.pads; },
  echoDeal() { const o = this.echo_, R = RULES[this.mode.id], k = (o?.k ?? -1) + 1; this.echo_ = { k, notes: R.free ? [] : deal(one(R.maps[k]), R.pads.map((_, i) => i)), pads: o?.pads || [], wrong: 0, got: [], off: [], lost: o?.lost || new Set(), phase: R.free ? 'turn' : 'show', t: 0, idle: 0, sent: 0, lit: 0, over: false }; },
  echoLen() { return 30 / RULES[this.mode.id].bpm * (this.echo_?.wrong >= HELP ? 1.3 : 1); },
  // Sıradaki davul: küçüklerde hep, öbürlerinde yanlışlardan sonra gösterilir.
  echoNext() { const Q = this.echo_, R = RULES[this.mode.id]; return Q.phase === 'turn' && !R.free && (R.calm || Q.wrong >= HELP) ? Q.notes[Q.got.length]?.d ?? null : null; },
  echoStars() { const Q = this.echo_, bad = Q.off.filter(v => Math.abs(v) > RULES[this.mode.id].tol).length; return Math.max(1, 3 - Q.wrong - (!bad ? 0 : bad * 3 <= Q.notes.length ? 1 : 2)); },
  echoHit(i, v = .8, wait = 0) { try { this.sound?.drum(DRUMS[RULES[this.mode.id].pads[i]].n, v, 'rock', wait); } catch (e) { console.warn(e); } },
  echoShow() { Object.assign(this.echo_, { phase: 'show', t: 0, sent: 0, lit: 0, got: [], off: [], idle: 0 }); },
  echo(dt, hands) {
    this.stars = this.mode.stars; if (!this.echo_) this.echoDeal(); const Q = this.echo_, R = RULES[this.mode.id], len = this.echoLen(), N = Q.notes, pads = this.echoSpots(); Q.t += dt; for (const p of pads) p.hit = Math.max(0, p.hit - dt * 4);
    // Eller her karede izlenir ki sıra oyuncuya geçince davulun üstünde duran el vurmuş sayılmasın.
    // Kaybolup dönen elin geri sıçraması da vuruş değildir; davulun içinde dönen el, çıkıp girmeden vuramaz.
    const seen = hands.filter(h => !h.lost), back = seen.filter(h => Q.lost.has(h.id)); Q.lost = new Set(hands.filter(h => h.lost).map(h => h.id)); for (const h of back) for (const p of pads) if (h.l.some(q => Math.hypot(q.x - p.x, (q.y - p.y) * 2) < p.r)) (this.inside ||= new Map()).set(h.id + '/' + p.i, this.clock);
    const hits = this.strikes(seen.filter(h => !back.includes(h)), pads, dt, (p, a, b) => { const dy = q => p.y + (q.y - p.y) * 2, ax = a.x, ay = dy(a), dx = b.x - ax, ey = dy(b) - ay, k = clamp(((p.x - ax) * dx + (p.y - ay) * ey) / (dx * dx + ey * ey || 1), 0, 1); return Math.hypot(ax + dx * k - p.x, ay + ey * k - p.y) < p.r; }, true);
    if (Q.phase === 'show') {
      // Ses biraz önceden sıraya konur ki kare atlansa da ritim bozulmasın.
      for (; Q.sent < N.length && LEAD + N[Q.sent].at * len < Q.t + AHEAD; Q.sent++) this.echoHit(N[Q.sent].d, .85, Math.max(0, LEAD + N[Q.sent].at * len - Q.t));
      for (; Q.lit < N.length && LEAD + N[Q.lit].at * len <= Q.t; Q.lit++) pads[N[Q.lit].d].hit = 1;
      const rest = Q.t - LEAD - N.at(-1).at * len; if (R.free) { if (rest > .8) this.echoWon(); return; }
      // Robot biter bitmez çalan çocuğun ilk vuruşu da sayılır.
      if (rest <= (hits.length ? .2 : .55)) return; Object.assign(Q, { phase: 'turn', t: 0, idle: 0 });
    }
    if (Q.phase === 'miss') { if (Q.t > 1.5) this.echoShow(); return; }
    if (Q.phase === 'end') { if (Q.t > .35) this.echoWon(); return; }
    if (Q.phase === 'won') { if (Q.t > 2.4) { if (Q.k >= R.maps.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.echoDeal(); } return; }
    if (R.free) {
      for (const [p, v] of hits) if (N.length < MOST) { p.hit = 1; Q.idle = 0; this.echoHit(p.i, .4 + .6 * v); this.burst(p.x, p.y, DRUMS[R.pads[p.i]].c, 8, .7); Q.from = N.length ? Q.from : Q.t; N.push({ at: (Q.t - Q.from) / len, d: p.i }); Q.got.push(Q.t / len); }
      // Çocuk durunca robot aynı ritmi çalar.
      Q.idle += dt; if (N.length && (Q.idle > (N.length > 1 ? 1.4 : 3) || N.length >= MOST && Q.idle > .5 || Q.t - Q.from > LONGEST)) this.echoShow(); return;
    }
    // Vurmadan beklenirse robot cezasız yeniden çalar.
    Q.idle += dt; if (Q.idle > (Q.got.length ? R.calm ? 9 : 4 : 7)) { this.echoShow(); return; }
    for (const [p, v] of hits) {
      p.hit = 1; Q.idle = 0; this.echoHit(p.i, .4 + .6 * v); this.burst(p.x, p.y, DRUMS[R.pads[p.i]].c, 8, .7);
      if (p.i !== N[Q.got.length].d) { if (R.calm) continue; Q.wrong++; this.series = 0; Object.assign(Q, { phase: 'miss', t: 0, got: [] }); this.say('miss', .8); return; }
      Q.got.push(Q.t / len); if (Q.got.length === N.length) { Q.off = drift(N.map(q => q.at), Q.got); Object.assign(Q, { phase: 'end', t: 0 }); return; }
    }
  },
  echoWon() { const Q = this.echo_, n = this.echoStars(), { lane: L } = this.echoPlace(); Q.phase = 'won'; Q.t = 0; this.gain(n, L.x + L.w / 2, L.y); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.say('star'); for (const p of Q.pads) this.burst(p.x, p.y, DRUMS[RULES[this.mode.id].pads[p.i]].c, 8, .9); },
  // Ekrandaki kısa yazı.
  echoWord() { const Q = this.echo_, w = T.echoWords; if (RULES[this.mode.id].free) return w[Q.phase === 'show' ? 6 : Q.phase === 'won' ? 7 : 5]; if (RULES[this.mode.id].calm && Q.phase === 'won') return w[7]; return Q.phase === 'show' ? w[0] : Q.phase === 'miss' ? w[2] : Q.phase === 'won' ? w[Q.off.some(v => Math.abs(v) > RULES[this.mode.id].tol) ? 4 : 3] : w[1]; },

  // ---- çizim
  echoDraw(x) {
    const Q = this.echo_; if (!Q || this.over) return; const { U, W, H } = this, P = this.echoPlace(), R = RULES[this.mode.id], t = this.clock, cam = !this.touch, won = Q.phase === 'won', show = Q.phase === 'show', len = this.echoLen(), N = Q.notes;
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!this.view?.fon) { x.globalAlpha = cam ? .45 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cam ? '#3a1246' : '#ffe3f1'); g.addColorStop(1, cam ? '#1a0c33' : '#c9a5f2'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    this.handsBehind?.(x);   // kamerada gerçek el davulların arkasında
    // Nota şeridi: soldan sağa zaman, satırlar davul. Notaların arası, vuruşların arası kadardır.
    const L = P.lane, last = N.at(-1)?.at || 0, step = (L.w - L.h) / Math.max(last, 6), X = a => L.x + L.h * .5 + (Math.max(last, 6) - last) * step / 2 + a * step, n = R.pads.length, Y = d => L.y + L.h * (n === 1 ? .5 : .2 + .6 * (n - 1 - d) / (n - 1)), r = Math.min(L.h * .17, step * .46);
    x.beginPath(); x.roundRect(L.x, L.y, L.w, L.h, L.h * .2); x.fillStyle = cam ? '#ffffffe0' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = L.h * .03; x.stroke(); x.save(); x.clip();
    for (let a = 0; a <= last; a++) { x.strokeStyle = a % 2 ? '#1c143014' : '#1c14302e'; x.lineWidth = L.h * .015; x.beginPath(); x.moveTo(X(a), L.y + L.h * .08); x.lineTo(X(a), L.y + L.h * .92); x.stroke(); }
    const head = show ? (Q.t - LEAD) / len : Q.phase === 'turn' && Q.got.length ? Q.t / len - Q.got[0] : -1; if (head >= 0 && head <= last + .6) { x.strokeStyle = '#ff4f8b'; x.lineWidth = L.h * .035; x.beginPath(); x.moveTo(X(head), L.y); x.lineTo(X(head), L.y + L.h); x.stroke(); }
    N.forEach((q, i) => {
      const done = i < Q.got.length, open = !R.ear || won || Q.phase === 'end' || done, c = DRUMS[R.pads[q.d]].c, now = show && i === Q.lit - 1 ? Math.max(0, 1 - (head - q.at) / 1.4) : 0, y = open ? Y(q.d) : L.y + L.h / 2; if (!open && show && i >= Q.lit) return;
      x.beginPath(); x.arc(X(q.at), y, r * (1 + now * .3), 0, TAU); x.globalAlpha = show || done || won || Q.phase === 'end' ? 1 : .45; x.fillStyle = open ? c : '#b9b0cc'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); if (open) txt(x, String(q.d + 1), X(q.at), y + r * .06, r * 1.2, INK); x.globalAlpha = 1;
      // Çalınan yer: yeşil çizgi ritimde, turuncu çizgi kaçık.
      if (Q.off.length && !R.calm) { const v = Q.off[i], ok = Math.abs(v) <= R.tol; x.strokeStyle = ok ? '#1fa64a' : '#ff7a00'; x.lineWidth = r * .34; x.beginPath(); x.moveTo(X(q.at + v), L.y + L.h * .86); x.lineTo(X(q.at + v), L.y + L.h * .97); x.stroke(); }
    }); x.restore();
    // Davullar.
    const next = this.echoNext();
    for (const p of Q.pads) {
      const D = DRUMS[R.pads[p.i]], h = p.hit, s = p.r * 2.5; x.save(); x.translate(p.x, p.y + h * p.r * .08); if (cam) { x.globalAlpha = .95; }
      if (D.n === 'hat') { for (const [c, w] of [[INK, .1], ['#d5d5de', .055]]) { x.strokeStyle = c; x.lineWidth = p.r * w; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, p.r * .72); x.stroke(); } x.rotate(Math.sin(t * 32) * h * .14); } else x.scale(1, 1 - h * .06);
      x.drawImage(sprite('d-' + D.n), -s / 2, -s / 2, s, s); if (h > .02) { x.globalAlpha = h; x.strokeStyle = D.c; x.lineWidth = p.r * .1; const k = 1.05 + (1 - h) * .3; x.beginPath(); x.ellipse(0, 0, p.r * k, p.r * k * .5, 0, 0, TAU); x.stroke(); } x.restore();
      if (p.i === next) { const z = .5 + .5 * Math.sin(t * 7); for (const [c, w] of [[INK, .16], ['#fff', .1], [D.c, .05]]) { x.strokeStyle = c; x.lineWidth = p.r * w; x.beginPath(); x.ellipse(p.x, p.y, p.r * (1.04 + .1 * z), p.r * (.6 + .06 * z), 0, 0, TAU); x.stroke(); } }
      const b = p.r * .17, by = p.y + p.r * .5; x.beginPath(); x.arc(p.x, by, b, 0, TAU); x.fillStyle = D.c; x.fill(); x.strokeStyle = INK; x.lineWidth = b * .18; x.stroke(); txt(x, String(p.i + 1), p.x, by + b * .06, b * 1.25, INK);
    }
    const w = P.text, S = P.stars, k = this.echoStars(); x.font = `700 ${w.z}px ${FONT}`; const word = this.echoWord(), m = x.measureText(word).width, z = w.z * Math.min(1, w.w / m); x.font = `700 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .2; x.strokeText(word, w.x, w.y); x.fillStyle = Q.phase === 'turn' ? '#ffe14d' : '#fff'; x.fillText(word, w.x, w.y);
    for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < k ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < k ? '#ffcb2e' : '#1c143040');
    const B = P.robot, beat = show && Q.lit ? Q.pads.reduce((s, p) => Math.max(s, p.hit), 0) : 0; x.drawImage(sticker(won ? 'robot-sevinc' : show ? 'robot-merhaba' : 'robot-dusun'), B.x - B.z / 2, B.y - B.z / 2 + beat * B.z * .06 + Math.sin(t * 2) * B.z * .02, B.z, B.z);
    x.restore();
  },
  // El arkada kaldığı için parmak uçları küçük halkalarla önde gösterilir.
  echoFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const i of TIPS) for (const [c, w] of [[INK, .01], ['#ffe14d', .005]]) { x.beginPath(); x.arc(l[i].x, l[i].y, U * .014, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function txt(x, s, X, Y, z, c) { x.font = `700 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); }
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
