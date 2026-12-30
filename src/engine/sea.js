// Su altı hazinesi: balık sürüleri hazinelerin üstünü örter. El yaklaşınca kaçışırlar, karttaki hazineler altlarından çıkar.
// Üstünde balık olan hazine alınmaz; dokunuş ya da parmak önce balığı kaçırır. Yanlışlıkla görünmeyen bir şeye dokunmak ceza olmaz.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './shapes.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const LOOT = ['s-kabuk', 's-istiridye', 's-yildiz', 's-sandik', 's-tac', 's-kupa', 's-amfora', 's-yuzuk', 'capa', 'para', 'anahtar'], FISH = ['h-balik', 'b-mavi', 'b-sari', 'b-pembe'];
// n: hazine, want: karttaki, fish: hazine başına balık, hide: kart kaç saniye sonra kapanır
export const ROUNDS = 8, DIVE = { koy: { n: 6, want: 2, fish: .6 }, suru: { n: 8, want: 3, fish: 1.6 }, liste: { n: 10, want: 3, fish: 1, hide: 4 } };
const STARS = [10, 17, 22], HOLD = .5, FLEE = 2.6;
GAMES.push({ id: 'sea', icon: 'hazine', art: [...LOOT, ...FISH, 'robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], behind: true, load: root => import('./sea3d.js').then(m => m.open(root)), modes: Object.keys(DIVE).map(id => ({ id, stars: STARS })) });
SPRITES.push('hazine');

// Sekiz dalış: { loot: yerlerdeki hazineler, want: aranan hazineler }. Aynı hazine art arda iki dalışta aranmaz, hepsi sırayla aranır.
export function newDives(mode) {
  const { n, want } = DIVE[mode], seen = Object.fromEntries(LOOT.map(k => [k, 0])), out = []; let last = [];
  while (out.length < ROUNDS) { const w = mixed(LOOT.filter(k => !last.includes(k))).sort((a, b) => seen[a] - seen[b]).slice(0, want); for (const k of w) seen[k]++; last = w; out.push({ want: mixed(w), loot: mixed([...w, ...mixed(LOOT.filter(k => !w.includes(k))).slice(0, n - want)]) }); }
  return out;
}

Object.assign(Game.prototype, {
  seaPlace() {
    const { U, W, H } = this, n = DIVE[this.mode?.id]?.n || 6;
    if (W > H) return { cols: n / 2, x0: W * .5, gap: Math.min(W * .64 / (n / 2), U * .36), y0: H * .555, row: H * .27, r: Math.min(U * .088, W * .64 / (n / 2) * .4), card: { x: W * .44, y: H * .185, s: H * .13 }, chips: { x: W * .44, y: H * .065 }, bot: { x: W * .085, y: H * .8, s: Math.min(U * .27, W * .15) }, hint: { x: W * .925, y: H * .775, r: U * .052 } };
    const long = H > W * 1.5, chips = U * (long ? .44 : .37), low = H - U * (long ? .14 : .11), bs = U * (long ? .24 : .17), s = U * (long ? .15 : .12), card = chips + U * .045 + s * .62, top = card + s * .75, end = low - bs * .6, cols = n > 6 ? n > 8 ? 4 : 4 : 3, rows = Math.ceil(n / cols), row = (end - top) / rows, gap = Math.min(W * .95 / cols, U * .32);
    return { cols, x0: W / 2, gap, y0: (top + end) / 2, row, r: Math.min(gap * .4, row * .38, U * .11), card: { x: W / 2, y: card, s }, chips: { x: W * .42, y: chips }, bot: { x: W * .13, y: low, s: bs }, hint: { x: W * .32, y: low, r: U * .06 } };
  },
  // i'inci hazinenin yeri: satırlar ortalanır, sıra düz durmasın diye biraz oynatılır.
  seaAt(i) { const P = this.seaPlace(), n = DIVE[this.mode.id].n, row = i / P.cols | 0, rows = Math.ceil(n / P.cols), count = Math.min(P.cols, n - row * P.cols), k = Math.sin(i * 7.3 + 1); return { x: P.x0 + (i % P.cols - (count - 1) / 2) * P.gap, y: P.y0 + (row - (rows - 1) / 2) * P.row + k * Math.max(0, P.row / 2 - P.r * 1.12) * .7, r: P.r }; },
  seaSpots() { const S = this.sea_; return S ? [...S.loot.map((_, i) => this.seaAt(i)).filter((_, i) => !S.got.has(i)), this.seaPlace().hint] : []; },
  // Yakından bakılabilecekler (closeup.js).
  seaCloseups() { const S = this.sea_; return !S || S.won || S.peek <= 0 ? [] : S.want.map(name => ({ name })); },
  seaDeal(k) {
    const old = this.sea_, list = old?.list || newDives(this.mode.id), q = list[k], M = DIVE[this.mode.id], n = Math.round(M.fish * M.n);
    this.sea_ = { list, k, loot: q.loot, want: q.want, got: new Map(), t: 0, idle: 0, wrong: 0, hints: 0, glow: null, over: 0, no: 9, won: 0, peek: M.hide || Infinity, hold: q.loot.map(() => 0), lock: q.loot.map(() => false), nope: q.loot.map(() => 9), fish: [] }; const S = this.sea_, order = mixed(q.loot.map((_, i) => i));
    for (let j = 0; j < n; j++) { const home = order[j % order.length], a = this.seaAt(home), left = Math.random() < .5; S.fish.push({ home, kind: FISH[Math.random() * FISH.length | 0], x: left ? -this.U * .3 : this.W + this.U * .3, y: a.y, seed: j * 1.7 + Math.random(), scared: 0, to: a, dir: left ? 1 : -1, z: j < order.length ? 0 : 1 }); }
  },
  // Hazinenin üstünde balık var mı?
  seaHidden(i) { const a = this.seaAt(i); return this.sea_.fish.some(f => D(f, a) < a.r * .8); },
  // Balık elden uzağa, hazinelerin arasındaki en boş yere kaçar; el yeniden yaklaşırsa yine kaçar.
  seaScare(p, R) {
    const S = this.sea_, { r } = this.seaPlace(), left = S.loot.map((_, i) => this.seaAt(i)).filter((_, i) => !S.got.has(i)); let n = 0;
    for (const f of S.fish) {
      if (D(f, p) > R) continue; const fresh = f.scared <= 0; f.scared = FLEE; if (!fresh && D(f.to, p) > R * 1.1) continue;
      const away = Math.atan2(f.y - p.y, f.x - p.x); let best = -Infinity; if (fresh) n++;
      for (let j = 0; j < 32; j++) { const a = j / 16 * TAU + f.seed, d = R * (j < 16 ? 1.35 : 1.9), q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }, out = q.x < r || q.x > this.W - r || q.y < r || q.y > this.H - r, v = Math.min(1.5, ...left.map(o => D(o, q) / r)) * 2 + Math.cos(a - away) * .8 - (out ? 1 : 0); if (v > best) { best = v; f.to = q; } }
    }
    if (n) this.say('splash');
  },
  seaPick(i) {
    const S = this.sea_, a = this.seaAt(i), k = S.loot[i]; S.idle = 0; if (S.got.has(i) || S.won) return;
    if (!S.want.includes(k)) { S.wrong++; S.no = 0; S.nope[i] = 0; this.series = 0; this.chime(-12, .3); return; }
    S.got.set(i, S.t); S.glow = null; this.burst(a.x, a.y, '#ffe27a', 16); this.chime([0, 4, 7, 12][S.got.size - 1], .7); if (S.got.size < S.want.length) return;
    // Yanlışsız ve ipuçsuz üç, bir yanlışla iki, sonrası bir puan.
    const n = S.hints || S.wrong > 1 ? 1 : S.wrong ? 2 : 3; S.won = .001; this.gain(n, a.x, a.y - a.r); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series);
  },
  // İpucu aranan bir hazinenin balıklarını kaçırır ve çevresini parlatır; kapalı kartı da yeniden açar.
  seaHint() { const S = this.sea_, i = S.loot.findIndex((k, i) => S.want.includes(k) && !S.got.has(i)); if (S.glow || S.won || i < 0) return; S.hints++; S.idle = 0; S.glow = { i, age: 0 }; if (S.peek < 3) S.peek = 3; for (const f of S.fish) if (f.home === i) f.scared = 0; this.seaScare(this.seaAt(i), this.seaPlace().r * 1.5); this.say('pop', .6); },
  sea(dt, hands) {
    this.stars = this.mode.stars; if (!this.sea_) this.seaDeal(0); const S = this.sea_, P = this.seaPlace(), { U } = this; S.t += dt; S.idle += dt; S.no += dt; S.nope = S.nope.map(v => v + dt); if (S.t > .8) S.peek = Math.max(0, S.peek - dt); if (S.glow && (S.glow.age += dt) > 5) S.glow = null;
    for (const f of S.fish) {
      const a = this.seaAt(f.home), t = S.t + f.seed * 3, away = f.scared > 0; f.scared -= dt; const side = f.z ? 1 : -1, tx = away ? f.to.x : a.x + Math.cos(t * .8) * P.r * .28 + side * P.r * .16, ty = away ? f.to.y : a.y + Math.sin(t * 1.1) * P.r * .2 + side * P.r * .2, k = 1 - Math.exp(-dt * (away ? 7 : 1.9)), vx = (tx - f.x) * k; f.x += vx; f.y += (ty - f.y) * k; if (Math.abs(vx) > U * .04 * dt) f.dir = Math.sign(vx);
    }
    if (S.won) { S.won += dt; if (S.won > .5 && !S.cheer) { S.cheer = true; this.say('star'); this.confetti(); } if (S.won > 2.4) { if (S.k + 1 >= ROUNDS) this.finish(); else this.seaDeal(S.k + 1); } return; }
    const near = p => D(p, P.hint) < P.hint.r * 1.2; if (S.t < .6) return;
    if (this.touch) for (const h of hands) { if (h.tap && near(h.l[8])) { h.tap = false; this.seaHint(); } }
    else { S.over = hands.some(h => near(h.l[8])) ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.seaHint(); } }
    // Seçim, balıklar kaçmadan önceki duruma bakar: örtülü hazineye dokunmak yalnızca balığı kaçırır.
    for (const [i] of S.loot.entries()) {
      if (S.got.has(i)) continue; const a = this.seaAt(i), on = hands.some(h => D(h.l[8], a) < a.r * 1.15 && (!this.touch || h.tap)); if (!on) { S.hold[i] = Math.max(0, S.hold[i] - dt * 3); S.lock[i] = false; continue; }
      if (S.lock[i] || this.seaHidden(i)) continue; if (this.touch) { this.seaPick(i); break; } S.hold[i] += dt; if (S.hold[i] >= HOLD) { S.hold[i] = 0; S.lock[i] = true; this.seaPick(i); break; }
    }
    for (const h of hands) this.seaScare(h.l[8], P.r * 1.5);
  },

  // ---- çizim
  // Üç boyutlu deniz (sea3d.js): yerler ve kurallar aynıdır, yalnızca çizim değişir. Karta aynı hazinelerin resmi konur.
  seaDeep(x, scene, P) {
    const S = this.sea_, { U, W, H } = this, t = this.clock, now = performance.now(), dt = Math.min(.1, (now - (this.seaLast || now)) / 1000), cam = !this.touch, ok = !!S.won; this.seaLast = now;
    if (cam) { x.globalAlpha = .4; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1fa6d6'); g.addColorStop(1, '#06305f'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    const loot = S.loot.flatMap((name, i) => {
      const a = this.seaAt(i), at = S.got.get(i), pop = clamp((S.t - i * .05) / .3, 0, 1), wag = S.nope[i] < .5 ? Math.sin(S.nope[i] * 38) * (1 - S.nope[i] * 2) * a.r * .16 : 0;
      if (at !== undefined) { const q = clamp((S.t - at) / .6, 0, 1), slot = this.seaSlot(S.want.indexOf(name)); return q < 1 ? [{ name, x: a.x + (slot.x - a.x) * q, y: a.y + (slot.y - a.y) * q - Math.sin(q * Math.PI) * U * .08, r: a.r * (1 - q) + slot.s * .5 * q, turn: q * TAU, glow: 0, a: 1, free: true }] : []; }
      return [{ name, x: a.x + wag, y: a.y + Math.sin(t * 1.4 + i * 1.9) * a.r * .05, r: a.r, glow: S.glow?.i === i ? 1 : 0, a: pop }];
    });
    const b = P.bot; scene.draw(x, { W, H, U, cam, t, dt, loot, fish: S.fish.map(f => ({ kind: f.kind, x: f.x, y: f.y, s: P.r * 2.5, dir: f.dir, fast: f.scared > 0, seed: f.seed })), bot: { x: b.x, y: b.y, s: b.s, mood: ok ? 'sevinc' : S.no < 1.2 ? 'dusun' : S.idle > 25 ? 'uyku' : 'mutlu', jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 }, between: () => this.handsBehind?.(x) });
    S.loot.forEach((_, i) => { if (S.hold[i] <= .03) return; const a = this.seaAt(i); x.beginPath(); x.arc(a.x, a.y, a.r * 1.08, -TAU / 4, -TAU / 4 + TAU * clamp(S.hold[i] / HOLD, 0, 1)); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .014; x.stroke(); });
  },
  seaDraw(x) {
    const S = this.sea_; if (!S || this.over) return; const { U, W, H } = this, P = this.seaPlace(), t = this.clock, cam = !this.touch, ok = !!S.won, fin = (f, w = U * .008) => { x.fillStyle = f; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); }, pic = (k, X, Y, s, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(k), -s / 2, -s / 2, s, s); x.restore(); };
    x.save(); x.lineCap = x.lineJoin = 'round'; const scene = this.view?.scene; if (scene) this.seaDeep(x, scene, P); else {
    // Deniz: kamerada görüntünün üstünde mavi bir örtü, kamerasızda tam deniz.
    x.globalAlpha = cam ? .42 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2fc3f0'); g.addColorStop(.6, '#1277d6'); g.addColorStop(1, '#0b3f9c'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.fillStyle = '#ffffff14'; for (let i = 0; i < 5; i++) { const u = W * (.1 + i * .2) + Math.sin(t * .3 + i) * U * .06; x.beginPath(); x.moveTo(u, 0); x.lineTo(u + U * .1, 0); x.lineTo(u - U * .1, H); x.lineTo(u - U * .34, H); x.fill(); }
    const sand = X => H - U * (.075 + .018 * Math.sin(X / U * 5.2) + .012 * Math.sin(X / U * 11)); x.globalAlpha = cam ? .85 : 1; x.beginPath(); x.moveTo(-9, H + 9); for (let i = 0; i <= 40; i++) x.lineTo(W * i / 40, sand(W * i / 40)); x.lineTo(W + 9, H + 9); x.closePath(); fin('#ffd98a'); x.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const u = W * ((i * .377 + .21) % 1), h = U * (.13 + .07 * ((i * 3) % 4) / 3), y = sand(u) + U * .02; for (const [c, w] of [[INK, .026], [i % 3 ? '#1fae5a' : '#ff6f91', .015]]) { x.beginPath(); for (let j = 0; j <= 10; j++) x.lineTo(u + Math.sin(j * .7 + t * 1.6 + i) * U * .013 * j / 5, y - h * j / 10); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
    for (let i = 0; i < 14; i++) { const q = (t * (.05 + i % 3 * .02) + i * .37) % 1, X = W * ((i * .291 + .07) % 1) + Math.sin(t + i * 2) * U * .015, r = U * (.006 + i % 4 * .003); x.beginPath(); x.arc(X, H * (1 - q), r, 0, TAU); x.fillStyle = '#ffffff30'; x.fill(); x.strokeStyle = '#ffffff90'; x.lineWidth = U * .003; x.stroke(); }
    this.handsBehind?.(x);   // kamerada gerçek el: suyun önünde, hazinelerin ve balıkların arkasında
    // Hazineler: kabarcığın içinde durur.
    S.loot.forEach((k, i) => {
      const a = this.seaAt(i), at = S.got.get(i), pop = clamp((S.t - i * .05) / .3, 0, 1), wag = S.nope[i] < .5 ? Math.sin(S.nope[i] * 38) * (1 - S.nope[i] * 2) * a.r * .16 : 0, bob = Math.sin(t * 1.4 + i * 1.9) * a.r * .05;
      if (at !== undefined) { const q = clamp((S.t - at) / .6, 0, 1), slot = this.seaSlot(S.want.indexOf(k)); if (q < 1) pic(k, a.x + (slot.x - a.x) * q, a.y + (slot.y - a.y) * q - Math.sin(q * Math.PI) * U * .08, a.r * 2.6 * (1 - q) + slot.s * q, q * TAU); return; }
      const glow = S.glow?.i === i; x.beginPath(); x.arc(a.x + wag, a.y + bob, a.r * pop * (glow ? 1.12 + .05 * Math.sin(t * 8) : 1), 0, TAU); x.fillStyle = glow ? '#ffe14dcc' : '#d6f6ff40'; x.fill(); x.strokeStyle = glow ? '#fff' : '#e8fbffb0'; x.lineWidth = U * .005; x.stroke(); pic(k, a.x + wag, a.y + bob, a.r * 2.3 * pop, Math.sin(t * .9 + i) * .06);
      if (S.hold[i] > .03) { x.beginPath(); x.arc(a.x, a.y + bob, a.r * 1.08, -TAU / 4, -TAU / 4 + TAU * clamp(S.hold[i] / HOLD, 0, 1)); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .014; x.stroke(); }
    });
    for (const f of S.fish) { const s = P.r * 3, beat = f.scared > 0 ? 22 : 6; x.save(); x.translate(f.x, f.y); x.scale(-f.dir, 1); x.rotate(Math.sin(t * beat + f.seed) * .07); x.scale(1 + Math.sin(t * beat + f.seed) * .04, 1); x.drawImage(sticker(f.kind), -s / 2, -s / 2, s, s); x.restore(); }
    }
    // Kart: aranan hazineler. "liste" sürümünde bir süre sonra kapanır.
    const C = P.card, n = S.want.length, shut = S.peek <= 0 && !ok, cw = C.s * (n * 1.12 + .3); x.globalAlpha = cam ? .9 : 1; x.beginPath(); x.roundRect(C.x - cw / 2, C.y - C.s * .62, cw, C.s * 1.24, C.s * .24); fin(ok ? '#d9ffd0' : '#fff4d6', U * .009); x.globalAlpha = 1;
    S.want.forEach((k, j) => { const q = this.seaSlot(j), i = S.loot.indexOf(k), at = S.got.get(i), got = at !== undefined && S.t - at > .55; if (shut && !got) { x.beginPath(); x.arc(q.x, q.y, C.s * .4, 0, TAU); x.fillStyle = '#e7d3a1'; x.fill(); mark(x, '?', q.x, q.y, C.s * .6, '#a5823a'); return; } if (at === undefined || got) { if (scene) x.drawImage(scene.icon(k), q.x - q.s * .5, q.y - q.s * .5, q.s, q.s); else pic(k, q.x, q.y, q.s); } if (got) { const u = q.x + C.s * .34, v = q.y + C.s * .3, r = C.s * .19; x.beginPath(); x.arc(u, v, r, 0, TAU); fin('#3ed35c', U * .005); x.beginPath(); x.moveTo(u - r * .45, v); x.lineTo(u - r * .1, v + r * .38); x.lineTo(u + r * .5, v - r * .38); x.strokeStyle = '#fff'; x.lineWidth = r * .32; x.stroke(); } });
    if (S.peek > 0 && S.peek < 99 && !ok && S.got.size < n) { x.fillStyle = '#ffb31a'; x.beginPath(); x.roundRect(C.x - cw * .42, C.y + C.s * .5, cw * .84 * clamp(S.peek / DIVE.liste.hide, 0, 1), C.s * .06, C.s * .03); x.fill(); }
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot; if (!scene) { const mood = ok ? 'robot-sevinc' : S.no < 1.2 ? 'robot-dusun' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : 'robot-tamam'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: ok ? Math.abs(Math.sin(t * 8)) * .1 : 0 }); }
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 14 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); mark(x, '?', h.x, h.y, r * 1.25, '#4b2fb8'); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  seaFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
  seaSlot(j) { const { card: C } = this.seaPlace(); return { x: C.x + (j - (this.sea_.want.length - 1) / 2) * C.s * 1.12, y: C.y, s: C.s * 1.12 }; },
});
const mark = (x, c, X, Y, size, color) => { x.font = `800 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(c, X, Y + size * .06); };
