// Müzik çiz: iki parmağını birleştiren oyuncu havaya parlak bir boru çizer. Işıklı bir çizgi alanı soldan sağa tarar,
// boruya değdiği yerin yüksekliği notayı verir. Çizim durdukça ezgi döner, her yeni çizgi ona katılır.
// Çizilenler ekran oranıyla (0..1) saklanır; ekran dönünce aynı ezgi sürer.
import { T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES } from './games.js';
import { Sound } from './strings.js';
import './more.js';
import './sketch-trip.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// bare: el iskeleti çizilmez, parmak uçlarını oyun kendisi gösterir.
GAMES.splice(GAMES.findIndex(g => g.id === 'drums'), 0, { id: 'sketch', icon: 'çizgi', free: true, fingers: true, music: true, bare: true, modes: [{ id: 'serbest' }, { id: 'yolculuk', how: 'sketchTrip', def: { free: false, lives: 0, goal: false, calm: true, away: 12 } }] });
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

Object.assign(Sound.prototype, {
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
const shade = v => { let i = 1; while (i < RAMP.length - 1 && RAMP[i][0] < v) i++; const a = RAMP[i - 1], b = RAMP[i], t = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); };
const chrome = (nx, ny, k = .15) => shade(clamp(ny + k * Math.sin(nx * 4.6 + .6), -1, 1));
const TURNS = 72, canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const paint = (w, h, f) => { const c = canvas(w, h), x = c.getContext('2d'), d = x.createImageData(c.width, c.height); for (let j = 0, i = 0; j < c.height; j++) for (let k = 0; k < c.width; k++, i += 4) { const q = f(k + .5, j + .5); d.data.set(q, i); } x.putImageData(d, 0, 0); return c; };
let kit = null;
// Boru yarıçapına göre bir kez hazırlanan parçalar: her yön için bir kesit, uçlar için küre, ışıklar.
function tools(R) {
  if (kit?.R === R) return kit; const n = Math.ceil(R * 2), edge = d => clamp((1 - d) * R + .3, 0, 1) * 255;
  const strips = Array.from({ length: TURNS }, (_, i) => { const a = i / TURNS * TAU, px = -Math.sin(a), py = Math.cos(a); return paint(1, n, (_, v) => { const s = v / n * 2 - 1; return [...chrome(px * s, py * s), edge(Math.abs(s))]; }); });
  const ball = paint(n, n, (u, v) => { const nx = u / n * 2 - 1, ny = v / n * 2 - 1; return [...chrome(nx, ny, .06), edge(Math.hypot(nx, ny))]; });
  const N = 160, glow = canvas(N, N), g = glow.getContext('2d'), r = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); for (const [o, c] of [[0, '#ff18e0'], [.42, '#ff10dcf5'], [.62, '#f000d0a0'], [.82, '#a0009030'], [1, '#a0009000']]) r.addColorStop(o, c); g.fillStyle = r; g.fillRect(0, 0, N, N);
  return kit = { R, strips, ball, glow };
}
// Karartılmış zemin: kenarlar koyu, ince ızgara, solda nota adları.
function backdrop(W, H, U, fon) {
  const c = canvas(W, H), x = c.getContext('2d'), g = x.createRadialGradient(W / 2, H * .45, U * .2, W / 2, H * .5, Math.hypot(W, H) * .56); g.addColorStop(0, '#120a1838'); g.addColorStop(.6, '#120a1868'); g.addColorStop(1, '#0a0510c8'); x.fillStyle = g; if (!fon) x.fillRect(0, 0, W, H);   // manzaranın ortası zaten koyudur
  x.fillStyle = '#ffffff16'; for (let i = 1; i < 8; i++) x.fillRect(W * i / 8, 0, 1, H); x.fillStyle = '#ffffff48'; for (const m of NOTES) if (m % 12 === 0) x.fillRect(0, H * heightOf(m), W, 1);
  x.textAlign = 'left'; x.textBaseline = 'middle'; for (const m of NOTES.slice(1, -1)) { x.font = `700 ${U * .02}px Rubik,system-ui,sans-serif`; x.fillStyle = m % 12 ? '#ffffff80' : '#ffffffe0'; x.fillText(noteText(m), U * .012, H * heightOf(m)); }
  return c;
}
// Yolun a noktasından sonrasını boru olarak çizer.
function pipe(x, pts, a, R) {
  const K = tools(R), put = p => x.drawImage(K.ball, p.x - R, p.y - R, R * 2, R * 2); if (!a && pts.length) put(pts[0]);
  for (let i = Math.max(1, a); i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], L = D(p, q); if (L < .01) continue; const t = Math.atan2(q.y - p.y, q.x - p.x), n = Math.max(1, Math.round(L / 2)), s = K.strips[Math.round((t / TAU + 1) * TURNS) % TURNS];
    // Keskin köşede kesitler açılır, arayı küre doldurur.
    if (i > 1) { const o = pts[i - 2], b = Math.atan2(p.y - o.y, p.x - o.x); if (Math.abs(Math.atan2(Math.sin(t - b), Math.cos(t - b))) > .3) put(p); }
    for (let k = 0; k < n; k++) { x.save(); x.translate(p.x + (q.x - p.x) * (k + .5) / n, p.y + (q.y - p.y) * (k + .5) / n); x.rotate(t); x.drawImage(s, -L / n / 2 - 1.2, -R, L / n + 2.4, R * 2); x.restore(); }
  }
}
export function pipeDraw(x, pts, R) { pipe(x, pts, 0, R); cap(x, pts.at(-1), R); }
const cap = (x, p, R) => x.drawImage(tools(R).ball, p.x - R, p.y - R, R * 2, R * 2);
const spark = (x, X, Y, r) => { x.beginPath(); x.moveTo(X - r, Y); x.quadraticCurveTo(X, Y, X, Y - r); x.quadraticCurveTo(X, Y, X + r, Y); x.quadraticCurveTo(X, Y, X, Y + r); x.quadraticCurveTo(X, Y, X - r, Y); x.fill(); };

