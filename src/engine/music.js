// Elde tutulan üç boyutlu çalgılar, ezgiler ve sürümler.
// Bütün ezgiler bestecileri çok önce ölmüş ya da anonim eserlerdir, düzenlemeler bize aittir.
import { GAMES, Game } from './games.js';
import { Sound } from './strings.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;

// ---- ekrandaki yazılar. Çeviri için hepsi burada.
export const TEXT = {
  low: 'Kalın', high: 'İnce', chords: { C: 'Do', G: 'Sol', Am: 'La m', F: 'Fa', Dm: 'Re m' }, strum: 'Bu elinle tellere vur', bowIt: 'Bu elinle yayı çek',
  perfect: 'Harika', good: 'Güzel', late: 'Kaçtı',
  hold: 'İki elini göster, çalgıyı tut', one: 'Öbür elini de göster', done: 'Bravo, baştan çalabilirsin', notes: ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'],
};
const SONG_NAMES = { jingle: 'Jingle Bells', nese: 'Neşeye övgü', yildiz: 'Küçük yıldız', saints: 'When the Saints', elise: 'Für Elise', turk: 'Türk Marşı', cancan: 'Kankan', jacques: 'Frère Jacques' };

// ---- ezgiler: "nota*vuruş", R sus. bpm dakikadaki vuruş; acc ölçü başına akor.
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const [, a, s, o] = /^([A-G])(#?)(\d)$/.exec(n); return 12 * (+o + 1) + STEP[a] + (s ? 1 : 0); };
export const parse = t => { let at = 0; return t.trim().split(/\s+/).map(k => { const [n, d] = k.split('*'), e = { m: n === 'R' ? null : midi(n), at, d: +(d ?? 1) }; at += e.d; return e; }); };
const E8 = s => s.split(' ').map(n => n + '*.5').join(' '), E16 = s => s.split(' ').map(n => n + '*.25').join(' ');
const ELISE = E8('E5 D#5 E5 B4 D5 C5') + ' A4*1.5 ' + E8('C4 E4 A4') + ' B4*1.5 ';
export const SONGS = {
  jingle: { bpm: 168, bar: 4, mel: 'E4 E4 E4*2 E4 E4 E4*2 E4 G4 C4*1.5 D4*.5 E4*4 F4 F4 F4*1.5 F4*.5 F4 E4 E4 E4*.5 E4*.5 E4 D4 D4 E4 D4*2 G4*2 E4 E4 E4*2 E4 E4 E4*2 E4 G4 C4*1.5 D4*.5 E4*4 F4 F4 F4*1.5 F4*.5 F4 E4 E4 E4*.5 E4*.5 G4 G4 F4 D4 C4*4', acc: 'C C C C F C D G C C C C F C G C' },
  nese: { bpm: 116, bar: 4, mel: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4*1.5 D4*.5 D4*2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4*1.5 C4*.5 C4*2 D4 D4 E4 C4 D4 E4*.5 F4*.5 E4 C4 D4 E4*.5 F4*.5 E4 D4 C4 D4 G3*2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4*1.5 C4*.5 C4*2', acc: 'C G C G C G C C G G G G C G C C' },
  yildiz: { bpm: 104, bar: 4, mel: 'C4 C4 G4 G4 A4 A4 G4*2 F4 F4 E4 E4 D4 D4 C4*2 G4 G4 F4 F4 E4 E4 D4*2 G4 G4 F4 F4 E4 E4 D4*2 C4 C4 G4 G4 A4 A4 G4*2 F4 F4 E4 E4 D4 D4 C4*2', acc: 'C F F C C G C G C F F C' },
  saints: { bpm: 152, bar: 4, mel: 'R C4 E4 F4 G4*4 R C4 E4 F4 G4*4 R C4 E4 F4 G4*2 E4*2 C4*2 E4*2 D4*4 E4 E4 D4*2 C4*3 C4 E4*2 G4*2 G4 F4*3 R E4*1 F4*2 G4*2 E4*2 C4*2 D4*2 C4*4', acc: 'C C C C C C G G C C F F C G C' },
  elise: { bpm: 132, bar: 3, mel: 'R*2 E5*.5 D#5*.5 ' + ELISE + E8('E4 G#4 B4') + ' C5*1.5 ' + E8('E4 E5 D#5') + ' ' + ELISE + E8('E4 C5 B4') + ' A4*1.5 ' + E8('B4 C5 D5') + ' E5*1.5 ' + E8('G4 F5 E5') + ' D5*1.5 ' + E8('F4 E5 D5') + ' C5*1.5 ' + E8('E4 D5 C5') + ' B4*2 ' + E8('E5 D#5') + ' ' + ELISE + E8('E4 G#4 B4') + ' C5*1.5 ' + E8('E4 E5 D#5') + ' ' + ELISE + E8('E4 C5 B4') + ' A4*3', acc: '- - Am E Am - Am E Am C G Am E - Am E Am - Am E Am' },
  turk: { bpm: 104, bar: 2, mel: Array(2).fill(E16('B4 A4 G#4 A4') + ' C5*.5 R*.5 ' + E16('D5 C5 B4 C5') + ' E5*.5 R*.5 ' + E16('F5 E5 D#5 E5 B5 A5 G#5 A5 B5 A5 G#5 A5') + ' C6 ' + E8('A5 C6 B5 A5 G5 A5 B5 A5 G5 A5 B5 A5 G5 F#5') + ' E5').join(' '), acc: 'Am Am Am Am Em Em B Em Am Am Am Am Em Em B Em' },
  cancan: { bpm: 138, bar: 4, mel: Array(3).fill('C5*2 ' + E8('D5 F5 E5 D5') + ' G5 G5 ' + E8('G5 A5 E5 F5') + ' D5 D5 ' + E8('D5 F5 E5 D5 C5 C6 B5 A5 G5 F5 E5 D5')).join(' ') + ' C5*4', acc: 'C C G C C C G C C C G C C' },
  jacques: { bpm: 112, bar: 4, mel: Array(2).fill('C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4*2 E4 F4 G4*2 G4*.5 A4*.5 G4*.5 F4*.5 E4 C4 G4*.5 A4*.5 G4*.5 F4*.5 E4 C4 C4 G3 C4*2 C4 G3 C4*2').join(' '), acc: 'C C C C C C G C C C C C C C G C' },
};
for (const [id, s] of Object.entries(SONGS)) { s.id = id; s.name = SONG_NAMES[id]; s.notes = parse(s.mel); s.end = s.notes.at(-1).at + s.notes.at(-1).d; s.acc = s.acc.split(' '); }
const songs = (...ids) => ids.map(id => ({ id, name: SONG_NAMES[id], song: id }));

// ---- oyunlar. kinds: üst sıradaki seçim (çalgı ya da zorluk), modes: sürüm.
GAMES.splice(GAMES.findIndex(g => g.id === 'drums'), 0,
  { id: 'sax', name: 'Saksafon', how: 'Saksafonu iki elinle tut, parmaklarını kapatıp tuşlara bas', icon: 'saksafon', free: true, fingers: true, held: true, music: true,
    kindsTitle: 'Saksafonun', kinds: [{ id: 'alto', name: 'Altın' }, { id: 'soprano', name: 'Gümüş, ince ses' }, { id: 'bariton', name: 'Mor, kalın ses' }],
    modes: [{ id: 'serbest', name: 'Serbest çal' }, { id: 'gercek', name: 'Gerçek parmaklar' }, ...songs('jingle', 'nese', 'saints', 'yildiz', 'elise')] },
  { id: 'trumpet', name: 'Trompet', how: 'Trompeti iki elinle tut, üç parmağınla pistonlara bas', icon: 'trompet', free: true, fingers: true, held: true, music: true,
    kindsTitle: 'Trompetin', kinds: [{ id: 'altin', name: 'Altın' }, { id: 'gumus', name: 'Gümüş, yumuşak ses' }, { id: 'kirmizi', name: 'Kırmızı, parlak ses' }],
    modes: [{ id: 'serbest', name: 'Serbest çal' }, { id: 'gercek', name: 'Gerçek pistonlar' }, ...songs('saints', 'jingle', 'nese', 'cancan')] },
  { id: 'guitar', name: 'Hava gitarı', how: 'Bir elinle sapı tut, öbür elini tellerin üstünden geçir', icon: 'gitar', free: true, held: true, fingers: true, music: true,
    kindsTitle: 'Çalgın', kinds: [{ id: 'akustik', name: 'Akustik gitar' }, { id: 'elektro', name: 'Elektro gitar' }, { id: 'baglama', name: 'Bağlama' }, { id: 'ukulele', name: 'Ukulele' }],
    modes: [{ id: 'serbest', name: 'Akor çal' }, { id: 'tek', name: 'Telleri tek tek çal' }, ...songs('nese', 'jingle', 'elise', 'jacques', 'turk')] },
  { id: 'violin', name: 'Keman', how: 'Bir elinle sapı tut, öbür elinle yayı ileri geri çek', icon: 'keman', free: true, fingers: true, held: true, music: true,
    kindsTitle: 'Kemanın', kinds: [{ id: 'klasik', name: 'Klasik' }, { id: 'elektro', name: 'Elektro' }, { id: 'cocuk', name: 'Pembe, ince ses' }],
    modes: [{ id: 'neseli', name: 'Neşeli sesler' }, { id: 'duygulu', name: 'Duygulu sesler' }, { id: 'dogu', name: 'Doğu sesleri' }, ...songs('nese', 'yildiz', 'elise', 'jacques')] },
  { id: 'beat', name: 'Ritim yağmuru', how: 'Top halkaya varınca elinle halkaya vur', icon: 'nota', lives: 0, tips: true, music: true,
    kindsTitle: 'Zorluk', kinds: [{ id: 'kolay', name: 'Kolay' }, { id: 'orta', name: 'Orta' }, { id: 'zor', name: 'Zor' }],
    modes: songs('jingle', 'nese', 'yildiz', 'saints', 'jacques', 'elise', 'turk', 'cancan') });
// Eski çalgıların sürümleri.
const versions = (id, modes) => { GAMES.find(g => g.id === id).modes = modes; };
versions('drums', [{ id: 'rock', name: 'Rock' }, { id: 'elektronik', name: 'Elektronik' }, { id: 'dunya', name: 'Darbuka ve def' }]);
versions('piano', [{ id: 'piyano', name: 'Piyano' }, { id: 'kutu', name: 'Müzik kutusu' }, { id: 'org', name: 'Org' }, { id: 'marimba', name: 'Marimba' }, { id: 'ogren', name: 'Küçük yıldızı öğren', learn: 'yildiz' }]);
versions('wave', [{ id: 'sihir', name: 'Sihirli' }, { id: 'flut', name: 'Flüt' }, { id: 'uzay', name: 'Uzay' }, { id: 'koro', name: 'Koro' }]);

// ---- sesler
const hz = m => 440 * 2 ** ((m - 69) / 12);
Object.assign(Sound.prototype, {
  // Üflemeli ve yaylı çalgılar: tuş basılı kaldıkça süren ses.
  // Gerilmiş tel (Karplus-Strong). Örnekler bir kez hesaplanır, sonra hızı değiştirilerek çalınır.
  wire(kind, m, vol, wait = 0) {
    const c = this.ctx, sr = c.sampleRate, near = Math.round(m / 3) * 3, id = kind + near, K = { akustik: [.4985, .45, 2.6], elektro: [.4996, .3, 3.2], baglama: [.4982, .1, 1.7], ukulele: [.4968, .55, 1.3] }[kind]; this.wires ||= {};
    if (!this.wires[id]) { const p = Math.round(sr / hz(near)), n = sr * K[2] | 0, b = c.createBuffer(1, n, sr), d = b.getChannelData(0); let q = 0; for (let i = 0; i < p; i++) { q = q * K[1] + (Math.random() * 2 - 1) * (1 - K[1]); d[i] = q * (i < p * .12 ? 1.3 : 1); } for (let i = p; i < n; i++) d[i] = (d[i - p] + d[i - p + (i > p ? -1 : 0)]) * K[0]; let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) d[i] = d[i] / top * Math.min(1, (n - i) / 3000); this.wires[id] = { b, f: sr / (p + .5) }; }
    const w = this.wires[id], g = c.createGain(), t = c.currentTime + wait; g.gain.value = vol; g.connect(kind === 'elektro' ? this.amp() : this.bus);
    for (const cents of kind === 'baglama' ? [0, 7] : [0]) { const s = c.createBufferSource(); s.buffer = w.b; s.playbackRate.value = hz(m) / w.f * 2 ** (cents / 1200); s.connect(g); s.start(t); }
    if (kind === 'elektro') { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + 3); }
  },
  amp() { if (this.dist) return this.dist; const c = this.ctx, g = c.createGain(), s = c.createWaveShaper(), l = c.createBiquadFilter(), o = c.createGain(), k = new Float32Array(1024); for (let i = 0; i < 1024; i++) k[i] = Math.tanh((i / 512 - 1) * 9); s.curve = k; s.oversample = '2x'; g.gain.value = 1.6; l.type = 'lowpass'; l.frequency.value = 3600; o.gain.value = .3; g.connect(s).connect(l).connect(o).connect(this.bus); return this.dist = g; },
  breath(kind) {
    const c = this.ctx, K = { alto: ['sawtooth', 'square', .35, 1900, [[620, 6], [1350, 7]], .05], soprano: ['sawtooth', 'triangle', .5, 2900, [[950, 5], [2100, 6]], .035], bariton: ['sawtooth', 'square', .5, 1250, [[380, 7], [900, 6]], .06],
      altin: ['sawtooth', 'sawtooth', .5, 3000, [[1200, 7], [2300, 5]], .012], gumus: ['sawtooth', 'triangle', .6, 1500, [[800, 6], [1500, 3]], .015], kirmizi: ['sawtooth', 'square', .5, 4600, [[1300, 8], [2900, 7]], .012],
      klasik: ['sawtooth', 'sawtooth', .6, 3200, [[480, 5], [1100, 4], [2700, 6]], .012], elektro: ['sawtooth', 'square', .7, 5200, [[900, 6], [3200, 8]], .004], cocuk: ['sawtooth', 'triangle', .6, 4200, [[1500, 6], [3300, 5]], .01] }[kind];
    const a = c.createOscillator(), b = c.createOscillator(), bg = c.createGain(), lp = c.createBiquadFilter(), out = c.createGain(), vib = c.createOscillator(), vg = c.createGain(), air = this.noise(), ab = c.createBiquadFilter(), ag = c.createGain();
    a.type = K[0]; b.type = K[1]; bg.gain.value = K[2]; lp.type = 'lowpass'; lp.frequency.value = K[3]; lp.Q.value = .8; out.gain.value = 0; vib.frequency.value = 5.2; vg.gain.value = 0; vib.connect(vg); vg.connect(a.detune); vg.connect(b.detune); a.connect(lp); b.connect(bg).connect(lp);
    let n = lp; for (const [f, g] of K[4]) { const q = c.createBiquadFilter(); q.type = 'peaking'; q.frequency.value = f; q.gain.value = g; q.Q.value = 1.4; n.connect(q); n = q; } n.connect(out);
    ab.type = 'bandpass'; ab.frequency.value = 2600; ag.gain.value = K[5]; air.connect(ab).connect(ag).connect(out); out.connect(this.bus); for (const o of [a, b, vib, air]) o.start();
    let on = false; return {
      set(m, v = .3) {
        const t = c.currentTime; if (m == null) { if (on) { out.gain.setTargetAtTime(0, t, .045); on = false; } return; }
        const f = hz(m); if (!on) { a.frequency.setValueAtTime(f * .97, t); b.frequency.setValueAtTime(f * .97, t); vg.gain.cancelScheduledValues(t); vg.gain.setValueAtTime(0, t); vg.gain.setTargetAtTime(14, t + .28, .2); }
        a.frequency.setTargetAtTime(f, t, .012); b.frequency.setTargetAtTime(f, t, .012); lp.frequency.setTargetAtTime(Math.max(K[3], f * 2.6), t, .03); out.gain.setTargetAtTime(v, t, on ? .05 : .018); on = true;
      }, end() { const t = c.currentTime; out.gain.setTargetAtTime(0, t, .04); for (const o of [a, b, vib, air]) o.stop(t + .3); },
    };
  },
});

