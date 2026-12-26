// Oyun efektleri ve fon müziği. Hepsi burada kodla üretilir ve besteler bize aittir; efekt ve müzik için ses dosyası inmez.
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
  // ---- Taraftarı güldür: yaylı eldiven, tokat, domates, tribün davulu ve robotun "bıdı bıdı" konuşması.
  boing({ tone, air }) { for (let i = 0; i < 7; i++) tone(i % 2 ? 300 : 760 - i * 45, i % 2 ? 620 - i * 30 : 330, i * .055, .075, .5 * .84 ** i, 'triangle'); air('bandpass', 1900, 900, .9, 0, .05, .6); },
  slap({ tone, air }) { air('bandpass', 2600, 1100, .7, 0, .06, 1); tone(700, 260, 0, .07, .4, 'triangle'); for (let i = 0; i < 6; i++) tone(520 + i * 130, 980 + i * 130, .08 + i * .06, .08, .3, 'triangle'); tone(1500, 480, .48, .3, .26, 'triangle'); },
  splat({ tone, air }) { air('lowpass', 2600, 500, .8, 0, .2, .95); air('bandpass', 1200, 500, 2, .04, .22, .6); tone(640, 180, .02, .14, .4, 'triangle'); },
  drum({ tone, air }) { tone(190, 62, 0, .34, .85, 'triangle'); tone(520, 240, 0, .07, .35); air('bandpass', 900, 500, .9, 0, .06, .6); },
  crunch({ air, tone }) { for (let i = 0; i < 4; i++) { air('bandpass', rnd(1500, 2800), 900, 1.1, i * .15, .07, .75); air('highpass', 3200, 2400, .7, i * .15 + .02, .04, .3); } tone(500, 760, .62, .12, .24, 'triangle'); },
  ratchet({ air, tone }) { for (let i = 0; i < 11; i++) { air('bandpass', i % 2 ? 1500 : 2100, 1100, 2.2, i * .045, .032, .8); tone(i % 2 ? 620 : 780, 420, i * .045, .03, .25, 'triangle'); } },
  jingle({ air, tone }) { tone(430, 190, 0, .13, .5, 'triangle'); for (let i = 0; i < 6; i++) { air('highpass', 6200, 5200, 3, i * .05, .08, .32 * .84 ** i); tone(3100 + i * 90, 3000, i * .05, .06, .07); } },
  snare({ air, tone }) { for (const t of [0, .09, .18]) { tone(360, 170, t, .09, .4, 'triangle'); air('bandpass', 2700, 1700, .8, t, .1, .6); } },
  babble({ tone }) { const f = rnd(430, 760); tone(f, f * rnd(.75, 1.4), 0, .085, .17, 'square', .012); tone(f * 2.4, f * rnd(1.9, 2.9), .005, .07, .12, 'triangle', .012); },
};
export const EFFECTS = Object.keys(FX);

