// Çalgılar ve ikinci oyun paketi. Her kip Game sınıfına aynı adlı bir yöntem (kural) ve adı "Draw" ile biten bir yöntem (çizim) ekler.
import { GAMES, Game, SPRITES, sprite, sticker, drawBall } from './games.js';
import { Sound } from './strings.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', TIPS = [4, 8, 12, 16, 20], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };

GAMES.splice(GAMES.findIndex(g => g.id === 'free') + 1, 0,
  { id: 'drums', music: true, icon: 'davul', free: true, tips: true },
  { id: 'piano', music: true, icon: 'piyano', free: true, tips: true, fingers: true },
  { id: 'wave', music: true, icon: 'dalga', free: true, fingers: true });
GAMES.push(
  { id: 'simon', icon: 'renkler', lives: 3, tips: true },
  { id: 'mole', icon: 'köstebek', time: 45, tips: true },
  { id: 'pong', icon: 'raket', lives: 3 },
  { id: 'rps', icon: 'makas', lives: 3, fingers: true });

// ---- sesler
Object.assign(Sound.prototype, {
  noise() { if (!this.hiss) { this.hiss = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate); const q = this.hiss.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const s = this.ctx.createBufferSource(); s.buffer = this.hiss; s.loop = true; return s; },
  env(v, d, wait = 0) { const c = this.ctx, g = c.createGain(), t = c.currentTime + wait; g.gain.setValueAtTime(Math.max(.002, v), t); g.gain.exponentialRampToValueAtTime(.001, t + d); g.connect(this.bus); return g; },
  // kit: bateri sürümü. wait: kaç saniye sonra çalacağı.
  drum(name, vol, kit = 'rock', wait = 0) {
    const c = this.ctx, t = c.currentTime + wait, tone = (a, b, d, v, type = 'sine') => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d * .6); o.connect(this.env(v * vol, d, wait)); o.start(t); o.stop(t + d); };
    const hiss = (type, f, d, v) => { const s = this.noise(), q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; s.connect(q); q.connect(this.env(v * vol, d, wait)); s.start(t, Math.random() * .5); s.stop(t + d); };
    const K = {
      elektronik: { kick() { tone(150, 34, .75, 1.4); }, snare() { hiss('bandpass', 1500, .22, 1.3); hiss('highpass', 3000, .12, .5); tone(330, 180, .08, .4, 'square'); }, hat() { hiss('highpass', 9500, .05, .7); }, crash() { hiss('highpass', 6000, .9, .5); tone(1900, 300, .5, .12, 'sawtooth'); }, ride() { tone(1400, 1390, .18, .2, 'square'); tone(2100, 2090, .12, .12, 'square'); }, tom1() { tone(420, 120, .35, .7, 'triangle'); }, tom2() { tone(300, 80, .4, .8, 'triangle'); }, floor() { tone(900, 60, .5, .5, 'sawtooth'); } },
      // Darbuka: düm, tek, ka; def ve ziller.
      dunya: { kick() { tone(118, 78, .5, 1.3); hiss('lowpass', 500, .04, .6); }, snare() { tone(720, 560, .07, .7, 'triangle'); hiss('bandpass', 3200, .06, 1.1); }, hat() { for (const f of [6200, 7900]) hiss('bandpass', f, .16, .8); }, crash() { tone(2350, 2340, .8, .16, 'triangle'); tone(3710, 3700, .6, .1, 'triangle'); hiss('highpass', 8000, .3, .2); }, ride() { for (const f of [5200, 8600]) hiss('bandpass', f, .35, .9); }, tom1() { tone(410, 330, .12, .8, 'triangle'); hiss('bandpass', 2100, .05, .7); }, tom2() { tone(250, 200, .22, 1); hiss('bandpass', 1200, .04, .5); }, floor() { tone(95, 70, .6, 1.2); hiss('bandpass', 5200, .2, .35); } },
    }[kit];
    (K || { kick() { tone(160, 42, .38, 1.3); hiss('lowpass', 900, .03, .5); }, snare() { tone(210, 150, .14, .5, 'triangle'); hiss('highpass', 1400, .2, .75); }, hat() { hiss('highpass', 7500, .09, .6); }, crash() { hiss('highpass', 4200, 1.5, .6); hiss('bandpass', 6500, .7, .4); }, ride() { hiss('highpass', 8500, .7, .35); tone(1180, 1150, .6, .1, 'square'); }, tom1() { tone(230, 130, .32, 1); }, tom2() { tone(175, 95, .36, 1); }, floor() { tone(125, 62, .45, 1.15); } })[name]();
  },
  note(f, vol, d = 1.4, wait = 0, kind = 'piyano') {
    const c = this.ctx, t = c.currentTime + wait, P = { kutu: [[2, .42, 1], [5.4, .12, .5], [11.2, .05, .2]], marimba: [[1, .75, .34], [3.9, .22, .12], [9.6, .06, .06]] }[kind] || [[1, .5, 1], [2, .2, .7], [3, .09, .45], [4.02, .04, .3]];
    if (kind === 'org') { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * .5, t + .03); g.gain.setValueAtTime(vol * .5, t + .7); g.gain.linearRampToValueAtTime(0, t + 1.1); g.connect(this.bus); for (const [k, v] of [[.5, .35], [1, .4], [2, .3], [3, .15], [4, .12]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f * k; q.gain.value = v; o.connect(q).connect(g); o.start(t); o.stop(t + 1.15); } return; }
    for (const [k, v, q] of P) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * k; o.connect(this.env(v * vol, d * q, wait)); o.start(t); o.stop(t + d * q); }
  },
  voice(kind = 'sihir') { const c = this.ctx, [w1, w2, cut, low] = { sihir: ['sawtooth', 'sine', 1100, .5], flut: ['sine', 'triangle', 2600, 2], uzay: ['square', 'sawtooth', 1700, 1.01], koro: ['sawtooth', 'sawtooth', 800, 1.008] }[kind], o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = w1; o2.type = w2; f.type = 'lowpass'; f.frequency.value = cut; if (kind === 'uzay' || kind === 'koro' || kind === 'flut') { const v = c.createOscillator(), a = c.createGain(); v.frequency.value = kind === 'uzay' ? 7 : 5; a.gain.value = kind === 'uzay' ? 35 : 12; v.connect(a); a.connect(o.detune); if (kind !== 'koro') a.connect(o2.detune); v.start(); o.onended = () => v.stop(); } g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(this.bus); o.start(); o2.start(); return { set(freq, v) { const t = c.currentTime; o.frequency.setTargetAtTime(freq, t, .035); o2.frequency.setTargetAtTime(freq * low, t, .035); g.gain.setTargetAtTime(v, t, .04); }, end() { const t = c.currentTime; g.gain.setTargetAtTime(0, t, .04); o.stop(t + .3); o2.stop(t + .3); } }; },
});