// ---- parmaklar: üç boyutlu noktalardan her parmağın kapanma açısı (derece). Açık parmak yaklaşık 15, yumruk 160.
const ROOT = [5, 9, 13, 17];
export const bend = (l, r) => { const v = (a, b) => [l[b].x - l[a].x, l[b].y - l[a].y, (l[b].z || 0) - (l[a].z || 0)], p = v(0, r), q = v(r + 1, r + 3), n = a => Math.hypot(...a) || 1; return Math.acos(clamp((p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / n(p) / n(q), -1, 1)) * 180 / Math.PI; };
// Çalgı tutan elin parmakları zaten yarı kapalıdır. Bu yüzden sabit bir eşik değil, parmağın kendi duruşundan ne kadar kapandığı ölçülür.
export class Fingers {
  constructor() { this.f = ROOT.map(() => ({ rest: null, on: false, v: 0, peak: 0 })); }
  read(l, dt) {
    const v = ROOT.map(r => bend(l, r)), rise = v.map((a, i) => { const f = this.f[i]; f.rest ??= Math.min(a, 90); return a - f.rest; }), top = Math.max(...rise);
    return this.f.map((f, i) => {
      f.v += (v[i] - f.v) * (1 - Math.exp(-dt * 40)); const up = f.v - f.rest;
      // Komşu parmak birlikte kıpırdar; en çok kapananın yarısı kadar kapanmayan basmış sayılmaz.
      if (!f.on) { if (f.v > 40 && (up > 26 && rise[i] > top * .5 || f.v > 118)) { f.on = true; f.peak = f.v; } else f.rest += (f.v - f.rest) * (1 - Math.exp(-dt * (f.v < f.rest ? 14 : .7))); }
      else { f.peak = Math.max(f.peak, f.v); if (f.v < Math.max(f.rest + 12, f.peak - Math.max(24, (f.peak - f.rest) * .45)) || f.v < 32) { f.on = false; f.rest = Math.min(f.rest, f.v); } }
      return f.on;
    });
  }
}

const COLORS = ['#ff3d5a', '#ff8a14', '#ffd000', '#1fc24a', '#1e9bff', '#a03cff'], FREE = [76, 74, 72, 69, 67, 64], SHIFT = { alto: 0, soprano: 12, bariton: -12 };
// Gerçek saksafon düzeni: yukarıdan aşağı kapanan tuş sayısı sesi kalınlaştırır.
export const fingering = p => { if (!p.some(Boolean)) return null; if (!p[0]) return p[1] ? 72 : p[2] ? 74 : 76; let n = 0; while (n < 6 && p[n]) n++; return [71, 69, 67, 65, 64, 62][n - 1]; };

Object.assign(Game.prototype, {
  // İki elin çalgı üstündeki yeri. axis 'y': üstteki el a; 'x': soldaki el a.
  // calm: yayı ya da telleri süren el çalgıyı sallamasın diye b eli yavaş izlenir.
  grip(hands, dt, axis, calm = 0) {
    const g = this.held ||= { flex: new Map(), swap: 0, show: 0 }, { W, H, U } = this; let [a, b] = [...hands].sort((p, q) => p.c[axis] - q.c[axis]);
    if (hands.length > 1) { if (g.a === b.id && g.b === a.id && (g.swap += dt) < .5) [a, b] = [b, a]; else g.swap = 0; g.a = a.id; g.b = b.id; }
    else if (a) { if (a.id === g.b) { b = a; a = null; } else if (a.id !== g.a) { const up = a.c[axis] < (axis === 'y' ? H : W) * .5; if (up) g.a = a.id; else { g.b = a.id; b = a; a = null; } } }
    // Parmak kıpırdayınca çalgı oynamasın diye yer parmak uçlarından değil, avuçtan bulunur.
    const spot = h => { const w = h.l[0], m = { x: (h.l[5].x + h.l[9].x + h.l[13].x) / 3, y: (h.l[5].y + h.l[9].y + h.l[13].y) / 3 }; return { x: m.x + (m.x - w.x) * .42, y: m.y + (m.y - w.y) * .42 }; };
    const size = (a && b ? (a.hs + b.hs) / 2 : (a || b)?.hs) || U * .2, k = 1 - Math.exp(-dt * 16), slow = 1 - Math.exp(-dt * 7);
    g.size = g.size ? mix(g.size, size, slow) : size; const far = axis === 'y' ? { x: -U * .05, y: g.size * 1.5 } : { x: g.size * 2, y: g.size * .3 };
    let A = a && spot(a), B = b && spot(b); if (A && B) g.off = g.off ? { x: mix(g.off.x, B.x - A.x, slow), y: mix(g.off.y, B.y - A.y, slow) } : { x: B.x - A.x, y: B.y - A.y };
    const off = g.off || far; if (A && !B) B = { x: A.x + off.x, y: A.y + off.y }; if (B && !A) A = { x: B.x - off.x, y: B.y - off.y };
    if (!A) { g.idle = (g.idle || 0) + dt; if (g.idle > 1) g.off = null; A = { x: W / 2 - far.x / 2, y: H * .47 - far.y / 2 }; B = { x: W / 2 + far.x / 2, y: H * .47 + far.y / 2 }; } else g.idle = 0;
    const q = g.idle > .3 ? 1 - Math.exp(-dt * 3) : g.idle ? 0 : k; g.A = g.A ? { x: mix(g.A.x, A.x, q), y: mix(g.A.y, A.y, q) } : A; g.raw = B; const qb = calm && !g.idle ? 1 - Math.exp(-dt * calm) : q; g.B = g.B ? { x: mix(g.B.x, B.x, qb), y: mix(g.B.y, B.y, qb) } : { ...B };
    // Öne gelen el çalgıyı eğer, yana gidiş döndürür.
    const yaw = g.idle > .3 ? Math.sin(this.clock * .9) * .6 : clamp(((g.A.x + g.B.x) / 2 / W - .5) * -1.1, -.55, .55), pitch = a && b ? clamp((a.hs - b.hs) / size * .7, -.4, .4) : 0; g.yaw = mix(g.yaw || 0, yaw, slow); g.pitch = mix(g.pitch || 0, pitch, slow);
    g.hands = hands; g.up = a || null; g.low = b || null; g.press = [a, b].flatMap(h => { if (!h) return [false, false, false, false]; let f = g.flex.get(h.id); if (!f) g.flex.set(h.id, f = new Fingers()); return f.read(h.l, dt); });
    return g;
  },
  // Çalgıyı çizer, sonra onu saran parmakları kameradan alıp üstüne koyar; çalgı elin içinde görünür.
  drawHeld(x, model, kind, keys, unit, place) {
    const g = this.held, v = this.view; if (!g || !v?.stage) return null; const { W, H } = this, s = v.stage; s.size(W, H); s.use(model, kind); if (place) place(s, g.size / unit); else s.pose(g.A, g.B, g.size / unit, g.yaw, g.pitch); s.press(keys, .033);
    const c = v.layer ||= document.createElement('canvas'), m = v.mask ||= document.createElement('canvas'); for (const k of [c, m]) if (k.width !== W || k.height !== H) { k.width = W; k.height = H; }
    const y = c.getContext('2d'), z = m.getContext('2d'); y.globalCompositeOperation = 'copy'; y.drawImage(s.render(), 0, 0, W, H);
    const chains = [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]], path = (q, l, w) => { q.lineCap = q.lineJoin = 'round'; q.lineWidth = w; for (const n of chains) { q.beginPath(); n.forEach((i, j) => j ? q.lineTo(l[i].x, l[i].y) : q.moveTo(l[i].x, l[i].y)); q.stroke(); } };
    for (const h of g.hands) {
      // Parmağın çalgıya düşen gölgesi.
      y.globalCompositeOperation = 'source-atop'; y.save(); y.translate(h.hs * .05, h.hs * .08); y.strokeStyle = '#1a0d0540'; path(y, h.l, h.hs * .32); path(y, h.l, h.hs * .25); y.restore();
      const xs = h.l.slice(5).map(p => p.x), ys = h.l.slice(5).map(p => p.y), pad = h.hs * .3, X = Math.max(0, Math.min(...xs) - pad | 0), Y = Math.max(0, Math.min(...ys) - pad | 0), w = Math.min(W, Math.max(...xs) + pad) - X | 0, q = Math.min(H, Math.max(...ys) + pad) - Y | 0; if (w < 2 || q < 2) continue;
      z.save(); z.beginPath(); z.rect(X, Y, w, q); z.clip(); z.clearRect(X, Y, w, q); z.strokeStyle = '#fff'; z.globalAlpha = .45; path(z, h.l, h.hs * .27); z.globalAlpha = 1; path(z, h.l, h.hs * .215); z.globalCompositeOperation = 'source-in'; z.drawImage(v.frame, X, Y, w, q, X, Y, w, q); z.restore();
      y.globalCompositeOperation = 'source-over'; y.drawImage(m, X, Y, w, q, X, Y, w, q);
    }
    y.globalCompositeOperation = 'source-over'; x.drawImage(c, 0, 0); return s;
  },
  // Çalınan notalar çalgının ağzından uçar.
  fly(p, m, c) { const { U } = this; (this.notes ||= []).push({ x: p.x, y: p.y, vx: (Math.random() - .3) * U * .35, vy: -U * (.3 + Math.random() * .2), c, t: TEXT.notes[(m % 12 + 12) % 12], age: 0, a: Math.random() - .5 }); if (this.notes.length > 14) this.notes.shift(); },
  drawNotes(x, dt) {
    const { U } = this; this.notes = (this.notes || []).filter(n => (n.age += dt) < 1.5); for (const n of this.notes) { n.x += n.vx * dt; n.y += n.vy * dt; const s = U * .032 * Math.min(1, n.age * 7 + .3); x.save(); x.globalAlpha = Math.min(1, (1.5 - n.age) * 2); x.translate(n.x, n.y); x.rotate(n.a * .5 + Math.sin(n.age * 5) * .12); x.lineCap = 'round'; for (const [c, w] of [['#1c1430', .5], [n.c, .26]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = s * w; x.beginPath(); x.moveTo(s * .85, 0); x.lineTo(s * .85, -s * 2.8); x.quadraticCurveTo(s * 1.9, -s * 2.3, s * 1.9, -s * 1.3); x.stroke(); x.beginPath(); x.ellipse(0, 0, s, s * .72, -.35, 0, TAU); if (w > .3) x.stroke(); x.fill(); } this.label(x, n.t, s * .6, s * 1.8, U * .042); x.restore(); } },
  // Ezgi sürümü: her basışta sıradaki nota gelir. Yapılan ve kalan notalar üstte bir çizgide görünür.
  songNext() { const S = this.tune ||= { s: SONGS[this.mode.song], i: 0, list: SONGS[this.mode.song].notes.filter(n => n.m != null) }; if (S.i >= S.list.length) S.i = 0; const n = S.list[S.i++]; S.at = this.clock; if (S.i === S.list.length) { S.won = this.clock; this.party = 6; this.endAt = this.clock; this.say('cheer'); } return n.m; },
  drawTune(x) {
    if (!this.mode?.song) return; const { U, W, H } = this, S = this.tune || { s: SONGS[this.mode.song], i: 0, list: SONGS[this.mode.song].notes.filter(n => n.m != null) }, y0 = H > W ? H * .2 : H * .135, w = Math.min(W * .62, U * .95), x0 = W / 2 - w / 2, h = U * .1, gap = w / 8; S.sc = (S.sc ?? S.i) + (S.i - (S.sc ?? S.i)) * .2;
    x.fillStyle = '#0d0a16a8'; x.beginPath(); x.roundRect(x0 - U * .02, y0 - h * .75, w + U * .04, h * 1.5, U * .03); x.fill(); x.save(); x.beginPath(); x.rect(x0, y0 - h, w, h * 2); x.clip(); x.fillStyle = '#ffffff30'; x.fillRect(x0 + gap * 1.5 - U * .034, y0 - h * .7, U * .068, h * 1.4);
    const lo = Math.min(...S.list.map(n => n.m)), hi = Math.max(...S.list.map(n => n.m)); S.list.forEach((n, i) => { const X = x0 + gap * (1.5 + i - S.sc); if (X < x0 - gap || X > x0 + w + gap) return; const Y = y0 + h * .5 - (n.m - lo) / (hi - lo || 1) * h, r = U * (i === S.i ? .02 : .014); x.globalAlpha = i < S.i ? .35 : 1; x.fillStyle = i === S.i ? '#ffcb2e' : '#fff'; x.beginPath(); x.ellipse(X, Y, r * 1.2, r, -.3, 0, TAU); x.fill(); }); x.restore(); x.globalAlpha = 1;
    if (S.won && this.clock - S.won < 3) this.label(x, TEXT.done, W / 2, y0 + h * 1.35, U * .05, '#7dff9b');
  },
  // Piyanoda öğrenme sürümü: sıradaki tuşun üstünde ok zıplar, doğru tuşa basınca ezgi ilerler.
  learn(k) { const s = this.mode?.learn; if (!s) return; const L = this.lesson ||= { list: SONGS[s].notes.filter(n => n.m != null), i: 0 }; if (L.i >= L.list.length) L.i = 0; if (Math.round(69 + 12 * Math.log2(k.f / 440)) === L.list[L.i].m && ++L.i === L.list.length) { this.party = 6; this.endAt = this.clock; this.say('cheer'); L.won = this.clock; } },
  learnDraw(x) { const s = this.mode?.learn; if (!s) return; const { U, W, H } = this, L = this.lesson, list = SONGS[s].notes.filter(n => n.m != null), i = L ? L.i % list.length : 0, k = this.keys().find(k => Math.round(69 + 12 * Math.log2(k.f / 440)) === list[i].m); if (!k) return; const X = k.x + k.w / 2, Y = k.y - U * (.07 + .025 * Math.abs(Math.sin(this.clock * 5))), r = U * .035; x.fillStyle = '#ffcb2e'; x.strokeStyle = '#1c1430'; x.lineWidth = U * .008; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, Y + r * 1.5); x.lineTo(X - r, Y); x.lineTo(X + r, Y); x.closePath(); x.stroke(); x.fill(); this.label(x, `${i + 1}/${list.length}`, W / 2, H * .4, U * .045); if (L?.won && this.clock - L.won < 3) this.label(x, TEXT.done, W / 2, H * .3, U * .06, '#7dff9b'); },
  askHands(x, need = 2) { const n = this.held?.hands?.length || 0, { U, W, H } = this; if (n >= need) { this.lonely = 0; return; } this.lonely = (this.lonely || 0) + 1; if (this.lonely < 12) return; const t = n ? TEXT.one : TEXT.hold; this.label(x, t, W / 2, H * (H > W ? .74 : .72), Math.min(U * .06, W / t.length * 1.6), '#ffcb2e'); },

  // ---- saksafon
  sax(dt, hands) {
    const g = this.grip(hands, dt, 'y'), p = [...g.press.slice(0, 3), ...g.press.slice(4, 7)]; this.blow(p, dt, SHIFT[this.kind.id], p => fingering(p), FREE);
  },
  // Üflemeli çalgıların ortak kuralı. p: basılı tuşlar, real: gerçek düzende tuşlardan nota, free: her tuşun serbest notası.
  blow(p, dt, shift, real, free) {
    const was = this.keysOn || p.map(() => false), hit = p.findIndex((v, i) => v && !was[i]), any = p.some(Boolean); this.keysOn = p; let m = null, fresh = hit >= 0; p.forEach((v, i) => { if (v && !was[i]) this.tap = { i, at: this.clock }; });
    if (this.mode.song) { if (fresh) this.now = this.songNext(); m = any ? this.now : null; }
    else if (this.mode.id === 'gercek') { m = real(p); fresh = m != null && m !== this.now; this.now = m; }
    else { if (fresh) this.last = hit; if (any && !p[this.last]) this.last = p.findLastIndex(Boolean); m = any ? (typeof free === 'function' ? free(p) : free[this.last]) : null; fresh ||= m !== this.now && m != null; this.now = m; }
    this.playing = m; try { (this.voices ||= {}).wind ||= this.sound?.breath(this.kind.id); this.voices.wind?.set(m == null ? null : m + shift, .3); } catch (e) { console.warn(e); }
    if (fresh && m != null) this.puff = { m, c: COLORS[Math.max(0, hit >= 0 ? hit : p.findLastIndex(Boolean))] };
  },
  saxDraw(x, dt) {
    const s = this.drawHeld(x, 'sax', this.kind.id, this.keysOn || [], 9); this.windDraw(x, dt, s);
  },
  windDraw(x, dt, s) {
    this.tapsDraw(x); if (s) { const p = s.spot(s.rig.bell); if (this.puff) { this.fly(p, this.puff.m, this.puff.c); this.puff = null; } if (this.playing != null) { const { U } = this, r = U * (.1 + .02 * Math.sin(this.clock * 30)), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, '#fff3b0a0'); g.addColorStop(1, '#fff3b000'); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); x.restore(); } }
    this.drawNotes(x, dt); this.drawTune(x); this.askHands(x);
  },
  // Basan parmağın ucu, tuşunun renginde parlar.
  tapsDraw(x) { const g = this.held; if (!g) return; const hs = [g.up, g.low]; g.press.forEach((on, i) => { const h = hs[i / 4 | 0]; if (!on || !h || i % 4 > 2 && this.id !== 'violin') return; const p = h.l[[8, 12, 16, 20][i % 4]], c = COLORS[(i / 4 | 0) * 3 + i % 4] || '#fff', r = h.hs * .2; x.strokeStyle = '#fff'; x.fillStyle = c; x.lineWidth = r * .22; x.globalAlpha = .85; x.beginPath(); x.arc(p.x, p.y, r * .62, 0, TAU); x.fill(); x.stroke(); x.globalAlpha = 1; }); },

  // ---- trompet: soldaki el pistonlarda. Boru yukarı kalkınca ses incelir.
  trumpet(dt, hands) {
    const g = this.grip(hands, dt, 'x'), p = g.press.slice(0, 3), tilt = Math.atan2(g.A.y - g.B.y, g.B.x - g.A.x) * 180 / Math.PI, h = this.high ? 14 : 24; this.high = tilt > h;
    const code = p => (p[0] ? 1 : 0) + (p[1] ? 2 : 0) + (p[2] ? 4 : 0), blown = g.press.slice(4).filter(Boolean).length > 1;
    this.blow(p, dt, 0, p => blown ? (this.high ? 72 : 67) - [0, 2, 1, 3, 3, 5, 4, 6][code(p)] : null, p => [0, 60, 62, 65, 64, 69, 67, 71][code(p)] + (this.high ? 12 : 0));
  },
  trumpetDraw(x, dt) { const g = this.held, s = this.drawHeld(x, 'trumpet', this.kind.id, this.keysOn || [], 9.5, (s, k) => s.pin(s.rig.a, g.A, Math.atan2(g.B.y - g.A.y, g.B.x - g.A.x), k, g.yaw, g.pitch)); this.windDraw(x, dt, s); },

  // ---- gitar ailesi: soldaki el sapta akor seçer, sağdaki el tellere vurur
  guitar(dt, hands) {
    const g = this.grip(hands, dt, 'x', 1.6), unit = g.size / 9.5, L = GUITAR[this.kind.id], D = Math.hypot(g.A.x - g.B.x, g.A.y - g.B.y) / unit, t = clamp((D - L.near) / (L.far - L.near), 0, .999); g.angle = Math.atan2(g.B.y - g.A.y, g.B.x - g.A.x);
    const z = t * 5; if (this.zone == null || Math.abs(z - this.zone - .5) > .62) this.zone = Math.min(4, z | 0); const chord = CHORDS[this.zone], h = g.low; this.buzz = (this.buzz || 0) * Math.exp(-dt * 3);
    if (!h) { this.was = null; return; } const nx = -Math.sin(g.angle), ny = Math.cos(g.angle), n = STRINGS[this.kind.id], gap = unit * .62, off = p => (p.x - g.B.x) * nx + (p.y - g.B.y) * ny;
    const tip = { x: (h.l[8].x + h.l[12].x) / 2, y: (h.l[8].y + h.l[12].y) / 2 }, d = off(tip), was = this.was; this.was = { d, id: h.id }; if (!was || was.id !== h.id) return; const v = Math.abs(d - was.d) / Math.max(dt, .001) / this.U, vol = clamp(.25 + v * .22, .3, .8), dir = Math.sign(d - was.d);
    if (this.mode.id === 'tek') { for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * gap * 1.9; if ((was.d - y) * (d - y) < 0 && v > .12) this.strike([notesOf(chord, this.kind.id)[i]], vol, dir, i); } return; }
    // Telin üstünden hızlı geçiş vuruştur; aynı geçiş iki kez sayılmaz.
    if (was.d * d <= 0 && was.d !== d && v > .3 && this.clock > (this.cool || 0)) { this.cool = this.clock + .11; if (this.mode.song) { const m = this.songNext(), S = this.tune, at = S.list[S.i - 1].at, bar = at / S.s.bar | 0; this.strike([m], .8, dir, 0); if (bar !== S.barAt) { S.barAt = bar; const c = S.s.acc[bar]; if (c && c !== '-') try { chordNotes(c).forEach((k, i) => this.sound?.wire(this.kind.id, k - 12, .22, i * .012)); } catch (e) { console.warn(e); } } } else this.strike(notesOf(chord, this.kind.id), vol, dir); }
  },
  strike(notes, vol, dir, one = null) { const L = dir > 0 ? notes : [...notes].reverse(); try { L.forEach((m, i) => this.sound?.wire(this.kind.id, m, vol * (notes.length > 1 ? .42 : .75), i * .016)); } catch (e) { console.warn(e); } this.buzz = 1; this.hitOne = one; this.puff = { m: notes.at(-1), c: COLORS[one ?? this.zone] || '#fff' }; },
  guitarDraw(x, dt) {
    const g = this.held, { U } = this; const s = this.drawHeld(x, 'guitar', this.kind.id, [], 9.5, (s, k) => s.pin(s.rig.b, g.B, g.angle || 0, k, g.idle > .3 ? g.yaw : clamp(g.yaw, -.35, .35), g.pitch * .5));
    if (s) {
      // Titreşen teller ve saptaki akor bölgeleri.
      x.save(); x.globalCompositeOperation = 'lighter'; if (this.buzz > .03) s.rig.strings.forEach(([a, b], i) => { if (this.hitOne != null && this.hitOne !== i) return; const p = s.spot(a), q = s.spot(b), L = Math.hypot(q.x - p.x, q.y - p.y) || 1, w = Math.sin(this.clock * 90 + i * 2) * U * .009 * this.buzz; x.strokeStyle = COLORS[i % 6]; x.globalAlpha = this.buzz * .9; x.lineWidth = U * .005; x.beginPath(); x.moveTo(p.x, p.y); x.quadraticCurveTo((p.x + q.x) / 2 - (q.y - p.y) / L * w * 2, (p.y + q.y) / 2 + (q.x - p.x) / L * w * 2, q.x, q.y); x.stroke(); }); x.restore();
      if (!this.mode.song) { const L = GUITAR[this.kind.id], c = Math.cos(g.angle), q = Math.sin(g.angle), k = g.size / 9.5; for (let i = 0; i < 5; i++) { const d = (L.near + (L.far - L.near) * (i + .5) / 5) * k, on = i === this.zone, X = g.B.x - c * d + q * U * .085, Y = g.B.y - q * d - c * U * .085; x.globalAlpha = on ? 1 : .6; x.fillStyle = COLORS[i]; x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.beginPath(); x.arc(X, Y, U * (on ? .042 : .026), 0, TAU); x.fill(); if (on) { x.stroke(); this.label(x, TEXT.chords[CHORDS[i]], X, Y, U * .034); } } x.globalAlpha = 1; }
      if (this.puff) { this.fly(s.spot(s.rig.bell), this.puff.m, this.puff.c); this.puff = null; }
    }
    this.drawNotes(x, dt); this.drawTune(x); this.askHands(x);
  },

  // ---- keman: soldaki el sapta parmaklarıyla notayı, sağdaki el yayın hızıyla sesi belirler
  violin(dt, hands) {
    const g = this.grip(hands, dt, 'x', .9); g.angle = clamp(Math.atan2(g.B.y - g.A.y, g.B.x - g.A.x), -.9, .9); const h = g.low, p = g.press.slice(0, 4), n = p.findLastIndex(Boolean) + 1, S = SCALES[this.mode.id]; let v = 0;
    if (h) { const c = h.c, w = this.bowAt; if (w && w.id === h.id) { const dx = c.x - w.x, dy = c.y - w.y, sp = Math.hypot(dx, dy) / Math.max(dt, .001) / this.U; v = sp; this.go = { x: mix(this.go?.x || 0, dx, .4), y: mix(this.go?.y || 0, dy, .4) }; const side = Math.sign(this.go.x * Math.cos(g.angle + 1) + this.go.y * Math.sin(g.angle + 1)); if (sp > .25 && side && side !== this.side) { this.side = side; this.turn = true; } } this.bowAt = { ...c, id: h.id }; } else this.bowAt = null;
    this.power = mix(this.power || 0, clamp((v - .1) * 1.1, 0, 1), 1 - Math.exp(-dt * (v > .1 ? 14 : 7))); let m;
    if (this.mode.song) { if (this.turn && this.power > .06 && this.clock > (this.cool || 0)) { this.now = this.songNext(); this.cool = this.clock + .14; this.puff = { m: this.now, c: COLORS[this.now % 6] }; } m = this.now ?? null; } else { m = S[n]; if (this.power > .1 && m !== this.now) { this.now = m; this.puff = { m, c: COLORS[n] }; } if (this.power < .04) this.now = null; }
    this.turn = false; try { (this.voices ||= {}).bow ||= this.sound?.breath(this.kind.id); this.voices.bow?.set(this.power > .05 && m != null ? m + (this.kind.id === 'cocuk' ? 12 : 0) : null, .05 + this.power * .26); } catch (e) { console.warn(e); }
  },
  violinDraw(x, dt) {
    const g = this.held, { U } = this, s = this.drawHeld(x, 'violin', this.kind.id, [], 8.5, (s, k) => {
      s.pin(s.rig.a, g.A, g.angle || 0, k, clamp(g.yaw, -.4, .4), g.pitch * .4); const t = s.spot(s.rig.touch), h = g.low && { x: g.low.c.x, y: g.low.c.y } || { x: t.x + k * 16, y: t.y + k * 9 }, d = Math.hypot(h.x - t.x, h.y - t.y);
      if (d > k * 5 || !this.aim) this.aim = { x: (t.x - h.x) / (d || 1), y: (t.y - h.y) / (d || 1) }; s.bowTo(h, { x: h.x + this.aim.x * 100, y: h.y + this.aim.y * 100 }, k);
    });
    this.tapsDraw(x); if (s) { const p = s.spot(s.rig.touch); if (this.power > .06) for (let i = 0; i < 2; i++) this.bits.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * U * .5, vy: -U * Math.random() * .4, r: U * .004, c: '#ffe9a8', age: 0, life: .4 }); if (this.puff) { this.fly(s.spot(s.rig.bell), this.puff.m, this.puff.c); this.puff = null; } }
    this.drawNotes(x, dt); this.drawTune(x); this.askHands(x);
  },
});
// ---- ritim yağmuru
// Zorluk: iki vuruş arasındaki en kısa süre ve topun düşüş süresi (saniye). Araya sığmayan notaları oyun kendi çalar.
const PACE = { kolay: [.85, 2.6], orta: [.5, 2.1], zor: [.28, 1.7] };
export function chart(song, level) {
  const [gap, fall] = PACE[level], beat = 60 / song.bpm, all = song.notes.filter(n => n.m != null), pitch = [...new Set(all.map(n => n.m))].sort((a, b) => a - b); let last = -9, lane = -1;
  return { fall, end: song.end * beat + 1.2, notes: all.map(n => { const t = n.at * beat, play = t - last >= gap - .01; if (play) { last = t; let k = Math.min(3, pitch.indexOf(n.m) / pitch.length * 4 | 0); if (level === 'kolay' && k === lane) k = (k + 1) % 4; lane = k; } return { t, m: n.m, d: n.d * beat, lane: play ? lane : -1 }; }), beat };
}
Object.assign(Game.prototype, {
  rings() { const { U, W, H } = this, wide = W > H, r = U * (wide ? .115 : .11); return this.set ||= [0, 1, 2, 3].map(i => ({ i, x: W * (wide ? .2 + i * .2 : .13 + i * .247), y: H * (wide ? .64 : .66), r, hit: 0, in: -9 })); },
  beat(dt, hands) {
    const C = this.chart ||= chart(SONGS[this.mode.song], this.kind.id), S = SONGS[this.mode.song], R = this.rings(), T = this.t - C.fall - .4, ahead = .15, lag = .09;   // lag: kameranın ve el takibinin gecikmesi
    this.stars ||= (n => [n * .5, n * 1.1, n * 1.7].map(Math.round))(C.notes.filter(n => n.lane >= 0).length); this.T = T; const play = (f, at) => { try { f(Math.max(0, at)); } catch (e) { console.warn(e); } };
    // Eşlik ve oyuncuya düşmeyen notalar, kare hızından etkilenmesin diye az önceden sıraya konur.
    this.b8 ??= 0; for (let t; (t = this.b8 * C.beat / 2) < T + ahead && t < C.end - 1.2; this.b8++) { const i = this.b8, b = i / 2, bar = b / S.bar | 0, a = S.acc[bar]; if (t < T - .1) continue; play(at => { const s = this.sound; if (!s) return; if (i % 2 === 0) s.drum(b % S.bar === 0 || S.bar === 4 && b % 4 === 2 ? 'kick' : 'hat', b % S.bar === 0 ? .45 : .28, 'rock', at); if (a && a !== '-') { const c = chordNotes(a); if (b % S.bar === 0) s.note(hz(c[0] - 12), .55, 1.1, at); else if (i % 2 === 0) for (const m of c) s.note(hz(m), .16, .5, at); } }, t - T); }
    for (const n of C.notes) { if (n.lane < 0 && !n.done && n.t < T + ahead) { n.done = true; play(at => this.sound?.note(hz(n.m), .4, Math.max(.5, n.d * 1.4), at), n.t - T); } }
    const tap = this.strikes(hands, R, dt, (a, p, q) => { const dx = q.x - p.x, dy = q.y - p.y, k = clamp(((a.x - p.x) * dx + (a.y - p.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x + dx * k - a.x, p.y + dy * k - a.y) < a.r; });
    for (const r of R) r.hit = Math.max(0, r.hit - dt * 3.5);
    const score = (n, r, k) => { n.done = n.ok = true; r.hit = 1; this.gain(k, r.x, r.y - r.r); this.burst(r.x, r.y, COLORS[r.i], k > 1 ? 22 : 10); this.streak(r.x, r.y - r.r * .8); this.pops.push({ t: k > 1 ? TEXT.perfect : TEXT.good, x: r.x, y: r.y + r.r * 1.35, age: 0, c: k > 1 ? '#7dff9b' : '#fff' }); play(() => this.sound?.note(hz(n.m), .95, Math.max(.6, n.d * 1.5)), 0); };
    for (const [r] of tap) { r.in = T; r.hit = Math.max(r.hit, .4); const n = C.notes.find(n => n.lane === r.i && !n.done && Math.abs(n.t + lag - T) < .3); if (n) score(n, r, Math.abs(n.t + lag - T) < .14 ? 2 : 1); }
    for (const n of C.notes) if (n.lane >= 0 && !n.done && T > n.t + lag + .3) { const r = R[n.lane]; n.done = true; if (this.kind.id === 'kolay' && T - r.in < 1) score(n, r, 1); else { this.series = 0; this.pops.push({ t: TEXT.late, x: r.x, y: r.y + r.r * 1.35, age: 0, c: '#ff8a9a' }); } }
    if (T > C.end) this.finish();
  },
  beatDraw(x) {
    if (this.over) return; const { U, W, H } = this, R = this.rings(), C = this.chart, T = this.T ?? -9;
    for (const r of R) { const c = COLORS[r.i], g = x.createLinearGradient(0, 0, 0, r.y); g.addColorStop(0, c + '00'); g.addColorStop(1, c + '66'); x.fillStyle = g; x.beginPath(); x.moveTo(r.x - r.r * .45, 0); x.lineTo(r.x + r.r * .45, 0); x.lineTo(r.x + r.r * .95, r.y); x.lineTo(r.x - r.r * .95, r.y); x.fill();
      const q = r.r * (1 + r.hit * .12); x.lineWidth = U * .02; x.strokeStyle = '#1c1430b0'; x.beginPath(); x.arc(r.x, r.y, q, 0, TAU); x.stroke(); x.fillStyle = c + (r.hit > .05 ? 'b0' : '38'); x.fill(); x.lineWidth = U * .01; x.strokeStyle = '#fff'; x.stroke(); }
    if (!C) return; for (const n of C.notes) { if (n.lane < 0 || n.ok) continue; const k = 1 - (n.t - T) / C.fall; if (k < 0 || k > 1.18) continue; const r = R[n.lane], y = r.y * k, s = r.r * (.42 + .4 * Math.min(1, k)); x.globalAlpha = k > 1 ? Math.max(0, 1 - (k - 1) * 6) : 1; bead(x, r.x, y, s, COLORS[n.lane]); } x.globalAlpha = 1;
    const w = U * .3, y = U * (H > W ? .155 : .135); x.fillStyle = '#1c1430'; x.beginPath(); x.roundRect(U * .045, y, w, U * .026, U * .013); x.fill(); const f = clamp(T / C.end, 0, 1); if (f > .02) { x.fillStyle = '#7dff9b'; x.beginPath(); x.roundRect(U * .05, y + U * .005, (w - U * .01) * f, U * .016, U * .008); x.fill(); }
  },
});
// Parlak top: bir kez çizilir, sonra kopyalanır.
const beads = {};
function bead(x, X, Y, r, c) { let b = beads[c]; if (!b) { b = beads[c] = document.createElement('canvas'); b.width = b.height = 192; const q = b.getContext('2d'), g = q.createRadialGradient(72, 62, 6, 96, 96, 80); g.addColorStop(0, '#fff'); g.addColorStop(.22, c); g.addColorStop(.8, c); g.addColorStop(1, '#1c1430'); q.shadowColor = '#0d0a1690'; q.shadowBlur = 12; q.shadowOffsetY = 6; q.fillStyle = g; q.beginPath(); q.arc(96, 92, 78, 0, TAU); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = '#ffffffb0'; q.beginPath(); q.ellipse(72, 56, 22, 13, -.6, 0, TAU); q.fill(); } const s = r / 78 * 192; x.drawImage(b, X - s / 2, Y - s / 2, s, s); }

// near, far: sap elinin gövde elinden uzaklığı (model birimi); akor bölgeleri bu aralığa yayılır.
const GUITAR = { akustik: { near: 13, far: 31 }, elektro: { near: 11, far: 31 }, baglama: { near: 11, far: 32 }, ukulele: { near: 8, far: 20 } }, STRINGS = { akustik: 6, elektro: 6, baglama: 6, ukulele: 4 };
const CHORDS = ['C', 'G', 'Am', 'F', 'Dm'], VOICE = { C: [48, 52, 55, 60, 64, 67], G: [43, 47, 50, 55, 59, 67], Am: [45, 52, 57, 60, 64, 69], F: [41, 48, 53, 57, 60, 65], Dm: [50, 57, 62, 65, 69, 74] };
const notesOf = (c, kind) => { const v = VOICE[c]; return kind === 'elektro' ? [v[0], v[0] + 7, v[0] + 12, v[0] + 19, v[0] + 24, v[0] + 31] : kind === 'baglama' ? [v[0], v[0] + 7, v[0] + 12, v[0] + 12, v[0] + 19, v[0] + 24] : kind === 'ukulele' ? v.slice(2).map(m => m + (m < 60 ? 12 : 0)) : v; };
export const chordNotes = c => { const r = 48 + STEP[c[0]] + (c[1] === '#' ? 1 : 0), m = c.endsWith('m'); return [r, r + (m ? 3 : 4), r + 7]; };
const SCALES = { neseli: [67, 69, 71, 74, 76], duygulu: [69, 72, 74, 76, 79], dogu: [69, 70, 73, 74, 76] };

