// Dinozor kazısı: el toprağı süpürür, altından kemikler çıkar; sonra kemiklerin hangi dinozora ait olduğu bulunur.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .55, DIGS = 5, COLS = 46, ROWS = 40, DONE = .82;
// m: yaklaşık boyu (metre), et: etçil mi, like: iskeleti ona en çok benzeyenler. Adlar T.digNames içinde aynı sıradadır.
export const DINOS = [
  { id: 'trex', m: 12, et: true, like: ['hizli', 'yelken'] }, { id: 'uc', m: 9, like: ['zirh', 'plaka'] }, { id: 'plaka', m: 9, like: ['zirh', 'uc', 'yelken'] }, { id: 'uzun', m: 22, like: ['ibik'] },
  { id: 'zirh', m: 7, like: ['plaka', 'uc'] }, { id: 'ibik', m: 9, like: ['trex', 'uzun'] }, { id: 'hizli', m: 2, et: true, like: ['trex', 'yelken'] }, { id: 'yelken', m: 14, et: true, like: ['trex', 'hizli', 'plaka'] },
];
// brush: fırçanın yarıçapı (kazı alanının yüksekliğine göre). Zor sürümde kartlar baştan açıktır; ne kadar az kazılırsa o kadar çok yıldız kalır.
export const RULES = { kolay: { cards: 3, brush: .12 }, zor: { cards: 4, brush: .085, early: [.35, .65] } };
GAMES.push({ id: 'dig', icon: 'fosil', art: DINOS.flatMap(d => ['d-' + d.id, 'k-' + d.id]), behind: true, modes: [{ id: 'kolay', stars: [6, 10, 14] }, { id: 'zor', stars: [6, 10, 14] }] });
SPRITES.push('fosil');
// Kemiklerin bulunduğu alan: kazılan pay yalnızca buraya göre sayılır, köşeleri süpürmek gerekmez.
const CORE = Array.from({ length: COLS * ROWS }, (_, i) => Math.hypot(((i % COLS + .5) / COLS - .5) / .42, ((i / COLS | 0) + .5) / ROWS / .43 - .5 / .43) < 1), CORES = CORE.filter(Boolean).length;
export function newDig(mode, dino) { const R = RULES[mode], me = DINOS[dino], like = mixed(me.like).slice(0, mode === 'zor' ? 2 : 0), rest = mixed(DINOS.filter(d => d !== me && !like.includes(d.id) && (mode === 'zor' || !me.like.includes(d.id))).map(d => d.id)); return mixed([me.id, ...like, ...rest].slice(0, R.cards)); }

