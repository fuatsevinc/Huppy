// Denklemi dengele: tepkimenin iki yanında her atomdan eşit sayıda olana dek molekül eklenir ya da çıkarılır.
// Parmak artının ya da eksinin üstünde bekledikçe sayı birer birer değişir; dokunarak oynarken her dokunuş bir tanedir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { ATOMS, MOLECULES } from './molecule.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export const HOLD = .7, NEXT = .6, MOST = 8;
// Molekül fabrikasında olmayan küçük moleküller.
const MORE = [{ f: 'C', atoms: [['C', 0, 0]], bonds: [] }, { f: 'CO', atoms: [['C', -.55, 0], ['O', .55, 0]], bonds: [[0, 1, 3]] }, { f: 'O3', atoms: [['O', 0, -.35], ['O', -.95, .25], ['O', .95, .25]], bonds: [[0, 1, 2], [0, 2, 1]] }, { f: 'NO', atoms: [['N', -.55, 0], ['O', .55, 0]], bonds: [[0, 1, 2]] }, { f: 'NO2', atoms: [['N', 0, -.3], ['O', -.95, .25], ['O', .95, .25]], bonds: [[0, 1, 2], [0, 2, 1]] }];
export const shapeOf = f => MOLECULES.find(m => m.f === f) || MORE.find(m => m.f === f);
// Denklemler, doğru sayılarıyla. Her grupta kolaydan zora; oyunda her gruptan karışık ikişer tane sorulur.
export const EQUATIONS = {
  kolay: [['N2 + O2 = 2 NO', '2 CO + O2 = 2 CO2', '2 C + O2 = 2 CO', 'CO2 + C = 2 CO'], ['2 H2 + O2 = 2 H2O', '2 H2O2 = 2 H2O + O2', '2 NO + O2 = 2 NO2'], ['N2 + 3 H2 = 2 NH3', '2 O3 = 3 O2', '2 H2O = 2 H2 + O2']],
  orta: [['N2 + 2 O2 = 2 NO2', 'C2H2 + 2 H2 = C2H6', 'CH4 + H2O = CO + 3 H2'], ['CH4 + 2 O2 = CO2 + 2 H2O', 'C2H4O2 + 2 O2 = 2 CO2 + 2 H2O', 'CO2 + 4 H2 = CH4 + 2 H2O'], ['C2H4 + 3 O2 = 2 CO2 + 2 H2O', 'C3H8 + 5 O2 = 3 CO2 + 4 H2O']],
  zor: [['2 CO + 2 NO = 2 CO2 + N2', '2 NO2 + 4 H2 = N2 + 4 H2O'], ['4 NH3 + 3 O2 = 2 N2 + 6 H2O', '2 C2H2 + 5 O2 = 4 CO2 + 2 H2O'], ['2 C2H6 + 7 O2 = 4 CO2 + 6 H2O', '4 NH3 + 5 O2 = 4 NO + 6 H2O']],
};
export const ROUNDS = 6;
GAMES.push({ id: 'equation', icon: 'denklem', art: ['robot-dusun', 'robot-sevinc'], behind: true, modes: Object.keys(EQUATIONS).map(id => ({ id, stars: [8, 12, 16] })) });
SPRITES.push('denklem');
// '2 H2 + O2 = 2 H2O' yazısını parçalar: f formül, n doğru sayı, side 0 sol, 1 sağ.
export const parse = s => s.split(' = ').flatMap((part, side) => part.split(' + ').map(t => { const [a, b] = t.split(' '); return { f: b || a, n: b ? +a : 1, side }; }));
export function atomsIn(f) { const o = {}; for (const [, e, n] of f.matchAll(/([A-Z])(\d*)/g)) o[e] = (o[e] || 0) + (+n || 1); return o; }
// Elementlerin iki yandaki sayısı: [element, sol, sağ].
export function tally(terms, have) { const o = new Map(); terms.forEach(({ f, side }, i) => { for (const [e, n] of Object.entries(atomsIn(f))) { if (!o.has(e)) o.set(e, [e, 0, 0]); o.get(e)[1 + side] += n * have[i]; } }); return [...o.values()]; }
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export const pretty = f => f.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

