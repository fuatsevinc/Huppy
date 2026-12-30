// Karışımı ayır: kaptaki karışım, doğru araçla adım adım ayrılır. Her doğru araç bir maddeyi tek başına çıkarır.
// Kurallar gerçek ayırma yöntemleridir; bir araç ancak karışımı çözüme yaklaştırıyorsa işe yarar.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './more.js';
import { wrapText } from './facts.js';
import { hush, speak } from './speak.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), one = a => a[Math.random() * a.length | 0];
export const HOLD = .6, WORK = 1.5, WON = 3.4, SHOW = 3.8, GUESSES = 10;
// Adlar dil dosyalarında bu sırayla durur.
export const STUFF = ['iron', 'sand', 'pebble', 'salt', 'water', 'oil'], TOOLS = ['magnet', 'sieve', 'paper', 'heat', 'funnel', 'pour'];
const sets = s => s.split(' ').map(k => [...k].map(c => ({ i: 'iron', s: 'sand', p: 'pebble', t: 'salt', w: 'water', o: 'oil' })[c]));
export const RULES = {
  kolay: { tools: 4, maps: ['is it', 'ps pt', 'sw', 'tw', 'pi pw', 'is ps', 'sw tw', 'it pt'].map(sets) },
  zor: { tools: 5, maps: ['ow', 'isw psw', 'stw', 'ips ipt', 'otw', 'opw oiw', 'istw pstw', 'ipsw iptw'].map(sets) },
  usta: { tools: 6, maps: ['st', 'ist pst', 'otw oiw', 'opw ipsw', 'ipst', 'istw pstw', 'otiw otpw', 'ipstw'].map(sets) },
};
GAMES.push({ id: 'split', icon: 'miknatis', art: ['robot-dusun', 'robot-sevinc'], behind: true, modes: [...['kolay', 'zor', 'usta'].map(id => ({ id, stars: [10, 16, 22] })), { id: 'tahmin', stars: [8, 14, 18] }] });
SPRITES.push('miknatis');

// Bir aracın yaptığı: { out: çıkan madde, rest: kalan } ya da işe yaramıyorsa null. pour su ekler, hiçbir şey çıkarmaz.
export function act(tool, S) {
  const has = k => S.includes(k), out = k => ({ out: k, rest: S.filter(s => s !== k) }), solids = ['iron', 'sand', 'pebble'].filter(has); if (S.length < 2) return null;
  if (tool === 'magnet') return has('iron') ? out('iron') : null;                                   // demiri çeker
  if (tool === 'sieve') return has('pebble') ? out('pebble') : null;                                // iri taş elekte kalır
  if (tool === 'paper') return has('water') && !has('oil') && solids.length === 1 ? out(solids[0]) : null; // çözünmeyen katı kâğıtta kalır
  if (tool === 'heat') return has('water') && !has('oil') ? out('water') : null;                    // su buharlaşır
  if (tool === 'funnel') return has('oil') && has('water') && !solids.length ? out('oil') : null;   // yağ üstte kalır
  return has('water') ? null : { out: null, rest: [...S, 'water'] };                                // tuz suda çözünür
}
// Ekrandaki cümlelerin T.splitSay içindeki sırası.
const SAY = ['ask', 'guess', 'none', 'magnet', 'sieve', 'paper', 'heat', 'funnel', 'pour', 'noIron', 'noPebble', 'dry', 'oily', 'melted', 'twoSolids', 'noWater', 'hotOil', 'back', 'noOil', 'clog', 'wet', 'noSalt'];
// Aracın neden işe yaradığı ya da yaramadığı; useful, aracın karışımı çözüme yaklaştırıp yaklaştırmadığıdır.
export function why(tool, S, useful = !!act(tool, S)) {
  const has = k => S.includes(k), solids = ['iron', 'sand', 'pebble'].filter(has); if (useful) return tool;
  if (tool === 'magnet') return 'noIron'; if (tool === 'sieve') return 'noPebble';
  if (tool === 'paper') return !has('water') ? 'dry' : has('oil') ? 'oily' : solids.length ? 'twoSolids' : 'melted';
  if (tool === 'heat') return !has('water') ? 'noWater' : has('oil') ? 'hotOil' : 'back';
  if (tool === 'funnel') return has('oil') ? 'clog' : 'noOil';
  return has('water') ? 'wet' : 'noSalt';
}
// "Ne çıkar?" soruları: araç, bir maddeyi ayırdığı ve hiçbir şeyi ayıramadığı karışımlar.
export const ASKS = { magnet: ['is it isw ipst', 'st psw'], sieve: ['ps pt psw', 'st isw'], paper: ['sw stw pw itw', 'tw'], heat: ['tw sw stw', 'st is'], funnel: ['ow otw', ''] };
// On soru: her araçtan iki tane, üçünde hiçbir şey çıkmaz; ilk iki soruda hep bir madde çıkar.
export function askList() {
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = (l, n) => mix(sets(l)).slice(0, n), empty = mix(['magnet', 'sieve', 'heat']).slice(0, 2).concat('paper');
  const all = Object.entries(ASKS).flatMap(([tool, [yes, no]]) => empty.includes(tool) ? [...pick(yes, 1), ...pick(no, 1)].map(S => ({ tool, S })) : pick(yes, 2).map(S => ({ tool, S }))); let l; do l = mix([...all]); while (l.slice(0, 2).some(a => !act(a.tool, a.S)) || l.some((a, i) => i && a.tool === l[i - 1].tool)); return l;
}
const known = new Map();
// Karışımı bitirmek için gereken en az adım; bitmiyorsa sonsuz.
export function steps(S, tools) {
  const key = tools + [...S].sort().join(); if (known.has(key)) return known.get(key); let layer = [S]; const seen = new Set([[...S].sort().join()]); let n = 0, found = Infinity;
  while (layer.length) { if (layer.some(s => s.length < 2)) { found = n; break; } n++; const next = []; for (const s of layer) for (const t of TOOLS.slice(0, tools)) { const r = act(t, s); if (!r) continue; const k = [...r.rest].sort().join(); if (!seen.has(k)) { seen.add(k); next.push(r.rest); } } layer = next; }
  known.set(key, found); return found;
}
export const helps = (tool, S, tools) => { const r = act(tool, S); return !!r && steps(r.rest, tools) < steps(S, tools); };

