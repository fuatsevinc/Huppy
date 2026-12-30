// Robotun yolu: yön komutları sırayla dizilir, robot onları tek tek yapar ve yıldıza ulaşmaya çalışır.
// Ulaşınca yıldız yakın bir kareye geçer; yeni kare her zaman tek komut değiştirilerek ulaşılabilen bir yerdir.
// Kolay ve iki kişilik sürümde komutlar dört yöndür. Zor sürümde robot baktığı yöne yürür ve olduğu yerde döner.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', TEAM = ['#1e7bff', '#ff3d5a'], TOY = ['ordek', 'ayi'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
export const HOLD = .6, AGAIN = 1.1, STEP = .46, COLS = 5, ROWS = 4;
export const RULES = { kolay: { long: [3, 4, 4, 5], rocks: 3 }, zor: { long: [4, 5, 6, 7], rocks: 5, turns: true }, iki: { long: [4, 4, 5, 5], rocks: 3 } };
const COLOR = { 0: '#1e7bff', 1: '#ff3d5a', 2: '#1fa84a', 3: '#ff9a1f', F: '#1e7bff', L: '#ff9a1f', R: '#ff3d5a' };
GAMES.push({ id: 'route', icon: 'rota', art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun', 'robot-tamam', 'ordek', 'ayi', 'tas', 'yildiz'], behind: true, load: root => import('./route3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: [10, 16, 22] }, { id: 'zor', stars: [9, 15, 21] }, { id: 'iki', stars: [4, 8, 12] }] });
SPRITES.push('rota');

export const commands = turns => turns ? ['L', 'F', 'R'] : [3, 0, 2, 1];   // düğme sırası: sol, yukarı, aşağı, sağ
export const move = (i, d) => { const c = i % COLS + [0, 1, 0, -1][d], r = (i / COLS | 0) + [-1, 0, 1, 0][d]; return c < 0 || r < 0 || c >= COLS || r >= ROWS ? -1 : r * COLS + c; };
const act = (s, c) => c === 'L' ? { i: s.i, d: s.d + 3 & 3 } : c === 'R' ? { i: s.i, d: s.d + 1 & 3 } : c === 'F' ? { i: move(s.i, s.d), d: s.d } : { i: move(s.i, c), d: c };
// Programı çalıştırır. trace: robotun geçtiği yerler, bump: çarptığı komut, got: yıldıza vardığı komut; olmadıysa -1.
export function run(level, prog) {
  let s = level.start; const trace = [s]; for (let k = 0; k < prog.length; k++) { if (prog[k] == null) break; const n = act(s, prog[k]); if (n.i < 0 || level.rocks.includes(n.i)) return { trace, bump: k, got: -1 }; trace.push(s = n); if (n.i === level.star) return { trace, bump: -1, got: k }; } return { trace, bump: -1, got: -1 };
}
// En kısa program. Yol yoksa null.
export function solve(level, turns) {
  const key = s => s.i * 4 + (turns ? s.d : 0), seen = new Set([key(level.start)]), q = [{ s: level.start, p: [] }]; for (const { s, p } of q) { if (s.i === level.star) return p; for (const c of commands(turns)) { const n = act(s, c); if (n.i < 0 || level.rocks.includes(n.i) || seen.has(key(n))) continue; seen.add(key(n)); q.push({ s: n, p: [...p, c] }); } } return null;
}
export function newLevel(long, rocks, turns) {
  for (;;) {
    const all = Array.from({ length: COLS * ROWS }, (_, i) => i).sort(() => Math.random() - .5), level = { start: { i: all[0], d: turns ? Math.random() * 4 | 0 : 1 }, star: all[1], rocks: all.slice(2, 2 + rocks) }, p = solve(level, turns); if (p?.length !== long) continue;
    if (turns ? !p.some(c => c !== 'F') || p.filter(c => c === 'F').length < 2 : new Set(p).size < 2) continue; if (moves(level, p, turns).length >= 2) return level;
  }
}
// Yıldızın geçebileceği yerler: programın tek komutu değişince ulaşılan, şimdiki programın uğramadığı kareler.
export function moves(level, prog, turns) {
  const past = new Set(run(level, prog).trace.map(s => s.i)), out = new Map(); prog.forEach((was, k) => { for (const c of commands(turns)) if (c !== was) { const p = prog.map((v, j) => j === k ? c : v), r = run({ ...level, star: -1 }, p); if (r.bump >= 0) continue; const end = r.trace.at(-1).i; if (!past.has(end) && end !== level.star && run({ ...level, star: end }, p).got >= 0 && !out.has(end)) out.set(end, p); } }); return [...out].map(([star, prog]) => ({ star, prog }));
}

