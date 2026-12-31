// Huppio IQ Test: dört yaş grubu için yazısız zekâ soruları. Beş alan (örüntü, mantık, sayı, uzay, hafıza) sırayla gelir, her turda zorlaşır.
// Süre yoktur, yanlış puan götürmez; doğru cevap hemen gösterilir. Sonuçta IQ sayısı verilmez: bunun için uzmanın uyguladığı, ölçekleri belirlenmiş test gerekir.
// Cevaplar bu nesnenin içinde kalır, hiçbir yere yazılmaz ve gönderilmez. Sorular iq-sorular.js, resimler iq-cizim.js, üç boyutlu oda iq3d.js içindedir.
import { GAMES, Game, SPRITES } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import './hogs.js';
import { boardText } from './checkers.js';
import { AGES, AREAS, THINGS, test } from './iq-sorular.js';
import { drawFig, word } from './iq-cizim.js';
import { pixel } from './shield.js';
import { hush, speak, voiceFor } from './speak.js';
import { fill, T } from '../i18n/oyun.js';

const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const POINT = 10, HOLD = .95, STAY = 1.8, GOOD = 1.5, BAD = 3.2;   // STAY: yeni soru geldiğinde el zaten kartın üstündeyse daha uzun beklenir
// Yan ekranda sağ üstteki sayfa düğmelerinin kapladığı yer, gerçek pikselle (en uzunu Hollandaca). Yazı buraya girmez.
const BAR = 305;
export const COLORS = { oruntu: '#7a4be0', mantik: '#1c63e0', sayi: '#e08a00', uzay: '#17977f', hafiza: '#dc2b62' };
GAMES.push({ id: 'iq', icon: 'iq-test', art: Object.values(THINGS).flat(), front: true, goal: false, load: root => import('./iq3d.js').then(m => m.open(root)), modes: Object.keys(AGES).map(id => ({ id, stars: AGES[id].stars })) });
SPRITES.push('iq-test');

