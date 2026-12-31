// Dişli çarklar: motorun dönüşü, araya konan dişlilerle altın çarka taşınır.
// Birbirine değen iki dişli ters yöne döner. Üç dişli birbirine değerse hiçbiri dönemez, makine sıkışır.
// Delikler petek gibi dizilidir: bu yüzden yol uzatılarak son çarkın yönü değiştirilebilir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = a => [...a].sort(() => Math.random() - .5);
export const HOLD = .55, COLS = 5, ROWS = 5, CELLS = COLS * ROWS, TEETH = 12;
// Her satır bir makine: gereken en az dişli, eksik delik sayısı, yön için yol uzatmak gerekir mi.
export const RULES = {
  kolay: { maps: [[1, 0], [2, 2], [2, 3, true], [3, 3], [3, 4, true], [3, 4, true], [4, 4], [4, 5, true]] },
  zor: { goals: 2, maps: [[2, 3], [3, 3], [3, 4, true], [4, 4], [4, 4, true], [4, 5, true], [5, 5], [5, 5, true]] },
  iki: { goals: 2, split: true, maps: [[2, 0], [2, 2], [3, 2], [3, 3, true], [4, 3], [4, 4, true], [4, 4, true], [5, 4, true]] },
};
GAMES.push({ id: 'gears', icon: 'disli', art: ['robot-dusun', 'robot-sevinc'], behind: true, load: root => import('./gears3d.js').then(m => m.open(root)), modes: [{ id: 'kolay', stars: [10, 16, 22] }, { id: 'zor', stars: [9, 15, 21] }, { id: 'iki', stars: [10, 16, 22] }] });
SPRITES.push('disli');

export const spot = c => ({ x: c % COLS + ((c / COLS | 0) % 2) * .5, y: (c / COLS | 0) * Math.sqrt(3) / 2 });
export const NEAR = Array.from({ length: CELLS }, (_, a) => Array.from({ length: CELLS }, (_, b) => b).filter(b => { const p = spot(a), q = spot(b); return a !== b && Math.hypot(p.x - q.x, p.y - q.y) < 1.01; }));
// Motora bağlı dişlilerin yönü (1 saat yönü, -1 tersi). Aynı yöne dönmek zorunda kalan iki komşu varsa makine sıkışır.
export function machine(level, placed) {
  const on = new Set([level.motor, ...level.goals.map(g => g.c), ...placed]), sign = new Map([[level.motor, 1]]), queue = [level.motor], clash = new Set();
  for (const c of queue) for (const n of NEAR[c]) if (on.has(n)) { if (!sign.has(n)) { sign.set(n, -sign.get(c)); queue.push(n); } else if (sign.get(n) === sign.get(c)) { clash.add(n); clash.add(c); } }
  return { sign, clash, jam: clash.size > 0 };
}
export const works = (level, placed) => { const M = machine(level, placed); return !M.jam && level.goals.every(g => M.sign.get(g.c) === g.dir); };
export const joined = (level, placed) => { const M = machine(level, placed); return !M.jam && level.goals.every(g => M.sign.has(g.c)); };
// En az dişliyle kurulan bütün çözümler. Dişliler motora bağlı kalacak biçimde birer birer eklenir.
export function answers(level, most, ok = works) {
  let layer = [[]]; const free = new Set(level.pegs);
  for (let n = 0; n <= most; n++) {
    const good = layer.filter(p => ok(level, p)); if (good.length) return good; if (n === most) break; const next = new Map();
    for (const p of layer) { const M = machine(level, p); for (const c of M.sign.keys()) for (const m of NEAR[c]) if (free.has(m) && !p.includes(m)) { const q = [...p, m].sort((a, b) => a - b), k = q.join(); if (!next.has(k) && !machine(level, q).jam) next.set(k, q); } }
    layer = [...next.values()];
  }
  return [];
}
export function newLevel([par, holes, turn = false], { goals = 1, split = false } = {}) {
  for (;;) {
    const all = mix(Array.from({ length: CELLS }, (_, i) => i)), motor = split ? 2 + COLS * (Math.random() * ROWS | 0) : all[0], far = all.filter(c => c !== motor && !NEAR[motor].includes(c)), pick = split ? [far.find(c => c % COLS < 2), far.find(c => c % COLS > 2)] : far.slice(0, goals); if (pick.some(c => c === undefined) || goals > 1 && NEAR[pick[0]].includes(pick[1])) continue;
    const rest = all.filter(c => c !== motor && !pick.includes(c)), level = { motor, goals: pick.map(c => ({ c, dir: Math.random() < .5 ? 1 : -1 })), pegs: rest.slice(holes), par }, short = answers(level, par, joined); if (!short.length || short[0].length === par === turn) continue;
    const list = answers(level, par); if (!list.length || list[0].length !== par) continue; level.answers = list; return level;
  }
}

