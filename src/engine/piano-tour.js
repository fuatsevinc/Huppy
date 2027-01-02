// Piyano yolculuğu: üç sahnede otuz konser. Notalar gerçek tuşun üstüne iner, tuşa varınca çalınır; ezgi doğru seslerle, siyah tuşlarıyla birlikte çalınır.
// Akış ve puan saksafon turnesiyle ortaktır (sax-tour.js). Üç kez geçilemeyen konserde müzik oyuncuyu bekler; böylece her bölüm geçilebilir.
import { T, fill } from '../i18n/oyun.js';
import { Game, sprite } from './games.js';
import { noteName } from './music.js';
import { PASS, tourChart, tourLoad } from './sax-tour.js';
import { paintSide } from './fon.js';
import { mapDraw, mapStep, PAGE, star } from './trip-map.js';
const TAU = Math.PI * 2, KEY = 'piyano-turne', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, hz = m => 440 * 2 ** ((m - 69) / 12), TONES = ['#a8622e', '#b0509a', '#2f7fc8'];
const WHITE = [0, 2, 4, 5, 7, 9, 11], isBlack = m => !WHITE.includes(m % 12), whiteNo = m => 7 * (m / 12 | 0) + WHITE.indexOf(m % 12), whiteAt = n => 12 * (n / 7 | 0) + WHITE[n % 7];
export const WIDEST = 9;   // dik telefonda parmağa yer kalsın diye bir konser en çok dokuz beyaz tuşa yayılır
// gap, tempo, rep, hold, two, gold, trap, trill, wave, ghost, dark, sheet, accel, solo, echo, duet: sax-tour.js. glide: kaç notada bir merdiven gelir, wait: müzik bekler. hint < 0: piyanoya özgü söz.
const L = (song, hint, gap, more) => ({ song, hint, gap, k: 6, tempo: 1, rep: 1, hold: 9, ...more });
export const RECITAL = [
  L('kuzu', -1, .5, { tempo: .8, wait: true, rep: 1 }),
  L('yildiz', -2, .66, { tempo: .85 }),
  L('kopru', 2, .62, { hold: .85, rep: 2, tempo: .9 }),
  L('jacques', 3, .6, { echo: 2, tempo: .95 }),
  L('ay', 4, .6, { two: 5, tempo: .88 }),
  L('elise', -3, .42, { tempo: .46 }),
  L('nese', 5, .54, { gold: 5, tempo: .95 }),
  L('kus', -4, .54, { glide: 7, rep: 2, tempo: .82 }),
  L('jingle', 6, .52, { trap: 5, tempo: .78 }),
  L('saints', 7, .5, { solo: 4, hold: .9, tempo: .86 }),
  L('kurek', 8, .5, { wave: 1, rep: 3, tempo: .78 }),
  L('ninni', 2, .5, { hold: .62, two: 6 }),
  L('sapka', 11, .48, { accel: 1.3, tempo: .72 }),
  L('ciftlik', -8, .48, { trill: 8, tempo: .88 }),
  L('yesil', 10, .48, { ghost: 1, hold: .9, tempo: .92 }),
  L('yildiz', -5, .5, { sheet: 1, tempo: .9 }),
  L('banjo', 12, .46, { duet: 2, tempo: .8 }),
  L('nese', -4, .46, { glide: 8, gold: 6, two: 7 }),
  L('turk', -3, .44, { tempo: .8, rep: 2 }),
  L('mavi', 7, .44, { solo: 4, hold: .9, tempo: .9 }),
  L('kral', 11, .42, { accel: 1.65, rep: 5, tempo: .74 }),
  L('kugu', 3, .44, { echo: 2, hold: 1.15, tempo: 1.02 }),
  L('cancan', -4, .42, { glide: 9, trap: 7, tempo: .78 }),
  L('elise', 13, .42, { dark: 1, tempo: .78 }),
  L('bugi', -8, .42, { trill: 9, two: 9, tempo: .78 }),
  L('ciftlik', -5, .44, { sheet: 1, tempo: 1, hold: .8 }),
  L('yesil', 10, .42, { ghost: 1, trap: 6, hold: .8, tempo: 1 }),
  L('sapka', 12, .4, { duet: 2, two: 5, gold: 5, tempo: .92 }),
  L('mavi', 13, .38, { dark: 1, accel: 1.2, trap: 7, glide: 11 }),
  L(['jingle', 'nese', 'bugi'], 7, .38, { two: 8, gold: 6, glide: 15, trap: 11, hold: .8, solo: 4, tempo: .86 }),
];
const word = (n, v) => { const w = n < 0 ? T.pianoTour[-n - 1] : T.saxTour[n]; return v ? fill(w, v) : w; };

