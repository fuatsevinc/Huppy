// Oyun efektleri ve fon müziği. Hepsi burada kodla üretilir, siteye ses dosyası inmez. Besteler bize aittir ya da telifi dolmuştur (tunes.js).
// Telefon hoparlörü pes sesleri veremez: her efektin 500 Hz ile 4000 Hz arasında duyulan bir parçası vardır.
import { Sound } from './strings.js';
import { LISTS, MORE } from './tunes.js';

const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);

const LOUD = 1.5;   // efektlerin müziğe göre gürlüğü
// Ses hızla açılır, doğal söner, sonunda tıkırtısız kapanır.
const fade = (p, t, d, v, up) => { p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + up); p.exponentialRampToValueAtTime(v * .04, t + d * .92); p.linearRampToValueAtTime(0, t + d); };

// Bir efektin iki yapı taşı. t: kaç saniye sonra, d: süre, v: ses gücü, up: yükselme süresi.
const kit = (s, k) => {
  const c = s.ctx, now = c.currentTime + .004, amp = (t, d, v, up) => { const g = c.createGain(); fade(g.gain, t, d, v * LOUD, up); g.connect(s.bus); return g; };
  const tone = (a, b, t, d, v, type = 'sine', up = .004) => { t += now; const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(a * k, t); o.frequency.exponentialRampToValueAtTime(b * k, t + d * .7); o.connect(amp(t, d, v, up)); o.start(t); o.stop(t + d); };
  const air = (type, a, b, q, t, d, v, up = .003) => { t += now; const n = s.noise(), f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d); n.connect(f).connect(amp(t, d, v, up)); n.start(t, Math.random() * .4); n.stop(t + d); };
  // Çan: ana sesin üstüne çabuk sönen tiz katlar.
  const bell = (m, t, d, v) => { const f = hz(m); tone(f, f, t, d, v, 'triangle'); tone(f * 2, f * 2, t, d * .6, v * .35); tone(f * 4.2, f * 4.2, t, d * .22, v * .16); };
  const brass = (m, t, d, v) => { t += now; const f = hz(m) * k, l = c.createBiquadFilter(), g = amp(t, d, v, .02); l.type = 'lowpass'; l.frequency.setValueAtTime(f * 2, t); l.frequency.linearRampToValueAtTime(f * 6, t + .06); l.frequency.linearRampToValueAtTime(f * 2, t + d); l.connect(g); for (const q of [.997, 1.003]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * q; o.connect(l); o.start(t); o.stop(t + d); } };
  const claps = (t, d, v, n) => { for (let i = 0; i < n; i++) air('bandpass', rnd(1100, 2300), rnd(900, 1600), 1.4, t + Math.random() * d, .07, v * rnd(.4, 1)); };
  // Uzaktan gelen kalabalık: "ooo" sesi, a'dan b'ye kayar.
  const crowd = (a, b, t, d, v) => { air('bandpass', a, b, 1.6, t, d, v, d * .25); air('bandpass', a * 2.3, b * 2.3, 2.2, t, d, v * .5, d * .3); };
  return { tone, air, bell, brass, claps, crowd };
};

