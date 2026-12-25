// Kaç parmak?: ekrandaki nesneleri say, o kadar parmak göster.
// Kamerada iki elin açık parmakları toplanır, sayı kısa süre sabit kalınca cevap olur. Yanlış sayı ceza değildir; robot hep gördüğü sayıyı söyler.
// Kamerasız oyunda çizilmiş ellerin parmaklarına dokunulur, her dokunuş bir parmağı kaldırır ya da indirir.
import { handUp, raised } from './hand.js';
import { handLines } from './kukla.js';
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './seek.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [8, 14, 19];
GAMES.push({ id: 'count', icon: 'parmak', art: ART, front: true, modes: ['bes', 'on', 'topla', 'cikar'].map(id => ({ id, stars: STARS })) });
SPRITES.push('parmak');

export const ROUNDS = 10, HOLD = .75, COUNT = 12, SHOW = 22;   // soru sayısı, bekleme, nesneler kendini saymaya başlar, eller cevabı gösterir
const THINGS = ['elma', 'portakal', 'limon', 'erik', 'yıldız', 'ördek', 'ayı', 'araba', 'roket', 'gemi'], TIPS = [4, 8, 12, 16, 20], COLORS = ['#ff3d5a', '#ff8a14', '#1fc24a', '#1e7bff', '#a03cff'], LIFT = .28;
// n: gösterilecek parmak. a ve b: toplanan ya da çıkan nesneler. İlk sorular küçük sayılarla gelir.
export function newCount(mode, k, last) {
  for (;;) {
    let n, a, b = 0;
    if (mode === 'bes') a = n = int(1, k < 3 ? 3 : 5); else if (mode === 'on') a = n = k < 3 ? int(2, 5) : int(4, 10);
    else if (mode === 'topla') { n = k < 4 ? int(2, 5) : int(5, 10); a = int(1, n - 1); b = n - a; } else { a = k < 4 ? int(2, 5) : int(5, 10); b = int(1, a - 1); n = a - b; }
    if (n === last) continue;
    const thing = pickOne(THINGS); return { n, a, b, k, thing, other: mode === 'topla' ? pickOne(THINGS.filter(t => t !== thing)) : thing, t: 0, hold: 0, done: 0, at: -1, seen: null, helped: false };
  }
}

// El takibi bazen aynı eli iki kez bulur; üst üste duran iki elden biri sayılmaz.
const palm = (h, a) => [0, 5, 9, 17].reduce((s, i) => s + h.l[i][a], 0) / 4;
export const apart = hands => hands.filter((h, i) => !hands.slice(0, i).some(o => Math.hypot(palm(o, 'x') - palm(h, 'x'), palm(o, 'y') - palm(h, 'y')) < Math.max(o.hs, h.hs) * .4));

