// Oyun efektleri ve fon müziği. Hepsi burada kodla üretilir ve besteler bize aittir; siteye ses dosyası inmez.
// Telefon hoparlörü pes sesleri veremez: her efektin 500 Hz ile 4000 Hz arasında duyulan bir parçası vardır.
import { Sound } from './strings.js';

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
};
export const EFFECTS = Object.keys(FX);

// ---- fon müziği. Her parça sekiz ölçü, Do majör: efektlerle uyumlu kalsın diye. Sayılar MIDI notasıdır, 0 sus demektir.
// lead: ölçü başına sekiz sekizlik. chords: [kök, üçlü, beşli].
const C = [48, 64, 67], F = [53, 65, 69], G = [55, 62, 67], A = [57, 64, 72], D = [50, 65, 69], E = [52, 64, 71];
export const TUNES = {
  neseli: { bpm: 122, drum: 'yürü', lead: 'marimba', chords: [C, A, F, G, C, E, F, G], notes: [[76, 0, 79, 76, 0, 72, 74, 0], [72, 0, 76, 72, 0, 69, 0, 0], [69, 72, 0, 77, 76, 0, 74, 72], [74, 0, 71, 74, 79, 0, 0, 0], [76, 0, 79, 84, 0, 79, 76, 0], [79, 0, 76, 71, 0, 76, 0, 0], [77, 76, 74, 72, 0, 69, 72, 0], [74, 0, 79, 0, 71, 0, 0, 0]] },
  spor: { bpm: 132, drum: 'alkış', lead: 'synth', chords: [A, F, C, G, A, F, G, C], notes: [[76, 76, 0, 76, 0, 74, 72, 0], [72, 0, 69, 72, 0, 77, 0, 0], [79, 79, 0, 76, 0, 74, 72, 0], [74, 0, 71, 74, 0, 79, 0, 0], [81, 0, 79, 76, 0, 74, 76, 0], [77, 0, 76, 72, 0, 69, 0, 0], [74, 74, 0, 79, 0, 78, 79, 0], [84, 0, 79, 0, 72, 0, 0, 0]] },
  sakin: { bpm: 88, drum: '', lead: 'kutu', chords: [C, E, F, C, A, D, G, C], notes: [[76, 0, 0, 79, 0, 0, 84, 0], [83, 0, 0, 79, 0, 0, 0, 0], [81, 0, 0, 77, 0, 0, 72, 0], [76, 0, 0, 0, 79, 0, 0, 0], [84, 0, 0, 81, 0, 0, 76, 0], [77, 0, 0, 81, 0, 0, 0, 0], [79, 0, 0, 74, 0, 0, 71, 0], [72, 0, 0, 0, 0, 0, 0, 0]] },
};
// Çocuğun dinlemesi ya da ritim tutması gereken oyunlarda müzik olmaz: çalgılar, renk hafızası, tel ve boya.
const QUIET = new Set(['simon', 'free']), SPORT = new Set(['kick', 'keeper', 'dodge', 'fight', 'hockey', 'pong', 'ball', 'brick']);
const LIVELY = new Set(['catch', 'pop', 'slice', 'mole', 'aim', 'sling', 'rps', 'rooms', 'row', 'seek', 'beam', 'maze']);
export const tuneOf = def => def.music || QUIET.has(def.id) ? null : SPORT.has(def.id) ? 'spor' : LIVELY.has(def.id) ? 'neseli' : 'sakin';

