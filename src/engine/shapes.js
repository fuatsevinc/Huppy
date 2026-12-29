// Şekil yerleştir: parçayı tut, taşı, aynı biçimdeki yuvaya bırak. Süre, can ve puan yoktur; yanlış parça sakince yerine döner.
// Son sürümde parça yerine ip vardır: çevre hep aynı kalır, oyuncu köşeyi çekerek istenen alanı bulur.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './more.js';
import './carry.js';
import { speak } from './speak.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pickNew = (a, old) => { const b = a.filter(v => v !== old); return b[Math.random() * b.length | 0]; };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
GAMES.push({ id: 'shapes', icon: 'şekiller', free: true, modes: [{ id: 'ilk' }, { id: 'boy', how: 'shapesSize' }, { id: 'karisik' }, { id: 'resim', how: 'shapesPicture' }, { id: 'benzer' }, { id: 'alan', how: 'pullCorner' }] });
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
  yarım: x => { x.arc(0, .4, .96, Math.PI, TAU); x.closePath(); },
  ay: x => { x.arc(-.05, 0, .92, .9, TAU - .9); x.arc(.42, 0, .73, TAU - 1.38, 1.38, true); x.closePath(); },
};
const COLORS = ['#ff3d5a', '#1e7bff', '#ffb81c', '#1fc24a', '#b14bff', '#ff7a14'], EASY = ['daire', 'kare', 'üçgen', 'yıldız', 'kalp'];
const ALIKE = [['kare', 'dikdörtgen', 'baklava', 'yamuk'], ['daire', 'oval', 'sekizgen', 'altıgen'], ['beşgen', 'altıgen', 'sekizgen', 'daire'], ['oval', 'dikdörtgen', 'yamuk', 'baklava', 'altıgen'], ['kare', 'yamuk', 'beşgen', 'altıgen', 'sekizgen', 'dikdörtgen']];
// Çevrenin yarısı ve istenen alanlar: 1 x 5 ile 2 x 4 aynı ipten çıkar.
const ROPES = [[6, [8, 5]], [5, [6, 4]], [7, [12, 6, 10]], [8, [15, 7, 16]], [9, [20, 14, 18]], [10, [24, 16, 25]]];
// Boya göre: aynı şeklin büyüğü, ortancası, küçüğü.
const SIZES = [[1, .52], [1, .7, .44], [1, .78, .58, .4]];
// Resimler: her parça [şekil, renk, x, y, boy, dönüş]; sıradaki öndekinin üstünde durur. eyes: resim bitince açılan gözler, [x, y, aralık, boy].
const Q = Math.PI / 2, RED = COLORS[0], BLUE = COLORS[1], GOLD = COLORS[2], GREEN = COLORS[3], PURPLE = COLORS[4], ORANGE = COLORS[5];
export const PICTURES = [
  { parts: [['kare', GOLD, 0, .3, .8, 0], ['üçgen', RED, 0, -.86, .74, 0], ['dikdörtgen', BLUE, 0, .56, .33, Q]], eyes: [0, -.13, .24, .12] },
  { parts: [['dikdörtgen', RED, 0, .1, 1, 0], ['yamuk', BLUE, 0, -.8, .62, 0], ['daire', PURPLE, -.52, .68, .36, 0], ['daire', PURPLE, .52, .68, .36, 0]], eyes: [0, .02, .2, .14] },
  { parts: [['yamuk', RED, 0, .6, 1, Math.PI], ['üçgen', ORANGE, .1, -.6, .72, 0], ['daire', GOLD, -.98, -.95, .32, 0]], eyes: [0, .5, .22, .14] },
  { parts: [['daire', BLUE, 0, .85, .85, 0], ['daire', BLUE, 0, -.35, .58, 0], ['kare', PURPLE, 0, -1.1, .38, 0], ['üçgen', ORANGE, 0, .62, .3, Math.PI]], eyes: [0, -.42, .2, .12] },
  { parts: [['oval', ORANGE, -.15, 0, 1, 0], ['üçgen', RED, 1.12, 0, .5, -Q], ['yarım', GOLD, -.1, -.8, .42, 0], ['daire', BLUE, -1.35, -.75, .24, 0]], eyes: [-.62, -.12, .17, .13] },
  { parts: [['kalp', RED, 0, -.72, .56, 0], ['kalp', RED, .72, 0, .56, Q], ['kalp', RED, 0, .72, .56, Math.PI], ['kalp', RED, -.72, 0, .56, -Q], ['daire', GOLD, 0, 0, .38, 0]], eyes: [0, -.06, .13, .1] },
  { parts: [['üçgen', ORANGE, -.6, -.9, .44, 0], ['üçgen', ORANGE, .6, -.9, .44, 0], ['daire', GOLD, 0, 0, 1.08, 0], ['kalp', RED, 0, .3, .3, 0]], eyes: [0, -.22, .36, .17] },
  { parts: [['dikdörtgen', BLUE, 0, .1, .84, Q], ['üçgen', RED, 0, -1.06, .5, 0], ['daire', GOLD, 0, .4, .3, 0], ['üçgen', PURPLE, -.76, .7, .34, 0], ['üçgen', PURPLE, .76, .7, .34, 0], ['baklava', ORANGE, 0, 1.3, .42, 0]], eyes: [0, -.22, .19, .12] },
];
const SCALE = [0, 4, 7, 12, 16, 19];

