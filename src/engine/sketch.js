// Müzik çiz: iki parmağını birleştiren oyuncu havaya parlak bir boru çizer. Işıklı bir çizgi alanı soldan sağa tarar,
// boruya değdiği yerin yüksekliği notayı verir. Çizim durdukça ezgi döner, her yeni çizgi ona katılır.
// Üstteki renkler çalgıdır: her çizgi çizildiği rengin çalgısıyla çalar, birlikte küçük bir orkestra olur.
// Çizilenler ekran oranıyla (0..1) saklanır; ekran dönünce aynı ezgi sürer.
import { T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES } from './games.js';
import { Sound } from './strings.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// bare: el iskeleti çizilmez, parmak uçlarını oyun kendisi gösterir.
GAMES.splice(GAMES.findIndex(g => g.id === 'drums'), 0, { id: 'sketch', icon: 'çizgi', free: true, fingers: true, music: true, bare: true });
SPRITES.push('çizgi');

// ---- müzik. Tur 24 adımdır; adım 0,2 saniye. Ekranın boyu dört oktavdır, notalar Do minör beşli diziye oturur: her çizim birbirine uyar.
export const STEPS = 24, STEP = .2, LOOP = STEPS * STEP, MOST = 24;
const TOP = 84, RANGE = 48, SCALE = [0, 3, 5, 7, 10], AHEAD = .1;
export const NOTES = Array.from({ length: RANGE + 1 }, (_, i) => TOP - RANGE + i).filter(m => SCALE.includes(m % 12));
export const pitchAt = y => { const m = TOP - clamp(y, 0, 1) * RANGE; return NOTES.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a); };
const heightOf = m => (TOP - m) / RANGE, noteText = m => ({ 0: T.notes[0], 3: T.notes[2] + '♭', 5: T.notes[3], 7: T.notes[4], 10: T.notes[6] + '♭' })[m % 12];
// Dikey bir çizginin yolu kestiği yükseklikler.
export function crossings(path, x) {
  const out = []; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; if (a.x === b.x || (x < a.x) === (x < b.x)) continue; out.push(a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x)); } return out;
}
// Adımda çalan notalar. Adımın ortasına değmeyen kısa çizgi ve noktalar da bir nota verir.
export function notesAt(path, k) {
  let ys = crossings(path, (k + .5) / STEPS); if (!ys.length) { const own = path.filter(p => p.x >= k / STEPS && p.x < (k + 1) / STEPS); if (own.length) ys = [own.reduce((s, p) => s + p.y, 0) / own.length]; }
  return [...new Set(ys.map(pitchAt))];
}

// ---- çalgılar. rgb: çizginin rengi. beat: çizgi sürerken telli ve vurmalı çalgı kaç adımda bir yeniden çalar; olmayanlar kesintisiz sürer. gain: aynı yükseklikte duyulsunlar diye.
export const INKS = {
  neon: { rgb: [172, 255, 22], gain: 1 }, gitar: { rgb: [255, 82, 172], gain: 4.4, beat: 4 }, davul: { rgb: [255, 44, 44], gain: 3.2, beat: 2 },
  keman: { rgb: [48, 142, 255], gain: 1.7 }, saz: { rgb: [255, 206, 20], gain: 5.4, beat: 2 }, flut: { rgb: [238, 243, 255], gain: 1.5 },
};
const KINDS = Object.keys(INKS), css = (k, a = 1) => `rgba(${INKS[k].rgb.join()},${a})`;
// Bateride yükseklik parçayı seçer: yukarıda zil, aşağıda büyük davul.
export const drumAt = m => m >= 75 ? 'hat' : m >= 65 ? 'tom1' : m >= 55 ? 'snare' : m >= 46 ? 'tom2' : 'kick';
const hzOf = m => 440 * 2 ** ((m - 69) / 12);