const { stop } = Game.prototype;
Object.assign(Game.prototype, {
  stop(...a) { if (this.split_) hush(); return stop.apply(this, a); },
  splitPlace() {
    const { U, W, H } = this, Q = this.split_, ask = this.mode.id === 'tahmin', keys = ask ? [...Q?.ask || ['sand', 'water'], 'none'] : TOOLS.slice(0, RULES[this.mode.id].tools), n = keys.length, cam = !this.touch, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500;
    const row = (x, y, w, h, cols) => keys.map((k, i) => { const rows = Math.ceil(n / cols), r = i / cols | 0, inRow = r < rows - 1 ? cols : n - cols * (rows - 1), cw = w / cols; return { k, x: x + w / 2 + (i % cols - (inRow - 1) / 2) * cw, y: y + h * (r + .5), w: cw * .93, h: h * .92 }; });
    if (W > H) {
      // Kamerada araçlar üsttedir, el ekranın altına rahat yetişmez. Küçük telefonda sağ üst köşe düğmelerindir.
      const mid = H * (cam ? .61 : tiny ? .36 : .39), ph = H * (cam ? .33 : tiny ? .37 : .4), text = tiny ? { x: W * .48, y: H * .885, w: W * .74, h: H * .19, z: H * .058 } : { x: W * .5, y: H * .915, w: W * .76, h: H * .12, z: H * .046 };
      return { pot: { x: W * .4, y: mid, w: Math.min(H * .42, W * .24), h: ph }, list: { x: W * .025, y: H * (cam ? .435 : .19), w: W * .2, h: H * (cam ? .066 : .072) }, jars: { x: W * .56, y: H * (cam ? .61 : tiny ? .46 : .45), w: W * .42, s: Math.min(H * .15, W * .07) }, stars: { x: W * (tiny && cam ? .27 : .4), y: H * .075, r: Math.min(H * .035, W * .022) }, tools: !cam ? row(W * .02, H * (tiny ? .585 : .635), W * (tiny ? .96 : .92), H * (tiny ? .185 : .2), n) : tiny ? row(W * .015, H * .2, W * .605, H * .21, n) : row(W * .02, H * .185, W * .94, H * .2, n), robot: { x: W * .06, y: H * (tiny ? .885 : .915), z: H * .16 }, text };
    }
    const slim = H > W * 1.5, end = H - U * (slim ? .3 : .235), th = U * (slim ? .2 : .19), cols = slim ? 3 : n, rows = Math.ceil(n / cols), js = U * (slim ? .13 : .1), low = slim || tiny, text = { x: W * (cam ? .43 : .5), y: U * (low ? .43 : .27), w: W * (cam ? .8 : .94), h: U * (low ? .17 : .15), z: U * (low ? .052 : .042) }, top = text.y + U * .1, ty = cam ? top : end - th * rows, jy = (cam ? end : ty) - js * .72, up = top + U * .04 + (cam ? th * rows + U * .02 : 0), ph = jy - js * .62 - up - U * .01;
    return { pot: { x: W * .68, y: up + ph / 2, w: Math.min(W * .5, ph * 1.15), h: ph }, list: { x: W * .03, y: up + U * .07, w: W * .35, h: Math.min(U * .075, (ph - U * .07) / (this.mode.id === 'kolay' ? 3 : 5.2)) }, jars: { x: W * .03, y: jy, w: W * .94, s: js }, stars: { x: W * .205, y: up + U * .02, r: U * .034 }, tools: row(W * .015, ty, W * .97, th, cols), robot: null, text };
  },
  splitSpots() { const Q = this.split_; return Q?.phase === 'plan' ? this.splitPlace().tools.map(b => ({ id: b.k, ...b, r: Math.min(b.w, b.h) / 2 })) : []; },
  splitJar(i, n) { const { jars: J } = this.splitPlace(), g = Math.min(J.w / Math.max(n, 1), J.s * 1.25); return { x: J.x + J.w / 2 + (i - (n - 1) / 2) * g, y: J.y, s: J.s }; },
  splitDeal() {
    const o = this.split_, k = (o?.k ?? -1) + 1, base = { k, jars: [], wrong: 0, miss: 0, no: 9, bad: null, tool: null, out: null, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, why: null, said: null, over: false };
    if (this.mode.id === 'tahmin') { const asks = o?.asks || askList(), { tool, S } = asks[k]; this.split_ = { ...base, asks, tool, mix: S, all: [...S], ask: STUFF.filter(m => S.includes(m)), answer: act(tool, S)?.out || 'none' }; return; }
    const mix = one(RULES[this.mode.id].maps[k]); this.split_ = { ...base, mix, all: [...mix] };
  },
  splitStars() { return Math.max(1, 3 - this.split_.wrong); },
  splitWord() { const Q = this.split_; return T.splitSay[SAY.indexOf(Q.why || (this.mode.id === 'tahmin' ? 'guess' : 'ask'))]; },
  splitSpeak() { speak([this.splitWord()], (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)); },
  split(dt, hands) {
    this.stars = this.mode.stars; if (!this.split_) this.splitDeal(); const Q = this.split_, ask = this.mode.id === 'tahmin', last = ask ? GUESSES : RULES[this.mode.id].maps.length; Q.t += dt; Q.no += dt;
    if (Q.phase === 'won' || Q.phase === 'show') { if (Q.t > (ask ? SHOW : WON)) { if (Q.k >= last - 1) { if (!Q.over) { Q.over = true; hush(); this.finish(); } } else this.splitDeal(); } return; }
    if (Q.phase === 'work') { if (Q.t > WORK) this.splitDone(); return; }
    // Yeni karışım gelirken bir aracın üstünde duran parmak onu çalıştırmaz, önce çekilmelidir.
    Q.idle += dt; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.abs(h.l[8].x - b.x) < b.w / 2 && Math.abs(h.l[8].y - b.y) < b.h / 2, spots = this.splitSpots(); if (!Q.lock) Q.lock = this.touch ? [] : spots.filter(b => hands.some(h => over(h, b))); Q.lock = Q.lock.filter(b => hands.some(h => over(h, b)));
    for (const b of spots) { const on = !Q.lock.some(l => l.id === b.id) && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock.push(b); if (ask) this.splitGuess(b.id); else this.splitUse(b.id); return; } }
  },
  splitGuess(k) {
    const Q = this.split_, ok = k === Q.answer, r = act(Q.tool, Q.mix), P = this.splitPlace(), b = P.tools.find(c => c.k === k); Object.assign(Q, { said: k, why: why(Q.tool, Q.mix), out: r?.out || null, rest: r?.rest || Q.mix, phase: 'work', t: 0 }); this.splitSpeak();
    if (ok) { this.gain(2, b.x, b.y); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.chime(6, .5); this.burst(b.x, b.y, '#ffcb2e', 12, .7); } else { this.series = 0; this.say('miss'); }
  },
  splitUse(tool) {
    const Q = this.split_, n = RULES[this.mode.id].tools, ok = helps(tool, Q.mix, n); Q.idle = 0; Q.why = why(tool, Q.mix, ok); this.splitSpeak(); if (!ok) { Q.wrong++; Q.miss++; Q.no = 0; Q.bad = tool; this.series = 0; this.say('miss'); return; }
    const r = act(tool, Q.mix); Object.assign(Q, { tool, bad: null, out: r.out, rest: r.rest, phase: 'work', t: 0 }); if (tool === 'pour' && !Q.all.includes('water')) Q.all.push('water'); this.chime(4 + Q.jars.length * 3, .5);
  },
  splitDone() {
    const Q = this.split_, P = this.splitPlace(); if (Q.out) Q.jars.push(Q.out); Q.mix = Q.rest; Q.out = null; Q.phase = 'plan'; Q.t = 0; Q.idle = 0; Q.miss = 0; if (Q.said) { Q.phase = 'show'; return; } if (Q.mix.length > 1) { this.say('pop', .6); return; }
    const n = this.splitStars(); Q.jars.push(Q.mix[0]); Q.mix = []; Q.phase = 'won'; this.gain(n, P.pot.x, P.pot.y - P.pot.h * .3); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); Q.jars.forEach((k, i) => { const j = this.splitJar(i, Q.jars.length); this.burst(j.x, j.y, LOOK[k][0], 8, .8); });
  },
  // İpucu: aynı adımda iki yanlıştan sonra ya da uzun süre beklenince işe yarayan araç parlar.
  splitHint() { const Q = this.split_, n = RULES[this.mode.id]?.tools; return n && Q.phase === 'plan' && (Q.miss >= 2 || Q.idle > 20) ? TOOLS.slice(0, n).find(t => helps(t, Q.mix, n)) : null; },

  // ---- çizim
  splitDraw(x) {
    const Q = this.split_; if (!Q || this.over) return; const { U, W, H } = this, P = this.splitPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', ask = !!Q.ask, off = Q.phase !== 'plan', work = Q.phase === 'work' ? clamp(Q.t / WORK, 0, 1) : 0, txt = (s, X, Y, z, c, w = 0, al = 'center') => { x.font = `700 ${z}px ${FONT}`; if (w) { const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; } x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!this.view?.fon) { x.globalAlpha = cam ? .45 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cam ? '#143d46' : '#d9f7ee'); g.addColorStop(1, cam ? '#0c2530' : '#8fd3c4'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    this.handsBehind?.(x);   // kamerada gerçek el, kabın ve araçların arkasında
    // Karışımdaki maddelerin listesi. Çıkan maddenin yanına onay gelir.
    const L = P.list; if (ask) { const w = Math.min(L.w, P.pot.h * .9), cx = L.x + L.w / 2, tall = H > W, h = P.pot.h * (tall ? .74 : .8), cy = tall ? P.pot.y + P.pot.h / 2 - h / 2 : P.pot.y; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h * .12); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#ffb400'; x.lineWidth = U * .01; x.stroke(); tool(x, Q.tool, cx, cy - h * .1, Math.min(h * .3, w * .33), t); txt(T.splitTools[TOOLS.indexOf(Q.tool)], cx, cy + h * .36, h * .13, INK, w * .92); }
    else Q.all.forEach((k, i) => { const y = L.y + (i + .5) * L.h, off = Q.jars.includes(k); x.globalAlpha = off && !won ? .75 : 1; x.beginPath(); x.roundRect(L.x, y - L.h * .45, L.w, L.h * .9, L.h * .3); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = off ? '#2fbf5b' : INK; x.lineWidth = L.h * .06; x.stroke(); grain(x, k, L.x + L.h * .55, y, L.h * .26, 0); txt(T.stuff[STUFF.indexOf(k)], L.x + L.h * 1.05, y, L.h * .46, INK, L.w - L.h * (off ? 1.9 : 1.25), 'left'); if (off) { x.strokeStyle = '#2fbf5b'; x.lineWidth = L.h * .14; x.beginPath(); x.moveTo(L.x + L.w - L.h * .68, y); x.lineTo(L.x + L.w - L.h * .5, y + L.h * .17); x.lineTo(L.x + L.w - L.h * .22, y - L.h * .2); x.stroke(); } x.globalAlpha = 1; });
    // Kap.
    const { pot } = P, dx = Q.no < .5 ? Math.sin(Q.no * 45) * U * .012 * (1 - Q.no * 2) : 0, pour = Q.tool === 'pour' && work ? work : 0; pan(x, pot.x + dx, pot.y, pot.w, pot.h, Q.mix, { gone: work && Q.out ? Q.out : null, k: work, pour, t });
    if (work) {
      const s = pot.h * .42, top = pot.y - pot.h * .5; if (Q.tool === 'heat') { flame(x, pot.x, pot.y + pot.h * .53, s * .27, t); for (let i = 0; i < 6 && Q.out === 'water'; i++) { const q = (t * .7 + i / 6) % 1; x.globalAlpha = (1 - q) * .6; x.beginPath(); x.arc(pot.x + (i - 2.5) * pot.w * .13 + Math.sin(t * 3 + i) * 6, top + pot.h * .15 - q * pot.h * .35, s * (.08 + q * .12), 0, TAU); x.fillStyle = '#fff'; x.fill(); } x.globalAlpha = 1; }
      else { const swing = Math.sin(t * 9) * pot.w * .05; tool(x, Q.tool, pot.x + swing, top + s * .3, s * .5, t); }
      if (Q.out) { const J = this.splitJar(Q.jars.length, Q.jars.length + 1); for (let i = 0; i < 12; i++) { const k = clamp(work * 1.7 - i * .06, 0, 1); if (!k || k === 1) continue; const e = k * k * (3 - 2 * k), X0 = pot.x + (hash(i) - .5) * pot.w * .6, Y0 = pot.y + pot.h * .15; grain(x, Q.out, X0 + (J.x - X0) * e, Y0 + (J.y - Y0) * e - Math.sin(k * Math.PI) * pot.h * .45, U * .014, i); } }
    }
    const nj = Q.jars.length + (work && Q.out ? 1 : 0); for (let i = 0; i < nj; i++) { const j = this.splitJar(i, nj), k = Q.jars[i] || Q.out, up = won ? Math.abs(Math.sin(t * 5 + i)) * j.s * .12 : 0; jar(x, k, j.x, j.y - up, j.s, i < Q.jars.length ? 1 : work); }
    const hint = this.splitHint(); for (const b of P.tools) {
      const i = TOOLS.indexOf(b.k), hit = ask && off && b.k === Q.answer, bad = ask ? off && !hit && Q.said === b.k : Q.bad === b.k && Q.no < .7, hot = hint === b.k, on = hit || !ask && Q.tool === b.k && work, h = Q.hold[b.k] || 0; x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, b.h * .16); x.fillStyle = bad ? '#ffd0d0' : on ? '#d4ffe0' : hot ? `rgb(255,${240 + 12 * Math.sin(t * 6)},${150 + 60 * Math.sin(t * 6)})` : '#fff'; x.globalAlpha = cam ? .88 : 1; x.fill(); x.globalAlpha = 1; x.strokeStyle = bad ? '#e5203a' : hot || h > .03 ? '#ffb400' : INK; x.lineWidth = b.h * (bad || hot ? .045 : .025); x.stroke();
      if (h > .03 && cam) { x.save(); x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, b.h * .16); x.clip(); x.fillStyle = '#ffcb2e90'; x.fillRect(b.x - b.w / 2, b.y + b.h / 2 - b.h * clamp(h, 0, 1), b.w, b.h); x.restore(); } const zi = Math.min(b.h * .3, b.w * .36); if (!ask) tool(x, b.k, b.x, b.y - b.h * .12, zi, t); else if (b.k === 'none') { x.strokeStyle = '#8a90a5'; x.lineWidth = zi * .3; x.beginPath(); for (const d of [-1, 1]) { x.moveTo(b.x - zi * .6, b.y - b.h * .12 - zi * .6 * d); x.lineTo(b.x + zi * .6, b.y - b.h * .12 + zi * .6 * d); } x.stroke(); } else grain(x, b.k, b.x, b.y - b.h * .12, zi * .8, 0); txt(ask ? b.k === 'none' ? T.splitSay[SAY.indexOf('none')] : T.stuff[STUFF.indexOf(b.k)] : T.splitTools[i], b.x, b.y + b.h * .33, b.h * .185, INK, b.w * .92);
    }
    const S = P.stars, n = this.splitStars(); if (ask) txt(`${Q.k + 1} / ${GUESSES}`, S.x, S.y, S.r * 1.7, cam ? '#fff' : INK); else for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#1c143040');
    if (P.robot) { const { x: X, y: Y, z } = P.robot; x.drawImage(sticker(won || ask && off && Q.said === Q.answer ? 'robot-sevinc' : 'robot-dusun'), X - z / 2, Y - z / 2 + Math.sin(t * 2) * z * .03, z, z); }
    const { text: E } = P, F = wrapText(x, this.splitWord(), E.w, E.h, E.z); x.font = `800 ${F.z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = F.z * .24; x.fillStyle = !Q.why ? '#fff' : ask ? '#ffe14d' : TOOLS.includes(Q.why) ? '#ffe14d' : '#ffd0d0'; F.lines.forEach((l, i) => { const Y = E.y + (i - (F.lines.length - 1) / 2) * F.z * 1.12; x.strokeText(l, E.x, Y); x.fillText(l, E.x, Y); });
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  splitFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
const LOOK = { iron: ['#4b5266', '#20242f'], sand: ['#e3b464', '#a87830'], pebble: ['#9aa3b5', '#5b6275'], salt: ['#ffffff', '#9fb0cc'], water: ['#4fb4ff', '#1a6fc0'], oil: ['#ffcf33', '#c08a00'] };
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// Bir maddenin tek tanesi: demir ince çubuk, kum yuvarlak, çakıl iri, tuz küp, su ve yağ damla.
function grain(x, k, X, Y, r, i) {
  const [c, d] = LOOK[k]; x.save(); x.translate(X, Y); x.fillStyle = c; x.strokeStyle = d; x.lineWidth = Math.max(1, r * .18); x.beginPath();
  if (k === 'iron') { x.rotate(hash(i + 3) * TAU); x.roundRect(-r, -r * .36, r * 2, r * .72, r * .2); } else if (k === 'salt') { x.rotate(hash(i + 5) * .9 - .45); x.rect(-r * .75, -r * .75, r * 1.5, r * 1.5); } else if (k === 'pebble') x.ellipse(0, 0, r * 1.15, r * .85, hash(i) * 3, 0, TAU); else if (k === 'sand') x.arc(0, 0, r * .8, 0, TAU); else { x.moveTo(0, -r * 1.2); x.bezierCurveTo(r * .3, -r * .5, r * .9, 0, r * .9, r * .35); x.arc(0, r * .35, r * .9, 0, TAU / 2); x.bezierCurveTo(-r * .9, 0, -r * .3, -r * .5, 0, -r * 1.2); }
  x.fill(); x.stroke(); x.restore();
}
// Beher. Katılar dipte karışık durur; su varken tuz çözünür, görünmez; yağ suyun üstünde durur.
function pan(x, X, Y, w, h, mix, { gone, k, pour, t }) {
  const L = X - w / 2, O = Y - h / 2, wet = mix.includes('water') || pour > 0, rr = [w * .02, w * .02, w * .12, w * .12]; x.save(); x.beginPath(); x.roundRect(L, O, w, h, rr); x.fillStyle = '#ffffff70'; x.fill(); x.clip();
  let level = 0; if (wet) { const v = pour || (gone === 'water' ? 1 - k : 1); level = h * .62 * v; x.fillStyle = '#6cc4ffb8'; x.fillRect(L, O + h - level, w, level); x.fillStyle = '#c9ecffc0'; x.fillRect(L, O + h - level, w, h * .02); }
  if (mix.includes('oil')) { const v = h * .15 * (gone === 'oil' ? 1 - k : 1); x.fillStyle = '#ffcf33d0'; x.fillRect(L, O + h - level - v, w, v); }
  // Taneler türlerine göre değil karışık sırayla çizilir; yoksa tuz kumun altında kalıp görünmez.
  const high = h * .36, all = []; for (const m of ['salt', 'sand', 'iron', 'pebble']) { const melt = m === 'salt' && wet ? pour ? 1 - pour : gone === 'water' ? k : 0 : 1; if (!mix.includes(m) || !melt) continue; const count = { pebble: 16, iron: 60 }[m] || 130; for (let i = gone === m ? Math.ceil(count * k * 1.4) : 0; i < count; i++) { const s = m.length * 31 + i + (m === 'salt' ? 900 : 0); all.push({ m, s, melt, z: m === 'pebble' ? hash(s + 7) * .6 : hash(s + 7) }); } }
  for (const { m, s, melt } of all.sort((a, b) => a.z - b.z)) { const u = hash(s), r = w * ({ pebble: .05, iron: .02, salt: .02 }[m] || .016), y = O + h - r - hash(s + 500) * (high - r) * (.75 + .25 * Math.sin(u * Math.PI)); x.globalAlpha = melt; grain(x, m, L + r + u * (w - r * 2), y, r, s); } x.globalAlpha = 1;
  if (wet) { x.fillStyle = '#ffffffa0'; for (let i = 0; i < 6; i++) { const q = (t * .18 + i / 6) % 1; x.beginPath(); x.arc(L + w * (.12 + .15 * i), O + h - q * level, w * .009 * (1 + i % 2), 0, TAU); x.fill(); } } x.restore();
  x.strokeStyle = INK; x.lineWidth = w * .022; x.beginPath(); x.roundRect(L, O, w, h, rr); x.stroke(); x.lineWidth = w * .012; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(L + w * .97, O + h * i * .19); x.lineTo(L + w * (i % 2 ? .86 : .9), O + h * i * .19); x.stroke(); } x.fillStyle = '#ffffff80'; x.beginPath(); x.roundRect(L + w * .06, O + h * .08, w * .05, h * .7, w * .025); x.fill(); x.fillStyle = '#eafaff'; x.strokeStyle = INK; x.lineWidth = w * .018; x.beginPath(); x.roundRect(L - w * .04, O - h * .03, w * 1.08, h * .06, h * .03); x.fill(); x.stroke();
}
// Ayrılan maddenin kavanozu.
function jar(x, k, X, Y, s, full) { const w = s * .72, h = s, L = X - w / 2, O = Y - h / 2; x.save(); x.beginPath(); x.roundRect(L, O + h * .14, w, h * .86, w * .16); x.fillStyle = '#ffffffb0'; x.fill(); x.clip(); const top = h * .58 * full; if (k === 'water' || k === 'oil') { x.fillStyle = LOOK[k][0]; x.fillRect(L, O + h - top, w, top); } else for (let i = 0; i < 60 * full; i++) { const big = k === 'pebble', r = w * (big ? .11 : .055); if (big && i > 16) break; grain(x, k, L + r + hash(i) * (w - r * 2), O + h - r - hash(i + 90) * (top - r), r, i); } x.restore(); x.strokeStyle = INK; x.lineWidth = s * .035; x.beginPath(); x.roundRect(L, O + h * .14, w, h * .86, w * .16); x.stroke(); x.beginPath(); x.roundRect(L + w * .04, O, w * .92, h * .16, h * .05); x.fillStyle = '#ff7a5c'; x.fill(); x.stroke(); }
function flame(x, X, Y, r, t) { for (const [c, k] of [['#ff6a2b', 1], ['#ffcb2e', .6], ['#fff3b0', .3]]) { const w = r * k, h = r * 1.35 * k * (1 + .08 * Math.sin(t * 13 + k * 9)); x.beginPath(); x.moveTo(X, Y - h); x.bezierCurveTo(X + w * .25, Y - h * .45, X + w * .8, Y - h * .1, X + w * .62, Y + r * .4); x.quadraticCurveTo(X, Y + r * .75, X - w * .62, Y + r * .4); x.bezierCurveTo(X - w * .8, Y - h * .1, X - w * .15, Y - h * .35, X, Y - h); x.closePath(); x.fillStyle = c; x.fill(); if (k === 1) { x.strokeStyle = INK; x.lineWidth = r * .1; x.stroke(); } } }
// Araçların simgeleri; r yarı boy.
function tool(x, k, X, Y, r, t) {
  if (k === 'heat') { flame(x, X, Y + r * .15, r * .8, t); return; } x.save(); x.translate(X, Y); x.strokeStyle = INK; x.lineWidth = r * .1; const P = (...a) => { x.beginPath(); a.forEach(([u, v]) => x.lineTo(u * r, v * r)); x.closePath(); }, paint = c => { x.fillStyle = c; x.fill(); x.stroke(); };
  if (k === 'magnet') { x.beginPath(); x.arc(0, -r * .15, r * .78, Math.PI, 0); x.lineTo(r * .78, r * .8); x.lineTo(r * .32, r * .8); x.lineTo(r * .32, -r * .15); x.arc(0, -r * .15, r * .32, 0, Math.PI, true); x.lineTo(-r * .32, r * .8); x.lineTo(-r * .78, r * .8); x.closePath(); paint('#f0394a'); for (const s of [-1, 1]) { x.beginPath(); x.rect(s * r * .55 - r * .23, r * .42, r * .46, r * .4); paint('#eef2fa'); } }
  if (k === 'sieve') { P([.5, -.12], [1.15, -.12], [1.15, .12], [.5, .12]); paint('#a86a3a'); x.beginPath(); x.arc(-r * .2, 0, r * .8, 0, TAU); paint('#eaf4ff'); x.save(); x.clip(); x.lineWidth = r * .05; x.strokeStyle = '#6a7690'; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(-r * .2 + i * r * .27, -r); x.lineTo(-r * .2 + i * r * .27, r); x.moveTo(-r * 1.1, i * r * .27); x.lineTo(r * .7, i * r * .27); x.stroke(); } x.restore(); x.lineWidth = r * .16; x.strokeStyle = '#a86a3a'; x.beginPath(); x.arc(-r * .2, 0, r * .74, 0, TAU); x.stroke(); }
  if (k === 'paper') { P([-.85, -.55], [.85, -.55], [.14, .3], [.14, .95], [-.14, .95], [-.14, .3]); paint('#bfe3f7'); P([-.98, -.88], [-.5, -.72], [0, -.9], [.5, -.72], [.98, -.88], [0, .28]); paint('#fff'); x.lineWidth = r * .05; x.strokeStyle = '#a9b6cc'; for (const u of [-.5, 0, .5]) { x.beginPath(); x.moveTo(u * r, -r * .7); x.lineTo(0, r * .2); x.stroke(); } }
  if (k === 'funnel') { x.beginPath(); x.moveTo(-r * .16, -r * .95); x.lineTo(-r * .16, -r * .75); x.bezierCurveTo(-r * .9, -r * .6, -r * .7, 0, -r * .1, r * .5); x.lineTo(-r * .1, r); x.lineTo(r * .1, r); x.lineTo(r * .1, r * .5); x.bezierCurveTo(r * .7, 0, r * .9, -r * .6, r * .16, -r * .75); x.lineTo(r * .16, -r * .95); x.closePath(); x.save(); x.clip(); x.fillStyle = '#eefaff'; x.fillRect(-r, -r, r * 2, r * 2); x.fillStyle = '#ffcf33'; x.fillRect(-r, -r * .45, r * 2, r * .4); x.fillStyle = '#4fb4ff'; x.fillRect(-r, -r * .05, r * 2, r * 1.1); x.restore(); x.stroke(); P([-.34, .56], [.34, .56], [.34, .72], [-.34, .72]); paint('#f0394a'); }
  if (k === 'pour') { x.beginPath(); x.arc(-r * .62, r * .1, r * .34, TAU * .25, TAU * .75); x.lineWidth = r * .16; x.stroke(); x.lineWidth = r * .1; P([-.6, -.6], [.6, -.6], [.95, -.82], [.55, .8], [-.55, .8]); paint('#eaf7ff'); P([-.58, -.15], [.7, -.15], [.53, .74], [-.53, .74]); x.fillStyle = '#4fb4ff'; x.fill(); x.stroke(); }
  x.restore();
}
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