Object.assign(Game.prototype, {
  // Yatayda bütün denklem tek sıradadır; dikeyde başlangıç maddeleri üstte, ürünler alttadır.
  equationPlace() {
    const { U, W, H } = this, terms = this.equation_.terms, n = terms.length, tall = H > W, slim = H > W * 1.5;
    if (!tall) { const cw = Math.min(W * .225, W * .9 / n), w = cw * .8, h = H * .3, y = H * .45, r = Math.min(U * .068, cw * .2), by = H * .695; return { tall, terms: terms.map((_, i) => { const x = W / 2 + (i - (n - 1) / 2) * cw; return { x, y, w, h, less: { x: x - w * .27, y: by, r }, add: { x: x + w * .27, y: by, r } }; }), sums: { x: W / 2, y: H * .832, h: H * .085, w: W * .8 }, text: { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, dots: { x: W * .4, y: H * .085 } }; }
    const top = U * (slim ? .63 : .53), end = H - U * (slim ? .32 : .26), sh = U * (slim ? .12 : .09), gap = U * (slim ? .08 : .05), half = (end - top - sh - gap * 1.6) / 2, r = Math.min(U * .062, half * (slim ? .2 : .27)), w = W * (slim ? .38 : .2), h = slim ? half - r * 2.35 : half;
    return { tall, terms: terms.map((t, i) => { const mine = terms.filter(o => o.side === t.side), k = mine.indexOf(t), x = W / 2 + (k - (mine.length - 1) / 2) * W * .495, y = top + h / 2 + t.side * (half + gap), b = slim ? W * .1 : w / 2 + r * 1.02, by = slim ? y + h / 2 + r * 1.3 : y; return { x, y, w, h, less: { x: x - b, y: by, r }, add: { x: x + b, y: by, r } }; }), slim, arrow: { x: W / 2, y: top + half + gap / 2, r: gap * .42 }, sums: { x: W / 2, y: end - sh / 2, h: sh * .8, w: W * .96 }, text: { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .92 }, dots: { x: W * .5, y: U * (slim ? .45 : .385) } };
  },
  equationSpots() { return this.equation_?.phase === 'plan' ? this.equationPlace().terms.flatMap((c, i) => [{ id: i + '+', i, by: 1, ...c.add }, { id: i + '-', i, by: -1, ...c.less }]) : []; },
  equationDeal() { const o = this.equation_, list = o?.list || EQUATIONS[this.mode.id].flatMap(g => mixed(g).slice(0, 2)), k = (o?.k ?? -1) + 1, terms = parse(list[k]); this.equation_ = { k, list, terms, have: terms.map(() => 1), pops: terms.map(() => 9), moves: 0, idle: 0, on: null, held: 0, first: true, phase: 'plan', t: 0, done: o?.done || [], used: o?.used || 0 }; },
  equationState() { const { terms, have } = this.equation_, even = tally(terms, have).every(([, a, b]) => a === b); return !even ? 'eksik' : have.reduce(gcd) > 1 ? 'büyük' : 'tamam'; },
  equationStars() { const Q = this.equation_, over = Q.moves - Q.terms.reduce((s, t) => s + t.n - 1, 0); return over <= 2 ? 3 : over <= 8 ? 2 : 1; },
  equationPut({ i, by }) {
    const Q = this.equation_, v = Q.have[i] + by; Q.idle = 0; if (v < 1 || v > MOST) { this.say('miss', .3); return false; } Q.have[i] = v; Q.pops[i] = 0; Q.moves++; Q.used++; this.chime(by > 0 ? 2 * v : -3, .4); if (this.equationState() !== 'tamam') return false;
    const n = this.equationStars(), c = this.equationPlace().terms[i]; Object.assign(Q, { phase: 'won', t: 0, n, on: null }); Q.done[Q.k] = n; if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.gain(n, c.x, c.y); this.burst(c.x, c.y, '#ffcb2e', 8 * n); if (n === 3) this.confetti(); this.say('star'); return true;
  },
  equation(dt, hands) {
    this.stars = this.mode.stars; if (!this.equation_) this.equationDeal(); const Q = this.equation_; Q.t += dt; Q.pops = Q.pops.map(p => p + dt); if (Q.phase === 'won') { if (Q.t > 2.6) { if (Q.k >= ROUNDS - 1) this.finish(); else this.equationDeal(); } return; }
    Q.idle += dt; if (Q.t < .35) return; const spots = this.equationSpots(), near = p => spots.map(s => [Math.hypot(p.x - s.x, p.y - s.y) / s.r, s]).filter(a => a[0] < 1.12).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (this.touch) { for (const h of hands) if (h.tap) { const s = near(h.l[8]); if (s && this.equationPut(s)) return; } return; }
    const s = hands.filter(h => !h.lost).map(h => near(h.l[8])).find(Boolean); if (!s) { Q.on = null; Q.held = 0; return; } if (s.id !== Q.on) { Q.on = s.id; Q.held = 0; Q.first = true; } Q.held += dt; if (Q.held >= (Q.first ? HOLD : NEXT)) { Q.held = 0; Q.first = false; this.equationPut(s); }
  },
  // Uzun süre bir şey yapılmazsa doğru yöndeki düğmelerden biri parlar.
  equationHint() { const Q = this.equation_; if (Q.phase !== 'plan' || Q.idle < 18) return null; const i = Q.terms.findIndex((t, i) => t.n !== Q.have[i]); return i < 0 ? null : i + (Q.terms[i].n > Q.have[i] ? '+' : '-'); },
  equationWord() { const Q = this.equation_, w = T.equationWords; if (Q.phase === 'won') return w[Q.n === 3 ? 4 : 5]; if (this.equationState() === 'büyük') return w[3]; return !Q.used && Q.t > 5 ? w[this.touch ? 2 : 1] : w[0]; },

  // ---- çizim
  equationDraw(x) {
    const Q = this.equation_; if (!Q || this.over) return; const { U, W, H } = this, P = this.equationPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won';
    const txt = (s, X, Y, z, c, max = 0, line = 0, align = 'center') => { x.font = `800 ${z}px ${FONT}`; if (max) { const m = x.measureText(s).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; } x.textAlign = align; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e8604c'); g.addColorStop(1, '#6a1f5e'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    this.handsBehind?.(x);   // gerçek el kartların arkasında kalır
    const hint = this.equationHint(); Q.terms.forEach((m, i) => {
      const c = P.terms[i], pop = Q.pops[i] < .25 ? 1 + .06 * Math.sin(Q.pops[i] / .25 * Math.PI) : 1; x.save(); x.translate(c.x, c.y); x.scale(pop, pop); x.beginPath(); x.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, Math.min(c.w, c.h) * .12); x.fillStyle = won ? cam ? '#d8ffe0e0' : '#d8ffe0' : cam ? '#fff6e6d0' : '#fff6e6'; x.fill(); x.strokeStyle = won ? '#2fbf5b' : INK; x.lineWidth = U * .008; x.stroke();
      const wide = c.w > c.h * 1.3, flat = c.w > c.h * 1.75, fz = Math.min(c.h * (flat ? .34 : wide ? .26 : .2), c.w * .24), n = Q.have[i], f = pretty(m.f); x.font = `800 ${fz}px ${FONT}`; const a = x.measureText(String(n)).width || fz * .6, b = x.measureText(f).width || fz, k = Math.min(1, c.w * (flat ? .42 : .88) / (a + b + fz * .3)), z = fz * k, l = -(a + b + fz * .3) * k / 2 - (flat ? c.w * .25 : 0), y = flat ? 0 : -c.h * (wide ? .32 : .345); txt(String(n), l, y, z, '#d6246e', 0, 0, 'left'); txt(f, l + (a + fz * .3) * k, y, z, INK, 0, 0, 'left');
      if (flat) pile(x, m.f, n, c.w * .23, 0, c.w * .5, c.h * .92); else pile(x, m.f, n, 0, c.h * (wide ? .15 : .1), c.w * .92, c.h * (wide ? .62 : .7)); x.restore();
      if (i && Q.terms[i - 1].side === m.side) txt('+', P.tall ? W / 2 : (c.x + P.terms[i - 1].x) / 2, P.tall && !P.slim ? c.y - c.h * .3 : c.y, U * .075, '#fff', 0, .22); else if (i && !P.tall) arrow(x, (c.x + P.terms[i - 1].x) / 2, c.y, U * .032, 0);
      if (!won) for (const [o, by, id] of [[c.less, -1, i + '-'], [c.add, 1, i + '+']]) { const off = by < 0 ? n <= 1 : n >= MOST; x.beginPath(); x.arc(o.x, o.y, o.r * (hint === id ? 1.06 + .06 * Math.sin(t * 7) : 1), 0, TAU); x.fillStyle = off ? '#8f8aa8' : by > 0 ? '#1fc24a' : '#ff5a6e'; x.fill(); x.strokeStyle = hint === id ? '#ffe14d' : '#fff'; x.lineWidth = o.r * .13; x.stroke(); x.beginPath(); x.moveTo(o.x - o.r * .45, o.y); x.lineTo(o.x + o.r * .45, o.y); if (by > 0) { x.moveTo(o.x, o.y - o.r * .45); x.lineTo(o.x, o.y + o.r * .45); } x.strokeStyle = '#fff'; x.lineWidth = o.r * .24; x.stroke(); const v = cam && Q.on === id ? Q.held / (Q.first ? HOLD : NEXT) : 0; if (v > .04) for (const [q, w] of [[INK, .28], ['#ffcb2e', .17]]) { x.beginPath(); x.arc(o.x, o.y, o.r * 1.08, -TAU / 4, -TAU / 4 + TAU * clamp(v, 0, 1)); x.strokeStyle = q; x.lineWidth = o.r * w; x.stroke(); } }
    }); if (P.tall) arrow(x, P.arrow.x, P.arrow.y, P.arrow.r, TAU / 4);
    // Atom terazileri: solda ve sağda kaç tane var. Çok olan taraf aşağı iner, eşitlenince yeşil olur.
    const S = P.sums, rows = tally(Q.terms, Q.have), sw = Math.min(S.w / rows.length, S.h * 4.4); rows.forEach(([e, a, b], i) => {
      const X = S.x + (i - (rows.length - 1) / 2) * sw, h = S.h, w = sw * .92, even = a === b, tilt = clamp((b - a) * .06, -.2, .2); x.beginPath(); x.roundRect(X - w / 2, S.y - h / 2, w, h, h * .3); x.fillStyle = even ? '#1f9a4ae8' : '#1c1430c8'; x.fill(); x.strokeStyle = even ? '#c9ffd8' : '#ffffff80'; x.lineWidth = U * .004; x.stroke();
      x.save(); x.translate(X, S.y); x.rotate(tilt); x.beginPath(); x.moveTo(-w * .23, 0); x.lineTo(w * .23, 0); x.strokeStyle = '#fff'; x.lineWidth = h * .07; x.stroke(); x.restore(); atom(x, e, X, S.y, h * .36); txt(e, X, S.y + h * .03, h * .48, ATOMS[e].text, 0, ATOMS[e].text === INK ? 0 : .3); txt(String(a), X - w * .34, S.y + h * .03 - tilt * h * .6, h * .62, '#fff'); txt(String(b), X + w * .34, S.y + h * .03 + tilt * h * .6, h * .62, '#fff');
    });
    if (won) { const z = Math.min(U * .22, P.tall ? P.terms[0].h * .9 : H * .2), X = W / 2, Y = !P.tall ? H * .7 : P.slim ? P.arrow.y - P.terms[0].less.r * 1.2 : P.arrow.y; x.drawImage(sticker('robot-sevinc'), X - z / 2, Y - z / 2 + Math.sin(t * 7) * z * .04, z, z); }
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.equationWord(), P.text.x, P.text.y, P.text.z, '#fff', P.text.w, .22); x.restore();
  },
  equationFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function atom(x, e, X, Y, r) { const { color, dark } = ATOMS[e], g = x.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r * 1.05); g.addColorStop(0, '#fff'); g.addColorStop(.3, color); g.addColorStop(1, dark); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .09; x.stroke(); }
function arrow(x, X, Y, r, a) { x.save(); x.translate(X, Y); x.rotate(a); for (const [c, w] of [[INK, r * .85], ['#ffe14d', r * .45]]) { x.beginPath(); x.moveTo(-r, 0); x.lineTo(r, 0); x.moveTo(r * .3, -r * .7); x.lineTo(r, 0); x.lineTo(r * .3, r * .7); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } x.restore(); }
// Bir molekül; u bağın uzunluğu. Kart ve kapak da bunu çizer.
export function drawMolecule(x, f, X, Y, u) {
  const { atoms, bonds } = shapeOf(f), at = i => [X + atoms[i][1] * u, Y + atoms[i][2] * u]; for (const [i, j, n] of bonds) { const [a, b] = at(i), [c, d] = at(j), l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l, ny = (c - a) / l; for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * u * .17; x.beginPath(); x.moveTo(a + nx * o, b + ny * o); x.lineTo(c + nx * o, d + ny * o); x.strokeStyle = '#5a5672'; x.lineWidth = u * .1; x.stroke(); } } atoms.forEach(([e], i) => atom(x, e, ...at(i), ATOMS[e].r * u));
}
// n molekülü kutuya sığacak en büyük boyda dizer.
function pile(x, f, n, X, Y, w, h) {
  const { atoms } = shapeOf(f), span = k => { const v = atoms.map(a => a[k]); return [Math.min(...v) - .5, Math.max(...v) + .5]; }, [x0, x1] = span(1), [y0, y1] = span(2); let u = 0, cols = 1; for (let c = 1; c <= n; c++) { const v = Math.min(w / c / (x1 - x0), h / Math.ceil(n / c) / (y1 - y0)) * .92; if (v > u) { u = v; cols = c; } } u = Math.min(u, h * .36); const rows = Math.ceil(n / cols), cw = Math.min(w / cols, (x1 - x0) * u * 1.15), ch = Math.min(h / rows, (y1 - y0) * u * 1.15);
  for (let i = 0; i < n; i++) { const r = i / cols | 0, inRow = Math.min(cols, n - r * cols); drawMolecule(x, f, X + (i % cols - (inRow - 1) / 2) * cw - (x0 + x1) / 2 * u, Y + (r - (rows - 1) / 2) * ch - (y0 + y1) / 2 * u, u); }
}
