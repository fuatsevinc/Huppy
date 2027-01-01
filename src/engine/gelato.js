// Robotun Gizli Dondurması: robot aklından bir dondurma tutar. Külahı doldurup ona verirsin, kalplerle ne kadar yaklaştığını söyler; ipuçlarından sırayı bulursun.
// Dolu kalp: doğru top, doğru yerde. Boş kalp: o top var ama başka katta. Sahne gelato3d.js'tedir; açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik, "Arial Rounded MT Bold", sans-serif', HOLD = .7, GAP = 1.25, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
export const ROUNDS = 3, TASTE = 1.7, LOW = 2;
// Çeşitler: çilek, limon, nane, yaban mersini, çikolata, vanilya. Renkleri kadar üstleri de ayrıdır (çekirdek, parça, damar).
export const TASTES = [['#ff6f9f', '#d63b70'], ['#ffd834', '#dba400'], ['#63dba6', '#2a9a6c'], ['#7d63e0', '#4a33a8'], ['#7a4527', '#4a2410'], ['#fff4da', '#d9c39a']];
// n: kaç top, k: kaç çeşit, twice: aynı top iki kez olabilir, tell: kalpler topların üstünde görünür, warn: eski ipuçlarına uymayan külahta uyarır.
export const RULES = { kolay: { n: 3, k: 4, tries: 8, tell: true, warn: true, stars: [10, 20, 25] }, orta: { n: 4, k: 5, tries: 8, warn: true, stars: [10, 16, 20] }, zor: { n: 4, k: 6, tries: 8, twice: true, stars: [8, 14, 18] }, iki: { n: 4, k: 5, tries: 8, warn: true, stars: [1, 2, 3] } };
GAMES.push({ id: 'gelato', icon: 'gizli-dondurma', art: ['robot-dusun', 'robot-sevinc', 'robot-uzgun'], behind: true, load: root => import('./gelato3d.js').then(m => m.open(root)), modes: Object.keys(RULES).map(id => ({ id, stars: RULES[id].stars })) });
SPRITES.push('gizli-dondurma');

// ---- kurallar
export function invent(L, rnd = Math.random) { const all = Array.from({ length: L.k }, (_, i) => i), out = []; while (out.length < L.n) { const v = all[rnd() * all.length | 0]; if (L.twice) { if (out.filter(o => o === v).length < 2) out.push(v); } else { out.push(v); all.splice(all.indexOf(v), 1); } } return out; }
// Her topun işareti: 2 yerinde, 1 başka katta var, 0 yok.
export function taste(secret, cone) { const marks = cone.map((v, i) => v === secret[i] ? 2 : 0), rest = secret.filter((v, i) => cone[i] !== v); cone.forEach((v, i) => { if (marks[i]) return; const at = rest.indexOf(v); if (at >= 0) { rest.splice(at, 1); marks[i] = 1; } }); return marks; }
export const count = marks => [marks.filter(m => m === 2).length, marks.filter(m => m === 1).length];
// Bu külah robotun aklındaki olabilir mi: eski ipuçlarının hepsi yine aynı çıkmalı.
export const fits = (cone, past, tell) => past.every(p => { const m = taste(cone, p.g); return tell ? m.join() === p.marks.join() : count(m).join() === count(p.marks).join(); });
export function possible(L, past) { const out = [], go = c => { if (c.length === L.n) { if (fits(c, past, L.tell)) out.push(c); return; } for (let v = 0; v < L.k; v++) if (L.twice ? c.filter(o => o === v).length < 2 : !c.includes(v)) go([...c, v]); }; go([]); return out; }

