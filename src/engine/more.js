// Çalgılar ve ikinci oyun paketi. Her kip Game sınıfına aynı adlı bir yöntem (kural) ve adı "Draw" ile biten bir yöntem (çizim) ekler.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { Sound } from './strings.js';
const TAU = Math.PI * 2, INK = '#1c1430', TIPS = [4, 8, 12, 16, 20], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };

GAMES.splice(GAMES.findIndex(g => g.id === 'free') + 1, 0,
  { id: 'drums', name: 'Bateri', how: 'Davullara ve zillere parmaklarınla vur', icon: 'davul', free: true, tips: true },
  { id: 'piano', name: 'Piyano', how: 'Tuşlara parmak uçlarınla dokun', icon: 'piyano', free: true, tips: true, fingers: true },
  { id: 'wave', name: 'Sihirli ses', how: 'Elini kaldır ses incelsin, parmaklarını aç ses yükselsin', icon: 'dalga', free: true, fingers: true });
GAMES.push(
  { id: 'simon', name: 'Renk hafızası', how: 'Yanan renkleri aynı sırayla tekrarla', icon: 'renkler', lives: 3, tips: true },
  { id: 'mole', name: 'Köstebek', how: 'Çıkan köstebeğe vur, kirpiye dokunma', icon: 'köstebek', time: 45, tips: true },
  { id: 'pong', name: 'Hava tenisi', how: 'Raketi elinle sağa sola götür, topu kaçırma', icon: 'raket', lives: 3 },
  { id: 'rps', name: 'Taş kağıt makas', how: 'Üçe kadar say, elini göster, bilgisayarı yen', icon: 'makas', lives: 3, fingers: true });