// Çarpan k sesi inceltir ya da kalınlaştırır; peş peşe isabetlerde yükselir.
const FX = {
  tick({ tone, air }) { tone(1250, 900, 0, .06, .4); air('bandpass', 2600, 2200, 2, 0, .025, .3); },
  go({ bell, air }) { [72, 76, 79, 84].forEach((m, i) => bell(m, i * .012, .55, .24)); air('highpass', 5000, 9000, .5, 0, .3, .07); },
  catch({ bell, air }) { bell(79, 0, .2, .4); bell(84, .07, .42, .42); air('highpass', 6000, 9000, .5, .06, .16, .08); },
  star({ bell, air }) { [72, 76, 79, 84, 88].forEach((m, i) => bell(m, i * .065, .3 + i * .07, .34)); for (let i = 0; i < 5; i++) bell(96 + [0, 4, 7, 12][Math.random() * 4 | 0], .3 + i * .05, .16, .07); air('highpass', 7000, 10000, .5, .26, .4, .05); },
  pop({ tone, air }) { tone(420, 1500, 0, .075, .5); tone(1500, 620, .05, .1, .22); air('highpass', 2200, 3800, .6, 0, .05, .5); },
  slice({ tone, air }) { air('bandpass', 5200, 1300, 1.1, 0, .17, .75, .02); tone(1900, 700, 0, .1, .16, 'triangle'); air('lowpass', 1700, 600, 2, .09, .15, .5); tone(520, 240, .09, .11, .26); },
  boom({ tone, air }) { air('lowpass', 3800, 240, .7, 0, .75, .85); tone(320, 55, 0, .5, .6, 'triangle'); for (let i = 0; i < 6; i++) air('bandpass', rnd(900, 3000), 700, 3, .12 + Math.random() * .4, .05, .3); },
  bounce({ tone, air }) { tone(330, 560, 0, .15, .5, 'triangle'); tone(1150, 800, 0, .04, .22); air('bandpass', 1500, 900, 1.2, 0, .03, .3); },
  level({ brass, bell }) { [[67, 0, .14], [72, .11, .14], [76, .22, .42]].forEach(([m, t, d]) => brass(m, t, d, .26)); bell(88, .24, .4, .14); },
  cheer({ brass, bell, claps, crowd }) { [[72, 0, .13], [72, .13, .13], [72, .26, .13], [76, .39, .26], [79, .62, .2], [84, .8, .8]].forEach(([m, t, d]) => { brass(m, t, d, .26); brass(m - 8, t, d, .12); }); bell(96, .84, .8, .14); claps(.35, 1.7, .3, 44); crowd(650, 950, .2, 1.9, .3); },
  // Kaybedince: azarlamayan, komik iki inen ses.
  miss({ brass, tone }) { brass(67, 0, .17, .26); brass(63, .16, .36, .28); tone(620, 300, .16, .32, .12, 'triangle'); },
  end({ bell, brass, claps }) { [[72, 0], [76, .14], [79, .28], [84, .46]].forEach(([m, t]) => bell(m, t, .6, .32)); [60, 64, 67].forEach(m => brass(m, .46, .8, .09)); claps(.5, .9, .2, 18); },
  // ---- oyuna özel sesler
  // Masamdaki Köy: kısık balta, kazma ve çalı sesleri sık çalar; yaramazın kıkırtısı.
  chop({ tone, air }) { tone(520, 300, 0, .07, .16, 'triangle'); air('bandpass', 1500, 900, 2, 0, .05, .14); }, clink({ tone, air }) { tone(1900, 1700, 0, .09, .07, 'triangle'); tone(2870, 2700, 0, .06, .04); air('bandpass', 3200, 2400, 3, 0, .03, .1); },
  rustle({ air }) { air('bandpass', 2600, 3800, 1.2, 0, .09, .09, .02); air('bandpass', 3400, 2200, 1.2, .08, .08, .07, .02); }, giggle({ tone }) { [620, 760, 600, 820].forEach((f, i) => { tone(f, f * 1.25, i * .085, .07, .2, 'triangle'); tone(f * 2.1, f * 2.5, i * .085, .05, .06); }); },
  buzz({ tone }) { for (let i = 0; i < 14; i++) for (const f of [196, 233]) tone(f + (i % 3) * 14, f + ((i + 1) % 3) * 14, i * .07, .09, .10 * Math.sin((i + 1) / 15 * Math.PI) + .02, 'sawtooth', .02); },
  howl({ tone }) { tone(460, 620, 0, .55, .28, 'sine', .07); tone(920, 1240, 0, .5, .07, 'triangle', .07); },
  jet({ air }) { air('bandpass', 2600, 3400, .8, 0, .5, .16, .12); air('highpass', 5200, 4200, .6, 0, .45, .07, .1); },
  roar({ tone, air }) { for (const [f, g] of [[92, .5], [139, .34], [187, .2]]) { tone(f, f * 1.45, 0, .32, g, 'sawtooth', .06); tone(f * 1.45, f * .72, .28, .85, g, 'sawtooth', .04); } air('lowpass', 500, 1500, 1.2, 0, .4, .6, .1); air('lowpass', 1500, 260, 1.2, .32, .85, .6, .05); },
  pack({ tone }) { [[0, 1], [.16, 1.19], [.34, .84]].forEach(([t, k]) => { tone(400 * k, 590 * k, t, .6, .20, 'sine', .12); tone(590 * k, 430 * k, t + .42, 1, .18, 'sine', .12); tone(1180 * k, 860 * k, t + .42, .9, .03, 'triangle', .12); }); },
  whistle({ tone, air }) { for (const [t, d] of [[0, .13], [.18, .42]]) { for (let i = 0; i * .026 < d; i++) tone(i % 2 ? 2350 : 2180, i % 2 ? 2180 : 2350, t + i * .026, .045, .42, 'triangle', .008); air('bandpass', 2300, 2300, 8, t, d, .3, .02); } },
  kick({ tone, air }) { tone(420, 95, 0, .16, .7, 'triangle'); air('bandpass', 1700, 700, .9, 0, .05, .7); air('bandpass', 700, 1700, 1.5, .05, .3, .16, .1); },
  save({ tone, air, bell, claps, crowd }) { air('bandpass', 1300, 700, .8, 0, .08, .9); tone(380, 150, 0, .12, .5, 'triangle'); bell(79, .05, .2, .28); bell(84, .13, .45, .32); crowd(620, 900, .05, 1, .34); claps(.12, .8, .24, 16); },
  goal({ air, crowd }) { air('highpass', 3200, 1700, .7, 0, .3, .34, .02); crowd(820, 430, .1, .95, .34); },
  whoosh({ air }) { air('bandpass', 450, 2300, 1.4, 0, .42, .8, .24); },
  punch({ tone, air }) { tone(520, 110, 0, .13, .75, 'triangle'); air('bandpass', 2100, 800, .8, 0, .07, .85); },
  bonk({ tone, air }) { tone(900, 330, 0, .13, .55, 'triangle'); tone(1350, 600, 0, .07, .25); air('bandpass', 1900, 1200, 1.5, 0, .03, .5); },
  puck({ tone, air }) { tone(1500, 1150, 0, .07, .42, 'triangle'); tone(640, 480, 0, .09, .34); air('highpass', 3000, 3000, .7, 0, .02, .4); },
  launch({ tone, air }) { tone(260, 980, 0, .22, .42, 'triangle'); for (let i = 0; i < 4; i++) tone(520 - i * 60, 430 - i * 60, .05 + i * .05, .06, .2, 'triangle'); air('bandpass', 700, 3000, 1.3, .02, .35, .4, .1); },
  splash({ tone, air }) { air('bandpass', 2700, 900, .7, 0, .42, .55, .015); for (let i = 0; i < 5; i++) { const f = rnd(500, 1100); tone(f, f * 1.8, .08 + i * .06, .07, .16); } },
  // Yastık Fırtınası: merdivenden gelen ayak sesi ve kapı gıcırtısı, lamba düğmesi, yumuşak yastık.
  steps({ tone, air }) { for (let i = 0; i < 6; i++) { const t = i * .42, v = .3 + i * .09; tone(300 - i % 2 * 40, 120, t, .14, v, 'triangle'); air('bandpass', 900, 500, 1.2, t, .07, v); } for (let i = 0; i < 9; i++) tone(620 + i * 34 + i % 2 * 60, 700 + i * 34, 2.3 + i * .05, .06, .07, 'sawtooth', .01); },
  switch({ tone, air }) { air('bandpass', 2600, 1900, 2, 0, .03, .8); tone(1500, 900, 0, .04, .4, 'triangle'); air('bandpass', 1800, 1300, 2, .07, .03, .5); },
  poof({ tone, air }) { air('lowpass', 1500, 380, .8, 0, .2, .75, .006); air('bandpass', 1100, 600, 1, 0, .09, .45); tone(360, 130, 0, .13, .4, 'triangle'); },
  // Mamut Vadisi: mamudun borusu, yere yıkılan gövde, koşan ayak, kırılan buz ve uykuya dalış.
  trumpet({ tone, air, brass }) { brass(62, 0, .22, .3); brass(69, .16, .7, .34); tone(590, 900, .14, .6, .16, 'sawtooth', .05); tone(900, 640, .6, .4, .12, 'sawtooth', .03); air('bandpass', 1300, 2100, 2, .1, .8, .2, .08); },
  thud({ tone, air }) { tone(150, 42, 0, .42, .9, 'triangle'); air('lowpass', 1400, 200, .8, 0, .4, .8); air('bandpass', 900, 600, 1, .05, .5, .3, .04); },
  hoof({ tone, air }) { tone(190, 80, 0, .11, .4, 'triangle'); air('bandpass', 800, 500, 1, 0, .07, .3); },
  icy({ tone, air }) { for (let i = 0; i < 6; i++) tone(rnd(1800, 3600), rnd(1500, 2600), i * .03, .12, .16, 'triangle'); air('highpass', 3200, 5200, .8, 0, .14, .4); },
  yawn({ tone, air }) { tone(330, 210, .1, 1.1, .24, 'triangle', .2); tone(660, 420, .1, 1.1, .10, 'triangle', .2); air('bandpass', 900, 520, 2, .1, 1.1, .2, .25); },
  // Kuş uçuşu: kanat sesi, yırtıcının inen çığlığı, martı, baykuş ve leyleğin gaga takırtısı.
  flap({ air }) { air('bandpass', 420, 900, .8, 0, .16, .42, .07); air('bandpass', 1500, 800, 1.1, .03, .13, .14, .05); },
  screech({ tone, air }) { for (const d of [0, .03]) tone(2500 + d * 900, 1500 + d * 500, d, .62, .13, 'triangle', .05); air('bandpass', 3000, 1800, 5, 0, .6, .24, .06); },
  gull({ tone, air }) { [[0, .24], [.28, .16], [.47, .15], [.65, .22]].forEach(([t, d]) => { tone(1050, 1500, t, d * .45, .13, 'triangle', .02); tone(1500, 950, t + d * .4, d * .6, .13, 'triangle', .02); air('bandpass', 2300, 1700, 4, t, d, .16, .03); }); },
  hoot({ tone, air }) { [[0, .2], [.34, .13], [.52, .42]].forEach(([t, d]) => { tone(470, 430, t, d, .34, 'sine', .05); tone(940, 860, t, d, .12, 'sine', .05); air('bandpass', 900, 800, 3, t, d, .06, .05); }); },
  clatter({ tone, air }) { for (let i = 0; i < 13; i++) { const t = i * .055 + i * i * .0012; air('bandpass', 1500 + (i % 3) * 180, 1300, 4, t, .03, .42 * (1 - i / 17), .003); tone(1250, 900, t, .025, .16 * (1 - i / 17), 'triangle', .003); } },
};
export const EFFECTS = Object.keys(FX);