Object.assign(Sound.prototype, {
  // Çalgının bir sesi. Dönen nesne: until bitişi, hold(t) sürdürür, end() hemen susturur.
  ink(kind, m, at, until, vol) {
    vol *= INKS[kind].gain; if (kind === 'neon') return this.neon(m, at, until, vol); if (kind === 'keman' || kind === 'flut') return this.bowed(kind, m, at, until, vol);
    const beat = INKS[kind].beat; let live = [], n = 0; const hit = t => { live = live.slice(-6); live.push(...(kind === 'davul' ? (this.drum(m, Math.min(1, vol), 'rock', Math.max(0, t - this.ctx.currentTime)), []) : this.string(kind, m, t, vol))); }; hit(at);
    const v = { until, hold(t) { if (++n % beat === 0) hit(v.until); v.until = t; }, end: () => { const t = this.ctx.currentTime; for (const [s, g] of live) { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, t, .02); try { s.stop(t + .15); } catch { /* bitmiş */ } } } }; return v;
  },
  // Çekilen tel: gürültü, telin boyu kadar bir halkada dönerek söner. Saz daha parlak ve kısadır, çift tellidir ve tezene gidip gelir.
  pluckOf(kind, m) {
    const key = kind + m; if (this.cache[key]) return this.cache[key]; const sr = this.ctx.sampleRate, saz = kind === 'saz', f = hzOf(m), b = saz ? .22 : .5, N = Math.max(4, Math.round(sr / f - b)), len = sr * (saz ? 1.1 : 1.9) | 0, buf = this.ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), keep = 10 ** (-3 / (f * (saz ? 1.3 : 3)));
    const raw = new Float32Array(N); let z = 0; for (let i = 0; i < N; i++) raw[i] = z += (Math.random() * 2 - 1 - z) * (saz ? .95 : .55); const mean = raw.reduce((q, v) => q + v, 0) / N, pick = Math.max(1, Math.round(N * (saz ? .09 : .22)));
    for (let i = 0; i < len; i++) d[i] = i < N ? raw[i] - mean - (raw[(i - pick + N) % N] - mean) * .8 : keep * ((1 - b) * d[i - N] + b * d[Math.max(0, i - N - 1)]);
    let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < len; i++) d[i] *= .9 / top * Math.min(1, (len - i) / 3000); return this.cache[key] = { buf, rate: f * (N + b) / sr };
  },
  string(kind, m, at, vol) {
    const c = this.ctx, { buf, rate } = this.pluckOf(kind, m), one = (t, v, cents) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = rate * 2 ** (cents / 1200); g.gain.value = v; s.connect(g).connect(this.bus); s.start(t); return [s, g]; };
    return kind === 'saz' ? [one(at, vol * .6, -5), one(at + .009, vol * .5, 6), one(at + STEP / 2, vol * .42, 2)] : [one(at, vol, 0)];
  },
  // Süren sesler: keman testere dalgası ve gövde tınısı, flüt sade bir ses ve nefes. İkisi de hafifçe titrer. Telefon hoparlöründe duyulsun diye bir oktav yukarıdan çalarlar.
  bowed(kind, m, at, until, vol) {
    const c = this.ctx, f = hzOf(m + 12), g = c.createGain(), src = [], bow = kind === 'keman', vib = c.createOscillator(), deep = c.createGain(); vib.frequency.value = bow ? 5.8 : 4.8; deep.gain.setValueAtTime(0, at); deep.gain.linearRampToValueAtTime(bow ? 16 : 9, at + .3); vib.connect(deep); src.push(vib);
    const osc = (type, k, v, to) => { const o = c.createOscillator(), q = c.createGain(); o.type = type; o.frequency.value = f * k; deep.connect(o.detune); q.gain.value = v; o.connect(q).connect(to); src.push(o); };
    if (bow) { let to = g; const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 5200; l.connect(to); to = l; for (const [F, dB] of [[480, 5], [1250, -5], [2900, 7]]) { const q = c.createBiquadFilter(); q.type = 'peaking'; q.frequency.value = F; q.Q.value = 1.2; q.gain.value = dB; q.connect(to); to = q; } osc('sawtooth', 1, .62, to); osc('sawtooth', 1.003, .3, to); }
    else { osc('sine', 1, .8, g); osc('sine', 2, .2, g); osc('sine', 3, .06, g); const n = this.noise(), q = c.createBiquadFilter(), a = c.createGain(); q.type = 'bandpass'; q.frequency.value = Math.min(9000, f * 2); q.Q.value = 1.2; a.gain.setValueAtTime(.4, at); a.gain.setTargetAtTime(.09, at + .02, .04); n.connect(q).connect(a).connect(g); src.push(n); }
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + (bow ? .06 : .035)); g.connect(this.bus); g.connect(this.echo()); for (const s of src) s.start(at);
    const stop = t => { for (const s of src) s.stop(t); }, v = { until, hold(t) { v.until = t; g.gain.cancelScheduledValues(t - STEP - .001); g.gain.setTargetAtTime(0, t, .04); stop(t + .3); }, end() { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .02); stop(t + .2); } };
    g.gain.setTargetAtTime(0, until, .04); stop(until + .3); return v;
  },
  // Yankı: altı adım sonra, her seferinde daha hafif geri gelir.
  echo() { if (this.echoIn) return this.echoIn; const c = this.ctx, d = c.createDelay(2), back = c.createGain(), wet = c.createGain(), i = c.createGain(); d.delayTime.value = STEP * 6; back.gain.value = .32; wet.gain.value = .32; i.connect(d); d.connect(back).connect(d); d.connect(wet).connect(this.bus); return this.echoIn = i; },
  // Süresi sonradan uzatılabilen kare dalga sesi: aynı nota sonraki adımda sürüyorsa kesilmez.
  neon(m, at, until, vol) {
    const c = this.ctx, f = 440 * 2 ** ((m - 69) / 12), o = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = Math.min(9000, 1400 + f * 2.4); l.Q.value = .6;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .008); o.connect(l).connect(g); g.connect(this.bus); g.connect(this.echo()); o.start(at);
    const v = { until, hold(t) { v.until = t; g.gain.cancelScheduledValues(t - STEP - .001); g.gain.setTargetAtTime(0, t, .022); o.stop(t + .2); }, end() { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .02); o.stop(t + .2); } };
    g.gain.setTargetAtTime(0, until, .022); o.stop(until + .2); return v;
  },
});

