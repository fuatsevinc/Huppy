// Hediye Gemisi: maskot kurdeleli paketleri geminin ambarına indirir. Oyuncu paketi sağa sola götürür, çevirir, istersen hızlı indirir.
// Baştan başa dolan sıra balonlanıp çocuklara uçar. Altı boşalan paketler tek tek aşağı iner; bu yüzden bir sıra ötekini doldurup zincir yapabilir.
// Minik: dar ambar, küçük paketler. Sakin: on iki sıra dolunca gemi yola çıkar. Klasik: üç can, her sekiz sırada yeni liman ve biraz daha hız.
// Ambar: c soldan, r alttan sayılır, bir göz bir birimdir. Görüntü cargo3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { boardText } from './checkers.js';
import { curled } from './swing.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Paketlerin biçimi (her yazı bir sıra, üstten alta) ve kâğıdı: renk, koyusu, kurdelesi. Desenleri de ayrıdır ki rengi seçemeyen de tanısın.
const SHAPES = [['#'], ['##'], ['###'], ['#.', '##'], ['##', '##'], ['###', '###'], ['#.#', '###']];
export const PAPER = [['#8d54e8', '#6a35c0', '#ffd84d'], ['#ff7a2f', '#d4550f', '#fff3df'], ['#19b5b5', '#0d8686', '#ffe14d'], ['#f0457a', '#c02257', '#d8fff6'], ['#2f86f0', '#1a60bd', '#ffd84d'], ['#3dae4b', '#237f31', '#ffe9f1'], ['#f2b01e', '#c4830a', '#e0355c']];
const turnMap = m => Array.from({ length: m[0].length }, (_, r) => Array.from({ length: m.length }, (_, c) => m[m.length - 1 - c][r]).join(''));
const cellsOf = m => m.flatMap((s, y) => [...s].flatMap((v, x) => v === '#' ? [[x, m.length - 1 - y]] : []));
// Her paketin dört duruşu: hücreler sol alt köşeden [c, r].
export const PARCELS = SHAPES.map(m => { const out = []; for (let i = 0; i < 4; i++) { out.push({ w: m[0].length, h: m.length, cells: cellsOf(m) }); m = turnMap(m); } return out; });
// w, h: ambarın gözleri. odds: paketlerin geliş payı. v: iniş hızı (ilk, liman başına artış, en çok; saniyede göz). rest: yere değince kaç saniye kaydırılabilir. goal: dolacak sıra. pil: kaç pakette bir pil gelir.
export const RULES = {
  klasik: { w: 8, h: 12, odds: [1, 3, 4, 5, 4, 2, 2], v: [1.25, .22, 4.2], rest: .5, pil: 5, port: 8 },
  sakin: { w: 7, h: 10, odds: [1, 4, 4, 5, 4, 1, 0], v: [1.05, 0, 1.05], rest: .9, pil: 5, goal: 12 },
  minik: { w: 5, h: 8, odds: [3, 5, 2, 3, 1, 0, 0], v: [.85, 0, .85], rest: 1.2, pil: 4, goal: 8 },
};
export const ROW = 5, PIL = 3, CHAIN = 5, DONE = 10, FAST = 22, ABOVE = 4;   // FAST: hızlı inişte saniyedeki göz. ABOVE: ambarın üstünde paketin döndüğü boşluk
const RUN = 14, LOAD = .42, POP = .5, HELP = 4;   // RUN: yana kayma hızı. LOAD: yeni paketin gelişi. POP: dolan sıranın uçmaya başlaması. HELP: ambar taşınca robotun boşalttığı sıra
// Aynı anda dolan sıralar daha çok kazandırır (5, 15, 30, 50), zincirin her halkası da ekler.
export const worth = (n, chain = 0) => ROW * n * (n + 1) / 2 + CHAIN * chain;
// Bitirme payı: robot ne kadar az yardım ettiyse o kadar çok.
export const reward = helps => DONE + 5 * Math.max(0, 4 - helps);
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'cargo', icon: 'hediye-gemisi', lives: 3, plain: true, load: root => import('./cargo3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), modes: [{ id: 'klasik', stars: [60, 180, 400] }, { id: 'sakin', how: 'cargoCalm', def: { lives: 0, calm: true }, stars: [60, 95, 112] }, { id: 'minik', how: 'cargoTiny', def: { lives: 0, calm: true }, stars: [40, 65, 82] }] });
SPRITES.push('hediye-gemisi');

// ---- kurallar. B: gözlerin dizisi, boş göz null, dolu göz { id, k, pil, key }. id aynı paketin gözlerini birleştirir.
export const fits = (B, w, p, c, r) => p.cells.every(([x, y]) => c + x >= 0 && c + x < w && r + y >= 0 && !B[(r + y) * w + c + x]);
export const full = (B, w) => { const out = []; for (let r = 0; r * w < B.length; r++) { let n = 0; for (let c = 0; c < w; c++) if (B[r * w + c]) n++; if (n === w) out.push(r); } return out; };
export const restOf = (B, w, p, c, r) => { while (fits(B, w, p, c, r - 1)) r--; return r; };
// Sıra kalkınca bölünen paketin parçaları ayrı paket olur.
let serial = 1; export const newId = () => serial++;
export function split(B, w) { const seen = new Set(); B.forEach((o, i) => { if (!o || seen.has(i)) return; const id = newId(), old = o.id, q = [i]; seen.add(i); while (q.length) { const j = q.pop(), c = j % w; B[j].id = id; for (const [k, ok] of [[j - 1, c > 0], [j + 1, c < w - 1], [j - w, j >= w], [j + w, true]]) if (ok && B[k] && !seen.has(k) && B[k].id === old) { seen.add(k); q.push(k); } } }); }
// Altı boş paketler bir göz iner; birbirine dayanmayan her paket kendi başına düşer. Döndürdüğü: bir şey indi mi.
export function sink(B, w) {
  const firm = new Set(), ids = new Set(); B.forEach(o => o && ids.add(o.id)); for (let more = true; more;) { more = false; B.forEach((o, i) => { if (!o || firm.has(o.id)) return; const b = i - w; if (b < 0 || B[b] && B[b].id !== o.id && firm.has(B[b].id)) { firm.add(o.id); more = true; } }); }
  if (firm.size === ids.size) return false; for (let i = w; i < B.length; i++) { const o = B[i]; if (o && !firm.has(o.id)) { B[i - w] = o; B[i] = null; o.dy = (o.dy || 0) + 1; } } return true;
}
// Paketin en iyi yeri; testlerdeki yapay oyuncu ve bekleyen miniğe gösterilen yer bununla bulunur.
export function plan(B, w, h, kind) {
  let best = null; const seen = new Set(); PARCELS[kind].forEach((p, r) => { const key = p.cells.join('|'); if (seen.has(key)) return; seen.add(key); for (let c = 0; c + p.w <= w; c++) {
    const y = restOf(B, w, p, c, h), C = B.slice(); for (const [a, b] of p.cells) C[(y + b) * w + c + a] = 1; const rows = full(C, w), k = rows.length; for (const q of [...rows].reverse()) { C.splice(q * w, w); C.push(...Array(w).fill(null)); }
    let holes = 0, bump = 0, sum = 0, prev = null; for (let a = 0; a < w; a++) { let top = 0; for (let b = h + ABOVE - 1; b >= 0; b--) if (C[b * w + a]) { top = b + 1; break; } for (let b = 0; b < top; b++) if (!C[b * w + a]) holes++; sum += top; if (prev !== null) bump += Math.abs(top - prev); prev = top; }
    const v = k * 7.6 - holes * 5.5 - bump * 1.6 - sum * .9 - y * .3; if (!best || v > best.v) best = { v, c, r, y };
  } }); return best;
}

// Düz çizilmiş hediye: ana sayfa kartında, sıradaki paket baloncuğunda ve sahne açılamazsa. X, Y paketin ortası, s bir gözün pikseli.
export function drawPattern(x, k, s, light = '#ffffff66') {
  x.save(); x.fillStyle = x.strokeStyle = light; x.lineWidth = s * .07; const dot = (a, b, r) => { x.beginPath(); x.arc(a * s, b * s, r * s, 0, TAU); x.fill(); };
  if (k === 0) for (const a of [-.25, .25]) for (const b of [-.25, .25]) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i * TAU / 10 - TAU / 4, r = (i % 2 ? .05 : .12) * s; x.lineTo(a * s + Math.cos(q) * r, b * s + Math.sin(q) * r); } x.fill(); }
  else if (k === 1) for (const a of [-.3, 0, .3]) { x.fillRect((a - .06) * s, -s * .46, s * .12, s * .92); }
  else if (k === 2) for (const [a, b] of [[-.28, -.28], [.28, -.28], [0, 0], [-.28, .28], [.28, .28]]) dot(a, b, .075);
  else if (k === 3) for (const [a, b] of [[-.25, -.22], [.25, -.22], [-.25, .27], [.25, .27]]) { x.beginPath(); x.moveTo(a * s, (b + .11) * s); x.bezierCurveTo((a - .22) * s, (b - .04) * s, (a - .07) * s, (b - .17) * s, a * s, (b - .05) * s); x.bezierCurveTo((a + .07) * s, (b - .17) * s, (a + .22) * s, (b - .04) * s, a * s, (b + .11) * s); x.fill(); }
  else if (k === 4) for (const b of [-.28, .02, .32]) { x.beginPath(); for (let i = 0; i <= 12; i++) x.lineTo((-.46 + i / 12 * .92) * s, (b + Math.sin(i / 12 * TAU * 2) * .055) * s); x.stroke(); }
  else if (k === 5) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect((-.46 + i * .23) * s, (-.46 + j * .23) * s, s * .23, s * .23); }
  else for (const [a, b] of [[-.24, -.24], [.24, .24], [.24, -.24], [-.24, .24]]) { for (let i = 0; i < 5; i++) dot(a + Math.cos(i * TAU / 5) * .075, b + Math.sin(i * TAU / 5) * .075, .05); }
  x.restore();
}
export function drawGift(x, k, cells, X, Y, s, { pil = -1, glow = 0 } = {}) {
  const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1, at = ([a, b]) => [X + (a - (w - 1) / 2) * s, Y - (b - (h - 1) / 2) * s], has = (a, b) => cells.some(c => c[0] === a && c[1] === b), [A, B_, R] = PAPER[k], g = s * .47; x.save(); x.lineJoin = 'round';
  const body = () => { x.beginPath(); for (const c of cells) { const [a, b] = at(c); x.roundRect(a - g, b - g, g * 2, g * 2, s * .14); if (has(c[0] + 1, c[1])) x.rect(a, b - g, s, g * 2); if (has(c[0], c[1] + 1)) x.rect(a - g, b - s, g * 2, s); if (has(c[0] + 1, c[1]) && has(c[0], c[1] + 1) && has(c[0] + 1, c[1] + 1)) x.rect(a, b - s, s, s); } };
  body(); x.strokeStyle = INK; x.lineWidth = s * .13; x.stroke(); x.fillStyle = A; x.fill(); for (const c of cells) { const [a, b] = at(c); x.save(); x.translate(a, b); drawPattern(x, k, s); x.restore(); x.fillStyle = B_ + '88'; if (!has(c[0], c[1] - 1)) x.fillRect(a - g, b + g - s * .1, g * 2, s * .1); }
  x.fillStyle = R; for (const c of cells) { const [a, b] = at(c); x.fillRect(a - s * .08, b - s * .08, s * .16, s * .16); if (has(c[0] + 1, c[1])) x.fillRect(a, b - s * .08, s, s * .16); if (has(c[0], c[1] + 1)) x.fillRect(a - s * .08, b - s, s * .16, s); if (cells.length === 1) { x.fillRect(a - g, b - s * .08, g * 2, s * .16); x.fillRect(a - s * .08, b - g, s * .16, g * 2); } }
  const [a, b] = at(cells[0]); x.strokeStyle = INK + '66'; x.lineWidth = s * .03; for (const q of [-1, 1]) { x.beginPath(); x.ellipse(a + q * s * .17, b - s * .05, s * .17, s * .1, q * .5, 0, TAU); x.fill(); x.stroke(); } x.beginPath(); x.arc(a, b, s * .08, 0, TAU); x.fill(); x.stroke();
  if (pil >= 0 && cells[pil]) { const [p, q] = at(cells[pil]); drawCell(x, p, q, s); } if (glow) { body(); x.fillStyle = `rgba(255,255,255,${glow})`; x.fill(); } x.restore();
}
export function drawCell(x, X, Y, s) { x.save(); x.translate(X, Y); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = s * .05; x.beginPath(); x.arc(0, 0, s * .34, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#17b35a'; x.beginPath(); x.roundRect(-s * .13, -s * .19, s * .26, s * .4, s * .05); x.fill(); x.stroke(); x.fillRect(-s * .06, -s * .26, s * .12, s * .07); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(s * .04, -s * .13); x.lineTo(-s * .07, s * .04); x.lineTo(0, s * .04); x.lineTo(-s * .03, s * .16); x.lineTo(s * .08, -s * .02); x.lineTo(s * .01, -s * .02); x.fill(); x.restore(); }

Object.assign(Game.prototype, {
  cargoRules() { return RULES[this.mode?.id] || RULES.klasik; },
  cargoStart() { const R = this.cargoRules(), Q = { t: 0, B: Array(R.w * (R.h + ABOVE)).fill(null), n: 0, rows: 0, helps: 0, chain: 0, phase: 'al', at: 0, fly: [], word: 0, no: 9, joy: 0, want: 0, last: -1, bag: [], fast: false, armed: true, fist: true, tip: null, idle: 0, port: 0, sail: 0, touched: false }; Q.next = this.cargoPick(Q, R); this.cargoNext(Q, R); return Q; },
  // Üst üste aynı paket gelmez; üç paketten birinde köşeli olan çıkar ki düz sıralar dolabilsin.
  cargoPick(Q, R) { const odds = R.odds.map((o, k) => k === Q.last ? 0 : o), sum = odds.reduce((a, b) => a + b, 0); let v = Math.random() * sum, k = odds.findIndex(o => (v -= o) < 0); if (k < 0) k = 1; Q.last = k; Q.n++; return { k, pil: Q.n % R.pil === 0 ? Math.random() * PARCELS[k][0].cells.length | 0 : -1 }; },
  cargoNext(Q, R) { const { k, pil } = Q.next, p = PARCELS[k][0]; Q.p = { k, pil, r: 0, x: clamp(Math.round((R.w - p.w) / 2), 0, R.w - p.w), y: R.h + .2, id: newId(), rest: 0, turnAt: -9 }; Q.sx = Q.p.x; Q.want = Q.p.x; Q.next = this.cargoPick(Q, R); Q.phase = 'al'; Q.at = 0; Q.fast = Q.held = false; Q.idle = 0; Q.tip = null; },
  cargoShape(p = this.cargo_.p) { return PARCELS[p.k][p.r]; },
  // Yarım inmiş paket iki sıraya birden değer; ikisinde de yer olmalıdır.
  cargoFree(Q, R, p, c, y) { return fits(Q.B, R.w, p, c, Math.floor(y + 1e-4)) && fits(Q.B, R.w, p, c, Math.ceil(y - 1e-4)); },
  // Çevirme: ortası yerinde kalır; sığmazsa yanlara, sonra bir göz yukarı denenir.
  cargoTurn(Q, R) {
    const p = Q.p, a = this.cargoShape(p), r = (p.r + 1) % 4, b = PARCELS[p.k][r], c0 = Math.round(p.x + (a.w - b.w) / 2), y0 = p.y + Math.max(0, (a.h - b.h) / 2); if (a.cells.length === 1) { p.turnAt = Q.t; this.say('tick', .7); return true; }
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, .6], [-2, 0], [2, 0], [0, 1], [-1, 1], [1, 1]]) { const c = c0 + dx, y = y0 + dy; if (y + b.h <= R.h + ABOVE && this.cargoFree(Q, R, b, c, y)) { p.r = r; p.x = c; p.y = y; p.rest = 0; p.turnAt = Q.t; Q.want = clamp(this.touch ? c : Q.want, 0, R.w - b.w); this.say('tick', .8); return true; } }
    this.say('miss', .3); return false;
  },
  // Kamerada elin yeri paketi götürür, yumruk çevirir, elin aşağı inmesi hızlandırır. Kamerasız parmak, düğmeler ve oklar (touch.js) aynı işi yapar.
  cargoInput(Q, R, hands, dt) {
    const b = this.cargoShape(Q.p), top = R.w - b.w; let turn = false;
    if (this.touch) {
      const P = this.cargoPad || {}; if (P.dx) { Q.want = clamp(Q.want + P.dx, -.4, top + .4); P.dx = 0; Q.touched = true; } if (P.step) { Q.want = clamp(Math.round(Q.want) + P.step, 0, top); P.step = 0; Q.touched = true; }
      if (P.dir) { P.hold = (P.hold || 0) + dt; if (P.hold > .22) { P.hold -= .085; Q.want = clamp(Math.round(Q.want) + P.dir, 0, top); } } else P.hold = 0;
      if (P.drop) { Q.fast = true; P.drop = 0; Q.touched = true; } if (P.down && !P.was) Q.held = Q.fast = true; else if (!P.down && Q.held) Q.held = Q.fast = false; P.was = !!P.down; if (P.turn) { turn = true; P.turn = 0; Q.touched = true; } return turn;
    }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; if (h?.id !== Q.hand) { Q.hand = h?.id ?? null; Q.fist = true; Q.high = null; } if (!h) { Q.fast = false; return false; }
    const k = curled(h.l), was = Q.fist; Q.fist = Q.fist ? k < 1.42 : k < 1.24; if (Q.fist && !was) { turn = true; Q.touched = true; }
    if (!Q.fist) { const mid = (h.c.x - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .60) + .5, c = mid * R.w - b.w / 2; if (Math.abs(c - Q.want) > .62 || Math.abs(Q.p.x - Math.round(Q.want)) > .5) Q.want = clamp(c, 0, top); }
    // El, durduğu yükseklikten belirgin biçimde aşağı inince paket hızlanır; yeniden hızlanması için elin yukarı çıkması gerekir.
    const U = this.U; Q.high ??= h.c.y; Q.high += (h.c.y - Q.high) * (1 - Math.exp(-dt * (h.c.y < Q.high ? 6 : .35))); const low = h.c.y - Q.high; if (low < U * .07) Q.armed = true; if (Q.armed && !Q.fist && low > U * .15 && Q.phase === 'in') { Q.fast = true; Q.armed = false; Q.touched = true; } return turn;
  },
  cargoSay(Q, i, n) { Q.word = i; Q.no = 0; Q.say = n; },
  cargo(dt, hands) {
    const R = this.cargoRules(), Q = this.cargo_ ||= this.cargoStart(); this.stars = this.mode?.stars; Q.t += dt; Q.at += dt; Q.no += dt; Q.joy = Math.max(0, Q.joy - dt); if (Q.sail) Q.sail += dt;
    for (const o of Q.B) if (o) { o.age = (o.age || 0) + dt; if (o.dy > 0) { o.vy = (o.vy || 0) + 46 * dt; o.dy = Math.max(0, o.dy - o.vy * dt); if (!o.dy) o.vy = 0; } } for (const f of Q.fly) f.t += dt; Q.fly = Q.fly.filter(f => f.t < 2.4); if (this.ending > 0) return;
    if (Q.phase === 'son') { if (Q.at > .4 && Math.floor(Q.at * 2) !== Math.floor((Q.at - dt) * 2) && Q.at < 2.6) this.confetti(); if (Q.at > 3.6) this.finish(); return; }
    if (Q.phase === 'dol') { if (Q.at > POP) this.cargoSink(Q, R); return; } if (Q.phase === 'cok') { if (Q.B.every(o => !o?.dy)) { this.say('puck', .8); this.cargoCheck(Q, R); } return; } if (Q.phase === 'yer') { if (Q.at > 1.1) this.cargoHelp(Q, R); return; }
    const turn = this.cargoInput(Q, R, hands, dt), p = Q.p; if (turn) this.cargoTurn(Q, R); const b = this.cargoShape(p), goal = clamp(Math.round(Q.want), 0, R.w - b.w); Q.run = (Q.run || 0) + dt * RUN; while (Q.run >= 1) { Q.run = Math.min(1, Q.run - 1); const d = Math.sign(goal - p.x); if (!d || !this.cargoFree(Q, R, b, p.x + d, p.y)) break; p.x += d; p.rest = Math.max(0, p.rest - .15); }
    Q.sx += (p.x - Q.sx) * (1 - Math.exp(-dt * 26)); if (Q.phase === 'al') { if (Q.at < LOAD) return; Q.phase = 'in'; Q.at = 0; }
    const v = Q.fast ? FAST : this.cargoSpeed(Q, R), floor = restOf(Q.B, R.w, b, p.x, Math.ceil(p.y - 1e-4)); p.y = Math.max(floor, p.y - v * dt); Q.idle += dt; if (R.goal && this.mode?.id === 'minik' && Q.idle > 1.6 && !Q.tip) { const s = plan(Q.B, R.w, R.h, p.k); Q.tip = { ...s, shape: PARCELS[p.k][s.r] }; }
    if (p.y <= floor + 1e-4) { p.rest += Q.fast ? 9 : dt; if (p.rest > R.rest) this.cargoLand(Q, R); }
  },
  cargoSpeed(Q, R) { return Math.min(R.v[2], R.v[0] + R.v[1] * Q.port); },
  cargoPoint(c, r) { if (this.deep_) return this.view.scene.point(c, r, this.W, this.H); const P = this.cargoPlace(); return { x: P.x + c * P.s, y: P.y - r * P.s }; },
  cargoLand(Q, R) {
    const p = Q.p, b = this.cargoShape(p), y = Math.round(p.y), hard = Q.fast; b.cells.forEach(([a, c], i) => { Q.B[(y + c) * R.w + p.x + a] = { id: p.id, k: p.k, pil: i === p.pil, key: i === 0, age: 0, dy: 0 }; }); Q.p = null; Q.chain = 0; Q.fast = false; this.say('puck', hard ? 1.1 : .7); if (hard) { this.shake = .07; const s = this.cargoPoint(p.x + b.w / 2, y); this.burst(s.x, s.y, '#ffffff', 8, .4); } this.cargoCheck(Q, R);
  },
  // Dolan sıra var mı, ambar taştı mı, yoksa yeni paket mi gelsin?
  cargoCheck(Q, R) {
    const rows = full(Q.B, R.w); if (rows.length) return this.cargoSend(Q, R, rows, true); if (R.goal && Q.rows >= R.goal) { Q.phase = 'son'; Q.at = 0; Q.sail = .001; Q.joy = 9; const s = this.cargoPoint(R.w / 2, R.h * .6); this.gain(reward(Q.helps), s.x, s.y); this.say('level'); this.confetti(); this.cargoSay(Q, 9); return; }
    if (Q.B.some((o, i) => o && i >= R.w * R.h)) { Q.phase = 'yer'; Q.at = 0; Q.helps++; this.series = 0; this.cargoSay(Q, 5); this.shake = .2; if (R.goal) this.say('miss', .7); else this.lose(1.2); return; } this.cargoNext(Q, R);
  },
  cargoSend(Q, R, rows, mine) {
    let pil = 0; for (const r of rows) for (let c = 0; c < R.w; c++) { const o = Q.B[r * R.w + c]; if (!o) continue; if (o.pil && mine) pil++; Q.fly.push({ c, r, k: o.k, pil: o.pil, t: -Math.abs(c - (R.w - 1) / 2) * .035 - (r - rows[0]) * .05, sway: Math.random() * TAU }); Q.B[r * R.w + c] = null; } Q.phase = 'dol'; Q.at = 0; if (!mine) { this.say('whoosh'); return; }
    const n = rows.length, was = Q.port, s = this.cargoPoint(R.w / 2, rows[n >> 1] + .5); this.gain(worth(n, Q.chain) + pil * PIL, s.x, s.y); this.burst(s.x, s.y, '#ffd84d', 16 + n * 8, .9); this.chime?.(4 + Math.min(7, n * 2 + Q.chain * 2), .5); this.say('star', 1 + Q.chain * .1); this.series++; this.bestSeries = Math.max(this.bestSeries, n + Q.chain); Q.rows += n; Q.joy = 1.3; if (Q.chain) this.cargoSay(Q, 4, Q.chain + 1); else if (n > 1) this.cargoSay(Q, 3, n); else this.cargoSay(Q, pil ? 10 : 2); Q.chain++;
    if (R.port) { Q.port = Math.floor(Q.rows / R.port); if (Q.port > was) { this.level = Q.port + 1; this.say('level'); this.confetti(); this.cargoSay(Q, 8); } }
  },
  cargoSink(Q, R) { split(Q.B, R.w); let any = false; while (sink(Q.B, R.w)) any = true; Q.phase = 'cok'; Q.at = 0; if (!any) this.cargoCheck(Q, R); },
  // Ambar taşınca robot alttaki sıraları kendi boşaltır; bunlar puan getirmez.
  cargoHelp(Q, R) { this.cargoSend(Q, R, Array.from({ length: HELP }, (_, r) => r), false); Q.chain = 0; },
  // Gölge: paketin ineceği yer.
  cargoGhost() { const Q = this.cargo_, R = this.cargoRules(), p = Q?.p; if (!p || Q.phase !== 'in' && Q.phase !== 'al') return null; const b = this.cargoShape(p), y = restOf(Q.B, R.w, b, p.x, Math.ceil(p.y - 1e-4)); return { b, x: p.x, y }; },
  cargoWord() { const Q = this.cargo_, w = T.cargoWords, slow = [8, 9, 5].includes(Q.word); if (Q.no < (slow ? 2.4 : 1.5)) return w[Q.word].replace('{n}', Q.say); if (Q.phase === 'son') return w[9]; const i = this.touch ? 1 : 0; return Q.n < 5 ? w[i] : Q.n < 9 ? w[6 + i] : ''; },
  cargoSpots() { const P = this.cargoPlace(); return P.keys.map((k, i) => ({ ...k, i })); },

  // ---- çizim
  // Yan ekranda kamerayla oynarken gemi solda durur: kayıt düğmesi ambarın altını, el de paketi örtmez.
  // s: bir gözün pikseli. x, y: ambarın sol alt köşesi. keys: kamerasız oyunda çevirme ve indirme düğmeleri. next: sıradaki paket.
  cargoPlace() {
    const { W, H, U, touch } = this, R = this.cargoRules(), wide = W > H, tall = R.h + 5;
    if (wide) { const foot = H * (touch ? .075 : .05), s = Math.min((H - foot - H * .015) / tall, W * (touch ? .4 : .235) / R.w), x = W * (touch ? .5 : .335) - R.w * s / 2, right = x + R.w * s, mid = (right + s * .8 + W) / 2, z = Math.min(H * .115, (W - right) * .2); return { s, x, y: H - foot, wide, keys: touch ? [{ x: x * .5, y: H * .80, r: z }, { x: Math.min(mid, W - H * .31), y: H * .80, r: z }] : [], next: { x: mid, y: H * .42, r: H * .095 }, text: { x: mid, y: H * .60, z: H * .044, w: (W - right) * .82, lines: 3 } }; }
    const z = U * .105, foot = touch ? U * .30 : U * .34, top = U * .30, s = Math.min((H - foot - top) / tall, (W - U * .06) / (R.w + .5)), free = H - foot - top - s * tall, y = H - foot - Math.max(0, free) * .35; return { s, x: (W - R.w * s) / 2, y, wide, keys: touch ? [{ x: W * .22, y: H - U * .135, r: z }, { x: W * .64, y: H - U * .135, r: z }] : [], next: { x: W - U * .12, y: U * .42, r: U * .085 }, text: { x: W * .45, y: U * .37, z: U * .042, w: W * .56, lines: 2 } };
  },
  cargoDraw(x, dt = .016) {
    const Q = this.cargo_ ||= this.cargoStart(), R = this.cargoRules(), { W, H } = this, P = this.cargoPlace(), ghost = this.cargoGhost(), calm = this.over || this.wait > 0, art = this.view?.scene?.render?.({ Q, R, V: P, W, H, t: this.clock, dt, ghost, shape: Q.p && this.cargoShape() }); this.deep_ = !!art;
    x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.cargoFlat(x, Q, R, P, ghost);
    if (!calm) {
      const N = P.next, s = Math.min(N.r * .5, N.r * 1.35 / Math.max(PARCELS[Q.next.k][0].w, PARCELS[Q.next.k][0].h)); x.fillStyle = '#fffffff0'; x.strokeStyle = INK; x.lineWidth = N.r * .06; x.beginPath(); x.arc(N.x, N.y, N.r, 0, TAU); x.fill(); x.stroke(); drawGift(x, Q.next.k, PARCELS[Q.next.k][0].cells, N.x, N.y, s, { pil: Q.next.pil });
      if (R.goal) boardText(x, `${Math.min(Q.rows, R.goal)}/${R.goal}`, { x: N.x, y: N.y + N.r * 1.38, z: N.r * .46, w: N.r * 3, lines: 1 }, '#ffe14d'); const w = this.cargoWord(); if (w) boardText(x, w, { ...P.text, y: P.text.y + (P.wide && R.goal ? H * .035 : 0) }, Q.no < 1.5 && Q.word === 5 ? '#ffd0d6' : Q.no < 2.4 && Q.word > 1 ? '#ffe14d' : '#fff'); this.cargoKeys(x, P);
    } x.restore();
  },
  cargoKeys(x, P) {
    P.keys.forEach(({ x: X, y: Y, r }, i) => { const on = this.cargoPad?.lit?.[i] > 0; x.save(); x.translate(X, Y); if (on) x.scale(.92, .92); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = i ? '#ff7a2f' : '#19b5b5'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .09; x.stroke(); x.lineWidth = r * .17; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (i) { x.moveTo(0, -r * .48); x.lineTo(0, r * .2); x.moveTo(-r * .34, -r * .06); x.lineTo(0, r * .28); x.lineTo(r * .34, -r * .06); x.moveTo(-r * .36, r * .52); x.lineTo(r * .36, r * .52); } else { x.arc(0, 0, r * .46, -2.5, 1.9); const a = 1.9; x.moveTo(Math.cos(a) * r * .46 + r * .28, Math.sin(a) * r * .46 - r * .2); x.lineTo(Math.cos(a) * r * .46, Math.sin(a) * r * .46); x.lineTo(Math.cos(a) * r * .46 + r * .22, Math.sin(a) * r * .46 + r * .26); } x.stroke(); x.restore(); });
  },
  // Sahne açılamazsa düz çizim.
  cargoFlat(x, Q, R, P, ghost) {
    const { W, H } = this, { s } = P, X = c => P.x + c * s, Y = r => P.y - r * s, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f9be0'); g.addColorStop(1, '#d5f0ff'); x.save(); x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#1b8fb0'; x.fillRect(0, Y(-.1), W, H); x.restore();
    x.fillStyle = '#d9412f'; x.beginPath(); x.moveTo(X(-3), Y(R.h * .62)); x.lineTo(X(R.w + 3.4), Y(R.h * .62)); x.lineTo(X(R.w + 1), Y(-.7)); x.lineTo(X(-1.6), Y(-.7)); x.closePath(); x.fill(); x.fillStyle = '#12303f'; x.fillRect(X(-.12), Y(R.h), s * (R.w + .24), s * (R.h + .12)); x.strokeStyle = '#ffffff22'; x.lineWidth = 1; for (let i = 0; i < R.w * R.h; i++) x.strokeRect(X(i % R.w), Y((i / R.w | 0) + 1), s, s); x.strokeStyle = '#ffd84d'; x.lineWidth = s * .08; x.beginPath(); x.moveTo(X(0), Y(R.h)); x.lineTo(X(R.w), Y(R.h)); x.stroke();
    const mark = (b, c, r, col) => { x.fillStyle = col; for (const [a, d] of b.cells) x.fillRect(X(c + a) + s * .06, Y(r + d + 1) + s * .06, s * .88, s * .88); }; if (Q.tip && Q.p) mark(PARCELS[Q.p.k][Q.tip.r], Q.tip.c, Q.tip.y, '#ffe14d55'); if (ghost) mark(ghost.b, ghost.x, ghost.y, '#ffffff50');
    const by = new Map(); Q.B.forEach((o, i) => { if (o) (by.get(o.id) || by.set(o.id, []).get(o.id)).push([i % R.w, (i / R.w | 0) + (o.dy || 0), o]); }); const gift = (k, cells, pil) => { const a = Math.min(...cells.map(c => c[0])), b = Math.min(...cells.map(c => c[1])), w = Math.max(...cells.map(c => c[0])) - a + 1, h = Math.max(...cells.map(c => c[1])) - b + 1; drawGift(x, k, cells.map(c => [c[0] - a, Math.round(c[1] - b)]), X(a + w / 2), Y(b + h / 2), s, { pil }); }; for (const l of by.values()) gift(l[0][2].k, l, l.findIndex(c => c[2].pil));
    for (const f of Q.fly) { const u = Math.max(0, f.t), y = f.r + .5 + u * u * 5, a = X(f.c + .5 + Math.sin(u * 3 + f.sway) * .2 * u), b = Y(y); x.save(); x.globalAlpha = clamp(2.4 - u, 0, 1); drawGift(x, f.k, [[0, 0]], a, b, s * .8, { pil: f.pil ? 0 : -1 }); x.fillStyle = PAPER[(f.c + f.r) % 7][0]; x.beginPath(); x.ellipse(a, b - s * 1.3, s * .36, s * .44, 0, 0, TAU); x.fill(); x.restore(); }
    if (Q.p) { const p = Q.p, b = this.cargoShape(p), k = s * 2, a = X(Q.sx + b.w / 2), y = Y(p.y + b.h); gift(p.k, b.cells.map(([c, r]) => [c + Q.sx, r + p.y]), p.pil); if (hasSprite('robot-merhaba')) x.drawImage(sprite(Q.joy ? 'robot-sevinc' : 'robot-merhaba'), a - k / 2, y - k * .92, k, k); }
  },
});