Object.assign(Game.prototype, {
  gearsPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5, area = tall ? { x: W * .01, y: U * (slim ? .5 : .43), w: W * .98, h: H - U * (slim ? .82 : .7) } : { x: W * .01, y: H * .17, w: W * .74, h: H * .7 }, w = COLS + .8, h = (ROWS - 1) * Math.sqrt(3) / 2 + 1.3, s = Math.min(area.w / w, area.h / h);
    return { s, x: area.x + (area.w - s * w) / 2, y: area.y + (area.h - s * h) / 2, w: s * w, h: s * h, stars: tall ? { x: W / 2, y: U * (slim ? .42 : .36), r: U * .035 } : { x: W * .875, y: H * .33, r: Math.min(H * .045, W * .028) }, robot: tall ? null : { x: W * .875, y: H * .6, z: Math.min(H * .34, W * .22) } };
  },
  gearsAt(c) { const P = this.gearsPlace(), p = spot(c); return { x: P.x + (p.x + .65) * P.s, y: P.y + (p.y + .65) * P.s, r: P.s * .48 }; },
  gearsSpots() { const Q = this.gears_; return Q?.phase === 'plan' ? [...Q.level.pegs].sort((a, b) => a - b).map(c => ({ id: c, ...this.gearsAt(c) })) : []; },
  gearsDeal() { const o = this.gears_, R = RULES[this.mode.id], round = (o?.round ?? -1) + 1; this.gears_ = { round, level: newLevel(R.maps[round], R), placed: [], pop: {}, moves: 0, spin: o?.spin || 0, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, right: 0, over: false }; },
  gearsStars() { const Q = this.gears_, more = Q.placed.length - Q.level.par; return more <= 0 ? 3 : more <= 2 ? 2 : 1; },
  gears(dt, hands) {
    this.stars = this.mode.stars; if (!this.gears_) this.gearsDeal(); const Q = this.gears_; Q.t += dt; for (const k in Q.pop) Q.pop[k] = Math.min(1, Q.pop[k] + dt * 6); if (!machine(Q.level, Q.placed).jam) Q.spin += dt * (Q.phase === 'plan' ? 1.1 : 3);
    if (Q.phase === 'won') { if (Q.t > 1.8) { if (Q.round >= RULES[this.mode.id].maps.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.gearsDeal(); } return; }
    if (Q.phase === 'done') { if (Q.t > .35) this.gearsWon(); return; }
    Q.idle += dt; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * (this.touch ? 1 : .85); if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of this.gearsSpots()) { const on = Q.lock?.id !== b.id && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; this.gearsToggle(b.id); return; } }
  },
  // Boş deliğe dişli takar, takılı dişliyi çıkarır.
  gearsToggle(c) {
    const Q = this.gears_, L = Q.level, i = Q.placed.indexOf(c); Q.moves++; if (i >= 0) { Q.placed.splice(i, 1); delete Q.pop[c]; } else { Q.placed.push(c); Q.pop[c] = 0; }
    const M = machine(L, Q.placed), n = M.jam ? 0 : L.goals.filter(g => M.sign.get(g.c) === g.dir).length; if (M.jam && i < 0) this.say('miss'); else if (n > Q.right) this.chime(7 + n * 2, .5); else this.say('tick', .6); Q.right = n; if (works(L, Q.placed)) { Q.phase = 'done'; Q.t = 0; }
  },
  gearsWon() { const Q = this.gears_, n = this.gearsStars(), g = Q.level.goals, c = this.gearsAt(g[0].c); Q.phase = 'won'; Q.t = 0; this.gain(n, c.x, c.y - c.r); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.say('star'); for (const o of g) { const p = this.gearsAt(o.c); this.burst(p.x, p.y, '#ffcb2e', 18, 1); } },
  // İpucu: çok denendiyse ya da uzun süre geçtiyse önce fazla dişli, sonra eksik delik parlar.
  gearsHint() { const Q = this.gears_, L = Q.level; if (Q.phase !== 'plan' || Q.moves < L.par * 2 + 4 && Q.idle < 30) return -1; const same = a => a.filter(c => Q.placed.includes(c)).length, w = L.answers.reduce((b, a) => same(a) > same(b) ? a : b); return Q.placed.find(c => !w.includes(c)) ?? w.find(c => !Q.placed.includes(c)) ?? -1; },

  // ---- çizim
  gearsDraw(x) {
    const Q = this.gears_; if (!Q || this.over) return; const { U, W, H } = this, P = this.gearsPlace(), { s } = P, L = Q.level, t = this.clock, cam = !this.touch, won = Q.phase === 'won', S = this.view?.scene?.gears ? this.view.scene : null, hint = this.gearsHint();
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : 1; if (!this.view?.fon && !(S && !cam)) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f6b66'); g.addColorStop(1, '#0a3340'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el, dişlilerin arkasında
    if (S) { const now = performance.now(), art = S.render({ Q, P, W, H, t, hint, cam, dt: Math.min(.1, (now - (this.gearsLast || now)) / 1000) }); this.gearsLast = now; x.drawImage(art, 0, 0, W, H); } else this.gearsFlat(x, Q, P, hint);
    for (const c in Q.hold) { const h = Q.hold[c]; if (h < .03) continue; const p = S ? S.see(+c, .3) : this.gearsAt(+c); for (const [col, w] of [[INK, .12], ['#ffcb2e', .07]]) { x.beginPath(); x.arc(p.x, p.y, s * .46, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = col; x.lineWidth = s * w; x.stroke(); } }
    const n = this.gearsStars(); for (let i = 0; i < 3; i++) star(x, P.stars.x + (i - 1) * P.stars.r * 2.5, P.stars.y, P.stars.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : S && !cam ? '#3a1c0a90' : '#ffffff30'); if (P.robot && !S) { const { z } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), P.robot.x - z / 2, P.robot.y - z / 2 + Math.sin(t * 2) * z * .02, z, z); }
    x.restore();
  },
  // Üç boyut açılmazsa kullanılan düz çizim.
  gearsFlat(x, Q, P, hint) {
    const { U } = this, { s } = P, L = Q.level, t = this.clock, cam = !this.touch, won = Q.phase === 'won', M = machine(L, Q.placed);
    x.globalAlpha = cam ? .55 : 1; x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, s * .3); x.fillStyle = '#0d4a50'; x.fill(); x.strokeStyle = '#3fb8a8'; x.lineWidth = U * .007; x.stroke(); x.globalAlpha = 1;
    for (const c of L.pegs) { const p = this.gearsAt(c), hot = c === hint; if (hot) { x.beginPath(); x.arc(p.x, p.y, s * .46, 0, TAU); x.fillStyle = `rgba(255,225,77,${.35 + .2 * Math.sin(t * 6)})`; x.fill(); } x.beginPath(); x.arc(p.x, p.y, s * .17, 0, TAU); x.fillStyle = '#072a33'; x.fill(); x.strokeStyle = hot ? '#ffe14d' : '#7fe0d0'; x.lineWidth = s * .045; x.stroke(); }
    const draw = (c, color, size = 1) => { const p = this.gearsAt(c), d = M.sign.get(c) || 0, turn = d * Q.spin + (d < 0 ? Math.PI / TEETH : 0), shake = M.jam && d ? Math.sin(t * 45 + c) * s * .02 : 0; cog(x, p.x + shake, p.y, s * .54 * size, M.clash.has(c) ? '#ff5a4f' : color, turn); return { ...p, x: p.x + shake, d }; };
    const colors = ['#6fb4ff', '#ff8fc4', '#8be06a', '#c39bff']; for (const c of Q.placed) { const k = Q.pop[c] ?? 1, p = draw(c, colors[c % 4], .5 + .5 * k + Math.sin(k * Math.PI) * .12); x.beginPath(); x.arc(p.x, p.y, s * .13, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = s * .035; x.stroke(); if (c === hint) { x.beginPath(); x.arc(p.x, p.y, s * .46, 0, TAU); x.strokeStyle = '#ffe14d'; x.lineWidth = s * .08; x.stroke(); } }
    const m = draw(L.motor, '#ff9a2e'); disc(x, m.x, m.y, s * .33, '#3a2a6e'); swirl(x, m.x, m.y, s * .22, 1, '#ffcb2e', s * .055); x.beginPath(); for (const [a, b] of [[.03, -.13], [-.08, .02], [0, .02], [-.03, .13], [.08, -.03], [0, -.03]]) x.lineTo(m.x + a * s, m.y + b * s); x.closePath(); x.fillStyle = '#fff'; x.fill();
    for (const o of L.goals) { const p = draw(o.c, '#ffcb2e'), ok = !M.jam && p.d === o.dir, bad = !M.jam && p.d && !ok, r = s * (won ? .34 + .03 * Math.sin(t * 9) : .33); disc(x, p.x, p.y, r, ok ? '#2fbf5b' : bad ? '#ff5a4f' : '#fff'); swirl(x, p.x, p.y, s * .2, o.dir, ok || bad ? '#fff' : '#3a2a6e', s * .05); }
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  gearsFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Dişli: r dişlerin ucu. Açı 0 iken sağda bir diş vardır; komşusu yarım diş dönük çizilince dişler iç içe geçer.
export function cog(x, X, Y, r, c, a = 0) {
  x.beginPath(); for (let i = 0; i < TEETH; i++) for (const [k, q] of [[-.3, .8], [-.17, 1], [.17, 1], [.3, .8]]) { const v = a + (i + k) * TAU / TEETH; x.lineTo(X + Math.cos(v) * r * q, Y + Math.sin(v) * r * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .07; x.stroke();
  x.beginPath(); x.arc(X, Y, r * .66, 0, TAU); x.strokeStyle = '#ffffff70'; x.lineWidth = r * .07; x.stroke(); for (let i = 0; i < 4; i++) { const v = a + (i + .5) * TAU / 4; x.beginPath(); x.arc(X + Math.cos(v) * r * .45, Y + Math.sin(v) * r * .45, r * .1, 0, TAU); x.fillStyle = '#1c143066'; x.fill(); }
}
function disc(x, X, Y, r, c) { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .12; x.stroke(); }
// Dönüş yönünü gösteren kıvrık ok: d 1 saat yönü, -1 tersi.
export function swirl(x, X, Y, r, d, c, w) { x.save(); x.translate(X, Y); x.scale(d, 1); x.strokeStyle = x.fillStyle = c; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, -TAU * .62, TAU * .02); x.stroke(); x.beginPath(); x.moveTo(r - w * 1.7, w * .3); x.lineTo(r + w * 1.7, w * .3); x.lineTo(r - w * .1, w * 2.5); x.closePath(); x.fill(); x.restore(); }
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
