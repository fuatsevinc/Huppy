// Robotlar Eve Dönüyor: beş minik robot kapıdan çıkar ve hep dümdüz yürür. Yola tahta, yay, dönüş oku, şemsiye ve kürek koy, sonra yola çıkar; hepsi eve varsın.
// Kurallar homeward-rules.js'te, bölümler homeward-levels.js'tedir. Sahne homeward3d.js'tedir; açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { KINDS, TEAM, grid, legal, march } from './homeward-rules.js';
import { LEVELS } from './homeward-levels.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', HOLD = .7, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
export const ROUNDS = 6, TICK = .42, WON = 2.6, SORRY = 1.5, TINTS = ['#ff7a3d', '#ffc62e', '#3ecf6b', '#3f9bff', '#b06bff'], RULES = { kolay: { path: true }, orta: {}, zor: {} };
const STARS = [6, 11, 15], ART = { tahta: 'ev-tahta', yay: 'ev-yay', don: 'ev-don', semsiye: 'ev-semsiye', kurek: 'ev-kurek' };
GAMES.push({ id: 'homeward', icon: 'ev-robot', art: [...Object.values(ART), 'robot-sevinc', 'robot-merhaba', 'robot-uzgun'], behind: true, load: root => import('./homeward3d.js').then(m => m.open(root)), modes: Object.keys(RULES).map(id => ({ id, stars: STARS })) });
SPRITES.push('ev-robot', 'ev-kulube');