// ---- düz resimler: kapakta, ana sayfa kartında ve sahne açılamayınca
export function drawScoop(x, X, Y, r, k, a = 1) {
  const [c, d] = TASTES[k]; x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(r / 50, r / 50); x.lineJoin = 'round'; x.beginPath(); x.arc(0, -4, 46, Math.PI * .96, TAU + Math.PI * .04); for (let i = 0; i < 6; i++) x.quadraticCurveTo(46 - i * 17 + 2, 36 + i % 2 * 5, 51 - (i + 1) * 17, 22); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); x.fillStyle = x.strokeStyle = d; x.lineWidth = 4; x.lineCap = 'round';
  const at = [[-22, -18], [6, -30], [26, -8], [-6, -4], [12, 12], [-28, 6]]; if (k === 0) for (const [p, q] of at) { x.beginPath(); x.ellipse(p, q, 2.6, 4.4, .5, 0, TAU); x.fill(); } else if (k === 2) { x.fillStyle = '#4a2410'; for (const [p, q] of at) { x.save(); x.translate(p, q); x.rotate(p); x.fillRect(-5, -3, 10, 6); x.restore(); } } else if (k === 1) for (const q of [-20, -2]) { x.beginPath(); x.arc(0, q + 14, 26, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); } else if (k === 3) for (const [p, q] of at) { x.beginPath(); x.arc(p, q, 5.5, 0, TAU); x.fill(); } else if (k === 4) { x.strokeStyle = '#b98355'; for (const q of [-22, -4]) { x.beginPath(); x.moveTo(-24, q); x.bezierCurveTo(-10, q - 12, 8, q + 12, 26, q - 2); x.stroke(); } } else for (const [p, q] of at) { x.beginPath(); x.arc(p, q, 1.8, 0, TAU); x.fill(); }
  x.beginPath(); x.ellipse(-20, -30, 10, 6, -.6, 0, TAU); x.fillStyle = '#ffffffb0'; x.fill(); x.restore();
}
export function drawWaffle(x, X, Y, r, a = 1) { x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(r / 50, r / 50); x.beginPath(); x.moveTo(-44, 0); x.lineTo(44, 0); x.lineTo(5, 112); x.quadraticCurveTo(0, 120, -5, 112); x.closePath(); x.fillStyle = '#f0b25a'; x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.lineJoin = 'round'; x.stroke(); x.save(); x.clip(); x.strokeStyle = '#b8752a'; x.lineWidth = 4; for (let i = -6; i < 8; i++) { x.beginPath(); x.moveTo(i * 20 - 60, 0); x.lineTo(i * 20, 120); x.moveTo(i * 20 + 60, 0); x.lineTo(i * 20, 120); x.stroke(); } x.restore(); x.restore(); }
// full: doğru yerde. Boş kalp yalnızca çizgidir, renkten bağımsız ayırt edilir.
export function drawLove(x, X, Y, z, full) { x.save(); x.translate(X, Y); x.scale(z / 100, z / 100); x.beginPath(); x.moveTo(0, 42); x.bezierCurveTo(-70, -6, -44, -56, -14, -44); x.quadraticCurveTo(-4, -39, 0, -28); x.quadraticCurveTo(4, -39, 14, -44); x.bezierCurveTo(44, -56, 70, -6, 0, 42); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 30; x.stroke(); if (full) { x.strokeStyle = '#fff'; x.lineWidth = 12; x.stroke(); x.fillStyle = '#ff2f55'; x.fill(); } else { x.fillStyle = '#3a2a4a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.stroke(); } x.restore(); }

Object.assign(Game.prototype, {
  gelatoStart(rnd = Math.random) { const L = RULES[this.mode?.id] || RULES.kolay; this.gelato_ = { L, rnd, round: 0, turn: 0, wins: [0, 0], got: [], over: null, stay: null, dwell: 0, press: false, pad: null, t: 0, idle: 0, word: -1, no: 9 }; this.gelatoDeal(); },
  gelatoDeal() { const Q = this.gelato_; Object.assign(Q, { secret: invent(Q.L, Q.rnd), cone: Array(Q.L.n).fill(null), age: Array(Q.L.n).fill(9), past: [], phase: 'sec', pt: 0, idle: 0, hint: null, word: -1, no: 9 }); },
  gelatoDuo() { return this.mode?.id === 'iki'; },
  gelatoPlace() {
    const { U, W, H } = this, L = this.gelato_?.L || RULES.kolay, wide = W > H, slim = H > W * 1.5, N = L.tries; let P;
    if (wide) { const r = Math.min(W * .0245, H * .043), R = Math.min(W * .037, H * .063), b = Math.min(W * .039, H * .072); P = { wide, r, R, b, past: { x: W * .035, y: H * .385, c: W * .57 / N }, now: { x: W * .705, y: H * .535 }, tubs: { x: W * .035, y: H * .765, c: W * .57 / L.k }, man: { x: W * .875, y: H * .86, h: H * .515 }, go: { x: W * .875, y: H * .765, r: H * .07 }, text: { x: W * .305, y: H * .085, z: H * .05, w: W * .37, lines: 2 }, dots: { x: W * .55, y: H * .085, z: H * .034 } }; }
    else { const top = U * (slim ? .61 : .5), end = H - U * (slim ? .3 : .23), A = end - top, r = Math.min(W * .0425, A * .041), R = Math.min(W * .08, A * .063), b = Math.min(W * .066, A * .066), free = Math.max(0, A - 9.5 * r - 7.7 * R - 2.2 * b) / 3, y = top + 9.5 * r + free + 4.8 * R; P = { wide, r, R, b, past: { x: W * .03, y: top + 4.9 * r, c: W * .94 / N }, now: { x: W * .30, y }, tubs: { x: W * .03, y: end - b * 1.1, c: W * .94 / L.k }, man: { x: W * .63, y: y + R * 4.4, h: R * 8.3 }, go: { x: W * .885, y: y + R * 1.1, r: Math.min(W * .085, R * 1.2) }, text: { x: W * .5, y: U * (slim ? .55 : .46), z: U * .047, w: W * .94, lines: 1 }, dots: { x: W * .5, y: U * (slim ? .45 : .385), z: U * .04 } }; }
    return P;
  },
  gelatoTub(k, P) { return { x: P.tubs.x + (k + .5) * P.tubs.c, y: P.tubs.y }; },
  gelatoOld(i, P) { return { x: P.past.x + (i + .5) * P.past.c, y: P.past.y }; },
  gelatoMine() { const Q = this.gelato_; return Q.phase === 'sec'; },
  // Dokunulacak yerler: çeşitler, külahtaki toplar, eski külahlar ve ver düğmesi.
  gelatoSpots() {
    const Q = this.gelato_; if (!Q || !this.gelatoMine()) return []; const P = this.gelatoPlace(), { L } = Q, out = []; for (let k = 0; k < L.k; k++) out.push({ ...this.gelatoTub(k, P), id: 't' + k, r: Math.min(P.b * 1.15, P.tubs.c * .5) }); Q.cone.forEach((v, i) => { if (v !== null) out.push({ x: P.now.x, y: P.now.y - i * P.R * GAP, id: 's' + i, r: P.R * .8 }); });
    Q.past.forEach((p, i) => { const a = this.gelatoOld(i, P); out.push({ x: a.x, y: a.y - (L.n - 1) * P.r * GAP / 2, id: 'p' + i, r: Math.min(P.past.c * .5, P.r * 1.6), tall: (L.n - 1) * P.r * GAP / 2 }); }); out.push({ ...P.go, id: 'go' }); return out;
  },
  gelatoOver(p) { let best = null, d = 1; for (const s of this.gelatoSpots()) { const k = Math.hypot(s.x - p.x, Math.max(0, Math.abs(s.y - p.y) - (s.tall || 0))) / s.r; if (k < d) { d = k; best = s.id; } } return best; },
  gelatoSay(i) { const Q = this.gelato_; Q.word = i; Q.no = 0; },
  gelato(dt, hands) {
    this.stars = this.mode?.stars; if (!this.gelato_) this.gelatoStart(); const Q = this.gelato_; Q.t += dt; Q.no += dt; Q.pt += dt; Q.age = Q.age.map(a => a + dt); if (!hands.some(h => !h.lost)) Q.press = false; if (this.ending > 0 || this.over) return;
    if (Q.phase === 'tat') { Q.past.at(-1).t += dt; if (Q.pt > TASTE) this.gelatoJudge(); return; }
    if (Q.phase !== 'sec') { if (Q.pt > (Q.phase === 'bildi' ? 2.8 : 3.8)) { if (++Q.round >= ROUNDS) this.finish(); else this.gelatoDeal(); } return; }
    Q.idle += dt; this.gelatoKeys(Q); if (Q.phase !== 'sec') return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.gelatoOver(tip) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at) this.gelatoDo(at); } return; }
    // Kamerada aynı yer, parmak oradan ayrılmadan ikinci kez seçilmez.
    if (at !== Q.stay) Q.stay = null; if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (!at || Q.stay === at) return; Q.dwell += dt / (at[0] === 'p' ? HOLD * 1.7 : HOLD); if (Q.dwell >= 1) { Q.dwell = 0; Q.stay = at; this.gelatoDo(at); }
  },
  gelatoDo(id) {
    const Q = this.gelato_, { L } = Q, i = +id.slice(1), free = Q.cone.indexOf(null); Q.idle = 0; Q.hint = null;
    if (id === 'go') { if (free >= 0) { this.gelatoSay(5); this.say('bonk', .5); } else this.gelatoServe(); return; }
    if (id[0] === 's') { Q.cone[i] = null; this.say('tick', .8); return; }
    if (id[0] === 'p') { Q.cone = [...Q.past[i].g]; Q.age = Q.cone.map((_, k) => .3 - k * .06); this.gelatoSay(14); this.say('whoosh', 1.1); return; }
    if (free < 0) { this.gelatoSay(4); this.say('bonk', .5); return; } if (Q.cone.filter(v => v === i).length >= (L.twice ? 2 : 1)) { this.gelatoSay(3); this.say('bonk', .5); return; }
    Q.cone[free] = i; Q.age[free] = 0; this.say('pop', 1 + free * .12); if (Q.cone.includes(null)) return; if (L.warn && !fits(Q.cone, Q.past, L.tell)) this.gelatoSay(11); else Q.no = 9;
  },
  gelatoServe() { const Q = this.gelato_, g = [...Q.cone]; Q.past.push({ g, marks: taste(Q.secret, g), t: 0, who: Q.turn }); Object.assign(Q, { cone: g.map(() => null), phase: 'tat', pt: 0, over: null, pad: null, no: 9 }); this.say('whoosh', .9); },
  gelatoJudge() {
    const Q = this.gelato_, { L } = Q, p = Q.past.at(-1), [a, b] = count(p.marks), P = this.gelatoPlace(), duo = this.gelatoDuo(); p.t = 9; Q.pt = 0;
    if (a === L.n) { const n = duo ? 1 : Math.max(LOW, L.tries + 3 - Q.past.length); Q.phase = 'bildi'; Q.got.push(n); Q.wins[p.who]++; if (duo) this.score = Math.max(...Q.wins); else this.gain(n, P.man.x, P.man.y - P.man.h * .6); this.burst(P.now.x, P.now.y, '#ff6f9f', 16); this.confetti(); this.say('level'); Q.cone = [...Q.secret]; Q.age = Q.cone.map((_, k) => .3 - k * .1); if (duo) Q.turn = 1 - p.who; return; }
    if (duo) Q.turn = 1 - Q.turn; if (Q.past.length >= L.tries) { Q.phase = 'kaldi'; Q.got.push(0); Q.cone = [...Q.secret]; Q.age = Q.cone.map((_, k) => -k * .35); this.say('miss', .7); return; } Q.phase = 'sec'; Q.idle = 0; Q.near = [a, b]; this.gelatoSay(a + b ? 7 : 8); this.say(a + b ? 'star' : 'tick', .6 + .12 * (a * 2 + b));
  },
  // Klavye: oklar en yakın yere gider, boşluk ya da Enter seçer.
  gelatoKeys(Q) {
    const l = this.gelatoPad; if (!l?.length) return; this.gelatoPad = null; for (const a of l) { if (!this.gelatoMine()) return; const S = this.gelatoSpots(), me = S.find(s => s.id === Q.pad); Q.idle = 0; if (!me) { Q.pad = 't0'; continue; } if (!Array.isArray(a)) { this.gelatoDo(Q.pad); continue; }
      let best = null, d = 1e9; for (const s of S) { const x = s.x - me.x, y = s.y - me.y, f = x * a[0] + y * a[1], o = Math.abs(x * a[1]) + Math.abs(y * a[0]); if (s === me || f < 4 || o > f * 2.5) continue; if (f + o * 1.6 < d) { d = f + o * 1.6; best = s; } } if (best) { Q.pad = best.id; this.say('tick', 1.1); } }
  },
  // Kolayda uzun beklenince ipuçlarına uyan bir top parlar.
  gelatoHint() { const Q = this.gelato_; if (!Q.L.tell || Q.phase !== 'sec' || Q.idle < 9 || !Q.cone.includes(null)) return null; if (!Q.hint) { const c = possible(Q.L, Q.past).find(c => Q.cone.every((v, i) => v === null || v === c[i])); Q.hint = { id: c ? 't' + c[Q.cone.indexOf(null)] : 's' + Q.cone.findIndex(v => v !== null) }; } return Q.hint.id; },
  gelatoWord() {
    const Q = this.gelato_, w = T.gelatoWords, duo = this.gelatoDuo(); if (Q.phase === 'tat') return w[6]; if (Q.phase === 'bildi') return w[9]; if (Q.phase === 'kaldi') return w[10]; if (Q.no < (Q.word === 7 ? 4 : 2.6) && Q.word >= 0) return w[Q.word].replace('{n}', Q.near?.[0]).replace('{m}', Q.near?.[1]);
    if (!Q.cone.includes(null)) return w[2]; if (duo) return w[12 + Q.turn]; if (Q.past.length === Q.L.tries - 1) return w[15]; return w[this.touch ? 1 : 0];
  },
  // Ekrandaki bütün toplar ve külahlar: düz çizim de üç boyutlu sahne de bunları kullanır. Verilen külah önce robota, sonra rafa gider.
  gelatoThings(P = this.gelatoPlace()) {
    const Q = this.gelato_, balls = [], cones = []; const stack = (g, x, y, r, old) => { cones.push({ x, y, r, old }); g.forEach((k, i) => { if (k !== null) balls.push({ k, x, y: y - i * r * GAP, r, i, old }); }); };
    Q.past.forEach((p, i) => { const a = this.gelatoOld(i, P); if (p.t >= TASTE) return stack(p.g, a.x, a.y, P.r, i); const m = { x: P.man.x - P.man.h * .17, y: P.man.y - P.man.h * .6 }, r = P.R * .62, u = ease(p.t / .4), v = ease((p.t - 1.15) / .5); stack(p.g, mix(mix(P.now.x, m.x, u), a.x, v), mix(mix(P.now.y, m.y, u), a.y, v) - Math.sin(v * Math.PI) * P.R, mix(mix(P.R, r, u), P.r, v), i); });
    if (Q.phase !== 'tat') { cones.push({ x: P.now.x, y: P.now.y, r: P.R }); Q.cone.forEach((k, i) => { if (k === null || Q.age[i] < 0) return; const t = this.gelatoTub(k, P), u = ease(Q.age[i] / .32), y = P.now.y - i * P.R * GAP; balls.push({ k, i, x: mix(t.x, P.now.x, u), y: mix(t.y, y, u) - Math.sin(u * Math.PI) * P.R * 1.5, r: P.R * mix(.7, 1, u) }); }); } return { balls, cones };
  },

  // ---- çizim
  gelatoDraw(x) {
    const Q = this.gelato_; if (!Q || this.over) return; const { W, H, U } = this, { L } = Q, P = this.gelatoPlace(), t = this.clock, cam = !this.touch, duo = this.gelatoDuo(), all = this.gelatoThings(P), hint = this.gelatoHint(), on = this.gelatoMine() ? Q.over ?? Q.pad : null, full = !Q.cone.includes(null) && Q.phase === 'sec', scene = this.view?.scene?.parlour ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round';
    if (scene) { this.handsBehind?.(x); const now = performance.now(); x.drawImage(scene.render({ Q, P, W, H, all, cam, on, hint, t, dt: Math.min(.1, (now - (this.gelatoLast || now)) / 1000) }), 0, 0, W, H); this.gelatoLast = now; } else this.gelatoFlat(x, { Q, P, all, cam, on, hint, t });
    // Boş katlar: sıradaki kat parlar.
    if (Q.phase === 'sec') { const next = Q.cone.indexOf(null); Q.cone.forEach((v, i) => { if (v !== null) return; x.beginPath(); x.arc(P.now.x, P.now.y - i * P.R * GAP, P.R * .8, 0, TAU); x.setLineDash([P.R * .3, P.R * .25]); x.strokeStyle = INK; x.lineWidth = P.R * .17; x.stroke(); x.strokeStyle = i === next ? '#ffe14d' : '#ffffffb0'; x.lineWidth = P.R * .09; x.stroke(); x.setLineDash([]); }); }
    // Kalpler: kolayda topun üstünde, öbürlerinde külahın altında ikişer ikişer.
    Q.past.forEach((p, i) => { if (p.t < TASTE && Q.phase === 'tat') return; const a = this.gelatoOld(i, P), new_ = i === Q.past.length - 1 ? Q.pt : 9, pop = k => 1 + .6 * Math.max(0, 1 - Math.abs(new_ - .15 - k * .12) * 7), show = k => new_ > k * .12; if (L.tell) p.marks.forEach((m, k) => { if (m && show(k)) drawLove(x, a.x, a.y - k * P.r * GAP - P.r * .05, P.r * .92 * pop(k), m === 2); }); else { const [n, m] = count(p.marks), z = P.r * 1.02; for (let k = 0; k < n + m; k++) if (show(k)) drawLove(x, a.x + (k % 2 - .5) * z * 1.15, a.y + P.r * 3.42 + ((k >> 1) - .5) * z * 1.08, z * pop(k), k < n); if (!(n + m)) { x.beginPath(); x.moveTo(a.x - z * .4, a.y + P.r * 3.42); x.lineTo(a.x + z * .4, a.y + P.r * 3.42); x.strokeStyle = '#fff'; x.lineWidth = z * .2; x.stroke(); } } if (duo) { x.beginPath(); x.arc(a.x, a.y + P.r * 1.3, P.r * .42, 0, TAU); x.fillStyle = p.who ? '#4a7dff' : '#ff8a1f'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = P.r * .1; x.stroke(); } });
    // Seçilen ya da önerilen yer
    for (const s of this.gelatoSpots()) { const sel = s.id === on, tip = s.id === hint; if (!sel && !tip || s.id === 'go') continue; const r = s.r * (tip ? 1.04 + .06 * Math.sin(t * 7) : 1.02); x.beginPath(); if (s.tall) x.roundRect(s.x - r, s.y - s.tall - r, r * 2, s.tall * 2 + r * 2, r); else x.arc(s.x, s.y, r, 0, TAU); x.strokeStyle = INK; x.lineWidth = U * .014; x.stroke(); x.strokeStyle = '#ffe14d'; x.lineWidth = U * .008; x.stroke(); }
    // Ver düğmesi: külah dolunca yeşil yanar.
    if (Q.phase === 'sec') { const g = P.go, r = g.r * (full ? 1 + .05 * Math.sin(t * 6) : .9); x.beginPath(); x.arc(g.x, g.y, r, 0, TAU); x.fillStyle = full ? '#1fc24a' : '#8f8aa8'; x.fill(); x.strokeStyle = on === 'go' ? '#ffe14d' : '#fff'; x.lineWidth = r * .13; x.stroke(); drawWaffle(x, g.x - r * .18, g.y + r * .02, r * .36); drawScoop(x, g.x - r * .18, g.y - r * .18, r * .36, 0); x.beginPath(); x.moveTo(g.x + r * .28, g.y - r * .3); x.lineTo(g.x + r * .6, g.y); x.lineTo(g.x + r * .28, g.y + r * .3); x.strokeStyle = '#fff'; x.lineWidth = r * .14; x.stroke(); }
    if (cam && on && Q.dwell > .05 && Q.dwell < 1) { const s = this.gelatoSpots().find(s => s.id === on); if (s) this.hogsArc(x, s, s.r * 1.02, Q.dwell, s.r); }
    // Kaçıncı dondurma ve iki kişide oyuncuların puanı
    const D = P.dots, z = D.z; if (duo) [0, 1].forEach(w => { const go = Q.turn === w, k = go ? 1.1 : .9, X = D.x + (w ? 1 : -1) * z * 1.7, h = z * 1.7 * k, b = z * 2.7 * k; x.beginPath(); x.roundRect(X - b / 2, D.y - h / 2, b, h, h / 2); x.fillStyle = w ? '#2f5fe0' : '#d9660a'; x.fill(); x.strokeStyle = go ? '#fff' : INK; x.lineWidth = U * .006; x.stroke(); x.font = `800 ${h * .68}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(String(Q.wins[w]), X, D.y + h * .04); });
    else for (let i = 0; i < ROUNDS; i++) { const X = D.x + (i - 1) * z * 1.5, v = Q.got[i]; x.beginPath(); x.arc(X, D.y, z * (i === Q.round ? .56 : .46), 0, TAU); x.fillStyle = v === undefined ? i === Q.round ? '#fff' : '#ffffff60' : v ? '#3ed35c' : '#8f8aa8'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); }
    boardText(x, this.gelatoWord(), P.text, Q.phase === 'bildi' ? '#ffe14d' : Q.no < 2.6 && [3, 4, 5, 11].includes(Q.word) ? '#ffd0d6' : '#fff'); x.restore();
  },
  gelatoFlat(x, { Q, P, all, cam, t }) {
    const { W, H } = this, { L } = Q; if (!cam) { x.fillStyle = '#ffe9d2'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffc9d6'; for (let i = 0; i < 12; i += 2) x.fillRect(W * i / 12, 0, W / 12, H); } this.handsBehind?.(x); const bar = (X, Y, w, h, c) => { x.beginPath(); x.roundRect(X, Y, w, h, h * .25); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = P.r * .14; x.stroke(); }; const m = P.man, z = m.h; x.drawImage(sticker(Q.phase === 'bildi' ? 'robot-sevinc' : Q.phase === 'kaldi' ? 'robot-uzgun' : 'robot-dusun'), m.x - z / 2, m.y - z * .97 - (Q.phase === 'bildi' ? Math.abs(Math.sin(t * 7)) * z * .06 : 0), z, z); bar(P.past.x, P.past.y + P.r * 2.3, P.past.c * L.tries, P.r * 2.25, '#6b4026'); bar(P.tubs.x - P.b * .1, P.tubs.y - P.b * 1.12, P.tubs.c * L.k + P.b * .2, P.b * 2.25, '#dfe6ee');
    for (let k = 0; k < L.k; k++) { const a = this.gelatoTub(k, P); drawScoop(x, a.x, a.y, P.b * .95, k, Q.phase === 'sec' && Q.cone.filter(v => v === k).length >= (L.twice ? 2 : 1) ? .4 : 1); } for (const c of all.cones) drawWaffle(x, c.x, c.y + c.r * .35, c.r); for (const b of all.balls) drawScoop(x, b.x, b.y, b.r, b.k);
  },
  gelatoFront(x, hands) { const { U } = this; x.save(); for (const { l, lost } of hands) if (!lost) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .02, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