// Konserin tuş aralığı: en çok notayı içine alan, en çok dokuz beyaz tuşluk pencere. Dışarıda kalan nota bir oktav kayar.
export function windowOf(list) {
  const lo = Math.min(...list), hi = Math.max(...list), a = whiteNo(isBlack(lo) ? lo - 1 : lo), b = whiteNo(isBlack(hi) ? hi + 1 : hi), n = Math.min(WIDEST, b - a + 1); let best = null;
  for (let s = a; s + n - 1 <= b; s++) { const x = whiteAt(s), y = whiteAt(s + n - 1), got = list.filter(m => m >= x && m <= y).length; if (!best || got >= best.got) best = { got, lo: x, hi: y, from: s, n }; } return best;
}
// Saksafon akışı gerçek tuşlara çevrilir: çift nota akordan, çarpılı nota komşudan, merdiven ardışık beyaz tuşlardan seçilir.
export function pianoChart(R, place, ease = 0, slow = 1) {
  const C = tourChart(R, place, ease, slow), mine = C.notes.filter(n => !n.trap && !n.second), P = windowOf(mine.map(n => n.m)), fit = m => { while (m < P.lo) m += 12; while (m > P.hi) m -= 12; return m; }, whites = Array.from({ length: P.n }, (_, i) => whiteAt(P.from + i));
  C.reach *= 1.12; C.pad = C.reach * (1 - 1 / 1.12);
  // Yol uzadığı için bütün akış aynı kadar geriye kayar.
  for (const q of [...C.notes, ...C.band]) q.t += C.pad; C.end += C.pad; if (C.solo) C.solo = C.solo.map(t => t + C.pad); for (const n of mine) n.m = fit(n.m);
  for (const n of C.notes) { if (n.second) { const C7 = whites.filter(m => Math.abs(m - n.mate.m) > 2 && Math.abs(m - n.mate.m) < 10), want = C7.filter(m => (m - n.m) % 12 === 0), L = want.length ? want : C7.filter(m => [0, 4, 7].includes(m % 12)); n.m = (L.length ? L : C7).reduce((a, b) => Math.abs(b - n.mate.m) < Math.abs(a - n.mate.m) ? b : a); } else if (n.trap) { const near = mine.filter(q => Math.abs(q.t - n.t) < .5).map(q => q.m), L = whites.filter(m => near.every(q => Math.abs(q - m) > 2)); n.m = (L.length ? L : whites.filter(m => !near.includes(m))).reduce((a, b) => Math.abs(b - near[0]) < Math.abs(a - near[0]) ? b : a); } }
  if (R.glide) {
    const list = C.notes.filter(n => !n.bot && !n.trap && !n.second), gone = new Set(); let c = 0, free = 0;
    for (const n of list) {
      if (gone.has(n) || n.t < free || n.mate || n.gold || n.trill || isBlack(n.m) || ++c % R.glide !== R.glide - 2) continue; const i = whites.indexOf(n.m), up = i < P.n / 2, len = Math.min(5, up ? P.n - i : i + 1); if (len < 4) { c--; continue; }
      const step = .15 * (1 + ease * .15) * slow, d = step * (len - 1); n.glide = Array.from({ length: len }, (_, k) => whites[i + (up ? k : -k)]); n.step = step; n.d = d; n.got = 0; free = n.t + d + R.gap * slow * .9;
      for (const q of C.notes) if (q !== n && !q.bot && q.t > n.t - .01 && q.t < free) { gone.add(q); if (q.mate) gone.add(q.mate); if (!q.trap && !q.second) C.band.push({ t: q.t, soft: q.m }); }
    } C.notes = C.notes.filter(n => !gone.has(n)); C.band.sort((a, b) => a.t - b.t);
  }
  return { ...C, ...P, wait: !!R.wait || ease >= 3 };
}
const main = n => !n.bot && !n.trap && !(n.mate && n.second);

