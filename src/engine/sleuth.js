// Dedektif odası: eşyaların arkasındaki ipucu kâğıtları aranır, sonra ipuçlarından çekmecenin şifresi çözülür.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', TEAM = ['#1e7bff', '#ff3d5a'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), roll = (a, b) => a + Math.random() * (b - a + 1) | 0, pickOne = a => a[Math.random() * a.length | 0], mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .5, CASES = 5, FREEZE = 2.6;
// Her hanenin rengi ve biçimi vardır; ipucu kâğıdı hangi haneyi anlattığını bununla söyler.
export const MARKS = [['#ff4d6a', 'daire'], ['#2f8bff', 'kare'], ['#ffc21f', 'ucgen'], ['#2fb457', 'yildiz']];
const ITEMS = ['saksi', 'saat', 's-sandik', 'gitar', 's-amfora', 'yerkure', 'a-karton', 'c-hasir-sapka', 'piyano', 'c-mont', 'tren', 'davul'], LOOT = ['s-tac', 's-kupa', 's-yuzuk', 's-yildiz', 'anahtar', 's-istiridye'], COUNT = ['elma', 'h-ari', 'top', 'h-balik'];
export const RULES = { kolay: { n: 3, clues: ['say', 'saat', 'islem', 'zar', 'dizi'] }, zor: { n: 4, clues: ['carpi', 'komsu', 'arasi', 'ikiz', 'dizi2', 'zar'] }, iki: { n: 3, clues: ['say', 'islem', 'zar', 'dizi', 'carpi', 'arasi'] } };
GAMES.push({ id: 'sleuth', icon: 'buyutec', art: [...ITEMS, ...LOOT, ...COUNT, 'robot-dusun', 'robot-sevinc'], behind: true, modes: [{ id: 'kolay', stars: [6, 10, 14] }, { id: 'zor', stars: [6, 10, 14] }, { id: 'iki', stars: [1, 3, 4] }] });
SPRITES.push('buyutec');
// İpucu: { kind, a, b, op, row, of }. solve() yalnızca kâğıtta yazandan rakamı bulur; testler bununla denetler.
function clue(kind, d, code, slot) {
  if (kind === 'say') return { kind, a: d, pic: pickOne(COUNT) };
  if (kind === 'saat') return { kind, a: d };
  if (kind === 'zar') { const a = roll(Math.max(1, d - 6), Math.min(6, d - 1)); return { kind, a, b: d - a }; }
  if (kind === 'islem') { if (d > 2 && Math.random() < .5) { const a = roll(1, d - 1); return { kind, a, b: d - a, op: '+' }; } const b = roll(2, 9); return { kind, a: d + b, b, op: '−' }; }
  if (kind === 'dizi' || kind === 'dizi2') {   // art arda dört sayı, biri eksik
    const steps = kind === 'dizi' ? [1, 2, -1] : [2, 3, -2, -3], all = []; for (const s of steps) for (let gap = kind === 'dizi' ? 3 : 0; gap < 4; gap++) { const row = [0, 1, 2, 3].map(i => d + (i - gap) * s); if (row.every(v => v > 0)) all.push({ kind, row: row.map((v, i) => i === gap ? null : v) }); }
    return pickOne(all);
  }
  if (kind === 'carpi') { const a = roll(2, 5); return { kind, a, b: a * d }; }
  if (kind === 'arasi') return { kind, a: d - 1, b: d + 1 };
  if (kind === 'ikiz') return { kind, b: d * 2 };
  const of = pickOne(code.map((_, i) => i).filter(i => i !== slot)), k = d - code[of]; return { kind: 'komsu', of, b: Math.abs(k), op: k < 0 ? '−' : '+' };
}
export function solve(c, code = []) {
  if (c.kind === 'say' || c.kind === 'saat') return c.a; if (c.kind === 'zar') return c.a + c.b; if (c.kind === 'islem') return c.op === '+' ? c.a + c.b : c.a - c.b; if (c.kind === 'carpi') return c.b / c.a; if (c.kind === 'arasi') return (c.a + c.b) / 2; if (c.kind === 'ikiz') return c.b / 2; if (c.kind === 'komsu') return code[c.of] + (c.op === '+' ? c.b : -c.b);
  const i = c.row.indexOf(null), known = c.row.map((v, j) => [v, j]).filter(([v]) => v !== null), step = (known[1][0] - known[0][0]) / (known[1][1] - known[0][1]); return known[0][0] + (i - known[0][1]) * step;
}
// Şifre rakamları 2-9 arasında ve birbirinden farklıdır; en çok bir ipucu başka haneye bağlıdır.
export function newCase(mode) { const R = RULES[mode], code = mixed([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, R.n); let kinds = mixed(R.clues.filter(k => k !== 'komsu')).slice(0, R.n); if (R.clues.includes('komsu')) kinds[roll(0, R.n - 1)] = 'komsu'; return { code, clues: code.map((d, i) => clue(kinds[i], d, code, i)) }; }

Object.assign(Game.prototype, {
  sleuthPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, duo = this.mode.id === 'iki', n = RULES[this.mode.id].n, top = wide ? H * .29 : U * (slim ? .61 : .52), end = wide ? H * .875 : H - U * (slim ? .3 : .25), all = end - top;
    // Oda: altı eşya raflarda durur.
    const cols = wide ? 3 : slim ? 2 : 3, rows = 6 / cols, x0 = W * (wide ? .12 : .04), cw = (W - 2 * x0) / cols, rh = all / rows, room = { r: Math.min(cw * .42, rh * .46), rh, rows, x0, at: i => ({ x: x0 + (i % cols + .5) * cw, y: top + ((i / cols | 0) + .5) * rh }) };
    let cards, box; if (wide && !duo) { const c = 2, r = 2; cards = { hw: W * .115, hh: all / r * .46, at: i => ({ x: W * .035 + W * .125 + (n === 3 && i === 2 ? W * .125 : i % c * W * .25), y: top + ((i / c | 0) + .5) * all / r }) }; box = [{ x: W * .755, w: W * .4, y0: top, y1: end }]; }
    else { const two = slim && !duo && n === 4, c = two ? 2 : n, ch = all * (duo ? wide ? .33 : .3 : slim ? .42 : .34), r = two ? 2 : 1, cw = W * (wide ? .86 : .96) / c; cards = { hw: Math.min(cw * .47, ch / r * .85), hh: ch / r * .46, at: i => ({ x: W / 2 + (i % c - (c - 1) / 2) * Math.min(cw, ch / r * 1.85), y: top + ((i / c | 0) + .5) * ch / r }) }; const y0 = top + ch + all * .02; box = duo ? [0, 1].map(w => ({ x: W * (wide ? w ? .72 : .28 : w ? .75 : .25), w: W * (wide ? .4 : .48), y0, y1: end })) : [{ x: W / 2, w: W * .94, y0, y1: end }]; }
    // Yatay ekranda kol yandadır, oklar büyük kalır; dik ekranda alttadır.
    const locks = box.map(b => { const h = b.y1 - b.y0, bar = wide ? 0 : h * .23, ww = b.w * (wide ? .76 : .94) / n, cx = b.x - (wide ? b.w * .1 : 0), wy = h - bar, hh = wy * .135; return { ...b, y: (b.y0 + b.y1) / 2, h, hw: Math.min(ww * .44, wy * .42), hh, digit: b.y0 + wy * .515, step: wy * .475 - hh, col: i => cx + (i - (n - 1) / 2) * Math.min(ww, wy * .95), open: wide ? { x: b.x + b.w * .395, y: b.y0 + h * .515, hw: b.w * .072, hh: h * .43 } : { x: b.x, y: b.y1 - bar * .52, hw: b.w * .36, hh: bar * .38 } }; });
    return { top, end, room, cards, locks, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, stars: wide ? { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) } : { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 } };
  },
  // Aramada açılmamış eşyalar; çözerken okları ve kolları.
  sleuthSpots() {
    const Q = this.sleuth_, P = this.sleuthPlace(); if (Q?.phase === 'ara') return Q.things.map((o, i) => ({ id: 'e' + i, i, o, hw: P.room.r, hh: P.room.r, r: P.room.r, ...P.room.at(i) })).filter(b => !b.o.at); if (Q?.phase !== 'coz') return [];
    return Q.sides.flatMap((s, w) => s.wait > 0 ? [] : [...s.dial.flatMap((_, i) => [1, -1].map(d => ({ id: `${w}:${i}:${d}`, w, i, d, x: P.locks[w].col(i), y: P.locks[w].digit - d * P.locks[w].step, hw: P.locks[w].hw, hh: P.locks[w].hh, r: P.locks[w].hh }))), { id: w + ':kol', w, pull: true, ...P.locks[w].open, r: Math.min(P.locks[w].open.hw, P.locks[w].open.hh) }]);
  },
  sleuthDeal() {
    const o = this.sleuth_, duo = this.mode.id === 'iki', c = newCase(this.mode.id), n = c.code.length, at = mixed([0, 1, 2, 3, 4, 5]).slice(0, n), names = mixed(ITEMS).slice(0, 6), loot = o?.loots || mixed(LOOT), k = (o?.k ?? -1) + 1, side = () => ({ dial: Array(n).fill(1), wait: 0, no: 9, ok: [], pull: 0 });
    this.sleuth_ = { k, loots: loot, loot: loot[k % loot.length], ...c, things: names.map((pic, i) => ({ pic, clue: at.indexOf(i), at: 0 })), sides: duo ? [side(), side()] : [side()], pts: o?.pts || [0, 0], wrong: 0, by: 0, phase: duo ? 'coz' : 'ara', t: 0, idle: 0, empty: 9, hold: {}, locks: [], over: false };
  },
  sleuthLeft() { return this.sleuth_.things.filter(o => o.clue >= 0 && !o.at).length; },
  sleuthStars() { return Math.max(1, 3 - this.sleuth_.wrong); },
  sleuth(dt, hands) {
    this.stars = this.mode.stars; if (!this.sleuth_) this.sleuthDeal(); const Q = this.sleuth_, duo = Q.sides.length > 1; Q.t += dt; Q.empty += dt; for (const s of Q.sides) { s.no += dt; s.wait = Math.max(0, s.wait - dt); s.pull = Math.max(0, s.pull - dt * 3); }
    if (Q.phase === 'won') { if (Q.t > 3) { if (Q.k >= CASES - 1) { if (!Q.over) { Q.over = true; if (duo) this.confetti(); this.finish(); } } else this.sleuthDeal(); } return; }
    if (Q.phase === 'ara' && !this.sleuthLeft()) { if ((Q.done = (Q.done || 0) + dt) > 1.7) { Q.phase = 'coz'; Q.t = Q.idle = 0; Q.hold = {}; } return; }
    Q.idle += dt; if (Q.t < .4) return; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.abs(h.l[8].x - b.x) < b.hw * 1.03 && Math.abs(h.l[8].y - b.y) < b.hh * 1.06; Q.locks = Q.locks.filter(b => seen.some(h => over(h, b)));
    for (const b of this.sleuthSpots()) { const on = !Q.locks.some(l => l.id === b.id) && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] < 1) continue; Q.hold[b.id] = 0; Q.idle = 0;
      // Ok üstünde duran parmak rakamı ilerletmeyi sürdürür; eşya ve kol için parmak önce çekilmelidir.
      if (b.d) { const s = Q.sides[b.w]; s.dial[b.i] = (s.dial[b.i] - 1 + b.d + 9) % 9 + 1; this.say('tick'); continue; } if (!this.touch) Q.locks.push(b); if (b.pull) { this.sleuthPull(b.w); return; } this.sleuthLook(b.i); return; }
  },
  sleuthLook(i) { const Q = this.sleuth_, o = Q.things[i], p = this.sleuthPlace().room.at(i); o.at = this.clock || 1e-6; if (o.clue < 0) { Q.empty = 0; this.say('tick'); return; } this.burst(p.x, p.y, MARKS[o.clue][0], 12); this.chime((RULES[this.mode.id].n - this.sleuthLeft()) * 3, .5); },
  sleuthPull(w = 0) {
    const Q = this.sleuth_, S = Q.sides[w], P = this.sleuthPlace().locks[w], duo = Q.sides.length > 1; S.pull = 1; S.ok = S.dial.map((v, i) => v === Q.code[i]);
    if (!S.ok.every(Boolean)) { S.no = 0; S.wait = duo ? FREEZE : .5; this.say('miss', .6); if (!duo) { Q.wrong++; this.series = 0; } return; }
    Q.phase = 'won'; Q.t = 0; Q.by = w; S.no = 9; this.burst(P.x, P.y, duo ? TEAM[w] : '#ffd83d', 26); this.say('star');
    if (duo) { Q.pts[w]++; this.score = Math.max(...Q.pts); this.pops.push({ t: '+1', x: P.x, y: P.y0, age: 0, c: '#7dff9b' }); return; } const n = this.sleuthStars(); this.gain(n, P.x, P.y0); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series);
  },
  // İpucu: iki yanlıştan sonra ya da uzun beklenince ilk yanlış hanenin cevabı kâğıdında yazar.
  sleuthHint() { const Q = this.sleuth_; if (Q.phase !== 'coz' || Q.sides.length > 1 || Q.wrong < 2 && Q.idle < 45) return -1; return Q.sides[0].dial.findIndex((v, i) => v !== Q.code[i]); },
  sleuthWord() { const Q = this.sleuth_, w = T.sleuthWords; if (Q.phase === 'won') return w[3]; if (Q.phase === 'ara') return Q.empty < 1.6 && this.sleuthLeft() ? w[4] : !this.sleuthLeft() ? w[1] : w[0].replace('{n}', this.sleuthLeft()); return Q.sides.length > 1 ? w[5] : Q.sides[0].no < 3 ? w[2] : w[1]; },

  // ---- çizim
  sleuthDraw(x) {
    const Q = this.sleuth_; if (!Q || this.over) return; const { U, W, H } = this, P = this.sleuthPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', duo = Q.sides.length > 1, look = Q.phase === 'ara', hint = this.sleuthHint();
    const fit = (s, X, Y, z, w, c, edge) => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (edge) { x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); }, pic = (k, X, Y, s) => x.drawImage(sticker(k), X - s / 2, Y - s / 2, s, s), arc = (h, X, Y, r) => { if (!(h > .03 && cam)) return; x.beginPath(); x.arc(X, Y, r, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .014; x.stroke(); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .55 : 1; wall(x, W, H, U, look ? P : null, t, this.view?.fon); x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el eşyaların arkasında
    if (look) Q.things.forEach((o, i) => {
      const p = P.room.at(i), r = P.room.r, age = o.at ? clamp((t - o.at) * 3, 0, 1) : 0, c = o.clue >= 0 ? MARKS[o.clue][0] : null, side = i % 2 ? 1 : -1;
      // Kâğıdın köşesi eşyanın arkasından görünür.
      if (c && !o.at) { x.save(); x.translate(p.x + side * r * .56, p.y - r * .42); x.rotate(side * (.35 + .05 * Math.sin(t * 2 + i))); x.beginPath(); x.roundRect(-r * .3, -r * .34, r * .6, r * .68, r * .06); x.fillStyle = '#fffdf0'; x.fill(); x.strokeStyle = c; x.lineWidth = U * .008; x.stroke(); x.restore(); }
      x.save(); x.translate(p.x, p.y + r * .12); if (o.at) { x.globalAlpha = c ? .35 : .75; x.rotate(c ? 0 : Math.sin(Math.min(1, age) * TAU) * .12); } pic(o.pic, 0, 0, r * 1.8); x.restore();
      if (c && o.at) paper(x, Q.clues[o.clue], o.clue, p.x, p.y, r * 1.05 * age + .1, r * .78 * age + .1, U, { fit, pic });
      arc(Q.hold['e' + i] || 0, p.x, p.y, r * .8);
    });
    else {
      Q.clues.forEach((c, i) => { const p = P.cards.at(i), k = clamp((Q.t - i * .08) * 5, 0, 1) || .01, z = won ? 1 : k, g = hint === i ? 1 + .02 * Math.sin(t * 7) : 1; paper(x, c, i, p.x, p.y, P.cards.hw * z * g, P.cards.hh * z * g, U, { fit, pic, answer: hint === i || won ? Q.code[i] : 0 }); });
      Q.sides.forEach((S, w) => {
        const L = P.locks[w], open = won && Q.by === w, shake = S.no < .5 ? Math.sin(S.no * 50) * U * .008 : 0; x.save(); x.translate(shake, 0); x.beginPath(); x.roundRect(L.x - L.w / 2, L.y0, L.w, L.h, U * .03); const g = x.createLinearGradient(0, L.y0, 0, L.y1); g.addColorStop(0, '#c98a4b'); g.addColorStop(1, '#8f5626'); x.fillStyle = g; x.fill(); x.strokeStyle = duo ? TEAM[w] : INK; x.lineWidth = U * (duo ? .012 : .008); x.stroke();
        if (open) { // Çekmece açılır, içindeki eşya çıkar.
          const k = clamp(Q.t * 2.5, 0, 1), s = Math.min(L.w, L.h) * .8 * k; x.beginPath(); x.roundRect(L.x - L.w * .44, L.y0 + L.h * .08, L.w * .88, L.h * .84, U * .02); x.fillStyle = '#3a2112'; x.fill(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .6; x.beginPath(); x.moveTo(L.x, L.y); x.arc(L.x, L.y, L.h * .44 * k, a, a + .3); x.fillStyle = '#ffe14d55'; x.fill(); } pic(Q.loot, L.x, L.y - Math.abs(Math.sin(t * 4)) * U * .015, s + .1); x.restore(); return; }
        x.globalAlpha = S.wait > .5 || won ? .55 : 1;
        S.dial.forEach((v, i) => { const X = L.col(i), [c, m] = MARKS[i]; for (const d of [1, -1]) { const Y = L.digit - d * L.step; x.beginPath(); x.roundRect(X - L.hw, Y - L.hh, L.hw * 2, L.hh * 2, L.hh * .5); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); const q = L.hh * .5; x.beginPath(); x.moveTo(X - q, Y + d * q * .55); x.lineTo(X, Y - d * q * .6); x.lineTo(X + q, Y + d * q * .55); x.strokeStyle = '#fff'; x.lineWidth = L.hh * .28; x.stroke(); arc(Q.hold[`${w}:${i}:${d}`] || 0, X, Y, L.hh * .9); }
          const dh = L.step - L.hh * 1.12; x.beginPath(); x.roundRect(X - L.hw, L.digit - dh, L.hw * 2, dh * 2, L.hh * .4); x.fillStyle = '#fffdf4'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); fit(String(v), X, L.digit + dh * .06, dh * 1.75, L.hw * 1.5, INK); mark(x, m, X - L.hw * .7, L.digit - dh * .62, Math.min(L.hw * .2, dh * .26), c);
          // Yanlış denemeden sonra her hanenin doğru olup olmadığı işaretlenir.
          if (S.no < (duo ? FREEZE : 4)) { const q = Math.min(L.hw * .24, dh * .3), X2 = X + L.hw * .66, Y2 = L.digit - dh * .58; x.beginPath(); x.arc(X2, Y2, q, 0, TAU); x.fillStyle = S.ok[i] ? '#2f9e3c' : '#d92c48'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = q * .28; x.beginPath(); if (S.ok[i]) { x.moveTo(X2 - q * .45, Y2); x.lineTo(X2 - q * .1, Y2 + q * .38); x.lineTo(X2 + q * .5, Y2 - q * .36); } else { x.moveTo(X2 - q * .38, Y2 - q * .38); x.lineTo(X2 + q * .38, Y2 + q * .38); x.moveTo(X2 + q * .38, Y2 - q * .38); x.lineTo(X2 - q * .38, Y2 + q * .38); } x.stroke(); } });
        const O = L.open, q = Math.min(O.hw, O.hh), sink = S.pull * q * .2; x.beginPath(); x.roundRect(O.x - O.hw, O.y - O.hh + sink, O.hw * 2, O.hh * 2, q); const m = x.createLinearGradient(0, O.y - O.hh, 0, O.y + O.hh); m.addColorStop(0, '#fff2b0'); m.addColorStop(.5, '#ffc21f'); m.addColorStop(1, '#d98a00'); x.fillStyle = m; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke(); key(x, O.x - q * .1, O.y + sink, q * (O.hw < O.hh ? .5 : .7)); arc(Q.hold[w + ':kol'] || 0, O.x, O.y, q * .95); x.restore();
      });
    }
    const L = P.text; fit(this.sleuthWord(), L.x, L.y, L.z, L.w, '#fff', true); const St = P.stars;
    if (duo) for (const w of [0, 1]) { const X = St.x + (w ? 1 : -1) * St.r * 2.6, s = St.r * 1.25 * (won && Q.by === w ? 1.12 : 1); x.beginPath(); x.roundRect(X - s * 1.8, St.y - s, s * 3.6, s * 2, s); x.fillStyle = TEAM[w]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke(); fit(String(Q.pts[w]), X, St.y, s * 1.5, s * 3, '#fff'); }
    else { const n = this.sleuthStars(); for (let i = 0; i < 3; i++) mark(x, 'yildiz', St.x + (i - 1) * St.r * 2.5, St.y, St.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffe14d' : '#ffffff60'); }
    x.restore();
  },
  // El eşyaların arkasında kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  sleuthFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Duvar, ay ışığı alan pencere ve raflar.
function wall(x, W, H, U, P, t, fon) {
  if (!fon) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b2f7a'); g.addColorStop(1, '#6b4a9e'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff0d'; for (let i = 0; i < 16; i += 2) x.fillRect(i * W / 16, 0, W / 16, H);
  const m = x.createRadialGradient(W * .5, H * .1, 0, W * .5, H * .1, Math.max(W, H) * .7); m.addColorStop(0, '#ffe9a033'); m.addColorStop(1, '#ffe9a000'); x.fillStyle = m; x.fillRect(0, 0, W, H);
  }
  if (!P) return;
  const { room } = P; for (let i = 0; i < room.rows; i++) { const y = P.top + (i + 1) * room.rh - room.rh * .045; x.fillStyle = '#b87536'; x.strokeStyle = INK; x.lineWidth = U * .005; x.beginPath(); x.roundRect(room.x0 * .6, y, W - room.x0 * 1.2, Math.max(room.rh * .06, U * .014), U * .006); x.fill(); x.stroke(); }
}
function mark(x, kind, X, Y, r, c) { x.beginPath(); if (kind === 'daire') x.arc(X, Y, r, 0, TAU); else if (kind === 'kare') x.rect(X - r * .88, Y - r * .88, r * 1.76, r * 1.76); else if (kind === 'ucgen') { x.moveTo(X, Y - r); x.lineTo(X + r, Y + r * .8); x.lineTo(X - r, Y + r * .8); } else for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
function key(x, X, Y, s) { x.strokeStyle = INK; x.lineWidth = s * .3; x.beginPath(); x.arc(X - s * .8, Y, s * .45, 0, TAU); x.moveTo(X - s * .35, Y); x.lineTo(X + s * 1.2, Y); x.moveTo(X + s * .75, Y); x.lineTo(X + s * .75, Y + s * .5); x.moveTo(X + s * 1.2, Y); x.lineTo(X + s * 1.2, Y + s * .5); x.stroke(); }
// İpucu kâğıdı: çerçevesi ve köşesindeki işaret haneyi gösterir, bilinmeyen rakam aynı işaretle durur.
function paper(x, c, i, X, Y, hw, hh, U, { fit, pic, answer = 0 }) {
  const [color, shape] = MARKS[i]; x.beginPath(); x.roundRect(X - hw, Y - hh, hw * 2, hh * 2, Math.min(hw, hh) * .16); x.fillStyle = '#fffdf0'; x.fill(); x.strokeStyle = color; x.lineWidth = U * .011; x.stroke(); if (hh < U * .02) return;
  const w = hw * 1.8, z = Math.min(hh * .72, hw * .5); mark(x, shape, X - hw * .82, Y - hh * .74, Math.min(hw, hh) * .16, color); if (answer) fit('= ' + answer, X + hw * .72, Y - hh * .74, hh * .36, hw * .5, '#d92c48');
  // Satır: yazılar ve işaretler yan yana ortalanır.
  const row = (parts, y = Y + hh * .08, q = z) => { x.font = `700 ${q}px ${FONT}`; const size = p => typeof p === 'string' ? x.measureText(p).width || q * .6 : q * .8, sum = parts.reduce((s, p) => s + size(p), 0) + (parts.length - 1) * q * .22, k = Math.min(1, w / sum); let X0 = X - sum * k / 2; for (const p of parts) { const s = size(p) * k; if (typeof p === 'string') { x.font = `700 ${q * k}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(p, X0 + s / 2, y); } else mark(x, MARKS[p.m][1], X0 + s / 2, y - q * k * .04, q * k * .38, MARKS[p.m][0]); X0 += s + q * k * .22; } }, me = { m: i };
  if (c.kind === 'say') { const n = c.a, cols = n > 6 ? 5 : n > 3 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / cols), s = Math.min(w / cols, hh * 1.5 / rows); for (let k = 0; k < n; k++) { const r = k / cols | 0, m = Math.min(cols, n - r * cols); pic(c.pic, X + (k % cols - (m - 1) / 2) * s, Y + hh * .1 + (r - (rows - 1) / 2) * s, s * .94); } }
  else if (c.kind === 'saat') { const r = Math.min(hh * .78, hw * .7), y = Y + hh * .04; x.beginPath(); x.arc(X, y, r, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .09; x.stroke(); for (let h = 1; h < 13; h++) { const a = h / 12 * TAU; x.font = `700 ${r * .24}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(String(h), X + Math.sin(a) * r * .76, y - Math.cos(a) * r * .76); } const a = c.a / 12 * TAU; x.beginPath(); x.moveTo(X, y); x.lineTo(X, y - r * .58); x.lineWidth = r * .07; x.stroke(); x.beginPath(); x.moveTo(X, y); x.lineTo(X + Math.sin(a) * r * .42, y - Math.cos(a) * r * .42); x.strokeStyle = '#d92c48'; x.lineWidth = r * .12; x.stroke(); }
  else if (c.kind === 'zar') { const s = Math.min(hw * .36, hh * .5), y = Y + hh * .08; [[c.a, X - hw * .46], [c.b, X + hw * .46]].forEach(([n, DX]) => { x.beginPath(); x.roundRect(DX - s, y - s, s * 2, s * 2, s * .35); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .12; x.stroke(); const q = s * .5; for (const [a, b] of [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]][n]) { x.beginPath(); x.arc(DX + a * q, y + b * q, s * .17, 0, TAU); x.fillStyle = INK; x.fill(); } }); fit('+', X, y, s * 1.1, s, INK); }
  else if (c.kind === 'islem') row([`${c.a} ${c.op} ${c.b}`, '=', me]); else if (c.kind === 'carpi') row([String(c.a), '×', me, '=', String(c.b)]); else if (c.kind === 'arasi') row([String(c.a), '<', me, '<', String(c.b)]); else if (c.kind === 'ikiz') row([me, '+', me, '=', String(c.b)]); else if (c.kind === 'komsu') row([{ m: c.of }, c.op, String(c.b), '=', me]);
  else row(c.row.flatMap((v, k) => [...(k ? ['·'] : []), v === null ? me : String(v)]));
}
