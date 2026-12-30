// Pil labirenti: maskot çit labirentinde yürür, yoldaki bütün pilleri toplar, şakacı bulutlara yakalanmaz.
// Büyük pil bulutları kısa süre uyuşturur: o sırada dokunulan bulut dağılır, labirentin ortasına uçup yeniden toplanır.
// Klasik: altı labirent, üç can. Pil avı: 90 saniye, labirent bitince yenisi gelir, bulut yalnızca zaman kaybettirir. Sakin: iki yavaş bulut, can gitmez, robot köşeyi kendi döner.
// Labirentler sayıdan üretilir (plan), ezberlenmiş harita yoktur; aynı bölüm hep aynı labirenttir. Dünya: bir kare 1 birim, x sağa, z aşağı. Çizim hedge3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const WAYS = [[0, -1], [-1, 0], [0, 1], [1, 0]], SPEED = 4.1;
// Bölümler: labirentin eni ve boyu (yol kavşağı sayısı, eni tek), bulut sayısı, bulutun hızı, büyük pilin süresi, tohum.
export const LEVELS = [
  { n: 5, m: 5, foes: 2, v: 2.5, nap: 8, seed: 11 }, { n: 7, m: 5, foes: 3, v: 2.75, nap: 7.5, seed: 24 }, { n: 7, m: 6, foes: 3, v: 3, nap: 7, seed: 37 },
  { n: 7, m: 7, foes: 4, v: 3.2, nap: 6.5, seed: 41 }, { n: 9, m: 6, foes: 4, v: 3.4, nap: 6, seed: 58 }, { n: 9, m: 7, foes: 4, v: 3.55, nap: 5.5, seed: 63 },
];
export const RULES = { klasik: {}, pil: { free: true, loop: true }, sakin: { free: true, soft: true } };
// Bulutların huyları: iz süren, önünü kesen, dalgın gezen, utangaç (yaklaşınca kaçan).
export const MOODS = ['iz', 'on', 'dalgin', 'utangac'];
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'hedge', icon: 'simsir', lives: 3, plain: true, ownEnd: true, load: root => import('./hedge3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [60, 250, 600] }, { id: 'pil', how: 'hedgeHunt', def: { lives: 0, time: 90 }, stars: [70, 140, 230] }, { id: 'sakin', how: 'hedgeCalm', def: { lives: 0, calm: true }, stars: [100, 400, 750] }] });
SPRITES.push('simsir', 'pil');

// Labirent: sol yarı rastgele bir ağaç gibi açılır, sağ yarı onun aynasıdır; sonra çıkmaz yol kalmayana kadar çit kaldırılır. wall[z][x] true ise orada çit vardır.
export function plan({ n, m, seed }) {
  let s = seed * 7919 + 13; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, W = n * 2 + 1, D = m * 2 + 1, wall = Array.from({ length: D }, () => Array(W).fill(true)), half = (n + 1) / 2, node = (i, j) => [i * 2 + 1, j * 2 + 1], cut = (x, z) => { wall[z][x] = false; wall[z][W - 1 - x] = false; };
  const seen = new Set(), stack = [[half - 1, m - 1]]; seen.add(`${half - 1},${m - 1}`); cut(...node(half - 1, m - 1));
  while (stack.length) { const [i, j] = stack.at(-1), next = WAYS.map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < half && b < m && !seen.has(`${a},${b}`)); if (!next.length) { stack.pop(); continue; } const [a, b] = next[Math.floor(rnd() * next.length)]; seen.add(`${a},${b}`); cut(...node(a, b)); cut(i + a + 1, j + b + 1); stack.push([a, b]); }
  const ways = (x, z) => WAYS.filter(([a, b]) => !wall[z + b][x + a]);
  for (let pass = 0; pass < 9; pass++) { let left = 0; for (let j = 0; j < m; j++) for (let i = 0; i < half; i++) { const [x, z] = node(i, j); if (ways(x, z).length > 1) continue; left++; const shut = WAYS.filter(([a, b]) => wall[z + b][x + a] && x + a > 0 && z + b > 0 && x + a < W - 1 && z + b < D - 1), [a, b] = shut[Math.floor(rnd() * shut.length)]; cut(x + a, z + b); } if (!left) break; }
  // Uzun, çatalsız koridor kalmasın: yolların yarısından çoğu kavşak olana kadar birkaç çit daha açılır.
  const forks = () => { let k = 0; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (ways(...node(i, j)).length > 2) k++; return k / (n * m); };
  for (let i = 0; i < 400 && forks() < .56; i++) { const [x, z] = node(Math.floor(rnd() * half), Math.floor(rnd() * m)), [a, b] = WAYS[Math.floor(rnd() * 4)]; if (ways(x, z).length === 2 && wall[z + b][x + a] && x + a > 0 && z + b > 0 && x + a < W - 1 && z + b < D - 1 && ways(x + 2 * a, z + 2 * b).length < 4) cut(x + a, z + b); }
  return { W, D, wall, ways, start: node(half - 1, m - 1), home: node(half - 1, m >> 1) };
}