const BED = .7, AHEAD = .3;
Object.assign(Sound.prototype, {
  // k: perde çarpanı.
  fx(name, k = 1) {
    const now = this.ctx.currentTime, last = this.lastFx ||= {}; if (now - (last[name] ?? -9) < .03) return; last[name] = now;   // aynı karede iki kez çalan ses yalnızca bağırır
    FX[name](kit(this, name === 'pop' ? .7 + k * .4 : k)); this.duck();
  },
  // Efekt çalarken müzik geri çekilir.
  duck() { const g = this.bed?.duck.gain, t = this.ctx.currentTime; if (!g) return; g.cancelScheduledValues(t); g.setTargetAtTime(.45, t, .02); g.setTargetAtTime(1, t + .3, .25); },
  // Her karede çağrılır. name boşsa müzik yumuşakça susar. soft: mikrofon açıkken hoparlörden ikinci kez kaydedilmesin diye kısılır.
  music(name, soft = false) {
    const c = this.ctx; if (c.state !== 'running') return; const t = c.currentTime;
    if (name !== this.tuneName) { this.tuneName = name; this.bed?.fade.gain.setTargetAtTime(0, t, .12); const old = this.bed; if (old) setTimeout(() => old.duck.disconnect(), 1500); this.bed = null; if (name) { const fade = c.createGain(), duck = c.createGain(); fade.gain.setValueAtTime(.0001, t); fade.connect(duck).connect(this.bus); this.bed = { fade, duck, step: 0, at: t + .15, soft: null }; } }
    const B = this.bed; if (!B) return;
    if (B.soft !== soft) { B.soft = soft; B.fade.gain.setTargetAtTime(soft ? BED * .35 : BED, t, .3); }
    const S = TUNES[name], len = 30 / S.bpm; if (B.at < t - .1) B.at = t + .05;   // kare atlanınca biriken notalar birden çalınmaz
    while (B.at < t + AHEAD) { this.bar(S, B.step++, B.at, len, B.fade); B.at += len; }
  },
  // Parçanın bir sekizliği. Dört turda bir döner: ezgi ikinci turda seyrekleşir, dördüncüde susar ki uzun oyunda bıktırmasın.
  bar(S, step, at, len, out) {
    const c = this.ctx, i = step % 8, n = step >> 3, [root, third, fifth] = S.chords[n % 8], turn = (n >> 3) % 4, m = turn === 1 && n % 2 || turn === 3 ? 0 : S.notes[n % 8][i];
    const play = (f, d, v, type, up = .006, cut = 0) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; fade(g.gain, at, d, v, up); if (cut) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l).connect(g); } else o.connect(g); g.connect(out); o.start(at); o.stop(at + d); };
    const hiss = (type, f, d, v) => { const s = this.noise(), q = c.createBiquadFilter(), g = c.createGain(); q.type = type; q.frequency.value = f; fade(g.gain, at, d, v, .002); s.connect(q).connect(g).connect(out); s.start(at, Math.random() * .4); s.stop(at + d); };
    if (m) { const f = hz(m); if (S.lead === 'marimba') { play(f, .32, .3, 'sine'); play(f * 3.9, .08, .07, 'sine'); } else if (S.lead === 'synth') play(f, .22, .24, 'square', .008, 3200); else { play(f, 1.3, .2, 'sine'); play(f * 2, .9, .07, 'sine'); play(f * 5.4, .3, .025, 'sine'); } }
    if (!S.drum) { const arp = [root + 12, fifth, third + 12, fifth]; if (i % 2 === 0) play(hz(arp[i / 2]), 1, .11, 'triangle', .02); if (i === 0) for (const q of [root, third, fifth]) play(hz(q), len * 8, .05, 'triangle', len * 2); return; }
    if (i % 4 === 0) play(hz(root), len * 1.6, .24, 'triangle'); else if (i === 3 || i === 6) play(hz(root + (i === 6 ? 7 : 0)), len, .17, 'triangle');
    if (i % 2) for (const q of [third, fifth]) play(hz(q), .13, .075, 'triangle');   // tersine vuran akor
    if (S.drum === 'yürü') { hiss('highpass', 7500, .04, i % 2 ? .1 : .05); if (i % 4 === 2) hiss('bandpass', 1900, .06, .16); }
    else { if (i % 2 === 0) { play(150, .12, .3, 'sine', .003); hiss('bandpass', 900, .02, .12); } hiss('highpass', 8000, .035, i % 2 ? .13 : .05); if (i % 4 === 2) { hiss('bandpass', 1500, .11, .28); } }
  },
});
