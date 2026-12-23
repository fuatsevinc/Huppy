// Havada çizilen teller: titreşim, kıvılcım ve ses.
const TAU = Math.PI * 2, GLOW = [[196, 110, 255], [70, 225, 255], [214, 255, 70], [255, 120, 190], [255, 180, 60]];
// La minör pentatonik; kısa tel tiz, uzun tel pes.
const NOTES = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 29, 31].map(n => 110 * 2 ** (n / 12));

export class Sound {
  constructor() { const A = window.AudioContext || window.webkitAudioContext; this.ctx = new A(); this.bus = this.ctx.createGain(); this.bus.gain.value = .5; const press = this.ctx.createDynamicsCompressor(); press.threshold.value = -10; press.ratio.value = 12; this.bus.connect(press); this.out = this.limit(press); this.out.connect(this.ctx.destination); this.cache = {}; }
  // Üst üste binen sesler cızırdamasın: 0,7'ye kadar olduğu gibi geçer, üstü yumuşakça 1'in altında kalır. Eğri -2 ile 2 arasını kapsar.
  limit(from) { const half = this.ctx.createGain(), s = this.ctx.createWaveShaper(), n = 2049; half.gain.value = .5; s.curve = Float32Array.from({ length: n }, (_, i) => { const v = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(v); return a < .7 ? v : Math.sign(v) * (.7 + .28 * Math.tanh((a - .7) / .28)); }); from.connect(half).connect(s); return s; }
  mute(on) { this.bus.gain.value = on ? 0 : .5; }
  // Ses askıdaysa (telefon araması, dokunuşsuz açılış) kısa süre açılmasını bekler; açılmazsa false döner.
  async awake() { if (this.ctx.state !== 'running') await Promise.race([this.ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 500))]); return this.ctx.state === 'running'; }
  // Kayıt için mikrofonla tel sesini tek kanalda birleştirir. Oyun sessizken de ses akar, yoksa iPhone boş video verir.
  mix(micTracks) { const d = this.ctx.createMediaStreamDestination(), idle = this.ctx.createConstantSource(); idle.offset.value = 0; idle.connect(d); idle.start(); this.out.connect(d); let m; if (micTracks.length) { m = this.ctx.createMediaStreamSource(new MediaStream(micTracks)); m.connect(d); } return { tracks: d.stream.getAudioTracks(), end: () => { idle.stop(); this.out.disconnect(d); m?.disconnect(); } }; }
  buffer(k) {
    if (this.cache[k]) return this.cache[k];
    const sr = this.ctx.sampleRate, n = sr * 1.8 | 0, b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.round(sr / NOTES[k]);
    for (let i = 0; i < n; i++) d[i] = i < p ? Math.random() * 2 - 1 : (d[i - p] + d[i - p + (i > p ? -1 : 0)]) * .4985;
    for (let i = 1; i < n; i++) d[i] = d[i - 1] * .35 + d[i] * .65 * Math.min(1, (n - i) / 4000);
    return this.cache[k] = b;
  }
  // Oyun sesleri: [başlangıç Hz, bitiş Hz, süre, dalga, gürültü payı]
  fx(name, k = 1) {
    const F = { tick: [[520, 520, .12, 'square', 0]], go: [[880, 880, .35, 'square', 0]], catch: [[520, 900, .12, 'triangle', 0]], star: [[660, 660, .1, 'triangle', 0], [880, 880, .1, 'triangle', 0], [1320, 1320, .22, 'triangle', 0]], pop: [[900 * k, 180 * k, .09, 'sine', .8]], slice: [[1800, 500, .13, 'sine', .7]], boom: [[130, 35, .6, 'sawtooth', 1]], bounce: [[230, 420, .13, 'sine', 0]], level: [[660, 660, .09, 'triangle', 0], [990, 990, .2, 'triangle', 0]], cheer: [[523, 523, .12, 'triangle', 0], [659, 659, .12, 'triangle', 0], [784, 784, .12, 'triangle', 0], [1047, 1047, .2, 'triangle', 0], [784, 784, .1, 'triangle', 0], [1047, 1047, .5, 'triangle', 0]], miss: [[300, 120, .3, 'triangle', 0]], end: [[523, 523, .15, 'triangle', 0], [659, 659, .15, 'triangle', 0], [784, 784, .45, 'triangle', 0]] }[name];
    const c = this.ctx, q = name === 'pop' ? 1 : k; let t = c.currentTime;   // k: perde çarpanı
    for (const [a, b, d, type, noise] of F) {
      const env = v => { const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); g.connect(this.bus); return g; };
      const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(a * q, t); o.frequency.exponentialRampToValueAtTime(b * q, t + d); o.connect(env(type === 'square' ? .2 : .72)); o.start(t); o.stop(t + d);
      if (noise) { if (!this.hiss) { this.hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const z = this.hiss.getChannelData(0); for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = this.hiss; s.connect(env(noise * .45)); s.start(t); s.stop(t + d); }
      t += d * .8;
    }
  }
  pluck(rel, vol) { const k = Math.round((1 - Math.min(1, rel)) * (NOTES.length - 1)), s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buffer(k); g.gain.value = vol; s.connect(g).connect(this.bus); s.start(); }
}

