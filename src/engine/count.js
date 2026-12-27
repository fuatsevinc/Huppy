// Kaç parmak?: ekrandaki nesneleri say, o kadar parmak göster.
// Kamerada iki elin açık parmakları toplanır, sayı kısa süre sabit kalınca cevap olur. Yanlış sayı ceza değildir; robot hep gördüğü sayıyı söyler.
// Kamerasız oyunda çizilmiş ellerin parmaklarına dokunulur, her dokunuş bir parmağı kaldırır ya da indirir.
import { handUp, raised } from './hand.js';
import { handLines } from './kukla.js';
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { hush, speak } from './speak.js';
import './seek.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + (Math.random() * (b - a + 1) | 0), pickOne = a => a[Math.random() * a.length | 0];
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [8, 14, 19];
GAMES.push({ id: 'count', icon: 'parmak', art: ART, front: true, modes: [{ id: 'bes' }, { id: 'on' }, { id: 'topla' }, { id: 'cikar' }, { id: 'tamamla', how: 'countFill' }, { id: 'bak', how: 'countLook' }, { id: 'sakin', how: 'countCalm' }].map(m => ({ ...m, stars: STARS })) });
SPRITES.push('parmak');

export const ROUNDS = 10, HOLD = .75, COUNT = 12, SHOW = 22, NEAR = 25;   // soru sayısı, bekleme, nesneler kendini saymaya başlar, eller cevabı gösterir, bir parmaklık yanılma da kabul edilir
const THINGS = ['elma', 'portakal', 'limon', 'erik', 'yıldız', 'ördek', 'ayı', 'araba', 'roket', 'gemi'], TIPS = [4, 8, 12, 16, 20], COLORS = ['#ff3d5a', '#ff8a14', '#1fc24a', '#1e7bff', '#a03cff'], LIFT = .28;
// n: gösterilecek parmak. a ve b: toplanan ya da çıkan nesneler. İlk sorular küçük sayılarla gelir.
// tamamla: a nesne var, n tane daha gerekir (beşe, sonra ona). bak: nesneler kısa süre görünür, sonra kart kapanır.
const RANGE = { bes: k => [1, k < 3 ? 3 : 5], on: k => k < 3 ? [2, 5] : [4, 10], topla: k => k < 4 ? [2, 5] : [5, 10], cikar: k => k < 4 ? [2, 5] : [5, 10], tamamla: k => [1, k < 4 ? 4 : 9], bak: k => [k < 3 ? 1 : 3, k < 3 ? 3 : k < 7 ? 5 : 8], sakin: k => [1, k < 2 ? 2 : k < 5 ? 3 : 5] };
const SUMS = ['topla', 'cikar', 'tamamla'], ONE = ['bes', 'sakin'];
// used: daha önce sorulan cevaplar. Az sorulan sayı öne geçer, böylece on soruda sürümün bütün sayıları görülür.
export function newCount(mode, k, last, used = []) {
  let best, low = Infinity;
  for (let i = 0; i < 16; i++) {
    const [lo, hi] = RANGE[mode](k), v = int(lo, hi); let n = v, a = v, b = 0;
    if (mode === 'topla') { a = int(1, n - 1); b = n - a; } else if (mode === 'cikar') { b = int(1, a - 1); n = a - b; } else if (mode === 'tamamla') a = (k < 4 ? 5 : 10) - n;
    const seen = used.filter(u => u === n).length; if (n !== last && seen < low) { best = { n, a, b }; low = seen; }
  }
  if (!best) return newCount(mode, k, last, used);
  const thing = pickOne(THINGS); return { ...best, k, used: [...used, best.n], thing, other: mode === 'topla' ? pickOne(THINGS.filter(t => t !== thing)) : thing, t: 0, hold: 0, done: 0, at: -1, seen: null, steady: 0, helped: false };
}

// El takibi bazen aynı eli iki kez bulur; üst üste duran iki elden biri sayılmaz.
const palm = (h, a) => [0, 5, 9, 17].reduce((s, i) => s + h.l[i][a], 0) / 4;
export const apart = hands => hands.filter((h, i) => !hands.slice(0, i).some(o => Math.hypot(palm(o, 'x') - palm(h, 'x'), palm(o, 'y') - palm(h, 'y')) < Math.max(o.hs, h.hs) * .4));

