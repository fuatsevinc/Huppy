// Sihirli mercek oyunları. İlki Röntgen merceği: eller merceğin içine girince sevimli kemikler görünür.
// Kemikler çizimdir: el takibinin 21 noktasından kurulur, gerçek röntgen değildir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const mix = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

GAMES.push({ id: 'xray', icon: 'röntgen', time: 60, fingers: true, bare: true });   // bare: el çizgileri gösterilmez, kemikler zaten çizilir
SPRITES.push('röntgen');

const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
// Elin adı olan yedi bölümü: beş parmağın ucu, bilek, avuç.
const spot = (l, part) => part < 5 ? l[FINGERS[part][3]] : part === 5 ? l[0] : mix(l[0], mix(l[5], l[17], .5), .62);

// ---- kemik çizimi. l: 21 nokta. hot: parlayacak bölüm. laugh: 0..1 gülme, t: saniye.
export function drawBones(x, l, { hot = -1, laugh = 0, t = 0 } = {}) {
  const L = gap(l[0], l[9]) || 1, u = { x: (l[9].x - l[0].x) / L, y: (l[9].y - l[0].y) / L }, k = Math.max(L, gap(l[5], l[17]) * 1.2);
  let v = { x: -u.y, y: u.x }; if ((l[17].x - l[5].x) * v.x + (l[17].y - l[5].y) * v.y < 0) v = { x: -v.x, y: -v.y };
  const at = (a, b) => ({ x: l[0].x + u.x * a * k + v.x * b * k, y: l[0].y + u.y * a * k + v.y * b * k }), w = k * .075;
  x.save(); x.lineCap = x.lineJoin = 'round';
  // Etin gölgesi
  x.globalAlpha = .2; x.strokeStyle = x.fillStyle = '#8fd8ff'; x.lineWidth = k * .27; for (const f of FINGERS) { x.beginPath(); f.forEach((i, n) => n ? x.lineTo(l[i].x, l[i].y) : x.moveTo(l[i].x, l[i].y)); x.stroke(); }
  x.beginPath(); [0, 1, 5, 9, 13, 17].forEach((i, n) => n ? x.lineTo(l[i].x, l[i].y) : x.moveTo(l[i].x, l[i].y)); x.closePath(); x.fill(); x.stroke(); x.lineWidth = k * .62; x.beginPath(); x.moveTo(l[0].x, l[0].y); x.lineTo(at(-1.6, 0).x, at(-1.6, 0).y); x.stroke(); x.globalAlpha = 1;
  // Kemik: ortası ince, iki ucu ikişer yumrulu
  const bone = (a, b, r, part) => {
    const d = gap(a, b) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, p = mix(a, b, .13), q = mix(a, b, .87);
    for (const [e, c] of [[r * .55, INK], [0, part === hot ? '#ffcb2e' : '#fff6dc']]) { x.fillStyle = x.strokeStyle = c; x.lineWidth = r * 1.15 + e; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); for (const z of [p, q]) for (const s of [-1, 1]) { x.beginPath(); x.arc(z.x + nx * s * r * .5, z.y + ny * s * r * .5, r * .66 + e / 2, 0, TAU); x.fill(); } }
  };
  for (const s of [-.14, .15]) bone(at(-1.7, s * 1.25), at(-.1, s), w * 1.35, 5);
  for (let i = 0; i < 8; i++) { const row = i >> 2, c = at(.06 + row * .125, ((i & 3) - 1.5) * .115); for (const [e, f] of [[w * .28, INK], [0, hot === 5 ? '#ffcb2e' : '#fff6dc']]) { x.fillStyle = f; x.beginPath(); x.ellipse(c.x, c.y, w * .72 + e, w * .6 + e, i, 0, TAU); x.fill(); } }
  FINGERS.forEach((f, n) => { if (n) bone(mix(l[0], l[f[0]], .36), l[f[0]], w, 6); else bone(l[1], l[2], w, 0); });
  FINGERS.forEach((f, n) => {
    for (let i = n ? 0 : 1; i < 3; i++) bone(l[f[i]], l[f[i + 1]], w * (.98 - i * .07), n);
    // Uçtaki kemiğin yüzü: iki göz, bir gülücük. Gıdıklanınca ağız açılır, göz kapanır, kafa sallanır.
    const a = l[f[2]], b = l[f[3]], d = gap(a, b) || 1, r = w * 1.32, ang = Math.atan2(b.x - a.x, a.y - b.y) + (hot === n || laugh ? Math.sin(t * 16 + n) * .16 * Math.max(laugh, .4) : 0), blink = (t * .7 + n * .37) % 1 < .05;
    x.save(); x.translate(b.x, b.y); x.rotate(ang); for (const [e, c] of [[w * .3, INK], [0, n === hot ? '#ffcb2e' : '#fff6dc']]) { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r + e, 0, TAU); x.fill(); }
    x.fillStyle = x.strokeStyle = INK; x.lineWidth = r * .15; for (const s of [-1, 1]) { x.beginPath(); if (laugh > .1 || blink) { x.arc(s * r * .38, -r * .1, r * .17, Math.PI, 0); x.stroke(); } else { x.arc(s * r * .38, -r * .16, r * .16, 0, TAU); x.fill(); } }
    x.beginPath(); if (laugh > .1) { x.arc(0, r * .18, r * .42, 0, Math.PI); x.closePath(); x.fillStyle = '#ff3d5a'; x.fill(); } else x.arc(0, r * .06, r * .42, .35, Math.PI - .35); x.stroke();
    x.fillStyle = '#ff9db0a0'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * .66, r * .24, r * .15, 0, TAU); x.fill(); } x.restore();
  });
  x.restore();
}