// ---- görünüş: parlak metal boru. Renk yüzeyin baktığı yönden gelir; üstü koyu yeşil, altı ışıklı limon, arada ince bir parıltı.
const RAMP = [[-1, 214, 232, 168], [-.8, 120, 150, 66], [-.55, 62, 88, 28], [-.28, 88, 116, 44], [-.13, 246, 255, 226], [.02, 186, 206, 146], [.17, 150, 178, 100], [.27, 44, 72, 8], [.4, 120, 200, 8], [.65, 172, 255, 22], [.88, 140, 226, 10], [1, 212, 255, 120]];
// Öteki renkler aynı ışıkla: koyu üst, parlak alt, açık parıltı.
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), LIGHT = [255, 255, 255], DARK = [16, 8, 24];
const rampOf = c => [[-1, mix(c, LIGHT, .6)], [-.8, mix(c, DARK, .42)], [-.55, mix(c, DARK, .68)], [-.28, mix(c, DARK, .55)], [-.13, mix(c, LIGHT, .9)], [.02, mix(mix(c, LIGHT, .5), DARK, .16)], [.17, mix(mix(c, LIGHT, .25), DARK, .25)], [.27, mix(c, DARK, .74)], [.4, mix(c, DARK, .2)], [.65, c], [.88, mix(c, DARK, .1)], [1, mix(c, LIGHT, .4)]].map(([a, q]) => [a, ...q]);
const RAMPS = Object.fromEntries(KINDS.map(k => [k, k === 'neon' ? RAMP : rampOf(INKS[k].rgb)]));
const shade = (v, RAMP) => { let i = 1; while (i < RAMP.length - 1 && RAMP[i][0] < v) i++; const a = RAMP[i - 1], b = RAMP[i], t = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); };
const chrome = (nx, ny, ramp, k = .15) => shade(clamp(ny + k * Math.sin(nx * 4.6 + .6), -1, 1), ramp);
const TURNS = 72, canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const paint = (w, h, f) => { const c = canvas(w, h), x = c.getContext('2d'), d = x.createImageData(c.width, c.height); for (let j = 0, i = 0; j < c.height; j++) for (let k = 0; k < c.width; k++, i += 4) { const q = f(k + .5, j + .5); d.data.set(q, i); } x.putImageData(d, 0, 0); return c; };
let kits = new Map();
// Boru yarıçapına ve rengine göre bir kez hazırlanan parçalar: her yön için bir kesit, uçlar için küre, ışıklar.
function tools(R, kind = 'neon') {
  const key = kind + R; if (kits.has(key)) return kits.get(key); if (kits.size > 12) kits.clear(); const ramp = RAMPS[kind], n = Math.ceil(R * 2), edge = d => clamp((1 - d) * R + .3, 0, 1) * 255;
  const strips = Array.from({ length: TURNS }, (_, i) => { const a = i / TURNS * TAU, px = -Math.sin(a), py = Math.cos(a); return paint(1, n, (_, v) => { const s = v / n * 2 - 1; return [...chrome(px * s, py * s, ramp), edge(Math.abs(s))]; }); });
  const ball = paint(n, n, (u, v) => { const nx = u / n * 2 - 1, ny = v / n * 2 - 1; return [...chrome(nx, ny, ramp, .06), edge(Math.hypot(nx, ny))]; });
  const N = 160, glow = canvas(N, N), g = glow.getContext('2d'), r = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); for (const [o, c] of [[0, '#ff18e0'], [.42, '#ff10dcf5'], [.62, '#f000d0a0'], [.82, '#a0009030'], [1, '#a0009000']]) r.addColorStop(o, c); g.fillStyle = r; g.fillRect(0, 0, N, N);
  const kit = { strips, ball, glow }; kits.set(key, kit); return kit;
}
// Karartılmış zemin: kenarlar koyu, ince ızgara, solda nota adları.
function backdrop(W, H, U) {
  const c = canvas(W, H), x = c.getContext('2d'), g = x.createRadialGradient(W / 2, H * .45, U * .2, W / 2, H * .5, Math.hypot(W, H) * .56); g.addColorStop(0, '#120a1838'); g.addColorStop(.6, '#120a1868'); g.addColorStop(1, '#0a0510c8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffffff16'; for (let i = 1; i < 8; i++) x.fillRect(W * i / 8, 0, 1, H); x.fillStyle = '#ffffff48'; for (const m of NOTES) if (m % 12 === 0) x.fillRect(0, H * heightOf(m), W, 1);
  x.textAlign = 'left'; x.textBaseline = 'middle'; for (const m of NOTES.slice(1, -1)) { x.font = `700 ${U * .02}px Rubik,system-ui,sans-serif`; x.fillStyle = m % 12 ? '#ffffff80' : '#ffffffe0'; x.fillText(noteText(m), U * .012, H * heightOf(m)); }
  return c;
}
// Yolun a noktasından sonrasını boru olarak çizer.
function pipe(x, pts, a, R, kind) {
  const K = tools(R, kind), put = p => x.drawImage(K.ball, p.x - R, p.y - R, R * 2, R * 2); if (!a && pts.length) put(pts[0]);
  for (let i = Math.max(1, a); i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], L = D(p, q); if (L < .01) continue; const t = Math.atan2(q.y - p.y, q.x - p.x), n = Math.max(1, Math.round(L / 2)), s = K.strips[Math.round((t / TAU + 1) * TURNS) % TURNS];
    // Keskin köşede kesitler açılır, arayı küre doldurur.
    if (i > 1) { const o = pts[i - 2], b = Math.atan2(p.y - o.y, p.x - o.x); if (Math.abs(Math.atan2(Math.sin(t - b), Math.cos(t - b))) > .3) put(p); }
    for (let k = 0; k < n; k++) { x.save(); x.translate(p.x + (q.x - p.x) * (k + .5) / n, p.y + (q.y - p.y) * (k + .5) / n); x.rotate(t); x.drawImage(s, -L / n / 2 - 1.2, -R, L / n + 2.4, R * 2); x.restore(); }
  }
}
const cap = (x, p, R, kind) => x.drawImage(tools(R, kind).ball, p.x - R, p.y - R, R * 2, R * 2);
const spark = (x, X, Y, r) => { x.beginPath(); x.moveTo(X - r, Y); x.quadraticCurveTo(X, Y, X, Y - r); x.quadraticCurveTo(X, Y, X + r, Y); x.quadraticCurveTo(X, Y, X, Y + r); x.quadraticCurveTo(X, Y, X - r, Y); x.fill(); };