const side = (a, b, p) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
export const lineDist = (s, p) => { const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = Math.min(1, Math.max(0, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - s.a.x - t * dx, p.y - s.a.y - t * dy); };

export class Strings {
  constructor(U, diag, sound) { this.U = U; this.diag = diag; this.sound = sound; this.list = []; this.sparks = []; this.n = 0; }
  add(a, b) { if (this.list.length >= 14) this.list.shift(); const s = { string: true, a: { ...a }, b: { ...b }, amp: 0, at: .5, t0: 0, hue: GLOW[this.n++ % GLOW.length], css: null, color: null, colorT: null, scaleTo: 1, cool: 0 }; this.list.push(s); return s; }
  end(p) { let best = null, bd = this.U * .075; for (const s of this.list) for (const k of ['a', 'b']) { const d = Math.hypot(s[k].x - p.x, s[k].y - p.y); if (d < bd) { bd = d; best = { s, k }; } } return best; }
  // Parmak ucu bir kareden diğerine telin öbür yanına geçtiyse tel çalınır.
  touch(p0, p1, now) {
    for (const s of this.list) {
      const u = side(s.a, s.b, p0), v = side(s.a, s.b, p1), w = side(p0, p1, s.a), z = side(p0, p1, s.b);
      if (now < s.cool || u * v >= 0 || w * z >= 0) continue;
      const t = w / (w - z), speed = Math.min(1, Math.hypot(p1.x - p0.x, p1.y - p0.y) / (this.U * .12)); this.pluck(s, t, .35 + .65 * speed, now);
    }
  }
  pluck(s, t, force, now) {
    s.at = t; s.amp = Math.min(1, s.amp * .5 + force); s.t0 = now; s.cool = now + 90; const x = s.a.x + (s.b.x - s.a.x) * t, y = s.a.y + (s.b.y - s.a.y) * t, c = s.css || s.hue;
    for (let i = 0; i < 12 + 26 * force; i++) { const a = Math.random() * TAU, v = this.U * (.15 + Math.random() * .75) * force; this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - this.U * .15, life: .35 + Math.random() * .6, age: 0, c }); }
    if (this.sparks.length > 240) this.sparks.splice(0, this.sparks.length - 240);
    this.sound?.pluck(Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) / this.diag / .75, .3 + .5 * force);
  }
  draw(x, now, dt, active) {
    const U = this.U; x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    for (const s of this.list) {
      s.amp *= Math.exp(-dt * 2.1); if (s.amp < .012) s.amp = 0;
      const { a, b } = s, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, k = s.scaleTo, T = (now - s.t0) / 1000, c = s.css || s.hue;
      const path = (ph, m) => { x.beginPath(); for (let i = 0; i <= 28; i++) { const t = i / 28, peak = t < s.at ? t / Math.max(s.at, .05) : (1 - t) / Math.max(1 - s.at, .05), env = Math.sin(Math.min(1, peak) * Math.PI / 2); const o = s.amp * U * .05 * m * env * (Math.sin(T * 46 + ph) + .45 * Math.sin(T * 71 + ph * 2 + t * 9)); const X = a.x + dx * t + nx * o, Y = a.y + dy * t + ny * o; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } };
      const lit = Math.min(1, s.amp * 1.6), base = s.css || [235 + s.hue[0] * .08, 235 + s.hue[1] * .08, 235 + s.hue[2] * .08].map(v => Math.min(255, v)), rgba = (q, al) => `rgba(${q.map(v => v | 0)},${al})`;
      if (lit || s === active || s.css) { x.globalCompositeOperation = 'lighter'; const g = Math.max(lit, s === active ? .45 : s.css ? .3 : 0); path(0, 1); x.strokeStyle = rgba(c, .13 * g); x.lineWidth = U * .05 * k; x.stroke(); x.strokeStyle = rgba(c, .28 * g); x.lineWidth = U * .022 * k; x.stroke(); if (lit) for (let j = 0; j < 4; j++) { path(j * 1.7, 1.25); x.strokeStyle = rgba(c, .5 * lit); x.lineWidth = U * .003 * k; x.stroke(); } x.globalCompositeOperation = 'source-over'; }
      path(0, 1); x.strokeStyle = rgba(lit > .1 && !s.css ? c.map(v => v + (255 - v) * .55) : base, .95); x.lineWidth = U * .0055 * k; x.stroke();
      // Cetvel çentikleri ve uç halkaları.
      const step = U * .035; x.strokeStyle = rgba(base, .7); x.lineWidth = Math.max(1, U * .0022); x.beginPath(); for (let d = step, i = 1; d < L; d += step, i++) { const h = U * (i % 5 ? .008 : .015), X = a.x + dx * d / L, Y = a.y + dy * d / L; x.moveTo(X, Y); x.lineTo(X - nx * h, Y - ny * h); } x.stroke();
      for (const e of [a, b]) { x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.beginPath(); x.moveTo(e.x + nx * U * .02, e.y + ny * U * .02); x.lineTo(e.x - nx * U * .02, e.y - ny * U * .02); x.stroke(); x.beginPath(); x.arc(e.x, e.y, U * .009, 0, TAU); x.stroke(); }
    }
    x.globalCompositeOperation = 'lighter';
    this.sparks = this.sparks.filter(p => { p.age += dt; if (p.age > p.life) return false; p.vy += U * 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = 1 - p.age / p.life; x.strokeStyle = `rgba(${p.c.map(v => v + (255 - v) * .5 | 0)},${f})`; x.lineWidth = U * .005; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); x.stroke(); return true; });
    x.restore();
  }
}