Object.assign(Game.prototype, {
  chime(n, vol = .5) { try { this.sound?.note(392 * 2 ** (n / 12), vol, .9, 0, 'marimba'); } catch (e) { console.warn(e); } },

  // ---- tur kurma. Tahta yalnızca neyin nerede olduğunu bilir, ölçüleri seats() verir; böylece ekran dönünce tur sürer.
  shapesDeal() {
    const n = this.round = (this.round || 0) + 1, m = this.mode.id; this.wonAt = 0; this.grips?.clear(); this.chosen = null;
    if (m === 'alan') { const [S, goals] = ROPES[(n - 1) % ROPES.length], a = S >> 1, w = goals[0] === a * (S - a) ? 1 : a; this.board = { S, goals, found: [], w, knob: { x: 0, y: 0 } }; return; }
    if (m === 'boy') { const k = SIZES[Math.min(2, n >> 1)], s = pickNew(['daire', 'kare', 'üçgen', 'yıldız', 'kalp', 'beşgen'], this.board?.pieces[0].s), cols = mix(COLORS); this.board = { pieces: mix(k).map((k, i) => ({ s, k, c: cols[i], x: 0, y: 0, a: 0 })), slots: mix(k).map(k => ({ s, k, a: 0, hit: 0 })) }; return; }
    if (m === 'resim') { const pic = (n - 1) % PICTURES.length, all = PICTURES[pic].parts; this.board = { pic, pieces: mix(all).map(([s, c, , , k, a]) => ({ s, k, c, x: 0, y: 0, a, rest: a })), slots: all.map(([s, , px, py, k, a]) => ({ s, k, px, py, a, hit: 0 })) }; return; }
    const old = this.board?.pieces.map(p => p.s) || [], fresh = EASY.filter(s => !old.includes(s));
    const set = m === 'ilk' ? mix(fresh).slice(0, 2) : m === 'karisik' ? mix(Object.keys(FORMS).filter(s => !['yamuk', 'sekizgen', 'altıgen', 'yarım'].includes(s))).slice(0, Math.min(6, 2 + n)) : mix(ALIKE[(n - 1) % ALIKE.length]);
    const cols = mix(COLORS), one = cols[0], tilt = m === 'ilk' || m === 'karisik' && n < 3 ? 0 : .5;
    this.board = { pieces: set.map((s, i) => ({ s, c: m === 'benzer' ? one : cols[i], x: 0, y: 0, a: 0 })), slots: mix(set).map(s => ({ s, a: tilt * rnd(-1, 1), hit: 0 })) };
  },
  // Resim: geniş ekranda solda resim sağda parçalar, dar ekranda üstte resim altta parçalar.
  pictureSeats() {
    const { W, H, U } = this, B = this.board, wide = W > H, P = B.slots, min = (f, g) => Math.min(...P.map(p => p[f] - p.k * g)), max = (f, g) => Math.max(...P.map(p => p[f] + p.k * g)), x0 = min('px', .92), x1 = max('px', .92), y0 = min('py', .88), y1 = max('py', .88);
    const box = wide ? { x: W * .3, y: H * .555, w: W * .46, h: H * .67 } : { x: W / 2, y: H * .405, w: W * .84, h: H * .35 }, z = Math.min(box.w / (x1 - x0), box.h / (y1 - y0), U * .3), cx = box.x - (x0 + x1) / 2 * z, cy = box.y - (y0 + y1) / 2 * z; B.at = { x: cx, y: cy, z };
    for (const s of P) Object.assign(s, { x: cx + s.px * z, y: cy + s.py * z, r: s.k * z });
    const n = B.pieces.length, cols = wide ? 2 : Math.min(3, n), rows = Math.ceil(n / cols), tray = wide ? { x: W * .765, y: H * .3, w: W * .4, h: H * .55 } : { x: W / 2, y: H * .61, w: W * .94, h: H * .25 }, cw = Math.min(tray.w / cols, U * .42), ch = tray.h / rows, small = Math.min(1, Math.min(cw, ch) * .46 / (Math.max(...B.pieces.map(p => p.k)) * z));
    return B.pieces.map((p, i) => { const row = i / cols | 0, c = Math.min(cols, n - row * cols); return { x: tray.x + (i % cols - (c - 1) / 2) * cw, y: tray.y + ch * (row + .5), r: p.k * z, small }; });
  },
  // Parçanın yuvası: oturmuşsa kendi yuvası, değilse aynı biçim ve boydaki en yakın boş yuva.
  slotFor(p, at = p) { return p.slot || this.board.slots.filter(s => !s.full && s.s === p.s && s.k === p.k).sort((a, b) => D(a, at) - D(b, at))[0]; },
  seats() {
    if (this.board.pic != null) {
      const B = this.board, T = this.pictureSeats(), moved = this.laid !== B; this.laid = B;
      B.pieces.forEach((p, i) => { const t = T[i], h = p.slot || t, to = p.fixed || this.carried(p) ? t.r : t.r * t.small; p.hx = h.x; p.hy = h.y; if (moved) { p.x = h.x; p.y = h.y; p.r = to; } else p.r += (to - p.r) * .25; }); return;
    }
    const { W, H, U } = this, B = this.board, n = B.pieces.length, cols = W > H ? n : n > 4 ? 3 : n > 3 ? 2 : n, rows = Math.ceil(n / cols), tight = W > H && n > 2, zone = H * (tight ? .28 : .335), y1 = H * (tight ? .29 : W > H ? .19 : .215), y2 = H * (tight ? .63 : W > H ? .555 : .575);
    const r = Math.min(U * (n > 2 ? .15 : .165), W * .94 / cols * .43, zone / rows * .465), step = Math.min(W * .94 / cols, r * (n > 2 ? 3 : 3.4)), at = (i, y0) => { const row = i / cols | 0, c = Math.min(cols, n - row * cols); return { x: W / 2 + (i % cols - (c - 1) / 2) * step, y: y0 + zone * (row + .5) / rows }; };
    B.slots.forEach((s, i) => Object.assign(s, at(i, y1), { r: r * (s.k || 1) })); const moved = this.laid !== B; this.laid = B;
    B.pieces.forEach((p, i) => { const h = p.slot || at(i, y2); p.hx = h.x; p.hy = h.y; p.r = r * (p.k || 1); if (moved) { p.x = h.x; p.y = h.y; } });
  },
  shapes(dt, hands) {
    this.idle = (this.idle ?? 3.5) + dt; if (!this.board) this.shapesDeal(); if (this.mode.id === 'alan') return this.rope(dt, hands);
    this.seats(); const B = this.board, { U } = this, magnet = this.mode.id === 'ilk';
    for (const s of B.slots) s.hit = Math.max(0, s.hit - dt * 2);
    const wide = s => Math.max(s.r, U * .06) * 1.25, settle = (p, s) => { p.fixed = true; p.slot = s; this.shapesName(p, s); p.hx = s.x; p.hy = s.y; s.full = true; s.hit = 1; this.grips.delete(p); if (this.chosen === p) this.chosen = null; const n = B.pieces.filter(q => q.fixed).length; this.chime(SCALE[n - 1]); this.burst(s.x, s.y, p.c, 14, .8); this.bits.push({ ring: true, x: s.x, y: s.y, r: s.r, c: p.c, age: 0, life: .4 }); if (n === B.pieces.length) { this.wonAt = this.clock; this.idle = 0; this.say('level'); this.confetti(); } };
    for (const { thing: p, x, y } of this.carry(dt, hands, B.pieces, { magnet })) {
      const own = this.slotFor(p, { x, y }), close = s => D(s, { x, y }) <= wide(s);
      if (own && close(own)) settle(p, own); else if (B.slots.some(s => !s.full && close(s))) { p.no = this.clock; this.chime(-12, .3); }
    }
    // Küçüklerde parça doğru yuvaya yaklaşınca bırakmayı beklemeden oturur.
    if (magnet) for (const p of [...this.grips.keys()]) { const s = this.slotFor(p); if (s && D(s, p) < s.r * .8) settle(p, s); }
    for (const p of B.pieces) { const s = this.slotFor(p), want = p.fixed || this.carried(p) && D(s, p) < wide(s) ? s.a : p.rest || 0; p.a += Math.atan2(Math.sin(want - p.a), Math.cos(want - p.a)) * (1 - Math.exp(-dt * 12)); }
    if (this.wonAt && this.again(dt, hands, magnet)) this.shapesDeal();
  },
  // Oturan şeklin adı yazılır; cihazda duran uygun bir ses varsa okunur.
  shapesName(p, s) { const t = T.shapeNames[Object.keys(FORMS).indexOf(p.s)]; this.pops.push({ t, x: clamp(s.x, this.W * .16, this.W * .84), y: s.y + s.r * .2, age: -.7, c: '#fff' }); try { speak([t], (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)); } catch (e) { console.warn(e); } },
  // Yeni tur: büyüklerde kendiliğinden, küçüklerde oka dokununca. Hazır olmadan bir şey değişmez.
  nextSpot() { return { x: this.W / 2, y: this.H * .74, r: this.U * .12 }; },
  again(dt, hands, ask) {
    const age = this.clock - this.wonAt; if (!ask) return age > (this.board.pic != null ? 4 : 2); if (age < .8) return false; const b = this.nextSpot(), on = hands.some(h => D(h.l[8], b) < b.r * 1.1 || !this.touch && D(h.c, b) < b.r);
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
      B.found.push([B.w, S - B.w]); B.show = { w: B.w, at: this.clock }; this.chime(SCALE[B.found.length]); this.burst(o.x + B.w * o.c / 2, o.y - (S - B.w) * o.c / 2, '#ffcb2e', 18, 1); if (B.found.length === B.goals.length) { this.wonAt = this.clock; this.say('level'); this.confetti(); } else this.say('star');
    }
    if (this.wonAt && this.clock - this.wonAt > 4) this.shapesDeal();
  },
  ropeDraw(x) {
    const { U, W, H } = this, B = this.board, o = this.ropeSpot(), { c } = o, a = B.w, b = B.S - a, goal = B.goals[B.found.length], X = o.x, Y = o.y, top = Y - b * c;
    x.fillStyle = '#1c1430b0'; x.beginPath(); x.roundRect(X - c * .35, Y - o.n * c - c * .35, (o.n + .7) * c, (o.n + .7) * c, c * .3); x.fill();
    x.fillStyle = '#ffffff40'; for (let i = 0; i <= o.n; i++) for (let j = 0; j <= o.n; j++) { x.beginPath(); x.arc(X + i * c, Y - j * c, c * .05, 0, TAU); x.fill(); }
    const g = x.createLinearGradient(0, top, 0, Y); g.addColorStop(0, '#5fd3ff'); g.addColorStop(1, '#1e7bff'); x.fillStyle = g; for (let i = 0; i < a; i++) for (let j = 1; j <= b; j++) { x.beginPath(); x.roundRect(X + i * c + c * .04, Y - j * c + c * .04, c * .92, c * .92, c * .14); x.fill(); }
    x.lineJoin = 'round'; for (const [k, w] of [[INK, .17], ['#ffcb2e', .1]]) { x.strokeStyle = k; x.lineWidth = c * w; x.strokeRect(X, top, a * c, b * c); }
    // İstenen alan bulununca kareler sayılır, bir ışık çevreyi dolaşır: alan içerisi, çevre kenarıdır.
    const since = B.show?.w === a && !this.carried(B.knob) ? this.clock - B.show.at : 9; if (since < 2.6) {
      const each = Math.min(.14, 1.7 / (a * b)); for (let i = 0; i < a * b; i++) if (since > i * each) { const X0 = X + (i % a) * c, Y0 = Y - ((i / a | 0) + 1) * c; x.fillStyle = '#ffffff50'; x.beginPath(); x.roundRect(X0 + c * .04, Y0 + c * .04, c * .92, c * .92, c * .14); x.fill(); this.label(x, String(i + 1), X0 + c / 2, Y0 + c / 2, c * .4, '#fff'); }
      let d = Math.min(1, since / 1.7) * 2 * B.S, px = X, py = Y; x.strokeStyle = '#7dff9b'; x.lineWidth = c * .13; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); for (const [dx, dy, len] of [[1, 0, a], [0, -1, b], [-1, 0, a], [0, 1, b]]) { const m = Math.min(d, len); if (m <= 0) break; px += dx * m * c; py += dy * m * c; d -= m; x.lineTo(px, py); } x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, c * .13, 0, TAU); x.fill();
    }
    const s = Math.min(U * .06, c * .62); if (since >= 2.6) { this.label(x, String(a), X + a * c / 2, Y - s * .1, s, '#fff'); this.label(x, String(b), X, top + b * c / 2, s, '#fff'); }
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
    const held = p => this.carried(p), hop = B.pic != null && this.wonAt ? Math.abs(Math.sin((this.clock - this.wonAt) * 5)) * U * .025 * Math.max(0, 1 - (this.clock - this.wonAt) / 3) : 0;
    const piece = p => { const up = held(p) || this.chosen === p, no = this.clock - (p.no ?? -9), wag = no < .5 ? Math.sin(no * 38) * (1 - no * 2) * p.r * .16 : 0, s = p.r * (p.fixed ? .97 : up ? 1.12 + (held(p) ? 0 : .05 * Math.sin(this.clock * 7)) : .97); stamp(x, up ? 'elde' : p.fixed ? 'oturmuş' : 'parça', p.s, p.c, p.x + wag, p.y - (up ? U * .008 : 0) - (p.fixed ? hop : 0), s, p.a); };
    // Resimde bir yuva ötekinin üstünde olabilir: yuvalar ve oturan parçalar aynı sırayla çizilir, eldeki parça en üstte kalır.
    for (const s of B.slots) { const p = B.pieces.find(p => p.slot === s); if (p) piece(p); else stamp(x, 'yuva', s.s, '#000', s.x, s.y, s.r * (1 + s.hit * .08), s.a); }
    for (const p of B.pieces) if (!p.fixed && !held(p)) piece(p); for (const p of B.pieces) if (held(p)) piece(p);
    if (hop || B.pic != null && this.wonAt) { const [ex, ey, gap, er] = PICTURES[B.pic].eyes, { x: X, y: Y, z } = B.at, open = clamp((this.clock - this.wonAt - .7) * 5, 0, 1), blink = (this.clock - this.wonAt) % 1.7 > 1.55 ? .15 : 1; if (open) { for (const d of [-1, 1]) for (const [c, k, o] of [[INK, 1.18, 0], ['#fff', 1, 0], [INK, .56, .18]]) { x.fillStyle = c; x.beginPath(); x.ellipse(X + (ex + d * gap) * z, Y + (ey + o * er) * z - hop, er * k * z, er * k * z * open * blink, 0, 0, TAU); x.fill(); } x.strokeStyle = INK; x.lineWidth = er * .34 * z; x.lineCap = 'round'; x.beginPath(); x.arc(X + ex * z, Y + (ey + er * 1.2) * z - hop, gap * .8 * z, .5, Math.PI - .5); x.stroke(); } }
    if (this.wonAt && this.mode.id === 'ilk' && this.clock - this.wonAt > .8) {
      const b = this.nextSpot(), r = b.r * (1 + .05 * Math.sin(this.clock * 5)); x.fillStyle = '#1fc24a'; x.strokeStyle = '#fff'; x.lineWidth = U * .014; x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(b.x - r * .28, b.y - r * .42); x.lineTo(b.x + r * .48, b.y); x.lineTo(b.x - r * .28, b.y + r * .42); x.closePath(); x.fill(); x.stroke();
    }
    // Beklerken yapılacak hareket gösterilir: parçanın hayali yuvasına süzülür.
    const p = this.idle > 5 && !this.wonAt && B.pieces.find(p => !p.fixed); if (p) { const s = this.slotFor(p), a0 = p.rest || 0, f = Math.min(1, (this.clock % 2.6) / 1.7), e = f * f * (3 - 2 * f), X = p.x + (s.x - p.x) * e, Y = p.y + (s.y - p.y) * e, z = U * .15; x.save(); x.globalAlpha = .6; stamp(x, 'parça', p.s, p.c, X, Y, p.r * .9, a0 + (s.a - a0) * e); x.globalAlpha = .95; x.drawImage(sprite('el'), X - z * .4, Y - z * .1, z, z); x.restore(); }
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
