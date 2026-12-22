// Şekil yerleştir: parçayı tut, taşı, aynı biçimdeki yuvaya bırak. Süre, can ve puan yoktur; yanlış parça sakince yerine döner.
// Son sürümde parça yerine ip vardır: çevre hep aynı kalır, oyuncu köşeyi çekerek istenen alanı bulur.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './more.js';
import './carry.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
GAMES.push({ id: 'shapes', icon: 'şekiller', free: true, modes: [{ id: 'ilk' }, { id: 'karisik' }, { id: 'benzer' }, { id: 'alan', how: 'pullCorner' }] });
SPRITES.push('şekiller');

// ---- biçimler. Hepsi yarıçapı 1 olan dairenin içindedir.
const poly = p => x => { p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
const ngon = (n, a0 = -Math.PI / 2, r = 1) => poly(Array.from({ length: n }, (_, i) => [Math.cos(a0 + i / n * TAU) * r, Math.sin(a0 + i / n * TAU) * r]));
export const FORMS = {
  daire: x => x.arc(0, 0, .88, 0, TAU), kare: poly([[-.76, -.76], [.76, -.76], [.76, .76], [-.76, .76]]), üçgen: poly([[0, -.86], [.94, .74], [-.94, .74]]),
  yıldız: poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .47 : 1, a = -Math.PI / 2 + i * TAU / 10; return [Math.cos(a) * r, Math.sin(a) * r + .06]; })),
  kalp: x => { x.moveTo(0, .88); x.bezierCurveTo(-1.5, -.1, -.8, -1.15, 0, -.45); x.bezierCurveTo(.8, -1.15, 1.5, -.1, 0, .88); x.closePath(); },
  dikdörtgen: poly([[-.96, -.52], [.96, -.52], [.96, .52], [-.96, .52]]), baklava: poly([[0, -1], [.66, 0], [0, 1], [-.66, 0]]), oval: x => x.ellipse(0, 0, 1, .62, 0, 0, TAU),
  yamuk: poly([[-.5, -.62], [.5, -.62], [.98, .62], [-.98, .62]]), beşgen: ngon(5), altıgen: ngon(6, 0), sekizgen: ngon(8, Math.PI / 8),
  artı: poly([[-.32, -.92], [.32, -.92], [.32, -.32], [.92, -.32], [.92, .32], [.32, .32], [.32, .92], [-.32, .92], [-.32, .32], [-.92, .32], [-.92, -.32], [-.32, -.32]]),
  ay: x => { x.arc(-.05, 0, .92, .9, TAU - .9); x.arc(.42, 0, .73, TAU - 1.38, 1.38, true); x.closePath(); },
};
const COLORS = ['#ff3d5a', '#1e7bff', '#ffb81c', '#1fc24a', '#b14bff', '#ff7a14'], EASY = ['daire', 'kare', 'üçgen', 'yıldız', 'kalp'];
const ALIKE = [['kare', 'dikdörtgen', 'baklava', 'yamuk'], ['daire', 'oval', 'sekizgen', 'altıgen'], ['beşgen', 'altıgen', 'sekizgen', 'daire'], ['oval', 'dikdörtgen', 'yamuk', 'baklava', 'altıgen'], ['kare', 'yamuk', 'beşgen', 'altıgen', 'sekizgen', 'dikdörtgen']];
// Çevrenin yarısı ve istenen alanlar: 1 x 5 ile 2 x 4 aynı ipten çıkar.
const ROPES = [[6, [8, 5]], [5, [6, 4]], [7, [12, 6, 10]], [8, [15, 7, 16]]];
const SCALE = [0, 4, 7, 12, 16, 19];