// ---- fon müziği. Besteler Huppio'ya aittir, başka bir oyunun ezgisinden alınmaz. Do majör ve yakınları: efektlerle uyumlu kalsın diye.
// tune: ölçü başına sekiz sekizlik; nota adı, "-" uzatır, "." susar. İlk sekiz ölçü ana bölüm, sonraki sekizi yükselen bölüm.
const CHORDS = { C: [48, 64, 67], F: [53, 65, 69], G: [55, 62, 71], Am: [57, 64, 72], Dm: [50, 65, 69], Em: [52, 64, 71], E: [52, 64, 68] };
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = s => SEMI[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (+s.at(-1) + 1);
// Ezgiyi [adım] = { m, n } biçimine çevirir; n: kaç sekizlik sürdüğü.
const read = bars => { const k = bars.join(' ').split(/\s+/), out = k.map(() => null); let last = null; k.forEach((s, i) => { if (s === '-') { if (last) last.n++; } else last = s === '.' ? null : out[i] = { m: midi(s), n: 1 }; }); return out; };
const tune = (o, chords, bars) => ({ ...o, chords: chords.split(' ').map(k => CHORDS[k]), notes: read(bars) });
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
  sakin: tune({ bpm: 88, swing: 0, drum: '', lead: 'kutu', bass: '' }, 'C Em F C Am Dm G C', [
    'e5 . . g5 . . c6 .', 'b5 . . g5 . . . .', 'a5 . . f5 . . c5 .', 'e5 . . . g5 . . .', 'c6 . . a5 . . e5 .', 'f5 . . a5 . . . .', 'g5 . . d5 . . b4 .', 'c5 . . . . . . .']),
};
// Çocuğun dinlemesi ya da ritim tutması gereken oyunlarda müzik olmaz: çalgılar, renk hafızası, tel ve boya.
const QUIET = new Set(['simon', 'free']), MOOD = {};
for (const [t, ids] of Object.entries({ spor: 'kick keeper dodge fight hockey pong ball brick tug', neseli: 'fans depot timetrip syllables germs bridge lever statue weather catch pop slice mole aim rps row recycle', macera: 'magnet graph sling rooms seek beam maze sea treasure compass route prism dig', sakin: 'chess checkers eyes station typo story organs matter equation periodic orbit color foam slime trace shapes xray lamp' })) for (const id of ids.split(' ')) MOOD[id] = t;
export const tuneOf = def => def.music || QUIET.has(def.id) ? null : MOOD[def.id] || 'merak';
// Seviye arttıkça müzik biraz hızlanır, süreli oyunun son on saniyesinde koşturur.
export const paceOf = g => 1 + .025 * ((g.level || 1) - 1) + (g.def.time && g.left > 0 && g.left <= 10 ? .12 : 0);

