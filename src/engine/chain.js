// Besin zinciri: canlılar, yenenden yiyene doğru sıraya dizilir. Zincir bitkiyle başlar.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), one = a => a[Math.random() * a.length | 0], mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .55;
// Adlar dil dosyalarında bu sırayla durur. İlk on canlı çayırda, son altısı denizdedir.
export const BEINGS = ['ot', 'cekirge', 'tirtil', 'tavsan', 'fare', 'kurbaga', 'kus', 'yilan', 'tilki', 'kartal', 'yosun', 'karides', 'balik', 'penguen', 'fok', 'orka'];
const LAND = BEINGS.slice(0, 10), SEA = BEINGS.slice(10);
// Kimin kimi yediği. ALSO: doğada olan ama zincirde sorulmayan ilişkiler; bunlar yüzünden iki doğru cevabı olan zincir kurulmaz.
export const EATS = { cekirge: ['ot'], tirtil: ['ot'], tavsan: ['ot'], fare: ['ot'], kurbaga: ['cekirge', 'tirtil'], kus: ['cekirge', 'tirtil'], yilan: ['fare', 'kurbaga', 'kus', 'tavsan'], tilki: ['tavsan', 'fare', 'kus'], kartal: ['tavsan', 'yilan', 'fare', 'kus'], karides: ['yosun'], balik: ['karides'], penguen: ['balik', 'karides'], fok: ['balik', 'penguen', 'karides'], orka: ['fok', 'penguen', 'balik'] };
export const ALSO = { fare: ['cekirge', 'tirtil'], tilki: ['kurbaga', 'yilan', 'cekirge', 'tirtil'], kartal: ['tilki', 'kurbaga', 'balik'], yilan: ['cekirge', 'tirtil'], kus: ['ot'], balik: ['yosun'], kurbaga: ['fare'] };
export const eats = (a, b) => !!EATS[a]?.includes(b), might = (a, b) => eats(a, b) || !!ALSO[a]?.includes(b), plant = k => !EATS[k];
// Eldeki kartlarla kurulabilen, bitkiyle başlayan n halkalı bütün zincirler.
export function chains(cards, n) { const out = [], go = p => { if (p.length === n) { out.push(p); return; } for (const c of cards) if (!p.includes(c) && might(c, p.at(-1))) go([...p, c]); }; for (const c of cards) if (plant(c)) go([c]); return out; }
// Her satır bir zincir: halka sayısı ve zincire uymayan kart sayısı. give: bitki baştan yerindedir.
export const RULES = {
  kolay: { give: true, maps: [[3, 0], [3, 0], [3, 1], [3, 1], [4, 0], [4, 0], [4, 1], [4, 1]] },
  zor: { maps: [[3, 1], [4, 0], [4, 1], [4, 1], [4, 2], [5, 0], [5, 1], [5, 1]] },
  usta: { maps: [[4, 1], [4, 2], [5, 0], [5, 1], [5, 2], [5, 2], [6, 0], [6, 1]] },
};
GAMES.push({ id: 'chain', icon: 'besin', art: [...BEINGS.map(k => 'h-' + k), 'robot-dusun', 'robot-sevinc'], behind: true, modes: ['kolay', 'zor', 'usta'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('besin');
// Tek doğru cevabı olan yeni zincir. last: art arda aynı canlılar gelmesin diye önceki zincir.
export function newChain([n, extra], last = []) {
  for (let tries = 0; ; tries++) {
    const home = Math.random() < (n === 6 ? 0 : .6) ? LAND : SEA, line = [home[0]]; while (line.length < n) { const next = home.filter(k => eats(k, line.at(-1)) && !line.includes(k)); if (!next.length) break; line.push(one(next)); } if (line.length < n || tries < 60 && line.join() === last.join()) continue;
    // Uymayan kartlar önce aynı yerden seçilir, olmuyorsa öteki yerden.
    let cards = line; for (const k of [...mixed(home), ...mixed(home === LAND ? SEA : LAND)]) { if (cards.length === n + extra) break; if (cards.includes(k)) continue; const more = [...cards, k]; if (chains(more, n).length === 1) cards = more; }
    if (cards.length === n + extra && chains(cards, n).length === 1) return { line, cards: mixed(cards) };
  }
}

Object.assign(Game.prototype, {
  chainPlace() {
    const { U, W, H } = this, Q = this.chain_, n = Q?.line.length || 5, m = Q?.deck.length || 6, grid = (count, cols, x, y, w, h, gap, most) => { const rows = Math.ceil(count / cols), cw = Math.min(w / cols, most), rh = h / rows; return i => { const r = i / cols | 0, inRow = r < rows - 1 ? cols : count - cols * (rows - 1); return { x: x + (i % cols - (inRow - 1) / 2) * cw, y: y + rh * (r + .5), w: cw * gap, h: rh * .92 }; }; };
    if (W > H) return { slot: grid(n, n, W * .53, H * .3, W * .88, H * .24, .74, H * .32), card: grid(m, m, W * .5, H * .6, W * .94, H * .25, .94, H * .27), sun: { x: W * .065, y: H * .42, r: H * .05 }, text: { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, stars: { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) }, robot: { x: W * .06, y: H * .93, z: H * .13 } };
    const slim = H > W * 1.5, top = U * (slim ? .62 : .5), end = H - U * (slim ? .3 : .235), two = slim && n > 3, ch = U * (slim ? two ? .4 : .27 : .2), y1 = top + ch + U * .04, cols = slim ? Math.ceil(m / 2) < 3 ? 3 : Math.ceil(m / 2) : m > 5 ? Math.ceil(m / 2) : m;
    return { slot: grid(n, two ? Math.ceil(n / 2) : n, W * .52, top, W * .92, ch, slim && !two ? .76 : .72, U * .31), card: grid(m, cols, W * .5, y1, W * .96, Math.min(end - y1, U * (m > cols ? .56 : .3)), .94, U * .3), sun: { x: W * .1, y: U * (slim ? .52 : .43), r: U * .038 }, text: { x: W * .54, y: U * (slim ? .55 : .455), z: U * .05, w: W * .74 }, stars: { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 }, robot: null };
  },
  chainSpots() { const Q = this.chain_; if (Q?.phase !== 'plan') return []; const P = this.chainPlace(); return Q.deck.map((k, i) => ({ id: k, i, ...P.card(i) })).filter(b => !Q.got.includes(b.id)).map(b => ({ ...b, r: Math.min(b.w, b.h) / 2 })); },
  // Yakından bakılabilecekler (closeup.js).
  chainCloseups() { const Q = this.chain_; return Q?.phase !== 'plan' ? [] : [...Q.got, ...Q.deck.filter(k => !Q.got.includes(k))].map(k => ({ name: 'h-' + k, label: T.beings[BEINGS.indexOf(k)] })); },
  chainDeal() { const o = this.chain_, R = RULES[this.mode.id], k = (o?.k ?? -1) + 1, { line, cards } = newChain(R.maps[k], o?.line); this.chain_ = { k, line, deck: R.give ? cards.filter(c => c !== line[0]) : cards, got: R.give ? [line[0]] : [], at: [0], wrong: 0, no: 9, bad: null, why: 2, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, over: false }; },
  chainStars() { return Math.max(1, 3 - this.chain_.wrong); },
  chain(dt, hands) {
    this.stars = this.mode.stars; if (!this.chain_) this.chainDeal(); const Q = this.chain_; Q.t += dt; Q.no += dt;
    if (Q.phase === 'won') { if (Q.t > 1 + Q.line.length * .35 + 1.2) { if (Q.k >= RULES[this.mode.id].maps.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.chainDeal(); } return; }
    Q.idle += dt; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.abs(h.l[8].x - b.x) < b.w / 2 && Math.abs(h.l[8].y - b.y) < b.h / 2; if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of this.chainSpots()) { const on = Q.lock?.id !== b.id && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; this.chainPick(b.id); return; } }
  },
  chainPick(k) {
    const Q = this.chain_, i = Q.got.length; Q.idle = 0;
    // why: neden olmadığı. 0 zincir bitkiyle başlar, 1 onu yemez, 2 yer ama zincir tamamlanmaz.
    if (k !== Q.line[i]) { Q.wrong++; Q.no = 0; Q.bad = k; Q.why = !i ? 0 : might(k, Q.got[i - 1]) ? 2 : 1; this.series = 0; this.say('miss', .8); return; }
    const from = this.chainPlace().card(Q.deck.indexOf(k)); Q.got.push(k); Q.at[i] = this.clock; Q.from = from; Q.no = 9; this.chime(i * 3, .55); if (Q.got.length < Q.line.length) return;
    const n = this.chainStars(), p = this.chainPlace().slot(i >> 1); Q.phase = 'won'; Q.t = 0; this.gain(n, p.x, p.y - p.h * .4); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); Q.line.forEach((_, j) => { const s = this.chainPlace().slot(j); this.burst(s.x, s.y, '#5fd06a', 6, .8); });
  },
  // İpucu: iki yanlıştan sonra ya da uzun süre beklenince sıradaki canlı parlar.
  chainHint() { const Q = this.chain_; return Q.phase === 'plan' && (Q.wrong >= 2 || Q.idle > 20) ? Q.line[Q.got.length] : null; },
  chainWord() { const Q = this.chain_, w = T.chainWords; return Q.phase === 'won' ? w[5] : Q.no < 2.2 ? w[2 + Q.why] : Q.got.length ? w[1].replace('{x}', T.beings[BEINGS.indexOf(Q.got.at(-1))]) : w[0]; },

  // ---- çizim
  chainDraw(x) {
    const Q = this.chain_; if (!Q || this.over) return; const { U, W, H } = this, P = this.chainPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', sea = SEA.includes(Q.line[0]), txt = (s, X, Y, z, c, w = 0) => { x.font = `700 ${z}px ${FONT}`; if (w) { const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .45 : 1; const g = x.createLinearGradient(0, 0, 0, H); for (const [k, c] of (sea ? cam ? [[0, '#0f4a80'], [1, '#07203f']] : [[0, '#bdf0ff'], [1, '#3f9fe0']] : cam ? [[0, '#1f5a3a'], [1, '#0e2c22']] : [[0, '#d8f5ff'], [.5, '#e6fbd0'], [1, '#8fd672']])) g.addColorStop(k, c); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el kartların arkasında
    const creature = (k, X, Y, z, wag = 0) => { const s = z * 1.2; x.save(); x.translate(X, Y); x.rotate(Math.sin(t * 2.2 + BEINGS.indexOf(k)) * .04 + wag); x.drawImage(sticker('h-' + k), -s / 2, -s / 2, s, s); x.restore(); }, named = (k, b, y = b.y) => { const nh = b.h * .2, z = Math.min(b.w * .92, b.h * .74); creature(k, b.x, y - b.h * .1, z); txt(T.beings[BEINGS.indexOf(k)], b.x, y + b.h * .5 - nh * .62, nh * .74, INK, b.w * .92); };
    // Halkalar ve aradaki oklar. Ok, yenenden yiyene gider.
    const slots = Q.line.map((_, i) => P.slot(i)), passed = won ? (Q.t - .5) / .35 : -1; slots.forEach((b, i) => {
      const k = Q.got[i], next = i === Q.got.length && !won, lit = passed >= i && passed < i + 1.6; if (i) { const a = slots[i - 1], same = Math.abs(a.y - b.y) < 1, X = same ? (a.x + b.x) / 2 : b.x - b.w * .5 - U * .035, Y = b.y, r = Math.min(same ? (b.x - a.x - b.w) * .4 : U * .028, U * .036); x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X - r * .1, Y - r * 1.05); x.lineTo(X - r * .1, Y - r * .4); x.lineTo(X - r, Y - r * .4); x.lineTo(X - r, Y + r * .4); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X - r * .1, Y + r * 1.05); x.closePath(); x.fillStyle = passed >= i - .5 || k ? '#ffcb2e' : '#ffffffb0'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .22; x.stroke(); }
      x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, Math.min(b.w, b.h) * .16); x.fillStyle = k ? lit ? '#fff2b0' : '#ffffff' : next ? '#fff7d0' : '#ffffff70'; x.globalAlpha = cam ? .9 : 1; x.fill(); x.globalAlpha = 1; x.strokeStyle = k ? '#2fae58' : next ? '#ffb400' : INK; x.lineWidth = U * (next ? .008 + .002 * Math.sin(t * 5) : .006); if (!k) x.setLineDash([U * .02, U * .016]); x.stroke(); x.setLineDash([]);
      if (!k) { txt('?', b.x, b.y, Math.min(b.w, b.h) * .4, next ? '#c98a00' : '#1c143070'); return; }
      const a = clamp((t - (Q.at[i] || -9)) / .3, 0, 1), F = i === Q.got.length - 1 && Q.from && a < 1 ? Q.from : null, e = 1 - (1 - a) ** 3; if (F) { x.save(); x.translate((F.x - b.x) * (1 - e), (F.y - b.y) * (1 - e)); } named(k, b, b.y - (lit ? Math.abs(Math.sin((passed - i) * Math.PI)) * b.h * .12 : 0)); if (F) x.restore();
    });
    // Güneş: zincirin enerjisi ondan gelir.
    const S0 = P.sun; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .3; x.strokeStyle = '#ffb400'; x.lineWidth = S0.r * .2; x.beginPath(); x.moveTo(S0.x + Math.cos(a) * S0.r * 1.3, S0.y + Math.sin(a) * S0.r * 1.3); x.lineTo(S0.x + Math.cos(a) * S0.r * 1.65, S0.y + Math.sin(a) * S0.r * 1.65); x.stroke(); } x.beginPath(); x.arc(S0.x, S0.y, S0.r, 0, TAU); x.fillStyle = '#ffd83d'; x.fill(); x.strokeStyle = INK; x.lineWidth = S0.r * .1; x.stroke();
    // Seçilecek kartlar.
    const hint = this.chainHint(); Q.deck.forEach((k, i) => {
      if (Q.got.includes(k)) return; const b = P.card(i), bad = Q.bad === k && Q.no < .7, hot = hint === k, h = Q.hold[k] || 0, dx = bad ? Math.sin(Q.no * 45) * b.w * .05 * (1 - Q.no / .7) : 0; x.save(); x.translate(dx, 0); x.globalAlpha = won ? .4 : 1; x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, b.w * .13); x.fillStyle = bad ? '#ffd0d0' : hot ? `rgb(255,${240 + 12 * Math.sin(t * 6)},${150 + 60 * Math.sin(t * 6)})` : '#ffffff'; x.globalAlpha *= cam ? .9 : 1; x.fill(); x.globalAlpha = won ? .4 : 1; x.strokeStyle = bad ? '#e5203a' : hot || h > .03 ? '#ffb400' : INK; x.lineWidth = U * (bad || hot ? .011 : .006); x.stroke();
      if (h > .03 && cam) { x.save(); x.clip(); x.fillStyle = '#ffcb2e90'; x.fillRect(b.x - b.w / 2, b.y + b.h / 2 - b.h * clamp(h, 0, 1), b.w, b.h); x.restore(); } named(k, b); x.restore();
    });
    const w = P.text, word = this.chainWord(), S = P.stars, n = this.chainStars(); x.font = `700 ${w.z}px ${FONT}`; const z = w.z * Math.min(1, w.w / (x.measureText(word).width || 1)); x.font = `700 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .2; x.strokeText(word, w.x, w.y); x.fillStyle = Q.no < 2.2 && !won ? '#ffd0d0' : '#fff'; x.fillText(word, w.x, w.y);
    for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#1c143040');
    if (P.robot) { const { x: X, y: Y, z: s } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), X - s / 2, Y - s / 2 + Math.sin(t * 2) * s * .03, s, s); }
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  chainFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
