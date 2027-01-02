// Robot Konvoyu: maskot parmağın peşinden gider, bulduğu küçük robotlar arkasına dizilir. Konvoy uzadıkça kendi kuyruğuna çarpmamak zorlaşır.
import { boardText } from './checkers.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './rooms.js';
import './snake-arena.js';
import { PAGE, TRIP_STARS, tripLoad } from './snake-trip.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
export const MINIS = ['#ff4d5e', '#ff9a1f', '#ffd21f', '#3fc95a', '#1fc4c9', '#3a8bff', '#9a5bff', '#ff6fbf'];
// goal: kaç robotta konvoy tamam olur. v0, dv, top: hız (ekranın kısa kenarı / saniye), her robotta artışı ve en çoğu. crash: çarpınca can gider. every: kaç robotta bir yeni kutular gelir.
export const CONVOY = { sakin: { goal: 20, v0: .24, dv: .002, top: .28, turn: 5.5 }, klasik: { goal: 40, v0: .28, dv: .005, top: .46, turn: 5, crash: true }, engelli: { goal: 40, v0: .27, dv: .004, top: .4, turn: 5, crash: true, every: 6 } };
const STARS = { sakin: [6, 12, 20], klasik: [10, 20, 34], engelli: [8, 18, 30] };
// Kutuların yerleri, alanın eni ve boyu 1 sayılarak. Alanın ortası hep boştur: robot oradan başlar.
export const CRATES = [[], [[.25, .3], [.75, .7]], [[.2, .5], [.8, .5], [.5, .16]], [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], [[.18, .35], [.18, .65], [.82, .35], [.82, .65], [.5, .14]], [[.33, .2], [.67, .2], [.33, .8], [.67, .8], [.12, .5], [.88, .5]], [[.2, .2], [.3, .2], [.7, .8], [.8, .8], [.8, .3], [.2, .7]]];
GAMES.push({ id: 'snake', icon: 'konvoy', art: ['robot-merhaba', 'robot-tamam', 'robot-sevinc', 'robot-uzgun', 'yıldız'], behind: true, load: async root => { const [m, a] = await Promise.all([import('./snake3d.js'), import('./snake-arena3d.js')]), s = await m.open(root); s.arena = () => s.big ||= a.open(s); return s; }, modes: [...Object.entries(CONVOY).map(([id, r]) => ({ id, stars: STARS[id], def: r.crash ? { lives: 3 } : {} })).toSpliced(1, 0, { id: 'yolculuk', stars: TRIP_STARS, def: { lives: 3 } }), { id: 'arena', stars: [15, 40, 80], def: { lives: 3 } }] });   // arena: çevrimiçi alan, kuralları snake-arena.js ve net/field.js içinde
SPRITES.push('konvoy');