Object.assign(Game.prototype, {
  recitalOn() { return this.id === 'piano' && this.mode?.id === 'turne'; },
  recitalStart() { const a = tourLoad(KEY), S = this.tour_ = { key: KEY, save: a, words: { 20: word(-6), 21: word(-7) }, page: 0, pick: null, hold: 0, ease: 0, phase: 'harita', hits: [] }, n = Math.min(a.stars.length, RECITAL.length - 1); S.page = n / PAGE | 0; if (!a.stars.length) this.recitalDeal(0); else this.score = a.pts.reduce((p, q) => p + q, 0); return S; },
  recitalDeal(n, ease = 0) {
    const S = this.tour_, R = RECITAL[n], place = n / PAGE | 0, C = pianoChart(R, place, ease, this.touch ? 1 : 1.3); this.recitalKeys();
    Object.assign(S, { n, R, C, place, ease, phase: 'cal', t: 0, band: 0, combo: 0, top: 0, pts: 0, sour: 0, stray: 0, solo: 0, soloAt: -9, said: null, glow: [], end: 0, hits: [], robots: [], bar: 0, base: S.save.pts.reduce((a, p, i) => a + (i === n ? 0 : p), 0), list: C.notes.filter(main) }); this.score = S.base;
  },
  // Tuş takımı değişince çizimler yeniden kurulur, basılı parmaklar bırakılır.
  recitalKeys() { for (const f of this.fingers_?.values() || []) this.keyUp(f); this.set = this.base_ = this.strip_ = undefined; },
  // Geniş ekranda klavye, konserin tuşlarının iki yanına doğru uzar.
  recitalRange() { const C = this.tour_?.C; if (!this.recitalOn() || !C) return null; const wide = this.W > this.H, n = Math.max(C.n, wide ? this.touch ? 11 : 14 : this.touch ? 7 : 9), from = Math.max(21, C.from - ((n - C.n) >> 1)); return [whiteAt(from), n, from % 7]; },
  recitalDue(k, win) { const S = this.tour_, now = this.recitalNow(); return S.C.notes.find(n => !n.bot && !n.gone && !n.trap && n.hit == null && n.m === k.m && Math.abs(n.t - now) < win); },
  // Dokunurken siyah tuşun kıyısına basmak da sayılır: komşusu bekleniyorsa o çalar.
  recitalSnap(k) { const S = this.tour_; if (!this.touch || S.phase !== 'cal' || !S.C) return k; const win = S.C.win; if (this.recitalDue(k, win)) return k; const near = this.keys().filter(q => q.black !== k.black && Math.abs(q.m - k.m) === 1 && this.recitalDue(q, win)); return near[0] || k; },
  recitalNow() { return this.tour_.t - (this.touch ? 0 : .07); },
  recitalMap(dt, hands) { const S = this.tour_ || this.recitalStart(); if (S.phase !== 'harita') return false; const all = RECITAL.length, n = mapStep(this, S, dt, hands.filter(h => !h.lost).map(h => ({ ...h.l[8], tap: h.tap })), Math.min(all, S.save.stars.length + 1), all); if (n != null) this.recitalDeal(n); return true; },
  recitalStep(dt) {
    const S = this.tour_, snd = this.sound, play = f => { try { f(); } catch (e) { console.warn(e); } }, hits = S.hits; S.hits = [];
    if (S.phase === 'son') { S.end += dt; if (S.end > 3.6 || S.end > 1.3 && hits.length) { if (!S.won) this.recitalDeal(S.n, Math.min(4, S.ease + 1)); else if (S.n + 1 >= RECITAL.length) this.finish(); else this.recitalDeal(S.n + 1); } return; }
    const { C } = S, win = C.win + (this.touch ? 0 : .06), lag = this.touch ? 0 : .07; let to = S.t + dt;
    // Bekleyen derste saat, çalınmamış ilk notanın üstünde durur.
    if (C.wait) for (const n of C.notes) { if (n.bot || n.trap || n.gone || n.mate && n.mate.hit != null) continue; if (n.glide ? n.got < n.glide.length && !n.trill : n.trill ? (n.hits || 0) < n.trill : n.hit == null) { to = Math.min(to, n.t + (n.glide ? n.got * n.step : n.trill && n.hit != null ? n.d * .5 : 0) + lag + .02); break; } } S.still = to < S.t + dt * .5; S.t = Math.max(S.t, to); const now = this.recitalNow();
    while (S.band < C.band.length && C.band[S.band].t < S.t + .12) { const e = C.band[S.band++], w = Math.max(0, e.t - S.t); play(() => { if (e.drum) snd?.drum(e.drum, e.v * (S.place === 1 ? .55 : .7), S.place === 1 ? 'dunya' : 'rock', w); else if (e.bass) snd?.wire('bas', e.bass, .3, w); else if (e.soft) snd?.note(hz(e.soft), .14, .5, w, 'marimba'); else if (e.chord) for (const m of e.chord) S.place === 2 ? snd?.note(hz(m + 12), .05, .9, w, 'kutu') : snd?.note(hz(m), .06, .5, w); }); }
    for (const n of C.notes) if (n.bot && !n.done && now >= n.t) { n.done = true; const k = this.keys().find(k => k.m === n.m); if (k) { S.robots.push({ k, to: n.t + Math.max(.2, n.d), voice: null }); const r = S.robots.at(-1); (this.struck ||= []).push(k); play(() => { r.voice = snd?.hammer(n.m, .55); }); } }
    S.robots = S.robots.filter(r => { if (now < r.to) { r.k.hit = 1; return true; } play(() => r.voice?.end()); return false; });
    for (const k of hits) this.recitalHit(k, now, win);
    for (const n of C.notes) {
      if (n.bot || n.gone) continue;
      if (n.glide) { const last = n.t + n.d + win; if (n.got >= n.glide.length || now > last) { n.gone = true; n.q = n.got / n.glide.length; if (n.q > .7) this.recitalGood(n, 1); else if (!n.got) { n.miss = true; S.combo = 0; this.tourSay(25, '#ff9aa8'); } } }
      else if (n.hit != null && n.d) {
        const left = n.t + n.d; if (n.trill) { if (n.hits >= n.trill || now > left + .25) { n.q = Math.min(1, n.hits / n.trill); n.gone = true; if (n.hits >= n.trill) this.recitalGood(n, 1); } }
        else { const on = n.key?.on > 0 && now <= left + .05; if (on) { n.held = clamp(now - n.t, 0, n.d); const s = n.held / .25 | 0; if (s > (n.paid || 0)) { this.tourPay(s - (n.paid || 0)); n.paid = s; n.key.hit = 1; } } if (!on || now >= left) { n.gone = true; n.q = n.base * (.45 + .55 * clamp((n.held || 0) / (n.d * .8), 0, 1)); } }
      } else if (now > n.t + win) { n.gone = true; if (main(n) && !(n.mate && n.mate.hit != null)) { n.q = 0; n.miss = true; S.combo = 0; this.tourSay(25, '#ff9aa8'); } }
    }
    if (now > C.end + .7) { this.tourEnd(); for (const r of S.robots) play(() => r.voice?.end()); S.robots = []; }
  },
  recitalHit(k, now, win) {
    const S = this.tour_, { C } = S;
    if (C.solo && now >= C.solo[0] - .2 && now < C.solo[1]) { if (this.clock - S.soloAt > .12) { S.soloAt = this.clock; S.solo++; this.tourPay(S.solo % 8 ? 1 : 5); } return; }
    const g = C.notes.find(n => n.glide && !n.gone && now > n.t - win && now < n.t + n.d + win && n.glide.includes(k.m)); if (g) { const i = g.glide.indexOf(k.m); if (i >= g.got) { g.got = i === g.got || i === g.got + 1 ? i + 1 : g.got; g.hit ??= now; this.tourPay(1); } return; }
    const early = C.wait ? Math.max(win, .9) : win, open = C.notes.filter(n => !n.bot && !n.gone && !n.glide && n.m === k.m && (n.trill ? now > n.t - early && now < n.t + n.d + .2 : n.hit == null && n.t - now < early && now - n.t < win)), n = open[0];
    if (!n) { const live = C.notes.find(n => !n.bot && !n.gone && n.hit != null && n.m === k.m); if (live) return; if (C.notes.some(n => !n.bot && !n.gone && !n.trap && n.hit == null && Math.abs(n.t - now) < win * .8)) { S.sour++; S.combo = 0; } else S.stray++; return; }
    if (n.trap) { n.gone = true; n.hit = now; S.sour += 2; S.combo = 0; this.say('bonk', .5); this.shake = .2; return; }
    n.key = k; if (n.trill) { n.hit ??= now; n.hits = (n.hits || 0) + 1; this.tourPay(1); return; }
    const exact = C.wait || Math.abs(n.t - now) < win * .45; if (C.wait && n.t > now) S.t += n.t - now; n.hit = Math.max(now, n.t); n.base = exact ? 1 : .75; n.q = n.base; if (!n.d) n.gone = true; if (n.second && n.mate.hit == null) n.mate.q = n.base * .9; this.recitalGood(n, n.base);
  },
  recitalGood(n, base) { const S = this.tour_, k = n.key || this.keys().find(k => k.m === n.m); S.combo++; S.top = Math.max(S.top, S.combo); this.tourPay((base === 1 ? 3 : 2) * (n.gold ? 3 : 1)); if (k) this.burst(this.keyX(k), this.pianoBox().y, n.gold ? '#ffcb2e' : '#9fd0ff', n.gold ? 22 : 9, .7); if (n.gold) this.say('star', .4); this.tourSay(base === 1 ? 23 : 24, base === 1 ? '#7dff9b' : '#fff'); if (S.combo % 10 === 0) { this.tourPay(5); this.say('star', .5); } },
  keyX(k) { return this.W / 2 + (k.u + k.kw / 2) * this.tilt(this.pianoBox().y); },

  // ---- çizim
  recitalTop() { const { W, H, U } = this; return W > H ? { x: U * .36, w: Math.min(W * .575, W - U * .8) - U * .36, bar: U * .052, text: U * .122, fall: U * .17 } : { x: W * .04, w: W * .92, bar: H * .178, text: H * .209, fall: H * .231 }; },
  // Düşen notaların ekrandaki yeri; üç boyutlu sahne ve düz çizim aynı listeyi kullanır. y1: alt uç, tuşa varınca B.y.
  recitalBars() {
    const S = this.tour_, { C, R } = S, now = this.recitalNow(), B = this.pianoBox(), Z = this.recitalTop(), top = Z.fall, v = (B.y - top) / C.reach, K = new Map(this.keys().map(k => [k.m, k])), out = []; if (R.sheet && !C.wait) return out;
    const add = (n, m, t, d, kind, seen = 1) => { const k = K.get(m); if (!k || t - now > C.reach || t + d < now) return; const u = clamp(1 - (t - now) / C.reach, 0, 1), w = Math.min(k.kw * (k.black ? 1.15 : .8), this.U * .11), y1 = Math.min(B.y, B.y - (t - now) * v), y0 = Math.max(top - w * .3, B.y - (t + d - now) * v), sway = R.wave ? Math.sin(u * 9 + n.t) * this.U * .07 * (1 - u) * 1.3 : 0, see = (R.ghost && !n.bot && !C.wait ? clamp((.74 - u) / .2, 0, 1) : R.dark && !n.bot && !C.wait ? clamp((u - .42) / .12, 0, 1) : 1) * seen * clamp(u * 7, 0, 1); if (see > .02) out.push({ x: this.keyX(k) + sway, y0: Math.min(y0, y1 - w * .5), y1, w, see, kind, black: k.black, n, m, u }); };
    for (const n of C.notes) {
      if (n.gone || n.t - now > C.reach) continue; if (n.bot) { if (now < n.t) add(n, n.m, n.t, Math.max(.06, n.d * .8), 'robot'); continue; }
      if (n.glide) n.glide.forEach((m, i) => { if (i >= n.got) add(n, m, n.t + i * n.step + (now > n.t ? Math.max(0, now - n.t - i * n.step) : 0), .05, 'merdiven'); });
      else if (n.trill) add(n, n.m, Math.max(n.t, n.hit != null ? now : 0), .12, 'buz'); else add(n, n.m, n.hit != null ? now : Math.max(n.t, now > n.t ? now : 0), n.hit != null ? Math.max(0, n.t + n.d - now) : Math.max(.06, n.d), n.trap ? 'carpi' : n.gold ? 'altin' : n.hit != null ? 'canli' : 'nota');
    } return out;
  },
  // Çalınacak tuş: ilk sahnede ve müzik beklerken altın gibi yanar.
  recitalNext() { const S = this.tour_, { C, R } = S; if (S.phase !== 'cal' || R.dark && !C.wait || R.ghost && !C.wait || S.place && !C.wait && !R.sheet || R.sheet && S.place > 1 && !C.wait) return null; const now = this.recitalNow(), n = C.notes.find(n => !n.bot && !n.trap && !n.gone && (n.glide ? true : n.trill || n.hit == null) && n.t - now < (C.wait ? 9 : .55)); return n ? this.keys().find(k => k.m === (n.glide ? n.glide[Math.min(n.got, n.glide.length - 1)] : n.m)) : null; },
  recitalBack(x) { const S = this.tour_, { W, H } = this, place = !S ? 0 : S.phase === 'harita' ? S.page : S.place; if (this.touch) { paintSide(x, 'piano', W, H, place); const B = this.pianoBox(), g = x.createLinearGradient(0, 0, 0, B.top); g.addColorStop(0, '#0a0c2460'); g.addColorStop(1, '#0a0c2478'); x.fillStyle = g; x.fillRect(0, 0, W, H); } if (S?.R?.dark && S.phase === 'cal') { x.fillStyle = `rgba(4,5,22,${.55 * Math.min(1, S.t / 1.5)})`; x.fillRect(0, 0, W, H); } },
  // Notaların üstündeki işaretler ve yazılar. flat: üç boyutlu sahne yokken çubuklar da burada çizilir.
  recitalMarks(x, bars, flat) {
    const { U, clock } = this, S = this.tour_, B = this.pianoBox(), names = S.n < PAGE || S.C.wait; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    for (const b of bars) {
      const { n } = b, h = b.y1 - b.y0, cy = b.y1 - Math.max(b.w * .3, Math.min(h / 2, b.w * .5)), r = b.w * .34; x.globalAlpha = b.see;
      if (flat) { x.fillStyle = TINT[b.kind]; x.beginPath(); x.roundRect(b.x - b.w / 2, b.y0, b.w, h, b.w * .22); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = b.w * .05; x.stroke(); }
      if (n.mate && !n.second && n.hit == null) { const o = bars.find(q => q.n === n.mate); if (o) for (const [c, w] of [['#0d0a16', .022], ['#fff', .011]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(b.x + Math.sign(o.x - b.x) * b.w / 2, cy); x.lineTo(o.x - Math.sign(o.x - b.x) * o.w / 2, cy); x.stroke(); } }
      if (b.kind === 'altin') star(x, b.x, cy, r * 1.15); else if (b.kind === 'robot') x.drawImage(sprite('robot-merhaba'), b.x - r * 1.1, cy - r * 1.1, r * 2.2, r * 2.2);
      else if (b.kind === 'carpi') { for (const [c, w] of [['#2a0510', .5], ['#ff4b66', .3]]) { x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = r * w; x.beginPath(); x.moveTo(b.x - r * .6, cy - r * .6); x.lineTo(b.x + r * .6, cy + r * .6); x.moveTo(b.x + r * .6, cy - r * .6); x.lineTo(b.x - r * .6, cy + r * .6); x.stroke(); } }
      else if (b.kind === 'buz') { const f = (n.hits || 0) / n.trill; x.strokeStyle = '#fff'; x.lineWidth = r * .16; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * TAU / 6 + Math.sin(clock * 30) * .06; x.beginPath(); x.moveTo(b.x - Math.cos(a) * r * .7, cy - Math.sin(a) * r * .7); x.lineTo(b.x + Math.cos(a) * r * .7, cy + Math.sin(a) * r * .7); x.stroke(); } if (n.hit != null) { x.strokeStyle = '#7dff9b'; x.lineWidth = r * .28; x.beginPath(); x.arc(b.x, cy, r * 1.35, -TAU / 4, -TAU / 4 + TAU * f); x.stroke(); } }
      else if (b.kind === 'merdiven') { const i = n.glide.indexOf(b.m); if (i === n.got && now0(n, this)) { x.strokeStyle = '#fff'; x.lineWidth = r * .22; x.beginPath(); x.arc(b.x, cy, r * (1.3 + .15 * Math.sin(clock * 9)), 0, TAU); x.stroke(); } const d = Math.sign(n.glide[1] - n.glide[0]); x.strokeStyle = '#fff'; x.lineWidth = r * .26; x.lineCap = 'round'; x.beginPath(); x.moveTo(b.x - d * r * .28, cy - r * .5); x.lineTo(b.x + d * r * .32, cy); x.lineTo(b.x - d * r * .28, cy + r * .5); x.stroke(); }
      else if (names && !b.black && n.hit == null) { const t = noteName(b.m), z = Math.min(b.w * .5, b.w * 1.5 / t.length); x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.lineWidth = z * .2; x.strokeStyle = '#0b2f73'; x.strokeText(t, b.x, cy); x.fillStyle = '#fff'; x.fillText(t, b.x, cy); }
    }
    x.globalAlpha = 1;
    // Kamerada çarpma çizgisi: notanın nereye ineceği elin üstünden de seçilir.
    const g = x.createLinearGradient(0, B.y - U * .012, 0, B.y + U * .004); g.addColorStop(0, '#9fd0ff00'); g.addColorStop(1, '#bfe2ffb0'); x.fillStyle = g; x.fillRect(this.W / 2 - B.half * .97, B.y - U * .012, B.half * 1.94, U * .016); x.restore();
  },
  // Yıldız çubuğu, konserin sözü ve nota okunan konserde beş çizgi.
  recitalHead(x) {
    const S = this.tour_, { C, R } = S, { U, W, H, clock } = this, Z = this.recitalTop(), tall = H > W, now = this.recitalNow(), mid = Z.x + Z.w / 2, share = this.tourShare(); S.bar = mix(S.bar ?? 0, share, .12);
    const text = (t, X, Y, z, c = '#fff', max = Z.w * 1.06) => { x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const q = x.measureText(t).width; if (q > max) { z *= max / q; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    x.save(); x.fillStyle = '#0d0a16c0'; x.beginPath(); x.roundRect(Z.x, Z.bar - U * .013, Z.w, U * .026, U * .013); x.fill(); if (S.bar > .01) { const g = x.createLinearGradient(Z.x, 0, Z.x + Z.w, 0); g.addColorStop(0, '#ff8a3c'); g.addColorStop(1, '#ffe14a'); x.fillStyle = g; x.beginPath(); x.roundRect(Z.x + U * .003, Z.bar - U * .010, (Z.w - U * .006) * S.bar, U * .020, U * .010); x.fill(); } PASS.forEach(v => star(x, Z.x + Z.w * v, Z.bar, U * .028, share >= v));
    if (R.sheet && !C.wait) this.recitalSheet(x, Z, now);
    const solo = C.solo && now > C.solo[0] - .8 && now < C.solo[1], bot = (R.echo || R.duet) && (S.robots[0] || C.notes.find(n => n.t + n.d > now - .05 && !n.gone && !n.done)), q = S.said, a = q ? 1 - (clock - q.at) / .7 : 0;
    if (S.t < 4.6 && !solo) text(`${word(0, { n: S.n + 1 })}: ${word(C.wait ? -1 : R.hint)}`, mid, Z.text, U * .05); else if (solo) text(word(7), mid, Z.text, U * .06 * (1 + .05 * Math.sin(clock * 8)), '#ffcb2e'); else if (a > 0) { x.globalAlpha = Math.min(1, a * 2); text(word(q.i), mid, Z.text, U * .05, q.c); } else if (bot) { const mine = !S.robots.length && !bot.bot; text(mine ? T.turn : T.echoWords[0], mid, Z.text, U * .046, mine ? '#7dff9b' : '#9fe8ff'); }
    x.globalAlpha = 1; if (S.combo > 4) text('×' + S.combo, Z.x + Z.w - U * .05, Z.text, U * .05, '#ffcb2e'); x.restore();
  },
  // Sol anahtarlı beş çizgi: notalar sağdan gelir, kırmızı çizgide çalınır.
  recitalSheet(x, Z, now) {
    const { C } = this.tour_, { U, W, H } = this, B = this.pianoBox(), tall = H > W, h = Math.min(U * .24, (B.top - Z.fall) * .9), X = tall ? W * .03 : Z.x - U * .1, w = tall ? W * .94 : Math.min(W * .94 - X, Z.w + U * .32), y = Z.fall + h * .5 + U * .012, gap = h / 9.5, line = m => { const n = whiteNo(isBlack(m) ? m - 1 : m) - whiteNo(64); return y + gap * 2 - n * gap / 2; }, low = C.lo < 57 ? 7 : C.lo > 71 ? -7 : 0, at = m => line(m) - low * gap / 2, hit = X + w * .2, px = w * .78 / (C.reach * 1.5);
    x.save(); x.fillStyle = '#fffaf0f2'; x.strokeStyle = '#b08a4a'; x.lineWidth = U * .004; x.beginPath(); x.roundRect(X, y - h / 2, w, h, U * .02); x.fill(); x.stroke(); x.clip(); x.strokeStyle = '#4a4038'; x.lineWidth = U * .0025; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(X, y + i * gap); x.lineTo(X + w, y + i * gap); x.stroke(); }
    clef(x, X + gap * 2.2, y + gap, gap); x.fillStyle = '#ffcb2e70'; x.fillRect(hit - U * .02, y - h / 2, U * .04, h); x.fillStyle = '#e0483a'; x.fillRect(hit - U * .002, y - h / 2, U * .004, h);
    for (const n of C.notes) { const p = hit + (n.t - now) * px; if (p > X + w + U * .05 || p + n.d * px < X + gap * 4) continue; const Y = at(n.m), r = gap * .52, c = n.bot ? '#2ba8b4' : '#1c1430'; x.globalAlpha = n.hit != null || n.miss || n.done ? .25 : 1; x.strokeStyle = '#4a4038'; x.lineWidth = U * .0025; for (let l = 3; y + l * gap <= Y + 1; l++) { x.beginPath(); x.moveTo(p - r * 2.2, y + l * gap); x.lineTo(p + r * 2.2, y + l * gap); x.stroke(); } for (let l = -3; y + l * gap >= Y - 1; l--) { x.beginPath(); x.moveTo(p - r * 2.2, y + l * gap); x.lineTo(p + r * 2.2, y + l * gap); x.stroke(); }
      x.strokeStyle = x.fillStyle = c; x.lineWidth = r * .3; const up = Y > y; x.beginPath(); x.moveTo(p + (up ? r * 1.1 : -r * 1.1), Y); x.lineTo(p + (up ? r * 1.1 : -r * 1.1), Y + (up ? -1 : 1) * gap * 3.1); x.stroke(); x.beginPath(); x.ellipse(p, Y, r * 1.3, r, -.35, 0, TAU); if (n.d) { x.lineWidth = r * .5; x.stroke(); } else x.fill(); }
    x.restore();
  },
  recitalDraw(x, rest) {
    const S = this.tour_; this.recitalBack(x); if (!S) return; if (S.phase === 'harita') { mapDraw(this, x, S, { open: Math.min(RECITAL.length, S.save.stars.length + 1), stars: S.save.stars, tones: TONES, ask: word(17) }); return; }
    const bars = S.phase === 'cal' ? this.recitalBars() : [], flat = rest(bars, this.recitalNext()); if (S.phase === 'cal') { this.recitalMarks(x, bars, flat); this.recitalHead(x); } else this.tourResult(x);
  },
});
// Sol anahtarı yazı tipine bırakılmaz, çizilir: (X, Y) sarmalın ortası, yani sol çizgisi; g iki çizginin arası.
function clef(x, X, Y, g) {
  x.save(); x.translate(X, Y); x.scale(g, g); x.strokeStyle = x.fillStyle = '#1c1430'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = .26; x.beginPath(); x.moveTo(.05, .55); x.bezierCurveTo(-.75, .5, -.75, -.75, .15, -.75); x.bezierCurveTo(1.35, -.75, 1.3, 1.05, .05, 1.05); x.bezierCurveTo(-1.5, 1.05, -1.75, -.7, -.75, -1.75); x.bezierCurveTo(.1, -2.65, .75, -3.1, .65, -4.1); x.bezierCurveTo(.55, -5, -.05, -4.9, -.2, -4); x.bezierCurveTo(-.35, -3, .3, -.5, .5, 1.6); x.bezierCurveTo(.6, 2.6, -.5, 2.8, -.75, 2.15); x.stroke(); x.beginPath(); x.arc(-.6, 2.05, .32, 0, TAU); x.fill(); x.restore();
}
const now0 = (n, g) => g.recitalNow() > n.t - .6;
export const TINT = { nota: '#2f86ff', canli: '#37d67a', altin: '#ffb400', carpi: '#3a3050', robot: '#35c4c4', buz: '#a9e4ff', merdiven: '#c05cff' };