// Çimdik: başparmak ve işaret parmağının ucu birleşik. Birleşince başlar, belirgin açılınca biter. Yumruk sayılmaz.
export const pinched = ({ l, hs }, was) => D(l[4], l[8]) / hs < (was ? .44 : .28) && D(l[8], l[5]) > .3 * hs;
const curve = (a, b, c, n) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y }; }), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

Object.assign(Game.prototype, {
  sketchState() { return this.sketch_ ||= { strokes: [], time: 0, step: 0, ver: 0 }; },
  // ---- çizim. path: 0..1 ölçüsünde yumuşatılmış yol; ham noktaların ortalarından geçer.
  sketchPen(s, p) {
    const { W, H } = this, q = { x: clamp(p.x / W, 0, 1), y: clamp(p.y / H, 0, 1) }, R = s.raw, last = R.at(-1); s.tip = q; if (last && Math.hypot((q.x - last.x) * W, (q.y - last.y) * H) < this.U * .008) return;
    R.push(q); if (R.length === 1) { s.path.push(q); return; } const b = R.at(-2), to = mid(b, q), from = s.path.at(-1), n = clamp(Math.ceil(Math.hypot((to.x - from.x) * W, (to.y - from.y) * H) / 6), 1, 40); s.path.push(...curve(from, b, to, n));
  },
  sketchEnd(s) { if (s.done) return; s.done = true; const p = s.path.at(-1); if (s.tip && (s.tip.x !== p.x || s.tip.y !== p.y)) s.path.push(s.tip); if (s.path.length === 1) s.path.push({ x: p.x + .0005, y: p.y }); },
  // Son çizgiler kalır: en eskisi yenisine yer açar.
  sketchNew(id) { const S = this.sketchState(), s = { id, raw: [], path: [], inked: 0 }; S.strokes.push(s); if (S.strokes.length > (S.trip?.P?.K.pens || MOST)) { S.strokes.shift(); S.ver++; } return s; },
  sketchWipe() { const S = this.sketchState(); S.strokes = []; S.ver++; this.pens = new Map(); this.flashes = []; this.stop(); },
  sketch(dt, hands) {
    const S = this.sketchState(), pens = this.pens ||= new Map(), { U } = this, seen = new Set(), trip = this.skOn(), idle = trip && (!S.trip || S.trip.phase === 'harita' || S.trip.phase === 'son' || S.trip.fresh > 0);
    for (const h of hands) {
      // Takip bazen aynı eli iki kez bulur; üst üste binenlerden biri sayılır.
      if (!this.touch && hands.some(o => o !== h && o.id < h.id && D(o.c, h.c) < Math.max(o.hs, h.hs) * .4)) continue;
      seen.add(h.id); const P = pens.get(h.id) || {}, on = this.touch || pinched(h, P.on), tip = mid(h.l[4], h.l[8]); pens.set(h.id, P);
      // Titreme süzülür, hızlı hareket geride kalmaz.
      const jump = P.at ? D(P.at, tip) : 0; if (!P.at || this.touch || h.tap || jump > U * .35) { if (P.at && jump > U * .35 && P.s) { this.sketchEnd(P.s); P.s = null; } P.at = tip; } else { const a = clamp(jump / (U * .035), .28, 1); P.at = { x: P.at.x + (tip.x - P.at.x) * a, y: P.at.y + (tip.y - P.at.y) * a }; }
      P.a = h.l[4]; P.b = h.l[8]; P.on = on; if (!on) P.wait = false; if (on && !idle && !P.wait) this.sketchPen(P.s ||= this.sketchNew(h.id), P.at); else if (P.s) { this.sketchEnd(P.s); P.s = null; }
    }
    for (const [id, P] of pens) if (!seen.has(id)) { if (P.s) this.sketchEnd(P.s); pens.delete(id); }
    // Ekran dönünce elden kopan çizgi de biter.
    const held = new Set([...pens.values()].map(P => P.s)); for (const s of S.strokes) if (!s.done && !held.has(s)) this.sketchEnd(s);
    if (trip) this.skStep(dt, [...pens].map(([, P]) => ({ ...P.at, tap: P.on })));
    else this.sketchPlay(dt);
  },
  // ---- tarama. Sesler saatinden biraz önce sıraya konur; kare hızı düşse de ritim kaymaz.
  sketchPlay(dt) {
    const S = this.sketchState(), c = this.sound?.ctx, live = c?.state === 'running', F = this.flashes ||= []; S.time += dt;
    if (live) { const b = c.currentTime - S.time; if (S.base == null || Math.abs(b - S.base) > .05) S.base = b; }
    if (S.time - S.step * STEP > LOOP) S.step = Math.floor(S.time / STEP);
    while (S.step * STEP < S.time + AHEAD) {
      const k = S.step % STEPS, when = S.step * STEP, on = new Map(); for (const s of S.strokes) for (const m of notesAt(s.path, k)) on.set(m, (on.get(m) || 0) + 1);
      for (const s of S.strokes) if (s.path.some(p => p.x >= k / STEPS && p.x <= (k + 1) / STEPS) || crossings(s.path, (k + .5) / STEPS).length) F.push({ s, k, at: when });
      if (live && when > S.time - STEP * .6) try { this.sketchSound([...on.keys()], Math.max(c.currentTime, S.base + when), S.base + when + STEP); } catch (e) { console.warn(e); }
      S.step++;
    }
    this.flashes = F.filter(f => S.time - f.at < .6);
  },
  sketchSound(list, at, until) {
    const V = (this.voices ||= {}).neon ||= { on: new Map(), end() { for (const v of this.on.values()) v.end(); } }, vol = .15 / Math.max(1, list.length / 3);
    for (const [m, v] of V.on) if (v.until < at - .03) V.on.delete(m);
    for (const m of list) { const v = V.on.get(m); if (v && Math.abs(v.until - until + STEP) < .03 && at < v.until + .004) v.hold(until); else V.on.set(m, this.sound.neon(m, at, until, vol)); }
  },
  // ---- görünüm
  sketchDraw(x, dt) {
    if (this.skOn()) { this.skDraw(x, dt); return; }
    const S = this.sketchState(), { U, W, H } = this, v = this.view || {}, R = Math.max(5, Math.round(U * .014)), px = p => ({ x: p.x * W, y: p.y * H }), at = S.time % LOOP / LOOP, X = at * W;
    if (!v.dark || v.lit !== !!v.fon) v.dark = backdrop(W, H, U, v.lit = !!v.fon); x.drawImage(v.dark, 0, 0);
    // Biten kısımlar bir kez çizilip saklanır; her karede yalnızca yeni parça eklenir.
    if (!v.ink || v.ver !== S.ver) { v.ink = canvas(W, H); v.halo = canvas(W / 8, H / 8); v.ver = S.ver; for (const s of S.strokes) { s.inked = 0; s.capped = false; } }
    const ink = v.ink.getContext('2d'), halo = v.halo.getContext('2d');
    for (const s of S.strokes) if (s.inked < s.path.length || s.done && !s.capped) {
      const from = Math.max(0, s.inked - 1), pts = s.path.slice(Math.max(0, from - 1)).map(px), skip = from ? 1 : 0;
      halo.strokeStyle = '#b4ff3c'; halo.lineCap = halo.lineJoin = 'round'; halo.lineWidth = R * 3 / 8; halo.beginPath(); pts.forEach((p, i) => i ? halo.lineTo(p.x / 8, p.y / 8) : halo.moveTo(p.x / 8, p.y / 8)); if (pts.length === 1) halo.lineTo(pts[0].x / 8 + .01, pts[0].y / 8); halo.stroke();
      pipe(ink, pts, s.inked ? skip + 1 : 0, R); s.inked = s.path.length; if (s.done) { cap(ink, pts.at(-1), R); s.capped = true; }
    }
    x.save(); x.globalAlpha = .36; x.imageSmoothingEnabled = true; x.drawImage(v.halo, 0, 0, W, H); x.globalAlpha = 1; x.drawImage(v.ink, 0, 0);
    for (const s of S.strokes) if (!s.done && s.path.length) { const a = px(s.path.at(-1)), b = px(s.tip); pipe(x, [a, b], 1, R); cap(x, b, R); }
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
    // Parmak uçları: açıkken içi boş, çizerken dolu kare; yanında o anki nota.
    for (const P of this.pens?.values() || []) {
      const q = U * .014; x.lineWidth = Math.max(1.5, U * .003); if (!this.touch) for (const p of [P.a, P.b]) { x.strokeStyle = '#fffbe0'; x.fillStyle = '#c8ff3c'; if (P.on) x.fillRect(p.x - q / 2, p.y - q / 2, q, q); else x.strokeRect(p.x - q / 2, p.y - q / 2, q, q); }
      if (P.on && P.at) { const t = noteText(pitchAt(P.at.y / H)), h = U * .032, w = h * (.7 + t.length * .5), side = P.at.x > W * .85 ? -1 : 1, cx = P.at.x + side * U * .055, cy = P.at.y - U * .035; x.fillStyle = '#120a18d8'; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill(); x.font = `700 ${h * .62}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e8ffb0'; x.fillText(t, cx, cy + h * .04); }
    }
    x.restore();
  },
});