Object.assign(Game.prototype, {
  snakePlace() {
    const { U, W, H, touch } = this, tall = H > W, slim = H > W * 1.5, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, top = tall ? U * (slim ? .6 : .5) : H * (tiny ? .33 : .22), end = tall ? H - U * (slim ? .3 : .24) : H * (touch ? .965 : .885), x = W * .02;
    const P = { x, y: top, w: W * .96, h: end - top, r: U * .034, box: U * .075, tiny, low: touch ? 1 : clamp((H - U * .45 - top) / (end - top), .3, 1), text: tall ? { x: W / 2, y: U * (slim ? .5 : .42), z: U * .05, w: W * .92, lines: 1 } : { x: W * (tiny ? .35 : .4), y: H * (tiny ? .2 : .12), z: H * .05, w: W * (tiny ? .37 : .42), lines: 2 } };
    const scene = this.mode.id !== 'arena' && this.view?.scene; if (scene) { scene.build(P, W, H, !!touch, this.mode.id); P.low = scene.near; } return P;
  },
  // Üç boyutlu sahne açıksa düz alandaki yer ekranda başka yere düşer; sahne yoksa ikisi aynıdır.
  snakeSee(o, up = 1) { const s = this.view?.scene; return s ? s.see(o, up) : o; },
  snakeAt(o, P = this.snakePlace()) { return { x: P.x + o.u * P.w, y: P.y + o.v * P.h }; },
  snakeSpots() { if (this.mode.id === 'arena') return []; const S = this.snake_, P = S && this.snakePlace(); return S && !S.end && S.phase !== 'harita' ? (S.trip ? this.tripSpots(P) : S.food.map(f => this.snakeAt(f, P))).map(p => this.snakeSee(p)) : []; },
  snakeRule() { return this.snake_?.trip || CONVOY[this.mode.id]; },
  // Kuyruktaki k. robotun yeri; iz o kadar uzamadıysa null.
  snakeCar(k, P = this.snakePlace()) {
    const S = this.snake_, T = S.trail; let need = (k + 1) * P.r * 2.05 + P.r * .5, a = S.head; for (const b of T) { const d = b.hop ? 0 : D(a, b); if (d && d >= need) { const f = need / d; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, a: Math.atan2(a.y - b.y, a.x - b.x) }; } need -= d; a = b; } return null;
  },
  snakeCars(P = this.snakePlace()) { const out = []; for (let k = 0; k < this.snake_.cars.length; k++) { const c = this.snakeCar(k, P); if (!c) break; out.push(c); } return out; },
  // Boş bir yer: robota, kuyruğa, kutulara ve öteki yiyeceklere uzak. Telefonda sağdaki düğmelerin altına da bir şey konmaz.
  snakeFree(P = this.snakePlace()) {
    const S = this.snake_, cars = this.snakeCars(P); let best = null, far = -1;
    for (let i = 0; i < 40; i++) { const m = this.mode.id === 'sakin' ? 0 : .05, o = { u: .06 + m + Math.random() * (.88 - m * 2), v: .1 + m + Math.random() * (P.low - .18 - m * 2) }, p = this.snakeAt(o, P); if (P.tiny && this.W > this.H && o.u > .7 && (o.v < .24 || o.u > .84 && o.v > .6)) continue; if (this.view?.scene) { const s = this.view.scene.seeFrom(p), e = this.U * (P.tiny ? .3 : .2); if (s.x < this.U * .08 || s.x > this.W - this.U * .08 || s.x > this.W - e && (s.y < e || s.y > this.H - e * .8)) continue; } const d = Math.min(D(p, S.head) * .6, ...cars.map(c => D(c, p)), ...S.food.map(f => D(this.snakeAt(f, P), p)), ...S.crates.map(c => D(this.snakeAt(c, P), p) - P.box), S.trip ? this.tripRoom(p, P) : 1e9); if (d > far) { far = d; best = o; } if (d > P.r * 4) break; } return best || { u: .3, v: .3 };
  },
  // Robot ortaya döner; kuyruğu, o yürüdükçe arkasından yeniden dizilir.
  snakeStart(P = this.snakePlace()) { const S = this.snake_; S.head = this.snakeAt({ u: .5, v: Math.min(.5, P.low * .8) }, P); S.trail = [{ ...S.head }]; S.ang = -Math.PI / 2; S.aim = null; S.go = false; S.v = 0; S.phase = 'yuru'; S.t = 0; S.safe = S.trip ? 1.5 : 0; },
  snakeFood() { const S = this.snake_, o = this.snakeFree(); S.food.push({ ...o, c: S.made++ % MINIS.length, age: 0 }); },
  snakeDeal() { this.snake_ = { cars: [], food: [], crates: [], got: 0, made: 0, map: 0, run: 0, why: 0, t: 0, happy: 9, fresh: 9, end: 0, star: null }; if (this.mode.id === 'yolculuk') { const S = this.snake_; S.reach = tripLoad(); const n = S.reach.length - 1; S.page = n / PAGE | 0; this.score = S.reach[n]; this.tripDeal(n); if (n) S.phase = 'harita'; return; } this.snakeStart(); this.snakeFood(); this.snakeFood(); },
  snakeCrates() { const S = this.snake_, P = this.snakePlace(); S.map = Math.min(CRATES.length - 1, S.map + 1); S.fresh = 0; S.crates = CRATES[S.map].map(([u, v]) => ({ u, v, age: 0 })); S.food = S.food.filter(f => S.crates.every(c => D(this.snakeAt(c, P), this.snakeAt(f, P)) > P.box + P.r * 1.5)); while (S.food.length < 2) this.snakeFood(); this.say('level', .5); },
  snakeCrash(why) { const S = this.snake_; if (S.safe > 0) return; if (S.shield) { this.tripSaved(); return; } S.phase = 'carpti'; S.why = why; S.t = 0; S.run = 0; this.shake = .3; const at = this.snakeSee(S.head); this.burst(at.x, at.y, '#ffd21f', 18); this.lose(1.2); },
  snakeEat(i, P) {
    const S = this.snake_, R = this.snakeRule(), f = S.food[i], p = this.snakeSee(this.snakeAt(f, P)); S.food.splice(i, 1); S.cars.push(f.c); S.got++; S.run++; S.happy = 0; this.series = S.run; this.bestSeries = Math.max(this.bestSeries, S.run); this.gain(1, p.x, p.y); this.burst(p.x, p.y, MINIS[f.c], 12); this.chime([0, 2, 4, 7, 9, 12][(S.got - 1) % 6], .7);
    if (S.trip) { if (S.got >= R.goal) { this.tripFull(); return; } if (S.got + S.food.length < R.goal) this.snakeFood(); if (S.got % 5 === 0) S.star = { ...this.snakeFree(P), left: 9 }; if (S.got === 3 && S.n > 2) S.gift = { ...this.snakeFree(P), left: 14 }; return; }
    if (S.got >= R.goal) { S.end = .001; S.star = null; this.confetti(); this.say('star'); return; }
    this.snakeFood(); if (R.every && S.got % R.every === 0) this.snakeCrates(); if (S.got % 7 === 0) S.star = { ...this.snakeFree(P), left: 9 };
  },
  // Parmağın gösterdiği yer. Dokunarak oynarken parmak kalksa da robot oraya varana kadar gider. Parmak alanın dışına taşarsa en yakın iç nokta sayılır, robot duvara sürülmez.
  snakeAim(hands, P) {
    const S = this.snake_, seen = hands.filter(h => !h.lost).map(h => this.view?.scene ? this.view.scene.aim(h.l[8]) : h.l[8]).sort((a, b) => D(a, S.aim || S.head) - D(b, S.aim || S.head))[0];
    if (this.arrow?.x || this.arrow?.y) { S.aim = { x: S.head.x + this.arrow.x * P.r * 30, y: S.head.y + this.arrow.y * P.r * 30, key: true }; return true; }
    if (S.aim?.key) S.aim = null; if (seen) { const m = P.r * 5, out = seen.x < P.x || seen.x > P.x + P.w || seen.y < P.y || seen.y > P.y + P.h; S.aim = out ? { x: clamp(seen.x, P.x + m, P.x + P.w - m), y: clamp(seen.y, P.y + m, P.y + P.h - m) } : { x: seen.x, y: seen.y }; } else if (!this.touch) S.aim = null; return !!seen;
  },
  snake(dt, hands) {
    if (this.mode.id === 'arena') { this.arena(dt, hands); return; } this.stars = this.mode.stars; if (!this.snake_) this.snakeDeal(); const S = this.snake_, R = this.snakeRule(), P = this.snakePlace(), calm = !R.crash; if (S.W && (S.W !== this.W || S.H !== this.H) && S.phase !== 'harita') this.snakeStart(P); S.W = this.W; S.H = this.H; S.t += dt; S.happy += dt; S.fresh += dt;
    for (const f of S.food) f.age += dt; for (const c of S.crates) { c.age += dt; if (c.age > 1.9 && c.age < 2.1 && D(this.snakeAt(c, P), S.head) < P.box + P.r) c.age = 1.9; } if (S.star && (S.star.left -= dt) <= 0) S.star = null;
    if (S.trip && this.tripStep(dt, hands, P)) return; if (S.end) { S.end += dt; if (S.end > 2.6) this.finish(); return; } if (S.phase === 'carpti') { if (S.t > 1.2 && this.lives > 0) { S.cars.length = Math.ceil(S.cars.length / 2); this.snakeStart(P); } return; }
    // Robot yola parmak gösterilince çıkar. Kamerada el kaybolursa yavaşlayıp durur, çocuk görmeden duvara gitmez.
    const seen = this.snakeAim(hands, P), h = S.head, far = S.aim ? D(S.aim, h) : 0; if (!S.go) { if (S.aim && far > P.r * 1.6) { S.go = true; S.ang = Math.atan2(S.aim.y - h.y, S.aim.x - h.x); } else return; }
    if (S.aim && !S.aim.key && this.touch && !seen && far < P.r) S.aim = null; const rest = !seen && !this.touch || calm && (S.aim ? far < P.r * 1.1 : true), want = rest ? 0 : Math.min(R.top, R.v0 + R.dv * S.got) * this.U * (S.trip && this.tripSandy(h, P) ? .5 : 1); S.v += (want - S.v) * (1 - Math.exp(-dt * 7)); if (S.v < this.U * .01) return;
    const grip = R.turn * (S.trip && this.tripIcy(h, P) ? .45 : 1); if (S.aim && far > P.r * .8) S.ang += clamp(wrap(Math.atan2(S.aim.y - h.y, S.aim.x - h.x) - S.ang), -grip * dt, grip * dt); h.x += Math.cos(S.ang) * S.v * dt; h.y += Math.sin(S.ang) * S.v * dt; const wind = S.trip && this.tripWind(); if (wind) h.x += wind.x * wind.k * this.U * .09 * dt;
    const x0 = P.x + P.r, x1 = P.x + P.w - P.r, y0 = P.y + P.r, y1 = P.y + P.h - P.r, out = h.x < x0 || h.x > x1 || h.y < y0 || h.y > y1; if (out) { h.x = clamp(h.x, x0, x1); h.y = clamp(h.y, y0, y1); }
    if (D(h, S.trail[0]) > P.r * .3) { S.trail.unshift({ ...h }); const most = Math.ceil((S.cars.length + 3) * 2.05 / .3) + 4; if (S.trail.length > most + 6) S.trail.length = most + 6; }
    const bump = S.trip ? this.tripHit(P, h) : 0; if (bump && !(S.safe > 0)) { this.snakeCrash(bump); return; } if (out && !calm && !(S.safe > 0)) { this.snakeCrash(3); return; } if (!calm && !(S.safe > 0) && this.snakeCars(P).some((c, k) => k > 3 && D(c, h) < P.r * 1.3)) { this.snakeCrash(4); return; }
    // Yeni gelen kutu önce yanıp söner, sonra sertleşir.
    if (!(S.safe > 0) && S.crates.some(c => { const q = this.snakeAt(c, P), b = P.box * .5; return c.age > 2 && Math.hypot(Math.max(0, Math.abs(q.x - h.x) - b), Math.max(0, Math.abs(q.y - h.y) - b)) < P.r * .7; })) { this.snakeCrash(5); return; }
    if (S.star) { const p = this.snakeAt(S.star, P); if (D(p, h) < P.r * 2.6) { const e = this.snakeSee(p); S.star = null; S.happy = 0; this.gain(3, e.x, e.y); this.burst(e.x, e.y, '#ffcb2e', 16); this.say('catch'); } }
    const i = S.food.findIndex(f => D(this.snakeAt(f, P), h) < P.r * 2.4); if (i >= 0) this.snakeEat(i, P);
  },
  snakeWord() { const S = this.snake_, w = T.snakeWords; if (S.trip) return this.tripWord(); if (S.end) return w[6]; if (S.phase === 'carpti') return w[S.why]; if (S.fresh < 2.2) return w[7]; if (S.got < 2) return w[this.touch ? 1 : 0]; return this.mode.id === 'sakin' ? w[8] : w[2]; },

  // ---- çizim
  snakeDraw(x) {
    if (this.mode.id === 'arena') { this.arenaDraw(x); return; } const S = this.snake_; if (!S || this.over) return; const { U, W, H } = this, P = this.snakePlace(), t = this.clock, cam = !this.touch, { r } = P, hurt = S.phase === 'carpti', cars = this.snakeCars(P), h = S.head;
    const scene = this.view?.scene; if (scene) {
      const now = performance.now(), art = scene.render({ g: this, S, cars, t, dt: Math.min(.1, (now - (this.snakeLast || now)) / 1000), hurt }); this.snakeLast = now; x.save(); x.drawImage(art, 0, 0, W, H); if (cam) { x.globalAlpha *= .55; this.handsBehind?.(x); x.globalAlpha = 1; this.wildMirror?.(x); }
      // Ekranın dışında kalan robotu kenardaki ok gösterir.
      if (!hurt && !S.end) for (const f of S.key ? [{ ...S.key, c: 2 }] : S.open ? [{ gate: true, c: 3 }] : S.food) { const p = this.snakeSee(f.gate ? this.tripGate(P) : this.snakeAt(f, P)), e = U * .06, X = clamp(p.x, e, W - e); if (X === p.x) continue; const k = p.x < X ? -1 : 1, z = U * (.026 + .004 * Math.sin(t * 7)); x.save(); x.translate(X, clamp(p.y, H * .3, H * .78)); x.scale(k, 1); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z * .7, -z); x.lineTo(-z * .7, z); x.closePath(); x.lineWidth = z * .5; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = MINIS[f.c]; x.fill(); x.restore(); }
      if (S.phase === 'harita') this.tripMap(x); boardText(x, this.snakeWord(), P.text, hurt ? '#ffd0d6' : '#fff'); x.restore(); return;
    }
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f7f8f'); g.addColorStop(1, '#17456f'); x.fillStyle = g; x.fillRect(0, 0, W, H); } this.handsBehind?.(x);   // gerçek el konvoyun arkasında kalır
    x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, r); x.fillStyle = cam ? '#b9f0c459' : '#b9f0c4'; x.fill(); x.save(); x.clip(); const n = Math.max(6, Math.round(P.w / (U * .1))), q = P.w / n; x.fillStyle = cam ? '#8fdca240' : '#a3e6b1'; for (let j = 0; j * q < P.h; j++) for (let i = j % 2; i < n; i += 2) x.fillRect(P.x + i * q, P.y + j * q, q, q); x.restore();
    x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, r); x.strokeStyle = INK; x.lineWidth = r * .55; x.stroke(); x.strokeStyle = hurt && S.why === 3 ? '#ff4d5e' : this.mode.id === 'sakin' ? '#3ed38a' : '#ffb01f'; x.lineWidth = r * .32; x.stroke();
    if (S.trip) this.tripFlat(x, P);
    for (const c of S.crates) { const p = this.snakeAt(c, P), soft = c.age < 2; x.save(); x.globalAlpha *= soft ? .35 + .25 * Math.sin(t * 12) : 1; drawCrate(x, p.x, p.y, P.box, hurt && S.why === 5); x.restore(); }
    for (const f of S.food) { const p = this.snakeAt(f, P), k = Math.min(1, f.age * 4), hop = Math.abs(Math.sin(t * 3 + f.c)) * r * .35; x.beginPath(); x.arc(p.x, p.y, r * (2 + .15 * Math.sin(t * 5)), 0, TAU); x.fillStyle = '#ffffff70'; x.fill(); drawMini(x, p.x, p.y - hop, r * 1.12 * k, MINIS[f.c], { t: t + f.c, wave: true }); }
    if (S.star) { const p = this.snakeAt(S.star, P), z = r * 4.4 * (1 + .08 * Math.sin(t * 6)); if (S.star.left > 2.5 || Math.sin(t * 16) > -.3) x.drawImage(sticker('yıldız'), p.x - z / 2, p.y - z / 2, z, z); }
    // Parmağın gösterdiği yere giden noktalı yol.
    if (S.aim && !S.aim.key && !S.end && !hurt) { x.beginPath(); x.moveTo(h.x, h.y); x.lineTo(S.aim.x, S.aim.y); x.setLineDash([r * .1, r * .9]); x.strokeStyle = '#ffffffc0'; x.lineWidth = r * .32; x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(S.aim.x, S.aim.y, r * .8, 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .22; x.stroke(); }
    // Bağlantı kablosu, sonra sondan başa küçük robotlar, en üstte maskot.
    if (cars.length) { x.beginPath(); x.moveTo(h.x, h.y); for (const c of cars) x.lineTo(c.x, c.y); x.strokeStyle = INK; x.lineWidth = r * .62; x.stroke(); x.strokeStyle = '#5ff4ff'; x.lineWidth = r * .26; x.stroke(); }
    for (let k = cars.length; --k >= 0;) { const c = cars[k], wob = S.end ? -Math.abs(Math.sin(S.end * 9 - k * .5)) * r : hurt ? Math.sin(S.t * 40 + k) * r * .12 : Math.sin(t * 9 - k * .9) * r * .08; drawMini(x, c.x, c.y + wob, r * (S.happy < .06 * (k + 3) && S.happy > .06 * k ? 1.25 : 1), MINIS[S.cars[k]], { t: t + k, a: c.a, hurt }); }
    const z = r * 5; x.beginPath(); x.ellipse(h.x, h.y + r * 1.3, r * 1.3, r * .45, 0, 0, TAU); x.fillStyle = '#1c143050'; x.fill(); this.roomsBot(x, hurt ? 'robot-uzgun' : S.end || S.happy < .7 ? 'robot-sevinc' : S.go ? 'robot-tamam' : 'robot-merhaba', h.x, h.y - r * .7, z, { t, seed: 1, tilt: hurt ? Math.sin(S.t * 30) * .15 : S.go ? Math.cos(S.ang) * .22 * Math.min(1, S.v / (U * .2)) : 0, jump: S.end ? Math.abs(Math.sin(t * 8)) * .15 : 0 }); if (S.phase === 'harita') this.tripMap(x);
    boardText(x, this.snakeWord(), P.text, hurt ? '#ffd0d6' : '#fff'); x.restore();
  },
});
// Küçük robot: yuvarlak renkli baş, siyah ekran yüz, turkuaz gözler, anten. a: baktığı yön.
export function drawMini(x, X, Y, r, color, { t = 0, a = null, wave = false, hurt = false } = {}) {
  if (r <= 0) return; const lx = a == null ? 0 : Math.cos(a) * r * .16, ly = a == null ? 0 : Math.sin(a) * r * .12, ink = r * .16, shut = t % 3.2 < .12, fin = f => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = ink; x.stroke(); }; x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round';
  x.beginPath(); x.moveTo(0, -r * .8); x.lineTo(0, -r * 1.35); x.strokeStyle = INK; x.lineWidth = r * .2; x.stroke(); x.beginPath(); x.arc(0, -r * 1.42, r * .2, 0, TAU); fin('#5ff4ff');
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * r * 1.02, wave && s > 0 ? -r * (.35 + .25 * Math.sin(t * 9)) : r * .05, r * .24, r * .34, 0, 0, TAU); fin('#fff'); } x.beginPath(); x.arc(0, 0, r, 0, TAU); fin(color); x.beginPath(); x.ellipse(-r * .3, -r * .62, r * .34, r * .16, -.4, 0, TAU); x.fillStyle = '#ffffff90'; x.fill();
  x.beginPath(); x.roundRect(-r * .68 + lx, -r * .36 + ly, r * 1.36, r * .86, r * .36); x.fillStyle = '#171232'; x.fill(); x.fillStyle = x.strokeStyle = '#5ff4ff'; x.lineWidth = r * .13;
  for (const s of [-1, 1]) { const u = s * r * .3 + lx * 1.6, v = r * .02 + ly * 1.4; x.beginPath(); if (hurt) { x.moveTo(u - r * .1, v - r * .1); x.lineTo(u + r * .1, v + r * .1); x.moveTo(u + r * .1, v - r * .1); x.lineTo(u - r * .1, v + r * .1); x.stroke(); } else { x.ellipse(u, v, r * .13, r * (shut ? .03 : .18), 0, 0, TAU); x.fill(); } }
  if (!hurt) { x.beginPath(); x.arc(lx * 1.4, r * .18 + ly * 1.4, r * .14, .3, Math.PI - .3); x.lineWidth = r * .08; x.stroke(); } x.restore();
}
export function drawCrate(x, X, Y, z, hot = false) {
  const s = z / 2, L = z * .07; x.save(); x.translate(X, Y); x.beginPath(); x.roundRect(-s, -s, z, z, z * .1); x.fillStyle = hot ? '#ff8a7a' : '#d59a55'; x.fill(); x.strokeStyle = '#a8692f'; x.lineWidth = z * .13; x.beginPath(); x.moveTo(-s * .7, -s * .7); x.lineTo(s * .7, s * .7); x.moveTo(s * .7, -s * .7); x.lineTo(-s * .7, s * .7); x.stroke(); x.strokeStyle = '#b9793b'; x.lineWidth = z * .15; x.strokeRect(-s * .84, -s * .84, z * .84, z * .84); x.beginPath(); x.roundRect(-s, -s, z, z, z * .1); x.strokeStyle = INK; x.lineWidth = L; x.stroke(); x.restore();
}
