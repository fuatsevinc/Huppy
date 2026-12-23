// Devre kur: kablo parçalarını döndür, pilden çıkan akım lambalardan geçip pile dönsün.
// Kamerada parmak parçanın üstünde kısa süre durunca parça çeyrek tur döner; durmaya devam ederse yine döner. Kamerasız dokunmak yeter.
// Akım hazır cevaba bakılarak değil, direnç ağı çözülerek bulunur: kısa devrede lamba yanmaz, seri lambalar daha sönük yanar.
import { GAMES, Game, SPRITES } from './games.js';
import './rooms.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0];
const mixed = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ART = ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun', 'robot-uyku', 'robot-tamam'], STARS = [8, 14, 19];
GAMES.push({ id: 'circuit', icon: 'devre', art: ART, front: true, modes: ['kolay', 'orta', 'zor', 'usta'].map(id => ({ id, stars: STARS })) });
SPRITES.push('devre');

// n: kenar, len: ana yolun en az uzunluğu, lamps: ana yoldaki lambalar, side: paralel kolda lamba, sw: anahtar, fill: boş karelere konan şaşırtıcı parça payı.
const RULES = {
  kolay: [{ n: 3, len: 6, lamps: 1 }, { n: 3, len: 8, lamps: 1 }, { n: 3, len: 8, lamps: 1, fill: 1 }, { n: 4, len: 8, lamps: 1 }],
  orta: [{ n: 4, len: 10, lamps: 1, fill: .4 }, { n: 4, len: 10, lamps: 1, sw: 1, fill: .5 }, { n: 4, len: 10, lamps: 2, fill: .6 }, { n: 5, len: 12, lamps: 2, sw: 1, fill: .5 }],
  zor: [{ n: 5, len: 14, lamps: 2, sw: 1, fill: .6 }, { n: 5, len: 10, lamps: 1, side: 1, fill: .5 }, { n: 5, len: 12, lamps: 1, side: 1, sw: 1, fill: .6 }, { n: 5, len: 12, lamps: 2, side: 1, fill: .7 }],
  usta: [{ n: 5, len: 12, lamps: 1, side: 1, sw: 1, fill: .8 }, { n: 6, len: 16, lamps: 2, side: 1, fill: .7 }, { n: 6, len: 18, lamps: 2, side: 1, sw: 1, fill: .8 }, { n: 6, len: 20, lamps: 3, side: 1, sw: 1, fill: .9 }],
};
export const BOARDS = 4, HOLD = .45, AGAIN = .8;
// Yönler: 0 yukarı, 1 sağ, 2 aşağı, 3 sol. Parçanın uçları, döndürülmemiş hâliyle. Pilin artı ucu 0 yönündedir.
const ENDS = { I: [0, 2], L: [0, 1], T: [0, 1, 2], X: [0, 1, 2, 3], bat: [0, 2], lamp: [0, 2], sw: [0, 2] }, TURNS = new Set(['I', 'L', 'T', 'X']);
export const ends = t => t ? ENDS[t.k].map(e => (e + t.rot) % 4) : [];
export const turns = t => !!t && TURNS.has(t.k);
export const next = (n, i, d) => { const r = (i / n | 0) + [-1, 0, 1, 0][d], c = i % n + [0, 1, 0, -1][d]; return r < 0 || c < 0 || r >= n || c >= n ? -1 : r * n + c; };
const same = (t, rot) => { const a = ends(t), b = ENDS[t.k].map(e => (e + rot) % 4); return a.every(e => b.includes(e)); };

