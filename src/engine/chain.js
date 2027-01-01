// Besin zinciri: canlılar, yenenden yiyene doğru sıraya dizilir. Zincir bitkiyle başlar.
import { paintSide } from './fon.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { T } from '../i18n/oyun.js';
import { wrapText } from './facts.js';
import { hush, speak } from './speak.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), one = a => a[Math.random() * a.length | 0], mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .55;
// Bir seçimden sonra açıklama cümlesinin ekranda kalma süresi (saniye).
export const TELL = 3.2;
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
  // Zincir hazırdır, ortadaki bir canlı azalır: önce kim aç kalır, sonra kim çoğalır?
  azalan: { less: true, maps: [[4, 0], [4, 0], [4, 0], [5, 0], [5, 0], [5, 0], [5, 0], [6, 0]] },
};
GAMES.push({ id: 'chain', icon: 'besin', art: [...BEINGS.map(k => 'h-' + k), 'robot-dusun', 'robot-sevinc'], behind: true, modes: ['kolay', 'zor', 'usta', 'azalan'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('besin');
const { stop } = Game.prototype;
// Doğadaki bağın cümlesi: a, b'yi yer ya da yemez. Eylemin özneli ve nesneli biçimleri dil dosyasında hazır durur.
export const linkText = (a, b, yes = true) => { const E = T.chainEats; return E[yes ? 'yes' : 'no'].replace('{a}', E.who[BEINGS.indexOf(a)]).replace('{b}', E.what[BEINGS.indexOf(b)]); };
const nameOf = k => T.beings[BEINGS.indexOf(k)], sayings = s => s.replace(/(^|[.!?。] *)(\p{Ll})/gu, (_, a, b) => a + b.toLocaleUpperCase(globalThis.document?.documentElement?.lang || 'tr'));
// Azalan canlının iki sorusu: 0 onu yiyen (aç kalır), 1 onun yediği (çoğalır). Doğada öyle olan her cevap doğrudur.
export const affected = (line, low, ask) => line.filter(k => k !== low && (ask ? might(low, k) : might(k, low)));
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
  stop(...a) { if (this.chain_) hush(); return stop.apply(this, a); },
  // Kamerada kartlar halkaların üstünde durur: ekrana yakın bir elin parmağı alt kenara inemez.
  // Telefonun yan duruşunda sağ üst köşe düğmelerin ve sürüm adının, sağ alt köşe kayıt düğmesinindir.
  chainPlace() {
    const { U, W, H } = this, Q = this.chain_, less = RULES[this.mode.id].less, cam = !this.touch, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, n = Q?.line.length || 5, m = Q?.deck.length || 6, grid = (count, cols, x, y, w, h, gap, most) => { const rows = Math.ceil(count / cols), cw = Math.min(w / cols, most), rh = h / rows; return i => { const r = i / cols | 0, inRow = r < rows - 1 ? cols : count - cols * (rows - 1); return { x: x + (i % cols - (inRow - 1) / 2) * cw, y: y + rh * (r + .5), w: cw * gap, h: rh * .92 }; }; };
    if (W > H) {
      const top = tiny ? .375 : .3, sh = tiny ? .22 : .24, ch = tiny ? .24 : .27, gap = tiny ? .025 : .03, sy = less ? top + .03 : cam ? top + ch + gap : top, cy = cam ? top : top + sh + gap, lift = less ? cam ? .26 : .34 : sh, wide = tiny ? W * .77 : W * .88, X = tiny ? W * .47 : W * .53;
      return { slot: grid(n, n, X, H * sy, wide, H * lift, .74, H * (less ? .4 : .32)), card: grid(m, m, tiny ? W * .44 : W * .5, H * cy, tiny ? W * .84 : W * .94, H * ch, .94, H * .28), sun: { x: W * (tiny ? .04 : .05), y: H * (sy + lift / 2), r: H * (tiny ? .035 : .042) }, text: tiny ? { x: W * .285, y: H * .235, z: H * .066, w: W * .37, h: H * .2 } : { x: W * .4, y: H * .2, z: H * .055, w: W * .5, h: H * .13 }, stars: tiny ? { x: W * .285, y: H * .07, r: H * .036 } : { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) }, robot: tiny ? null : { x: W * .06, y: H * .93, z: H * .13 } };
    }
    const slim = H > W * 1.5, top = U * (slim ? .66 : .55), end = H - U * (slim ? .3 : .235), two = slim && n > 3 && (H > U * 1.7 || less), ch = less ? Math.min(end - top, U * (two ? .62 : .34)) : U * (slim ? two ? .4 : .27 : .2), cols = slim ? Math.ceil(m / 2) < 3 ? 3 : Math.ceil(m / 2) : m > 5 ? Math.ceil(m / 2) : m, dh = Math.min(end - top - ch - U * .04, U * (m > cols ? .56 : .3)), sy = cam && !less ? top + dh + U * .04 : top, cy = cam ? top : top + ch + U * .04;
    return { slot: grid(n, two ? Math.ceil(n / 2) : n, W * .52, sy, W * .92, ch, slim && !two ? .76 : .72, U * .31), card: grid(m, cols, W * .5, cy, W * .96, dh, .94, U * .3), sun: { x: W * .1, y: U * (slim ? .56 : .45), r: U * .038 }, text: { x: W * .55, y: U * (slim ? .575 : .47), z: U * .05, w: W * .74, h: U * .125 }, stars: { x: W * .5, y: U * (slim ? .46 : .375), r: U * .034 }, robot: null };
  },
  chainSpots() { const Q = this.chain_; if (Q?.phase !== 'plan') return []; const P = this.chainPlace(); if (Q.low) return Q.line.map((k, i) => ({ id: k, i, ...P.slot(i) })).filter(b => b.id !== Q.low).map(b => ({ ...b, r: Math.min(b.w, b.h) / 2 })); return Q.deck.map((k, i) => ({ id: k, i, ...P.card(i) })).filter(b => !Q.got.includes(b.id)).map(b => ({ ...b, r: Math.min(b.w, b.h) / 2 })); },
  // Yakından bakılabilecekler (closeup.js).
  chainCloseups() { const Q = this.chain_; return Q?.phase !== 'plan' ? [] : [...Q.got, ...Q.deck.filter(k => !Q.got.includes(k))].map(k => ({ name: 'h-' + k, label: T.beings[BEINGS.indexOf(k)] })); },
  chainDeal() {
    const o = this.chain_, R = RULES[this.mode.id], k = (o?.k ?? -1) + 1; let { line, cards } = newChain(R.maps[k], o?.line), low = null;
    // Azalan canlı ortadan seçilir; iki sorunun da en az bir yanlış cevabı olur.
    while (R.less && !low) { const able = line.slice(1, -1).filter(c => [0, 1].every(q => { const n = affected(line, c, q).length; return n > 0 && n < line.length - 1; })); if (able.length) low = one(able); else ({ line, cards } = newChain(R.maps[k], o?.line)); }
    this.chain_ = { k, line, low, ask: 0, fate: {}, deck: R.less ? [] : R.give ? cards.filter(c => c !== line[0]) : cards, got: R.less ? [...line] : R.give ? [line[0]] : [], at: [0], wrong: 0, miss: 0, no: 9, bad: null, note: '', noteAt: 0, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, over: false };
    if (low && !this.over) this.chainSpeak(this.chainWord());
  },
  chainSpeak(s) { speak([s], (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2)); },
  // Açıklama cümlesi: ekranda birkaç saniye durur ve okunur.
  chainNote(s) { const Q = this.chain_; Q.note = sayings(s); Q.noteAt = TELL; this.chainSpeak(Q.note); },
  chainStars() { return Math.max(1, 3 - this.chain_.wrong); },
  chain(dt, hands) {
    this.stars = this.mode.stars; if (!this.chain_) this.chainDeal(); const Q = this.chain_; Q.t += dt; Q.no += dt; Q.noteAt -= dt;
    if (Q.phase === 'tell') { if (Q.noteAt <= 0) { if (Q.ask) this.chainWin(Q.line.indexOf(Q.low)); else { Q.ask = 1; Q.miss = 0; Q.idle = 0; Q.phase = 'plan'; this.chainSpeak(this.chainWord()); } } return; }
    if (Q.phase === 'won') { if (Q.t > (Q.low ? 1.8 : 2.8 + Q.line.length * .35)) { if (Q.k >= RULES[this.mode.id].maps.length - 1) { if (!Q.over) { Q.over = true; hush(); this.finish(); } } else this.chainDeal(); } return; }
    Q.idle += dt; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.abs(h.l[8].x - b.x) < b.w / 2 && Math.abs(h.l[8].y - b.y) < b.h / 2; if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of this.chainSpots()) { const on = Q.lock?.id !== b.id && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; this.chainPick(b.id); return; } }
  },
  chainWrong(k, note) { const Q = this.chain_; Q.wrong++; Q.miss++; Q.no = 0; Q.bad = k; this.series = 0; this.say('miss', .8); this.chainNote(note); },
  chainWin(i) { const Q = this.chain_, n = this.chainStars(), p = this.chainPlace().slot(i); Q.phase = 'won'; Q.t = 0; this.gain(n, p.x, p.y - p.h * .4); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); Q.line.forEach((_, j) => { const s = this.chainPlace().slot(j); this.burst(s.x, s.y, '#5fd06a', 6, .8); }); },
  chainPick(k) {
    const Q = this.chain_, w = T.chainWords, more = T.chainMore; Q.idle = 0;
    if (Q.low) {
      const [a, b] = Q.ask ? [Q.low, k] : [k, Q.low]; if (!might(a, b)) { this.chainWrong(k, plant(a) ? more[5] : linkText(a, b, false)); return; }
      Q.fate[k] = Q.ask ? 1 : -1; Q.no = 9; Q.phase = 'tell'; this.chime(Q.ask * 5, .55); this.chainNote(linkText(a, b) + more[Q.ask ? 3 : 2]); Q.noteAt = TELL + .8; return;
    }
    const i = Q.got.length, prev = Q.got[i - 1], home = c => LAND.includes(c);
    // Neden olmadığı: yer ama zincir yarım kalır, başka yerde yaşar, zincir bitkiyle başlar ya da onu yemez.
    if (k !== Q.line[i]) { this.chainWrong(k, i && might(k, prev) ? w[4] : home(k) !== home(Q.line[0]) ? more[4].replace('{x}', nameOf(k)) : i ? linkText(k, prev, false) : w[2]); return; }
    const from = this.chainPlace().card(Q.deck.indexOf(k)); Q.got.push(k); Q.at[i] = this.clock; Q.from = from; Q.no = 9; Q.miss = 0; this.chime(i * 3, .55); this.chainNote(i ? linkText(k, prev) : more[5]); if (Q.got.length === Q.line.length) this.chainWin(i >> 1);
  },
  // İpucu: iki yanlıştan sonra ya da uzun süre beklenince sıradaki canlı parlar.
  chainHint() { const Q = this.chain_; return Q.phase === 'plan' && (Q.miss >= 2 || Q.idle > 20) ? Q.low ? affected(Q.line, Q.low, Q.ask)[0] : Q.line[Q.got.length] : null; },
  chainWord() { const Q = this.chain_, w = T.chainWords, E = T.chainEats, i = BEINGS.indexOf(Q.low); return Q.noteAt > 0 ? Q.note : Q.phase === 'won' ? w[5] : Q.low ? sayings(T.chainMore[Q.ask].replace('{a}', E.who[i])) : Q.got.length ? w[1].replace('{x}', nameOf(Q.got.at(-1))) : w[0]; },

  // ---- çizim
  chainDraw(x) {
    const Q = this.chain_; if (!Q || this.over) return; const { U, W, H } = this, P = this.chainPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', sea = SEA.includes(Q.line[0]), txt = (s, X, Y, z, c, w = 0) => { x.font = `700 ${z}px ${FONT}`; if (w) { const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .45 : 1; const g = x.createLinearGradient(0, 0, 0, H); for (const [k, c] of (sea ? cam ? [[0, '#0f4a80'], [1, '#07203f']] : [[0, '#bdf0ff'], [1, '#3f9fe0']] : cam ? [[0, '#1f5a3a'], [1, '#0e2c22']] : [[0, '#d8f5ff'], [.5, '#e6fbd0'], [1, '#8fd672']])) g.addColorStop(k, c); if (sea ? cam || !paintSide(x, 'chain', W, H) : !this.view?.fon) { x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el kartların arkasında
    const creature = (k, X, Y, z, wag = 0) => { const s = z * 1.2; x.save(); x.translate(X, Y); x.rotate(Math.sin(t * 2.2 + BEINGS.indexOf(k)) * .04 + wag); x.drawImage(sticker('h-' + k), -s / 2, -s / 2, s, s); x.restore(); }, named = (k, b, y = b.y) => { const nh = b.h * .2, z = Math.min(b.w * .92, b.h * .74); creature(k, b.x, y - b.h * .1, z); txt(T.beings[BEINGS.indexOf(k)], b.x, y + b.h * .5 - nh * .62, nh * .74, INK, b.w * .92); };
    // Azalan canlı küçülür ve solar, çoğalan üç tane olur; köşedeki ok yönü renge bakmadan da anlatır.
    const crowd = (k, b, fate) => {
      const z = Math.min(b.w * .92, b.h * .74), cy = b.y - b.h * .1; if (fate > 0) for (const [dx, dy] of [[-.25, -.14], [.25, -.14], [0, .16]]) creature(k, b.x + z * dx, cy + z * dy, z * .6); else { x.save(); if (fate < 0) x.globalAlpha *= k === Q.low ? .6 : .85; creature(k, b.x, cy, z * (fate < 0 ? k === Q.low ? .55 : .75 : 1)); x.restore(); }
      txt(nameOf(k), b.x, b.y + b.h * .376, b.h * .148, INK, b.w * .92); if (!fate) return; const r = Math.min(b.w, b.h) * .15, X = b.x + b.w / 2 - r * 1.15, Y = b.y - b.h / 2 + r * 1.15, d = -fate; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = fate > 0 ? '#1f8a4a' : '#c43d1c'; x.fill(); x.beginPath(); x.moveTo(X, Y + d * r * .6); x.lineTo(X + r * .55, Y - d * r * .05); x.lineTo(X + r * .2, Y - d * r * .05); x.lineTo(X + r * .2, Y - d * r * .6); x.lineTo(X - r * .2, Y - d * r * .6); x.lineTo(X - r * .2, Y - d * r * .05); x.lineTo(X - r * .55, Y - d * r * .05); x.closePath(); x.fillStyle = '#fff'; x.fill();
    };
    // Halkalar ve aradaki oklar. Ok, yenenden yiyene gider.
    const slots = Q.line.map((_, i) => P.slot(i)), passed = won && !Q.low ? (Q.t - .5) / .35 : -1, spots = this.chainHint(); slots.forEach((b, i) => {
      const k = Q.got[i], next = i === Q.got.length && !won, lit = passed >= i && passed < i + 1.6, bad = Q.low && Q.bad === k && Q.no < .7, hot = Q.low && spots === k, h = Q.low && Q.hold[k] || 0, fate = Q.low ? k === Q.low ? -1 : Q.fate[k] || 0 : 0; if (i) { const a = slots[i - 1], same = Math.abs(a.y - b.y) < 1, X = same ? (a.x + b.x) / 2 : b.x - b.w * .5 - U * .035, Y = b.y, r = Math.min(same ? (b.x - a.x - b.w) * .4 : U * .028, U * .036); x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X - r * .1, Y - r * 1.05); x.lineTo(X - r * .1, Y - r * .4); x.lineTo(X - r, Y - r * .4); x.lineTo(X - r, Y + r * .4); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X - r * .1, Y + r * 1.05); x.closePath(); x.fillStyle = passed >= i - .5 || k ? '#ffcb2e' : '#ffffffb0'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .22; x.stroke(); }
      x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, Math.min(b.w, b.h) * .16); x.fillStyle = bad ? '#ffd0d0' : hot ? '#fff0a0' : fate ? fate > 0 ? '#d9f8d0' : '#ffe3d2' : k ? lit ? '#fff2b0' : '#ffffff' : next ? '#fff7d0' : '#ffffff70'; x.globalAlpha = cam ? .9 : 1; x.fill(); x.globalAlpha = 1; x.strokeStyle = bad ? '#e5203a' : hot || h > .03 ? '#ffb400' : k ? '#2fae58' : next ? '#ffb400' : INK; x.lineWidth = U * (bad || hot ? .011 : next ? .008 + .002 * Math.sin(t * 5) : .006); if (!k) x.setLineDash([U * .02, U * .016]); x.stroke(); x.setLineDash([]);
      if (!k) { txt('?', b.x, b.y, Math.min(b.w, b.h) * .4, next ? '#c98a00' : '#1c143070'); return; }
      if (h > .03 && cam) { x.save(); x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, Math.min(b.w, b.h) * .16); x.clip(); x.fillStyle = '#ffcb2e90'; x.fillRect(b.x - b.w / 2, b.y + b.h / 2 - b.h * clamp(h, 0, 1), b.w, b.h); x.restore(); }
      if (Q.low) { x.save(); if (bad) x.translate(Math.sin(Q.no * 45) * b.w * .05 * (1 - Q.no / .7), 0); crowd(k, b, fate); x.restore(); return; }
      const a = clamp((t - (Q.at[i] || -9)) / .3, 0, 1), F = i === Q.got.length - 1 && Q.from && a < 1 ? Q.from : null, e = 1 - (1 - a) ** 3; if (F) { x.save(); x.translate((F.x - b.x) * (1 - e), (F.y - b.y) * (1 - e)); } named(k, b, b.y - (lit ? Math.abs(Math.sin((passed - i) * Math.PI)) * b.h * .12 : 0)); if (F) x.restore();
    });
    // Güneş: zincirin enerjisi ondan gelir.
    const S0 = P.sun; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .3; x.strokeStyle = '#ffb400'; x.lineWidth = S0.r * .2; x.beginPath(); x.moveTo(S0.x + Math.cos(a) * S0.r * 1.3, S0.y + Math.sin(a) * S0.r * 1.3); x.lineTo(S0.x + Math.cos(a) * S0.r * 1.65, S0.y + Math.sin(a) * S0.r * 1.65); x.stroke(); } x.beginPath(); x.arc(S0.x, S0.y, S0.r, 0, TAU); x.fillStyle = '#ffd83d'; x.fill(); x.strokeStyle = INK; x.lineWidth = S0.r * .1; x.stroke();
    // Seçilecek kartlar.
    const hint = spots; Q.deck.forEach((k, i) => {
      if (Q.got.includes(k)) return; const b = P.card(i), bad = Q.bad === k && Q.no < .7, hot = hint === k, h = Q.hold[k] || 0, dx = bad ? Math.sin(Q.no * 45) * b.w * .05 * (1 - Q.no / .7) : 0; x.save(); x.translate(dx, 0); x.globalAlpha = won ? .4 : 1; x.beginPath(); x.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, b.w * .13); x.fillStyle = bad ? '#ffd0d0' : hot ? `rgb(255,${240 + 12 * Math.sin(t * 6)},${150 + 60 * Math.sin(t * 6)})` : '#ffffff'; x.globalAlpha *= cam ? .9 : 1; x.fill(); x.globalAlpha = won ? .4 : 1; x.strokeStyle = bad ? '#e5203a' : hot || h > .03 ? '#ffb400' : INK; x.lineWidth = U * (bad || hot ? .011 : .006); x.stroke();
      if (h > .03 && cam) { x.save(); x.clip(); x.fillStyle = '#ffcb2e90'; x.fillRect(b.x - b.w / 2, b.y + b.h / 2 - b.h * clamp(h, 0, 1), b.w, b.h); x.restore(); } named(k, b); x.restore();
    });
    const w = P.text, word = this.chainWord(), S = P.stars, n = this.chainStars(), F = wrapText(x, word, w.w, w.h, w.z), note = Q.noteAt > 0; x.font = `800 ${F.z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = F.z * .24; x.fillStyle = note ? Q.no < TELL ? '#ffd0d0' : '#ffe14d' : '#fff'; F.lines.forEach((s, i) => { const Y = w.y + (i - (F.lines.length - 1) / 2) * F.z * 1.12; x.strokeText(s, w.x, Y); x.fillText(s, w.x, Y); });
    for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#1c143040');
    if (P.robot) { const { x: X, y: Y, z: s } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), X - s / 2, Y - s / 2 + Math.sin(t * 2) * s * .03, s, s); }
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  chainFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