// ---- sesler
Object.assign(Sound.prototype, {
  noise() { if (!this.hiss) { this.hiss = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate); const q = this.hiss.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const s = this.ctx.createBufferSource(); s.buffer = this.hiss; s.loop = true; return s; },
  env(v, d) { const c = this.ctx, g = c.createGain(); g.gain.setValueAtTime(Math.max(.002, v), c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + d); g.connect(this.bus); return g; },
  drum(name, vol) {
    const c = this.ctx, t = c.currentTime, tone = (a, b, d, v, type = 'sine') => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d * .6); o.connect(this.env(v * vol, d)); o.start(t); o.stop(t + d); };
    const hiss = (type, f, d, v) => { const s = this.noise(), q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; s.connect(q); q.connect(this.env(v * vol, d)); s.start(t, Math.random() * .5); s.stop(t + d); };
    ({ kick() { tone(160, 42, .38, 1.3); hiss('lowpass', 900, .03, .5); }, snare() { tone(210, 150, .14, .5, 'triangle'); hiss('highpass', 1400, .2, .75); }, hat() { hiss('highpass', 7500, .09, .6); }, crash() { hiss('highpass', 4200, 1.5, .6); hiss('bandpass', 6500, .7, .4); }, ride() { hiss('highpass', 8500, .7, .35); tone(1180, 1150, .6, .1, 'square'); }, tom1() { tone(230, 130, .32, 1); }, tom2() { tone(175, 95, .36, 1); }, floor() { tone(125, 62, .45, 1.15); } })[name]();
  },
  note(f, vol, d = 1.4) { const c = this.ctx, t = c.currentTime; for (const [k, v, q] of [[1, .5, 1], [2, .2, .7], [3, .09, .45], [4.02, .04, .3]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * k; o.connect(this.env(v * vol, d * q)); o.start(t); o.stop(t + d * q); } },
  voice() { const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'sine'; f.type = 'lowpass'; f.frequency.value = 1100; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(this.bus); o.start(); o2.start(); return { set(freq, v) { const t = c.currentTime; o.frequency.setTargetAtTime(freq, t, .035); o2.frequency.setTargetAtTime(freq / 2, t, .035); g.gain.setTargetAtTime(v, t, .04); }, end() { const t = c.currentTime; g.gain.setTargetAtTime(0, t, .04); o.stop(t + .3); o2.stop(t + .3); } }; },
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
      if (!h.fresh && (cross && !was || again) && this.clock > (a.cool || 0)) { a.cool = this.clock + .1; hits.push([a, clamp(speed / 3, .35, 1), h]); }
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
    for (const [d, v] of this.strikes(hands, this.drumSet(), dt, (d, a, b) => { const k = d.rx / d.ry, f = p => ({ x: p.x, y: d.y + (p.y - d.y) * k }); return seg(d, f(a), f(b)) < d.rx; }, true)) { d.hit = 1; d.v = v; this.burst(d.x, d.y, CYM.has(d.n) ? '#ffe27a' : DRUM[d.n], 8 + 10 * v, .7); try { this.sound?.drum(d.n, .35 + .65 * v); } catch (e) { console.warn(e); } }
    for (const d of this.drumSet()) d.hit = Math.max(0, d.hit - dt * 4);
  },
  drumsDraw(x) {
    const { U } = this; x.lineJoin = x.lineCap = 'round';
    for (const d of this.drumSet()) {
      const h = d.hit, { rx, ry } = d; x.save(); x.translate(d.x, d.y + h * U * .012); x.lineWidth = U * .007; x.strokeStyle = INK;
      const el = (a, b, y = 0) => { x.beginPath(); x.ellipse(0, y, a, b, 0, 0, TAU); };
      if (CYM.has(d.n)) {
        x.strokeStyle = '#d5d5de'; x.lineWidth = U * .01; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, U * .17); x.stroke(); x.strokeStyle = INK; x.lineWidth = U * .006; x.rotate(Math.sin(this.clock * 32) * h * .16 + (d.n === 'crash' ? -.12 : d.n === 'ride' ? .1 : 0));
        const g = x.createLinearGradient(-rx, 0, rx, 0); g.addColorStop(0, '#b87d12'); g.addColorStop(.35, '#ffe27a'); g.addColorStop(.6, '#e2a622'); g.addColorStop(1, '#ffd95a'); x.fillStyle = g; if (d.n === 'hat') { el(rx, ry * .62, U * .018); x.fill(); x.stroke(); } el(rx, ry * .62); x.fill(); x.stroke(); x.strokeStyle = '#8a5c0a90'; x.lineWidth = U * .003; for (const k of [.8, .6, .4]) { el(rx * k, ry * .62 * k); x.stroke(); } x.fillStyle = '#ffeeb0'; el(rx * .17, ry * .2); x.fill();
      } else if (d.n === 'kick') {
        const s = 1 + h * .06; x.scale(s, s); x.fillStyle = DRUM.kick; el(rx, ry); x.fill(); x.stroke(); x.fillStyle = '#f6f2e8'; el(rx * .83, ry * .83); x.fill(); x.stroke(); this.label(x, 'BAM', 0, 0, rx * .42, DRUM.kick);
      } else {
        const dep = rx * .62; x.fillStyle = DRUM[d.n]; x.beginPath(); x.moveTo(-rx, 0); x.lineTo(-rx * .94, dep); x.ellipse(0, dep, rx * .94, ry * .9, 0, Math.PI, 0, true); x.lineTo(rx, 0); x.closePath(); x.fill(); x.stroke();
        x.strokeStyle = '#ffffffb0'; x.beginPath(); for (const k of [-.72, -.25, .25, .72]) { const y = Math.sqrt(1 - k * k) * ry; x.moveTo(rx * k, y + dep * .2); x.lineTo(rx * k * .95, y + dep * .8); } x.stroke(); x.strokeStyle = INK; x.fillStyle = '#d5d5de'; el(rx, ry); x.fill(); x.stroke(); x.fillStyle = '#fbf8f0'; el(rx * .88, ry * .86); x.fill();
      }
      if (h > .02) { x.globalAlpha = h; x.strokeStyle = '#fff'; x.lineWidth = U * .012; el(rx * (1.05 + (1 - h) * .35), ry * (1.05 + (1 - h) * .35)); x.stroke(); } x.restore();
    }
  },

  // ---- piyano
  keys() { const { W, H } = this, n = W > H ? 10 : 7, w = W * .94 / n; return this.set ||= Array.from({ length: n }, (_, i) => ({ i, x: W * .03 + i * w, y: H * .5, w, h: H * (W > H ? .3 : .22), hit: 0, f: 261.63 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i] / 12) })); },
  piano(dt, hands) {
    for (const [k, v] of this.strikes(hands, this.keys(), dt, (k, a, b) => { for (let i = 0; i <= 4; i++) { const X = a.x + (b.x - a.x) * i / 4, Y = a.y + (b.y - a.y) * i / 4; if (X > k.x && X < k.x + k.w && Y > k.y && Y < k.y + k.h) return true; } return false; }, true)) { k.hit = 1; this.burst(k.x + k.w / 2, k.y, KEYC[k.i % 7], 10, .6); try { this.sound?.note(k.f, .45 + .4 * v); } catch (e) { console.warn(e); } }
    for (const k of this.keys()) k.hit = Math.max(0, k.hit - dt * 3);
  },
  pianoDraw(x) {
    const { U } = this; for (const k of this.keys()) { const d = k.hit * U * .012; x.globalAlpha = .82; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(k.x + 2, k.y + d, k.w - 4, k.h, U * .018); x.fill(); x.globalAlpha = Math.min(1, .35 + k.hit); x.fillStyle = KEYC[k.i % 7]; x.fill(); x.globalAlpha = 1; x.lineWidth = U * .006; x.strokeStyle = INK; x.stroke(); this.label(x, ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'][k.i % 7], k.x + k.w / 2, k.y + k.h * .8 + d, Math.min(U * .05, k.w * .36)); }
  },

  // ---- sihirli ses: her el ayrı bir ses, yükseklik notayı, parmak açıklığı gücü belirler
  wave(dt, hands) {
    this.voices ||= {}; this.lines = []; const used = new Set();
    hands.sort((a, b) => a.c.x - b.c.x).forEach((h, i) => {
      const step = clamp(Math.round((1 - (h.c.y / this.H - .12) / .72) * 14), 0, 14), n = [0, 3, 5, 7, 10][step % 5] + 12 * (step / 5 | 0), gap = Math.hypot(h.l[4].x - h.l[8].x, h.l[4].y - h.l[8].y) / h.hs, v = clamp((gap - .2) / .9, 0, 1);
      const key = hands.length === 1 ? (h.c.x < this.W / 2 ? 0 : 1) : i; used.add(key); try { (this.voices[key] ||= this.sound?.voice())?.set(146.83 * 2 ** (n / 12), v * .3); } catch (e) { console.warn(e); }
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
    if (this.show < this.seq.length) { this.phase = 'İzle'; if (this.next <= 0) { light(P[this.seq[this.show++]]); this.next = Math.max(.38, .75 - this.seq.length * .03); this.at = 0; } return; }
    if (this.next > 0) return; if (this.phase !== 'Sıra sende') { this.phase = 'Sıra sende'; this.idle = 0; } this.idle += dt;
    const wrong = () => { this.shake = .3; this.show = 0; this.next = 1.2; this.phase = 'Tekrar izle'; this.lose(); };
    if (this.idle > 7) { wrong(); return; }
    for (const [p] of hits) {
      this.idle = 0; if (p.i !== this.seq[this.at]) { wrong(); return; }
      light(p); this.burst(p.x, p.y, p.c, 12, .7); if (++this.at === this.seq.length) { this.gain(this.seq.length, p.x, p.y); this.seq.push(Math.random() * 4 | 0); this.show = 0; this.next = 1.1; this.phase = 'Bravo!'; return; }
    }
  },
  simonDraw(x) { const { U, W, H } = this; for (const p of this.pads()) { const r = p.r * (1 + p.hit * .1); x.globalAlpha = .5 + p.hit * .5; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill(); x.globalAlpha = 1; x.lineWidth = U * (.008 + p.hit * .014); x.strokeStyle = '#fff'; x.stroke(); if (p.hit > .1) { x.globalAlpha = p.hit * .5; x.fillStyle = '#fff'; x.fill(); x.globalAlpha = 1; } } if (this.wait <= 0 && !this.over) this.label(x, this.phase || '', W / 2, H * (W > H ? .57 : .53), U * .07); },

  // ---- köstebek
  holes() { const { U, W, H } = this, wide = W > H, c = wide ? 3 : 2; return this.set ||= Array.from({ length: 6 }, (_, i) => ({ x: W * (wide ? [.2, .5, .8] : [.27, .73])[i % c], y: H * (wide ? [.5, .8] : [.34, .53, .72])[i / c | 0], r: U * .12, up: 0, t: 0, life: 0 })); },
  mole(dt, hands) {
    const A = this.holes(), hard = 1 + this.t / 35; this.next -= dt;
    if (this.next <= 0) { this.next = rnd(.5, .9) / hard; const f = A.filter(a => !a.life && a.up < .05); if (f.length) { const a = f[Math.random() * f.length | 0]; a.bad = Math.random() < .2; a.gold = !a.bad && Math.random() < .1; a.life = rnd(1.1, 1.6) / hard; a.hitT = 0; } }
    const hits = this.strikes(hands, A, dt, (a, p, q) => seg({ x: a.x, y: a.y - a.r * .5 }, p, q) < a.r * .9);
    for (const a of A) { if (a.life > 0) a.life = Math.max(0, a.life - dt); a.up += ((a.life > 0 ? 1 : 0) - a.up) * (1 - Math.exp(-dt * 14)); a.hitT = Math.max(0, (a.hitT || 0) - dt); }
    for (const [a] of hits) if (a.life > 0 && a.up > .35) { a.life = 0; a.hitT = .35; const y = a.y - a.r * .6; if (a.bad) { this.gain(-3, a.x, y); this.series = 0; this.flash = 1; this.shake = .3; this.say('miss'); } else { this.gain(a.gold ? 5 : 1, a.x, y); this.burst(a.x, y, a.gold ? '#ffcb2e' : '#c98a52', 18); this.streak(a.x, y); this.say(a.gold ? 'star' : 'pop', .5); } }
  },
  moleDraw(x) {
    const { U } = this; for (const a of this.holes()) {
      const { r } = a; x.lineWidth = U * .007; x.strokeStyle = INK; x.fillStyle = '#6b4022'; x.beginPath(); x.ellipse(a.x, a.y, r * 1.12, r * .42, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#23130a'; x.beginPath(); x.ellipse(a.x, a.y, r * .92, r * .29, 0, 0, TAU); x.fill();
      if (a.up > .03) { x.save(); x.beginPath(); x.rect(a.x - r * 1.6, a.y - r * 3, r * 3.2, r * 3); x.ellipse(a.x, a.y, r * .92, r * .29, 0, 0, Math.PI); x.clip(); const s = r * 2.1; x.drawImage(sprite(a.bad ? 'kirpi' : a.gold ? 'altınköstebek' : 'köstebek'), a.x - s / 2, a.y + r * .15 - s * .92 * a.up, s, s); x.restore(); }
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
      b.x += b.vx * d; b.y += b.vy * d; if (b.x < r && b.vx < 0 || b.x > W - r && b.vx > 0) { b.vx *= -1; this.say('tick'); }
      for (const [px, y, dir] of [[this.me, py, 1], [this.foe, oy, -1]]) if (b.vy * dir > 0 && Math.abs(b.y - y) < r + U * .015 && Math.abs(b.x - px) < pw + r) { b.s = Math.min(U * 1.5, b.s * 1.045); b.vx = clamp((b.x - px) / pw * U * .6 + (dir > 0 ? (this.mv || 0) * .12 : 0), -U * .9, U * .9); b.vy = -dir * b.s; this.say('bounce'); this.burst(b.x, y, dir > 0 ? '#ffcb2e' : '#ff5a6e', 8, .5); if (dir > 0) this.gain(1, b.x, y - U * .05); }
    }
    if (b.y > H * .86 || b.y < H * .14) { const win = b.y < H / 2; this.bl = null; this.next = 1; if (win) { this.gain(5, b.x, H * .25); this.say('star'); } else this.lose(); }
  },
  pongDraw(x) {
    const { U, W, H } = this, pw = U * .17; x.strokeStyle = '#ffffff70'; x.lineWidth = U * .006; x.setLineDash([U * .03, U * .03]); x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); x.setLineDash([]);
    for (const [px, y, c] of [[this.me ?? W / 2, H * .8, '#ffcb2e'], [this.foe ?? W / 2, H * .2, '#ff3d5a']]) { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = U * .007; x.beginPath(); x.roundRect(px - pw, y - U * .018, pw * 2, U * .036, U * .018); x.fill(); x.stroke(); }
    if (this.bl) { x.fillStyle = '#d9ff3a'; x.strokeStyle = INK; x.beginPath(); x.arc(this.bl.x, this.bl.y, U * .035, 0, TAU); x.fill(); x.stroke(); }
  },

  // ---- taş kağıt makas
  rps(dt, hands) {
    if (this.ending > 0) return; const R = this.r ||= { t: 0, beat: 0, votes: [], res: null }; R.t += dt;
    const h = hands[0]; if (h) { const e = [8, 12, 16, 20].map(k => Math.hypot(h.l[k].x - h.l[0].x, h.l[k].y - h.l[0].y) > Math.hypot(h.l[k - 2].x - h.l[0].x, h.l[k - 2].y - h.l[0].y) * 1.1); const n = e.filter(Boolean).length; R.live = n >= 4 || n === 3 && e[3] ? 'kağıt' : e[0] && e[1] && !e[3] ? 'makas' : n <= 1 ? 'taş' : null; } else R.live = null;
    if (R.res) { if (R.t > 2.2) this.r = null; return; }
    const beat = Math.min(3, R.t / .75 | 0); if (beat > R.beat) { R.beat = beat; this.say(beat === 3 ? 'go' : 'tick'); }
    if (R.t > 2.25 && R.live) R.votes.push(R.live); if (R.t < 2.75) return;
    const c = {}; for (const v of R.votes) c[v] = (c[v] || 0) + 1; const mine = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; R.t = 0;
    if (!mine) { R.beat = 0; R.votes = []; this.pops.push({ t: 'Elini göster', x: this.W / 2, y: this.H * .6, age: 0, c: '#fff' }); return; }
    const all = ['taş', 'kağıt', 'makas'], foe = all[Math.random() * 3 | 0], d = (all.indexOf(mine) - all.indexOf(foe) + 3) % 3; R.mine = mine; R.foe = foe; R.res = ['Berabere', 'Kazandın!', 'Kaybettin'][d];
    if (d === 1) { this.gain(1, this.W * .3, this.H * .3); this.burst(this.W * .3, this.H * .42, '#ffcb2e', 40, 1.2); this.say('star'); } else if (d === 2) this.lose(1.8);
  },
  rpsDraw(x) {
    const { U, W, H } = this, R = this.r; if (this.wait > 0 || !R || this.over) return; const s = U * .3, put = (n, X, t) => { x.drawImage(sticker(n), X - s * .6, H * .4 - s * .6, s * 1.2, s * 1.2); this.label(x, t, X, H * .4 + s * .66, U * .05); };
    if (R.res) { put(R.mine, W * .27, 'Sen'); put(R.foe, W * .73, 'Bilgisayar'); this.label(x, R.res, W / 2, H * .68, U * .1, R.res[2] === 'z' ? '#ffcb2e' : '#fff'); }
    else { this.label(x, ['Taş', 'Kağıt', 'Makas', 'Göster!'][R.beat], W / 2, H * .3, U * .13, '#ffcb2e'); if (R.live) { const q = U * .13; x.drawImage(sprite(R.live), W / 2 - q / 2, H * .72 - q / 2, q, q); } }
  },
});
const CYM = new Set(['crash', 'ride', 'hat']), DRUM = { kick: '#e5263c', snare: '#1e7bff', tom1: '#ff8a14', tom2: '#1fc24a', floor: '#7a3cff' }, KEYC = ['#ff3d5a', '#ff8a14', '#ffd000', '#1fc24a', '#00c4c8', '#1e6bff', '#a03cff'];

// ---- resimler (200x200)
const face = (x, circ, body, belly) => { x.fillStyle = body; x.beginPath(); x.moveTo(30, 196); x.bezierCurveTo(26, 60, 50, 20, 100, 20); x.bezierCurveTo(150, 20, 174, 60, 170, 196); x.closePath(); x.fill(); x.stroke(); x.fillStyle = belly; x.beginPath(); x.ellipse(100, 122, 40, 32, 0, 0, TAU); x.fill(); x.fillStyle = INK; circ(72, 74, 9); x.fill(); circ(128, 74, 9); x.fill(); x.fillStyle = '#fff'; circ(75, 71, 3); x.fill(); circ(131, 71, 3); x.fill(); x.fillStyle = '#ff6f8b'; x.beginPath(); x.ellipse(100, 98, 17, 12, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(88, 126, 24, 20); x.strokeRect(88, 126, 12, 20); x.strokeRect(100, 126, 12, 20); };
Object.assign(SPRITES, {
  davul(x) { for (const [a, b, c, d] of [[150, 14, 92, 74], [50, 14, 112, 74]]) { x.strokeStyle = INK; x.lineWidth = 17; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.strokeStyle = '#e8b56a'; x.lineWidth = 8; x.stroke(); } x.strokeStyle = INK; x.lineWidth = 7; x.fillStyle = '#e5263c'; x.beginPath(); x.moveTo(22, 90); x.lineTo(30, 158); x.ellipse(100, 158, 70, 28, 0, Math.PI, 0, true); x.lineTo(178, 90); x.fill(); x.stroke(); x.fillStyle = '#fbf8f0'; x.beginPath(); x.ellipse(100, 90, 78, 32, 0, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#ffcb2e'; x.beginPath(); x.moveTo(40, 122); x.lineTo(62, 172); x.lineTo(86, 132); x.lineTo(108, 180); x.lineTo(130, 131); x.lineTo(150, 168); x.lineTo(166, 116); x.stroke(); },
  piyano(x) { for (let i = 0; i < 4; i++) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(16 + i * 42, 34, 42, 134, 8); x.fill(); x.stroke(); } x.fillStyle = INK; for (const i of [1, 2, 3]) x.fillRect(16 + i * 42 - 13, 34, 26, 78); },
  dalga(x) { for (const [c, o] of [['#ff3d5a', 0], ['#7a3cff', 2], ['#00a6c8', 4]]) { x.strokeStyle = c; x.lineWidth = 11; x.beginPath(); for (let i = 0; i <= 40; i++) { const X = 16 + i * 4.2, Y = 100 + Math.sin(i * .32 + o) * 56 * Math.sin(i / 40 * Math.PI); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } },
  renkler(x, circ) { [['#ff3d5a', 58, 58], ['#1e7bff', 142, 58], ['#ffcb2e', 58, 142], ['#1fc24a', 142, 142]].forEach(([c, X, Y]) => { x.fillStyle = c; circ(X, Y, 36); x.fill(); x.stroke(); }); },
  köstebek(x, circ) { face(x, circ, '#9a6236', '#e6bd8f'); }, altınköstebek(x, circ) { face(x, circ, '#ffcb2e', '#fff3c4'); },
  kirpi(x, circ) { x.fillStyle = '#4b4560'; x.beginPath(); for (let i = 0; i <= 22; i++) { const a = Math.PI + i / 22 * Math.PI, r = i % 2 ? 94 : 72; x.lineTo(100 + Math.cos(a) * r, 104 + Math.sin(a) * r); } x.lineTo(178, 196); x.lineTo(22, 196); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#f0cda6'; x.beginPath(); x.ellipse(100, 136, 52, 54, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; circ(80, 122, 8); x.fill(); circ(120, 122, 8); x.fill(); circ(100, 146, 10); x.fill(); x.strokeStyle = '#ff3d5a'; x.lineWidth = 9; x.beginPath(); x.moveTo(64, 98); x.lineTo(90, 110); x.moveTo(136, 98); x.lineTo(110, 110); x.stroke(); },
  raket(x, circ) { x.lineWidth = 24; x.beginPath(); x.moveTo(114, 118); x.lineTo(160, 176); x.stroke(); x.strokeStyle = '#e8b56a'; x.lineWidth = 12; x.stroke(); x.strokeStyle = INK; x.lineWidth = 7; x.fillStyle = '#ff3d5a'; circ(80, 78, 58); x.fill(); x.stroke(); x.fillStyle = '#d9ff3a'; circ(160, 48, 22); x.fill(); x.stroke(); },
  taş(x, circ, shine) { x.fillStyle = '#9c9aa8'; x.beginPath(); [[30, 130], [44, 66], [92, 34], [150, 52], [176, 108], [152, 160], [70, 170]].forEach(p => x.lineTo(...p)); x.closePath(); x.fill(); x.stroke(); shine(80, 72, 22, 11); },
  kağıt(x) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(44, 20); x.lineTo(124, 20); x.lineTo(160, 56); x.lineTo(160, 180); x.lineTo(44, 180); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(124, 20); x.lineTo(124, 56); x.lineTo(160, 56); x.stroke(); x.strokeStyle = '#1e7bff'; x.beginPath(); for (const y of [86, 114, 142]) { x.moveTo(66, y); x.lineTo(138, y); } x.stroke(); },
  makas(x, circ) { for (const s of [1, -1]) { x.save(); x.translate(100, 104); x.scale(s, 1); x.fillStyle = '#d5d5de'; x.beginPath(); x.moveTo(-10, 12); x.lineTo(40, -88); x.quadraticCurveTo(50, -50, 12, 14); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = INK; x.lineWidth = 24; circ(-32, 48, 22); x.stroke(); x.strokeStyle = '#ff3d5a'; x.lineWidth = 11; x.stroke(); x.restore(); } x.fillStyle = INK; circ(100, 108, 7); x.fill(); },
});