// ---- büyüteç: sarı çerçeve, turuncu sap. inside: camın içini çizen işlev.
export function drawLens(x, X, Y, r, inside) {
  x.save(); x.lineCap = 'round'; for (const [c, w] of [[INK, .2], ['#ff8a14', .13]]) { x.strokeStyle = c; x.lineWidth = r * w; x.beginPath(); x.moveTo(X + r * .76, Y + r * .76); x.lineTo(X + r * 1.12, Y + r * 1.12); x.stroke(); }
  x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.clip(); const g = x.createRadialGradient(X - r * .3, Y - r * .35, r * .1, X, Y, r); g.addColorStop(0, '#24507ef0'); g.addColorStop(1, '#0b1238f6'); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); inside();
  x.strokeStyle = '#ffffff38'; x.lineWidth = r * .05; x.beginPath(); x.arc(X, Y, r * .86, Math.PI * 1.08, Math.PI * 1.36); x.stroke(); x.restore();
  for (const [c, w] of [[INK, .13], ['#ffcb2e', .08]]) { x.strokeStyle = c; x.lineWidth = r * w; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); } x.restore();
}

const HINT = 3, HOLD = .16;   // saniye: aranan kemik ne zaman parlar, yıldızda ne kadar durmalı
Object.assign(Game.prototype, {
  glass() { const { U, W, H } = this, wide = W > H; return this.lens ||= { x: W * (wide ? .64 : .5), y: H * (wide ? .55 : .47), r: U * (wide ? .35 : .4), by: null }; },
  // Yazıların yeri: yatayda merceğin boş kalan yanı, dikte merceğin üstü (soru) ya da altı (bilgi).
  side() { return this.glass().x > this.W / 2 ? this.W * .215 : this.W * .785; },
  // Yıldızı, adı söylenen kemikle yakala. Yanlış kemik ceza vermez: gıdıklanıp güler ve adını söyler.
  xray(dt, hands) {
    const { U, W, H } = this, L = this.glass(); this.laugh = Math.max(0, (this.laugh || 0) - dt * 1.3);
    // Titremesin diye kemikler elin yerine yumuşakça gider.
    const old = this.shown || new Map(); this.shown = new Map(hands.map(h => { const o = old.get(h.id), f = 1 - Math.exp(-dt * 22); return [h.id, o ? h.l.map((p, i) => mix(o[i], p, f)) : h.l.map(p => ({ ...p }))]; }));
    // Mercek kenarından çimdiklenince taşınır, öbür elin üstüne götürülebilir.
    if (L.by && !hands.some(h => h.id === L.by.id)) L.by = null;
    for (const h of hands) {
      const m = mix(h.l[4], h.l[8], .5), q = gap(h.l[4], h.l[8]) / h.hs;
      if (!L.by && !h.fresh && q < .3 && Math.abs(gap(m, L) - L.r) < L.r * .28) L.by = { id: h.id, dx: L.x - m.x, dy: L.y - m.y };
      else if (L.by?.id === h.id) { if (q > .5) L.by = null; else { L.x = clamp(m.x + L.by.dx, L.r * .7, W - L.r * .7); L.y = clamp(m.y + L.by.dy, L.r * .8, H - L.r * .7); } }
    }
    if (this.rest == null) { this.rest = 3; this.fact = T.xrayNote; }   // ilk bilgi: bu bir çizim
    if (this.rest > 0) { this.rest -= dt; this.left += dt; if (this.rest > 0) return; this.fact = ''; this.quest = null; }   // bilgi okunurken süre işlemez
    const Q = this.quest ||= this.newQuest(), s = this.star(); Q.t += dt;
    let best = null; for (const h of hands) if (L.by?.id !== h.id) for (let part = 0; part < 7; part++) { const p = spot(h.l, part), d = gap(p, s) - h.hs * .1; if (!best || d < best.d) best = { d, part, p }; }
    if (!best || best.d > U * .055) { Q.near = 0; Q.miss = Math.min(0, Q.miss + dt); return; }
    if (best.part === Q.part) {
      Q.near += dt; if (Q.near < HOLD) return;
      this.gain(Q.t < HINT ? 2 : 1, s.x, s.y); this.burst(s.x, s.y, '#ffcb2e', 26, 1.1); this.laugh = 1; this.say('star'); this.found = (this.found || 0) + 1; this.last = Q.part; this.rest = 2.8; this.fact = T.xrayFacts[(this.found - 1) % T.xrayFacts.length];
    } else { Q.near = 0; Q.miss += dt; if (Q.miss > .4) { Q.miss = -1.2; this.laugh = 1; this.say('pop', 1.6); this.pops.push({ t: fill(T.xrayTickle, { part: T.xrayParts[best.part] }), x: clamp(s.x, U * .28, W - U * .28), y: s.y - U * .07, age: 0, c: '#8fd8ff' }); } }
  },
  // Önce parmaklar, beş doğrudan sonra bilek ve avuç da sorulur.
  newQuest() { const n = (this.found || 0) < 5 ? 5 : 7; let part; do part = Math.random() * n | 0; while (part === this.last); const a = rnd(0, TAU), d = rnd(.15, .5); return { part, ox: Math.cos(a) * d, oy: Math.sin(a) * d, t: 0, near: 0, miss: 0 }; },
  star() { const L = this.glass(), Q = this.quest; return { x: L.x + Q.ox * L.r, y: L.y + Q.oy * L.r }; },
  xrayDraw(x) {
    const { U, W, H } = this, L = this.glass(), Q = this.rest > 0 ? null : this.quest, live = this.wait <= 0 && !this.over && !this.ask, hot = Q && Q.t > HINT ? Q.part : -1;
    drawLens(x, L.x, L.y, L.r, () => {
      for (const l of (this.shown || new Map()).values()) drawBones(x, l, { hot, laugh: this.laugh, t: this.clock });
      if (Q && live) { const s = this.star(), z = U * .15 * (1 + .08 * Math.sin(this.clock * 6)); x.save(); x.translate(s.x, s.y); x.rotate(Math.sin(this.clock * 2) * .2); x.drawImage(sticker('yıldız'), -z / 2, -z / 2, z, z); x.restore(); }
    });
    if (!live) return;
    if (Q) {
      const wide = W > H, t = fill(T.xrayAsk, { part: '' }).trim(), n = T.xrayParts[Q.part], X = wide ? this.side() : W / 2, room = wide ? W * .38 : W * .94, y = wide ? H * .42 : Math.max(U * .3, L.y - L.r - U * .205);
      this.label(x, t, X, y, Math.min(U * .055, room / t.length * 1.75)); this.label(x, n, X, y + U * .09, Math.min(U * .095, room / n.length * 1.75), hot >= 0 ? '#ffcb2e' : '#7dff9b');
    }
    else if (this.fact) this.bubble(x, this.fact);
  },
  // Bilgi balonu: açık zemin, koyu yazı, satırlara bölünür.
  bubble(x, t) {
    const { U, W, H } = this, L = this.glass(), side = W > H, size = U * .052, wide = side ? W * .39 : W * .9; x.save(); x.font = `700 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const lines = ['']; for (const w of t.split(' ')) { const s = (lines.at(-1) + ' ' + w).trim(); if (x.measureText(s).width > wide - U * .1 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = s; }
    const h = lines.length * size * 1.28 + U * .06, X = side ? this.side() : W / 2, Y = side ? H * .47 - h / 2 : Math.min(L.y + L.r + U * .05, H * .84 - h); x.fillStyle = '#fff6dc'; x.strokeStyle = INK; x.lineWidth = U * .01; x.beginPath(); x.roundRect(X - wide / 2, Y, wide, h, U * .045); x.fill(); x.stroke();
    x.fillStyle = INK; lines.forEach((s, i) => x.fillText(s, X, Y + U * .03 + size * 1.28 * (i + .5))); x.restore();
  },
});