Object.assign(Game.prototype, {
  countPlace() {
    const { U, W, H } = this, tall = H > W * 1.5, mid = !tall && H > W * 1.05, sum = this.mode.id === 'topla' || this.mode.id === 'cikar', hands = this.mode.id === 'bes' ? 1 : 2;
    const w = tall ? W * .92 : Math.min(W * .6, U * 1.02), h = tall ? U * .42 : mid ? U * .36 : H * .33, y = tall ? U * .4 : mid ? U * .37 : H * .175, x = W / 2 - w / 2, low = y + h;
    const s = tall ? U * .27 : Math.min(x * .92, U * .34), bot = tall ? { x: W * .2, y: low + U * .19, s } : { x: x / 2, y: H * .4, s }, r = tall ? U * .085 : Math.min(U * .085, x * .34), say = tall ? { x: W * .44, y: low + U * .16, r } : { x: x / 2, y: H * .4 + s * .55 + r * 1.25, r };
    const size = hands > 1 ? Math.min(U * .44, W * .46, H * .41) : Math.min(U * .46, H * .43), wrist = tall ? H - U * .1 : H * .985;
    return { x, y, w, h, tall, sum, bot, say, size, hands: hands > 1 ? [{ x: W / 2 - size * .56, y: wrist, flip: false }, { x: W / 2 + size * .56, y: wrist, flip: true }] : [{ x: W / 2 - size * .03, y: wrist, flip: false }] };
  },
  // Nesnelerin yerleri: beşerli sıralar, çocuk onluk çerçevesinde sayar.
  countThings() {
    const C = this.count_, P = this.countPlace(), all = this.mode.id === 'cikar' ? C.a : C.a + C.b, rows = all > 5 ? 2 : 1, h = P.h * (P.sum ? .7 : 1), c = Math.min(P.w * .94 / 5, h * .92 / rows, this.U * .24), first = Math.min(5, all);
    return Array.from({ length: all }, (_, i) => ({ x: P.x + P.w / 2 + (i % 5 - (first - 1) / 2) * c, y: P.y + h / 2 + ((i / 5 | 0) - (rows - 1) / 2) * c, c, name: i < C.a ? C.thing : C.other, gone: this.mode.id === 'cikar' && i >= C.n }));
  },
  // Çizilmiş ellerin parmakları, soldan sağa. Kapalı parmak da dokununca bulunur.
  countSpots() {
    const P = this.countPlace(); return P.hands.flatMap((h, k) => { const l = handUp([1, 1, 1, 1, 1], h.x, h.y, P.size, h.flip), f = TIPS.map((t, i) => ({ k, i, x: (l[t].x + l[t - 1].x) / 2, y: (l[t].y + l[t - 1].y) / 2, a: l[t - 3], b: l[t] })); return h.flip ? f : f.reverse(); });
  },
  countFingers(dt, hands) {
    const C = this.count_; if (!this.touch) return hands.length ? apart(hands).reduce((n, h) => n + raised(h.l).filter(Boolean).length, 0) : null;
    const up = this.up_ ||= [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], size = this.countPlace().size;
    for (const h of hands) if (h.tap && !C.done) {
      const p = h.l[8], far = s => { const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = clamp(((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(p.x - s.a.x - dx * t, p.y - s.a.y - dy * t); }, [s] = this.countSpots().sort((a, b) => far(a) - far(b));
      if (far(s) < size * .17) { h.tap = false; up[s.k][s.i] ^= 1; this.say(up[s.k][s.i] ? 'pop' : 'tick', .5); }
    }
    this.lift = up.map((u, k) => u.map((v, i) => { const o = this.lift?.[k][i] ?? 0; return o + (v - o) * (1 - Math.exp(-dt * 16)); }));
    return up.flat().reduce((a, b) => a + b, 0);
  },
  count(dt, hands) {
    this.stars = this.mode.stars; const C = this.count_ ||= newCount(this.mode.id, 0); C.t += dt; const seen = this.countFingers(dt, hands);
    if (C.done) {
      // Cevaptan sonra nesneler sırayla zıplar ve sayılır.
      C.done += dt; const at = Math.min(C.n, Math.floor((C.done - .25) / LIFT)); if (at > C.at && at < C.n) { C.at = at; this.countNote(at); } if (at >= C.n && !C.cheer) { C.cheer = true; this.confetti(); this.say('star'); }
      if (C.done > .25 + C.n * LIFT + 1.3) { if (C.k + 1 >= ROUNDS) { this.finish(); return; } this.up_ = null; this.count_ = newCount(this.mode.id, C.k + 1, C.n); } return;
    }
    // Uzun süre cevap gelmezse nesneler kendini sayar, daha sonra eller cevabı gösterir. Süre yalnızca bekletir, puan kırmaz; yardım gelince soru bir puandır.
    if (C.t > COUNT) { C.helped = true; const f = (C.t - COUNT) % (C.n * .55 + 1.6), i = Math.floor(f / .55); if (i < C.n) { if (i !== C.at) this.countNote(i); C.at = i; } else C.at = C.n; }
    C.away = seen ? 0 : (C.away || 0) + dt;
    // Bir iki karede sayı şaşabilir: son yedi karenin ortancasına bakılır.
    if (seen !== null) { C.votes = [...(C.votes || []), seen].slice(-7); const m = [...C.votes].sort((a, b) => a - b); C.seen = m[m.length >> 1]; } else if (C.away > .4) { C.seen = null; C.votes = []; }
    if (C.seen === C.n) C.hold += dt; else C.hold = Math.max(0, C.hold - dt * 2.5);
    if (C.hold >= HOLD) {
      const P = this.countPlace(), g = C.helped ? 1 : 2; C.done = .001; C.at = -1; C.seen = C.n; this.gain(g, P.say.x, P.say.y - P.say.r); this.right_ = (this.right_ || 0) + 1; this.series = C.helped ? 0 : this.series + 1; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(P.say.x, P.say.y, '#ffcb2e', 20);
    }
  },
  countNote(i) { try { this.sound?.note(523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i] / 12), .4, .45, 0, 'marimba'); } catch (e) { console.warn(e); } },
  countBadge(x, n, X, Y, r, c) { x.fillStyle = c; x.strokeStyle = '#fff'; x.lineWidth = r * .22; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.stroke(); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(n, X, Y + r * .08); },
  // Maskotun eli: koyu avuç, beyaz parmaklar, turkuaz bilezik ve takip çizgileri. Kalkan parmağın ucu renklenir.
  countHand(x, up, X, Y, size, flip) {
    const l = handUp(up, X, Y, size, flip), chains = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]], path = c => { x.beginPath(); c.forEach((i, k) => x[k ? 'lineTo' : 'moveTo'](l[i].x, l[i].y)); }, w = l[0], e = size * .05;
    x.lineCap = x.lineJoin = 'round'; for (const [q, c] of [[e, INK], [0, '#f6efff']]) { x.strokeStyle = c; x.lineWidth = size * .34 + q; x.beginPath(); x.moveTo(w.x, w.y + size * .16); x.lineTo(w.x, w.y + size * .5); x.stroke(); }
    for (const [q, c] of [[e, INK], [0, '#2b2747']]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = size * .15 + q; path([0, 1, 5, 9, 13, 17]); x.closePath(); x.fill(); x.stroke(); }
    for (const [q, c] of [[e, INK], [0, '#fff']]) { x.strokeStyle = c; x.lineWidth = size * .15 + q; for (const f of chains) { path(f); x.stroke(); } }
    for (const [q, c] of [[e, INK], [0, '#12b3a8']]) { x.strokeStyle = c; x.lineWidth = size * .085 + q; x.beginPath(); x.moveTo(w.x - size * .15, w.y + size * .13); x.lineTo(w.x + size * .15, w.y + size * .13); x.stroke(); }
    x.strokeStyle = '#1c143038'; x.lineWidth = size * .014; for (const f of chains.slice(1)) if (up[chains.indexOf(f)] < .5) { x.beginPath(); x.arc(l[f[3]].x, l[f[3]].y, size * .065, 0, TAU); x.stroke(); }
    handLines(x, l, size * .018); return l;
  },
  countDraw(x) {
    const C = this.count_; if (!C || this.over) return; const { U } = this, P = this.countPlace(), t = this.clock, S = P.say, ok = !!C.done, text = (s, X, Y, size, c = INK, line = '#fff') => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .16; x.strokeStyle = line; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    x.save();
    for (let i = 0; i < ROUNDS; i++) { x.fillStyle = i < C.k || i === C.k && ok ? '#3ed35c' : i === C.k ? '#ffcb2e' : '#ffffff70'; x.strokeStyle = INK; x.lineWidth = U * .005; x.beginPath(); x.arc(this.W / 2 + (i - (ROUNDS - 1) / 2) * U * .038, P.y - U * .035, U * .011, 0, TAU); x.fill(); x.stroke(); }
    x.globalAlpha = this.touch ? 1 : .84; x.fillStyle = '#fff'; x.strokeStyle = ok ? '#1fc24a' : INK; x.lineWidth = U * .012; x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, U * .05); x.fill(); x.stroke(); x.globalAlpha = 1;
    // Nesneler sırayla düşer. Sayılırken sırası gelen zıplar, üstünde sayısı kalır.
    const list = this.countThings(), counting = ok || C.t > COUNT; list.forEach((o, i) => {
      const f = clamp((C.t - i * .09) * 3.2, 0, 1), e = 1 - (1 - f) ** 3, since = ok ? C.done - .25 - i * LIFT : 9, hop = !o.gone && counting && (ok ? since > 0 && since < .5 : C.at === i) ? Math.abs(Math.sin((ok ? since : t) * 6.28)) * .16 : 0, wob = Math.sin(t * 2 + i * 1.7) * .04, q = o.c * .9;
      if (!f) return; x.save(); x.translate(o.x, o.y - (1 - e) * U * .3 - hop * o.c); x.rotate(wob); x.globalAlpha = e * (o.gone ? .32 : 1); x.drawImage(sprite(o.name), -q / 2, -q / 2, q, q); x.restore();
      if (o.gone && f === 1) { x.lineCap = 'round'; for (const [c, w] of [['#fff', .13], ['#e5203a', .08]]) { x.strokeStyle = c; x.lineWidth = o.c * w; const r = o.c * .26; x.beginPath(); x.moveTo(o.x - r, o.y - r); x.lineTo(o.x + r, o.y + r); x.moveTo(o.x + r, o.y - r); x.lineTo(o.x - r, o.y + r); x.stroke(); } }
      if (!o.gone && counting && i <= C.at) this.countBadge(x, i + 1, o.x + o.c * .3, o.y - o.c * .3 - hop * o.c, Math.min(o.c * .19, U * .034), COLORS[i % 5]);
    });
    if (P.sum) { const s = `${C.a} ${this.mode.id === 'topla' ? '+' : '−'} ${C.b} = ${ok ? C.n : '?'}`; text(s, P.x + P.w / 2, P.y + P.h * .84, Math.min(P.h * .27, P.w / s.length * 1.5), ok ? '#12803a' : INK); }
    // Robot gördüğü parmak sayısını söyler; doğru sayıda halka dolar.
    const b = P.bot, img = sprite(ok ? 'robot-sevinc' : C.away > 8 ? 'robot-uyku' : C.t < 1.6 ? 'robot-merhaba' : C.hold > .1 ? 'robot-tamam' : 'robot-dusun'), up = ok ? Math.abs(Math.sin(t * 8)) * .1 : Math.sin(t * 2.6) * .03; x.save(); x.translate(b.x, b.y - up * b.s); x.rotate(Math.sin(t * 1.9) * .05); x.drawImage(img, -b.s / 2, -b.s / 2, b.s, b.s); x.restore();
    x.fillStyle = ok ? '#1fc24a' : '#fff'; x.strokeStyle = INK; x.lineWidth = U * .01; x.beginPath(); x.arc(S.x, S.y, S.r, 0, TAU); x.fill(); x.stroke(); text(C.seen ?? '?', S.x, S.y + S.r * .07, S.r * 1.25, ok ? '#fff' : C.seen == null ? '#9a90b8' : INK, ok ? '#0f6b2f' : '#fff');
    const h = ok ? 1 : clamp(C.hold / HOLD, 0, 1); if (h > .02) { x.strokeStyle = ok ? '#7dff9b' : '#ffcb2e'; x.lineWidth = U * .016; x.lineCap = 'round'; x.beginPath(); x.arc(S.x, S.y, S.r * 1.16, -TAU / 4, -TAU / 4 + TAU * h); x.stroke(); }
    // Çok bekleyen çocuğa cevap küçük ellerle gösterilir.
    if (C.t > SHOW && !ok) { const s = S.r * 1.5, y = S.y + (P.tall ? s * .5 : S.r * 1.35 + s * 1.05), left = Math.min(5, C.n), order = n => [1, 2, 3, 4, 0].map((f, i) => [f, i < n ? 1 : 0]).sort((a, b) => a[0] - b[0]).map(v => v[1]), two = C.n > 5; x.save(); x.beginPath(); x.rect(0, 0, this.W, y + s * .12); x.clip(); this.countHand(x, order(left), P.tall ? S.x + S.r * 2.2 : S.x - (two ? s * .5 : 0), y, s, false); if (two) this.countHand(x, order(C.n - 5), P.tall ? S.x + S.r * 2.2 + s * 1.05 : S.x + s * .5, y, s, true); x.restore(); }
    if (this.touch) { let n = 0; const tips = P.hands.map((h, k) => this.countHand(x, this.lift?.[k] || [0, 0, 0, 0, 0], h.x, h.y, P.size, h.flip)); for (const s of this.countSpots()) if (this.up_?.[s.k][s.i]) { const p = tips[s.k][TIPS[s.i]]; this.countBadge(x, ++n, p.x, p.y, P.size * .085, COLORS[(n - 1) % 5]); } }
    x.restore();
  },
  // Kamerada açık parmakların ucuna soldan sağa sayı yazılır. Elin önünde çizilir.
  countFront(x, hands) {
    if (!this.count_ || this.wait > 0 && !this.t) return; const tips = apart(hands).flatMap(h => raised(h.l).map((on, i) => on && { ...h.l[TIPS[i]], r: clamp(h.hs * .13, this.U * .018, this.U * .04) }).filter(Boolean)).sort((a, b) => a.x - b.x); tips.forEach((p, i) => this.countBadge(x, i + 1, p.x, p.y, p.r, COLORS[i % 5]));
  },
});
