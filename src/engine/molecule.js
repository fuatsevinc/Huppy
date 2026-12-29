// Molekül fabrikası: siparişteki molekülün boş yerlerine doğru atomlar takılır. Atomun kolu, kurabileceği bağ sayısı kadardır.
// Atomlar carry.js ile taşınır; kutular bitmez. Kamerada atomu yerinin üstüne getirmek yeter; dokunarak sürüklenir ya da önce atoma, sonra yerine dokunulur.
import './carry.js';
import { GAMES, Game, SPRITES } from './games.js';
import { T } from '../i18n/oyun.js';
import './shapes.js';
import './rooms.js';
import './more.js';
import { wrapText } from './facts.js';
import { hush, speak } from './speak.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [10, 17, 22], FONT = 'Rubik,system-ui,sans-serif';
GAMES.push({ id: 'molecule', icon: 'molekul', art: ART, front: true, modes: [...['resim', 'formul', 'buyuk'].map(id => ({ id, stars: STARS })), { id: 'tahmin', stars: [8, 14, 18] }] });
SPRITES.push('molekul');

// Kimya modellerinin bilinen renkleri. arms: kurduğu bağ sayısı, r: bağ uzunluğuna göre yarıçap.
export const ATOMS = { H: { arms: 1, color: '#f4f6ff', dark: '#a9b2d6', text: INK, r: .33, note: 12 }, O: { arms: 2, color: '#ff4a55', dark: '#a30f2d', text: '#fff', r: .41, note: 7 }, N: { arms: 3, color: '#4b8dff', dark: '#1743b0', text: '#fff', r: .41, note: 4 }, C: { arms: 4, color: '#6d6a80', dark: '#2b283b', text: '#fff', r: .43, note: 0 } };
const KIND = Object.keys(ATOMS);
// Moleküller: [atom, x, y] ve [atom, atom, bağ]. Adlar dil dosyalarında bu sırayla durur.
export const MOLECULES = [
  { f: 'H2', atoms: [['H', -.5, 0], ['H', .5, 0]], bonds: [[0, 1, 1]] }, { f: 'O2', atoms: [['O', -.55, 0], ['O', .55, 0]], bonds: [[0, 1, 2]] }, { f: 'N2', atoms: [['N', -.55, 0], ['N', .55, 0]], bonds: [[0, 1, 3]] },
  { f: 'H2O', atoms: [['O', 0, -.25], ['H', -.8, .4], ['H', .8, .4]], bonds: [[0, 1, 1], [0, 2, 1]] }, { f: 'CO2', atoms: [['C', 0, 0], ['O', -1.15, 0], ['O', 1.15, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  { f: 'NH3', atoms: [['N', 0, -.3], ['H', -.95, .1], ['H', .95, .1], ['H', 0, .75]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] }, { f: 'CH4', atoms: [['C', 0, 0], ['H', -.74, -.74], ['H', .74, -.74], ['H', -.74, .74], ['H', .74, .74]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  { f: 'H2O2', atoms: [['O', -.55, 0], ['O', .55, 0], ['H', -1.15, -.8], ['H', 1.15, .8]], bonds: [[0, 1, 1], [0, 2, 1], [1, 3, 1]] },
  { f: 'C2H2', atoms: [['C', -.58, 0], ['C', .58, 0], ['H', -1.6, 0], ['H', 1.6, 0]], bonds: [[0, 1, 3], [0, 2, 1], [1, 3, 1]] }, { f: 'C2H4', atoms: [['C', -.58, 0], ['C', .58, 0], ['H', -1.2, -.8], ['H', -1.2, .8], ['H', 1.2, -.8], ['H', 1.2, .8]], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] },
  { f: 'C2H6', atoms: [['C', -.55, 0], ['C', .55, 0], ['H', -1.57, 0], ['H', -.55, -1], ['H', -.55, 1], ['H', 1.57, 0], ['H', .55, -1], ['H', .55, 1]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]] },
  { f: 'CH4N2O', atoms: [['C', 0, -.1], ['O', 0, -1.15], ['N', -.92, .4], ['N', .92, .4], ['H', -1.85, -.02], ['H', -.92, 1.35], ['H', 1.85, -.02], ['H', .92, 1.35]], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [2, 5, 1], [3, 6, 1], [3, 7, 1]] },
  { f: 'H2CO3', atoms: [['C', 0, 0], ['O', 0, -1.05], ['O', -.92, .5], ['O', .92, .5], ['H', -1.85, .1], ['H', 1.85, .1]], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [3, 5, 1]] },
  { f: 'C2H4O2', atoms: [['C', -.75, 0], ['C', .35, 0], ['H', -1.77, 0], ['H', -.75, -1], ['H', -.75, 1], ['O', .95, -.9], ['O', 1.05, .8], ['H', 2, .5]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 2], [1, 6, 1], [6, 7, 1]] },
  { f: 'C3H8', atoms: [['C', -1.08, 0], ['C', 0, 0], ['C', 1.08, 0], ['H', -2.1, 0], ['H', -1.08, -1], ['H', -1.08, 1], ['H', 0, -1], ['H', 0, 1], ['H', 1.08, -1], ['H', 1.08, 1], ['H', 2.1, 0]], bonds: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1], [2, 9, 1], [2, 10, 1]] },
];
export const ROUNDS = 8, GUESSES = 10, WON = 4.6, SHOW = 4.4, HOLD = .7;
// Bir atoma gelen çizgi sayısı.
export const lines = (M, i) => M.bonds.reduce((s, [a, b, n]) => s + (a === i || b === i ? n : 0), 0);
export const counts = M => Object.fromEntries(['C', 'H', 'N', 'O'].map(e => [e, M.atoms.filter(a => a[0] === e).length]).filter(c => c[1]));
const small = f => f.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
// "Hangi formül?" soruları: beşi küçük, beşi büyük molekül. Yanlış kartlar doğruya en çok benzeyen formüllerdir.
export function guessList() {
  const far = (a, b) => { const p = counts(MOLECULES[a]), q = counts(MOLECULES[b]); return KIND.reduce((s, e) => s + Math.abs((p[e] || 0) - (q[e] || 0)) + (!p[e] !== !q[e] ? 2 : 0), 0); }, all = MOLECULES.map((_, i) => i);
  return [...mixed(all.slice(0, 8)).slice(0, 5), ...mixed(all.slice(8)).slice(0, 5)].map(m => ({ m, cards: mixed([m, ...mixed(all.filter(i => i !== m)).sort((a, b) => far(a, m) - far(b, m)).slice(0, 2)]) }));
}
// Sekiz sipariş, küçükten büyüğe.
export const newOrders = mode => { const by = l => mixed(l.split(' ')).map(f => MOLECULES.findIndex(m => m.f === f)); return mode === 'buyuk' ? [...by('H2O2 C2H2 C2H4'), ...by('C2H6 H2CO3 CH4N2O'), ...by('C2H4O2 C3H8')] : [...by('H2 O2 N2'), ...by('H2O CO2 NH3'), ...by('CH4 H2O2')]; };