const BED = .7, AHEAD = .3;
Object.assign(Sound.prototype, {
  // k: perde çarpanı.
  fx(name, k = 1) {
    const now = this.ctx.currentTime, last = this.lastFx ||= {}; if (now - (last[name] ?? -9) < .03) return; last[name] = now;   // aynı karede iki kez çalan ses yalnızca bağırır
    FX[name](kit(this, name === 'pop' ? .7 + k * .4 : k)); this.duck();
  },
  // Efekt çalarken müzik geri çekilir.
  // Konuşma sürerken (time, low) müzik söz bitene kadar daha geride kalır; araya giren efekt onu erken yükseltmez.
  duck(time = .25, low = .5) {
    const g = this.bed?.duck.gain, t = this.ctx.currentTime; if (low < .5) this.talkEnd = t + time; if (!g) return; const talking = t < (this.talkEnd || 0);
    g.cancelScheduledValues(t); g.setTargetAtTime(talking ? .3 : low, t, .02); g.setTargetAtTime(1, talking ? this.talkEnd : t + time, .2);
  },
  // Her karede çağrılır. name boşsa müzik yumuşakça susar. soft: mikrofon açıkken hoparlörden ikinci kez kaydedilmesin diye kısılır. pace: hız çarpanı.
  music(name, soft = false, pace = 1) {
    const c = this.ctx; if (c.state !== 'running') return; const t = c.currentTime;
    if (name !== this.tuneName) { this.tuneName = name; this.bed?.fade.gain.setTargetAtTime(0, t, .12); const old = this.bed; if (old) setTimeout(() => old.duck.disconnect(), 1500); this.bed = null; if (name) { const fade = c.createGain(), duck = c.createGain(); fade.gain.setValueAtTime(.0001, t); fade.connect(duck).connect(this.bus); this.bed = { fade, duck, step: 0, at: t + .15, soft: null }; } }
    const B = this.bed; if (!B) return;
    if (B.soft !== soft) { B.soft = soft; B.fade.gain.setTargetAtTime(soft ? BED * .35 : BED, t, .3); }
    const S = TUNES[name], len = 30 / S.bpm / pace; if (B.at < t - .1) B.at = t + .05;   // kare atlanınca biriken notalar birden çalınmaz
    while (B.at < t + AHEAD) { this.bar(S, B.step++, B.at, len, B.fade); B.at += len; }
  },
  // Dar darbe dalgası: eski oyun konsollarının parlak sesi.
  pulse() { if (this.wave) return this.wave; const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * .25); return this.wave = this.ctx.createPeriodicWave(re, im); },
  // Parçanın bir sekizliği. Üç turda bir döner: önce yalın ezgi, sonra ikinci sesle, sonra ana bölümde ezgisiz; uzun oyunda bıktırmasın.
  bar(S, step, at, len, out) {
    const c = this.ctx, bars = S.chords.length, i = step % 8, b = (step >> 3) % bars, turn = Math.floor(step / (bars * 8)) % 3, [root, third, fifth] = S.chords[b], high = b >= 8;
    if (i % 2) at += len * S.swing;
    const N = turn === 2 && !high ? null : S.notes[b * 8 + i], fill = S.drum && b % 8 === 7 && i >= 4;
    const play = (f, d, v, type, up = .006, cut = 0, to = 0) => { const o = c.createOscillator(), g = c.createGain(); if (type === 'pulse') o.setPeriodicWave(this.pulse()); else o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + d * .6); fade(g.gain, at, d, v, up); if (cut) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l).connect(g); } else o.connect(g); g.connect(out); o.start(at); o.stop(at + d); };
    const hiss = (type, f, d, v) => { const s = this.noise(), q = c.createBiquadFilter(), g = c.createGain(); q.type = type; q.frequency.value = f; fade(g.gain, at, d, v, .002); s.connect(q).connect(g).connect(out); s.start(at, Math.random() * .4); s.stop(at + d); };
    if (N) {
      const f = hz(N.m), d = len * N.n;
      if (S.lead === 'marimba') { play(f, .34, .3, 'sine'); play(f * 2, .16, .08, 'triangle'); play(f * 3.9, .07, .07, 'sine'); }
      else if (S.lead === 'pulse') {
        play(f, d + .1, .25, 'pulse', .005, 5200);
        // İkinci ses: ezginin altındaki en yakın akor sesi.
        if (turn === 1 || high) { const under = [root, third, fifth].flatMap(m => [m - 12, m, m + 12, m + 24]).filter(m => m <= N.m - 3).sort((x, y) => y - x)[0]; if (under) play(hz(under), d + .06, .1, 'pulse', .005, 3600); }
      } else { play(f, 1.3, .2, 'sine'); play(f * 2, .9, .07, 'sine'); play(f * 5.4, .3, .025, 'sine'); }
    }
    if (!S.drum) { const arp = [root + 12, fifth, third + 12, fifth]; if (i % 2 === 0) play(hz(arp[i / 2]), 1, .11, 'triangle', .02); if (i === 0) for (const q of [root, third, fifth]) play(hz(q), len * 8, .05, 'triangle', len * 2); return; }
    // Bas: zıp kök ve beşli arasında seker, koşu her sekizlikte sekizli atlar. Tiz kat telefonda duyulsun diyedir.
    const low = S.bass === 'koşu' ? (i % 2 ? root + 12 : root) : i % 4 === 0 ? root : i % 4 === 2 ? root + 7 : i === 7 ? root + 12 : 0;
    if (low) { play(hz(low), len * .95, .26, 'triangle'); play(hz(low), len * .6, .05, 'square', .004, 1600); }
    if (i % 2) for (const q of [third, fifth]) play(hz(q), len * .7, S.drum === 'şık' ? .07 : .055, S.drum === 'şık' ? 'triangle' : 'pulse', .004, 3000);
    // Yükselen bölümde pırıltılı koşu.
    if (high && S.drum !== 'şık') play(hz([root, third, fifth, third][i % 4] + (i % 4 ? 12 : 24)), len * .5, .045, 'triangle');
    if (S.drum === 'şık') { hiss('highpass', 7500, .035, i % 2 ? .08 : .04); if (i % 4 === 2) hiss('bandpass', 2100, .05, .15); if (i === 0) play(150, .11, .22, 'sine', .003, 0, 60); return; }
    if (S.drum === 'koşu' ? i % 2 === 0 : i % 4 === 0 || i === 5) { play(170, .12, .32, 'sine', .002, 0, 55); hiss('bandpass', 1000, .02, .12); }
    if (i % 4 === 2 || fill) { hiss('bandpass', 1700 + (fill ? i * 120 : 0), .1, .27); play(240, .07, .12, 'triangle', .002, 0, 150); }
    hiss('highpass', 8000, i % 2 ? .05 : .03, i % 2 ? .12 : .06);
    if (i === 0 && b % 8 === 0) hiss('highpass', 5200, .7, .13);
  },
});