Object.assign(Game.prototype, {
  countPlace() {
    const { U, W, H } = this, tall = H > W * 1.5, mid = !tall && H > W * 1.05, sum = SUMS.includes(this.mode.id), hands = ONE.includes(this.mode.id) ? 1 : 2;
    // Yan telefonda sağ üstte sürüm adı durur; altında kalan nesne sayılamayacağı için kart onun soluna sığdırılır.
    const phone = W > H && Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500 ? W / globalThis.innerWidth : 0, edge = W - 225 * phone;
    const w = tall ? W * .92 : phone ? Math.min(W * .6, U * .96, edge - W * .2) : Math.min(W * .6, U * .96), h = tall ? U * .42 : mid ? U * .36 : H * .33, y = tall ? U * .4 : mid ? U * .37 : H * .175, x = phone ? Math.min(W / 2, edge - w / 2) - w / 2 : W / 2 - w / 2, low = y + h, dots = phone ? Math.min(x + w / 2, W - 310 * phone - U * .19) : W / 2;
    const s = tall ? U * .27 : Math.min(x * .92, U * .34), bot = tall ? { x: W * .2, y: low + U * .19, s } : { x: x / 2, y: H * .4, s }, r = tall ? U * .085 : Math.min(U * .085, x * .34), say = tall ? { x: W * .44, y: low + U * .16, r } : { x: x / 2, y: H * .4 + s * .55 + r * 1.25, r };
    const size = hands > 1 ? Math.min(U * .44, W * .46, H * .41) : Math.min(U * .46, H * .43), wrist = tall ? H - U * .1 : H * .985;
    const ms = tall ? U * .32 : mid ? U * .26 : Math.min(x * .9, H * .33), model = tall ? { x: W * .77, y: low + U * .4, s: ms } : { x: W - Math.max(x / 2, ms * .55), y: low + ms * (mid ? 1.15 : .6), s: ms };   // sakin sürümde robotun gösterdiği el
    return { x, y, w, h, dots, tall, sum, bot, say, size, model, hands: hands > 1 ? [{ x: W / 2 - size * .56, y: wrist, flip: false }, { x: W / 2 + size * .56, y: wrist, flip: true }] : [{ x: W / 2 - size * .03, y: wrist, flip: false }] };
  },
  // Nesnelerin yerleri: beşerli sıralar, çocuk onluk çerçevesinde sayar. at: sayılırken kaçıncı olduğu; empty: doldurulacak boş yer.
  countThings() {
    const C = this.count_, P = this.countPlace(), m = this.mode.id, all = m === 'cikar' ? C.a : m === 'tamamla' ? C.a + C.n : C.a + C.b, rows = all > 5 ? 2 : 1, h = P.h * (P.sum ? .7 : 1), c = Math.min(P.w * .94 / 5, h * .92 / rows, this.U * .24), first = Math.min(5, all);
    return Array.from({ length: all }, (_, i) => ({ x: P.x + P.w / 2 + (i % 5 - (first - 1) / 2) * c, y: P.y + h / 2 + ((i / 5 | 0) - (rows - 1) / 2) * c, c, name: i < C.a ? C.thing : C.other, gone: m === 'cikar' && i >= C.n, empty: m === 'tamamla' && i >= C.a, at: m === 'tamamla' ? i - C.a : i }));
  },
  // Bak ve hatırla: kart ne zaman kapalı? Sayı büyüdükçe daha uzun açık kalır, yardım süresi gelince yeniden açılır.
  countHidden() { const C = this.count_; return this.mode.id === 'bak' && !C.done && C.t > 1.5 + C.n * .25 && C.t < COUNT; },
  // Çizilmiş ellerin parmakları, soldan sağa. Kapalı parmak da dokununca bulunur.
  countSpots() {
    const P = this.countPlace(); return P.hands.flatMap((h, k) => { const l = handUp([1, 1, 1, 1, 1], h.x, h.y, P.size, h.flip), f = TIPS.map((t, i) => ({ k, i, x: (l[t].x + l[t - 1].x) / 2, y: (l[t].y + l[t - 1].y) / 2, a: l[t - 3], b: l[t] })); return h.flip ? f : f.reverse(); });
  },
  // Her parmak ayrı oylanır: son yedi karenin çoğunda açık görünen parmak açıktır. Böylece on parmakta da titreme sayıyı aşağı çekmez.
  countOpen(hands) {
    const old = this.open_, now = this.open_ = new Map(), list = apart(hands); if (!list.length) return null;
    return list.reduce((n, h) => { const past = [...(old?.get(h.id)?.past || []), raised(h.l)].slice(-7), on = TIPS.map((_, i) => past.filter(p => p[i]).length * 2 > past.length); now.set(h.id, { l: h.l, past, on }); return n + on.filter(Boolean).length; }, 0);
  },
  countFingers(dt, hands) {
    const C = this.count_; if (!this.touch) return hands.some(h => h.lost) ? undefined : this.countOpen(hands);
    const up = this.up_ ||= [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], size = this.countPlace().size;
    for (const h of hands) if (h.tap && !C.done) {
      const p = h.l[8], far = s => { const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = clamp(((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(p.x - s.a.x - dx * t, p.y - s.a.y - dy * t); }, [s] = this.countSpots().sort((a, b) => far(a) - far(b));
      if (far(s) < size * .17) { h.tap = false; up[s.k][s.i] ^= 1; this.say(up[s.k][s.i] ? 'pop' : 'tick', .5); }
    }
    this.lift = up.map((u, k) => u.map((v, i) => { const o = this.lift?.[k][i] ?? 0; return o + (v - o) * (1 - Math.exp(-dt * 16)); }));
    return up.flat().reduce((a, b) => a + b, 0);
  },
  count(dt, hands) {
    this.stars = this.mode.stars; const C = this.count_ ||= newCount(this.mode.id, 0); C.t += dt; const calm = this.mode.id === 'sakin', wait = calm ? 5 : COUNT, seen = this.countFingers(dt, hands);
    if (C.done) {
      // Cevaptan sonra nesneler sırayla zıplar ve sayılır.
      C.done += dt; const at = Math.min(C.n, Math.floor((C.done - .25) / LIFT)); if (at > C.at && at < C.n) { C.at = at; this.countNote(at); } if (at >= C.n && !C.cheer) { C.cheer = true; this.confetti(); this.say('star'); this.countSpeak(C.n); }
      if (C.done > .25 + C.n * LIFT + 1.3) { if (C.k + 1 >= ROUNDS) { this.finish(); return; } hush(); this.up_ = null; this.count_ = newCount(this.mode.id, C.k + 1, C.n, C.used); } return;
    }
    // Uzun süre cevap gelmezse nesneler kendini sayar, daha sonra eller cevabı gösterir. Süre yalnızca bekletir, puan kırmaz; yardım gelince soru bir puandır. Sakin sürümde yardım erken gelir ve puanı değiştirmez.
    if (C.t > wait) { C.helped = !calm; const f = (C.t - wait) % (C.n * .55 + 1.6), i = Math.floor(f / .55); if (i < C.n) { if (i !== C.at) this.countNote(i); C.at = i; } else C.at = C.n; }
    if (seen === undefined) return;   // el bir an kayboldu: eski noktalar sayılmaz, bekleme de bozulmaz
    C.away = seen ? 0 : (C.away || 0) + dt; const before = C.seen;
    // Bir iki karede sayı şaşabilir: son yedi karenin ortancasına bakılır.
    if (seen !== null) { C.votes = [...(C.votes || []), seen].slice(-7); const m = [...C.votes].sort((a, b) => a - b); C.seen = m[m.length >> 1]; } else if (C.away > .4) { C.seen = null; C.votes = []; }
    C.steady = C.seen === before && C.seen ? C.steady + dt : 0;
    if (C.seen === C.n) C.hold += dt; else C.hold = Math.max(0, C.hold - dt * 2.5);
    // Takip bir parmağı hep yanlış görürse çocuk soruda takılıp kalmasın: eller cevabı gösterdikten sonra bir eksik ya da bir fazla da kabul edilir; iki el gereken sayılarda biraz daha sonra iki.
    if (!this.touch && C.t > NEAR && C.n > 1 && C.seen && Math.abs(C.seen - C.n) <= (C.n > 5 && C.t > NEAR + 6 ? 2 : 1)) C.near = (C.near || 0) + dt; else C.near = 0;
    if (C.hold >= HOLD || C.near >= 2) {
      const P = this.countPlace(), g = C.helped ? 1 : 2; C.done = .001; C.at = -1; C.seen = C.n; this.gain(g, P.say.x, P.say.y - P.say.r); this.right_ = (this.right_ || 0) + 1; this.series = C.helped ? 0 : this.series + 1; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(P.say.x, P.say.y, '#ffcb2e', 20);
    }
  },
  // Sayıyı cihazın kendi sesi okur; uygun ses yoksa yalnızca müzik duyulur.
  countSpeak(n) { try { speak([String(n)], (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)); } catch (e) { console.warn(e); } },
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
    for (let i = 0; i < ROUNDS; i++) { x.fillStyle = i < C.k || i === C.k && ok ? '#3ed35c' : i === C.k ? '#ffcb2e' : '#ffffff70'; x.strokeStyle = INK; x.lineWidth = U * .005; x.beginPath(); x.arc(P.dots + (i - (ROUNDS - 1) / 2) * U * .038, P.y - U * .035, U * .011, 0, TAU); x.fill(); x.stroke(); }
    x.globalAlpha = this.touch ? 1 : .84; x.fillStyle = '#fff'; x.strokeStyle = ok ? '#1fc24a' : INK; x.lineWidth = U * .012; x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, U * .05); x.fill(); x.stroke(); x.globalAlpha = 1;
    // Nesneler sırayla düşer. Sayılırken sırası gelen zıplar, üstünde sayısı kalır.
    const calm = this.mode.id === 'sakin', hidden = this.countHidden(), list = this.countThings(), counting = ok || C.t > (calm ? 5 : COUNT);
    if (hidden) { const c = Math.min(P.h * .62, U * .26); x.fillStyle = '#7a4dff'; x.beginPath(); x.roundRect(P.x + U * .02, P.y + U * .02, P.w - U * .04, P.h - U * .04, U * .035); x.fill(); text('?', P.x + P.w / 2, P.y + P.h * .52, c, '#ffcb2e', INK); }
    else list.forEach((o, i) => {
      const f = clamp((C.t - i * (this.mode.id === 'bak' ? .02 : .09)) * 3.2, 0, 1), e = 1 - (1 - f) ** 3, since = ok ? C.done - .25 - o.at * LIFT : 9, full = !o.empty || ok && since > 0, hop = !o.gone && counting && (ok ? since > 0 && since < .5 : C.at === o.at) ? Math.abs(Math.sin((ok ? since : t) * 6.28)) * .16 : 0, wob = Math.sin(t * 2 + i * 1.7) * .04, q = o.c * .9;
      if (!f) return; if (!full) { x.globalAlpha = e; x.fillStyle = '#efe9ff'; x.strokeStyle = '#8a6cf0'; x.lineWidth = U * .006; x.setLineDash([U * .018, U * .014]); x.beginPath(); x.arc(o.x, o.y - hop * o.c, o.c * .38, 0, TAU); x.fill(); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
      else { x.save(); x.translate(o.x, o.y - (1 - e) * U * .3 - hop * o.c); x.rotate(wob); x.globalAlpha = e * (o.gone ? .32 : 1); x.drawImage(sprite(o.name), -q / 2, -q / 2, q, q); x.restore(); }
      if (o.gone && f === 1) { x.lineCap = 'round'; for (const [c, w] of [['#fff', .13], ['#e5203a', .08]]) { x.strokeStyle = c; x.lineWidth = o.c * w; const r = o.c * .26; x.beginPath(); x.moveTo(o.x - r, o.y - r); x.lineTo(o.x + r, o.y + r); x.moveTo(o.x + r, o.y - r); x.lineTo(o.x - r, o.y + r); x.stroke(); } }
      if (!o.gone && counting && o.at >= 0 && o.at <= C.at) this.countBadge(x, o.at + 1, o.x + o.c * .3, o.y - o.c * .3 - hop * o.c, Math.min(o.c * .19, U * .034), COLORS[o.at % 5]);
    });
    if (P.sum) { const v = ok ? C.n : '?', s = this.mode.id === 'tamamla' ? `${C.a} + ${v} = ${C.a + C.n}` : `${C.a} ${this.mode.id === 'topla' ? '+' : '−'} ${C.b} = ${v}`; text(s, P.x + P.w / 2, P.y + P.h * .84, Math.min(P.h * .27, P.w / s.length * 1.5), ok ? '#12803a' : INK); }
    // Robot gördüğü parmak sayısını söyler; doğru sayıda halka dolar.
    const b = P.bot, img = sprite(ok ? 'robot-sevinc' : C.away > 8 ? 'robot-uyku' : C.t < 1.6 ? 'robot-merhaba' : C.hold > .1 ? 'robot-tamam' : 'robot-dusun'), up = ok ? Math.abs(Math.sin(t * 8)) * .1 : Math.sin(t * 2.6) * .03; x.save(); x.translate(b.x, b.y - up * b.s); x.rotate(Math.sin(t * 1.9) * .05); x.drawImage(img, -b.s / 2, -b.s / 2, b.s, b.s); x.restore();
    x.fillStyle = ok ? '#1fc24a' : '#fff'; x.strokeStyle = INK; x.lineWidth = U * .01; x.beginPath(); x.arc(S.x, S.y, S.r, 0, TAU); x.fill(); x.stroke(); text(C.seen ?? '?', S.x, S.y + S.r * .07, S.r * 1.25, ok ? '#fff' : C.seen == null ? '#9a90b8' : INK, ok ? '#0f6b2f' : '#fff');
    const h = ok ? 1 : clamp(C.hold / HOLD, 0, 1); if (h > .02) { x.strokeStyle = ok ? '#7dff9b' : '#ffcb2e'; x.lineWidth = U * .016; x.lineCap = 'round'; x.beginPath(); x.arc(S.x, S.y, S.r * 1.16, -TAU / 4, -TAU / 4 + TAU * h); x.stroke(); }
    // Yanlış sayı bir süre durunca ok, daha çok mu yoksa daha az mı parmak gerektiğini gösterir.
    if (!ok && C.steady > 2 && C.seen !== C.n) { const d = C.seen < C.n ? -1 : 1, X = S.x + S.r * .95, Y = S.y - S.r * .85 + Math.sin(t * 6) * S.r * .1, q = S.r * .42; x.fillStyle = d < 0 ? '#1fc24a' : '#ff8a14'; x.strokeStyle = '#fff'; x.lineWidth = q * .24; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, Y + d * q); x.lineTo(X - q, Y); x.lineTo(X - q * .42, Y); x.lineTo(X - q * .42, Y - d * q); x.lineTo(X + q * .42, Y - d * q); x.lineTo(X + q * .42, Y); x.lineTo(X + q, Y); x.closePath(); x.stroke(); x.fill(); }
    // Çok bekleyen çocuğa cevap küçük ellerle gösterilir; sakin sürümde eller baştan görünür, çocuk taklit eder.
    if (C.t > (calm ? .8 : SHOW) && !ok) { const s = calm ? P.model.s : S.r * 1.5, y = calm ? P.model.y : S.y + (P.tall ? s * .5 : S.r * 1.35 + s * 1.05), left = Math.min(5, C.n), order = n => [1, 2, 3, 4, 0].map((f, i) => [f, i < n ? 1 : 0]).sort((a, b) => a[0] - b[0]).map(v => v[1]), two = C.n > 5; x.save(); x.beginPath(); x.rect(0, 0, this.W, y + s * .12); x.clip(); this.countHand(x, order(left), calm ? P.model.x : P.tall ? S.x + S.r * 2.2 : S.x - (two ? s * .5 : 0), y, s, false); if (two) this.countHand(x, order(C.n - 5), P.tall ? S.x + S.r * 2.2 + s * 1.05 : S.x + s * .5, y, s, true); x.restore(); }
    if (this.touch) { let n = 0; const tips = P.hands.map((h, k) => this.countHand(x, this.lift?.[k] || [0, 0, 0, 0, 0], h.x, h.y, P.size, h.flip)); for (const s of this.countSpots()) if (this.up_?.[s.k][s.i]) { const p = tips[s.k][TIPS[s.i]]; this.countBadge(x, ++n, p.x, p.y, P.size * .085, COLORS[(n - 1) % 5]); } }
    x.restore();
  },
  // Kamerada açık parmakların ucuna soldan sağa sayı yazılır. Elin önünde çizilir.
  countFront(x, hands) {
    if (!this.count_ || this.wait > 0 && !this.t) return; const tips = apart(hands).flatMap(h => ([...this.open_?.values() || []].find(o => o.l === h.l)?.on || raised(h.l)).map((on, i) => on && { ...h.l[TIPS[i]], r: clamp(h.hs * .13, this.U * .018, this.U * .04) }).filter(Boolean)).sort((a, b) => a.x - b.x); tips.forEach((p, i) => this.countBadge(x, i + 1, p.x, p.y, p.r, COLORS[i % 5]));
  },
});