// Akım: her kablo küçük, her lamba 1 birim dirençtir; pilin iç direnci vardır. Düğüm gerilimleri doğrusal denklemle bulunur.
const WIRE = .005, INNER = .1, SHORT = 3, LIT = .1;
export function flow(n, tiles) {
  const at = [], links = []; let N = 0; const node = (i, e) => at[i][ends(tiles[i]).indexOf(e)];
  tiles.forEach((t, i) => { if (!t) return; const e = ENDS[t.k]; if (turns(t)) { const id = N++; at[i] = e.map(() => id); } else at[i] = e.map(() => N++); });
  tiles.forEach((t, i) => { if (!t) return; for (const e of ends(t)) if (e === 1 || e === 2) { const j = next(n, i, e); if (j >= 0 && ends(tiles[j]).includes(e + 2 & 3)) links.push({ a: node(i, e), b: node(j, e + 2 & 3), r: WIRE, i, e, j }); } if (t.k === 'lamp') links.push({ a: at[i][0], b: at[i][1], r: 1, i, part: true }); if (t.k === 'sw' && t.on) links.push({ a: at[i][0], b: at[i][1], r: WIRE, i, part: true }); });
  const M = Array.from({ length: N }, () => new Float64Array(N + 1)), bat = tiles.findIndex(t => t?.k === 'bat'), [plus, minus] = at[bat]; for (let k = 0; k < N; k++) M[k][k] = 1e-6;
  for (const { a, b, r } of [...links, { a: plus, b: minus, r: INNER }]) { const g = 1 / r; M[a][a] += g; M[b][b] += g; M[a][b] -= g; M[b][a] -= g; } M[plus][N] = 1 / INNER; M[minus][N] = -1 / INNER;
  for (let c = 0; c < N; c++) { let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < N; r++) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= N; k++) M[r][k] -= f * M[c][k]; } }
  const V = new Float64Array(N); for (let r = N - 1; r >= 0; r--) { let s = M[r][N]; for (let k = r + 1; k < N; k++) s -= M[r][k] * V[k]; V[r] = s / M[r][r]; }
  // out[i][e]: i karesinin e ucundan dışarı akan akım.
  const out = tiles.map(() => [0, 0, 0, 0]), lamps = {}; for (const l of links) { const I = (V[l.a] - V[l.b]) / l.r; if (l.part) { if (tiles[l.i].k === 'lamp') lamps[l.i] = Math.abs(I); } else { out[l.i][l.e] = I; out[l.j][l.e + 2 & 3] = -I; } }
  const total = (1 - (V[plus] - V[minus])) / INNER, short = total > SHORT;
  // Pilin iki ucuna yalnızca kabloyla bağlı düğümler: artı kırmızı, eksi mavi görünür.
  const reach = s => { const seen = new Set([s]), q = [s]; while (q.length) { const v = q.pop(); for (const l of links) if (!(l.part && tiles[l.i].k === 'lamp') && (l.a === v || l.b === v)) { const o = l.a === v ? l.b : l.a; if (!seen.has(o)) { seen.add(o); q.push(o); } } } return seen; }, P = reach(plus), Mi = reach(minus);
  const side = tiles.map((t, i) => t ? at[i].map(v => P.has(v) ? 1 : Mi.has(v) ? -1 : 0) : []);
  if (short) for (const i in lamps) lamps[i] = 0; const list = tiles.flatMap((t, i) => t?.k === 'lamp' ? [i] : []);
  return { lamps, out, short, side, total, won: !short && list.every(i => lamps[i] > LIT) };
}