// Robotun v anındaki (adım olarak) yeri ve hâli. Düz çizim de üç boyutlu sahne de bunu kullanır.
export function pose(r, v) {
  let a = null; for (const q of r.acts) { if (q.t > v) break; a = q; } if (!a) return null; const u = (v - a.t) / a.len, n = a.n || 0, w = 1 / a.len, side = a.tx !== undefined && a.tx !== a.x, o = { x: a.x, y: a.y, d: a.d, turn: 0, hop: 0, step: 0, umb: a.umb, float: 0, dizzy: 0, wet: 0, fade: 1, act: a.k };
  if (u >= 1) { if (a.tx !== undefined) { o.x = a.tx; o.y = a.ty; } if (r.out === 'ev') return null; o.dizzy = a.hard ? 1 : 0; o.wet = a.wet ? 1 : 0; if (a.wet) o.fade = clamp(1 - (v - a.t - a.len) * .8, 0, 1); if (a.used) o.umb = false; return o; }
  if (r.out === 'ev' && a === r.acts.at(-1)) o.fade = clamp((1 - u) / .3, 0, 1);
  if (a.k === 'yuru' || a.k === 'kaz' || a.k === 'dus') { const walk = a.k === 'yuru' ? (n || a.wet ? .55 * w : 1) : a.k === 'kaz' ? .5 * w : 0; if (a.k === 'yuru') o.x = mix(a.x, a.tx, Math.min(1, u / walk)); o.step = side && u < walk ? 1 : 0; if (a.k === 'kaz' && u < walk) o.hop = Math.abs(Math.sin(u / walk * TAU)) * .12; if (u > walk && n + (a.wet ? .3 : 0) > 0) { const f = (u - walk) / (1 - walk); o.y = a.y + (n + (a.wet ? .35 : 0)) * (a.used ? f : f * f); o.float = a.used ? Math.sin(Math.min(1, f * 1.3) * Math.PI) : 0; } if (!side && a.k === 'yuru') o.x = a.x; }
  else if (a.k === 'zip') { const f = ease(u), h = a.y - a.ty; o.x = mix(a.x, a.tx, ease((u - .25) / .75)); o.y = a.y - h * Math.min(1, f * 1.5) - Math.sin(clamp(u, 0, 1) * Math.PI) * .35; o.hop = 0; }
  else if (a.k === 'don' || a.k === 'carp') { o.turn = ease(u); if (a.k === 'don') o.d = -a.d; o.hop = Math.sin(u * Math.PI) * .12; }
  return o;
}
Object.assign(Game.prototype, {
  homewardStart(rnd = Math.random) { const all = LEVELS[this.mode?.id] || LEVELS.kolay, step = all.length / ROUNDS; this.homeward_ = { rnd, set: Array.from({ length: ROUNDS }, (_, i) => all[i * step + rnd() * step | 0]), k: -1, t: 0, done: [], over: null, stay: null, dwell: 0, press: false, pad: null }; this.homewardDeal(); },
  homewardDeal() {
    const Q = this.homeward_; if (++Q.k >= ROUNDS) { this.finish(); return; } const [m, tray, hint] = Q.set[Q.k], L = m.split('/'), left = {}; for (const k of tray.split(' ')) left[k] = (left[k] || 0) + 1;
    Object.assign(Q, { L, G: grid(L), left, kinds: KINDS.filter(k => left[k]), put: [], hint: hint.split(' ').map(s => s.split(',').map((v, i) => i ? +v : v)), sel: null, phase: 'plan', pt: 0, v: 0, run: null, fails: 0, why: 0, no: 9, said: 9, moved: false, over: null, stay: null, dwell: 0, pad: null, n: 3 }); this.homewardPick(Q.kinds[0]); Q.said = 9;
  },
  homewardPick(k) { const Q = this.homeward_; Q.sel = k && Q.left[k] ? k : Q.kinds.find(k => Q.left[k]) || null; Q.said = 0; Q.path = this.mode?.id === 'kolay' || !this.mode ? march(Q.L, Q.put, 1).robots[0] : null; },
  homewardPlace() {
    const { U, W, H } = this, Q = this.homeward_, { w, h } = Q.G, wide = W > H, slim = H > W * 1.5, n = Q.kinds.length + 1;
    if (wide) { const s = Math.min(W * .56 / w, H * .66 / h), x = W * .435 - s * w / 2, y = H * .905 - s * h, r = Math.min(H * .068, W * .05), top = H * .27; return { wide, s, x, y, tray: Array.from({ length: n }, (_, i) => ({ x: W * .068, y: top + r + i * Math.min(r * 2.3, (H * .9 - top - r * 2) / Math.max(1, n - 1)), r })), man: { x: W * .865, y: H * .86, h: H * .44 }, text: { x: W * .375, y: H * .17, z: H * .055, w: W * .5, lines: 1 }, dots: { x: W * .375, y: H * .075 } }; }
    const top = U * (slim ? .58 : .5), low = slim ? .32 : .2, s = Math.min(W * .9 / w, (H - top - U * (low + .24)) / h), r = U * .078, y = top + (slim ? U * .05 : 0), ty = y + s * h + U * .13; return { wide, s, x: W / 2 - s * w / 2, y, tray: Array.from({ length: n }, (_, i) => ({ x: W * (slim ? .5 : .42) + (i - (n - 1) / 2) * Math.min(U * .185, W * (slim ? .9 : .72) / n), y: ty, r })), man: slim ? { x: W * .2, y: H - U * .1, h: Math.min(U * .5, H - U * .14 - ty - r) } : { x: W * .88, y: ty + r, h: U * .2 }, text: { x: W / 2, y: U * (slim ? .5 : .455), z: U * .05, w: W * .94, lines: 1 }, dots: { x: W / 2, y: U * (slim ? .41 : .385) } };
  },
  // Karenin ortası ekranda nerede
  homewardAt(x, y, P = this.homewardPlace()) { return { x: P.x + (x + .5) * P.s, y: P.y + (y + .5) * P.s }; },
  homewardSpots() {
    const Q = this.homeward_; if (!Q || Q.phase === 'won') return []; const P = this.homewardPlace(), go = { ...P.tray.at(-1), id: 'go' }; if (Q.phase === 'run') return [go]; if (Q.phase !== 'plan') return []; const out = [go], r = P.s * .56, cell = (x, y, id) => out.push({ ...this.homewardAt(x, y, P), r, id, cx: x, cy: y });
    Q.kinds.forEach((k, i) => { if (Q.left[k]) out.push({ ...P.tray[i], id: k }); }); for (const [, x, y] of Q.put) cell(x, y, `al ${x} ${y}`); if (Q.sel) for (let y = 0; y < Q.G.h; y++) for (let x = 0; x < Q.G.w; x++) if (legal(Q.L, Q.sel, x, y, Q.put)) cell(x, y, `koy ${x} ${y}`); return out;
  },
  homewardOver(p) { let best = null, d = 1.08; for (const s of this.homewardSpots()) { const k = Math.hypot(s.x - p.x, s.y - p.y) / s.r; if (k < d) { d = k; best = s.id; } } return best; },
  homeward(dt, hands) {
    this.stars = this.mode?.stars || STARS; if (!this.homeward_) this.homewardStart(); const Q = this.homeward_; Q.t += dt; Q.pt += dt; Q.no += dt; Q.said += dt; if (!hands.some(h => !h.lost)) Q.press = false; if (this.ending > 0 || this.over) return; this.homewardKeys(Q);
    if (Q.phase === 'won') { if (Q.pt > WON) this.homewardDeal(); return; } if (Q.phase === 'sorry') { if (Q.pt > SORRY) this.homewardBack(); return; } if (Q.phase === 'run') this.homewardRun(Q, dt);
    const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.homewardOver(tip) : null; if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at) this.homewardDo(at); } return; }
    // Kamerada aynı yer, parmak oradan ayrılmadan ikinci kez seçilmez.
    if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (Q.stay && (!at || at.replace(/^(al|koy) /, '') !== Q.stay)) Q.stay = null; if (!at || Q.stay || at === Q.sel) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.stay = at.replace(/^(al|koy) /, ''); this.homewardDo(at); }
  },
  homewardDo(id) {
    const Q = this.homeward_; if (id === 'go') { if (Q.phase === 'run') { this.homewardBack(); return; } if (Q.phase !== 'plan') return; Object.assign(Q, { phase: 'run', pt: 0, v: 0, run: march(Q.L, Q.put), seen: 0, home: 0, over: null }); this.say('go', 1); return; } if (Q.phase !== 'plan') return;
    if (KINDS.includes(id)) { if (!Q.left[id]) return; this.homewardPick(id); this.say('tick', 1.1); return; } const [act, a, b] = id.split(' '), x = +a, y = +b; Q.moved = true; Q.no = 9;
    if (act === 'koy') { if (!Q.sel || !legal(Q.L, Q.sel, x, y, Q.put)) return; Q.put.push([Q.sel, x, y]); Q.left[Q.sel]--; this.homewardPick(Q.sel); this.say('pop', 1.1); return; }
    // Alınan tahtaya yaslanan ya da üstünde duran parçalar da tepsiye döner.
    const i = Q.put.findIndex(p => p[1] === x && p[2] === y); if (i < 0) return; const [p] = Q.put.splice(i, 1); Q.left[p[0]]++; for (let j = 0; j < Q.put.length; j++) { const q = Q.put[j]; if (!legal(Q.L, q[0], q[1], q[2], Q.put.filter(o => o !== q))) { Q.put.splice(j, 1); Q.left[q[0]]++; j = -1; } } this.homewardPick(p[0]); this.say('pop', .8);
  },
  homewardBack() { const Q = this.homeward_; Object.assign(Q, { phase: 'plan', pt: 0, v: 0, run: null, over: null, stay: 'go', pad: null }); this.say('whoosh', 1); },
  homewardRun(Q, dt) {
    const was = Q.v; Q.v += dt / TICK; const P = this.homewardPlace(), on = t => t >= was && t < Q.v;
    for (const r of Q.run.robots) for (const a of r.acts) if (on(a.t)) { if (a.k === 'zip') this.say('launch', .7); else if (a.k === 'kaz') this.say('clatter', 1); else if (a.used) this.say('whoosh', 1.3); }
    Q.run.robots.forEach((r, i) => { if (Q.phase !== 'run' || !on(r.end)) return; const a = r.acts.at(-1), p = this.homewardAt(a.tx ?? a.x, a.ty ?? a.y, P); if (r.out === 'ev') { Q.home++; this.burst(p.x, p.y, TINTS[i], 10); this.say('star', .9 + Q.home * .08); } else { Q.fails++; Q.why = r.out === 'su' ? 4 : r.out === 'dustu' ? 3 : 5; Q.no = 0; Q.n = Math.max(1, 3 - Q.fails); Q.phase = 'sorry'; Q.pt = 0; Q.at = p; this.say('bonk', .7); } });
    if (Q.phase === 'run' && Q.home === TEAM) { Q.phase = 'won'; Q.pt = 0; Q.done[Q.k] = Q.n; const p = this.homewardAt(...Q.G.find('H'), P); this.gain(Q.n, p.x, p.y - P.s); this.confetti(); this.say('level'); }
  },
  // İki denemeden sonra bir doğru yer parlar.
  homewardHint() { const Q = this.homeward_; if (Q.phase !== 'plan' || Q.fails < 2) return null; return Q.hint.find(h => !Q.put.some(p => p.join() === h.join()) && !Q.put.some(p => p[1] === h[1] && p[2] === h[2])) || null; },
  // Klavye: oklar en yakın yere gider, boşluk ya da Enter seçer.
  homewardKeys(Q) {
    const l = this.homewardPad; if (!l?.length) return; this.homewardPad = null; for (const a of l) { const S = this.homewardSpots(); if (!S.length) return; const me = S.find(s => s.id === Q.pad); if (!Array.isArray(a)) { if (me) { const { x, y } = me; this.homewardDo(me.id); Q.pad = this.homewardSpots().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]?.id || null; } else Q.pad = S[0].id; continue; } if (!me) { Q.pad = S[0].id; continue; }
      let best = null, d = 1e9; for (const s of S) { const x = s.x - me.x, y = s.y - me.y, f = x * a[0] + y * a[1], o = Math.abs(x * a[1]) + Math.abs(y * a[0]); if (s === me || f < 4 || o > f * 2.5) continue; if (f + o * 1.6 < d) { d = f + o * 1.6; best = s; } } if (best) { Q.pad = best.id; this.say('tick', 1.1); } }
  },
  homewardWord() { const Q = this.homeward_, w = T.homewardWords; if (Q.phase === 'won') return w[6]; if (Q.phase === 'run') return w[8]; if (Q.phase === 'sorry' || Q.no < 2.4) return w[Q.why]; if (Q.sel && Q.said < 3.2) return T.homewardParts[KINDS.indexOf(Q.sel)]; if (this.homewardHint()) return w[7]; return Q.sel ? w[this.touch ? 1 : 0] : w[2]; },

  // ---- çizim
  homewardDraw(x) {
    const Q = this.homeward_; if (!Q || this.over) return; const { W, H, U } = this, P = this.homewardPlace(), t = this.clock, cam = !this.touch, on = Q.over ?? Q.pad, hint = this.homewardHint(), scene = this.view?.scene?.yard ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round'; this.handsBehind?.(x);
    if (scene) { const now = performance.now(); x.drawImage(scene.render({ Q, P, W, H, cam, t, dt: Math.min(.1, (now - (this.homewardLast || now)) / 1000) }), 0, 0, W, H); this.homewardLast = now; } else this.homewardFlat(x, P, cam, t);
    const pic = (k, X, Y, z, a = 1) => { x.save(); x.globalAlpha *= a; x.drawImage(sticker(ART[k]), X - z / 2, Y - z / 2, z, z); x.restore(); };
    if (Q.phase === 'plan') {
      // Kolay sürümde ayak izleri, robotların şimdi nereye gideceğini gösterir.
      if (Q.path) { const p = []; for (const a of Q.path.acts) if (a.tx !== undefined) for (let i = 1; i <= 3; i++) { const o = pose(Q.path, a.t + a.len * i / 3.001); if (o) p.push(this.homewardAt(o.x, o.y, P)); } p.slice(0, 90).forEach((q, i) => { const k = .5 + .5 * Math.sin(i * .55 - t * 5); x.beginPath(); x.arc(q.x, q.y + P.s * .2, P.s * (.045 + .03 * k), 0, TAU); x.fillStyle = k > .6 ? '#fff' : '#ffe98ac0'; x.fill(); x.strokeStyle = '#1c143060'; x.lineWidth = P.s * .014; x.stroke(); }); if (Q.path.out !== 'ev') { const a = Q.path.acts.at(-1), e = this.homewardAt(a.tx ?? a.x, a.ty ?? a.y, P); if (Q.path.out !== 'dongu') { const r = P.s * .17; for (const [c, w] of [['#fff', .13], ['#f0303c', .075]]) { x.beginPath(); for (const s of [-1, 1]) { x.moveTo(e.x - r, e.y - s * r); x.lineTo(e.x + r, e.y + s * r); } x.strokeStyle = c; x.lineWidth = P.s * w; x.stroke(); } } } }
      for (const s of this.homewardSpots()) if (s.id.startsWith('koy')) { const me = s.id === on, r = P.s * (me ? .40 : .30 + .02 * Math.sin(t * 5)); x.beginPath(); x.roundRect(s.x - r, s.y - r, r * 2, r * 2, P.s * .1); x.fillStyle = me ? '#ffe14d70' : '#ffffff38'; x.fill(); x.strokeStyle = me ? '#ffe14d' : '#ffffffd0'; x.lineWidth = P.s * (me ? .06 : .035); x.setLineDash(me ? [] : [P.s * .1, P.s * .08]); x.stroke(); x.setLineDash([]); if (me) pic(Q.sel, s.x, s.y, P.s * .8, .8); }
      for (const s of this.homewardSpots()) if (s.id.startsWith('al') && s.id === on) { x.beginPath(); x.arc(s.x, s.y, P.s * .5, 0, TAU); x.strokeStyle = INK; x.lineWidth = P.s * .08; x.stroke(); x.strokeStyle = '#ffe14d'; x.lineWidth = P.s * .045; x.stroke(); }
      if (hint) { const p = this.homewardAt(hint[1], hint[2], P), r = P.s * (.75 + .08 * Math.sin(t * 6)), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, '#fff6b8e8'); g.addColorStop(.5, '#ffe14d90'); g.addColorStop(1, '#ffe14d00'); x.fillStyle = g; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); pic(hint[0], p.x, p.y, P.s * .7, .75); }
    }
    // Tepsi: parçalar ve kalan sayıları
    Q.kinds.forEach((k, i) => { const s = P.tray[i], n = Q.left[k], me = k === Q.sel && Q.phase === 'plan', r = s.r * (k === on ? 1.08 : 1); x.globalAlpha = n && Q.phase === 'plan' ? 1 : .5; x.beginPath(); x.roundRect(s.x - r, s.y - r, r * 2, r * 2, r * .42); x.fillStyle = me ? '#ffe88a' : '#fff8ec'; x.fill(); x.strokeStyle = me ? '#ff9a1f' : INK; x.lineWidth = r * (me ? .14 : .07); x.stroke(); pic(k, s.x, s.y, r * 1.75); const c = { x: s.x + r * .78, y: s.y + r * .74 }; x.beginPath(); x.arc(c.x, c.y, r * .36, 0, TAU); x.fillStyle = n ? '#2f5fe0' : '#8a86a0'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .07; x.stroke(); x.fillStyle = '#fff'; x.font = `800 ${r * .48}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, c.x, c.y + r * .03); x.globalAlpha = 1; });
    { const s = P.tray.at(-1), run = Q.phase === 'run', ready = Q.phase === 'plan' && !Q.sel, r = s.r * (on === 'go' ? 1.1 : ready ? 1.05 + .06 * Math.sin(t * 7) : 1); x.globalAlpha = Q.phase === 'plan' || run ? 1 : .5; x.beginPath(); x.arc(s.x, s.y, r, 0, TAU); x.fillStyle = run ? '#ff8a2b' : '#22b455'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .12; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); if (run) x.roundRect(s.x - r * .34, s.y - r * .34, r * .68, r * .68, r * .1); else { x.moveTo(s.x - r * .28, s.y - r * .44); x.lineTo(s.x + r * .5, s.y); x.lineTo(s.x - r * .28, s.y + r * .44); x.closePath(); } x.fill(); x.globalAlpha = 1; }
    if (cam && Q.over && Q.dwell > .05) { const s = this.homewardSpots().find(s => s.id === Q.over); if (s) this.hogsArc(x, s, s.r * 1.1, Q.dwell, s.r); }
    for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i], d = P.dots; x.beginPath(); x.arc(d.x + (i - (ROUNDS - 1) / 2) * U * .05, d.y, U * (i === Q.k ? .017 : .014), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff80' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    boardText(x, this.homewardWord(), P.text, Q.phase === 'won' ? '#ffe14d' : Q.phase === 'sorry' || Q.no < 2.4 ? '#ffd0d6' : '#fff'); x.restore();
  },
  homewardFlat(x, P, cam, t) {
    const Q = this.homeward_, { W, H } = this, s = P.s, { w, h } = Q.G, ground = P.y + (h - 1) * s; if (!cam) { const g = x.createLinearGradient(0, 0, 0, ground); g.addColorStop(0, '#5fb4f5'); g.addColorStop(1, '#d9f2ff'); x.fillStyle = g; x.fillRect(0, 0, W, ground); x.fillStyle = '#7cc95a'; x.fillRect(0, ground - s * .5, W, H); } const dug = k => Q.run?.dug.has(k) && Q.v > Q.run.dug.get(k) + .5;
    for (const X of [P.x - s * .16, P.x + w * s + s * .02]) { x.fillStyle = '#8a5a33'; x.fillRect(X, P.y, s * .14, h * s); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = Q.L[j][i], X = P.x + i * s, Y = P.y + j * s, up = j ? Q.L[j - 1][i] : '.'; if (c === '~') { x.fillStyle = '#3aa8f0'; x.fillRect(X, Y + s * .2, s + .5, s * .8); } else if ((c === '#' || c === '=') && !dug(i + ',' + j)) { x.fillStyle = c === '#' ? '#a86f42' : '#98a2b5'; x.fillRect(X, Y, s + .5, s + .5); if (up !== '#' && up !== '=') { x.fillStyle = c === '#' ? '#54b948' : '#c3cad8'; x.fillRect(X, Y, s + .5, s * .2); } } }
    const spot = c => this.homewardAt(...Q.G.find(c), P), a = spot('S'), b = spot('H'); x.beginPath(); x.roundRect(a.x - s * .4, a.y - s * .45, s * .8, s * .95, s * .4); x.fillStyle = '#2f5fe0'; x.fill(); x.drawImage(sticker('ev-kulube'), b.x - s * .7, b.y - s * .8, s * 1.4, s * 1.4);
    for (const [k, i, j] of Q.put) { const p = this.homewardAt(i, j, P); if (k === 'tahta') { x.fillStyle = '#d99a4e'; x.strokeStyle = INK; x.lineWidth = s * .03; x.beginPath(); x.roundRect(p.x - s * .5, p.y - s * .5, s, s * .2, s * .05); x.fill(); x.stroke(); } else x.drawImage(sticker(ART[k]), p.x - s * .42, p.y - s * .36, s * .84, s * .84); }
    if (Q.run) Q.run.robots.forEach((r, i) => { const o = pose(r, Q.v); if (!o) return; const p = this.homewardAt(o.x, o.y, P); x.save(); x.globalAlpha = o.fade; x.translate(p.x, p.y + s * .5 - o.hop * s); x.scale(o.d, 1); if (o.dizzy) x.rotate(.4 * Math.sin(t * 9)); drawMini(x, s * .8, TINTS[i], o.step ? t * 14 : 0); x.restore(); if (o.float > .05) x.drawImage(sticker(ART.semsiye), p.x - s * .5, p.y - s * 1.1, s, s); }); else { const p = a; x.save(); x.translate(p.x, p.y + s * .5); drawMini(x, s * .7, TINTS[0], 0); x.restore(); }
    const m = P.man; if (m.h > 30) x.drawImage(sticker(Q.phase === 'won' ? 'robot-sevinc' : Q.phase === 'sorry' ? 'robot-uzgun' : 'robot-merhaba'), m.x - m.h / 2, m.y - m.h, m.h, m.h);
  },
  homewardFront(x, hands) { const { U } = this; x.save(); for (const { l, lost } of hands) if (!lost) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .02, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Düz minik robot: tabanı (0, 0), sağa bakar. Kartta ve sahne açılamayınca.
export function drawMini(x, h, tint, walk = 0) {
  x.save(); x.scale(h / 100, h / 100); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 4; for (const q of [-1, 1]) { x.beginPath(); x.ellipse(q * 13 + Math.sin(walk) * q * 7, -6, 12, 7, 0, 0, TAU); x.fillStyle = '#3b4358'; x.fill(); x.stroke(); } x.beginPath(); x.roundRect(-21, -44, 42, 36, 14); x.fillStyle = tint; x.fill(); x.stroke(); x.beginPath(); x.roundRect(-33, -88, 66, 50, 20); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.beginPath(); x.roundRect(-20, -79, 50, 32, 12); x.fillStyle = '#141a33'; x.fill(); x.fillStyle = '#4df0ff'; for (const q of [-4, 16]) { x.beginPath(); x.ellipse(q, -63, 4.5, 7, 0, 0, TAU); x.fill(); } x.beginPath(); x.moveTo(0, -88); x.lineTo(0, -97); x.stroke(); x.beginPath(); x.arc(0, -99, 5, 0, TAU); x.fillStyle = tint; x.fill(); x.stroke(); x.restore();
}
