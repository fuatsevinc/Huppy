// Keman turnesi: üç sahnede otuz konser. Akış, puan ve harita saksafon turnesiyle ortaktır (sax-tour.js).
// Kemana özgü: bağlı notalar tek yayda çalınır (slur), teller parmakla çekilir (pizz), titreyen notada yay hızla gidip gelir.
// Kamerasız oyunda tuşa basınca yay kendiliğinden çeker. Kamerada soldaki elin parmağı notayı, sağdaki elin yayı zamanı belirler.
import { T } from '../i18n/oyun.js';
import { Game } from './games.js';
import { TOURS, tourChart } from './sax-tour.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, KEYS = 5, TIPS = [8, 12, 16, 20];
// slur: kaç notada bir üçlü bağ başlar, pizz: teller parmakla çekilir. Ötekiler sax-tour.js içinde anlatılır. hint < 0: kemana özgü söz.
const L = (song, hint, k, gap, more) => ({ song, hint, k, gap, tempo: 1, rep: 1, hold: 9, ...more });
export const BOW_TOUR = [
  L('kuzu', 1, 3, .64, { tempo: .8, rep: 2 }),
  L('yildiz', 1, 4, .6, { tempo: .9 }),
  L('ninni', 2, 4, .6, { hold: .85, tempo: .95 }),
  L('jacques', 16, 5, .54, { tempo: .92 }),
  L('nese', -5, 5, .5, { slur: 7, tempo: .9 }),
  L('kopru', 3, 5, .5, { echo: 2, rep: 1, tempo: .92 }),
  L('saints', 4, 5, .5, { two: 4, tempo: .86 }),
  L('kurek', -7, 5, .46, { pizz: 1, rep: 3, tempo: .8 }),
  L('jingle', 5, 5, .46, { gold: 5, slur: 9, tempo: .8 }),
  L('kugu', 7, 5, .44, { hold: 1, solo: 4, tempo: .95 }),
  L('yesil', -5, 5, .42, { slur: 6, hold: .9, tempo: .95 }),
  L('sapka', 6, 5, .44, { trap: 5, two: 7, tempo: .84 }),
  L('ay', 9, 5, .44, { trill: 7, tempo: .92 }),
  L('elise', 10, 5, .42, { ghost: 1, tempo: .84 }),
  L('banjo', 12, 5, .4, { duet: 2, gold: 6, tempo: .84 }),
  L('ciftlik', -7, 5, .4, { pizz: 1, two: 6, trap: 7, tempo: .94 }),
  L('kus', 8, 5, .4, { wave: 1, rep: 2, slur: 8, tempo: .92 }),
  L('cancan', 11, 5, .4, { accel: 1.35, tempo: .8 }),
  L('turk', -5, 5, .36, { slur: 7, gold: 5, tempo: .92 }),
  L('jingle', 7, 5, .38, { solo: 4, two: 6, trill: 11, tempo: .9 }),
  L('kral', 11, 5, .36, { accel: 1.7, rep: 5, tempo: .78 }),
  L('yesil', 13, 5, .38, { dark: 1, slur: 8, hold: .8, tempo: 1 }),
  L('mavi', 15, 5, .36, { solo: 4, hold: .9, tempo: .95 }),
  L('nese', 14, 5, .38, { sheet: 1, slur: 9, tempo: 1.05 }),
  L('saints', 9, 5, .36, { trill: 8, two: 7, gold: 9, tempo: .95 }),
  L('kugu', 3, 5, .36, { echo: 2, hold: 1.15, slur: 9, tempo: 1.1 }),
  L('elise', 10, 5, .34, { ghost: 1, slur: 7, trap: 9, tempo: .94 }),
  L('cancan', -7, 5, .36, { pizz: 1, gold: 6, two: 9, trap: 7, tempo: .9 }),
  L('mavi', 13, 5, .32, { dark: 1, accel: 1.25, trap: 7, slur: 8 }),
  L(['nese', 'turk', 'cancan'], 7, 5, .32, { two: 8, gold: 6, slur: 10, trill: 15, trap: 11, hold: .8, solo: 4, tempo: .92 }),
];
// Kemanda ince ses son parmaktadır; ortak akışta ise ilk tuşta. Sıra çevrilir, sonra bağlar kurulur.
export function bowChart(R, place, ease = 0, slow = 1) {
  const C = tourChart(R, place, ease, slow); for (const n of C.notes) n.k = R.k - 1 - n.k; if (!R.slur) return C;
  const mine = C.notes.filter(n => !n.bot && !n.trap && !n.second), plain = n => n && !n.d && !n.trill && !n.mate && !C.notes.some(q => q.trap && q.t === n.t);
  for (let i = 1, c = 0; i < mine.length; i++) { if (++c < R.slur - 2) continue; let made = 0; for (let j = i; j < i + 2 && plain(mine[j]) && plain(mine[j - 1]) && mine[j].k !== mine[j - 1].k && mine[j].t - mine[j - 1].t < 1.5 * slow * (1 + ease * .2); j++) { mine[j].tie = mine[j - 1]; made++; } if (made) { c = 0; i += made; } }
  return C;
}
const say = g => { const B = T.bowTour, cam = !g.touch; return { ...(cam ? { 1: B[0], 2: B[1], 4: B[2], 6: B[3], 9: B[4], 16: B[5] } : {}), [-5]: B[cam ? 7 : 6], [-7]: B[cam ? 9 : 8], [-10]: B[10], 20: B[11], 21: B[12] }; };
TOURS.violin = {
  list: BOW_TOUR, key: 'keman-turne', tones: ['#b3222f', '#c9701c', '#d99a2b'], keys: KEYS, slow: 1.5, loose: .1, easy: true, flip: true, chart: bowChart, robot: 'klasik', tools: ['cello', 'violin'], need: [0, 6, Infinity], troupe: [{ h: .5, y: .90, at: [.075, .91, .5] }, { h: .46, y: .745, at: [.2, .8, .5] }], free: [60, 62, 64, 67, 69], words: say, hold: (g, x) => g.violinHeld(x),
  // Kamerada nota, basacak parmağın ucuna gider; boş telin notası yayın tele değdiği yere.
  spot(g, k) { const h = g.held?.up, s = g.view?.stage; if (k) return h ? { x: h.l[TIPS[k - 1]].x, y: h.l[TIPS[k - 1]].y, r: h.hs * .2 } : null; return s?.rig?.touch ? { ...s.spot(s.rig.touch), r: g.U * .04 } : null; },
};
Object.assign(Game.prototype, {
  bowMap(dt, pts) { const S = this.tour_; if (S && S.phase !== 'harita') return false; this.tourStep(dt, Array(KEYS).fill(false), pts); return true; },
  // v: yayın hızı, n: sapta basılı parmak (0 boş tel).
  bowTour(dt, v, n) {
    const S = this.tour_; this.power = mix(this.power || 0, clamp((v - .1) * 1.1, 0, 1), 1 - Math.exp(-dt * (v > .1 ? 14 : 7))); const on = this.power > .06; if (this.power < .04) { this.rest = true; this.side = 0; }
    const stroke = on && (this.turn || this.rest) && this.clock > (this.cool || 0); if (stroke) { this.turn = this.rest = false; this.cool = this.clock + .14; S.lift = true; } else if (!on) { this.turn &&= v > .1; S.lift = true; }
    S.loud = .5 + this.power * .6; const now = this.tourNow(), p = Array.from({ length: KEYS }, (_, i) => on && i === n);
    // Yeni yay aynı notayı yeniden çalar. Yay zaten çekiliyorsa ve doğru parmak basılıysa zamanı gelen nota da sayılır.
    if (on && S.phase === 'cal' && (stroke || S.C.notes.some(q => q.k === n && !q.bot && !q.trap && !q.gone && q.hit == null && now >= q.t && now < q.t + .2))) S.was[n] = false;
    this.tourStep(dt, p, []);
  },
});