Object.assign(Game.prototype, {
  chime(n, vol = .5) { try { this.sound?.note(392 * 2 ** (n / 12), vol, .9, 0, 'marimba'); } catch (e) { console.warn(e); } },

  // ---- tur kurma. Tahta yalnızca neyin nerede olduğunu bilir, ölçüleri seats() verir; böylece ekran dönünce tur sürer.
  shapesDeal() {
    const n = this.round = (this.round || 0) + 1, m = this.mode.id; this.wonAt = 0; this.grips?.clear(); this.chosen = null;
    if (m === 'alan') { const [S, goals] = ROPES[(n - 1) % ROPES.length], a = S >> 1, w = goals[0] === a * (S - a) ? 1 : a; this.board = { S, goals, found: [], w, knob: { x: 0, y: 0 } }; return; }
    const old = this.board?.pieces.map(p => p.s) || [], fresh = EASY.filter(s => !old.includes(s));
    const set = m === 'ilk' ? mix(fresh).slice(0, 2) : m === 'karisik' ? mix(Object.keys(FORMS).filter(s => !['yamuk', 'sekizgen', 'altıgen'].includes(s))).slice(0, Math.min(6, 2 + n)) : mix(ALIKE[(n - 1) % ALIKE.length]);
    const cols = mix(COLORS), one = cols[0], tilt = m === 'ilk' || m === 'karisik' && n < 3 ? 0 : .5;
    this.board = { pieces: set.map((s, i) => ({ s, c: m === 'benzer' ? one : cols[i], x: 0, y: 0, a: 0 })), slots: mix(set).map(s => ({ s, a: tilt * rnd(-1, 1), hit: 0 })) };
  },
  seats() {
    const { W, H, U } = this, B = this.board, n = B.pieces.length, cols = W > H ? n : n > 4 ? 3 : n > 3 ? 2 : n, rows = Math.ceil(n / cols), tight = W > H && n > 2, zone = H * (tight ? .28 : .335), y1 = H * (tight ? .29 : W > H ? .19 : .215), y2 = H * (tight ? .63 : W > H ? .555 : .575);
    const r = Math.min(U * (n > 2 ? .15 : .165), W * .94 / cols * .43, zone / rows * .465), step = Math.min(W * .94 / cols, r * (n > 2 ? 3 : 3.4)), at = (i, y0) => { const row = i / cols | 0, c = Math.min(cols, n - row * cols); return { x: W / 2 + (i % cols - (c - 1) / 2) * step, y: y0 + zone * (row + .5) / rows }; };
    B.slots.forEach((s, i) => Object.assign(s, at(i, y1), { r })); const moved = this.laid !== B; this.laid = B;
    B.pieces.forEach((p, i) => { const h = p.fixed ? B.slots.find(s => s.s === p.s) : at(i, y2); p.hx = h.x; p.hy = h.y; p.r = r; if (moved) { p.x = h.x; p.y = h.y; } });
  },
  shapes(dt, hands) {
    this.idle = (this.idle ?? 3.5) + dt; if (!this.board) this.shapesDeal(); if (this.mode.id === 'alan') return this.rope(dt, hands);
    this.seats(); const B = this.board, { U } = this, magnet = this.mode.id === 'ilk';
    for (const s of B.slots) s.hit = Math.max(0, s.hit - dt * 2);
    const settle = (p, s) => { p.fixed = true; p.hx = s.x; p.hy = s.y; s.full = true; s.hit = 1; this.grips.delete(p); if (this.chosen === p) this.chosen = null; const n = B.pieces.filter(q => q.fixed).length; this.chime(SCALE[n - 1]); this.burst(s.x, s.y, p.c, 14, .8); this.bits.push({ ring: true, x: s.x, y: s.y, r: s.r, c: p.c, age: 0, life: .4 }); if (n === B.pieces.length) { this.wonAt = this.clock; this.idle = 0; this.say('level'); this.confetti(); } };
    for (const { thing: p, x, y } of this.carry(dt, hands, B.pieces, { magnet })) {
      const near = B.slots.filter(s => !s.full).sort((a, b) => D(a, { x, y }) - D(b, { x, y }))[0];
      if (!near || D(near, { x, y }) > near.r * 1.25) continue; if (near.s === p.s) settle(p, near); else { p.no = this.clock; this.chime(-12, .3); }
    }
    // Küçüklerde parça doğru yuvaya yaklaşınca bırakmayı beklemeden oturur.
    if (magnet) for (const p of [...this.grips.keys()]) { const s = B.slots.find(s => s.s === p.s && !s.full); if (s && D(s, p) < s.r * .8) settle(p, s); }
    for (const p of B.pieces) { const s = B.slots.find(s => s.s === p.s), want = p.fixed || this.carried(p) && D(s, p) < s.r * 1.3 ? s.a : 0; p.a += (want - p.a) * (1 - Math.exp(-dt * 12)); }
    if (this.wonAt && this.again(dt, hands, magnet)) this.shapesDeal();
  },
  // Yeni tur: büyüklerde kendiliğinden, küçüklerde oka dokununca. Hazır olmadan bir şey değişmez.
  nextSpot() { return { x: this.W / 2, y: this.H * .74, r: this.U * .12 }; },
  again(dt, hands, ask) {
    const age = this.clock - this.wonAt; if (!ask) return age > 2; if (age < .8) return false; const b = this.nextSpot(), on = hands.some(h => D(h.l[8], b) < b.r * 1.1 || !this.touch && D(h.c, b) < b.r);
    this.press = on ? (this.press || 0) + dt : 0; if (!on || !this.touch && this.press < .5) return false; this.press = 0; return true;
  },

  // ---- aynı çevre, farklı alan
  ropeSpot() { const { W, H, U } = this, { S } = this.board, wide = W > H, n = S - 1, c = Math.min(W * (wide ? .42 : .8) / n, H * (wide ? .6 : .44) / n); return { c, x: W / 2 - n * c / 2, y: H * (wide ? .86 : .76), n, wide }; },
  rope(dt, hands) {
    const B = this.board, { S, knob } = B, o = this.ropeSpot(), fit = (x, y) => clamp(Math.round((S + (x - o.x) / o.c - (o.y - y) / o.c) / 2), 1, S - 1), goal = B.goals[B.found.length];
    const rest = () => { knob.hx = o.x + B.w * o.c; knob.hy = o.y - (S - B.w) * o.c; }; knob.r = this.U * .055; rest(); if (this.laid !== B) { this.laid = B; knob.x = knob.hx; knob.y = knob.hy; } knob.fixed = !!this.wonAt;
    const drops = this.carry(dt, hands, [knob]); for (const d of drops) B.w = fit(d.x, d.y);
    if (this.carried(knob)) { const w = fit(knob.x, knob.y); if (w !== B.w) { B.w = w; this.chime(w * (S - w) - 6, .22); } } rest();
    if (drops.length && goal && B.w * (S - B.w) === goal) {
      B.found.push([B.w, S - B.w]); this.chime(SCALE[B.found.length]); this.burst(o.x + B.w * o.c / 2, o.y - (S - B.w) * o.c / 2, '#ffcb2e', 18, 1); if (B.found.length === B.goals.length) { this.wonAt = this.clock; this.say('level'); this.confetti(); } else this.say('star');
    }
    if (this.wonAt && this.clock - this.wonAt > 4) this.shapesDeal();
  },
  ropeDraw(x) {
    const { U, W, H } = this, B = this.board, o = this.ropeSpot(), { c } = o, a = B.w, b = B.S - a, goal = B.goals[B.found.length], X = o.x, Y = o.y, top = Y - b * c;
    x.fillStyle = '#1c1430b0'; x.beginPath(); x.roundRect(X - c * .35, Y - o.n * c - c * .35, (o.n + .7) * c, (o.n + .7) * c, c * .3); x.fill();
    x.fillStyle = '#ffffff40'; for (let i = 0; i <= o.n; i++) for (let j = 0; j <= o.n; j++) { x.beginPath(); x.arc(X + i * c, Y - j * c, c * .05, 0, TAU); x.fill(); }
    const g = x.createLinearGradient(0, top, 0, Y); g.addColorStop(0, '#5fd3ff'); g.addColorStop(1, '#1e7bff'); x.fillStyle = g; for (let i = 0; i < a; i++) for (let j = 1; j <= b; j++) { x.beginPath(); x.roundRect(X + i * c + c * .04, Y - j * c + c * .04, c * .92, c * .92, c * .14); x.fill(); }
    x.lineJoin = 'round'; for (const [k, w] of [[INK, .17], ['#ffcb2e', .1]]) { x.strokeStyle = k; x.lineWidth = c * w; x.strokeRect(X, top, a * c, b * c); }
    const s = Math.min(U * .06, c * .62); this.label(x, String(a), X + a * c / 2, Y - s * .1, s, '#fff'); this.label(x, String(b), X, top + b * c / 2, s, '#fff');
    const k = this.carried(B.knob) ? 1.2 : 1 + .06 * Math.sin(this.clock * 4), q = B.knob, kx = this.carried(q) ? q.x : q.hx, ky = this.carried(q) ? q.y : q.hy; x.fillStyle = '#ff3d5a'; x.strokeStyle = '#fff'; x.lineWidth = U * .01; x.beginPath(); x.arc(kx, ky, q.r * k, 0, TAU); x.fill(); x.stroke();
    if (this.idle > 5 && !this.wonAt) { const f = (this.clock % 2) / 2, e = Math.sin(f * Math.PI), z = U * .13; x.save(); x.globalAlpha = .9; x.drawImage(sprite('el'), kx + e * c - z * .4, ky + e * c - z * .1, z, z); x.restore(); }
    // Yazılar: geniş ekranda iki yanda, dar ekranda tahtanın altında.
    const t = Math.min(U * .058, W * .056), side = W / 2 - o.n * c / 2, L = o.wide ? side / 2 : W * .28, R = o.wide ? W - side / 2 : W * .72, y0 = o.wide ? H * .42 : H * .83;
    if (this.clock > 4) { const m = this.wonAt ? T.sameEdge : fill(T.makeArea, { n: goal }); this.label(x, m, W * (o.wide ? .35 : .5), H * (o.wide ? .15 : .24), Math.min(U * .065, W / m.length * (o.wide ? 1.05 : 1.6)), this.wonAt ? '#7dff9b' : '#ffcb2e'); }
    this.label(x, fill(T.edge, { n: B.S * 2 }), L, y0, t); this.label(x, fill(T.area, { n: a * b }), L, y0 + t * 1.5, t, a * b === goal ? '#7dff9b' : '#fff');
    B.found.forEach(([i, j], n) => this.label(x, `${i} × ${j} = ${i * j}`, R, y0 + n * t * 1.4, t, '#7dff9b'));
  },

  // ---- çizim
  shapesDraw(x) {
    const B = this.board; if (!B) return; if (this.mode.id === 'alan') return this.ropeDraw(x); const { U, W, H } = this;
    for (const s of B.slots) stamp(x, 'yuva', s.s, '#000', s.x, s.y, s.r * (1 + s.hit * .08), s.a);
    const held = p => this.carried(p), list = B.pieces.toSorted((p, q) => held(p) - held(q));
    for (const p of list) { const up = held(p) || this.chosen === p, no = this.clock - (p.no ?? -9), wag = no < .5 ? Math.sin(no * 38) * (1 - no * 2) * p.r * .16 : 0, s = p.r * (p.fixed ? .97 : up ? 1.12 + (held(p) ? 0 : .05 * Math.sin(this.clock * 7)) : .97); stamp(x, up ? 'elde' : p.fixed ? 'oturmuş' : 'parça', p.s, p.c, p.x + wag, p.y - (up ? U * .008 : 0), s, p.a); }
    if (this.wonAt && this.mode.id === 'ilk' && this.clock - this.wonAt > .8) {
      const b = this.nextSpot(), r = b.r * (1 + .05 * Math.sin(this.clock * 5)); x.fillStyle = '#1fc24a'; x.strokeStyle = '#fff'; x.lineWidth = U * .014; x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(b.x - r * .28, b.y - r * .42); x.lineTo(b.x + r * .48, b.y); x.lineTo(b.x - r * .28, b.y + r * .42); x.closePath(); x.fill(); x.stroke();
    }
    // Beklerken yapılacak hareket gösterilir: parçanın hayali yuvasına süzülür.
    const p = this.idle > 5 && !this.wonAt && B.pieces.find(p => !p.fixed); if (p) { const s = B.slots.find(s => s.s === p.s), f = Math.min(1, (this.clock % 2.6) / 1.7), e = f * f * (3 - 2 * f), X = p.x + (s.x - p.x) * e, Y = p.y + (s.y - p.y) * e, z = U * .15; x.save(); x.globalAlpha = .6; stamp(x, 'parça', p.s, p.c, X, Y, p.r * .9, s.a * e); x.globalAlpha = .95; x.drawImage(sprite('el'), X - z * .4, Y - z * .1, z, z); x.restore(); }
    if (this.mode.id === 'ilk' && this.clock > 4 && this.clock < 9) { x.globalAlpha = Math.min(1, 9 - this.clock); const t = T.withAdult; const wide = W > H; this.label(x, t, W * (wide ? .35 : .5), H * (wide ? .14 : .185), Math.min(U * .05, W / t.length * (wide ? 1.05 : 1.6)), '#ffcb2e'); x.globalAlpha = 1; }
  },
});