Object.assign(Game.prototype, {
  routePlace() {
    const { U, W, H } = this, Q = this.route_, turns = this.mode?.id === 'zor', duo = this.mode?.id === 'iki', n = Q?.n || 7, cmd = commands(turns), buttons = [], put = (id, x, y, r) => buttons.push({ id, x, y, r }); let board, slots, chips = null;
    if (H > W) {
      const slim = H > W * 1.5, top = U * (duo ? slim ? .5 : .47 : .4), end = H - U * (slim ? .275 : .24), r = U * (slim ? .095 : .07), sh = Math.min(U * .13, W * .94 / n), rows = slim ? U * .43 : U * .17, h = end - top - rows - sh - U * .03, s = Math.min(W * .94 / COLS, h / ROWS), y1 = end - rows; board = { s, x: W / 2 - s * COLS / 2, y: top + (h - s * ROWS) / 2 }; slots = { s: sh, x: W / 2 - sh * n / 2, y: y1 - sh - U * .005 }; chips = { x: W / 2, y: U * (slim ? .43 : .4) };
      if (slim) { cmd.forEach((c, i) => put(c, W / 2 + (i - (cmd.length - 1) / 2) * U * .225, y1 + U * .12, r)); put('sil', W * .3, y1 + U * .33, r * .85); put('git', W * .64, y1 + U * .33, r * 1.05); } else { const all = [...cmd, 'sil', 'git']; all.forEach((c, i) => put(c, W / 2 + (i - (all.length - 1) / 2) * U * .157, y1 + U * .095, r)); }
    } else {
      const s = Math.min(W * .44 / COLS, H * .68 / ROWS), sh = Math.min(H * .13, W * .44 / n), r = Math.min(H * .072, W * .046), d = Math.min(H * .15, W * .1), cx = W * .645, cy = H * .675; board = { s, x: W * .25 - s * COLS / 2, y: H * .55 - s * ROWS / 2 }; slots = { s: sh, x: W * .745 - sh * n / 2, y: H * .36 - sh / 2 }; chips = { x: W * .28, y: H * .11 };
      if (turns) cmd.forEach((c, i) => put(c, cx + (i - 1) * d * 1.08, cy - (i === 1 ? d * .45 : 0), r * 1.12)); else cmd.forEach(c => put(c, cx + [0, d, 0, -d][c], cy + [-d, 0, d, 0][c], r)); put('git', W * .875, H * .6, Math.min(H * .095, W * .06)); put('sil', W * .875, H * .81, r * .95);
    }
    return { board, slots, buttons, chips };
  },
  // Üç boyutlu bahçe varsa kareler ekranda onun gösterdiği yerdedir.
  routeScene(B) { const S = this.view?.scene; if (!S?.seat) return null; S.seat(B, this.W, this.H, !this.touch); return S; },
  routeCell(i) { const { board } = this.routePlace(), { s, x, y } = board, S = this.routeScene(board); if (S) return { ...S.see(i), r: s * .42 }; return { x: x + (i % COLS + .5) * s, y: y + ((i / COLS | 0) + .5) * s, r: s / 2 }; },
  routeSlot(k) { const { s, x, y } = this.routePlace().slots; return { x: x + (k + .5) * s, y: y + s / 2, r: s / 2 }; },
  // Şu anda basılabilen yerler. Önce düğmeler gelir, sayı tuşları da bu sıradadır.
  routeSpots() {
    const Q = this.route_; if (!Q) return []; if (Q.phase === 'pick') return Q.options.map(o => ({ id: 'yer' + o.star, ...this.routeCell(o.star) })); if (Q.phase !== 'plan') return [];
    return [...this.routePlace().buttons.filter(b => b.id === 'git' ? Q.prog[0] != null : b.id === 'sil' ? Q.prog.some(c => c != null) : true), ...Q.prog.map((c, k) => ({ id: 'kutu' + k, ...this.routeSlot(k) })).filter((_, k) => Q.prog[k] != null)];
  },
  // Ok tuşları komutların, boşluk ve Enter yeşil düğmenin yeridir.
  routeKey(arrow) {
    const Q = this.route_; if (Q?.phase !== 'plan') return null; const d = arrow && (arrow[0] ? arrow[0] > 0 ? 1 : 3 : arrow[1] > 0 ? 2 : 0), id = !arrow ? 'git' : Q.turns ? { 0: 'F', 1: 'R', 3: 'L' }[d] : d; return this.routeSpots().find(b => b.id === id) || null;
  },
  routeDeal() {
    const o = this.route_, R = RULES[this.mode.id], round = (o?.round ?? -1) + 1, long = R.long[round], level = newLevel(long, R.rocks, R.turns);
    this.route_ = { round, n: long, level, turns: !!R.turns, prog: Array(long).fill(null), at: 0, phase: 'plan', t: 0, tries: 0, fix: false, bad: -1, k: 0, res: null, hint: null, answer: solve(level, R.turns), options: [], from: -1, who: round % 2, pts: o?.pts || [0, 0], hold: {}, lock: null, press: null, bot: { ...level.start }, over: false };
  },
  route(dt, hands) {
    this.stars = this.mode.stars; if (!this.route_) this.routeDeal(); const Q = this.route_; Q.t += dt; if (Q.press && (Q.press.t += dt) > .3) Q.press = null;
    if (Q.phase === 'run') {
      const k = Q.t / STEP | 0, r = Q.res, last = r.bump >= 0 ? r.bump : r.got >= 0 ? r.got : r.trace.length - 2; if (k !== Q.k && k <= last) { Q.k = k; this.say('tick', .6); } if (Q.t < (last + 1) * STEP) return; Q.t = 0;
      if (r.got >= 0) this.routeWon(); else { Q.phase = 'back'; Q.bad = r.bump; Q.tries++; this.series = 0; this.say('miss', .7); } return;
    }
    // Olmadı: robot başa döner, çarptığı komut kırmızı kalır ve değiştirilmeyi bekler.
    if (Q.phase === 'back') { if (Q.t > 1.3) { Q.phase = 'plan'; Q.t = 0; Q.bot = { ...Q.level.start }; Q.at = Q.bad >= 0 ? Q.bad : Q.prog.findIndex(c => c == null); if (Q.tries >= 2) Q.hint = Q.answer; } return; }
    if (Q.phase === 'won') { if (Q.t > 1.3) { if (!Q.fix && Q.options.length) this.routeShift(); else if (Q.round >= RULES[this.mode.id].long.length - 1) { if (!Q.over) { Q.over = true; if (this.mode.id === 'iki') this.score = Math.max(...Q.pts); this.finish(); } } else this.routeDeal(); } return; }
    if (Q.phase === 'move') { if (Q.t > 1.5) { Q.phase = 'plan'; Q.t = 0; Q.at = -1; } return; }
    const list = this.routeSpots(), seen = hands.filter(h => !h.lost), over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * (this.touch ? 1.1 : .95); if (Q.lock && !seen.some(h => { const b = list.find(b => b.id === Q.lock.id); return b && over(h, b); })) Q.lock = null;
    for (const b of list) {
      const on = seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } if (this.touch) { this.routePress(b.id); return; }
      // Kamerada aynı yön, el çekilmeden biraz daha beklenerek bir kez daha eklenir. Öteki düğmeler elin çekilmesini bekler.
      const again = Q.lock?.id === b.id; if (again && !commands(Q.turns).includes(b.id)) continue; Q.hold[b.id] = (Q.hold[b.id] || 0) + dt / (again ? AGAIN : HOLD); if (Q.hold[b.id] >= 1) { Q.hold = {}; Q.lock = { id: b.id }; this.routePress(b.id); return; }
    }
  },
  routePress(id) {
    const Q = this.route_; Q.press = { id, t: 0 }; if (typeof id === 'string' && id.startsWith('yer')) { this.routeShift(+id.slice(3)); return; } if (typeof id === 'string' && id.startsWith('kutu')) { Q.at = +id.slice(4); this.say('tick', .5); return; }
    if (id === 'git') { Q.res = run(Q.level, Q.prog); Q.phase = 'run'; Q.t = 0; Q.k = -1; Q.bad = -1; this.say('go', .6); return; }
    if (id === 'sil') { let k = Q.at >= 0 && Q.prog[Q.at] != null ? Q.at : Q.prog.findLastIndex(c => c != null); Q.prog.splice(k, 1); Q.prog.push(null); Q.at = Q.prog.findIndex(c => c == null); Q.bad = -1; this.say('tick', .4); return; }
    if (Q.at < 0) { this.say('miss', .3); return; } this.chime({ 0: 7, 1: 4, 2: 0, 3: 2, F: 7, L: 2, R: 4 }[id], .35); Q.prog[Q.at] = id; if (Q.bad === Q.at) Q.bad = -1; Q.at = Q.prog.findIndex(c => c == null);
  },
  routeWon() {
    const Q = this.route_, c = this.routeCell(Q.level.star), n = Math.max(1, 3 - Q.tries), duo = this.mode.id === 'iki'; Q.phase = 'won'; Q.bot = Q.res.trace.at(-1); if (duo) { Q.pts[Q.who] += n; this.score = Math.max(...Q.pts); this.pops.push({ t: '+' + n, x: c.x, y: c.y, age: 0, c: '#ffcb2e' }); } else this.gain(n, c.x, c.y); if (n > 1) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); this.burst(c.x, c.y, '#ffcb2e', 22, 1);
    const p = Q.prog.slice(0, Q.res.got + 1); const list = Q.fix ? [] : moves(Q.level, p, Q.turns); Q.options = (list.length || Q.fix ? list : moves(Q.level, Q.answer, Q.turns)).sort(() => Math.random() - .5).slice(0, 4);
  },
  // Yıldız yeni yerine geçer. İki kişilik oyunda yeri öbür oyuncu seçer.
  routeShift(star) {
    const Q = this.route_; if (star === undefined && this.mode.id === 'iki') { Q.phase = 'pick'; Q.t = 0; Q.bot = { ...Q.level.start }; return; } const o = star === undefined ? pickOne(Q.options) : Q.options.find(v => v.star === star); Q.from = Q.level.star; Q.level = { ...Q.level, star: o.star }; Q.answer = o.prog; Q.fix = true; Q.tries = 0; Q.hint = null; Q.bad = -1; Q.phase = 'move'; Q.t = 0; Q.bot = { ...Q.level.start }; this.chime(12, .4);
  },

  // ---- çizim
  routeDraw(x) {
    const Q = this.route_; if (!Q || this.over) return; const { U, W, H } = this, P = this.routePlace(), { s } = P.board, t = this.clock, cam = !this.touch, duo = this.mode.id === 'iki', pic = (k, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }, box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); if (c) { x.fillStyle = c; x.fill(); } if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } };
    const scene = this.routeScene(P.board); x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) {
      const now = performance.now(), art = scene.render({ Q, hint: Q.hint && run(Q.level, Q.hint).trace, team: TEAM[1 - Q.who], t, dt: Math.min(.1, (now - (this.routeLast || now)) / 1000) }); this.routeLast = now; if (cam) { x.fillStyle = '#14301c50'; x.fillRect(0, 0, W, H); this.handsBehind?.(x); x.globalAlpha = .88; } x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1;
    } else {
    x.globalAlpha = cam ? .35 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1b6b'); g.addColorStop(1, '#6a4fd8'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(W * (i * .381 % 1), H * (i * .617 % 1), U * (.002 + i % 3 * .0012), 0, TAU); x.fillStyle = '#ffffff90'; x.fill(); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el, tahtanın ve düğmelerin arkasında
    x.globalAlpha = cam ? .6 : 1; box(P.board.x - s * .08, P.board.y - s * .08, s * (COLS + .16), s * (ROWS + .16), s * .16, '#1a1147', INK, U * .008); for (let i = 0; i < COLS * ROWS; i++) { const c = this.routeCell(i); box(c.x - s * .47, c.y - s * .47, s * .94, s * .94, s * .14, (i + (i / COLS | 0)) % 2 ? '#8fd3ff' : '#b5e4ff', null); } x.globalAlpha = 1;
    // Başlangıç karesi, ipucu yolu ve robotun geçtiği yol.
    const st = this.routeCell(Q.level.start.i); x.setLineDash([s * .1, s * .1]); box(st.x - s * .4, st.y - s * .4, s * .8, s * .8, s * .12, '#ffffff70', '#fff', s * .05); x.setLineDash([]);
    const path = (tr, c, w, dash) => { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash || []); x.beginPath(); tr.forEach(o => { const a = this.routeCell(o.i); x.lineTo(a.x, a.y); }); x.stroke(); x.setLineDash([]); }; if (Q.hint && Q.phase === 'plan') path(run(Q.level, Q.hint).trace, '#fff', s * .1, [s * .02, s * .2]);
    let b = Q.bot, sad = false; if (Q.phase === 'run') { const r = Q.res, k = Math.min(Q.t / STEP | 0, r.trace.length - 1), a = r.trace[k], n = r.trace[k + 1], u = clamp((Q.t / STEP - k) * 1.25, 0, 1), e = u * u * (3 - 2 * u); path(r.trace.slice(0, k + 1), '#ffffffb0', s * .1); if (n) { const A = this.routeCell(a.i), B = this.routeCell(n.i); let q = n.d - a.d; if (q > 2) q -= 4; if (q < -2) q += 4; b = { X: A.x + (B.x - A.x) * e, Y: A.y + (B.y - A.y) * e, a: (a.d + (Q.turns ? q * e : 0)) * TAU / 4 }; } else { b = a; if (r.bump === k) { const c = Q.prog[k], d = c === 'F' ? a.d : c, A = this.routeCell(a.i), m = Math.sin(u * Math.PI) * s * .22; b = { X: A.x + [0, 1, 0, -1][d] * m, Y: A.y + [-1, 0, 1, 0][d] * m, a: a.d * TAU / 4 }; } } }
    if (Q.phase === 'back') { b = Q.res.trace.at(-1); sad = true; }
    for (const i of Q.level.rocks) { const c = this.routeCell(i); pic('tas', c.x, c.y, s * .86); }
    if (Q.phase === 'pick') for (const o of Q.options) { const c = this.routeCell(o.star); box(c.x - s * .42, c.y - s * .42, s * .84, s * .84, s * .14, '#ffcb2e80', TEAM[1 - Q.who], s * (.06 + .02 * Math.sin(t * 6))); x.globalAlpha = .55; pic('yildiz', c.x, c.y, s * .55); x.globalAlpha = 1; }
    if (Q.phase !== 'won' && !(Q.phase === 'pick')) { const c = this.routeCell(Q.level.star); let X = c.x, Y = c.y; if (Q.phase === 'move') { const a = this.routeCell(Q.from), u = clamp((Q.t - .2) / 1, 0, 1), e = u * u * (3 - 2 * u); X = a.x + (c.x - a.x) * e; Y = a.y + (c.y - a.y) * e - Math.sin(e * Math.PI) * s * .6; x.strokeStyle = '#ffcb2e'; x.lineWidth = s * .06; x.setLineDash([s * .08, s * .12]); x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo((a.x + c.x) / 2, (a.y + c.y) / 2 - s * 1.2, c.x, c.y); x.stroke(); x.setLineDash([]); } pic('yildiz', X, Y, s * (.72 + .05 * Math.sin(t * 4)), Math.sin(t * 2) * .12); }
    const at = b.X === undefined ? { ...this.routeCell(b.i), a: b.d * TAU / 4 } : { x: b.X, y: b.Y, a: b.a }, won = Q.phase === 'won', hop = won ? Math.abs(Math.sin(Q.t * 7)) * s * .16 : 0; if (Q.turns) { x.save(); x.translate(at.x, at.y); x.rotate(at.a); x.beginPath(); x.moveTo(0, -s * .52); x.lineTo(s * .2, -s * .32); x.lineTo(-s * .2, -s * .32); x.closePath(); x.fillStyle = '#ff3d5a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = s * .04; x.stroke(); x.restore(); } pic(sad ? 'robot-uzgun' : won ? 'robot-sevinc' : Q.phase === 'plan' ? 'robot-dusun' : 'robot-merhaba', at.x, at.y - hop - s * .03, s * .86, sad ? Math.sin(Q.t * 30) * .08 * Math.max(0, 1 - Q.t) : 0);
    }
    // Komut kutuları.
    const z = P.slots.s; x.globalAlpha = cam ? .8 : 1; box(P.slots.x - z * .1, P.slots.y - z * .08, z * (Q.n + .2), z * 1.16, z * .24, '#1a1147', INK, U * .006); x.globalAlpha = 1; for (let k = 0; k < Q.n; k++) { const c = this.routeSlot(k), v = Q.prog[k], on = Q.phase === 'run' && k === Q.k, at = Q.phase === 'plan' && k === Q.at, h = Q.hold['kutu' + k]; box(c.x - z * .43, c.y - z * .43, z * .86, z * .86, z * .2, v == null ? '#ffffff26' : COLOR[v], Q.bad === k ? '#ff2038' : on || at ? '#ffe14d' : '#ffffff60', z * (Q.bad === k || on ? .11 : at ? .07 + .03 * Math.sin(t * 7) : .03)); if (v != null) arrow(x, c.x, c.y, z * .56, v); if (Q.bad === k) { x.strokeStyle = '#ff2038'; x.lineWidth = z * .1; for (const q of [-1, 1]) { x.beginPath(); x.moveTo(c.x + z * .22, c.y - z * .42 - q * z * .11); x.lineTo(c.x + z * .44, c.y - z * .42 + q * z * .11); x.stroke(); } } if (h > .05) ring(x, c.x, c.y, z * .5, h, U); }
    const live = new Set(this.routeSpots().map(o => o.id)); for (const o of P.buttons) { const on = live.has(o.id), dim = !on || commands(Q.turns).includes(o.id) && Q.at < 0, q = Q.press?.id === o.id ? .9 : o.id === 'git' && on && Q.at < 0 ? 1 + .04 * Math.sin(t * 6) : 1; if (dim && scene) { x.globalAlpha = cam ? .4 : .75; x.beginPath(); x.arc(o.x, o.y, o.r, 0, TAU); x.fillStyle = '#1a1147'; x.fill(); } x.globalAlpha = dim ? .4 : 1; x.beginPath(); x.arc(o.x, o.y, o.r * q, 0, TAU); x.fillStyle = o.id === 'git' ? '#1fc24a' : o.id === 'sil' ? '#6b5f8f' : COLOR[o.id]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.stroke(); if (o.id === 'git') { const r = o.r * q; x.beginPath(); x.moveTo(o.x - r * .28, o.y - r * .42); x.lineTo(o.x + r * .48, o.y); x.lineTo(o.x - r * .28, o.y + r * .42); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.stroke(); } else if (o.id === 'sil') eraser(x, o.x, o.y, o.r * q); else arrow(x, o.x, o.y, o.r * 1.15 * q, o.id); x.globalAlpha = 1; const h = Q.hold[o.id]; if (h > .05) ring(x, o.x, o.y, o.r * 1.1, h, U); }
    if (Q.phase === 'pick') for (const o of Q.options) { const h = Q.hold['yer' + o.star], c = this.routeCell(o.star); if (h > .05) ring(x, c.x, c.y, s * .42, h, U); }
    if (duo) for (const i of [0, 1]) { const on = Q.phase === 'pick' ? i !== Q.who : i === Q.who, w = U * .25, h = U * .1 * (on ? 1.1 + .03 * Math.sin(t * 6) : .9), cx = P.chips.x + (i ? 1 : -1) * U * .14, Y = P.chips.y; x.globalAlpha = on ? 1 : .6; box(cx - w / 2, Y - h / 2, w, h, h / 2, TEAM[i], on ? '#fff' : INK, U * .008); pic(TOY[i], cx - w * .27, Y, h * 1.25); x.font = `800 ${h * .62}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(Q.pts[i], cx + w * .2, Y + h * .04); x.globalAlpha = 1; }
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  routeFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function ring(x, X, Y, r, q, U) { for (const [c, w] of [[INK, .022], ['#ffcb2e', .013]]) { x.beginPath(); x.arc(X, Y, r, -TAU / 4, -TAU / 4 + TAU * clamp(q, 0, 1)); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
// Komutun oku: düz oklar yöne göre döner, dönüş okları kıvrıktır.
export function arrow(x, X, Y, s, c, color = '#fff') {
  x.save(); x.translate(X, Y); x.strokeStyle = color; x.lineCap = x.lineJoin = 'round'; x.lineWidth = s * .2; x.beginPath(); if (c === 'L' || c === 'R') { if (c === 'L') x.scale(-1, 1); x.moveTo(-s * .28, s * .4); x.lineTo(-s * .28, s * .02); x.quadraticCurveTo(-s * .28, -s * .2, 0, -s * .2); x.lineTo(s * .34, -s * .2); x.moveTo(s * .14, -s * .42); x.lineTo(s * .38, -s * .2); x.lineTo(s * .14, s * .02); } else { x.rotate(c === 'F' ? 0 : c * TAU / 4); x.moveTo(0, s * .4); x.lineTo(0, -s * .36); x.moveTo(-s * .3, -s * .08); x.lineTo(0, -s * .4); x.lineTo(s * .3, -s * .08); } x.stroke(); x.restore();
}
function eraser(x, X, Y, r) { x.save(); x.translate(X, Y); x.strokeStyle = '#fff'; x.lineWidth = r * .13; x.beginPath(); x.moveTo(-r * .55, 0); x.lineTo(-r * .2, -r * .36); x.lineTo(r * .5, -r * .36); x.lineTo(r * .5, r * .36); x.lineTo(-r * .2, r * .36); x.closePath(); x.moveTo(-r * .02, -r * .14); x.lineTo(r * .26, r * .14); x.moveTo(r * .26, -r * .14); x.lineTo(-r * .02, r * .14); x.stroke(); x.restore(); }