// Kapalı bir yol: küçük bir halkanın kenarları dışa doğru büyütülür.
function ring(n, len) {
  const r = Math.random() * (n - 1) | 0, c = Math.random() * (n - 1) | 0, L = [r * n + c, r * n + c + 1, (r + 1) * n + c + 1, (r + 1) * n + c];
  for (let k = 0; k < 200 && L.length < len; k++) { const i = Math.random() * L.length | 0, a = L[i], b = L[(i + 1) % L.length], d = [0, 1, 2, 3].find(d => next(n, a, d) === b), s = d + (Math.random() < .5 ? 1 : 3) & 3, p = next(n, a, s), q = next(n, b, s); if (p >= 0 && q >= 0 && !L.includes(p) && !L.includes(q)) L.splice(i + 1, 0, p, q); }
  return L;
}
const heading = (n, a, b) => [0, 1, 2, 3].find(d => next(n, a, d) === b);
const shape = es => { const s = [...es].sort((a, b) => a - b); for (const k of ['I', 'L', 'T', 'X']) if (ENDS[k].length === s.length) for (let rot = 0; rot < 4; rot++) if (ENDS[k].every(e => s.includes((e + rot) % 4))) return { k, rot }; };
export function makeCircuit(rule) {
  const { n, len, lamps, side = 0, sw = 0, fill = 0 } = rule;
  for (;;) {
    const L = ring(n, len); if (L.length < len) continue; const es = new Map(L.map((v, i) => [v, new Set([heading(n, v, L[(i + 1) % L.length]), heading(n, v, L[(i - 1 + L.length) % L.length])])])), mid = [];
    if (side) {
      // Paralel kol: yolun bir karesinden boş karelerle başka bir karesine.
      const from = pickOne(L), prev = new Map([[from, -1]]), q = [from]; let end = -1; while (q.length && end < 0) { const v = q.shift(); for (const d of mixed([0, 1, 2, 3])) { const w = next(n, v, d); if (w < 0 || prev.has(w)) continue; if (L.includes(w)) { if (v !== from) { prev.set(w, v); end = w; break; } continue; } prev.set(w, v); q.push(w); } }
      if (end < 0) continue; const path = []; for (let v = end; v !== -1; v = prev.get(v)) path.push(v); path.forEach((v, i) => { if (!es.has(v)) { es.set(v, new Set()); mid.push(v); } for (const o of [path[i - 1], path[i + 1]]) if (o !== undefined) es.get(v).add(heading(n, v, o)); });
    }
    const tiles = Array(n * n).fill(null), straight = v => { const e = [...es.get(v)]; return e.length === 2 && Math.abs(e[0] - e[1]) === 2; }; for (const [v, e] of es) tiles[v] = shape(e);
    const main = mixed(L.filter(straight)), arm = mixed(mid.filter(straight)); if (main.length < 1 + lamps + sw || arm.length < side) continue;
    const put = (v, k) => { tiles[v].k = k; if (Math.random() < .5) tiles[v].rot = tiles[v].rot + 2 & 3; }; put(main[0], 'bat'); for (let i = 0; i < lamps; i++) put(main[1 + i], 'lamp'); if (sw) { put(main[1 + lamps], 'sw'); tiles[main[1 + lamps]].on = true; } if (side) put(arm[0], 'lamp');
    if (!flow(n, tiles).won) continue; if (sw) { const t = tiles[main[1 + lamps]]; t.on = false; if (flow(n, tiles).won) continue; }
    // Karıştır: şaşırtıcı parçalar eklenir, dönen her parça rastgele durur.
    for (let i = 0; i < tiles.length; i++) if (!tiles[i] && Math.random() < fill) tiles[i] = { k: pickOne(['I', 'L', 'L', 'T']), rot: 0, spare: true };
    for (const t of tiles) if (t) { t.sol = t.rot; if (turns(t)) t.rot = t.rot + (Math.random() * 4 | 0) & 3; t.a = t.rot; } const off = tiles.filter(t => turns(t) && !t.spare && !same(t, t.sol)).length; if (off < Math.min(3, L.length / 3) || flow(n, tiles).won) continue;
    return { n, tiles };
  }
}
// İpucu: yolun üstünde yanlış duran ilk parça ya da açık anahtar.
export const wrong = Q => Q.tiles.flatMap((t, i) => t && !t.spare && (t.k === 'sw' ? !t.on : turns(t) && !same(t, t.sol)) ? [i] : []);