// ---- ortak: bir el bir alana girince (ya da içindeyken yeniden inince) vuruş sayılır.
// down: yalnızca inen ya da yana giden parmak çalar; davuldan kalkan elin üstündeki zile değmesi vuruş değildir.
Object.assign(Game.prototype, {
  strikes(hands, areas, dt, inside, down = false) {
    const hits = [], seen = this.inside ||= new Map(); this.vys ||= {};
    for (const h of hands) areas.forEach((a, ai) => {
      let on = false, cross = false, speed = 0, vy = 0; for (const k of TIPS) { const p = h.p[k], q = h.l[k], up = p.y - q.y; if (inside(a, q, q)) { on = true; vy = Math.max(vy, -up / dt / this.U); } if (inside(a, p, q) && !(down && up > Math.abs(q.x - p.x) * .7)) { cross = true; speed = Math.max(speed, Math.hypot(q.x - p.x, q.y - p.y) / dt / this.U); } }
      // Sınırda titreyen parmak yeniden vurmuş sayılmasın diye alan, el çıktıktan sonra 0,12 saniye daha dolu kalır.
      const key = h.id + '/' + ai, was = this.clock - (seen.get(key) ?? -9) < .12 + dt, again = on && was && vy > .9 && (this.vys[key] || 0) < .1; if (on) seen.set(key, this.clock); this.vys[key] = vy;
      if (!h.fresh && (cross && !was || again) && this.clock > (a.cool || 0)) { a.cool = this.clock + .1; hits.push([a, h.tap ? .7 : clamp(speed / 3, .35, 1), h]); }
    });
    return hits;
  },
  label(x, t, X, Y, size, c = '#fff') { x.font = `700 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .2; x.strokeStyle = INK; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); },
  stop() { for (const v of Object.values(this.voices || {})) v?.end(); this.voices = {}; },

  // ---- bateri
  drumSet() {
    const { U, W, H } = this, wide = W > H, r = U * (wide ? .125 : .135);
    return this.set ||= (wide ? [['crash', .2, .22, 1.2], ['ride', .76, .22, 1.25], ['hat', .1, .47, 1], ['tom1', .335, .47, .9], ['tom2', .665, .47, .95], ['snare', .235, .72, 1.05], ['floor', .785, .7, 1.15], ['kick', .5, .74, 1.3]]
      : [['crash', .22, .2, 1.2], ['ride', .76, .26, 1.2], ['hat', .15, .39, .95], ['tom1', .35, .51, .95], ['tom2', .66, .51, 1], ['snare', .2, .65, 1.05], ['floor', .8, .66, 1.1], ['kick', .5, .75, 1.2]]).map(([n, x, y, k]) => ({ n, x: x * W, y: y * H, rx: r * k, ry: r * k * (n === 'kick' ? .9 : .5), hit: 0 }));
  },
  drums(dt, hands) {
    // Elips, dikeyde ölçeklenip daire gibi sınanır.
    for (const [d, v] of this.strikes(hands, this.drumSet(), dt, (d, a, b) => { const k = d.rx / d.ry, f = p => ({ x: p.x, y: d.y + (p.y - d.y) * k }); return seg(d, f(a), f(b)) < d.rx; }, true)) { d.hit = 1; d.v = v; this.burst(d.x, d.y, CYM.has(d.n) ? '#ffe27a' : DRUM[d.n], 8 + 10 * v, .7); try { this.sound?.drum(d.n, .35 + .65 * v, this.mode?.id); } catch (e) { console.warn(e); } }
    for (const d of this.drumSet()) d.hit = Math.max(0, d.hit - dt * 4);
  },
  drumsDraw(x) {
    const { U } = this; x.lineJoin = x.lineCap = 'round';
    for (const d of this.drumSet()) {
      const h = d.hit, { rx, ry } = d; x.save(); x.translate(d.x, d.y + h * U * .012); 
      const el = (a, b, y = 0) => { x.beginPath(); x.ellipse(0, y, a, b, 0, 0, TAU); }, s = rx * 2.5;
      if (CYM.has(d.n)) { x.lineCap = 'round'; for (const [c, w] of [[INK, .016], ['#d5d5de', .009]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, U * .17); x.stroke(); } x.rotate(Math.sin(this.clock * 32) * h * .16 + (d.n === 'crash' ? -.12 : d.n === 'ride' ? .1 : 0)); }
      else if (d.n === 'kick') x.scale(1 + h * .06, .9 * (1 + h * .06)); else x.scale(1, 1 - h * .06);
      x.drawImage(sprite('d-' + d.n), -s / 2, -s / 2, s, s);
      if (h > .02) { x.globalAlpha = h; x.strokeStyle = '#fff'; x.lineWidth = U * .012; el(rx * (1.05 + (1 - h) * .35), ry * (1.05 + (1 - h) * .35)); x.stroke(); } x.restore();
    }
  },

  // ---- piyano
  keys() { const { W, H } = this, n = W > H ? 10 : 7, w = W * .94 / n; return this.set ||= Array.from({ length: n }, (_, i) => ({ i, x: W * .03 + i * w, y: H * .5, w, h: H * (W > H ? .3 : .22), hit: 0, f: 261.63 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i] / 12) })); },
  piano(dt, hands) {
    for (const [k, v] of this.strikes(hands, this.keys(), dt, (k, a, b) => { for (let i = 0; i <= 4; i++) { const X = a.x + (b.x - a.x) * i / 4, Y = a.y + (b.y - a.y) * i / 4; if (X > k.x && X < k.x + k.w && Y > k.y && Y < k.y + k.h) return true; } return false; }, true)) { k.hit = 1; this.learn?.(k); this.burst(k.x + k.w / 2, k.y, KEYC[k.i % 7], 10, .6); try { this.sound?.note(k.f, .45 + .4 * v, 1.4, 0, this.mode?.id); } catch (e) { console.warn(e); } }
    for (const k of this.keys()) k.hit = Math.max(0, k.hit - dt * 3);
  },
  pianoDraw(x) {
    const { U } = this; for (const k of this.keys()) { const d = k.hit * U * .012; const c = KEYC[k.i % 7], r = U * .022, face = (o, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(k.x + 2, k.y + o, k.w - 4, k.h, r); x.fill(); }, g = x.createLinearGradient(0, k.y, 0, k.y + k.h); g.addColorStop(0, '#ffffffb0'); g.addColorStop(.12, '#ffffff38'); g.addColorStop(.75, '#ffffff00'); g.addColorStop(1, '#1c143050'); face(U * .02, '#1c1430a0'); x.globalAlpha = .8 + .2 * k.hit; face(d, c); face(d, g); if (k.hit > .02) { x.globalAlpha = k.hit * .5; face(d, '#fff'); } x.globalAlpha = 1; this.label(x, T.notes[k.i % 7], k.x + k.w / 2, k.y + k.h * .8 + d, Math.min(U * .05, k.w * .36)); }
    this.learnDraw?.(x);
  },

  // ---- sihirli ses: her el ayrı bir ses, yükseklik notayı, parmak açıklığı gücü belirler
  wave(dt, hands) {
    this.voices ||= {}; this.lines = []; const used = new Set();
    hands.sort((a, b) => a.c.x - b.c.x).forEach((h, i) => {
      const step = clamp(Math.round((1 - (h.c.y / this.H - .12) / .72) * 14), 0, 14), n = [0, 3, 5, 7, 10][step % 5] + 12 * (step / 5 | 0), gap = Math.hypot(h.l[4].x - h.l[8].x, h.l[4].y - h.l[8].y) / h.hs, v = clamp((gap - .2) / .9, 0, 1);
      const key = hands.length === 1 ? (h.c.x < this.W / 2 ? 0 : 1) : i; used.add(key); try { (this.voices[key] ||= this.sound?.voice(this.mode?.id))?.set(146.83 * 2 ** (n / 12), v * .3); } catch (e) { console.warn(e); }
      this.lines.push({ y: h.c.y, x: h.c.x, v, step, c: `hsl(${step * 24} 95% 62%)` });
    });
    for (const k in this.voices) if (!used.has(+k)) this.voices[k]?.set(220, 0);
  },
  waveDraw(x) {
    const { U, W, H } = this; x.strokeStyle = '#ffffff38'; x.lineWidth = U * .003; x.beginPath(); for (let i = 0; i <= 14; i++) { const y = H * (.12 + .72 * (1 - i / 14)); x.moveTo(0, y); x.lineTo(W, y); } x.stroke(); x.save(); x.globalCompositeOperation = 'lighter';
    for (const l of this.lines || []) for (const [w, a] of [[.05, .18], [.02, .4], [.006, 1]]) { x.globalAlpha = a * (.25 + .75 * l.v); x.strokeStyle = l.c; x.lineWidth = U * w; x.beginPath(); for (let i = 0; i <= 80; i++) { const X = W * i / 80, e = Math.exp(-(((X - l.x) / (W * .3)) ** 2)), Y = l.y + Math.sin(i * (.25 + l.step * .06) - this.clock * 14) * U * .085 * l.v * (.25 + e); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
    x.restore();
  },

  // ---- renk hafızası
  pads() { const { U, W, H } = this, wide = W > H; return this.set ||= [['#ff3d5a', 330], ['#1e7bff', 392], ['#ffcb2e', 494], ['#1fc24a', 587]].map(([c, f], i) => ({ i, c, f, x: W * (i % 2 ? (wide ? .72 : .75) : (wide ? .28 : .25)), y: H * (i < 2 ? (wide ? .38 : .4) : (wide ? .76 : .66)), r: U * (wide ? .15 : .17), hit: 0 })); },
  simon(dt, hands) {
    const P = this.pads(), light = p => { p.hit = 1; try { this.sound?.note(p.f, .8, .7); } catch (e) { console.warn(e); } };
    for (const p of P) p.hit = Math.max(0, p.hit - dt * 2.4); if (!this.seq) { this.seq = [Math.random() * 4 | 0]; this.show = 0; this.next = .6; }
    const hits = this.strikes(hands, P, dt, (p, a, b) => seg(p, a, b) < p.r); this.next -= dt;
    if (this.show < this.seq.length) { this.phase = T.watch; if (this.next <= 0) { light(P[this.seq[this.show++]]); this.next = Math.max(.38, .75 - this.seq.length * .03); this.at = 0; } return; }
    if (this.next > 0) return; if (this.phase !== T.turn) { this.phase = T.turn; this.idle = 0; } this.idle += dt;
    const wrong = () => { this.shake = .3; this.show = 0; this.next = 1.2; this.phase = T.rewatch; this.lose(); };
    if (this.idle > 7) { wrong(); return; }
    for (const [p] of hits) {
      this.idle = 0; if (p.i !== this.seq[this.at]) { wrong(); return; }
      light(p); this.burst(p.x, p.y, p.c, 12, .7); if (++this.at === this.seq.length) { this.gain(this.seq.length, p.x, p.y); this.seq.push(Math.random() * 4 | 0); this.show = 0; this.next = 1.1; this.phase = T.bravo; return; }
    }
  },
  simonDraw(x) { const { U, W, H } = this; for (const p of this.pads()) { const r = p.r * (1 + p.hit * .1), s = r * 2.5; if (p.hit > .02) { x.globalAlpha = p.hit; const g = x.createRadialGradient(p.x, p.y, r * .8, p.x, p.y, r * 1.6); g.addColorStop(0, p.c); g.addColorStop(1, p.c + '00'); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, r * 1.6, 0, TAU); x.fill(); } x.globalAlpha = .72 + p.hit * .28; x.drawImage(sprite('renk' + p.i), p.x - s / 2, p.y - s / 2, s, s); x.globalAlpha = 1; if (p.hit > .1) { x.globalAlpha = p.hit * .55; x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x, p.y, r * .92, 0, TAU); x.fill(); x.globalAlpha = 1; } } if (this.wait <= 0 && !this.over) this.label(x, this.phase || '', W / 2, H * (W > H ? .57 : .53), U * .07); },

  // ---- köstebek
  holes() { const { U, W, H } = this, wide = W > H, c = wide ? 3 : 2; return this.set ||= Array.from({ length: 6 }, (_, i) => ({ x: W * (wide ? [.2, .5, .8] : [.27, .73])[i % c], y: H * (wide ? [.5, .8] : [.34, .53, .72])[i / c | 0], r: U * .12, up: 0, t: 0, life: 0 })); },
  mole(dt, hands) {
    const A = this.holes(), hard = 1 + this.t / 35; this.next -= dt;
    if (this.next <= 0) { this.next = rnd(.5, .9) / hard; const f = A.filter(a => !a.life && a.up < .05); if (f.length) { const a = f[Math.random() * f.length | 0]; a.bad = Math.random() < .2; a.gold = !a.bad && Math.random() < .1; a.life = rnd(1.1, 1.6) / hard; a.hitT = 0; } }
    const hits = this.strikes(hands, A, dt, (a, p, q) => seg({ x: a.x, y: a.y - a.r * .5 }, p, q) < a.r * (this.touch ? 1.2 : .9));
    for (const a of A) { if (a.life > 0) a.life = Math.max(0, a.life - dt); a.up += ((a.life > 0 ? 1 : 0) - a.up) * (1 - Math.exp(-dt * 14)); a.hitT = Math.max(0, (a.hitT || 0) - dt); }
    for (const [a] of hits) if (a.life > 0 && a.up > .35) { a.life = 0; a.hitT = .35; const y = a.y - a.r * .6; if (a.bad) { this.gain(-3, a.x, y); this.series = 0; this.flash = 1; this.shake = .3; this.say('miss'); } else { this.gain(a.gold ? 5 : 1, a.x, y); this.burst(a.x, y, a.gold ? '#ffcb2e' : '#c98a52', 18); this.streak(a.x, y); this.say(a.gold ? 'star' : 'pop', .5); } }
  },
  moleDraw(x) {
    const { U } = this; for (const a of this.holes()) {
      const { r } = a, q = r * 1.12 * 2.5; x.drawImage(sprite('çukur'), a.x - q / 2, a.y - q / 2, q, q);
      if (a.up > .03) { x.save(); x.beginPath(); x.rect(a.x - r * 1.6, a.y - r * 3, r * 3.2, r * 3); x.ellipse(a.x, a.y, r * .9, r * .34, 0, 0, Math.PI); x.clip(); const s = r * 2.1; x.drawImage(sprite(a.bad ? 'kirpi' : a.gold ? 'altınköstebek' : 'köstebek'), a.x - s / 2, a.y + r * .15 - s * .92 * a.up, s, s); x.restore(); }
    }
  },

  // ---- hava tenisi
  pong(dt, hands) {
    const { U, W, H } = this, pw = U * .17, py = H * .8, oy = H * .2, r = U * .035; this.me ??= W / 2; this.foe ??= W / 2;
    if (hands.length) { const h = hands.reduce((a, b) => Math.abs(b.c.x - this.me) < Math.abs(a.c.x - this.me) ? b : a), o = this.me; this.me += (clamp(h.l[9].x, pw, W - pw) - o) * (1 - Math.exp(-dt * 22)); this.mv = (this.me - o) / dt; }
    let b = this.bl; if (!b) { this.next -= dt; if (this.next > 0) return; const s = U * .7; b = this.bl = { x: W / 2, y: H * .45, vx: rnd(-.35, .35) * U, vy: s, s }; }
    this.foe += clamp(b.x + b.vx * .08 - this.foe, -1, 1) * Math.min(Math.abs(b.x - this.foe), U * (.42 + Math.min(.3, this.score * .008)) * dt); this.foe = clamp(this.foe, pw, W - pw);
    const n = Math.ceil(dt / .012), d = dt / n;
    for (let k = 0; k < n; k++) {
      b.x += b.vx * d; b.y += b.vy * d; if (b.x < r && b.vx < 0 || b.x > W - r && b.vx > 0) { b.vx *= -1; b.hitAt = this.clock; b.hitN = 0; this.say('tick'); }
      for (const [px, y, dir] of [[this.me, py, 1], [this.foe, oy, -1]]) if (b.vy * dir > 0 && Math.abs(b.y - y) < r + U * .015 && Math.abs(b.x - px) < pw + r) { b.s = Math.min(U * 1.5, b.s * 1.045); b.vx = clamp((b.x - px) / pw * U * .6 + (dir > 0 ? (this.mv || 0) * .12 : 0), -U * .9, U * .9); b.vy = -dir * b.s; b.hitAt = this.clock; b.hitN = Math.PI / 2; this.say('bounce'); this.burst(b.x, y, dir > 0 ? '#ffcb2e' : '#ff5a6e', 8, .5); if (dir > 0) this.gain(1, b.x, y - U * .05); }
    }
    if (b.y > H * .86 || b.y < H * .14) { const win = b.y < H / 2; this.bl = null; this.next = 1; if (win) { this.gain(5, b.x, H * .25); this.say('star'); } else this.lose(); }
  },
  pongDraw(x) {
    const { U, W, H } = this, pw = U * .17; x.strokeStyle = '#ffffff70'; x.lineWidth = U * .006; x.setLineDash([U * .03, U * .03]); x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); x.setLineDash([]);
    for (const [px, y, c] of [[this.me ?? W / 2, H * .8, '#ffcb2e'], [this.foe ?? W / 2, H * .2, '#ff3d5a']]) { const g = x.createLinearGradient(0, y - U * .02, 0, y + U * .02); g.addColorStop(0, '#fff'); g.addColorStop(.35, c); g.addColorStop(1, c); for (const [f, e, o] of [['#0d0a1670', .006, .012], ['#fff', .006, 0], [g, 0, 0]]) { x.fillStyle = f; x.beginPath(); x.roundRect(px - pw - U * e, y - U * (.018 + e - o), pw * 2 + U * e * 2, U * (.036 + e * 2), U * .024); x.fill(); } }
    if (this.bl) drawBall(x, 'tenis', this.bl.x, this.bl.y, U * .038, this.clock * 7, this.bl, this.clock);
  },

  // ---- taş kağıt makas
  rps(dt, hands) {
    if (this.ending > 0) return; const R = this.r ||= { t: 0, beat: 0, votes: [], res: null }; R.t += dt;
    const h = hands[0]; if (h) { const e = [8, 12, 16, 20].map(k => Math.hypot(h.l[k].x - h.l[0].x, h.l[k].y - h.l[0].y) > Math.hypot(h.l[k - 2].x - h.l[0].x, h.l[k - 2].y - h.l[0].y) * 1.1); const n = e.filter(Boolean).length; R.live = n >= 4 || n === 3 && e[3] ? 'kağıt' : e[0] && e[1] && !e[3] ? 'makas' : n <= 1 ? 'taş' : null; } else R.live = null;
    if (R.res) { if (R.t > 2.2) this.r = null; return; }
    const beat = Math.min(3, R.t / .75 | 0); if (beat > R.beat) { R.beat = beat; this.say(beat === 3 ? 'go' : 'tick'); }
    if (R.t > 2.25 && R.live) R.votes.push(R.live); if (R.t < 2.75) return;
    const c = {}; for (const v of R.votes) c[v] = (c[v] || 0) + 1; const mine = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; R.t = 0;
    if (!mine) { R.beat = 0; R.votes = []; this.pops.push({ t: T.rpsHand, x: this.W / 2, y: this.H * .6, age: 0, c: '#fff' }); return; }
    const all = ['taş', 'kağıt', 'makas'], foe = all[Math.random() * 3 | 0], d = (all.indexOf(mine) - all.indexOf(foe) + 3) % 3; R.mine = mine; R.foe = foe; R.won = d === 1; R.res = T.rpsResult[d];
    if (d === 1) { this.gain(1, this.W * .3, this.H * .3); this.burst(this.W * .3, this.H * .42, '#ffcb2e', 40, 1.2); this.say('star'); } else if (d === 2) this.lose(1.8);
  },
  // Kamerasız oynarken dokunulan üç seçenek.
  choices() { const { U, W, H } = this; return ['taş', 'kağıt', 'makas'].map((n, i) => ({ n, x: W / 2 + (i - 1) * U * .25, y: H * .84, r: U * .1 })); },
  rpsDraw(x) {
    const { U, W, H } = this, R = this.r; if (this.over) return; if (this.touch) for (const c of this.choices()) { x.fillStyle = R?.live === c.n ? '#ffcb2e' : '#ffffff40'; x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.beginPath(); x.arc(c.x, c.y, c.r, 0, TAU); x.fill(); x.stroke(); x.drawImage(sprite(c.n), c.x - c.r * .8, c.y - c.r * .8, c.r * 1.6, c.r * 1.6); } if (this.wait > 0 || !R) return; const s = U * .3, put = (n, X, t) => { x.drawImage(sticker(n), X - s * .6, H * .4 - s * .6, s * 1.2, s * 1.2); this.label(x, t, X, H * .4 + s * .66, U * .05); };
    if (R.res) { put(R.mine, W * .27, T.you); put(R.foe, W * .73, T.computer); this.label(x, R.res, W / 2, H * .68, U * .1, R.won ? '#ffcb2e' : '#fff'); }
    else { this.label(x, T.rpsCount[R.beat], W / 2, H * .3, U * .13, '#ffcb2e'); if (R.live && !this.touch) { const q = U * .13; x.drawImage(sprite(R.live), W / 2 - q / 2, H * .72 - q / 2, q, q); } }
  },
});
const CYM = new Set(['crash', 'ride', 'hat']), DRUM = { kick: '#e5263c', snare: '#1e7bff', tom1: '#ff8a14', tom2: '#1fc24a', floor: '#7a3cff' }, KEYC = ['#ff3d5a', '#ff8a14', '#ffd000', '#1fc24a', '#00c4c8', '#1e6bff', '#a03cff'];
SPRITES.push('davul', 'saksafon', 'trompet', 'gitar', 'keman', 'nota', 'piyano', 'dalga', 'renkler', 'köstebek', 'altınköstebek', 'kirpi', 'raket', 'taş', 'kağıt', 'makas', 'tenis', 'çukur', 'renk0', 'renk1', 'renk2', 'renk3', ...['crash', 'ride', 'hat', 'snare', 'tom1', 'tom2', 'floor', 'kick'].map(n => 'd-' + n));
