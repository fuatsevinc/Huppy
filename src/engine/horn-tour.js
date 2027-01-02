// Trompet turnesi: üç sahnede otuz konser. Akış, puan ve harita saksafon turnesiyle ortaktır (sax-tour.js).
// Trompete özgü: üçlü fanfar aynı tuşta art arda çalınır (fan), konser uzun bir altın notayla biter (top).
// Kamerada üç piston altı ses çalar: boru düzken alttaki üç ses, boru yukarı kalkınca üstteki üç ses gelir.
import { T } from '../i18n/oyun.js';
import { Game } from './games.js';
import { COLORS } from './music.js';
import { TOURS, tourChart } from './sax-tour.js';
import { tourSong } from './tour-songs.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), KEYS = 6, TIPS = [8, 12, 16], LONG = 2.2;
// fan: en az kaç notada bir fanfar gelir. Ötekiler sax-tour.js içinde anlatılır. hint < 0: trompete özgü söz.
const L = (song, hint, k, gap, more) => ({ song, hint, k, gap, tempo: 1, rep: 1, hold: 9, ...more });
export const HORN_TOUR = [
  L('fanfar', 1, 3, .64, { tempo: .84 }),
  L('kopru', 1, 3, .6, { rep: 2, tempo: .9 }),
  L('saints', -8, 4, .6, { tempo: .84 }),
  L('ay', 2, 4, .6, { hold: .85 }),
  L('torero', -5, 5, .52, { fan: 4, rep: 2, tempo: .84 }),
  L('jacques', 3, 6, .5, { echo: 2, tempo: 1.02 }),
  L('nese', 5, 6, .5, { gold: 5, tempo: .96 }),
  L('kurek', 4, 6, .46, { two: 4, rep: 3, tempo: .8 }),
  L('tell', -7, 6, .46, { top: 1, rep: 2, tempo: .82 }),
  L('jingle', 7, 6, .46, { solo: 4, gold: 6, tempo: .84 }),
  L('fanfar', 8, 6, .42, { wave: 1, fan: 6, top: 1, tempo: .96 }),
  L('ninni', 9, 6, .44, { trill: 6, hold: .9 }),
  L('sapka', 6, 6, .42, { trap: 5, gold: 7, tempo: .86 }),
  L('cucaracha', 4, 6, .42, { two: 5, top: 1, rep: 2, tempo: .86 }),
  L('banjo', 12, 6, .38, { duet: 2, gold: 6, tempo: .85 }),
  L('tell', 11, 6, .40, { accel: 1.4, rep: 3, tempo: .8 }),
  L('yesil', 10, 6, .42, { ghost: 1, hold: .9 }),
  L('torero', -5, 6, .40, { fan: 4, gold: 7, trap: 6, rep: 2, tempo: .92 }),
  L('ciftlik', 6, 6, .38, { trap: 5, two: 7, tempo: 1 }),
  L('cucaracha', 7, 6, .38, { solo: 4, fan: 5, rep: 2, tempo: .94 }),
  L('kral', 11, 6, .36, { accel: 1.7, rep: 5, tempo: .78 }),
  L('kugu', 13, 6, .38, { dark: 1, hold: 1.15, rep: 2, tempo: 1.05 }),
  L('mavi', 15, 6, .35, { solo: 4, hold: .9, tempo: .96 }),
  L('torero', 14, 6, .38, { sheet: 1, top: 1, rep: 2, tempo: .96 }),
  L('cancan', 9, 6, .36, { trill: 8, gold: 6, tempo: .84 }),
  L('fanfar', -5, 6, .36, { fan: 3, trap: 7, two: 6, top: 1, tempo: 1.1 }),
  L('banjo', 12, 6, .34, { duet: 2, two: 5, trap: 7, tempo: 1 }),
  L('tell', 10, 6, .35, { ghost: 1, gold: 5, two: 7, rep: 3, tempo: .95 }),
  L('bugi', 13, 6, .33, { dark: 1, accel: 1.25, trap: 7, tempo: .9 }),
  L(['fanfar', 'cucaracha', 'tell'], 7, 6, .33, { fan: 5, two: 8, gold: 6, trap: 11, trill: 13, hold: 1.2, solo: 4, tempo: .94 }),
];
// Kamerada tuşun pistonu (0-2) ve borunun yukarıda olup olmadığı. K: konserin tuş sayısı.
export const valveOf = (k, K) => k < K - 3 ? { v: k, up: true } : { v: k - (K - 3), up: false };
export function hornChart(R, place, ease = 0, slow = 1) {
  const C = tourChart(R, place, ease, slow), cam = slow > 1, real = n => !n.bot && !n.trap && !n.second, plain = n => !n.d && !n.trill && !n.mate && !C.notes.some(q => q.trap && Math.abs(q.t - n.t) < .01);
  const mine = C.notes.filter(real), low = R.k - 3, flip = (k, up) => { const q = valveOf(k, R.k); return q.up === up ? k : up ? Math.min(q.v, low - 1) : q.v + low; };
  // Boruyu indirip kaldırmak zaman ister: araları kısa notalar aynı yükseklikte kalır, çift notanın eşi ve tuzak da öyle.
  if (cam && low > 0) { let up = false, last = -9, turned = -9; for (const n of mine) { const want = n.k < low; if (want !== up && (n.t - last > .78 || n.t - turned > 3.2 && n.t - last > .5)) { up = want; turned = n.t; } n.k = flip(n.k, up); last = n.t + n.d; }
    for (const n of C.notes) if (n.second || n.trap) { const at = n.mate || mine.find(q => Math.abs(q.t - n.t) < .01); if (!at) continue; const a = valveOf(at.k, R.k), most = a.up ? low : 3; if (most < 2) { n.drop = true; if (n.mate) n.mate.mate = null; continue; } n.k = (a.up ? 0 : low) + (a.v + 1 + (n.trap ? 1 : 0) * (most > 2)) % most; }
    C.notes = C.notes.filter(n => !n.drop); }
  if (R.fan) { let wait = 0; mine.forEach((n, i) => {
    const s = tourSong([R.song].flat()[0]), q = clamp(60 / s.bpm / R.tempo / 2, .25, .34) * (cam ? 1.35 : 1) * (1 + ease * .12), next = Math.min(...C.notes.filter(p => p.t > n.t + .01).map(p => p.t), C.solo?.[0] ?? 999), turn = cam && mine[i + 1] && mine[i + 1].k < low !== n.k < low; if (wait-- > 0 || !plain(n) || next - n.t < q * 2 + (turn ? .7 : R.gap * .8)) return; wait = R.fan - 1;
    let tie = n; n.fan = true; for (let j = 1; j < 3; j++) { const p = { t: n.t + q * j, k: n.k, m: n.m, d: 0, tie, fan: true }; C.notes.push(p); tie = p; } }); }
  if (R.top) { const n = mine.at(-1); n.d = LONG; n.gold = n.long = true; C.notes = C.notes.filter(p => p === n || Math.abs(p.t - n.t) > .01); n.mate = null; C.end = Math.max(C.end, n.t + LONG + .2); }
  C.notes.sort((a, b) => a.t - b.t); return C;
}
const say = g => { const B = T.hornTour, cam = !g.touch; return { ...(cam ? { 1: B[0] } : {}), [-8]: B[cam ? 1 : 2], [-5]: B[3], [-7]: B[4], [-10]: B[5], 20: B[6], 21: B[7] }; };
TOURS.trumpet = {
  list: HORN_TOUR, key: 'trompet-turne', tones: ['#0f7a72', '#d0614a', '#4a38c8'], keys: KEYS, slow: 1.35, loose: .08, easy: true, chart: hornChart, robot: 'klasik', tools: ['guitar', 'violin'], troupe: [{ h: .40, y: .93, at: [.36, .70, .53] }, { h: .36, y: .635, at: [.2, .82, .5] }], free: [76, 72, 69, 67, 64, 60], words: say, wind: true, hold: (g, x) => g.trumpetHeld(x),
  // Kamerada nota parmağın ucuna gider; borunun yüksekliği değişecekse parmağın üstüne ya da altına.
  spot(g, k) { const h = g.held?.up, q = valveOf(k, g.tour_.R.k); if (!h || q.v > 2) return null; const p = h.l[TIPS[q.v]]; return { x: p.x, y: p.y + (q.up === !!g.high ? 0 : q.up ? -1 : 1) * h.hs * .8, r: h.hs * .2 }; },
};
Object.assign(Game.prototype, {
  hornMap(dt, pts) { const S = this.tour_; if (S && S.phase !== 'harita') return false; this.tourStep(dt, Array(KEYS).fill(false), pts); return true; },
  // v: basılı üç piston. Parmak bastığı andaki yükseklikte kalır, uzun notada boru oynasa da ses değişmez.
  hornTour(dt, v) {
    const S = this.tour_, K = S.R.k, low = K - 3, on = Array(KEYS).fill(false), at = S.at ||= []; S.up = !!this.high && low > 0;
    v.forEach((d, i) => { if (!d) { at[i] = null; return; } if (at[i] == null) { at[i] = S.up && i < low ? i : i + low;
      // Çok zorlanana yükseklik sorulmaz: zamanı gelen nota o pistondaysa sayılır.
      if (S.ease > 1) { const q = S.C.notes.find(q => !q.bot && !q.trap && !q.gone && q.hit == null && valveOf(q.k, K).v === i && Math.abs(q.t - this.tourNow()) < S.C.win); if (q) at[i] = q.k; } } on[at[i]] = true; });
    this.tourStep(dt, on, []);
  },
  // Sıradaki nota başka yükseklikteyse borunun ucunda ok çıkar.
  hornSign(x, s) {
    const S = this.tour_; if (this.touch || !s || !S || S.phase !== 'cal' || S.R.k < 4) return; const now = this.tourNow(), q = S.C.notes.find(q => !q.bot && !q.trap && !q.gone && q.hit == null && q.t > now - .1); if (!q || q.t - now > 1.6) return; const { up } = valveOf(q.k, S.R.k); if (up === !!this.high) return;
    const p = s.spot(s.rig.bell), { U } = this, r = U * .055, d = up ? -1 : 1, y = clamp(p.y + d * (U * .12 + Math.abs(Math.sin(this.clock * 6)) * U * .03), U * .3, this.H - U * .2), X = clamp(p.x, U * .1, this.W - U * .1);
    x.save(); x.lineJoin = 'round'; x.fillStyle = COLORS[q.k]; x.strokeStyle = '#fff'; x.lineWidth = U * .01; x.beginPath(); x.moveTo(X, y + d * r * 1.3); x.lineTo(X + r, y); x.lineTo(X + r * .42, y); x.lineTo(X + r * .42, y - d * r); x.lineTo(X - r * .42, y - d * r); x.lineTo(X - r * .42, y); x.lineTo(X - r, y); x.closePath(); x.stroke(); x.fill(); x.restore();
  },
});