// Çalgı düğmelerinin simgeleri, -1..1 ölçüsünde.
const line = (x, w, ...p) => { x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }, blob = (x, ...c) => { x.beginPath(); for (const [a, b, rx, ry = rx] of c) { x.moveTo(a + rx, b); x.ellipse(a, b, rx, ry, 0, 0, TAU); } x.fill(); };
const ICONS = {
  neon(x) { line(x, .2, [-.65, .3], [-.35, .3], [-.35, -.35], [0, -.35], [0, .3], [.35, .3], [.35, -.35], [.65, -.35]); },
  gitar(x, c) { x.rotate(.7); blob(x, [0, .42, .36, .32], [0, .02, .26, .24]); line(x, .15, [0, 0], [0, -.75]); line(x, .1, [-.14, -.72], [.14, -.72]); x.fillStyle = c; blob(x, [0, .18, .11]); },
  davul(x, c) { x.beginPath(); x.moveTo(-.52, -.02); x.lineTo(-.52, .42); x.ellipse(0, .42, .52, .2, 0, Math.PI, 0, true); x.lineTo(.52, -.02); x.fill(); blob(x, [0, -.02, .52, .2]); x.fillStyle = c; blob(x, [0, -.02, .4, .12]); line(x, .1, [-.62, -.66], [-.1, -.06]); line(x, .1, [.62, -.66], [.1, -.06]); },
  keman(x, c) { x.rotate(.5); blob(x, [0, .45, .3, .25], [0, .02, .24, .2]); x.fillRect(-.17, .05, .34, .4); line(x, .11, [0, 0], [0, -.75]); blob(x, [0, -.74, .1]); line(x, .08, [-.62, .5], [.5, -.12]); x.strokeStyle = c; line(x, .06, [0, .1], [0, .5]); },
  saz(x, c) { x.rotate(.75); x.beginPath(); x.moveTo(0, -.12); x.bezierCurveTo(.12, .1, .42, .3, .36, .52); x.bezierCurveTo(.3, .8, -.3, .8, -.36, .52); x.bezierCurveTo(-.42, .3, -.12, .1, 0, -.12); x.fill(); line(x, .11, [0, 0], [0, -.88]); for (const y of [-.86, -.7]) line(x, .07, [-.13, y], [.13, y]); x.strokeStyle = c; line(x, .05, [0, .15], [0, .6]); },
  flut(x, c) { x.rotate(-.65); line(x, .24, [-.72, 0], [.72, 0]); x.fillStyle = c; blob(x, [-.46, 0, .08], [-.05, 0, .06], [.16, 0, .06], [.37, 0, .06], [.56, 0, .06]); },
};

