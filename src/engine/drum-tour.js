// Bateri turnesi: üç sahnede otuz konser. Ezgiyi robotlar çalar, ritmi oyuncu tutar. Akış, puan ve harita saksafon turnesiyle ortaktır (sax-tour.js).
// Bateriye özgü: takım konserden konsere büyür, geçişler davullar boyunca koşar (fill), trampette çevirme vardır (roll).
import { T } from '../i18n/oyun.js';
import { Game } from './games.js';
import { chordNotes } from './music.js';
import { REACH, TOURS } from './sax-tour.js';
import { tourSong } from './tour-songs.js';
const SHORT = { k: 'kick', s: 'snare', h: 'hat', c: 'crash', r: 'ride', 1: 'tom1', 2: 'tom2', f: 'floor' }, ORDER = ['crash', 'ride', 'hat', 'tom1', 'tom2', 'snare', 'floor', 'kick'], WIN = [.3, .25, .21], SOLO = ['C', 'Am', 'F', 'G'];
export const DRUM_TONE = { kick: '#ff3d5a', snare: '#1e9bff', tom1: '#ff8a14', tom2: '#1fc24a', floor: '#a03cff', hat: '#19cfe0', crash: '#ffd000', ride: '#ff7ad1' };
// set: konserde kullanılan parçalar. beat: ölçü kalıpları (sekizlik başına bir kutu, iki harf: iki parça birden), sırayla döner. gap: iki vuruş arasında en az kaç saniye.
// fill: kaç ölçüde bir geçiş, roll: kaç ölçüde bir çevirme. Ötekiler (echo, gold, trap, wave, ghost, dark, sheet, accel, solo) sax-tour.js içinde anlatılır. hint < 0: bateriye özgü söz.
const L = (song, hint, set, gap, beat, more) => ({ song, hint, set: ORDER.filter(n => [...set].some(c => SHORT[c] === n)), k: set.length, gap, beat, tempo: 1, rep: 1, ...more });
export const DRUM_TOUR = [
  L('kuzu', 1, 'ks', .49, ['k . . . s . . .', 'k . k . s . . .'], { rep: 2, tempo: .84 }),
  L('yildiz', 1, 'ks', .47, ['k . s . k . s .'], { tempo: .96 }),
  L('ay', -5, 'ksh', .42, ['k . h . s . h .'], { tempo: .84 }),
  L('kopru', -5, 'kshc', .42, ['k . h . s . h .', 'k . h . s . c .'], { rep: 2, tempo: .84 }),
  L('jacques', 3, 'kshc', .42, ['k . s . k . s .', 'h . h . s . s .', 'k . k . s . c .'], { echo: 1, tempo: .98 }),
  L('nese', -2, 'ksh12', .39, ['k . h . s . h .'], { fill: 4, tempo: .92 }),
  L('ciftlik', -4, 'ksh12', .39, ['kh . h . sh . h .', 'k . h . s . h .'], { fill: 4, tempo: .84 }),
  L('kurek', 5, 'ksh12f', .37, ['k . h . h .', 'k . s . s .'], { gold: 6, fill: 4, rep: 3, tempo: .84 }),
  L('banjo', -3, 'kshc12f', .37, ['k . h . s . h .'], { roll: 4, fill: 8, tempo: .84 }),
  L('saints', 7, 'kshc12f', .36, ['kh . h . sh . h .'], { solo: 4, fill: 4, gold: 9, tempo: .84 }),
  L('fanfar', -2, 'kshc12f', .25, ['k h s h k h s h', 'k . h . s . h .'], { fill: 4, tempo: .9 }),
  L('ninni', 8, 'kshr12f', .34, ['k . r . r .', 'k . h . sr .'], { wave: 1, fill: 4, tempo: .96 }),
  L('sapka', -7, 'kshr12f', .34, ['k . h . s . h .', 'k . r . s . r .'], { trap: 9, fill: 4, tempo: .9 }),
  L('torero', 3, 'kshc12f', .25, ['k . s s k . s .', '1 . 1 . 2 . 2 .', 'h . h h s . c .', 'f . f . 2 . 1 .'], { echo: 1, rep: 2, tempo: .92 }),
  L('cucaracha', -4, 'kshc12f', .25, ['kh . h . sh . h .', 'k h s . k h s .'], { fill: 4, roll: 8, rep: 2, tempo: .94 }),
  L('cancan', 11, 'kshc12f', .28, ['k . h . s . h .', 'k . s . k k s .'], { accel: 1.35, fill: 4, tempo: .78 }),
  L('yesil', 10, 'kshr12f', .34, ['k . r . r .', 'k . h . s .'], { ghost: 1, fill: 4, tempo: 1 }),
  L('mavi', 15, 'kshr12f', .24, ['k . r . s . r r', 'k . h h s . r .'], { fill: 4, gold: 8, tempo: .9 }),
  L('kugu', -3, 'kshrc12f', .27, ['k h h h s h h h', 'k r s r k h s h'], { roll: 4, fill: 8, rep: 2, tempo: .96 }),
  L('jingle', 7, 'kshrc12f', .26, ['k h s h k h s h', 'kr . r . sr . r .'], { solo: 4, fill: 4, trap: 17, tempo: .66 }),
  L('kral', 11, 'kshrc12f', .27, ['f . f . f f f .', 'h . r . s s k .'], { accel: 1.6, rep: 6, fill: 4, tempo: .78 }),
  L('elise', 13, 'kshrc12f', .25, ['k . h . r .', 'k r r s r r'], { dark: 1, fill: 4, tempo: .86 }),
  L('tell', 3, 'kshrc12f', .25, ['k k s . k k s .', '1 1 2 . f f k .', 'k h s h k . c .', 'r . r . s . r .'], { echo: 1, rep: 2, tempo: .86 }),
  L('nese', 14, 'kshrc12f', .26, ['k . s . k k s .', 'k h s h r . s .'], { sheet: 1, fill: 4, tempo: .94 }),
  L('bugi', 15, 'kshrc12f', .22, ['kr . r . sr . r r', 'k . h . s . r .'], { fill: 4, roll: 6, tempo: .84 }),
  L('fanfar', -7, 'kshrc12f', .24, ['k h s h r k s h', '1 1 2 2 r . s .'], { trap: 15, fill: 2, tempo: .98 }),
  L('sapka', 10, 'kshrc12f', .24, ['k h s h k h s h', 'kr . r . sr . r .'], { ghost: 1, fill: 4, gold: 11, tempo: .76 }),
  L('torero', -3, 'kshrc12f', .24, ['k h s h k k s h', 'kr . sr . kr . sr r'], { roll: 3, fill: 4, rep: 2, tempo: 1.04 }),
  L('ciftlik', 13, 'kshrc12f', .24, ['k h s h k h s h', 'k k s r k k s r'], { dark: 1, accel: 1.2, fill: 4, tempo: .82 }),
  L(['saints', 'cucaracha', 'bugi'], 7, 'kshrc12f', .22, ['kh h sh h kh h sh h', 'kr . r r sr . r .', 'k h s h k k s h'], { fill: 4, roll: 7, gold: 13, trap: 23, solo: 4, tempo: .84 }),
];
const FILLS = ['1 1 2 2 f f c .', 's . 1 . 2 . f .', 's s 1 1 2 2 f f', '2 . 1 . 2 . f .', 's . 1 . 2 . k .', 's s 1 1 2 2 k .'], FILLS3 = ['1 1 2 2 f f', 's . 1 . 2 .'];
const N0 = bar => bar === 3 ? 6 : 4;   // en seyrek hâl: yarım ölçüde bir vuruş, üç dörtlükte ölçü başı
const cells = l => l.split(' ').map(c => c === '.' ? [] : [...c]);
export function drumChart(R, place, ease = 0, slow = 1) {
  const reach = REACH[place] * (1 + ease * .12), gap = R.gap * slow * (1 + ease * .18), notes = [], band = [], parts = [], lane = c => R.set.indexOf(SHORT[c]);
  for (const id of [R.song].flat()) { const s = tourSong(id), bars = Math.round(s.end / s.bar); for (let r = 0; r < R.rep; r++) { if (!R.echo) { parts.push({ s, a: 0, b: bars }); continue; } for (let a = 0; a + 1 < bars; a += R.echo * 2) parts.push({ s, a, b: a + R.echo, bot: true }, { s, a: a + R.echo, b: Math.min(bars, a + R.echo * 2), same: a }); } }
  const beats = parts.reduce((n, p) => n + (p.b - p.a) * p.s.bar, 0), first = 60 / parts[0].s.bpm / R.tempo * (1 + ease * .04), lead = Math.max(reach + .3, first * 4); for (let i = 0; i < 4; i++) band.push({ t: lead - first * (4 - i), drum: 'hat', v: .5, beat: 1 });
  let at = lead, done = 0, count = 0, bars = 0, last = null;
  for (const p of parts) {
    const { s } = p, spb = 60 / s.bpm / R.tempo * (1 + ease * .04), B = (p.b - p.a) * s.bar, up = R.accel ? R.accel - 1 : 0, v0 = 1 + up * done / beats, v1 = 1 + up * (done + B) / beats, t0 = at, warp = b => s.swing && b % 1 === .5 ? b + .14 : b, time = b => { const q = warp(b); return t0 + (up ? spb * B / (v1 - v0) * Math.log(1 + (v1 - v0) / v0 * q / B) : spb * q); };
    for (const n of s.notes) if (n.m != null && n.at >= p.a * s.bar - .01 && n.at < p.b * s.bar - .01) band.push({ t: time(n.at - p.a * s.bar), soft: n.m, v: .34 });
    for (let bar = p.a; bar < p.b; bar++, bars++) {
      const b0 = (bar - p.a) * s.bar, N = s.bar * 2, c = s.acc[bar], [r, a, f] = c === '-' ? [] : chordNotes(c), quick = (time(b0 + .5) - time(b0)) * (s.swing ? .72 : 1), step = quick >= gap ? 1 : quick * 2 / (s.swing ? .72 : 1) >= gap * .96 ? 2 : N0(s.bar);
      for (let h = 0; h < N; h += 2) band.push({ t: time(b0 + h / 2), beat: 1 }); if (r != null) { band.push({ t: time(b0), bass: r - 12 }); if (s.bar === 4) band.push({ t: time(b0 + 2), bass: f - 12 }); for (const h of s.bar === 3 ? [1, 2] : [1, 3]) band.push({ t: time(b0 + h), chord: [a, f, r + 12] }); }
      // Yankıda oyuncunun ölçüsü robotunkinin aynısıdır. Geçiş ile çevirme aynı ölçüye gelirse seyrek olan çalınır.
      const i = R.echo ? bars / 2 | 0 : bars, turn = n => !p.bot && n && i % n === n - 1, roll = turn(R.roll) && !(turn(R.fill) && R.fill > R.roll), fill = !roll && turn(R.fill), kit = (q => q.filter(l => cells(l).flat().every(c => lane(c) >= 0)))(N === 6 ? FILLS3 : FILLS);
      const P = cells(fill ? kit[(i / R.fill | 0) % kit.length] : R.beat[i % R.beat.length]); let tie = null;
      for (let h = 0; h < N; h += step) {
        const C = step === 4 && h && P[h][0] === P[0][0] && P[2].length ? P[2] : P[h]; if (!C?.length) continue; const t = time(b0 + h / 2), [x, y] = C, k = lane(x);
        if (p.bot) { for (const q of C) notes.push({ t, k: lane(q), m: 60, d: .2, bot: true }); continue; }
        if (roll && h >= N / 2) break; const n = { t, k, m: 60 + k, d: 0 }, v = count++; notes.push(n); last = n;
        if (fill) { if (tie) n.tie = tie; tie = n; } else if (R.gold && v % R.gold === R.gold - 1) n.gold = true;
        if (y) { const w = { t, k: lane(y), m: 60, d: 0, mate: n, second: true }; n.mate = w; notes.push(w); } else if (!fill && R.trap && v % R.trap === R.trap - 1) notes.push({ t, k: (k + (R.k >> 1)) % R.k, trap: true, m: 60, d: 0 });
      }
      if (roll) { const t = time(b0 + N / 4), d = Math.max(.9, time(b0 + N / 2) - t - .3); last = { t, k: lane('s'), m: 60, d, trill: 4 + place + (d > 1.2), roll: true }; notes.push(last); count++; }
    }
    at = time(B); done += B;
  }
  let solo = null;
  if (R.solo) { const s = parts.at(-1).s, bar = 240 / s.bpm / R.tempo; solo = [at, at + bar * R.solo]; for (let i = 0; i < R.solo; i++) { const [r, a, f] = chordNotes(SOLO[i % 4]), t = at + i * bar; for (let h = 0; h < 4; h++) band.push({ t: t + h * bar / 4, beat: 1 }, ...h % 2 ? [{ t: t + h * bar / 4, chord: [a, f, r + 12] }] : [{ t: t + h * bar / 4, bass: (h ? f : r) - 12 }]); } at = solo[1]; }
  // Son vuruş: altın zil, zil yoksa büyük davul.
  const k = lane('c') >= 0 ? lane('c') : lane('k'); notes.push({ t: at, k, m: 72, d: 0, gold: true, last: true }); band.push({ t: at, bass: 36 }, { t: at, chord: [60, 64, 67] }, { t: at, soft: 72, v: .34 }); notes.sort((a, b) => a.t - b.t); band.sort((a, b) => a.t - b.t);
  return { notes, band, solo, end: at + .4, reach, win: WIN[place] * (1 + ease * .12) };
}
const say = () => { const B = T.drumTour; return { 1: B[0], [-2]: B[1], [-3]: B[2], [-4]: B[3], [-5]: B[4], 16: B[5], [-7]: B[6], [-10]: B[7], 20: B[8], 21: B[9], 9: B[2] }; };
TOURS.drums = {
  list: DRUM_TOUR, key: 'bateri-turne', tones: ['#b3262f', '#d0614a', '#3a4bc8'], keys: 8, slow: 1.2, loose: .08, easy: true, chart: drumChart, drum: true, need: [0, 8, 20], tools: ['guitar', 'trumpet'], words: say,
  troupe: [{ h: .33, y: .60, at: [.43, .915, .575] }, { h: .33, y: .535, at: [.36, .86, .6] }],
  cam: [{ h: .3, y: .96, at: [.055, .94, -1] }, { h: .2, y: .60, at: [.06, .94, -1] }],
  stage: g => g.view?.scene, hold: (g, x) => { g.drumsBody(x); return null; }, tone: (g, k) => DRUM_TONE[g.tour_.R.set[k]], from: g => ({ x: g.W / 2, y: g.H * (g.W > g.H ? .36 : .40) }),
  bot: (g, n) => g.drumHit(g.tour_.R.set[n.k], .5),
  spot(g, k) { const d = g.drumSet().find(d => d.n === g.tour_.R.set[k]); return d ? { x: d.x, y: d.y, r: g.U * .062 } : null; },
};
Object.assign(Game.prototype, {
  // Davula vurma: ses, kıpırtı ve ışık.
  drumHit(name, v) { const d = this.drumSet().find(d => d.n === name); if (!d) return; d.hit = 1; d.v = v; d.at = this.clock; try { this.sound?.drum(name, .35 + .65 * v, 'rock'); } catch (e) { console.warn(e); } },
  // Sırası gelen parçalar; kamerada açık parmaklar yandakine de değince bunlar seçilir.
  drumTourWant() { const S = this.tour_; if (S?.phase !== 'cal') return []; const now = this.tourNow(); return S.C.notes.filter(n => !n.bot && !n.trap && !n.gone && (n.hit == null || n.trill) && n.t - now < .3 && now < n.t + n.d + .3).map(n => S.R.set[n.k]); },
  drumTour(dt, hits, pts) {
    const S = this.tour_ || this.tourStart(), p = Array(8).fill(false); if (S.phase === 'harita') { this.tourStep(dt, p, pts); return; }
    let other = 0; for (const [d, v] of hits) { this.drumHit(d.n, v); const k = S.R.set.indexOf(d.n); if (k >= 0) p[k] = true; else other++; } if (other && S.phase === 'cal' && S.C.solo && this.tourNow() > S.C.solo[0] - .2) p[0] = true;
    S.was = Array(8).fill(false); this.tourStep(dt, p, []);
  },
});