const page = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2), { stop, result } = Game.prototype;
const good = (Q, a) => Q.marks[a].filter(Boolean).length;
Object.assign(Game.prototype, {
  stop() { stop.call(this); if (this.iq_) hush(); },
  iqAge() { return AGES[this.mode?.id] ? this.mode.id : 'yas7'; },
  iqDeal(rnd = Math.random) { this.iq_ = { list: test(this.iqAge(), rnd), i: -1, marks: Object.fromEntries(AREAS.map(a => [a, []])), joy: 0, sad: 0, over: null, dwell: 0, press: null, pad: null }; this.iqNext(); },
  iqNext() {
    const Q = this.iq_; if (Q.i + 1 >= Q.list.length) { this.finish(); return; } Q.i++; Q.q = Q.list[Q.i]; Q.phase = Q.q.flash ? 'bak' : 'sor'; Q.t = 0; Q.age = 0; Q.picked = null; Q.pad = null; Q.dwell = 0; Q.stay = Q.over; Q.said = null;
  },
  iqAsk() { const Q = this.iq_, w = T.iqAsk; return Q.phase === 'bak' ? w.look : w[Q.q.ask]; },
  iqSay() { const t = this.iqAsk(); if (this.sound && globalThis.speechSynthesis) speak([t], page()); },
  iqVoice() { return !!(this.sound && globalThis.speechSynthesis && voiceFor(page())); },

  // Ekrandaki yerler: yazı, soru tahtası, kartlar, robotun durduğu masa.
  iqPlace() {
    const { U, W, H } = this, cam = !this.touch, wide = W > H, px = pixel(W, H), q = this.iq_?.q || {}, stem = this.iq_?.phase === 'bak' ? q.flash : q.stem, n = q.options?.length || 4, long = !!q.wide; let text, x0, x1, y0, y1, bot = null, desk;
    if (wide) {
      const from = W * .175, to = Math.max(W * .42, Math.min(W * .70, W - BAR * px)); const slim = px > 1.4; text = { x: (from + to) / 2, y: H * (slim ? .080 : .068), z: H * (slim ? .050 : .058), w: to - from, lines: 2 }; const room = !cam; x0 = W * .03; x1 = room ? W * .80 : W * .97; y0 = clamp(94 * px, H * .20, H * .27); y1 = cam ? H - clamp(100 * px, H * .15, H * .27) : H * .92; desk = H * .945; if (room) bot = { x: W * .90, h: Math.min(H * .50, W * .20) };
    } else {
      const top = U * (H > W * 1.4 ? .29 : .23); text = { x: W / 2, y: top + U * .10, z: U * .062, w: W * .80, lines: 2 }; const tall = H > W * 1.65 && !cam; x0 = W * .03; x1 = W * .97; y0 = top + U * .245; y1 = H - (cam ? U * .31 : tall ? U * .34 : Math.max(U * .12, 72 * px)); desk = H - (tall ? U * .06 : U * .02); if (tall) bot = { x: W * .5, h: U * .29 };
    }
    const w = x1 - x0, h = y1 - y0, X = (x0 + x1) / 2, gap = Math.min(w, h) * .035, ratio = long ? Math.max(1.6, (q.options[0].v.length) * .8) : 1;
    // Kartların en büyük olduğu diziliş seçilir.
    const lay = (x, y, w, h) => { let best; for (const c of [1, 2, 3, 4]) { if (c > n || n === 3 && c === 2) continue; const r = Math.ceil(n / c), s = Math.min((h - gap * (r - 1)) / r, (w - gap * (c - 1)) / c / ratio, H * .42, W * .42); if (!best || s > best.s * 1.001) best = { c, r, s }; } const { c, r, s } = best, cw = s * ratio; return Array.from({ length: n }, (_, i) => ({ x: x + w / 2 + (i % c - (c - 1) / 2) * (cw + gap), y: y + h / 2 + ((i / c | 0) - (r - 1) / 2) * (s + gap), w: cw, h: s, i })); };
    let board = null, cards; const cols = stem ? Math.max(...stem.map(r => r.length)) : 0, rows = stem?.length || 0, ask = this.iq_?.phase !== 'bak';
    if (!ask) { const s = Math.min(w * .92 / cols, h * .80 / rows, U * .52); board = { x: X, y: (y0 + y1) / 2, w: s * cols + gap * 2.4, h: s * rows + gap * 2.4, s }; cards = []; }
    else if (!stem) cards = lay(x0, y0, w, h);
    else if (wide && cols / rows < 1.7) { const bw = w * .49, s = Math.min((bw - gap * 2.4) / cols, (h - gap * 2.4) / rows, U * .52); board = { x: x0 + bw / 2, y: (y0 + y1) / 2, w: s * cols + gap * 2.4, h: s * rows + gap * 2.4, s }; cards = lay(x0 + bw + gap, y0, w - bw - gap, h); }
    else { const share = rows > 1 ? .56 : wide ? .46 : cols > 3 ? .32 : .42, bh = h * share, s = Math.min((w - gap * 2.4) / cols, (bh - gap * 2.4) / rows, U * .46); const used = s * rows + gap * 2.4; cards = lay(x0, y0 + used + gap * 1.6, w, h - used - gap * 1.6); board = { x: X, y: y0 + used / 2, w: s * cols + gap * 2.4, h: used, s }; }
    const ear = { x: text.x + text.w / 2 + U * .06, y: text.y, r: U * .045 }; if (wide) ear.x = text.x - text.w / 2 - U * .02; else ear.x = W - U * .075; return { wide, cam, text, ear, board, cards, bot, desk, steps: { x: text.x, y: text.y + text.z * 1.52, w: Math.min(text.w * .8, U * .8), h: U * .017 } };
  },
  iqAt(p, P = this.iqPlace()) { if (this.iqVoice() && Math.hypot(p.x - P.ear.x, p.y - P.ear.y) < P.ear.r * 1.5) return 'ses'; const c = P.cards.find(c => Math.abs(p.x - c.x) < c.w / 2 && Math.abs(p.y - c.y) < c.h / 2); return c ? c.i : null; },
  iqSpots() { const Q = this.iq_; if (!Q || Q.phase !== 'sor') return []; return this.iqPlace().cards.map(c => ({ x: c.x, y: c.y, r: c.h / 2 })); },

  iq(dt, hands) {
    this.stars = this.mode?.stars; if (!this.iq_) this.iqDeal(); const Q = this.iq_, young = AGES[this.iqAge()].young; Q.t += dt; Q.age += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt);
    // Küçük gruplarda soru kendiliğinden okunur; büyüklerde kulak düğmesiyle.
    if (young && Q.phase !== 'cevap' && Q.said !== Q.phase && Q.t > .25) { Q.said = Q.phase; this.iqSay(); }
    if (Q.phase === 'bak') { if (Q.t >= Q.q.time) { Q.phase = 'sor'; Q.t = 0; this.say('whoosh', .8); } }
    if (Q.phase === 'cevap') { const ok = Q.picked === Q.q.right; if (Q.t > (ok ? GOOD : BAD) || !ok && Q.t > .9 && this.touch && hands.some(h => h.tap)) { this.iqNext(); if (this.over) return; Q.press = true; } }
    this.iqKeys(Q); if (this.over) return; const h = hands.find(h => !h.lost), p = h?.l[8], at = p ? this.iqAt(p) : null;
    if (this.touch) { if (!p) { Q.press = null; return; } if (Q.press) return; Q.press = true; Q.pad = null; if (at === 'ses') this.iqSay(); else if (at !== null && Q.phase === 'sor') this.iqPick(at); return; }
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; Q.stay = null; } if (at === null || at === 'ses' && Q.stay === 'ses' || at !== 'ses' && Q.phase !== 'sor') { Q.dwell = 0; return; }
    Q.dwell += dt / (Q.stay === at ? STAY : HOLD); if (Q.dwell < 1) return; Q.dwell = 0; if (at === 'ses') { Q.stay = 'ses'; this.iqSay(); } else this.iqPick(at);
  },
  // Klavye: oklar kartları gezer, boşluk ve Enter seçer, 1-4 doğrudan seçer.
  iqKeys(Q) {
    const L = this.iqPad; if (!L?.length) return; this.iqPad = null; for (const k of L) {
      if (Q.phase !== 'sor') return; const C = this.iqPlace().cards; if (k.card) { if (k.card <= C.length) this.iqPick(k.card - 1); continue; } if (Q.pad === null) { Q.pad = 0; if (k.move) continue; } if (k.go) { this.iqPick(Q.pad); continue; }
      const a = C[Q.pad], [dx, dy] = k.move, to = C.filter(c => c !== a && (c.x - a.x) * dx + (c.y - a.y) * dy > 1).sort((b, c) => Math.hypot(b.x - a.x, b.y - a.y) - Math.hypot(c.x - a.x, c.y - a.y))[0]; if (to) { Q.pad = to.i; this.say('tick', 1.1); }
    }
  },
  iqPick(i) {
    const Q = this.iq_, c = this.iqPlace().cards[i], ok = i === Q.q.right; hush(); Q.picked = i; Q.phase = 'cevap'; Q.t = 0; Q.pad = null; Q.marks[Q.q.area].push(ok);
    if (!ok) { Q.sad = 1.2; this.series = 0; this.say('tick', .6); return; } Q.joy = GOOD; this.gain(POINT, c.x, c.y - c.h * .3); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.burst(c.x, c.y, COLORS[Q.q.area], 14); this.say('star', 1 + Math.min(8, this.series) * .04);
  },

  // ---- çizim
  iqDraw(x, dt = .016) {
    const Q = this.iq_; if (!Q || this.over) return; const { W, H, U } = this, P = this.iqPlace(), q = Q.q, t = this.clock, S = this.view?.scene?.panel ? this.view.scene : null, done = Q.phase === 'cevap', B = P.board; x.save(); x.lineCap = x.lineJoin = 'round';
    // Kartların durumu: k boyu, a içindeki resmin açıklığı.
    const show = P.cards.map(c => { const u = clamp((Q.t - c.i * .07) / .28, 0, 1), into = Q.phase === 'sor' ? u * u * (3 - 2 * u) : 1, hit = done && c.i === q.right, mine = done && c.i === Q.picked; return { ...c, k: into * (hit ? 1 + .05 * Math.abs(Math.sin(Q.t * 5)) : done && !mine ? .94 : Q.over === c.i || Q.pad === c.i ? 1.035 : 1), a: done && !hit ? mine ? .75 : .35 : 1, hit, mine }; });
    if (S) { const art = S.render({ Q, P, show, W, H, t, dt, color: COLORS[q.area] }); x.globalAlpha = P.cam ? .95 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; }
    else { if (!P.cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd6d2'); g.addColorStop(1, '#4b8f92'); x.fillStyle = g; x.fillRect(0, 0, W, H); } for (const [c, r] of [[B, .06], ...show.map(c => [c, .14])]) { if (!c) continue; const k = c.k ?? 1, w = c.w * k, h = c.h * k; x.beginPath(); x.roundRect(c.x - w / 2, c.y - h / 2, w, h, Math.min(w, h) * r); x.fillStyle = '#fffdf6'; x.fill(); x.lineWidth = U * .008; x.strokeStyle = '#8a5a2a'; x.stroke(); } }
    if (B) {
      const stem = Q.phase === 'bak' ? q.flash : q.stem; stem.forEach((R, r) => R.forEach((f, c) => {
        const X = B.x + (c - (R.length - 1) / 2) * B.s, Y = B.y + (r - (stem.length - 1) / 2) * B.s; if (q.framed) { x.strokeStyle = '#cfd4ee'; x.lineWidth = U * .004; x.beginPath(); x.roundRect(X - B.s * .47, Y - B.s * .47, B.s * .94, B.s * .94, B.s * .08); x.stroke(); }
        // Cevaptan sonra soru işaretinin yerine doğrusu gelir.
        if (f.k === 'ask' && done) { const u = clamp(Q.t / .35, 0, 1), k = .5 + .5 * u + Math.sin(u * Math.PI) * .12; x.fillStyle = '#dff8e6'; x.beginPath(); x.roundRect(X - B.s * .44, Y - B.s * .44, B.s * .88, B.s * .88, B.s * .12); x.fill(); drawFig(x, q.options[q.right], X, Y, B.s * .82 * k); } else drawFig(x, f, X, Y, B.s * .88);
      }));
      // Bakma süresi: tahtanın altında kısalan çizgi.
      if (Q.phase === 'bak') { const w = B.w * .7, h = U * .016, y = B.y + B.h / 2 + U * .04, f = clamp(1 - Q.t / q.time, 0, 1); x.fillStyle = '#1c1430a0'; x.beginPath(); x.roundRect(B.x - w / 2, y, w, h, h / 2); x.fill(); x.fillStyle = '#ffcb2e'; x.beginPath(); x.roundRect(B.x - w / 2, y, Math.max(h, w * f), h, h / 2); x.fill(); }
    }
    for (const c of show) {
      if (c.k < .05) continue; x.save(); x.translate(c.x, c.y); x.scale(c.k, c.k); x.globalAlpha = c.a; drawFig(x, q.options[c.i], 0, 0, c.h * .84, c.w * .92); x.globalAlpha = 1; const edge = c.hit ? '#1fae54' : c.mine ? '#ff8a14' : Q.pad === c.i || Q.over === c.i ? '#7a4be0' : null;
      if (edge) { x.lineWidth = U * .012; x.strokeStyle = edge; x.beginPath(); x.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, c.h * .12); x.stroke(); } if (c.hit) { const r = Math.min(c.h * .15, U * .05); x.translate(c.w / 2 - r * .8, -c.h / 2 + r * .8); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = '#1fae54'; x.fill(); x.lineWidth = r * .24; x.strokeStyle = '#fff'; x.stroke(); x.beginPath(); x.moveTo(-r * .42, 0); x.lineTo(-r * .08, r * .36); x.lineTo(r * .46, -r * .34); x.stroke(); } x.restore();
    }
    const L = P.steps, N = Q.list.length, u = L.w / N; for (let i = 0; i < N; i++) { x.beginPath(); x.roundRect(L.x - L.w / 2 + i * u + u * .1, L.y, u * .8, L.h, L.h / 2); x.fillStyle = i < Q.i || done && i === Q.i ? '#ffcb2e' : i === Q.i ? '#ffffff' : '#ffffff60'; x.fill(); x.lineWidth = L.h * .16; x.strokeStyle = INK; x.stroke(); }
    if (this.iqVoice()) { const E = P.ear, r = E.r; x.beginPath(); x.arc(E.x, E.y, r, 0, TAU); x.fillStyle = '#33247a'; x.fill(); x.lineWidth = r * .1; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); for (const p of [[-.5, -.18], [-.25, -.18], [.05, -.45], [.05, .45], [-.25, .18], [-.5, .18]]) x.lineTo(E.x + p[0] * r, E.y + p[1] * r); x.closePath(); x.fill(); for (const k of [.28, .52]) { x.beginPath(); x.arc(E.x + r * .08, E.y, r * k, -.8, .8); x.lineWidth = r * .1; x.stroke(); } }
    if (P.cam && Q.over !== null && Q.dwell > .05) { const c = Q.over === 'ses' ? { ...P.ear, h: P.ear.r * 2 } : P.cards[Q.over]; if (c) this.hogsArc(x, c, Q.over === 'ses' ? c.r * 1.2 : Math.min(c.h * .3, U * .09), Q.dwell, U * .12); }
    boardText(x, this.iqAsk(), P.text, '#fff'); x.restore();
  },

  // ---- sonuç: kaç doğru, beş alanın durumu ve güçlü yönler
  iqReport() {
    const Q = this.iq_, A = AREAS.map(a => ({ a, n: good(Q, a), of: Q.marks[a].length })), top = Math.max(...A.map(v => v.n)), low = Math.min(...A.map(v => v.n)), right = A.reduce((s, v) => s + v.n, 0), all = Q.list.length, name = L => L.map(v => T.iqAreas[v.a]).join(', ');
    const best = A.filter(v => v.n === top), weak = A.filter(v => v.n === low), lines = top === low ? [top ? T.iqEven : T.iqTry] : [fill(T.iqBest, { a: name(best.slice(0, 2)) }), fill(T.iqGrow, { a: name(weak.slice(0, 2)) })]; return { A, right, all, lines };
  },
  // Sayfanın düğmeleri ve kazanılan puan kartı bu alanın dışında kalır (Player.astro: #again2, #kazanc).
  iqSheet() { const { W, H } = this, px = pixel(W, H), h = H / px, small = h <= 700 && W / H >= 1.5; if (W <= H) { const w = Math.min(W * .94, 620 * px); return { x: W / 2, w, y0: Math.min(H * .27, 214 * px), y1: H - (W / px < 620 ? 274 : 196) * px }; } if (small) { const x0 = 216 * px, x1 = Math.min(W - 12 * px, x0 + 360 * px); return { x: (x0 + x1) / 2, w: x1 - x0, y0: 76 * px, y1: H - 84 * px, free: W - 196 * px }; } const free = W - 732 * px, side = free >= 480 * px; return { x: W / 2, w: Math.min(W * .56, 760 * px, side ? free : W), y0: side ? H * .10 : 176 * px, y1: H - 200 * px }; },
  result(x, text) {
    if (this.id !== 'iq' || !this.iq_) return result.call(this, x, text); const R = this.iqReport(), B = this.iqSheet(), e = this.clock - this.endAt, h = B.y1 - B.y0, u = Math.min(h / 11.4, B.w / 13), top = B.y0 + (h - u * 11.4) / 2, L = B.x - B.w / 2, card = Math.min(B.w, u * 19), l = B.x - card / 2, end = Math.min(l + card, B.free || W);   // free: yan telefonda başlık sürüm düğmesinin soluna sığar
    x.save(); x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(l, top, card, u * 11.4, u * .7); x.fill(); word(x, fill(T.iqRight, { n: Math.round(R.right * clamp(e / .8, 0, 1)), m: R.all }), (l + end) / 2, top + u * 1.05, u * 1.3, '#33247a', (end - l) * .92);
    R.A.forEach((v, i) => {
      const y = top + u * (2.65 + i * 1.12), c = COLORS[v.a], k = clamp((e - .3 - i * .15) * 3, 0, 1), from = l + card * .47, w = card * .47 / v.of; x.font = `800 ${u * .72}px Rubik,system-ui,sans-serif`; x.textAlign = 'right'; x.textBaseline = 'middle'; const m = x.measureText(T.iqAreas[v.a]).width || 1; if (m > card * .4) x.font = `800 ${u * .72 * card * .4 / m}px Rubik,system-ui,sans-serif`; x.fillStyle = c; x.fillText(T.iqAreas[v.a], from - u * .4, y + u * .04);
      for (let j = 0; j < v.of; j++) { x.beginPath(); x.roundRect(from + j * w + w * .04, y - u * .36, w * .92, u * .72, u * .24); x.fillStyle = '#e4e6f4'; x.fill(); if (j < v.n * k) { x.fillStyle = c; x.fill(); } }
    });
    R.lines.forEach((t, i) => word(x, t, B.x, top + u * (8.55 + i * .92 + (R.lines.length < 2 ? .45 : 0)), u * .72, i ? '#5a5f86' : '#17803a', card * .92)); word(x, T.iqNote, B.x, top + u * 10.6, u * .54, '#5a5f86', card * .93); x.restore();
  },
});
