// Dalga Kupası: robotlar sörf tahtasıyla dalgalı kanalda yarışır. Gaz kendiliğindendir; oyuncu sağa sola döner, enerjisi varken turboya basar, rampadan uçar. Kurallar ve sekiz pist net/surge.js içindedir.
// Kupa: her seferinde başka dört pist. Tek pist: seçilen pistte üç tur. Kolay: rakipler yavaş, robot virajı kendi toplar. Online: 12 kişi aynı yarışta, pistler sırayla gelir; bağlantı, adlar ve çağırma snake-arena.js ile ortaktır.
// Çizim surf3d.js içindedir; cihaz onu açamazsa aşağıdaki kuş bakışı çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { boardText } from './checkers.js';
import { actPlace } from './kol.js';
import { KITS } from './snake-arena.js';
import { curled } from './swing.js';
import { apart, go, lay, PRIZE, Regatta, rider, TICK, TRACKS, TURN, where } from '../net/surge.js';
import { fill, T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), FLAT = ['robot-merhaba', 'robot-sevinc'];
export const CUP = 4, TOUR = TRACKS.length, RULES = { klasik: { pace: 1 }, sakin: { pace: .74, soft: true } };   // CUP: kupadaki yarış sayısı. TOUR: online turda kaç yarıştan sonra sonuç ekranı gelir
// Yarışçıların rengi; oyuncunun kendisi hep turkuazdır.
export const TONES = ['#ff5a3c', '#ffb81f', '#8a5cff', '#ff5fa8', '#3fbf5a', '#3f7dff', '#ff8a2b', '#5cc9ff', '#e8d23a', '#c94fd8', '#2fc4a0', '#f2f4ff'], MINE = '#12b9c4';
GAMES.push({ id: 'surf', icon: 'sorf-tahtasi', plain: true, load: root => import('./surf3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], kinds: [{ id: 'kupa' }, ...TRACKS.map(t => ({ id: t.id }))], modes: [{ id: 'klasik', stars: [80, 170, 300] }, { id: 'sakin', how: 'surfCalm', def: { calm: true }, stars: [80, 180, 320] }, { id: 'arena', stars: [60, 200, 450] }] });
SPRITES.push('sorf-tahtasi', 'pil');
KITS.surf = { keep: 'surfKeep', fix: 'surfFix', hear: 'surfHear', see: 'surfSee', free: true, high: true, worn: true };

Object.assign(Game.prototype, {
  surfRules() { return RULES[this.mode?.id] || RULES.klasik; },
  // ---- tek kişilik yarış
  surfStart(at = 0, list) {
    const R = this.surfRules(), one = TRACKS.findIndex(t => t.id === this.kind?.id); list ||= one >= 0 ? [one] : TRACKS.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).slice(0, CUP).map(v => v[1]);
    const F = new Regatta(Math.random() * 1e9 | 0, true, { no: list[at], laps: one >= 0 ? 3 : 2, pace: R.pace, soft: R.soft }), me = F.join({ s: 0 }), grid = F.players.filter(p => p.bot), seat = R.soft ? 1 : 5; me.bot = false; grid.splice(seat, 0, me); grid.forEach((p, i) => Object.assign(p, F.slot(i), { v: 0, lap: 0 }));
    return { F, at, list, T: F.track, me, laps: F.laps, t: 0, end: 0, place: grid.length, riders: F.players, late: 0, places: [] };
  },
  // Dönüş: -1 sol, 1 sağ. Kolda ve tuşlarda yönün kendisi, parmakta, farede ve elde ortadan uzaklık.
  surfSteer(hands) { if (this.arrow?.x || this.arrow?.y) return clamp(this.arrow.x * 1.15, -1, 1); const h = hands.find(h => !h.lost); if (!h) return 0; const d = ((this.touch ? h.l[8].x : h.c.x) - this.W / 2) / (Math.min(this.W, this.H * 1.2) * .28); return Math.abs(d) < .08 ? 0 : clamp(d, -1, 1); },
  // Turbo: düğme, boşluk, basılı fare ya da yumruk. Düğmenin üstündeki parmak yönü değiştirmez.
  surfTurbo(P, hands) {
    const B = actPlace(this); let on = !!this.boost; if (this.touch) hands = hands.filter(h => { if (h.lost || Math.hypot(h.l[8].x - B.x, h.l[8].y - B.y) > B.r * 1.25) return true; on = true; return false; }); else { const h = hands.find(h => !h.lost), k = h ? curled(h.l) : 9; P.fist = P.fist ? k < 1.42 : k < 1.24; on ||= P.fist; } P.turbo = on; return hands;
  },
  surf(dt, hands) {
    this.stars = this.mode?.stars; if (this.mode?.id === 'arena') { this.surge(dt, hands); return; } const Q = this.surf_ ||= this.surfStart(), { F, me } = Q; Q.t += dt; Q.steer = this.surfSteer(this.surfTurbo(Q, hands)); const was = me.got, lap = me.lap; F.steer(me.id, Q.steer * TURN, Q.turbo); const fast = me.fast;
    // Kurallar sabit adımla yürür; aradaki kare, son adımdan bu yana geçen süre kadar ileriden çizilir.
    Q.late = Math.min(.25, Q.late + dt); Q.ev = []; while (Q.late >= 1 / 60) { F.step(1 / 60); Q.ev.push(...me.ev); Q.late -= 1 / 60; } if (me.fast && !fast) this.say('whoosh', .8); this.surfEvents(Q, me, Q.ev); if (me.got > was) { const p = this.surfPoint(me.s, me.x, 1.2 + me.h); this.gain(me.got - was, p.x, p.y); }
    const place = 1 + F.order().indexOf(me); if (place < Q.place && Q.t > 4 && !Q.end) this.chime?.(7, .4); Q.place = me.place || place; Q.phase = 1;
    if (!me.end) { if (me.lap > lap) { this.say('level'); this.banner = { t: me.lap === Q.laps - 1 ? T.surf.last : `${me.lap + 1} / ${Q.laps}`, at: this.clock }; } return; }
    if (!Q.end) this.surfWon(me.place); Q.end += dt; if (Q.end < 4.4) return; Q.places.push(me.place); if (Q.at + 1 < Q.list.length) { const N = this.surf_ = this.surfStart(Q.at + 1, Q.list); N.places = Q.places; this.wait = Math.max(this.wait, 3.2); this.beep = 4; this.banner = { t: this.surfName(N.T), at: this.clock }; } else this.finish();
  },
  surfWon(place) { this.say(place < 4 ? 'cheer' : 'level'); if (place < 4) this.confetti(); this.party = Math.max(this.party || 0, place < 4 ? 2.4 : 1); this.banner = { t: `${place}.`, at: this.clock }; },
  surfName(T_) { return T.versions.surf[T_.id]; },
  surfEvents(Q, me, ev) {
    for (const e of ev) { const p = this.surfPoint(me.s, me.x, .8 + me.h); if (e === 'pil') { Q.chain = (Q.chain || 0) + 1; this.burst(p.x, p.y, '#4dffa0', 7, .5); this.chime?.([0, 2, 4, 7][Q.chain % 4], .4); } else if (e === 'kapi') { this.say('whoosh'); this.burst(p.x, p.y, '#ffcb2e', 12, .7); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); } else if (e === 'rampa') this.say('bounce'); else if (e === 'indi') { this.say('splash'); Q.land = 1; } else if (e === 'tos') this.say('bounce', .5); else { this.say('bonk'); this.shake = e === 'duvar' ? .12 : .2; this.series = 0; } }
  },

  // ---- online yarış. A.phase: 0 başlangıç, 1 yarış, 2 sonuç
  surfKeep(A) { const M = A.me; return M ? { no: A.track?.no, got: A.got || 0, ...(A.phase === 1 && !M.end && { s: M.s, x: M.x, v: M.v, en: M.en }) } : {}; },
  surfHear(A, m) {
    if (m.kind === 'hello') { A.track = lay(m.no); Object.assign(A, { round: m.round, phase: m.phase, laps: m.laps, left: m.left, lap: 0 }); return; } if (m.kind !== 'step') return;
    if (m.round !== A.round) { A.round = m.round; A.track = lay(m.no); A.lap = 0; if (A.me) A.me.fix = true; A.snaps = []; A.races = (A.races || 0) + 1; A.shown = false; A.hail = this.surfName(A.track); } Object.assign(A, { phase: m.phase, laps: m.laps, left: m.left, leftAt: performance.now(), en: m.en, order: m.near });
  },
  // Kendi robotumuz hemen kayar; sunucudaki yeri kısa süre önceki yerimizle karşılaştırılır, arası açıldıysa yavaşça oraya kaydırılır.
  surfFix(A, p) {
    const M = A.me; if (!M || M.fix || A.phase !== 1 && Math.abs(M.s - p.s) > 3) { A.me = { ...rider(A.id, { s: p.s, x: p.x, h: p.h, v: p.v, en: A.en, took: M?.fix ? new Map() : M?.took || new Map() }), y: -p.s, n: p.n, place: p.place, end: p.end ? 1 : 0, state: 'yuru', path: [] }; return; }
    M.n = p.n; M.place = p.place; M.end = p.end ? 1 : 0; if (Math.abs(A.en - M.en) > .12) M.en += (A.en - M.en) * .3; let best = M, far = 1e9; for (const o of [M, ...M.path]) { const d = Math.hypot(o.s - p.s, o.x - p.x); if (d < far) { far = d; best = o; } } const ds = p.s - best.s, dx = p.x - best.x; if (far > 9) { Object.assign(M, { s: p.s, x: p.x, v: p.v, h: p.h, hv: 0, path: [] }); return; } for (const o of [M, ...M.path]) { o.s += ds * .15; o.x += dx * .15; }
  },
  surge(dt, hands) {
    const A = this.arena_ || this.arenaOpen(), Q = this.surgeView(A); A.t += dt; A.seen = performance.now(); if (!A.me || !A.track) return; hands = this.surfTurbo(A, hands); const M = A.me, rest = !!this.arenaRest; Q.steer = rest ? 0 : this.surfSteer(hands); A.turbo &&= !rest && A.phase === 1; if (Math.abs(Q.steer) > .2) A.moved = true;
    A.link.step(dt, Q.steer * TURN, performance.now(), A.turbo); if (A.me !== M) { this.surgeShow(A, Q); return; } const ev = [], fast = M.fast; M.aim = Q.steer; M.turbo = A.turbo; if (A.phase) go(A.track, M, Math.min(dt, .1), false, ev); M.y = -M.s; M.path.unshift({ s: M.s, x: M.x, t: A.t }); while (M.path.length && A.t - M.path.at(-1).t > .6) M.path.pop(); if (M.fast && !fast) { A.boosted = true; this.say('whoosh', .8); } this.surfEvents(Q, M, ev);
    if (A.hail) { this.banner = { t: A.hail, at: this.clock }; A.hail = ''; } const lap = clamp(Math.floor(M.s / A.track.M.len), 0, A.laps - 1); if (lap > A.lap && !M.end) { A.lap = lap; this.say('level'); this.banner = { t: lap === A.laps - 1 ? T.surf.last : `${lap + 1} / ${A.laps}`, at: this.clock }; } M.lap = lap; const s = A.phase ? 0 : Math.ceil(A.left); if (A.phase === 0 && s < 4 && s !== A.beep) this.chime?.(0, .5); else if (A.phase === 1 && A.beep && A.lastPhase === 0) this.say('level'); A.beep = s; A.lastPhase = A.phase;
    if (A.gain) { const p = this.surfPoint(M.s, M.x, 1.2 + M.h); this.gain(A.gain, p.x, p.y); A.gain = 0; } if (M.place && !A.shown) { A.shown = true; this.surfWon(M.place); } this.surgeShow(A, Q); if ((A.races || 0) >= TOUR) this.finish();
  },
  surgeView(A) { return this.surf_?.net ? this.surf_ : this.surf_ = { net: true, T: A.track, me: A.me, laps: 2, t: 0, end: 0, place: 0, riders: [], places: [] }; },
  surgeShow(A, Q) { Object.assign(Q, { T: A.track, me: A.me, laps: A.laps, phase: A.phase, t: A.t, place: A.me.place || A.rank, end: A.me.end ? (Q.end || 0) + .016 : 0, riders: [A.me, ...this.arenaOthers(A).map(p => ({ ...p, s: -p.y, st: p.ang, bump: p.bump ? .3 : 0 }))] }); },
  surfSee(o, up = 0) { const p = this.surfPoint(-o.y, o.x, (up ? 2.5 : 0) + (o.h || 0)); return p; },
  surfReady() {
    if (this.over && !this.arena_) return !!this.surf_?.T; const A = this.arena_ || this.arenaOpen(), Q = this.surgeView(A); if (this.over) { this.arenaShut(A); this.arena_ = null; return !!Q.T; } const now = performance.now(); A.seen = now; if (!A.t && !A.link.field) A.link.step(0, 0, now); if (!A.me || !A.track) return false; if (!Q.T || !A.t) this.surgeShow(A, Q); return true;
  },
  // Üstteki yazının yeri. snakePlace() tek kişilik oyunda sahneyi de kurduğu için burada çağrılmaz.
  surfText() { const { U, W, H } = this, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500; return H > W ? { x: W / 2, y: U * (H > W * 1.5 ? .5 : .42), z: U * .05, w: W * .92, lines: 1 } : { x: W * (tiny ? .35 : .4), y: H * (tiny ? .2 : .12), z: H * .05, w: W * (tiny ? .37 : .42), lines: 2 }; },
  surfFirst(A) { return A.order?.find(p => p.place === 1) || A.order?.[0]; },
  surfWord() {
    const w = T.surf, Q = this.surf_, A = this.arena_; if (this.wait > 0 || this.over) return ''; if (A && Q.net) { const left = Math.ceil(A.left); if (A.phase === 0) return fill(w.start, { n: Math.max(1, left) }); if (A.phase === 2) return this.surfFirst(A) ? fill(w.win, { n: this.arenaName(this.surfFirst(A)) }) : ''; if (Q.me.end) return w.wait; if (left <= 10) return fill(w.left, { n: left }); }
    const t = Q.t; if (Q.at || A?.races || Q.end) return ''; if (t < 6) return this.kol ? w.stick : this.touch ? w.touch : w.hand; if (t < 12) return this.touch ? w.boost : w.fist; return t < 18 ? w.ramp : '';
  },

  // ---- çizim
  surfPoint(s, x, up = 0) { const Q = this.surf_; if (!Q?.T) return { x: this.W / 2, y: this.H / 2 }; const p = where(Q.T.M, s, x); if (this.deep_) return this.view.scene.point(p.x, up, p.z, this.W, this.H); const c = where(Q.T.M, Q.me.s), k = Math.max(this.W, this.H) / 95, dx = p.x - c.x, dz = p.z - c.z, ca = Math.cos(-c.a), sa = Math.sin(-c.a); return { x: this.W / 2 + (dx * ca - dz * sa) * k, y: this.H * .72 + (dx * sa + dz * ca) * k - up * k * .5 }; },
  surfDraw(x, dt = .016) {
    const net = this.mode?.id === 'arena'; if (net && !this.surfReady()) { x.save(); x.fillStyle = '#1488a8'; x.fillRect(0, 0, this.W, this.H); boardText(x, T.arena.wait, this.surfText()); x.restore(); return; } const Q = this.surf_ ||= this.surfStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, over: this.over, A: this.arena_ }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.surfFlat(x, Q); x.restore(); if (this.over) return;
    x.save(); if (net) this.arenaTags(x, Q.riders.filter(p => p !== Q.me && Math.abs(apart(Q.T, p.s, Q.me.s)) < 42), this.snakePlace()); this.surfBoard(x, Q); if (this.touch) this.surfButton(x, Q); const s = this.surfWord(); if (s) { const c = this.arenaPen(x, net && this.arena_.phase === 2 && this.surfFirst(this.arena_)); if (c) boardText(c, s, this.surfText(), '#fff'); } x.restore();
  },
  // Sıra, tur, hız, enerji ve pistin küçük haritası; online'da ilk beş ve oyuncu sayısı. Kamerada solda ayna vardır, harita sağa geçer.
  surfBoard(x, Q) {
    const { W, H, U } = this, A = Q.net ? this.arena_ : null, tall = H > W, r = U * .085, cx = U * .045 + r, cy = U * (tall ? .36 : .34), F = (z, w = 800) => { x.font = `${w} ${z}px Rubik,system-ui,sans-serif`; }, me = Q.me, n = Q.riders.length, lap = clamp(Math.floor(me.s / Q.T.M.len) + 1, 1, Q.laps); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(28,20,48,.78)'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.lineWidth = r * .1; x.strokeStyle = ['#ffcb2e', '#dfe5f2', '#e8a066'][Q.place - 1] || '#8f86b8'; x.stroke(); x.fillStyle = '#fff'; F(r * 1.05); x.fillText(Q.place, cx - r * .14, cy + r * .04); F(r * .42); x.fillStyle = '#c9d4ee'; x.fillText(`/${n}`, cx + r * .5, cy + r * .3);
    F(r * .52, 700); x.fillStyle = 'rgba(28,20,48,.78)'; x.beginPath(); x.roundRect(cx - r, cy + r * 1.15, r * 2, r * .75, r * .3); x.fill(); x.fillStyle = '#fff'; x.fillText(`${lap} / ${Q.laps}`, cx, cy + r * 1.55);
    // Enerji: turbo ne kadar sürebilir. Kamerada ve farede çubuk, dokunmatikte düğmenin halkası.
    const P = Q.T.M.pts, B = Q.box ||= {}; if (B.T !== Q.T) { Object.assign(B, { T: Q.T, a: 1e9, b: -1e9, c: 1e9, d: -1e9 }); for (const p of P) { B.a = Math.min(B.a, p.x); B.b = Math.max(B.b, p.x); B.c = Math.min(B.c, p.z); B.d = Math.max(B.d, p.z); } } const m = U * (tall ? .24 : .21), k = m / Math.max(B.b - B.a, B.d - B.c), side = tall && !this.kol || !this.touch, X = (side || W > H ? W - U * .05 - (B.b - B.a) * k : U * .05) - B.a * k, Z = (W > H || side ? U * .30 : cy + r * 2.4) - B.c * k; x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => { if (i % 4 === 0) x.lineTo(X + p.x * k, Z + p.z * k); }); x.closePath(); x.strokeStyle = 'rgba(28,20,48,.6)'; x.lineWidth = U * .018; x.stroke(); x.strokeStyle = '#7fe6f5'; x.lineWidth = U * .010; x.stroke(); { const p = where(Q.T.M, 0); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + p.x * k, Z + p.z * k, U * .008, 0, TAU); x.fill(); }
    for (const o of [...Q.riders].sort((a, b) => (a === me) - (b === me))) { const p = where(Q.T.M, o.s); x.fillStyle = o === me ? MINE : TONES[o.id % 12]; x.strokeStyle = INK; x.lineWidth = U * .003; x.beginPath(); x.arc(X + p.x * k, Z + p.z * k, U * (o === me ? .0135 : .009), 0, TAU); x.fill(); x.stroke(); }
    if (this.touch) { const B = actPlace(this); F(U * .034); x.textAlign = 'center'; x.lineWidth = U * .008; x.strokeStyle = INK; const v = `${Math.round(me.v * 3)} km/h`; x.strokeText(v, B.x, B.y - B.r * 1.38); x.fillStyle = '#fff'; x.fillText(v, B.x, B.y - B.r * 1.38); } else { const w = U * .34, h = U * .032, bx = W - U * .05 - w, by = H - U * .075; x.fillStyle = 'rgba(28,20,48,.78)'; x.beginPath(); x.roundRect(bx - h * .3, by - h * .3, w + h * .6, h * 1.6, h * .5); x.fill(); for (let i = 0; i < 10; i++) { x.fillStyle = i < me.en * 10 - .05 ? me.fast ? '#ff7a1c' : '#ffcb2e' : 'rgba(255,255,255,.18)'; x.fillRect(bx + i * w / 10, by, w / 10 - h * .18, h); } F(U * .034); x.textAlign = 'right'; x.lineWidth = U * .008; x.strokeStyle = INK; const v = `${Math.round(me.v * 3)} km/h`; x.strokeText(v, bx + w, by - U * .04); x.fillStyle = '#fff'; x.fillText(v, bx + w, by - U * .04); }
    if (!A) return; const z = U * .028, L = (A.order || []).slice(0, tall ? 3 : 5), wide = z * 7.6, tx = cx + r + U * .03, ty = cy - r; if (!L.some(p => p.id === A.id)) { const p = (A.order || []).find(p => p.id === A.id); if (p) L.push(p); } x.fillStyle = '#0d0a1699'; x.beginPath(); x.roundRect(tx, ty, wide, L.length * z * 1.4 + z * .6, z * .6); x.fill(); F(z * .92, 700);
    L.forEach((p, i) => { const y = ty + z * .3 + z * 1.4 * (i + .5), mine = p.id === A.id; x.fillStyle = mine ? MINE : TONES[p.id % 12]; x.beginPath(); x.arc(tx + z * 1.9, y, z * .34, 0, TAU); x.fill(); x.fillStyle = mine ? '#ffcb2e' : p.bot ? '#c9d4ee' : '#fff'; x.textAlign = 'right'; x.fillText(A.order.indexOf(p) + 1, tx + z * 1.2, y); x.textAlign = 'left'; const s = this.arenaName(p), w = x.measureText(s).width, most = wide - z * 3; x.save(); x.translate(tx + z * 2.5, y); if (w > most) x.scale(most / w, 1); this.arenaPen(x, p)?.fillText(s, 0, 0); x.restore(); });
    A.panel = { x: tx + wide + z, y: ty + L.length * z * 1.4 + z * 3, top: ty - z }; const w = T.arena, lines = A.link.online ? [fill(w.people, { n: A.people }), ...(A.total > A.people ? [fill(w.bots, { n: A.total - A.people })] : [])] : [w.offline]; x.lineJoin = 'round'; x.lineWidth = z * .25; x.strokeStyle = INK; x.textAlign = 'left'; lines.forEach((l, i) => { const m = x.measureText(l).width, most = Math.max(wide, U * .42); x.save(); x.translate(tx, ty + L.length * z * 1.4 + z * (1.3 + i * 1.15)); if (m > most) x.scale(most / m, 1); x.strokeText(l, 0, 0); x.fillStyle = i ? '#c9d4ee' : '#fff'; x.fillText(l, 0, 0); x.restore(); });
  },
  surfButton(x, Q) {
    const B = actPlace(this), me = Q.me, can = me.en > .02, r = B.r * (me.fast ? .93 : 1), z = r * .36; x.save(); x.globalAlpha *= can ? .95 : .5; x.fillStyle = me.fast ? '#ff7a1c' : '#7a2cff'; x.beginPath(); x.arc(B.x, B.y, r, 0, TAU); x.fill(); x.lineWidth = r * .15; x.strokeStyle = 'rgba(28,20,48,.75)'; x.stroke(); x.strokeStyle = '#ffcb2e'; x.lineCap = 'round'; if (can) { x.beginPath(); x.arc(B.x, B.y, r, -TAU / 4, -TAU / 4 + TAU * me.en); x.stroke(); }
    x.fillStyle = '#ffcb2e'; x.beginPath(); for (const [i, [a, b]] of [[.12, -.72], [-.34, .06], [-.04, .06], [-.14, .5], [.34, -.2], [.04, -.2]].entries()) x[i ? 'lineTo' : 'moveTo'](B.x + a * r, B.y + b * r - r * .02); x.closePath(); x.fill(); x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .3; x.strokeStyle = INK; x.strokeText('Turbo', B.x, B.y + r * .62); x.fillStyle = '#fff'; x.fillText('Turbo', B.x, B.y + r * .62); x.restore();
  },
  surfFlat(x, Q) {
    const { W, H } = this, s = Math.max(W, H) / 95, { T: D } = Q, me = Q.me, at = (d, u) => this.surfPoint(me.s + d, u); x.globalAlpha = this.touch ? 1 : .75; x.fillStyle = '#e9cf9a'; x.fillRect(0, 0, W, H); const band = (w, c) => { x.beginPath(); for (let d = -45; d <= 95; d += 2.5) { const p = at(d, -w); x.lineTo(p.x, p.y); } for (let d = 95; d >= -45; d -= 2.5) { const p = at(d, w); x.lineTo(p.x, p.y); } x.fillStyle = c; x.fill(); }; band(D.half + .8, '#ffffff'); band(D.half, '#1fa9c6'); x.globalAlpha = 1;
    const near = o => { const d = apart(D, o.s, me.s); return Math.abs(d) < 90 ? d : null; }, dot = (o, r, c) => { const d = near(o); if (d === null) return; const p = at(d, o.x); x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, r * s, 0, TAU); x.fill(); }; for (const o of D.gates) dot(o, 2.2, '#ff9d1c'); for (const o of D.ramps) dot(o, 2.4, '#ffe27a'); for (const o of D.buoys) dot(o, 1, '#e5484d'); D.pils.forEach((o, i) => { const d = me.took.get(i) > me.t ? null : near(o); if (d === null) return; const p = at(d, o.x), k = s * 1.7; if (hasSprite('pil')) x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); });
    for (const c of [...Q.riders].sort((a, b) => (a === me) - (b === me))) { const d = near(c); if (d === null) continue; const p = at(d, c.x); x.save(); x.translate(p.x, p.y); x.rotate(where(D.M, c.s).a - where(D.M, me.s).a + c.st * .4); x.fillStyle = c === me ? MINE : TONES[c.id % 12]; x.strokeStyle = INK; x.lineWidth = s * .12; x.beginPath(); x.ellipse(0, 0, s * .8, s * 1.7, 0, 0, TAU); x.fill(); x.stroke(); if (c === me && hasSprite('robot-merhaba')) x.drawImage(sprite('robot-merhaba'), -s * 1.1, -s * 1.3, s * 2.2, s * 2.2); x.restore(); }
  },
});
export { PRIZE, TICK };