const { stop } = Game.prototype;
Object.assign(Game.prototype, {
  stop(...a) { if (this.molecule_) hush(); return stop.apply(this, a); },
  moleculePlace() {
    const { U, W, H } = this, M = MOLECULES[this.molecule_?.m || 0], span = k => { const v = M.atoms.map(a => a[k]); return [Math.min(...v), Math.max(...v)]; }, [x0, x1] = span(1), [y0, y1] = span(2);
    const fit = (cx, cy, w, h) => { const u = Math.min(w / (x1 - x0 + 1.15), h / (y1 - y0 + 1.15), U * .26); return { cx, cy, w, h, u, ox: cx - (x0 + x1) / 2 * u, oy: cy - (y0 + y1) / 2 * u }; };
    const cam = !this.touch, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500;
    // Kamerada kutular ve kartlar yukarıdadır, el ekranın altına rahat yetişmez.
    if (W > H) {
      const r = Math.min(U * .075, W * .045), P = { card: { x: W * .835, y: H * (tiny ? .475 : .44), w: W * .24, h: H * (tiny ? .2 : .27) }, chips: { x: W * (tiny ? .33 : .44), y: H * .065 }, bot: { x: W * .09, y: H * .81, s: Math.min(U * .27, W * .15) }, text: { x: W * .515, y: H * (cam ? .79 : .895), w: W * .67, h: H * (cam ? .24 : .17), z: H * (tiny ? .062 : .05) } };
      if (cam) return { ...P, plate: fit(W * (tiny ? .45 : .47), H * (tiny ? .405 : .36), W * (tiny ? .37 : .42), H * (tiny ? .39 : .48)), tray: { x: W * .125, y: H * .315, r, gap: Math.min(U * .19, W * .11), row: H * .19, cols: 2 }, hint: { x: W * .125, y: H * .575, r: U * .05 }, cards: [0, 1, 2].map(i => ({ x: W * .13, y: H * (.2 + i * .15), w: W * .2, h: H * .13 })) };
      return { ...P, plate: fit(W * (tiny ? .36 : .4), H * .345, W * (tiny ? .42 : .54), H * .46), tray: { x: W / 2, y: H * .69, r, gap: Math.min(U * .215, W * .125), row: 0, cols: 4 }, hint: { x: W * .915, y: H * .69, r: U * .055 }, cards: [-1, 0, 1].map(d => ({ x: W * (.5 + d * .19), y: H * .69, w: W * .175, h: H * .19 })) };
    }
    const long = H > W * 1.5, chips = U * (long ? .44 : tiny ? .37 : .2), low = H - U * (long ? .14 : .11), ch = U * (long ? .17 : .12), cy = chips + U * .045 + ch / 2, r = U * (long ? .09 : .07), under = cy + ch / 2 + U * .015, th = U * .13, ty = cam ? under + r * 1.4 : low - U * (long ? .15 : .1) - r * 1.35, top = cam ? ty + r * 1.4 + U * .015 : under + th + U * .01, end = cam ? H - U * (long ? .41 : .36) : ty - r * 1.4 - U * .015, X = cam ? W * .55 : W / 2;
    return { plate: fit(W / 2, (top + end) / 2, W * .93, end - top), card: { x: W / 2, y: cy, w: W * .93, h: ch }, tray: { x: X, y: ty, r, gap: cam ? Math.min(U * .19, W * .19) : Math.min(U * .245, W * .22), row: 0, cols: 4 }, chips: { x: W * .42, y: chips }, bot: { x: W * .13, y: low, s: U * (long ? .24 : .17) }, hint: cam ? { x: W * .065, y: ty, r: U * .05 } : { x: W * .32, y: low, r: U * .06 }, text: { x: W / 2, y: cam ? end + U * .01 + th / 2 : under + th / 2, w: W * .93, h: th, z: U * .047 }, cards: [-1, 0, 1].map(d => ({ x: W * (.5 + d * .32), y: ty, w: W * .3, h: r * 2.6 })) };
  },
  moleculeAt(i) { const { plate: P } = this.moleculePlace(), [, x, y] = MOLECULES[this.molecule_.m].atoms[i]; return { x: P.ox + x * P.u, y: P.oy + y * P.u }; },
  moleculeOpen() { const S = this.molecule_; return MOLECULES[S.m].atoms.map((_, i) => i).filter(i => !S.full.has(i)); },
  moleculeSpots() { const S = this.molecule_; return !S ? [] : S.ask ? S.said === null ? this.moleculePlace().cards.map((c, i) => ({ ...c, id: i, r: Math.min(c.w, c.h) / 2 })) : [] : S ? [...S.things, ...(S.won ? [] : this.moleculeOpen().map(i => this.moleculeAt(i))), this.moleculePlace().hint] : []; },
  moleculeDeal(k) {
    if (this.mode.id === 'tahmin') { const asks = this.molecule_?.asks || guessList(), { m, cards } = asks[k]; this.molecule_ = { asks, k, m, ask: cards, said: null, hold: 0, on: -1, away: true, full: new Map(MOLECULES[m].atoms.map((_, i) => [i, -9])), t: 0, idle: 0, no: 9, won: 0, things: [] }; return; }
    const old = this.molecule_, list = old?.list || newOrders(this.mode.id), m = list[k], used = new Set(MOLECULES[m].atoms.map(a => a[0])); this.grips?.clear(); this.chosen = null;
    // İlk iki siparişte kutu azdır: gerekenler ve bir yanlış.
    const bins = k < 2 && this.mode.id !== 'buyuk' ? new Set([...used, KIND.find(e => !used.has(e))]) : new Set(KIND);
    this.molecule_ = { list, k, m, full: new Map(), t: 0, idle: 0, wrong: 0, hints: 0, why: null, glow: null, no: 9, won: 0, over: 0, things: KIND.filter(e => bins.has(e)).map((e, i) => ({ e, i, r: 1, x: this.W / 2, y: this.H * 1.2, on: 0 })) }; this.moleculeHome();
  },
  moleculeHome() { const S = this.molecule_, { tray: R } = this.moleculePlace(), n = S.things.length; for (const t of S.things) { const rows = Math.ceil(n / R.cols), k = t.i / R.cols | 0, inRow = Math.min(R.cols, n - k * R.cols); t.r = R.r; t.hx = R.x + (t.i % R.cols - (inRow - 1) / 2) * R.gap; t.hy = R.y + (k - (rows - 1) / 2) * R.row; } },
  // Ekrandaki cümle: ne yapılacağı, yanlış atomun nedeni ya da biten molekülün ne olduğu.
  moleculeWord() {
    const S = this.molecule_, w = T.molSay, M = MOLECULES[S.m]; if (S.ask) return S.said === null ? w[1] : S.won ? T.molFacts[S.m] : `${Object.entries(counts(M)).map(([e, n]) => `${e}: ${n}`).join(',  ')}  =  ${small(M.f)}`;
    if (S.won) return T.molFacts[S.m]; return S.why && S.no < 7 ? w[2].replace('{n}', S.why[0]).replace('{m}', S.why[1]) : w[0];
  },
  moleculeSpeak() { speak([this.moleculeWord()], (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)); },
  moleculeTry(t, i) {
    const S = this.molecule_, M = MOLECULES[S.m]; this.grips.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; S.idle = 0; S.glow = null; const at = this.moleculeAt(i);
    if (M.atoms[i][0] !== t.e) { S.wrong++; S.no = 0; S.bad = i; S.why = [lines(M, i), ATOMS[t.e].arms]; this.series = 0; this.chime(-12, .35); this.moleculeSpeak(); return; }
    S.full.set(i, S.t); t.x = t.hx; t.y = t.hy + t.r * .8; this.burst(at.x, at.y, ATOMS[t.e].color, 8); this.chime(ATOMS[t.e].note, .5); if (S.full.size < M.atoms.length) return;
    // Yanlışsız ve ipuçsuz üç, bir yanlışla iki, sonrası bir puan.
    const n = S.hints ? 1 : S.wrong ? S.wrong > 1 ? 1 : 2 : 3, P = this.moleculePlace().plate; S.won = .001; this.gain(n, P.cx, P.cy - P.h * .3); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.moleculeSpeak();
  },
  moleculeHint() { const S = this.molecule_, i = this.moleculeOpen()[0]; if (S.glow || i === undefined) return; S.hints++; S.idle = 0; S.glow = { e: MOLECULES[S.m].atoms[i][0], i, age: 0 }; this.say('pop', .6); },
  moleculeGuess(i) {
    const S = this.molecule_, c = this.moleculePlace().cards[i]; S.said = i; S.t = 0; S.no = 0; if (S.ask[i] !== S.m) { this.series = 0; this.chime(-12, .35); return; }
    S.won = .001; this.gain(2, c.x, c.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); this.burst(c.x, c.y, '#ffcb2e', 14, .7); this.moleculeSpeak();
  },
  // Kamerada kart, üstünde durunca seçilir; önceki sorudan kartın üstünde kalan parmak önce çekilmelidir.
  moleculeAsk(dt, hands) {
    const S = this.molecule_; if (S.said !== null) { if (S.won) S.won += dt; if (S.t > SHOW) { if (S.k + 1 >= GUESSES) { hush(); this.finish(); } else this.moleculeDeal(S.k + 1); } return; }
    const C = this.moleculePlace().cards, at = h => C.findIndex(c => Math.abs(h.l[8].x - c.x) < c.w / 2 && Math.abs(h.l[8].y - c.y) < c.h / 2);
    if (this.touch) { const h = hands.find(h => h.tap && at(h) >= 0); if (h) this.moleculeGuess(at(h)); return; }
    if (S.away) { S.away = hands.some(h => at(h) >= 0); return; } const i = hands.filter(h => !h.lost).map(at).find(i => i >= 0) ?? -1; if (i < 0) { S.hold = Math.max(0, S.hold - dt * 3); return; } if (i !== S.on) { S.on = i; S.hold = 0; } S.hold += dt / HOLD; if (S.hold >= 1) this.moleculeGuess(i);
  },
  molecule(dt, hands) {
    this.stars = this.mode.stars; if (!this.molecule_) this.moleculeDeal(0); const S = this.molecule_, P = this.moleculePlace(); S.t += dt; S.idle += dt; S.no += dt; if (S.ask) { this.moleculeAsk(dt, hands); return; } if (S.glow && (S.glow.age += dt) > 4) S.glow = null; this.moleculeHome();
    if (S.won) { S.won += dt; if (S.won > .3 && !S.cheer) { S.cheer = true; this.say('star'); this.confetti(); } this.carry(dt, [], S.things); if (S.won > WON) { if (S.k + 1 >= ROUNDS) { hush(); this.finish(); } else this.moleculeDeal(S.k + 1); } return; }
    const near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.moleculeHint(); } }
    else { const on = hands.some(h => !h.lost && near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.moleculeHint(); } }
    if (S.t < .6) hands = []; const open = this.moleculeOpen(), slot = (p, pad) => open.filter(i => !S.full.has(i)).map(i => { const c = this.moleculeAt(i); return [i, Math.hypot(p.x - c.x, p.y - c.y)]; }).filter(c => c[1] < P.plate.u * pad).sort((a, b) => a[1] - b[1])[0]?.[0], held = this.chosen;
    for (const { thing, x, y } of this.carry(dt, hands, S.things, { magnet: true })) { const i = slot({ x, y }, .6); if (i !== undefined) { this.moleculeTry(thing, i); if (S.won) return; if (thing === held && !this.chosen) this.chosen = thing; } }   // dokunarak aynı atom art arda takılır
    if (this.chosen && open.length === 1 && !S.full.has(open[0]) && this.chosen !== held) { this.moleculeTry(this.chosen, open[0]); return; }
    // Kamerada atom yerinin üstünde durunca takılır; yanlışsa biraz bekleyip kutusuna döner.
    if (!this.touch) for (const t of S.things) { const i = this.carried(t) ? slot(t, .42) : undefined; t.on = i === undefined || i !== t.aim ? 0 : t.on + dt; t.aim = i; if (i !== undefined && t.on > (MOLECULES[S.m].atoms[i][0] === t.e ? .15 : .9)) { this.moleculeTry(t, i); if (S.won) return; } }
  },

  // ---- çizim
  // Atom: parlak top, harfi ve bağ kolları.
  moleculeAtom(x, e, X, Y, r, { arms = true, ring = INK, turn = 0 } = {}) {
    const A = ATOMS[e]; x.save(); x.lineCap = 'round'; if (arms) for (let i = 0; i < A.arms; i++) { const a = turn - TAU / 4 + i / A.arms * TAU; for (const [c, w] of [[INK, .34], ['#ffcb2e', .2]]) { x.strokeStyle = c; x.lineWidth = r * w; x.beginPath(); x.moveTo(X + Math.cos(a) * r * .8, Y + Math.sin(a) * r * .8); x.lineTo(X + Math.cos(a) * r * 1.3, Y + Math.sin(a) * r * 1.3); x.stroke(); } }
    const g = x.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r); g.addColorStop(0, '#fff'); g.addColorStop(.28, A.color); g.addColorStop(1, A.dark); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = g; x.fill(); x.strokeStyle = ring; x.lineWidth = r * .1; x.stroke();
    x.font = `800 ${r * 1.05}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (A.text === '#fff') { x.strokeStyle = INK; x.lineWidth = r * .16; x.strokeText(e, X, Y + r * .06); } x.fillStyle = A.text; x.fillText(e, X, Y + r * .06); x.restore();
  },
  // Formülde rakamlar küçük ve aşağıda yazılır.
  moleculeFormula(x, f, X, Y, size, room, color) {
    const parts = f.match(/[A-Z]|\d+/g), font = (p, s) => `800 ${/\d/.test(p) ? s * .62 : s}px ${FONT}`, width = s => parts.reduce((w, p) => { x.font = font(p, s); return w + x.measureText(p).width; }, 0), w0 = width(size); if (w0 > room) size *= room / w0; let u = X - width(size) / 2; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = color; for (const p of parts) { x.font = font(p, size); x.fillText(p, u, Y + size * (/\d/.test(p) ? .5 : .36)); u += x.measureText(p).width; }
  },
  moleculeDraw(x) {
    const S = this.molecule_; if (!S || this.over) return; const { U, W } = this, P = this.moleculePlace(), { plate: B, card: C, tray: R } = P, M = MOLECULES[S.m], t = this.clock, L = U * .008, ok = !!S.won, cam = !this.touch, u = B.u, fin = (f, w = L, s = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = s; x.lineWidth = w; x.stroke(); }, box = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    // Tezgâh: ızgaralı levha; kamerada yarı saydam.
    x.globalAlpha = cam ? .5 : 1; box(B.cx - B.w / 2, B.cy - B.h / 2, B.w, B.h, U * .04); fin('#e9f1ff', L * 1.2); x.save(); x.clip(); x.strokeStyle = '#c3d4f5'; x.lineWidth = U * .003; for (let v = U * .05; v < B.w; v += U * .05) { x.beginPath(); x.moveTo(B.cx - B.w / 2 + v, B.cy - B.h / 2); x.lineTo(B.cx - B.w / 2 + v, B.cy + B.h / 2); x.stroke(); } for (let v = U * .05; v < B.h; v += U * .05) { x.beginPath(); x.moveTo(B.cx - B.w / 2, B.cy - B.h / 2 + v); x.lineTo(B.cx + B.w / 2, B.cy - B.h / 2 + v); x.stroke(); } x.restore(); x.globalAlpha = 1;
    // Sipariş kartı: adı ve formülü.
    const wide = C.w > C.h * 3; box(C.x - C.w / 2, C.y - C.h / 2, C.w, C.h, U * .03); fin(ok ? '#1f7a3f' : '#2a2050', L * 1.2, '#fff'); const veil = S.ask && S.said === null, name = veil ? '?' : T.molecules[S.m], room = wide ? C.w * .55 : C.w * .88; let f = veil ? C.h * .5 : wide ? C.h * .4 : C.h * .15; x.font = `800 ${f}px ${FONT}`; const nw = x.measureText(name).width; if (nw > room) f *= room / nw; x.font = `800 ${f}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(name, wide && !veil ? C.x - C.w * .19 : C.x, wide || veil ? C.y + f * .06 : C.y - C.h * .27); if (!veil) this.moleculeFormula(x, M.f, wide ? C.x + C.w * .28 : C.x, wide ? C.y : C.y + C.h * .1, wide ? C.h * .62 : C.h * .4, wide ? C.w * .36 : C.w * .86, '#ffcb2e');
    // Molekül: bağlar, boş yerler, takılan atomlar. Bitince sallanıp zıplar.
    x.save(); if (ok) { const h = Math.max(0, 1 - S.won / 2.2); x.translate(B.cx, B.cy); x.rotate(Math.sin(S.won * 7) * .12 * h); x.scale(1 + Math.sin(S.won * 9) * .06 * h, 1 + Math.sin(S.won * 9) * .06 * h); x.translate(-B.cx, -B.cy); }
    const at = M.atoms.map((_, i) => this.moleculeAt(i)); for (const [a, b, n] of M.bonds) { const p = at[a], q = at[b], d = Math.hypot(q.x - p.x, q.y - p.y), nx = -(q.y - p.y) / d, ny = (q.x - p.x) / d, on = S.full.has(a) && S.full.has(b); for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * u * .21; for (const [c, w] of [[INK, .115], [on ? '#ffcb2e' : '#b9a8ff', .07]]) { x.strokeStyle = c; x.lineWidth = u * w; x.beginPath(); x.moveTo(p.x + nx * o, p.y + ny * o); x.lineTo(q.x + nx * o, q.y + ny * o); x.stroke(); } } }
    for (const [i, [e]] of M.atoms.entries()) {
      const p = at[i], show = this.mode.id === 'resim', r = u * (show || S.full.has(i) ? ATOMS[e].r : .38); if (S.full.has(i)) { const k = clamp((S.t - S.full.get(i)) / .25, 0, 1); this.moleculeAtom(x, e, p.x, p.y, r * (1 + Math.sin(k * Math.PI) * .22), { arms: false }); continue; }
      const wag = S.bad === i && S.no < .5 ? Math.sin(S.no * 38) * (1 - S.no * 2) * u * .08 : 0, glow = S.glow?.i === i; x.setLineDash([u * .1, u * .08]); x.beginPath(); x.arc(p.x + wag, p.y, r * (glow ? 1.1 + .06 * Math.sin(t * 8) : 1), 0, TAU); x.fillStyle = glow ? '#ffe27a' : '#fff'; x.fill(); x.strokeStyle = '#4b2fb8'; x.lineWidth = u * .045; x.stroke(); x.setLineDash([]); x.font = `800 ${r}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = show || glow ? '#4b2fb8' : '#a79be0'; x.fillText(show || glow ? e : '?', p.x + wag, p.y + r * .08);
    }
    x.restore();
    // Kutular.
    const n = S.things.length, tw = R.gap * (Math.min(n, R.cols) - 1) + R.r * 3.1, hh = R.r * 2.8 + (Math.ceil(n / R.cols) - 1) * R.row; if (n) { x.globalAlpha = cam ? .55 : 1; box(R.x - tw / 2, R.y - hh / 2, tw, hh, R.r * .5); fin('#fff4dc'); x.globalAlpha = 1; }
    if (S.ask) P.cards.forEach((c, i) => { const off = S.said !== null, hit = off && S.ask[i] === S.m, bad = off && S.said === i && !hit; x.globalAlpha = off && !hit && !bad ? .5 : 1; box(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.h * .2); fin(hit ? '#d9f8d0' : bad ? '#ffd0d0' : '#fff', hit || bad ? L * 1.6 : L, hit ? '#2fae58' : bad ? '#e5203a' : INK); if (!off && S.on === i && S.hold > .03) { x.save(); box(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.h * .2); x.clip(); x.fillStyle = '#ffcb2e90'; x.fillRect(c.x - c.w / 2, c.y + c.h / 2 - c.h * S.hold, c.w, c.h); x.restore(); } this.moleculeFormula(x, MOLECULES[S.ask[i]].f, c.x, c.y - c.h * .04, c.h * .5, c.w * .84, INK); x.globalAlpha = 1; });
    for (const o of S.things) { if (this.carried(o)) { x.globalAlpha = .35; this.moleculeAtom(x, o.e, o.hx, o.hy, o.r * .8); x.globalAlpha = 1; continue; } if (S.glow?.e === o.e || this.chosen === o) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.32 + .05 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = L * .6; x.stroke(); } this.moleculeAtom(x, o.e, o.x, o.y + Math.sin(t * 2 + o.i) * U * .003, o.r * .8, { turn: Math.sin(t * 1.3 + o.i) * .12 }); }
    for (let i = 0; i < (S.ask ? GUESSES : ROUNDS); i++) { x.beginPath(); x.arc(P.chips.x + (i - ((S.ask ? GUESSES : ROUNDS) - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, mood = ok ? 'robot-sevinc' : S.no < 1.2 ? 'robot-dusun' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : 'robot-tamam'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    const E = P.text, F = wrapText(x, this.moleculeWord(), E.w, E.h, E.z), sad = !S.ask && !ok && S.why && S.no < 7; x.font = `800 ${F.z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = F.z * .24; x.fillStyle = ok || S.ask && S.said !== null ? '#ffe14d' : sad ? '#ffd0d0' : '#fff'; F.lines.forEach((l, i) => { const Y = E.y + (i - (F.lines.length - 1) / 2) * F.z * 1.12; x.strokeText(l, E.x, Y); x.fillText(l, E.x, Y); });
    if (!ok && !S.ask) { const h = P.hint, r = h.r * (S.idle > 12 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); x.font = `800 ${r * 1.25}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + r * .08); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    if (this.touch) this.moleculeFront(x); x.restore();
  },
  // Taşınan atom kamerada elin de önündedir.
  moleculeFront(x) { const S = this.molecule_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) this.moleculeAtom(x, o.e, o.x, o.y, o.r * .9, { ring: '#fff' }); },
});