Object.assign(Game.prototype, {
  digPlace(ask = this.dig_?.ask ?? 1) {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, n = RULES[this.mode.id].cards, top = wide ? H * .29 : U * (slim ? .61 : .52), end = wide ? H * .875 : H - U * (slim ? .3 : .25), all = end - top, AR = COLS / ROWS;
    let site, card; if (wide) { const h = Math.min(all, W * .52 / AR); site = { x: mix(W * .5, W * .33, ask), y: (top + end) / 2, h }; const cw = W * .15, ch = all / 2; card = { hw: Math.min(cw * .47, ch * .6), hh: Math.min(ch * .47, cw * .6), at: i => ({ x: W * .765 + (n === 3 && i === 2 ? 0 : i % 2 - .5) * cw, y: top + ((i / 2 | 0) + .5) * ch }) }; }
    else { const big = Math.min(all, W * .94 / AR), h = Math.min(big, all * (slim ? .68 : .62)), ch = Math.min(all - h, W * .34), cw = W * .95 / n, free = (all - h - ch) / 2; site = { x: W / 2, y: mix((top + end) / 2, top + free + h / 2, ask), h: mix(big, h, ask) }; card = { hw: Math.min(cw * .47, ch * .6), hh: Math.min(ch * .46, cw * .6), at: i => ({ x: W / 2 + (i - (n - 1) / 2) * cw, y: top + free + h + ch * .54 }) }; }
    site.w = site.h * AR; return { top, end, site, card, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, stars: wide ? { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) } : { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 } };
  },
  digSpots() { const Q = this.dig_; if (!Q || Q.phase === 'won' || Q.phase === 'kaz' && this.mode.id === 'kolay' || Q.ask < .9) return []; const c = this.digPlace().card; return Q.cards.map((id, i) => ({ id: 'k' + i, i, dino: id, hw: c.hw, hh: c.hh, r: Math.min(c.hw, c.hh), ...c.at(i) })).filter(b => !Q.out.includes(b.dino)); },
  // Yakından bakılabilecekler (closeup.js).
  digCloseups() { const Q = this.dig_; return this.digSpots().length ? Q.cards.map(id => ({ name: 'd-' + id, label: T.digNames[DINOS.findIndex(d => d.id === id)] })) : []; },
  digDeal() {
    const o = this.dig_, bag = o?.bag || mixed(DINOS.map((_, i) => i)), k = (o?.k ?? -1) + 1, hard = this.mode.id === 'zor', dino = bag[k];
    this.dig_ = { k, bag, dino, me: DINOS[dino].id, cards: newDig(this.mode.id, dino), sand: new Float32Array(COLS * ROWS).fill(1), dug: 0, dirty: true, out: [], grains: [], no: 9, phase: 'kaz', ask: hard ? 1 : o ? o.ask : 0, flip: hard && Math.random() < .5, t: 0, idle: 0, rub: 0, hold: {}, locks: [], over: false };
  },
  digStars() { const Q = this.dig_, E = RULES[this.mode.id].early; return Math.max(1, (E ? Q.dug <= E[0] ? 3 : Q.dug <= E[1] ? 2 : 1 : 3) - Q.out.length); },
  // Parmağın iki kare arasındaki yolu boyunca toprağı kaldırır.
  digSweep(a, b) {
    const Q = this.dig_, { site: S } = this.digPlace(), c = S.h / ROWS, r = RULES[this.mode.id].brush * ROWS, g = p => [(p.x - S.x + S.w / 2) / c, (p.y - S.y + S.h / 2) / c], [x0, y0] = g(a), [x1, y1] = g(b), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy; if (!l2) return; let gone = 0;
    for (let j = Math.max(0, Math.floor(Math.min(y0, y1) - r)); j < Math.min(ROWS, Math.ceil(Math.max(y0, y1) + r)); j++) for (let i = Math.max(0, Math.floor(Math.min(x0, x1) - r)); i < Math.min(COLS, Math.ceil(Math.max(x0, x1) + r)); i++) {
      const px = i + .5, py = j + .5, t = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1), d = Math.hypot(px - x0 - dx * t, py - y0 - dy * t) / r, v = clamp((d - .72) / .28, 0, 1), k = j * COLS + i; if (v >= Q.sand[k]) continue; if (CORE[k] && Q.sand[k] >= .5 && v < .5) Q.dug += 1 / CORES; gone += Q.sand[k] - v; Q.sand[k] = v;
    }
    if (gone < .5) return; Q.dirty = true; Q.idle = 0; Q.rub += gone; const v = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / v, uy = (b.y - a.y) / v; for (let i = 0; i < Math.min(5, gone); i++) if (Q.grains.length < 140) Q.grains.push({ x: b.x + (Math.random() - .5) * r * c, y: b.y + (Math.random() - .5) * r * c, vx: (ux * .5 + Math.random() - .5) * S.h * .8, vy: (uy * .5 - Math.random() * .8) * S.h * .8, r: c * (.18 + Math.random() * .4), t: 0 });
    if (Q.rub > 26) { Q.rub = 0; this.say('whoosh', .35); }
  },
  dig(dt, hands) {
    this.stars = this.mode.stars; if (!this.dig_) this.digDeal(); const Q = this.dig_, hard = this.mode.id === 'zor'; Q.t += dt; Q.no += dt; for (const p of Q.grains) { p.t += dt; p.vy += this.U * 2.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } Q.grains = Q.grains.filter(p => p.t < .6);
    const to = hard || Q.phase === 'sor' || Q.phase === 'won' ? 1 : 0; Q.ask += clamp(to - Q.ask, -dt * 2.4, dt * 2.4);
    // Kazı bitince ya da dinozor bilinince kalan toprak kendiliğinden uçar.
    if (Q.phase !== 'kaz') { let left = 0; for (let i = 0; i < Q.sand.length; i++) if (Q.sand[i] > 0) { Q.sand[i] = Math.max(0, Q.sand[i] - dt * 2.2); left++; } if (left) Q.dirty = true; }
    if (Q.phase === 'won') { if (Q.t > 4.2) { if (Q.k >= DIGS - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.digDeal(); } return; }
    Q.idle += dt; const seen = hands.filter(h => !h.lost);
    if (Q.phase === 'kaz' && Q.t > .3) for (const h of seen) { const a = h.p[8], b = h.l[8]; if (!h.tap && !h.fresh && Math.hypot(b.x - a.x, b.y - a.y) < this.U * .6) this.digSweep(a, b); }
    if (Q.phase === 'kaz' && !hard && Q.dug >= DONE) { Q.phase = 'sor'; Q.t = Q.idle = 0; this.chime(12, .5); const S = this.digPlace().site; this.burst(S.x, S.y, '#ffd98a', 24); return; }
    if (Q.t < .5) return; const over = (h, b) => Math.abs(h.l[8].x - b.x) < b.hw * 1.02 && Math.abs(h.l[8].y - b.y) < b.hh * 1.04; Q.locks = Q.locks.filter(b => seen.some(h => over(h, b)));
    for (const b of this.digSpots()) { const on = !Q.locks.some(l => l.id === b.id) && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] < 1) continue; Q.hold[b.id] = 0; if (!this.touch) Q.locks.push(b); this.digPick(b.i); return; }
  },
  digPick(i) {
    const Q = this.dig_, id = Q.cards[i], p = this.digPlace().card.at(i); Q.idle = 0; if (id !== Q.me) { Q.out.push(id); Q.no = 0; this.series = 0; this.say('miss', .6); return; }
    const n = this.digStars(), S = this.digPlace(1).site; Q.won = n; Q.phase = 'won'; Q.t = 0; Q.hold = {}; this.say('star'); this.burst(p.x, p.y, '#7dff9b', 18); this.burst(S.x, S.y, '#ffd83d', 26); this.gain(n, S.x, S.y - S.h * .4); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0;
  },
  // İpucu: uzun beklenince ya da iki yanlıştan sonra doğru kart sallanır.
  digHint() { const Q = this.dig_; return Q.phase !== 'won' && this.digSpots().length && (Q.out.length > 1 || Q.idle > 18) ? Q.cards.indexOf(Q.me) : -1; },
  digWord() { const Q = this.dig_, w = T.digWords; return Q.phase === 'won' ? T.digNames[Q.dino] : Q.no < 2.2 ? w[2] : Q.phase === 'sor' ? w[1] : this.mode.id === 'zor' ? w[3] : w[0]; },

  // ---- çizim
  digDraw(x) {
    const Q = this.dig_; if (!Q || this.over) return; const { U, W, H } = this, P = this.digPlace(), S = P.site, t = this.clock, cam = !this.touch, won = Q.phase === 'won', L = S.x - S.w / 2, Y0 = S.y - S.h / 2, c = S.h / ROWS;
    const fit = (s, X, Y, z, w, col, edge) => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (edge) { x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); } x.fillStyle = col; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : 1; desert(x, W, H, t);
    x.globalAlpha = cam ? .72 : 1; x.beginPath(); x.roundRect(L, Y0, S.w, S.h, U * .03); x.fillStyle = '#7a4a28'; x.fill(); x.save(); x.clip(); pebbles(x, L, Y0, S, Q.k); x.restore(); x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el kemiklerin ve kalan toprağın arkasında
    x.save(); x.beginPath(); x.roundRect(L, Y0, S.w, S.h, U * .03); x.clip();
    const live = won ? clamp((Q.t - .35) * 1.6, 0, 1) : 0, s0 = S.h * 1.1, s = mix(s0, S.h * .92, live), X = mix(S.x, S.x - S.w * .08, live), Y = mix(S.y, S.y - S.h * .03, live), put = (img, a) => { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(X, Y + (live >= 1 ? -Math.abs(Math.sin(t * 5)) * S.h * .03 : 0)); x.scale(Q.flip ? -1 : 1, 1); x.drawImage(img, -s / 2, -s / 2, s, s); x.restore(); };
    if (live > 0) { x.globalAlpha = live; const g = x.createLinearGradient(0, Y0, 0, Y0 + S.h); g.addColorStop(0, '#aee6ff'); g.addColorStop(.72, '#e9fbff'); g.addColorStop(.73, '#8fd65a'); g.addColorStop(1, '#4fa83a'); x.fillStyle = g; x.fillRect(L, Y0, S.w, S.h); x.globalAlpha = 1; }
    if (live > 0) put(sprite('k-' + Q.me), 1 - live); put(sticker('d-' + Q.me), live);
    // Yanındaki çocuk gerçek boy oranındadır: dinozorun ne kadar büyük olduğu görülür.
    if (live >= 1) { const D = DINOS[Q.dino], m = s * .775 / D.m, h = 1.25 * m, gx = Math.min(L + S.w * .93 - h * .12, X + s * .45), gy = Y + s * .39; child(x, gx, gy, h); const z = S.h * .085, bw = z * 6.4, by = Y0 + S.h - z * .95; x.beginPath(); x.roundRect(S.x - bw / 2, by - z * .72, bw, z * 1.44, z * .7); x.fillStyle = '#fffdf4'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); (D.et ? meat : leaf)(x, S.x - bw * .33, by, z * .55); fit(`≈ ${D.m} m`, S.x + bw * .1, by + z * .05, z, bw * .6, INK); }
    this.digSand(x, L, Y0, S, cam, live > 0); x.restore();
    x.beginPath(); x.roundRect(L, Y0, S.w, S.h, U * .03); x.strokeStyle = '#ffdf9e'; x.lineWidth = U * .014; x.stroke(); x.strokeStyle = INK; x.lineWidth = U * .004; x.stroke();
    for (const p of Q.grains) { x.globalAlpha = 1 - p.t / .6; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fillStyle = '#e9bd77'; x.fill(); } x.globalAlpha = 1;
    // Kolay sürümde ilk kazının başında nasıl süpürüleceğini gösteren iz.
    if (Q.phase === 'kaz' && Q.dug < .03 && Q.k === 0 && this.mode.id === 'kolay') { const u = Math.sin(t * 3.2), gx = S.x + u * S.w * .26, gy = S.y + Math.cos(t * 6.4) * S.h * .04; x.globalAlpha = .85; x.beginPath(); x.moveTo(S.x - S.w * .26, S.y); x.lineTo(S.x + S.w * .26, S.y); x.strokeStyle = '#ffffff90'; x.lineWidth = U * .012; x.setLineDash([U * .02, U * .03]); x.stroke(); x.setLineDash([]); brush(x, gx, gy, S.h * .13, u * .3); x.globalAlpha = 1; }
    if (Q.phase !== 'won' && Q.ask > .9 && (Q.phase === 'sor' || this.mode.id === 'zor')) { const hint = this.digHint(), k = Q.phase === 'sor' ? clamp(Q.t * 3 - .6, .01, 1) : 1; Q.cards.forEach((id, i) => { const p = P.card.at(i), out = Q.out.includes(id), z = k * (hint === i ? 1 + .035 * Math.sin(t * 8) : 1), hw = P.card.hw * z, hh = P.card.hh * z, q = Math.min(hw, hh) * 1.95; x.save(); x.globalAlpha = out ? .5 : 1; x.beginPath(); x.roundRect(p.x - hw, p.y - hh, hw * 2, hh * 2, U * .025); x.fillStyle = hint === i ? '#fff3b0' : '#fffdf4'; x.fill(); x.strokeStyle = hint === i ? '#ff9a1f' : '#ffc21f'; x.lineWidth = U * .01; x.stroke(); x.drawImage(sprite('d-' + id), p.x - q / 2, p.y - q / 2, q, q);
      if (out) { const r = q * .26; x.globalAlpha = 1; x.beginPath(); x.moveTo(p.x - r, p.y - r); x.lineTo(p.x + r, p.y + r); x.moveTo(p.x + r, p.y - r); x.lineTo(p.x - r, p.y + r); x.strokeStyle = '#d92c48'; x.lineWidth = r * .32; x.stroke(); } const h = Q.hold['k' + i] || 0; if (h > .03 && cam) { x.beginPath(); x.arc(p.x, p.y, Math.min(hw, hh) * .8, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .014; x.stroke(); } x.restore(); }); }
    const Tx = P.text; fit(this.digWord(), Tx.x, Tx.y, Tx.z * (won ? 1.25 : 1), Tx.w, won ? '#ffe14d' : '#fff', true); const n = won ? Q.won : this.digStars(), St = P.stars; for (let i = 0; i < 3; i++) star(x, St.x + (i - 1) * St.r * 2.5, St.y, St.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffe14d' : '#ffffff60'); x.restore();
  },
  // Toprak örtüsü: hazır kum dokusu, ızgaradaki kalan toprak kadar görünür. Yalnızca değişince yeniden kurulur.
  // Kemikler yalnızca süpürülen yerde çizilir: kamerada kum yarı saydamdır, altındaki iskelet belli olmamalı.
  digSand(x, L, Y0, S, cam, shown) {
    const Q = this.dig_, C = this.digCover ||= { mask: document.createElement('canvas'), out: document.createElement('canvas'), bone: document.createElement('canvas') }, w = 690, h = w * ROWS / COLS; if (!C.tex) { C.mask.width = COLS; C.mask.height = ROWS; C.out.width = C.bone.width = w; C.out.height = C.bone.height = h; C.tex = sandy(w, h); }
    if (Q.dirty || C.of !== Q) { C.of = Q; Q.dirty = false; const m = C.mask.getContext('2d'), d = m.createImageData(COLS, ROWS); for (let i = 0; i < Q.sand.length; i++) { d.data[i * 4] = 60; d.data[i * 4 + 1] = 30; d.data[i * 4 + 2] = 12; d.data[i * 4 + 3] = 255 * clamp(Q.sand[i] * 1.15, 0, 1); } m.putImageData(d, 0, 0); const o = C.out.getContext('2d'); o.globalCompositeOperation = 'copy'; o.imageSmoothingQuality = 'high'; o.drawImage(C.mask, 0, 0, w, h); o.globalCompositeOperation = 'source-in'; o.drawImage(C.tex, 0, 0); const b = C.bone.getContext('2d'), s = h * 1.1; b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, w, h); b.save(); b.translate(w / 2, h / 2); b.scale(Q.flip ? -1 : 1, 1); b.drawImage(sprite('k-' + Q.me), -s / 2, -s / 2, s, s); b.restore(); b.globalCompositeOperation = 'destination-out'; b.drawImage(C.out, 0, 0); }
    x.globalAlpha = .45; x.drawImage(C.mask, L + S.h * .006, Y0 + S.h * .016, S.w, S.h); x.globalAlpha = cam ? .78 : 1; x.drawImage(C.out, L, Y0, S.w, S.h); x.globalAlpha = 1; if (!shown) x.drawImage(C.bone, L, Y0, S.w, S.h);
  },
  // El toprağın arkasında kaldığı için fırçanın değdiği yer önde bir halkayla gösterilir.
  digFront(x, hands) { const { U } = this, Q = this.dig_, r = Q?.phase === 'kaz' ? RULES[this.mode.id].brush * this.digPlace().site.h : U * .022; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, r, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Sabit dağılım: aynı sayı hep aynı yere düşer, çizim titremez.
const spread = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function sandy(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f3cd8c'); g.addColorStop(1, '#dca85c'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.beginPath(); const y = spread(i) * h, X = spread(i + 50) * w, l = 30 + spread(i + 90) * 70; x.moveTo(X - l, y); x.quadraticCurveTo(X, y - 9, X + l, y); x.strokeStyle = i % 2 ? '#fff0c850' : '#a86f2c3a'; x.lineWidth = 3; x.stroke(); } for (let i = 0; i < 1500; i++) { x.fillStyle = ['#b97f3a70', '#fff3d080', '#8d5a2450'][i % 3]; const r = .6 + spread(i + 7) * 1.7; x.fillRect(spread(i * 2) * w, spread(i * 2 + 1) * h, r, r); } return c; }
function desert(x, W, H, t) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3fa9e8'); g.addColorStop(.45, '#ffe3ad'); g.addColorStop(1, '#f0b260'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.beginPath(); x.arc(W * .1, H * .13, Math.min(W, H) * (.06 + .003 * Math.sin(t * 2)), 0, TAU); x.fillStyle = '#fff2a8'; x.fill(); for (const [y, a, c] of [[.42, .05, '#e59a4e'], [.56, .04, '#d9843c'], [.74, .03, '#c56f2f']]) { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 12; i++) x.lineTo(i / 12 * W, H * (y + Math.sin(i * 1.1 + y * 20) * a)); x.lineTo(W, H); x.fillStyle = c; x.fill(); } }
function pebbles(x, L, Y, S, k) { for (let i = 0; i < 34; i++) { const j = i + k * 40, r = S.h * (.006 + spread(j + 9) * .018); x.beginPath(); x.ellipse(L + spread(j) * S.w, Y + spread(j + 200) * S.h, r * 1.4, r, spread(j) * 3, 0, TAU); x.fillStyle = ['#8f5c36', '#643a1d', '#9c6a42'][i % 3]; x.fill(); } }
function brush(x, X, Y, s, a) { x.save(); x.translate(X, Y); x.rotate(a); x.strokeStyle = INK; x.lineWidth = s * .07; x.beginPath(); x.roundRect(-s * .13, -s * 1.5, s * .26, s * .95, s * .12); x.fillStyle = '#e0483c'; x.fill(); x.stroke(); x.beginPath(); x.roundRect(-s * .42, -s * .62, s * .84, s * .3, s * .06); x.fillStyle = '#c9d2dc'; x.fill(); x.stroke(); x.beginPath(); x.moveTo(-s * .4, -s * .32); x.lineTo(s * .4, -s * .32); x.quadraticCurveTo(s * .5, s * .1, s * .3, s * .3); x.lineTo(-s * .3, s * .3); x.quadraticCurveTo(-s * .5, s * .1, -s * .4, -s * .32); x.fillStyle = '#ffd98a'; x.fill(); x.stroke(); x.restore(); }
function child(x, X, Y, h) { x.save(); x.translate(X, Y); x.lineCap = 'round'; const q = h * .11, parts = () => { x.beginPath(); x.moveTo(-q * .7, 0); x.lineTo(-q * .4, -h * .4); x.moveTo(q * .7, 0); x.lineTo(q * .4, -h * .4); x.moveTo(0, -h * .42); x.lineTo(0, -h * .66); x.moveTo(-q * .4, -h * .66); x.lineTo(-q * 1.9, -h * .5); x.moveTo(q * .4, -h * .66); x.lineTo(q * 1.8, -h * .92); }; parts(); x.strokeStyle = '#fff'; x.lineWidth = q * 1.7; x.stroke(); x.beginPath(); x.arc(0, -h * .86, h * .16, 0, TAU); x.fillStyle = '#fff'; x.fill(); parts(); x.strokeStyle = '#1e4fd0'; x.lineWidth = q; x.stroke(); x.beginPath(); x.arc(0, -h * .86, h * .125, 0, TAU); x.fillStyle = '#1e4fd0'; x.fill(); x.restore(); }
function leaf(x, X, Y, r) { x.beginPath(); x.moveTo(X - r, Y + r * .7); x.quadraticCurveTo(X - r * .9, Y - r * .9, X + r, Y - r * .8); x.quadraticCurveTo(X + r * .8, Y + r, X - r, Y + r * .7); x.fillStyle = '#3fb544'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); x.beginPath(); x.moveTo(X - r * .9, Y + r * .65); x.lineTo(X + r * .4, Y - r * .3); x.stroke(); }
function meat(x, X, Y, r) { x.lineCap = 'round'; for (const [c, w] of [[INK, .5], ['#fff', .24]]) { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + r * 1.05, Y - r * .85); x.strokeStyle = c; x.lineWidth = r * w; x.stroke(); } x.beginPath(); x.ellipse(X - r * .25, Y + r * .15, r * .85, r * .68, -.7, 0, TAU); x.fillStyle = '#c9472f'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); x.beginPath(); x.ellipse(X - r * .4, Y - r * .02, r * .3, r * .16, -.7, 0, TAU); x.fillStyle = '#ff9a7a'; x.fill(); }
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
