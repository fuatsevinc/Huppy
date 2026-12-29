// Ritim yağmuru: toplar müzikle dört halkaya düşer, halkaya zamanında vurulur.
// Sakin zorlukta müzik oyuncuyu bekler. Ortada ve zorda uzun notaların topu kuyrukludur: el halkada tutulur.
import { Game } from './games.js';
import { COLORS, SONGS, chordNotes } from './music.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', GOLD = '#ffcb2e', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hz = m => 440 * 2 ** ((m - 69) / 12);
// Zorluk: iki vuruş arasındaki en kısa süre ve topun düşüş süresi (saniye). Araya sığmayan notaları oyun kendi çalar.
const PACE = { sakin: [.85, 3], kolay: [.85, 2.6], orta: [.5, 2.1], zor: [.28, 1.7] };
const LATE = .3, EXACT = .14, AHEAD = .15, FEVER = 10, LONG = .9;   // vuruş payları (sn), sıraya koyma payı, puanın ikiye katlandığı seri, uzun sayılan nota
// lag: vuruşun kameradan ve el takibinden gelene kadarki gecikmesi. Cihazdan cihaza değişir; oyun, oyuncunun vuruşlarına bakıp kendini ayarlar.
const LAG = { touch: .02, camera: .09 };

export function chart(song, level) {
  const [gap, fall] = PACE[level], beat = 60 / song.bpm, all = song.notes.filter(n => n.m != null), pitch = [...new Set(all.map(n => n.m))].sort((a, b) => a - b); let last = -9, lane = -1;
  const notes = all.map(n => { const t = n.at * beat, play = t - last >= gap - .01; if (play) { last = t; let k = Math.min(3, pitch.indexOf(n.m) / pitch.length * 4 | 0); if ((level === 'kolay' || level === 'sakin') && k === lane) k = (k + 1) % 4; lane = k; } const d = n.d * beat; return { t, m: n.m, d, lane: play ? lane : -1, hold: play && d >= LONG && (level === 'orta' || level === 'zor') ? Math.min(d - .35, 1.6) : 0 }; });
  return { fall, end: song.end * beat + 1.2, notes, beat };
}
Object.assign(Game.prototype, {
  // Uzun yatay ekranda halkalar sola kayar, sağ üstteki düğmeler son yolun toplarını örtmesin.
  rings() { const { U, W, H } = this, wide = W > H, long = W > H * 1.9, r = Math.min(U * (wide ? .115 : .11), W * .09); return this.set ||= [0, 1, 2, 3].map(i => ({ i, x: W * (long ? .13 + i * .15 : wide ? .2 + i * .2 : .13 + i * .247), y: H * (wide ? .64 : .66), r, hit: 0, in: -9 })); },
  rain() {
    if (this.rain_) return this.rain_;
    const S = SONGS[this.mode.song], C = this.chart ||= chart(S, this.kind.id), n = C.notes.filter(n => n.lane >= 0).length, calm = this.kind.id === 'sakin';
    this.stars = (calm ? [.5, 1, 1.5] : [.5, 1.3, 2.3]).map(k => Math.round(n * k));
    // Ezgiden önce en çok bir ölçü tıklama duyulur, oyuncu hızı öğrenir.
    return this.rain_ = { now: -C.fall - .4, calm, lag: calm ? 0 : LAG[this.touch ? 'touch' : 'camera'], b8: -2 * Math.min(S.bar, C.fall / C.beat | 0), idle: 0, perfect: 0, good: 0, missed: 0, hold: null, lost: new Set() };
  },
  beat(dt, all) {
    const Q = this.rain(), C = this.chart, S = SONGS[this.mode.song], R = this.rings(), play = (f, at = 0) => { try { f(Math.max(0, at)); } catch (e) { console.warn(e); } };
    // Gözden kaybolan elin yeri tahmindir: ne kaybolurken ne de geri sıçrarken vuruş sayılır.
    const seen = all.filter(h => !h.lost), back = seen.filter(h => Q.lost.has(h.id)), hands = seen.filter(h => !back.includes(h)); Q.lost = new Set(all.filter(h => h.lost).map(h => h.id));
    for (const h of back) R.forEach((r, i) => { if (h.l.some(p => Math.hypot(p.x - r.x, p.y - r.y) < r.r)) (this.inside ||= new Map()).set(h.id + '/' + i, this.clock); });   // halkanın içinde dönen el, çıkıp girmeden vurmuş olmaz
    const due = Q.calm ? C.notes.find(n => n.lane >= 0 && !n.done) : null; Q.now += dt;
    if (due && Q.now >= due.t) { Q.now = due.t; Q.idle += dt; } else Q.idle = 0;
    const now = this.T = Q.now, until = due ? Math.min(now + AHEAD, due.t) : now + AHEAD;
    // Eşlik ve oyuncuya düşmeyen notalar, kare hızından etkilenmesin diye az önceden sıraya konur.
    for (let t; (t = Q.b8 * C.beat / 2) < until && t < C.end - 1.2; Q.b8++) {
      const i = Q.b8, b = i / 2, a = S.acc[b / S.bar | 0]; if (t < now - .1) continue;
      play(at => { const s = this.sound; if (!s) return; if (b < 0) { if (i % 2 === 0) s.drum('hat', .4, 'rock', at); return; } if (i % 2 === 0) s.drum(b % S.bar === 0 || S.bar === 4 && b % 4 === 2 ? 'kick' : 'hat', b % S.bar === 0 ? .45 : .28, 'rock', at); if (a && a !== '-') { const c = chordNotes(a); if (b % S.bar === 0) s.note(hz(c[0] - 12), .55, 1.1, at); else if (i % 2 === 0) for (const m of c) s.note(hz(m), .16, .5, at); } }, t - now);
    }
    for (const n of C.notes) if (n.lane < 0 && !n.done && n.t < until) { n.done = true; play(at => this.sound?.note(hz(n.m), .4, Math.max(.5, n.d * 1.4), at), n.t - now); }
    const tap = this.strikes(hands, R, dt, (a, p, q) => { const dx = q.x - p.x, dy = q.y - p.y, k = clamp(((a.x - p.x) * dx + (a.y - p.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x + dx * k - a.x, p.y + dy * k - a.y) < a.r; });
    for (const r of R) r.hit = Math.max(0, r.hit - dt * 3.5);
    const lag = Q.lag, score = (n, r, k) => {
      n.done = n.ok = true; r.hit = 1; r.in = -9; k > 1 ? Q.perfect++ : Q.good++; this.lastGood = this.clock;   // seri yalnızca kaçan topla bozulur, ezgideki uzun aralıkla değil
      this.streak(r.x, r.y - r.r * .8); this.gain(!Q.calm && this.series > FEVER ? k * 2 : k, r.x, r.y - r.r); this.burst(r.x, r.y, this.series > FEVER && !Q.calm ? GOLD : COLORS[r.i], k > 1 ? 22 : 10); this.pops.push({ t: k > 1 ? T.perfect : T.good, x: r.x, y: r.y + r.r * 1.35, age: 0, c: k > 1 ? '#7dff9b' : '#fff' });
      play(() => this.sound?.note(hz(n.m), .95, Math.max(.6, n.d * 1.5))); if (n.hold) Q.hold = { i: r.i, until: n.t + lag + n.hold, off: 0, spark: 0 };
    };
    for (const [r] of tap) {
      r.in = now; r.hit = Math.max(r.hit, .4);
      // Halkadaki en yakın top sayılır; önceki top kaçtıysa vuruş ona değil, zamanı gelene yazılır.
      let n = null, off = Q.calm ? .5 : LATE; for (const o of C.notes) { const e = Math.abs(o.t + lag - now); if (o.lane === r.i && !o.done && e < off) { n = o; off = e; } }
      if (!n) continue; score(n, r, Q.calm ? Q.idle < .4 ? 2 : 1 : off < EXACT ? 2 : 1); if (!Q.calm) Q.lag = clamp(Q.lag + clamp(now - n.t - Q.lag, -.15, .15) * .1, 0, .28);
    }
    if (!Q.calm) for (const n of C.notes) {
      if (n.lane < 0 || n.done) continue; const r = R[n.lane], late = now - n.t - lag;
      // Kolayda erken vuran da sayılır; nota yine kendi zamanında duyulur.
      if (this.kind.id === 'kolay' && late > .1 && now - r.in < 1) score(n, r, 1);
      else if (late > LATE) { n.done = true; Q.missed++; this.series = 0; this.pops.push({ t: T.missed, x: r.x, y: r.y + r.r * 1.35, age: 0, c: '#ff8a9a' }); }
    }
    const L = Q.hold; if (L) {
      const r = R[L.i];   // ekran dönünce halkaların yeri değişir
      const on = this.keys_?.has(L.i) || seen.some(h => [0, 4, 8, 12, 16, 20, 9].some(k => Math.hypot(h.l[k].x - r.x, h.l[k].y - r.y) < r.r * 1.35)); L.off = on ? 0 : L.off + dt;   // el bir an gözden kaçsa da tutma sürer
      if (L.off > .25) Q.hold = null; else { r.hit = Math.max(r.hit, .55); if ((L.spark -= dt) <= 0) { L.spark = .12; this.burst(r.x, r.y - r.r * .4, COLORS[L.i], 4, .7); } if (now > L.until) { Q.hold = null; this.gain(2, r.x, r.y - r.r); this.burst(r.x, r.y, GOLD, 18); this.say('star'); } }
    }
    if (now > C.end) { if (!Q.calm && Q.perfect + Q.good > 9) LAG[this.touch ? 'touch' : 'camera'] = Q.lag; this.finish(); }
  },
  beatDraw(x) {
    if (this.over) return; const { U, W, H, clock } = this, top = H > W ? U * .3 : 0 /* dikeyde yollar düğmelerin altından başlar */, R = this.rings(), C = this.chart, Q = this.rain_, T0 = this.T ?? -9, fever = Q && !Q.calm && this.series >= FEVER;
    for (const r of R) { const c = fever ? GOLD : COLORS[r.i], g = x.createLinearGradient(0, top, 0, r.y); g.addColorStop(0, c + '00'); g.addColorStop(1, c + '66'); x.fillStyle = g; x.beginPath(); x.moveTo(r.x - r.r * .45, top); x.lineTo(r.x + r.r * .45, top); x.arc(r.x, r.y, r.r * .98, 0, Math.PI, true); x.closePath(); x.fill();
      const q = r.r * (1 + r.hit * .12); x.lineWidth = U * .02; x.strokeStyle = '#1c1430b0'; x.beginPath(); x.arc(r.x, r.y, q, 0, TAU); x.stroke(); x.fillStyle = COLORS[r.i] + (r.hit > .05 ? 'b0' : '38'); x.fill(); x.lineWidth = U * .01; x.strokeStyle = fever ? GOLD : '#fff'; x.stroke(); }
    if (!C || !Q) return; const L = Q.hold, at = (r, k) => top + (r.y - top) * k, tail = (r, from, to) => { const w = k => r.r * (.2 + .16 * clamp(k, 0, 1)), a = clamp(from, 0, 1), b = clamp(to, 0, 1); if (a <= b) return; x.fillStyle = COLORS[r.i] + 'c0'; x.strokeStyle = '#ffffffc0'; x.lineWidth = U * .006; x.beginPath(); x.moveTo(r.x - w(a), at(r, a)); x.lineTo(r.x - w(b), at(r, b)); x.lineTo(r.x + w(b), at(r, b)); x.lineTo(r.x + w(a), at(r, a)); x.closePath(); x.fill(); x.stroke(); };
    if (L) { const r = R[L.i]; tail(r, 1, 1 - (L.until - T0) / C.fall); bead(x, r.x, r.y, r.r * (.82 + .05 * Math.sin(clock * 20)), COLORS[L.i]); }
    for (const n of C.notes) { if (n.lane < 0 || n.ok) continue; const k = 1 - (n.t - T0) / C.fall; if (k < 0 || k > 1.18) continue; const r = R[n.lane], y = at(r, k), s = r.r * (.42 + .4 * Math.min(1, k)); x.globalAlpha = k > 1 ? Math.max(0, 1 - (k - 1) * 6) : 1; if (n.hold) tail(r, k, k - n.hold / C.fall); bead(x, r.x, y, s * (Q.idle && k >= 1 ? 1 + .07 * Math.sin(clock * 8) : 1), COLORS[n.lane]); } x.globalAlpha = 1;
    // Sakin zorlukta bekleyen top, bir süre sonra okla da gösterilir.
    if (Q.idle > 1.2) { const n = C.notes.find(n => n.lane >= 0 && !n.done), r = n && R[n.lane]; if (r) { const a = r.r * .38, y = r.y - r.r * (1.35 + .18 * Math.sin(clock * 7)); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = U * .008; x.beginPath(); x.moveTo(r.x, y); x.lineTo(r.x - a, y - a); x.lineTo(r.x - a * .4, y - a); x.lineTo(r.x - a * .4, y - a * 2); x.lineTo(r.x + a * .4, y - a * 2); x.lineTo(r.x + a * .4, y - a); x.lineTo(r.x + a, y - a); x.closePath(); x.stroke(); x.fill(); } }
    const w = U * .3, y = U * (H > W ? .155 : .135); x.fillStyle = INK; x.beginPath(); x.roundRect(U * .045, y, w, U * .026, U * .013); x.fill(); const f = clamp(T0 / C.end, 0, 1); if (f > .02) { x.fillStyle = fever ? GOLD : '#7dff9b'; x.beginPath(); x.roundRect(U * .05, y + U * .005, (w - U * .01) * f, U * .016, U * .008); x.fill(); }
    if (fever) this.label(x, '×2', U * .045 + (H > W ? U * .04 : w + U * .05), y + U * (H > W ? .075 : .013), U * (.055 + .006 * Math.sin(clock * 9)), GOLD);
  },
});
// Bitiş ekranında puanın iki yanında kaç vuruşun tam zamanında, kaçının yakın olduğu yazar.
const result = Game.prototype.result;
Game.prototype.result = function (x, text) {
  result.call(this, x, text); const Q = this.id === 'beat' && this.rain_; if (!Q) return;
  const { U, W, H } = this, y = H * .5 + U * .015, side = (t, n, dx, c) => { text(n, W / 2 + dx, y - U * .01, U * .085, c); text(t, W / 2 + dx, y + U * .055, U * .038, c); };
  side(T.perfect, Q.perfect, -U * .33, '#7dff9b'); side(T.good, Q.good, U * .33, '#fff');
};
// Parlak top: bir kez çizilir, sonra kopyalanır.
const beads = {};
function bead(x, X, Y, r, c) { let b = beads[c]; if (!b) { b = beads[c] = document.createElement('canvas'); b.width = b.height = 192; const q = b.getContext('2d'), g = q.createRadialGradient(72, 62, 6, 96, 96, 80); g.addColorStop(0, '#fff'); g.addColorStop(.22, c); g.addColorStop(.8, c); g.addColorStop(1, '#1c1430'); q.shadowColor = '#0d0a1690'; q.shadowBlur = 12; q.shadowOffsetY = 6; q.fillStyle = g; q.beginPath(); q.arc(96, 92, 78, 0, TAU); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = '#ffffffb0'; q.beginPath(); q.ellipse(72, 56, 22, 13, -.6, 0, TAU); q.fill(); } const s = r / 78 * 192; x.drawImage(b, X - s / 2, Y - s / 2, s, s); }