Object.assign(Game.prototype, {
  circuitPlace() { return { ...this.roomsPlace(), n: this.circuit_?.n || 3 }; },
  circuitAt(i) { const P = this.circuitPlace(), s = P.S / P.n; return { x: P.x + (i % P.n + .5) * s, y: P.y + ((i / P.n | 0) + .5) * s, s }; },
  circuitSpots() { const Q = this.circuit_; return Q ? Q.tiles.flatMap((t, i) => t && (turns(t) || t.k === 'sw') ? [this.circuitAt(i)] : []) : []; },
  circuitDeal(k) { const b = makeCircuit(RULES[this.mode.id][k]); this.circuit_ = { ...b, k, f: flow(b.n, b.tiles), t: 0, won: 0, hints: 0, on: null, hold: 0, turned: 0, idle: 0, seen: false, tip: null, shock: 0 }; },
  circuitTurn(i) {
    const Q = this.circuit_, t = Q.tiles[i]; Q.idle = 0; if (t.k === 'sw') t.on = !t.on; else t.rot = t.rot + 1 & 3; this.say('tick', .8); this.circuitCheck();
  },
  circuitCheck() {
    const Q = this.circuit_, was = Object.values(Q.f.lamps).filter(v => v > LIT).length, bad = Q.f.short, f = Q.f = flow(Q.n, Q.tiles), P = this.circuitPlace();
    if (f.short && !bad) { Q.shock = 1; this.say('miss'); const b = this.circuitAt(Q.tiles.findIndex(t => t?.k === 'bat')); this.burst(b.x, b.y, '#ff5a3d', 18, .7); }
    if (f.won) { Q.won = .001; this.gain(Math.max(1, 5 - Q.hints), P.x + P.S / 2, P.y + P.S * .3); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.confetti(); this.say('star'); for (const i in f.lamps) { const a = this.circuitAt(+i); this.burst(a.x, a.y, '#ffe27a', 22, .9); } }
    else if (Object.values(f.lamps).filter(v => v > LIT).length > was) this.say('pop', .8);
  },
  circuitHint() {
    const Q = this.circuit_, list = wrong(Q); Q.idle = 0; if (!list.length) return; const i = pickOne(list), t = Q.tiles[i]; Q.hints++; Q.glow = { i, t: 1.4 }; if (t.k === 'sw') t.on = true; else while (!same(t, t.sol)) t.rot = t.rot + 1 & 3; this.say('pop', .6); this.circuitCheck();
  },
  circuit(dt, hands) {
    this.stars = this.mode.stars; if (!this.circuit_) this.circuitDeal(0); const Q = this.circuit_; Q.t += dt; Q.idle += dt; Q.shock = Math.max(0, Q.shock - dt * .7); if (Q.glow && (Q.glow.t -= dt) <= 0) Q.glow = null;
    for (const t of Q.tiles) if (t) { let d = (t.rot - t.a) % 4; if (d < 0) d += 4; t.a = d < .01 || d > 3.99 ? t.rot : (t.a + d * (1 - Math.exp(-dt * 18))) % 4; }
    if (Q.won) { Q.won += dt; if (Q.won > 3) { if (Q.k + 1 >= BOARDS) this.finish(); else this.circuitDeal(Q.k + 1); } return; }
    const P = this.circuitPlace(), s = P.S / Q.n, hit = p => { if (Math.hypot(p.x - P.tools.hint.x, p.y - P.tools.hint.y) < P.r * 1.2) return 'hint'; const c = Math.floor((p.x - P.x) / s), r = Math.floor((p.y - P.y) / s); if (c < 0 || r < 0 || c >= Q.n || r >= Q.n) return null; const t = Q.tiles[r * Q.n + c]; return t && (turns(t) || t.k === 'sw') ? r * Q.n + c : null; }, act = v => v === 'hint' ? this.circuitHint() : this.circuitTurn(v);
    if (Q.t < .7) return; if (this.touch) { for (const h of hands) if (h.tap) { h.tap = false; const v = hit(h.l[8]); if (v !== null) { act(v); if (Q.won) return; } } Q.tip = null; return; }
    Q.tip = hands[0] ? { x: hands[0].l[8].x, y: hands[0].l[8].y } : null; let v = Q.tip ? hit(Q.tip) : null;
    // Kareden kareye geçerken kenarda duran parmak iki parçayı birden çevirmez: yeni kareye biraz girmesi beklenir.
    if (v !== Q.on && typeof v === 'number' && typeof Q.on === 'number') { const a = this.circuitAt(v); if (Math.max(Math.abs(Q.tip.x - a.x), Math.abs(Q.tip.y - a.y)) > s * .42) v = Q.on; }
    if (v !== Q.on) { Q.on = v; Q.hold = 0; Q.turned = 0; } if (v === null) return;
    // İpucu elde bekleyince yinelenmez; parça ise durdukça döner.
    if (v === 'hint' && Q.turned) return; Q.hold += dt; if (Q.hold >= (Q.turned ? AGAIN : v === 'hint' ? 1 : HOLD)) { Q.hold = 0; Q.turned++; act(v); }
  },

  // ---- çizim
  circuitTile(x, t, i, s, f, t0) {
    const h = s / 2, arm = (e, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(0, 0); x.lineTo([0, h, 0, -h][e], [-h, 0, h, 0][e]); x.stroke(); }, live = f.won || Object.values(f.lamps).some(v => v > LIT);
    const es = ENDS[t.k], out = es.map(e => f.out[i][(e + t.rot) % 4]), tone = k => { const v = f.side[i][k]; return Math.abs(out[k]) > .1 && live && !f.short ? '#ffcb2e' : f.short && Math.abs(out[k]) > 1 ? '#ff5a3d' : v > 0 ? '#ff7a8a' : v < 0 ? '#6fb4ff' : '#a9a3c4'; };
    x.save(); x.rotate(t.a * Math.PI / 2); x.lineCap = 'butt'; es.forEach(e => arm(e, INK, s * .25)); if (turns(t)) { x.fillStyle = INK; x.beginPath(); x.arc(0, 0, s * .125, 0, TAU); x.fill(); } es.forEach((e, k) => arm(e, tone(k), s * .15)); if (turns(t)) { x.fillStyle = tone(0); x.beginPath(); x.arc(0, 0, s * .075, 0, TAU); x.fill(); }
    // Akan akım: noktalar artıdan eksiye yürür.
    if (live && !f.short) es.forEach((e, k) => { if (Math.abs(out[k]) < .1) return; for (let q = 0; q < 2; q++) { let u = (t0 * (.7 + Math.min(1, Math.abs(out[k])) * .5) + q / 2) % 1; if (out[k] < 0) u = 1 - u; x.fillStyle = '#fff'; x.beginPath(); x.arc([0, h, 0, -h][e] * u, [-h, 0, h, 0][e] * u, s * .04, 0, TAU); x.fill(); } });
    if (t.k === 'bat') { const w = s * .5, H = s * .72; x.fillStyle = INK; x.beginPath(); x.roundRect(-w * .24, -H / 2 - s * .09, w * .48, s * .14, s * .03); x.fill(); x.beginPath(); x.roundRect(-w / 2 - s * .03, -H / 2 - s * .03, w + s * .06, H + s * .06, s * .1); x.fill(); x.fillStyle = '#ffb81c'; x.beginPath(); x.roundRect(-w / 2, -H / 2, w, H * .36, [s * .08, s * .08, 0, 0]); x.fill(); x.fillStyle = '#4a3f78'; x.beginPath(); x.roundRect(-w / 2, -H / 2 + H * .36, w, H * .64, [0, 0, s * .08, s * .08]); x.fill(); x.fillStyle = '#ffffff50'; x.fillRect(-w * .36, -H / 2 + s * .03, w * .14, H - s * .06); x.strokeStyle = INK; x.lineWidth = s * .055; x.lineCap = 'round'; x.beginPath(); x.moveTo(-s * .07, -H * .32); x.lineTo(s * .07, -H * .32); x.moveTo(0, -H * .32 - s * .07); x.lineTo(0, -H * .32 + s * .07); x.stroke(); x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(-s * .07, H * .3); x.lineTo(s * .07, H * .3); x.stroke(); }
    if (t.k === 'sw') { x.lineCap = 'round'; const g = s * .2; x.fillStyle = INK; x.beginPath(); x.roundRect(-s * .27, -s * .33, s * .54, s * .66, s * .12); x.fill(); x.fillStyle = '#efeaff'; x.beginPath(); x.roundRect(-s * .23, -s * .29, s * .46, s * .58, s * .09); x.fill(); const a = t.lever ??= 0; x.strokeStyle = INK; x.lineWidth = s * .13; x.beginPath(); x.moveTo(0, g); x.lineTo(Math.sin(a) * g * 2, g - Math.cos(a) * g * 2); x.stroke(); x.strokeStyle = t.on ? '#1fc24a' : '#ff5a6e'; x.lineWidth = s * .08; x.stroke(); for (const y of [-g, g]) { x.fillStyle = INK; x.beginPath(); x.arc(0, y, s * .06, 0, TAU); x.fill(); } }
    x.restore();
    if (t.k === 'lamp') { // Ampul hep dik durur.
      const I = f.lamps[i] || 0, b = clamp(I * 1.15, 0, 1), on = I > LIT, r = s * .27; if (on) { const g = x.createRadialGradient(0, -s * .06, r * .3, 0, -s * .06, s * (.55 + b * .35)); g.addColorStop(0, `rgba(255,236,130,${.45 + b * .5})`); g.addColorStop(1, 'rgba(255,220,80,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -s * .06, s * (.55 + b * .35), 0, TAU); x.fill(); }
      x.fillStyle = INK; x.beginPath(); x.roundRect(-r * .56, r * .45, r * 1.12, r * 1.02, r * .2); x.fill(); x.fillStyle = '#b9b3d6'; x.beginPath(); x.roundRect(-r * .42, r * .6, r * .84, r * .74, r * .12); x.fill(); x.strokeStyle = INK; x.lineWidth = r * .1; x.beginPath(); for (const y of [.84, 1.08]) { x.moveTo(-r * .42, r * y); x.lineTo(r * .42, r * y); } x.stroke();
      x.fillStyle = on ? `rgb(255,${225 + b * 20 | 0},${150 - b * 60 | 0})` : '#e9e6f7'; x.strokeStyle = INK; x.lineWidth = s * .035; x.beginPath(); x.arc(0, -s * .06, r, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = on ? '#ff8a14' : '#8a83a8'; x.lineWidth = s * .03; x.lineCap = x.lineJoin = 'round'; x.beginPath(); [[-.38, .55], [-.38, -.05], [-.13, .2], [0, -.12], [.13, .2], [.38, -.05], [.38, .55]].forEach(([a, y], k) => x[k ? 'lineTo' : 'moveTo'](a * r, y * r - s * .06)); x.stroke(); x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(-r * .42, -r * .7, r * .2, r * .32, .6, 0, TAU); x.fill();
    }
  },
  circuitDraw(x) {
    const Q = this.circuit_; if (!Q || this.over) return; const { U, W, H } = this, P = this.circuitPlace(), { S, n } = P, s = S / n, t = this.clock, m = S * .022, main = x;
    // Kamerada pano yarı saydamdır; kablolar ve lambalar dolu çizilir.
    const see = this.touch ? 1 : .6; x.save(); if (see < 1) { const c = this.sheet ||= document.createElement('canvas'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } x = c.getContext('2d'); x.clearRect(0, 0, W, H); }
    x.fillStyle = INK; x.beginPath(); x.roundRect(P.x - m, P.y - m, S + m * 2, S + m * 2, S * .05); x.fill();
    for (let i = 0; i < n * n; i++) { const a = this.circuitAt(i), T = Q.tiles[i], can = turns(T) || T?.k === 'sw', f = clamp(Q.t * 4 - (i % n + (i / n | 0)) / n, 0, 1), k = s * .94 * f; if (!f) continue; x.fillStyle = !T ? '#2b2150' : can ? Q.won ? '#d8f7df' : '#f3f0ff' : '#cfc6f2'; x.beginPath(); x.roundRect(a.x - k / 2, a.y - k / 2, k, k, s * .13); x.fill(); }
    if (see < 1) { x = main; x.globalAlpha = see; x.drawImage(this.sheet, 0, 0); x.globalAlpha = 1; }
    if (Q.t > .35) { for (const lamps of [false, true]) Q.tiles.forEach((T, i) => { if (!T || (T.k === 'lamp') !== lamps) return; if (T.k === 'sw') { const to = T.on ? 0 : .7; T.lever = (T.lever ?? to) + (to - (T.lever ?? to)) * .25; } const a = this.circuitAt(i); x.save(); x.translate(a.x, a.y); this.circuitTile(x, T, i, s, Q.f, t); x.restore(); }); }
    if (Q.glow) { const a = this.circuitAt(Q.glow.i), z = s * (.46 + .03 * Math.sin(t * 9)); for (const [c, w] of [['#fff', .09], ['#ffb81c', .05]]) { x.strokeStyle = c; x.lineWidth = s * w; x.beginPath(); x.roundRect(a.x - z, a.y - z, z * 2, z * 2, s * .13); x.stroke(); } }
    // Kısa devrede pilin üstünde şimşek çakar.
    if (Q.f.short) { const a = this.circuitAt(Q.tiles.findIndex(T => T?.k === 'bat')), q = s * (.34 + .04 * Math.sin(t * 18)); x.save(); x.translate(a.x, a.y); x.fillStyle = '#ff3d2e'; x.strokeStyle = '#fff'; x.lineWidth = s * .05; x.lineJoin = 'round'; x.beginPath(); [[.15, -1], [-.6, .15], [-.08, .15], [-.2, 1], [.6, -.2], [.08, -.2]].forEach(([u, v], k) => x[k ? 'lineTo' : 'moveTo'](u * q, v * q)); x.closePath(); x.stroke(); x.fill(); x.restore(); }
    for (let i = 0; i < BOARDS; i++) { const X = P.chips.x + (i - (BOARDS - 1) / 2) * U * .062, on = i < Q.k || i === Q.k && Q.won; x.fillStyle = on ? '#ffd84d' : i === Q.k ? '#fff' : '#ffffff60'; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.arc(X, P.chips.y, U * .02, 0, TAU); x.fill(); x.stroke(); }
    const G = P.guide, mood = Q.won ? 'robot-sevinc' : Q.f.short ? 'robot-uzgun' : Q.idle > 14 ? 'robot-uyku' : Q.t < 1.8 ? 'robot-merhaba' : Object.values(Q.f.lamps).some(v => v > LIT) ? 'robot-tamam' : 'robot-dusun'; this.roomsBot(x, mood, G.x, G.y, G.s, { t, seed: 1, tilt: Q.shock > .3 ? Math.sin(t * 40) * .08 : 0, jump: Q.won ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!Q.won) { const p = P.tools.hint, r = P.r; x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = U * .007; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill(); x.stroke(); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', p.x, p.y + r * .08); }
    x.restore();
  },
  // Bekleme halkası elin de önündedir.
  circuitFront(x) { const Q = this.circuit_, { U } = this; if (!Q?.tip || Q.won || Q.on === null || Q.on === 'hint' && Q.turned || Q.hold < .04) return; const f = clamp(Q.hold / (Q.turned ? AGAIN : Q.on === 'hint' ? 1 : HOLD), 0, 1); x.save(); x.lineCap = 'round'; for (const [c, w] of [[INK, .016], ['#fff', .01]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(Q.tip.x, Q.tip.y, U * .042, -TAU / 4, -TAU / 4 + TAU * f); x.stroke(); } x.restore(); },
});