const key = (x, z) => x + ',' + z;
Object.assign(Game.prototype, {
  hedgeRules() { return RULES[this.mode?.id] || RULES.klasik; },
  hedgeStart(no = 0) {
    const R = this.hedgeRules(), L = LEVELS[no % LEVELS.length], M = plan(L), cells = new Map(), [sx, sz] = M.start, [hx, hz] = M.home;
    for (let z = 1; z < M.D - 1; z++) for (let x = 1; x < M.W - 1; x++) if (!M.wall[z][x] && Math.abs(x - sx) + Math.abs(z - sz) > 1) cells.set(key(x, z), { x, z, big: false });
    for (const x of [1, M.W - 2]) for (const z of [1, M.D - 2]) cells.get(key(x, z)).big = true;
    const foes = Array.from({ length: R.soft ? 2 : L.foes }, (_, i) => ({ no: i, mood: MOODS[R.soft ? 2 : i], x: hx, z: hz, dir: null, way: 0, face: 0, up: 1, wait: 1 + i * (R.soft ? 4 : 2.6), gone: 0 }));
    return { ...M, level: no, L, cells, all: cells.size, foes, x: sx, z: sz, dir: null, want: null, face: 2, way: 0, v: 0, step: 0, nap: 0, chain: 0, inv: 0, hit: 0, win: 0, t: 0, go: false, gift: null, cam: null };
  },
  hedgeOpen(Q, x, z, d) { return d != null && !Q.wall[z + WAYS[d][1]]?.[x + WAYS[d][0]]; },
  // İstenen yön: 0 yukarı, 1 sol, 2 aşağı, 3 sağ. Köşeye varmadan istenirse sırası gelince döner.
  hedgeTurn(d) { const Q = this.hedge_; if (!Q || this.wait > 0 || this.over) return; Q.want = d; Q.go = true; },
  // Yürüyen: x, z durduğu kare, dir gittiği yön, way o yönde aldığı yol (0-1).
  hedgeAt(o) { const [a, b] = o.dir == null ? [0, 0] : WAYS[o.dir]; return { x: o.x + a * o.way, z: o.z + b * o.way }; },
  hedgeMove(o, d, pick) { let left = d; while (left > 0) { if (o.dir == null) { o.dir = pick(o); if (o.dir == null) return; } const k = Math.min(left, 1 - o.way); o.way += k; left -= k; if (o.way < 1 - 1e-9) return; o.x += WAYS[o.dir][0]; o.z += WAYS[o.dir][1]; o.way = 0; const old = o.dir; o.dir = null; o.old = old; this.hedgeEat?.(o); o.dir = pick(o); } },
  hedgeEat(o) {
    const Q = this.hedge_; if (o !== Q) return; const k = key(Q.x, Q.z), c = Q.cells.get(k); if (!c) return; Q.cells.delete(k); const p = this.hedgePoint(c.x, c.z);
    Q.run = Q.t - (Q.last ?? -9) < .5 ? (Q.run || 0) + 1 : 0; Q.last = Q.t; this.series++; this.bestSeries = Math.max(this.bestSeries, this.series);
    if (c.big) { this.gain(3, p.x, p.y); this.burst(p.x, p.y, '#ffd766', 26); this.say('star'); Q.nap = Q.L.nap * (this.hedgeRules().soft ? 1.4 : 1); Q.chain = 0; for (const f of Q.foes) if (f.dir != null && !f.gone && f.up <= 0) this.hedgeBack(f); }
    else { this.gain(1); this.chime?.([0, 2, 4, 7, 9, 7, 4, 2][Q.run % 8], .38); }
    if (Q.cells.size === Math.floor(Q.all / 2) && !Q.gift) { Q.gift = { x: Q.home[0], z: Q.home[1], t: 12 }; this.say('star', 1.2); }
  },
  // Yolun ortasında geri dönmek.
  hedgeBack(o) { if (o.dir == null) return; const [a, b] = WAYS[o.dir]; o.x += a; o.z += b; o.way = 1 - o.way; o.dir = (o.dir + 2) % 4; },
  hedgePick(Q, R) {
    const hand = R.soft || !this.touch; if (this.hedgeOpen(Q, Q.x, Q.z, Q.want)) return Q.want; if (this.hedgeOpen(Q, Q.x, Q.z, Q.old)) return Q.old;
    // Sakin sürümde ve elle oynarken robot, tek yol kalan köşeyi kendi döner.
    if (hand && Q.old != null) { const l = [1, 3].map(k => (Q.old + k) % 4).filter(d => this.hedgeOpen(Q, Q.x, Q.z, d)); if (l.length === 1) return l[0]; } return null;
  },
  hedgeAim(f, Q) {
    const P = this.hedgeAt(Q), d = Math.hypot(P.x - f.x, P.z - f.z), corner = { x: f.no % 2 ? 1 : Q.W - 2, z: f.no < 2 ? 1 : Q.D - 2 }; if (Q.t % 19 > 14) return corner; const e = Q.dir ?? Q.face;
    if (f.mood === 'iz') return P; if (f.mood === 'on') return { x: P.x + WAYS[e][0] * 4, z: P.z + WAYS[e][1] * 4 }; if (f.mood === 'utangac') return d > 5 ? P : corner; return null;
  },
  hedgeRoam(f, Q) {
    let l = [0, 1, 2, 3].filter(d => this.hedgeOpen(Q, f.x, f.z, d)); if (l.length > 1 && f.old != null) l = l.filter(d => d !== (f.old + 2) % 4); const P = this.hedgeAt(Q), aim = Q.nap > 0 ? null : this.hedgeAim(f, Q), far = d => { const x = f.x + WAYS[d][0], z = f.z + WAYS[d][1]; return aim ? Math.hypot(x - aim.x, z - aim.z) : -Math.hypot(x - P.x, z - P.z); };
    if (!aim && !(Q.nap > 0) || Math.random() < .12) return l[Math.floor(Math.random() * l.length)]; return l.sort((a, b) => far(a) - far(b))[0];
  },
  hedge(dt, hands) {
    const Q = this.hedge_ ||= this.hedgeStart(), R = this.hedgeRules(); this.stars = this.mode?.stars; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.hit = Math.max(0, Q.hit - dt); if (Q.go) Q.nap = Math.max(0, Q.nap - dt);
    if (!this.touch) { const h = hands.find(h => !h.lost), U = Math.min(this.W, this.H); Q.pad = null; if (h) { const dx = h.c.x - this.W / 2, dy = h.c.y - this.H * .55, a = Math.abs(dx), b = Math.abs(dy); if (Math.max(a, b) > U * .11 && Math.abs(a - b) > U * .03) { Q.pad = a > b ? dx > 0 ? 3 : 1 : dy > 0 ? 2 : 0; if (Q.pad !== Q.want) this.hedgeTurn(Q.pad); } } }
    if (Q.win > 0) { this.hedgeWin(dt); return; } if (this.ending > 0) return;
    // Robot: ters yöne hemen, yana ise kavşakta döner.
    if (Q.hit <= 0 && Q.go) { if (Q.dir != null && Q.want === (Q.dir + 2) % 4) { this.hedgeBack(Q); Q.old = Q.dir; } const v = SPEED * (R.soft ? .85 : 1), x0 = this.hedgeAt(Q); this.hedgeMove(Q, v * dt, () => this.hedgePick(Q, R)); if (Q.dir != null) Q.face = Q.dir; const x1 = this.hedgeAt(Q), d = Math.abs(x1.x - x0.x) + Math.abs(x1.z - x0.z); Q.v += (d / dt - Q.v) * Math.min(1, dt * 14); Q.step += d; } else Q.v *= Math.exp(-dt * 10);
    if (!Q.cells.size) { Q.win = .001; const p = this.hedgePoint(Q.x, Q.z, 1.4); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 40); this.say('level'); this.party = Math.max(this.party || 0, 1.6); return; }
    const P = this.hedgeAt(Q); if (Q.gift) { Q.gift.t -= dt; if (Math.hypot(P.x - Q.gift.x, P.z - Q.gift.z) < .5 && !Q.gift.got && Q.gift.t > 0) { Q.gift.got = true; Q.gift.t = 0; const p = this.hedgePoint(Q.gift.x, Q.gift.z); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 30); this.say('star'); } }
    if (Q.go) for (const f of Q.foes) this.hedgeFoe(f, Q, R, P, dt);
  },
  // Bulut: önce ortada yükseklerde bekler, sırası gelince iner. Dağılınca (gone) çitlerin üstünden ortaya döner.
  hedgeFoe(f, Q, R, P, dt) {
    const [hx, hz] = Q.home; if (f.gone > 0) { f.gone = Math.max(0, f.gone - dt / 2.4); const k = f.gone; f.fx = hx + (f.ox - hx) * k; f.fz = hz + (f.oz - hz) * k; if (!f.gone) Object.assign(f, { x: hx, z: hz, dir: null, old: null, way: 0, up: 1, wait: .5 }); return; }
    if ((f.wait -= dt) > 0) return; if (f.up > 0) { f.up = Math.max(0, f.up - dt * 1.3); return; }
    const nap = Q.nap > 0; this.hedgeMove(f, (R.soft ? 1.7 : Q.L.v) * (nap ? .55 : 1) * dt, o => this.hedgeRoam(o, Q)); const p = this.hedgeAt(f); if (f.dir != null) f.face = f.dir; if (Math.hypot(p.x - P.x, p.z - P.z) > .58) return;
    if (nap) { f.gone = 1; f.ox = p.x; f.oz = p.z; Q.chain++; const s = this.hedgePoint(p.x, p.z, .5); this.gain(5 * Q.chain, s.x, s.y); this.burst(s.x, s.y, '#ffffff', 30, .8); this.say('pop'); this.puffs_ = { x: p.x, z: p.z, at: Q.t }; return; }
    if (Q.inv > 0) return; Q.inv = 2.4; Q.hit = R.soft ? .5 : 1; Q.v = 0; this.series = 0; const s = this.hedgePoint(P.x, P.z, .6); this.burst(s.x, s.y, '#bfe3ff', 22); this.say('bonk'); if (!R.free) { this.shake = .3; this.lose(1.2); }
    // Yakalayan bulut da ortaya döner ki robot kalkınca yeniden yakalamasın.
    f.gone = 1; f.ox = p.x; f.oz = p.z;
  },
  hedgeWin(dt) { const Q = this.hedge_, R = this.hedgeRules(), n = Q.level + 1; Q.win += dt; Q.v = 0; if (Q.win < 2.1) return; if (!R.free) this.lives = Math.min(this.def.lives, this.lives + 1); if (n >= LEVELS.length && !R.loop) { this.finish(); return; } this.hedge_ = this.hedgeStart(n); this.banner = { t: `${n + 1} / ${R.loop ? '∞' : LEVELS.length}`, at: this.clock }; },

  // ---- çizim
  // Düz görünüm: s bir karenin boyu; labirent sığmazsa robotu izler.
  hedgeView() {
    const { W, H } = this, Q = this.hedge_, tall = H > W, s = Math.max(W / (tall ? 9.4 : 17), Math.min(W / (Q.W + 1), H * .74 / Q.D)), P = this.hedgeAt(Q), lim = (span, all, p) => all <= span ? all / 2 : clamp(p, span / 2, all - span / 2); return { s, x: W / 2 - lim(W / s, Q.W, P.x + .5) * s, y: H * (tall ? .53 : .56) - lim(H * .76 / s, Q.D, P.z + .5) * s };
  },
  hedgePoint(x, z, up = .4) { if (this.deep_) return this.view.scene.point(x, z, up, this.W, this.H); const V = this.hedgeView(); return { x: V.x + (x + .5) * V.s, y: V.y + (z + .5 - up * .3) * V.s }; },
  hedgeDraw(x, dt = .016) {
    const Q = this.hedge_ ||= this.hedgeStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, P: this.hedgeAt(Q), foes: Q.foes.map(f => f.gone ? { x: f.fx, z: f.fz } : this.hedgeAt(f)), W, H, t: this.clock, dt, touch: this.touch, playing: this.wait <= 0 && !this.over }); this.deep_ = !!art; x.save();
    if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.hedgeFlat(x, Q); if (this.wait <= 0 && !this.over && (!Q.go || !this.touch)) this.hedgeAsk(x, Q); x.restore();
  },
  // Dört ok: başlamadan önce robotun çevresinde; kamerayla oynarken elin seçtiği yönü gösterir.
  hedgeAsk(x, Q) {
    const U = this.U, r = U * .05, cam = !this.touch, P = this.hedgeAt(Q), c = cam ? { x: this.W / 2, y: this.H * .55 } : this.hedgePoint(P.x, P.z, .5), far = U * (cam ? .17 : .15);
    WAYS.forEach(([a, b], d) => { const on = Q.pad === d, ok = cam || this.hedgeOpen(Q, Q.x, Q.z, d); if (!ok) return; const k = on ? 1.25 : Q.go ? .8 : 1 + .08 * Math.sin(this.clock * 6), R = r * k; x.save(); x.globalAlpha = on ? .95 : Q.go ? .42 : .95; x.translate(c.x + a * far, c.y + b * far); x.fillStyle = on || !Q.go ? '#ff3d7f' : '#ffffff'; x.strokeStyle = '#fff'; x.lineWidth = R * .13; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.stroke(); x.rotate([0, -1, 2, 1][d] * Math.PI / 2); x.fillStyle = on || !Q.go ? '#fff' : INK; x.beginPath(); for (const [u, v] of [[0, -.62], [.55, -.02], [.2, -.02], [.2, .55], [-.2, .55], [-.2, -.02], [-.55, -.02]]) x.lineTo(u * R, v * R); x.fill(); x.restore(); });
  },
  hedgeFlat(x, Q) {
    const { W, H } = this, V = this.hedgeView(), s = V.s; x.globalAlpha = this.touch ? 1 : .7; x.fillStyle = '#7fae55'; x.fillRect(0, 0, W, H); x.fillStyle = '#e3d3b4'; x.fillRect(V.x, V.y, Q.W * s, Q.D * s); x.fillStyle = '#2f7a34'; for (let z = 0; z < Q.D; z++) for (let i = 0; i < Q.W; i++) if (Q.wall[z][i]) x.fillRect(V.x + i * s - .5, V.y + z * s - .5, s + 1, s + 1); x.globalAlpha = 1;
    for (const c of Q.cells.values()) { const p = this.hedgePoint(c.x, c.z, 0), k = s * (c.big ? .95 : .5); x.drawImage(sprite('pil'), p.x - k / 2, p.y - k / 2, k, k); } if (Q.gift?.t > 0) { const p = this.hedgePoint(Q.gift.x, Q.gift.z, 0); x.fillStyle = '#ffb41f'; x.beginPath(); x.arc(p.x, p.y, s * .36, 0, TAU); x.fill(); }
    for (const f of Q.foes) { const q = f.gone ? { x: f.fx, z: f.fz } : this.hedgeAt(f), p = this.hedgePoint(q.x, q.z, f.up * 2), r = s * (f.gone ? .2 : .34); x.fillStyle = Q.nap > 0 ? '#8fa0c8' : '#fff'; for (const [a, b, k] of [[-.8, .25, .7], [.8, .25, .7], [0, -.2, 1]]) { x.beginPath(); x.arc(p.x + a * r, p.y + b * r, r * k, 0, TAU); x.fill(); } x.fillStyle = INK; for (const e of [-1, 1]) { x.beginPath(); x.arc(p.x + e * r * .32, p.y - r * .1, r * .15, 0, TAU); x.fill(); } }
    const P = this.hedgeAt(Q), p = this.hedgePoint(P.x, P.z, 0), k = s * 1.15, n = Q.win ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) { if (!(Q.inv > 0 && this.clock * 12 % 2 < .7)) x.drawImage(sprite(n), p.x - k / 2, p.y - k * .7, k, k); } else { x.fillStyle = INK; x.beginPath(); x.arc(p.x, p.y, s * .3, 0, TAU); x.fill(); }
  },
});