// Çimdik: başparmak ve işaret parmağının ucu birleşik. Birleşince başlar, belirgin açılınca biter. Yumruk sayılmaz.
export const pinched = ({ l, hs }, was) => D(l[4], l[8]) / hs < (was ? .44 : .28) && D(l[8], l[5]) > .3 * hs;
const curve = (a, b, c, n) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y }; }), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

Object.assign(Game.prototype, {
  sketchState() { return this.sketch_ ||= { strokes: [], time: 0, step: 0, ver: 0, kind: 'neon' }; },
  // ---- çalgı seçimi. Düğmeler üst kenarda; geniş ekranda sağ üstteki site düğmelerinin solunda, dar ekranda altında durur.
  sketchInks() { const { W, H, U } = this, bar = this.bar || { x: W * .5, y: U * .14 }, n = KINDS.length - 1, side = U * (.15 + .13 * n + .08) < bar.x, gap = U * (side ? .13 : .15), x = side ? U * .15 : (W - gap * n) / 2, y = side ? U * .085 : bar.y + gap * .62; return KINDS.map((kind, i) => ({ kind, x: x + i * gap, y, r: gap * .37, gap })); },
  sketchInkAt(p) { return this.sketchInks().find(b => D(b, p) < b.gap * .52)?.kind; },
  sketchPick(kind) {
    const S = this.sketchState(), c = this.sound?.ctx; S.kind = kind; S.named = S.time;
    if (c?.state === 'running') try { this.sound.ink(kind, kind === 'davul' ? 'snare' : 60, c.currentTime + .01, c.currentTime + .3, .2); } catch (e) { console.warn(e); }
  },
  // Kameralı oyunda da düğmeye ekrandan dokunulabilir.
  sketchTap(x, y) { const k = this.sketchInkAt({ x, y }); if (k) this.sketchPick(k); },
  // ---- çizim. path: 0..1 ölçüsünde yumuşatılmış yol; ham noktaların ortalarından geçer.
  sketchPen(s, p) {
    const { W, H } = this, q = { x: clamp(p.x / W, 0, 1), y: clamp(p.y / H, 0, 1) }, R = s.raw, last = R.at(-1); s.tip = q; if (last && Math.hypot((q.x - last.x) * W, (q.y - last.y) * H) < this.U * .008) return;
    R.push(q); if (R.length === 1) { s.path.push(q); return; } const b = R.at(-2), to = mid(b, q), from = s.path.at(-1), n = clamp(Math.ceil(Math.hypot((to.x - from.x) * W, (to.y - from.y) * H) / 6), 1, 40); s.path.push(...curve(from, b, to, n));
  },
  sketchEnd(s) { if (s.done) return; s.done = true; const p = s.path.at(-1); if (s.tip && (s.tip.x !== p.x || s.tip.y !== p.y)) s.path.push(s.tip); if (s.path.length === 1) s.path.push({ x: p.x + .0005, y: p.y }); },
  // Son çizgiler kalır: en eskisi yenisine yer açar.
  sketchNew(id) { const S = this.sketchState(), s = { id, kind: S.kind || 'neon', raw: [], path: [], inked: 0 }; S.strokes.push(s); if (S.strokes.length > MOST) { S.strokes.shift(); S.ver++; } return s; },
  sketchWipe() { const S = this.sketchState(); S.strokes = []; S.ver++; this.pens = new Map(); this.flashes = []; this.stop(); },
  sketch(dt, hands) {
    const S = this.sketchState(), pens = this.pens ||= new Map(), { U } = this, seen = new Set();
    for (const h of hands) {
      // Takip bazen aynı eli iki kez bulur; üst üste binenlerden biri sayılır.
      if (!this.touch && hands.some(o => o !== h && o.id < h.id && D(o.c, h.c) < Math.max(o.hs, h.hs) * .4)) continue;
      seen.add(h.id); const P = pens.get(h.id) || {}, on = this.touch || pinched(h, P.on), tip = mid(h.l[4], h.l[8]); pens.set(h.id, P);
      // Titreme süzülür, hızlı hareket geride kalmaz.
      const jump = P.at ? D(P.at, tip) : 0; if (!P.at || this.touch || h.tap || jump > U * .35) { if (P.at && jump > U * .35 && P.s) { this.sketchEnd(P.s); P.s = null; } P.at = tip; } else { const a = clamp(jump / (U * .035), .28, 1); P.at = { x: P.at.x + (tip.x - P.at.x) * a, y: P.at.y + (tip.y - P.at.y) * a }; }
      P.a = h.l[4]; P.b = h.l[8]; P.on = on; if (!on) P.skip = false;
      // Çalgı düğmesi: üstünde çimdik ya da dokunuş hemen, bekleyen parmak yarım saniyede seçer. Çizerken üstünden geçmek seçmez.
      const over = P.s || P.skip ? null : this.sketchInkAt(on ? P.at : h.l[8]); if (over !== P.over) { P.over = over; P.wait = 0; }
      if (over) { P.wait += dt; if (on) { this.sketchPick(over); P.skip = true; } else if (P.wait > .5 && over !== S.kind) this.sketchPick(over); }
      if (on && !P.skip) this.sketchPen(P.s ||= this.sketchNew(h.id), P.at); else if (!on && P.s) { this.sketchEnd(P.s); P.s = null; }
    }
    for (const [id, P] of pens) if (!seen.has(id)) { if (P.s) this.sketchEnd(P.s); pens.delete(id); }
    // Ekran dönünce elden kopan çizgi de biter.
    const held = new Set([...pens.values()].map(P => P.s)); for (const s of S.strokes) if (!s.done && !held.has(s)) this.sketchEnd(s);
    this.sketchPlay(dt);
  },
  // ---- tarama. Sesler saatinden biraz önce sıraya konur; kare hızı düşse de ritim kaymaz.
  sketchPlay(dt) {
    const S = this.sketchState(), c = this.sound?.ctx, live = c?.state === 'running', F = this.flashes ||= []; S.time += dt;
    if (live) { const b = c.currentTime - S.time; if (S.base == null || Math.abs(b - S.base) > .05) S.base = b; }
    if (S.time - S.step * STEP > LOOP) S.step = Math.floor(S.time / STEP);
    while (S.step * STEP < S.time + AHEAD) {
      const k = S.step % STEPS, when = S.step * STEP, on = new Map(); for (const s of S.strokes) { const kind = s.kind || 'neon'; for (const n of notesAt(s.path, k)) { const m = kind === 'davul' ? drumAt(n) : n; on.set(kind + m, [kind, m]); } }
      for (const s of S.strokes) if (s.path.some(p => p.x >= k / STEPS && p.x <= (k + 1) / STEPS) || crossings(s.path, (k + .5) / STEPS).length) F.push({ s, k, at: when });
      if (live && when > S.time - STEP * .6) try { this.sketchSound([...on], Math.max(c.currentTime, S.base + when), S.base + when + STEP); } catch (e) { console.warn(e); }
      S.step++;
    }
    this.flashes = F.filter(f => S.time - f.at < .6);
  },
  sketchSound(list, at, until) {
    const V = (this.voices ||= {}).neon ||= { on: new Map(), end() { for (const v of this.on.values()) v.end(); } }, vol = .24 / Math.max(1, list.length / 3);
    for (const [key, v] of V.on) if (v.until < at - 2) V.on.delete(key);
    for (const [key, [kind, m]] of list) { const v = V.on.get(key); if (v && Math.abs(v.until - until + STEP) < .03 && at < v.until + .004) v.hold(until); else V.on.set(key, this.sound.ink(kind, m, at, until, vol)); }
  },
  // ---- görünüm
  sketchDraw(x, dt) {
    const S = this.sketchState(), { U, W, H } = this, v = this.view || {}, R = Math.max(5, Math.round(U * .014)), px = p => ({ x: p.x * W, y: p.y * H }), at = S.time % LOOP / LOOP, X = at * W;
    v.dark ||= backdrop(W, H, U); x.drawImage(v.dark, 0, 0);
    // Biten kısımlar bir kez çizilip saklanır; her karede yalnızca yeni parça eklenir.
    if (!v.ink || v.ver !== S.ver) { v.ink = canvas(W, H); v.halo = canvas(W / 8, H / 8); v.ver = S.ver; for (const s of S.strokes) { s.inked = 0; s.capped = false; } }
    const ink = v.ink.getContext('2d'), halo = v.halo.getContext('2d');
    for (const s of S.strokes) if (s.inked < s.path.length || s.done && !s.capped) {
      const from = Math.max(0, s.inked - 1), pts = s.path.slice(Math.max(0, from - 1)).map(px), skip = from ? 1 : 0;
      halo.strokeStyle = s.kind && s.kind !== 'neon' ? css(s.kind) : '#b4ff3c'; halo.lineCap = halo.lineJoin = 'round'; halo.lineWidth = R * 3 / 8; halo.beginPath(); pts.forEach((p, i) => i ? halo.lineTo(p.x / 8, p.y / 8) : halo.moveTo(p.x / 8, p.y / 8)); if (pts.length === 1) halo.lineTo(pts[0].x / 8 + .01, pts[0].y / 8); halo.stroke();
      pipe(ink, pts, s.inked ? skip + 1 : 0, R, s.kind); s.inked = s.path.length; if (s.done) { cap(ink, pts.at(-1), R, s.kind); s.capped = true; }
    }
    x.save(); x.globalAlpha = .36; x.imageSmoothingEnabled = true; x.drawImage(v.halo, 0, 0, W, H); x.globalAlpha = 1; x.drawImage(v.ink, 0, 0);
    for (const s of S.strokes) if (!s.done && s.path.length) { const a = px(s.path.at(-1)), b = px(s.tip); pipe(x, [a, b], 1, R, s.kind); cap(x, b, R, s.kind); }
    // Çalan adım beyaza parlar ve söner.
    x.lineCap = x.lineJoin = 'round'; for (const f of this.flashes || []) { const age = S.time - f.at; if (age < 0) continue; const k = 1 - age / .6, w = W / STEPS; x.save(); x.beginPath(); x.rect(f.k * w, 0, w, H); x.clip(); x.beginPath(); f.s.path.forEach((p, i) => i ? x.lineTo(p.x * W, p.y * H) : x.moveTo(p.x * W, p.y * H)); for (const [c, q, a] of [['#ff7af0', 2.5, .4], ['#ffe6fb', 1.75, .95]]) { x.globalAlpha = a * k; x.strokeStyle = c; x.lineWidth = R * q; x.stroke(); } x.restore(); }
    // Tarama çizgisi ve değdiği yerler.
    for (const [w, a] of [[.03, .1], [.014, .22], [.0045, 1]]) { x.globalAlpha = a; x.fillStyle = '#ff2fe6'; x.fillRect(X - U * w / 2, 0, U * w, H); } x.globalAlpha = .8; x.fillStyle = '#ffd0fa'; x.fillRect(X - .5, 0, 1, H); x.globalAlpha = 1;
    const G = tools(R).glow, beat = 1 - S.time % STEP / STEP, stars = this.stars_ ||= [];
    for (const s of S.strokes) for (const y of crossings(s.path, at)) {
      const Y = y * H, r = U * (.062 + .012 * beat); x.drawImage(G, X - r, Y - r, r * 2, r * 2); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, U * .012, 0, TAU); x.fill(); x.fillStyle = '#6d6480'; x.beginPath(); x.arc(X, Y, U * .0085, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - U * .001, Y - U * .001, U * .0055, 0, TAU); x.fill();
      if (Math.random() < dt * 26 && stars.length < 90) stars.push({ x: X - Math.random() * U * .03, y: Y + (Math.random() - .5) * U * .05, vx: -U * .05 * Math.random(), vy: (Math.random() - .5) * U * .07, r: U * (.005 + Math.random() * .009), age: 0, life: .4 + Math.random() * .6 });
    }
    this.stars_ = stars.filter(p => (p.age += dt) < p.life); x.fillStyle = '#fff'; for (const p of this.stars_) { x.globalAlpha = 1 - p.age / p.life; spark(x, p.x + p.vx * p.age, p.y + p.vy * p.age, p.r); } x.globalAlpha = 1;
    this.sketchBar(x);
    // Parmak uçları: açıkken içi boş, çizerken dolu kare; yanında o anki nota.
    for (const P of this.pens?.values() || []) {
      const q = U * .014; x.lineWidth = Math.max(1.5, U * .003); if (!this.touch) for (const p of [P.a, P.b]) { x.strokeStyle = '#fffbe0'; x.fillStyle = css(S.kind || 'neon'); if (P.on) x.fillRect(p.x - q / 2, p.y - q / 2, q, q); else x.strokeRect(p.x - q / 2, p.y - q / 2, q, q); }
      if (P.on && P.at && !P.skip && S.kind !== 'davul') { const t = noteText(pitchAt(P.at.y / H)), h = U * .032, w = h * (.7 + t.length * .5), side = P.at.x > W * .85 ? -1 : 1, cx = P.at.x + side * U * .055, cy = P.at.y - U * .035; x.fillStyle = '#120a18d8'; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill(); x.font = `700 ${h * .62}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(t, cx, cy + h * .04); }
    }
    x.restore();
  },
  // Çalgı düğmeleri. Seçili olan büyür ve beyaz halka alır, adı altında yazar.
  sketchBar(x) {
    const S = this.sketchState(), B = this.sketchInks(), { U } = this, a = B[0], z = B.at(-1), pad = a.gap * .56; x.save(); x.fillStyle = '#120a18a8'; x.beginPath(); x.roundRect(a.x - pad, a.y - pad, z.x - a.x + pad * 2, pad * 2, pad); x.fill();
    for (const b of B) {
      const mine = b.kind === (S.kind || 'neon'), r = b.r * (mine ? 1.14 : 1), c = css(b.kind); x.save(); x.translate(b.x, b.y); x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); if (mine) { x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.beginPath(); x.arc(0, 0, r + U * .007, 0, TAU); x.stroke(); }
      const w = Math.max(0, ...[...this.pens?.values() || []].filter(P => P.over === b.kind && !P.on).map(P => P.wait)); if (w && !mine) { x.strokeStyle = '#fff'; x.lineWidth = U * .01; x.beginPath(); x.arc(0, 0, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, w * 2)); x.stroke(); }
      x.scale(r * .86, r * .86); x.fillStyle = x.strokeStyle = '#1a1026'; x.lineCap = x.lineJoin = 'round'; ICONS[b.kind](x, c); x.restore();
      if (mine) { const h = U * .042, t = T.inks[b.kind]; x.font = `700 ${h * .66}px Rubik,system-ui,sans-serif`; const q = x.measureText(t).width + h * .8, y = b.y + pad + h * .72; x.fillStyle = '#120a18c8'; x.beginPath(); x.roundRect(b.x - q / 2, y - h / 2, q, h, h / 2); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, b.x, y + h * .04); }
    }
    x.restore();
  },
});