const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v * k + q[i] * (1 - k)))})`; };
// Biçimler bir kez çizilip saklanır; her karede yalnızca resim basılır.
const stamps = {};
function stamp(x, look, s, c, X, Y, r, a) { const i = stamps[look + s + c] ||= shape(look, s, c), k = r / 100 * 150; x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(i, -k, -k, k * 2, k * 2); x.restore(); }
function shape(look, s, c) {
  const e = document.createElement('canvas'), N = 400; e.width = e.height = N; const x = e.getContext('2d'), R = N / 3, path = (k = 1) => { x.save(); x.scale(R * k, R * k); x.beginPath(); FORMS[s](x); x.restore(); }; x.translate(N / 2, N / 2); x.lineJoin = 'round';
  if (look === 'yuva') {
    path(); x.lineWidth = R * .2; x.strokeStyle = '#ffffff'; x.stroke(); x.fillStyle = '#2a1c55'; x.fill(); x.save(); path(); x.clip(); x.shadowColor = '#000'; x.shadowBlur = R * .22; x.shadowOffsetY = R * .14; x.lineWidth = R * .12; x.strokeStyle = '#1c1430'; x.stroke(); x.stroke(); x.restore(); return e;
  }
  const deep = look === 'oturmuş' ? .03 : .11, tint = (k, w) => blend(c, w, k / 100);
  if (look !== 'oturmuş') { x.save(); x.shadowColor = '#0009'; x.shadowBlur = R * (look === 'elde' ? .2 : .1); x.shadowOffsetY = R * (look === 'elde' ? .24 : .12); path(); x.fillStyle = c; x.fill(); x.restore(); }
  x.lineWidth = R * .1; x.save(); x.translate(0, R * deep); path(); x.fillStyle = x.strokeStyle = tint(58, '#1c1430'); x.fill(); x.stroke(); x.restore();
  const g = x.createLinearGradient(0, -R, 0, R); g.addColorStop(0, tint(72, '#ffffff')); g.addColorStop(.5, c); g.addColorStop(1, tint(86, '#1c1430')); path(); x.fillStyle = x.strokeStyle = g; x.fill(); x.stroke();
  // Üst kenarda ışık
  x.save(); path(); x.clip(); path(.84); x.lineWidth = R * .07; x.strokeStyle = '#ffffff80'; x.stroke(); const h = x.createRadialGradient(-R * .3, -R * .5, 0, -R * .3, -R * .5, R * .9); h.addColorStop(0, '#ffffff88'); h.addColorStop(1, '#ffffff00'); x.fillStyle = h; x.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); x.restore(); return e;
}
