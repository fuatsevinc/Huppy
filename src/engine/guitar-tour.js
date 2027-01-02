// Gitar turnesi: üç sahnede otuz konser. Akış, puan ve harita saksafon turnesiyle ortaktır (sax-tour.js).
// Gitara özgü: akor konserlerinde her renk bir akordur ve ezginin ritmini oyuncu vurur (akor); bağlı notalara saptan el kaldırılmadan kayılır (slide); titreyen notada tellere hızlı hızlı vurulur.
// Kamerasız oyunda renkli düğme hem akoru seçer hem çalar. Kamerada soldaki el saptaki yeri, sağdaki elin vuruşu zamanı belirler.
import { T } from '../i18n/oyun.js';
import { Game } from './games.js';
import { chordName, chordNotes } from './music.js';
import { TOURS, lanesOf, tourChart } from './sax-tour.js';
const KEYS = 5, hz = m => 440 * 2 ** ((m - 69) / 12);
// akor: şeritler akordur, yoksa ezginin sesleridir. slide: kaç notada bir kaydırma başlar. Ötekiler sax-tour.js içinde anlatılır. hint < 0: gitara özgü söz.
const L = (song, hint, k, gap, more) => ({ song, hint, k, gap, tempo: 1, rep: 1, hold: 9, ...more });
export const GUITAR_TOUR = [
  L('kuzu', 1, 3, .62, { tempo: .82, rep: 2 }),
  L('yildiz', -7, 3, .6, { akor: 1, tempo: .9 }),
  L('ay', 2, 4, .58, { hold: .85, tempo: 1 }),
  L('kopru', -5, 5, .54, { slide: 6, rep: 2, tempo: .9 }),
  L('saints', -7, 3, .5, { akor: 1, gold: 5, tempo: .9 }),
  L('jacques', 3, 5, .5, { echo: 2, tempo: 1.02 }),
  L('ciftlik', 9, 5, .5, { trill: 7, tempo: .9 }),
  L('ninni', 2, 3, .46, { akor: 1, hold: .7, tempo: 1 }),
  L('nese', -5, 5, .46, { slide: 7, gold: 6 }),
  L('jingle', 7, 4, .46, { akor: 1, solo: 4, tempo: .84 }),
  L('kurek', 8, 5, .42, { wave: 1, rep: 3, tempo: .82 }),
  L('sapka', 6, 3, .42, { akor: 1, trap: 5, tempo: .88 }),
  L('cucaracha', -5, 5, .40, { slide: 6, rep: 2, tempo: .9 }),
  L('banjo', 12, 5, .38, { duet: 2, rep: 3, tempo: .88 }),
  L('yesil', -7, 4, .42, { akor: 1, hold: .8, slide: 9, tempo: 1 }),
  L('kus', 9, 5, .40, { trill: 7, rep: 2, gold: 9, tempo: .92 }),
  L('cancan', 11, 5, .40, { accel: 1.35, tempo: .8 }),
  L('elise', 10, 4, .40, { akor: 1, ghost: 1, tempo: .88 }),
  L('saints', 3, 5, .38, { echo: 2, slide: 8, tempo: 1 }),
  L('fanfar', 7, 3, .38, { akor: 1, solo: 4, trill: 11, gold: 6, tempo: .95 }),
  L('kral', 11, 5, .36, { accel: 1.72, rep: 5, tempo: .78 }),
  L('jingle', 13, 4, .38, { akor: 1, dark: 1, gold: 7, tempo: .92 }),
  L('mavi', 15, 5, .35, { slide: 7, solo: 4, hold: .9, tempo: .96 }),
  L('turk', 6, 3, .34, { akor: 1, trap: 7, gold: 5, tempo: .96 }),
  L('yildiz', 14, 5, .36, { sheet: 1, hold: .9, slide: 9, tempo: 1.12 }),
  L('bugi', 15, 3, .34, { akor: 1, trill: 12, tempo: .88 }),
  L('tell', 10, 5, .35, { ghost: 1, gold: 5, slide: 8, rep: 3, tempo: .94 }),
  L('sapka', 12, 5, .33, { duet: 2, rep: 3, trap: 8, gold: 6, tempo: 1 }),
  L('mavi', 13, 3, .32, { akor: 1, dark: 1, accel: 1.25, trap: 8 }),
  L(['saints', 'cucaracha', 'bugi'], 7, 5, .32, { slide: 8, gold: 6, trill: 13, trap: 11, hold: .9, solo: 4, tempo: .94 }),
];
// Kamerada elin sapta bir yerden öbürüne gitmesi zaman ister: iki nota arasında bundan kısa süre varsa yer değişmez.
export const moveTime = d => .44 + .16 * d;
export function guitarChart(R, place, ease = 0, slow = 1) {
  const C = tourChart(R, place, ease, slow), cam = slow > 1; let mine = C.notes.filter(n => !n.bot && !n.trap && !n.second);
  if (R.akor) {
    // Akorlar saptaki sıraya kök sesiyle dizilir; aynı akor hep aynı renktir.
    const list = [...new Set(C.notes.map(n => n.c))].sort((a, b) => chordNotes(a)[0] - chordNotes(b)[0]), lane = new Map(list.map((c, i) => [c, list.length <= R.k ? i : Math.round(i / (list.length - 1) * (R.k - 1))]));
    for (const n of C.notes) n.k = lane.get(n.c); C.names = list.length <= R.k ? list.map(chordName) : [];
    for (const n of C.notes) if (n.trap) n.k = (n.k + 1) % R.k;
  }
  if (cam) {
    C.notes = C.notes.filter(n => !n.second); let at = null, last = -9, kept = 0; const drop = new Set();
    for (const n of mine) {
      n.mate = null; const far = at == null ? 0 : Math.abs(n.k - at);
      // Yetişilemeyen nota ya elin durduğu yere alınır ya da atlanır; akorun rengi değişemez.
      if (far && n.t - last < moveTime(far)) { if (R.akor || kept >= 1) { drop.add(n); kept = 0; continue; } n.k = at; kept++; } else if (far) kept = 0;
      at = n.k; last = n.t + (n.d || 0);
    }
    C.notes = C.notes.filter(n => !drop.has(n)); mine = mine.filter(n => !drop.has(n));
    for (const n of C.notes) if (n.trap) { const q = mine.find(q => Math.abs(q.t - n.t) < .01); if (q && q.k === n.k) n.k = (n.k + 1) % R.k; }
  }
  const plain = n => n && !n.d && !n.trill && !n.mate && !C.notes.some(q => q.trap && Math.abs(q.t - n.t) < .01);
  // Kaydırma komşu yere, en çok iki yer öteye olur.
  if (R.slide) for (let i = 1, c = 0; i < mine.length; i++) { const a = mine[i - 1], b = mine[i], far = Math.abs(a.k - b.k); if (++c < R.slide - 2 || !plain(a) || !plain(b) || !far || far > 2 || b.t - a.t > 1.6 * slow * (1 + ease * .2)) continue; b.tie = a; c = 0; }
  return C;
}
const say = g => { const B = T.guitarTour, cam = !g.touch; return { ...(cam ? { 1: B[0], 2: B[1], 6: B[8], 9: B[5] } : {}), 16: B[6], [-5]: B[cam ? 3 : 2], [-7]: B[4], [-10]: B[7], 20: B[9], 21: B[10] }; };
TOURS.guitar = {
  list: GUITAR_TOUR, key: 'gitar-turne', tones: ['#7b3fd0', '#e0623a', '#2f6bd8'], keys: KEYS, fit: true, slow: 1.4, loose: .09, easy: true, chart: guitarChart, robot: 'klasik', tools: ['cello', 'trumpet'], troupe: [{ h: .44, y: .80, at: [.10, .885, .42] }, { h: .36, y: .765, at: [.17, .83, .5] }], free: [48, 52, 55, 60, 64], words: say, hold: (g, x, dt) => g.guitarHeld(x, dt),
  spot(g, k) { return g.held ? { ...g.chordSpot(k), r: g.U * .045 } : null; },
  // Vuruşun sesi: akor konserinde akor ile ezgi notası birlikte, ötekilerde ezgi notası ve hafif bir bas.
  voice(g, q) {
    const S = g.tour_, kind = g.kind.id, n = q.n, snd = g.sound; g.buzz = 1; g.hitOne = null; if (!snd) return;
    if (!n) { snd.wire(kind, q.m, q.v * (S.C.solo && S.t > S.C.solo[0] - .3 ? 1.2 : .8)); return; }
    const [r, a, f] = chordNotes(n.c), C = kind === 'elektro' ? [r, f, r + 12] : kind === 'ukulele' ? [r + 12, a + 12, f + 12] : [r, f, r + 12, a + 12]; if (S.R.akor) C.forEach((m, i) => snd.wire(kind, m, kind === 'elektro' ? .13 : .17, i * .014)); else if (n.t % 1.2 < .6) snd.wire(kind, r, .13);
    snd.wire(kind === 'elektro' && S.R.akor ? 'arp' : kind, q.m, .46, S.R.akor ? .05 : 0);
  },
};
Object.assign(Game.prototype, {
  // Turnede sapta konserin akorları kadar yer vardır.
  frets() { return this.tourOn() && this.tour_?.R ? this.tour_.R.k : KEYS; },
  guitarMap(dt, pts) { const S = this.tour_; if (S && S.phase !== 'harita') return false; this.tourStep(dt, Array(KEYS).fill(false), pts); return true; },
  // Kamera: z elin saptaki yeri, strum bu karede tellere vuruldu mu.
  guitarTour(dt, z, strum) {
    const S = this.tour_, now = this.tourNow(), p = Array(KEYS).fill(false), { C } = S;
    if (S.phase === 'cal' && C.notes.some(q => q.hit != null && q.d && !q.trill && !q.gone && q.k === z)) p[z] = true;   // el yerinde kaldıkça uzun nota çınlar
    if (strum) {
      // Çok zorlanana yer sorulmaz: zamanı gelen nota sayılır.
      const due = S.phase === 'cal' && S.ease > 1 && C.notes.find(q => !q.bot && !q.trap && !q.gone && (q.hit == null || q.trill) && now > q.t - C.win && now < q.t + q.d + C.win), k = due ? due.k : z; p[k] = true; S.was[k] = false; S.lift = true;
    } else if (S.phase === 'cal') {
      const q = C.notes.find(q => q.tie?.hit != null && q.hit == null && !q.gone && q.k === z && now > q.t - C.win * .5 && now < q.t + C.win); if (q) { p[z] = true; S.was[z] = false; S.lift = false; }
    }
    this.tourStep(dt, p, []);
  },
});