// ---- fon müziği. Buradaki besteler Huppio'ya aittir, başka bir oyunun ezgisinden alınmaz; öbür parçalar ve çalma listeleri tunes.js içindedir. Do majör ve yakınları: efektlerle uyumlu kalsın diye.
// tune: ölçü başına sekiz sekizlik; nota adı, "-" uzatır, "." susar. İlk sekiz ölçü ana bölüm, sonraki sekizi yükselen bölüm.
const CHORDS = { C: [48, 64, 67], F: [53, 65, 69], G: [55, 62, 71], Am: [57, 64, 72], Dm: [50, 65, 69], Em: [52, 64, 71], E: [52, 64, 68], D: [50, 66, 69], B: [47, 63, 66], G7: [55, 65, 71] };
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = s => SEMI[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (+s.at(-1) + 1);
// Ezgiyi [adım] = { m, n } biçimine çevirir; n: kaç sekizlik sürdüğü.
const read = bars => { const k = bars.join(' ').split(/\s+/), out = k.map(() => null); let last = null; k.forEach((s, i) => { if (s === '-') { if (last) last.n++; } else last = s === '.' ? null : out[i] = { m: midi(s), n: 1 }; }); return out; };
const tune = (o, chords, bars) => ({ swing: 0, meter: 8, ...o, chords: chords.split(' ').map(k => CHORDS[k]), notes: read(bars) });
export const TUNES = {
  // Zıp zıp: yakalama ve patlatma oyunları.
  neseli: tune({ bpm: 152, swing: .14, drum: 'zıp', lead: 'pulse', bass: 'zıp' }, 'C Am F G C E Dm C F G Em Am Dm G C G', [
    'g4 . c5 d5 e5 . g5 .', 'a5 . e5 . c5 - . .', 'a4 . c5 d5 f5 . a5 .', 'g5 . d5 . b4 - . .', 'c5 . e5 g5 c6 . g5 .', 'b5 . g#5 . e5 - . .', 'a5 g5 f5 e5 d5 . f5 .', 'c5 - . g4 c5 . . .',
    'c6 . a5 . f5 . a5 c6', 'b5 . g5 . d5 . g5 .', 'b5 . g5 e5 . e5 g5 .', 'a5 - - . . e5 a5 .', 'f5 . a5 . d6 . a5 f5', 'g5 . b5 . d6 . b5 g5', 'e6 . c6 . g5 . e5 .', 'd5 . g5 . b5 - . .']),
  // Koşu: top, spor ve yarış.
  spor: tune({ bpm: 164, swing: 0, drum: 'koşu', lead: 'pulse', bass: 'koşu' }, 'Am F C G Am F Dm E F G Am Am F G C E', [
    'a4 . . c5 . . e5 .', 'f5 . e5 . c5 . a4 .', 'g4 . . c5 . . e5 .', 'd5 - - . b4 . g4 .', 'a4 . . c5 . . e5 .', 'a5 . g5 . f5 . c5 .', 'd5 . f5 . a5 . f5 .', 'e5 - - . g#5 - - .',
    'c6 . . a5 . . f5 .', 'b5 . . g5 . . d5 .', 'c6 . b5 . a5 . e5 .', 'a5 - - - . . . .', 'a5 . . c6 . . a5 .', 'b5 . . d6 . . b5 .', 'c6 . g5 . e5 . g5 .', 'b5 - - . g#5 . e5 .']),
  // Yolculuk: hazine, labirent, deniz.
  macera: tune({ bpm: 140, swing: 0, drum: 'zıp', lead: 'pulse', bass: 'koşu' }, 'C G Am F C G F G Am Em F C Dm Am G G', [
    'c5 . . d5 e5 . g5 .', 'd5 - - . . b4 d5 .', 'c5 . . d5 e5 . a5 .', 'f5 - - . . e5 c5 .', 'e5 . . f5 g5 . c6 .', 'b5 - - . g5 . a5 .', 'a5 . g5 . f5 . c5 .', 'd5 - - . g5 - - .',
    'a5 . e5 . a5 b5 c6 .', 'b5 . g5 . e5 - . .', 'f5 . c5 . f5 g5 a5 .', 'g5 . e5 . c5 - . .', 'd5 . f5 . a5 . d6 .', 'c6 . a5 . e5 . a5 .', 'b5 . a5 . g5 . d5 .', 'g5 - - . b5 . d6 .']),
  // Merak: düşünme ve öğrenme oyunları; neşeli ama dikkat dağıtmayacak kadar yumuşak.
  merak: tune({ bpm: 118, swing: .2, drum: 'şık', lead: 'marimba', bass: 'zıp' }, 'C Dm G C C Am Dm G F C F G F Em Dm G', [
    'e5 . . g5 . . e5 .', 'f5 . . a5 . f5 . .', 'd5 . . g5 . . b4 .', 'c5 . e5 . g5 . . .', 'e5 . . g5 . . c6 .', 'a5 . . e5 . c5 . .', 'd5 . f5 . a5 . f5 .', 'g5 . d5 . b4 . . .',
    'a5 . f5 . c5 . f5 .', 'g5 . e5 . c5 . . .', 'a5 . c6 . a5 . f5 .', 'g5 . b5 . d5 . . .', 'c6 . . a5 . . f5 .', 'b5 . . g5 . . e5 .', 'a5 . . f5 . . d5 .', 'g5 . a5 . b5 . . .']),
  // Ritim: her vuruşta davul; ezginin vurgulu notaları vuruşun üstündedir. firm: efekt çalınca müzik kısılmaz, oyuncu vuruşu kaçırmasın.
  ritim: tune({ bpm: 112, swing: 0, drum: 'koşu', lead: 'pulse', bass: 'koşu', firm: true }, 'Am G F C Am G F E F G Am C F G Am E', [
    'a4 . e5 . a5 . e5 c5', 'g4 . d5 . g5 . d5 b4', 'f4 . c5 . f5 . e5 c5', 'g5 . e5 . c5 - . .', 'a4 . e5 . a5 . b5 c6', 'b5 . g5 . d5 . g5 .', 'a5 . f5 . c5 . f5 .', 'e5 . g#5 . b5 - . .',
    'c6 . a5 a5 f5 . a5 .', 'd6 . b5 b5 g5 . b5 .', 'e6 . c6 . a5 . c6 e6', 'g5 . c6 . e6 - . .', 'f6 . c6 c6 a5 . c6 .', 'd6 . b5 b5 g5 . d6 .', 'c6 . e6 . a5 . e5 .', 'g#5 . b5 . e6 - . .']),
  sakin: tune({ bpm: 88, swing: 0, drum: '', lead: 'kutu', bass: '' }, 'C Em F C Am Dm G C', [
    'e5 . . g5 . . c6 .', 'b5 . . g5 . . . .', 'a5 . . f5 . . c5 .', 'e5 . . . g5 . . .', 'c6 . . a5 . . e5 .', 'f5 . . a5 . . . .', 'g5 . . d5 . . b4 .', 'c5 . . . . . . .']),
};
for (const [id, ...rest] of MORE) TUNES[id] = tune(...rest);
// Çocuğun dinlemesi ya da ritim tutması gereken oyunlarda müzik olmaz: çalgılar, renk hafızası, tel ve boya.
const QUIET = new Set(['simon', 'free']), MOOD = {};
for (const [t, ids] of Object.entries({ ritim: 'rhythm', spor: 'surf bike archer escort park trial barrel dash soar sled penalty golf hoops runner kick keeper dodge fight hockey pong ball brick tug', neseli: 'den nosay decoy pamper bistro cottage orchard glimmer beacon voxel halo sprinkler shield marble clump pinball billiard area globe frogs chick cookie ladybug stitch whirl sow floe catwalk boing homeward brew gelato daynight fog cirrus clover rill posy lido nook quay parade seasons tiles jigsaw yarn lantern hogs dew hoses vines pour cargo tower blocks bowling leap sudoku four harvest depot snake timetrip syllables germs bridge lever statue weather catch pop slice mole aim rps row recycle', macera: 'hamlet mammoth hilltop caravan warden angler lander patrol hole merge jetpack swing meteor climber helix hopper racer strider hedge isles copter flight squirrel fox rabbit hedgehog bear wolf deer lion elephant kangaroo penguin turtle dolphin octopus eagle owl duck cat ant bee magnet graph sling rooms seek beam maze sea treasure compass route prism dig', sakin: 'iq panes cubes chess checkers eyes station typo story organs matter equation periodic orbit color foam slime trace shapes xray lamp' })) for (const id of ids.split(' ')) MOOD[id] = t;
export const tuneOf = def => def.music || QUIET.has(def.id) ? null : MOOD[def.id] || 'merak';
// Oyunun o an kaçıncı bölümde olduğu: yolculuklarda ve katlı oyunlarda bölüm sırası, hikâyelerde sürüm sırası.
const STEPS = { hilltop: 'level', caravan: 'level', warden: 'level', harvest: 'level', helix: 'level', cargo: 'level' }, FIELD = { hamlet: 'n', bridge: 'k', lever: 'k', quay: 'stage' };
export const chapterOf = g => { const Q = g[g.id + '_'], n = STEPS[g.id] ? g.level : FIELD[g.id] ? Q?.[FIELD[g.id]] : Q?.trip ? Q.n ?? Q.at : 0; return Math.max(0, g.def.modes?.findIndex(m => m.id === g.mode?.id) ?? 0) * 100 + (+n || 0); };
const LEAST = 40, plays = new Map(), seat = id => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
// Şimdi çalacak parça. Oyun kendi parçasını seçtiyse (tune) o çalar. Yoksa listeden: her oyun başka parçayla başlar, yeniden oynayınca ve bölüm değişince sıradaki gelir.
// Bölümü olmayan oyunda parça, en az kırk saniye çaldıktan sonra ilk kutlama sesinde değişir (Game.say won yazar).
export const songOf = g => {
  if (typeof g.tune === 'string') return g.tune; const mood = tuneOf(g.def); if (!mood) return null; const L = LISTS[mood], ch = chapterOf(g);
  if (!g.song_) { const n = plays.get(g.id) ?? -1; plays.set(g.id, n + 1); g.song_ = { i: seat(g.id) + n + 1, ch, at: g.clock }; }
  const S = g.song_; if (S.ch !== ch || g.won_ && g.clock - S.at > LEAST) { S.i++; S.ch = ch; S.at = g.clock; } g.won_ = false; return L[S.i % L.length];
};
// Seviye arttıkça müzik biraz hızlanır, süreli oyunun son on saniyesinde koşturur.
export const paceOf = g => g.pace || 1 + .025 * ((g.level || 1) - 1) + (g.def.time && g.left > 0 && g.left <= 10 ? .12 : 0);

const BED = .7, AHEAD = .3;
Object.assign(Sound.prototype, {
  // k: perde çarpanı.
  fx(name, k = 1) {
    const now = this.ctx.currentTime, last = this.lastFx ||= {}; if (now - (last[name] ?? -9) < .03) return; last[name] = now;   // aynı karede iki kez çalan ses yalnızca bağırır
    FX[name](kit(this, name === 'pop' ? .7 + k * .4 : k)); this.duck();
  },
  // Efekt çalarken müzik geri çekilir.
  duck() { const g = this.bed?.duck.gain, t = this.ctx.currentTime; if (!g || TUNES[this.tuneName]?.firm) return; g.cancelScheduledValues(t); g.setTargetAtTime(.5, t, .02); g.setTargetAtTime(1, t + .25, .2); },
  // Her karede çağrılır. name boşsa müzik yumuşakça susar. soft: mikrofon açıkken hoparlörden ikinci kez kaydedilmesin diye kısılır. pace: hız çarpanı.
  music(name, soft = false, pace = 1) {
    const c = this.ctx; if (c.state !== 'running') return; const t = c.currentTime;
    if (name !== this.tuneName) { this.tuneName = name; this.bed?.fade.gain.setTargetAtTime(0, t, .12); const old = this.bed; if (old) setTimeout(() => old.duck.disconnect(), 1500); this.bed = null; if (name) { const fade = c.createGain(), duck = c.createGain(); fade.gain.setValueAtTime(.0001, t); fade.connect(duck).connect(this.bus); this.bed = { fade, duck, step: 0, at: t + .15, soft: null }; } }
    const B = this.bed; if (!B) return;
    if (B.soft !== soft) { B.soft = soft; B.fade.gain.setTargetAtTime(soft ? BED * .35 : BED, t, .3); }
    const S = TUNES[name], len = 30 / S.bpm / pace; if (B.at < t - .1) B.at = t + .05;   // kare atlanınca biriken notalar birden çalınmaz
    while (B.at < t + AHEAD) { this.bar(S, B.step++, B.at, len, B.fade); B.at += len; }
  },
  // Şu an duyulan müziğin yeri, sekizlik olarak; müzik çalmıyorsa null. Vuruşa göre oynanan oyun kendini buna göre ayarlar.
  heard(name, pace = 1) { const B = this.bed, c = this.ctx; return !B || this.tuneName !== name || c.state !== 'running' ? null : B.step - (B.at - c.currentTime + (c.outputLatency || c.baseLatency || 0)) / (30 / TUNES[name].bpm / pace); },
  // Dar darbe dalgası: eski oyun konsollarının parlak sesi.
  pulse() { if (this.wave) return this.wave; const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * .25); return this.wave = this.ctx.createPeriodicWave(re, im); },
  // Parçanın bir sekizliği. Üç turda bir döner: önce yalın ezgi, sonra ikinci sesle, sonra ana bölümde ezgisiz; uzun oyunda bıktırmasın.
  bar(S, step, at, len, out) {
    const c = this.ctx, M = S.meter, bars = S.chords.length, i = step % M, b = Math.floor(step / M) % bars, turn = Math.floor(step / (bars * M)) % 3, [root, third, fifth] = S.chords[b], high = b >= 8;
    if (i % 2) at += len * S.swing;
    const N = turn === 2 && !high ? null : S.notes[b * M + i], fill = S.drum && b % 8 === 7 && i >= 4;
    const play = (f, d, v, type, up = .006, cut = 0, to = 0) => { const o = c.createOscillator(), g = c.createGain(); if (type === 'pulse') o.setPeriodicWave(this.pulse()); else o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + d * .6); fade(g.gain, at, d, v, up); if (cut) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l).connect(g); } else o.connect(g); g.connect(out); o.start(at); o.stop(at + d); };
    const hiss = (type, f, d, v) => { const s = this.noise(), q = c.createBiquadFilter(), g = c.createGain(); q.type = type; q.frequency.value = f; fade(g.gain, at, d, v, .002); s.connect(q).connect(g).connect(out); s.start(at, Math.random() * .4); s.stop(at + d); };
    if (N) {
      const f = hz(N.m), d = len * N.n;
      // Yaylı ve borazan: iki testere dalgası, yaylıda yumuşak. Flüt: sinüs ve nefes.
      if (S.lead === 'yaylı' || S.lead === 'borazan') { const soft = S.lead === 'yaylı'; for (const q of [.996, 1.004]) play(f * q, d + (soft ? .12 : .03), .13, 'sawtooth', soft ? .025 : .012, soft ? 2600 : 3800); if (turn === 1 || high) play(f / 2, d + .08, .09, 'sawtooth', .02, 1900); }
      else if (S.lead === 'flüt') { play(f, d + .12, .27, 'sine', .035); play(f * 2, d, .07, 'triangle', .04); hiss('bandpass', f * 2, Math.min(.16, d), .05); }
      else if (S.lead === 'marimba') { play(f, .34, .3, 'sine'); play(f * 2, .16, .08, 'triangle'); play(f * 3.9, .07, .07, 'sine'); }
      else if (S.lead === 'pulse') {
        play(f, d + .1, .25, 'pulse', .005, 5200);
        // İkinci ses: ezginin altındaki en yakın akor sesi.
        if (turn === 1 || high) { const under = [root, third, fifth].flatMap(m => [m - 12, m, m + 12, m + 24]).filter(m => m <= N.m - 3).sort((x, y) => y - x)[0]; if (under) play(hz(under), d + .06, .1, 'pulse', .005, 3600); }
      } else { play(f, 1.3, .2, 'sine'); play(f * 2, .9, .07, 'sine'); play(f * 5.4, .3, .025, 'sine'); }
    }
    if (!S.drum) { const arp = [root + 12, fifth, third + 12, fifth]; if (i % 2 === 0) play(hz(arp[i / 2]), 1, .11, 'triangle', .02); if (i === 0) for (const q of [root, third, fifth]) play(hz(q), len * M, .05, 'triangle', len * 2); return; }
    // Marş: bir bas, bir akor; adımlar onaltılık olduğu için bütün çalgılar seyrek vurur.
    if (S.drum === 'marş') {
      if (i % 4 === 0) { const m = i ? root + 7 : root; play(hz(m), len * 2, .27, 'triangle'); play(hz(m), len * 1.2, .05, 'square', .004, 1600); play(165, .1, .26, 'sine', .002, 0, 55); }
      else if (i % 4 === 2) { for (const q of [third, fifth]) play(hz(q), len * 1.5, .07, 'pulse', .004, 3000); hiss('bandpass', 1900, .07, .2); hiss('highpass', 7500, .04, .07); }
      if (fill || b % 2 && i >= 6) hiss('bandpass', 1900, .05, .13); if (i === 0 && b % 8 === 0) hiss('highpass', 5200, .7, .12); return;
    }
    // Bas: zıp kök ve beşli arasında seker, koşu her sekizlikte sekizli atlar. Tiz kat telefonda duyulsun diyedir.
    const low = S.bass === 'koşu' ? (i % 2 ? root + 12 : root) : i % 4 === 0 ? root : i % 4 === 2 ? root + 7 : i === 7 ? root + 12 : 0;
    if (low) { play(hz(low), len * .95, .26, 'triangle'); play(hz(low), len * .6, .05, 'square', .004, 1600); }
    if (i % 2) for (const q of [third, fifth]) play(hz(q), len * .7, S.drum === 'şık' ? .07 : .055, S.drum === 'şık' ? 'triangle' : 'pulse', .004, 3000);
    // Yükselen bölümde pırıltılı koşu.
    if (high && S.drum !== 'şık') play(hz([root, third, fifth, third][i % 4] + (i % 4 ? 12 : 24)), len * .5, .045, 'triangle');
    // Kabile: derin tamtamlar ve tahta; dört vuruşun ilki ağır.
    if (S.drum === 'kabile') { const T = { 0: [150, .5], 3: [210, .26], 4: [180, .34], 6: [240, .26], 7: fill || b % 2 ? [280, .24] : 0 }[i]; if (T) { play(T[0], .2, T[1], 'sine', .002, 0, T[0] * .5); play(T[0] * 3, .05, T[1] * .3, 'triangle', .002); hiss('bandpass', 700, .03, T[1] * .5); } if (i % 2) hiss('bandpass', 3200, .025, .09); if (i === 0 && b % 4 === 0) hiss('lowpass', 900, .5, .16); return; }
    if (S.drum === 'şık') { hiss('highpass', 7500, .035, i % 2 ? .08 : .04); if (i % 4 === 2) hiss('bandpass', 2100, .05, .15); if (i === 0) play(150, .11, .22, 'sine', .003, 0, 60); return; }
    if (S.drum === 'koşu' ? i % 2 === 0 : i % 4 === 0 || i === 5) { play(170, .12, .32, 'sine', .002, 0, 55); hiss('bandpass', 1000, .02, .12); }
    if (i % 4 === 2 || fill) { hiss('bandpass', 1700 + (fill ? i * 120 : 0), .1, .27); play(240, .07, .12, 'triangle', .002, 0, 150); }
    hiss('highpass', 8000, i % 2 ? .05 : .03, i % 2 ? .12 : .06);
    if (i === 0 && b % 8 === 0) hiss('highpass', 5200, .7, .13);
  },
});
