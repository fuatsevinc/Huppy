// Karşıya geç: maskot sıra sıra ilerler; yolda arabaların arasından, derede kütüklerin ve nilüfer yapraklarının üstünden, rayda trenden önce geçer.
// Klasik: üç can, yol bitmez. Süreli: 75 saniyede en uzağa, çarpınca yalnızca zaman gider. Sakin: az ve yavaş araba, geniş kütük, can gitmez, tren yok.
// Dünya: bir sıra 1 birim, x sağa (-4..4 yürünen sütunlar), sıra numarası ileri doğru büyür. Araç, kütük ve trenin yeri saatten hesaplanır. Çizim strider3d.js içindedir, cihaz onu açamazsa aşağıdaki düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = l => l[Math.floor(Math.random() * l.length)];
export const EDGE = 4, HOP = .17, RING = 26, TRAIN = { len: 17, v: 27, warn: 1.5 };
// Araçlar: boyu (birim) ve hangi zorlukta çıktığı.
export const CARS = { araba: 1.75, kamyonet: 2.0, minibus: 2.1, kamyon: 3.0, otobus: 3.7 };
export const RULES = { klasik: {}, sure: { free: true }, sakin: { free: true, soft: true } };
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'strider', icon: 'tabela', lives: 3, plain: true, ownEnd: true, load: root => import('./strider3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil'], modes: [{ id: 'klasik', stars: [25, 60, 120] }, { id: 'sure', how: 'striderRush', def: { lives: 0, time: 75 }, stars: [25, 55, 90] }, { id: 'sakin', how: 'striderCalm', def: { lives: 0, time: 120, calm: true }, stars: [20, 45, 80] }] });
SPRITES.push('tabela', 'pil', 'yol-minibus', 'yol-kamyonet');

// Yolun sıraları. way: her sırada açık kalması kesin olan sütun; ağaçlar ve yapraklar onu hiç kapatmaz, bu yüzden yol hep geçilir.
export class Path {
  constructor(soft = false) { this.soft = soft; this.rows = []; this.way = 0; this.last = 'cim'; for (let i = 0; i < 4; i++) this.rows.push(this.grass(i, i < 1 ? 0 : .10)); this.left = 0; }
  at(n) { while (this.rows.length <= n) this.more(); return this.rows[n]; }
  // Zorluk 0'dan 1'e, ilk 140 sırada büyür.
  hard(n) { return this.soft ? Math.min(.25, n / 400) : clamp((n - 4) / 140, 0, 1); }
  more() {
    const n = this.rows.length, k = this.hard(n), kinds = ['yol', 'yol', 'dere', ...(this.soft || n < 22 ? [] : ['ray'])].filter(t => t !== this.last || t === 'yol'), t = n < 6 ? 'yol' : pick(kinds); this.last = t;
    const many = t === 'ray' ? k > .5 ? int(1, 2) : 1 : t === 'yol' ? int(1, this.soft ? 2 : 2 + Math.round(k * 2)) : int(1, this.soft ? 1 : 2 + Math.round(k)); let dir = Math.random() < .5 ? 1 : -1;
    for (let i = 0; i < many; i++) { const at = this.rows.length; this.rows.push(t === 'yol' ? this.road(at, dir, i, many) : t === 'ray' ? this.rail(at, dir) : this.river(at, dir, i)); dir = -dir; }
    for (let i = int(1, this.soft ? 3 : k > .6 ? 2 : 3); i > 0; i--) this.rows.push(this.grass(this.rows.length, .16 + .14 * k));
  }
  grass(n, dense) { const old = this.way; if (n > 3 && Math.random() < .55) this.way = clamp(old + int(-2, 2), -EDGE, EDGE); const lo = Math.min(old, this.way), hi = Math.max(old, this.way), what = new Map(); for (let x = -EDGE; x <= EDGE; x++) if ((x < lo || x > hi) && Math.random() < dense) what.set(x, pick(['cam', 'cam', 'kaya', 'kutuk'])); return { n, kind: 'cim', what, seed: Math.random() * 999, pil: n > 3 && Math.random() < .22 ? { x: int(lo, hi) } : null }; }
  // Aynı sıradaki araçlar aynı hızla gider; aralarında en az 3,2 birim geçiş yeri kalır.
  road(n, dir, i, many) {
    const k = this.hard(n), v = dir * (this.soft ? .9 + Math.random() * .4 : 1.2 + 1.9 * k + Math.random() * (.6 + 1.1 * k)), gap = this.soft ? 7 : 5.4 - 1.7 * k, list = []; let x = Math.random() * 2; const names = this.soft ? ['araba', 'kamyonet', 'minibus'] : Object.keys(CARS);
    while (x < RING - 4) { const c = pick(names), l = CARS[c]; if (x + l + gap * .8 > RING) break; list.push({ kind: c, len: l, x: x + l / 2, tone: int(0, 5) }); x += l + gap * (.8 + Math.random() * .9); } return { n, kind: 'yol', v, list, from: Math.random() * RING, first: !i, final: i === many - 1, pil: Math.random() < .16 ? { x: int(-3, 3) } : null };
  }
  river(n, dir, i) {
    const k = this.hard(n); if (this.lily !== n - 1 && !this.soft && i === 0 && Math.random() < .3 || this.soft && Math.random() < .5) { this.lily = n; const what = new Map([[this.way, 'yaprak']]); for (let x = -EDGE; x <= EDGE; x++) if (Math.random() < (this.soft ? .7 : .42)) what.set(x, 'yaprak'); return { n, kind: 'dere', still: true, what, seed: Math.random() * 999, pil: Math.random() < .3 ? { x: this.way } : null }; }
    const v = dir * (this.soft ? .55 : .85 + .75 * k + Math.random() * .6), list = []; let x = 0; for (;;) { const l = this.soft ? 4 : pick(k > .5 ? [2, 3, 3] : [3, 3, 4]), gap = 1.5 + Math.random() * (this.soft ? .5 : 1.3); if (x + l + gap > RING) break; list.push({ kind: 'tomruk', len: l, x: x + l / 2 }); x += l + gap; } const slack = (RING - x) / list.length; list.forEach((o, j) => { o.x += slack * j; }); return { n, kind: 'dere', v, list, from: Math.random() * RING, seed: Math.random() * 999 };
  }
  rail(n, dir) { return { n, kind: 'ray', dir, every: 6.5 + Math.random() * 4, from: Math.random() * 6 }; }
}
// Akan bir şeyin şu anki yeri: halka -13..13 arasında döner.
export const place = (row, o, t) => ((o.x + row.from + row.v * t) % RING + RING) % RING - RING / 2;
// Tren: near geliş saati; x burnunun yeri, warn yaklaşırken 1'e çıkar. Yoksa null.
export function train(row, t) { const k = ((t + row.from) % row.every + row.every) % row.every, trip = (RING + TRAIN.len * 2) / TRAIN.v, start = row.every - trip; if (k < start - TRAIN.warn) return null; if (k < start) return { warn: (k - start + TRAIN.warn) / TRAIN.warn, x: null }; const s = (k - start) * TRAIN.v - RING / 2; return { warn: 1, x: row.dir * (s - TRAIN.len / 2) }; }

Object.assign(Game.prototype, {
  striderRules() { return RULES[this.mode?.id] || RULES.klasik; },
  striderStart() { return { path: new Path(this.striderRules().soft), t: 0, x: 0, n: 0, from: null, to: null, k: 1, face: 0, next: null, best: 0, hit: 0, how: '', inv: 0, go: false, safe: { x: 0, n: 0 }, idle: 0, got: 0, squash: 0 }; },
  // Yön: 0 ileri, 1 sol, 2 geri, 3 sağ. Zıplarken istenen, inince yapılır.
  striderGo(d) { const Q = this.strider_; if (!Q || this.wait > 0 || this.over || Q.hit > 0) return; if (Q.k < 1) { if (Q.k > .35) Q.next = d; return; } this.striderHop(d); },
  striderHop(d) {
    const Q = this.strider_, n = Q.n + [1, 0, -1, 0][d]; Q.face = d; Q.go = true; if (n < 0) { Q.squash = .15; return; } const row = Q.path.at(n), here = Q.path.at(Q.n); let x = Q.x + [0, -1, 0, 1][d];
    // Yandaki kütüğe adım kesirli kalır; karaya ve yaprağa inen en yakın sütuna oturur.
    if (row.kind !== 'dere' || row.still) x = Math.round(x); if (Math.abs(x) > EDGE + (row.kind === 'dere' && !row.still ? .6 : 0)) { if (here.kind !== 'dere' || d === 1 || d === 3) { Q.squash = .15; return; } x = clamp(x, -EDGE, EDGE); }
    if (row.kind === 'cim' && row.what.has(x)) { const near = [x - 1, x + 1].filter(v => Math.abs(v) <= EDGE && !row.what.has(v) && Math.abs(v - Q.x) < .75); if (!near.length) { Q.squash = .15; this.say('tick'); return; } x = near[0]; }
    Q.from = { x: Q.x, n: Q.n }; Q.to = { x, n }; Q.k = 0; this.say('bounce', 1.25);
  },
  striderLog(row, x, t) { return row.list.find(o => Math.abs(place(row, o, t) - x) < o.len / 2 + .12); },
  // Robotun şu anki yeri: x, n (kesirli sıra) ve yerden yükseklik.
  striderAt(Q = this.strider_) { if (Q.k >= 1) return { x: Q.x, n: Q.n, y: 0 }; const k = Q.k, e = k * k * (3 - 2 * k) * .35 + k * .65; return { x: Q.from.x + (Q.to.x - Q.from.x) * e, n: Q.from.n + (Q.to.n - Q.from.n) * e, y: Math.sin(k * Math.PI) * .55 }; },
  striderLand() {
    const Q = this.strider_, row = Q.path.at(Q.to.n); Q.x = Q.to.x; Q.n = Q.to.n; Q.k = 1; Q.idle = 0;
    if (row.kind === 'dere') { const ok = row.still ? row.what.has(Q.x) : this.striderLog(row, Q.x, Q.t); if (!ok) { this.striderDown('su'); return; } Q.dip = 1; }
    if (row.kind === 'cim' || row.still) Q.safe = { x: Q.x, n: Q.n }; const p = this.striderPoint(Q.x, Q.n, .6);
    if (Q.n > Q.best) { const by = Q.n - Q.best; Q.best = Q.n; this.gain(by, p.x, p.y); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); this.chime?.([0, 2, 4, 7, 9, 7, 4, 2][Q.n % 8], .3); if (Q.n % 50 === 0) { this.banner = { t: `${Q.n}`, at: this.clock }; this.party = Math.max(this.party || 0, 1); this.say('level'); } }
    this.striderPil(row, p); if (Q.next != null) { const d = Q.next; Q.next = null; this.striderHop(d); }
  },
  striderPil(row, p) { const Q = this.strider_; if (!row.pil || row.pil.got || Math.abs(row.pil.x - Q.x) > .5) return; row.pil.got = true; Q.got++; this.gain(3, p.x, p.y); this.burst(p.x, p.y, '#4dffa0', 20); this.say('star'); },
  striderDown(how) {
    const Q = this.strider_, R = this.striderRules(), a = this.striderAt(Q), p = this.striderPoint(a.x, a.n, .5), wet = how === 'su'; Q.how = how; Q.hit = 1.15; Q.next = null; Q.fell = a; Q.x = a.x; Q.n = Math.round(a.n); Q.k = 1; this.series = 0; this.burst(p.x, p.y, wet ? '#bfe9ff' : '#ffe27a', 26); this.say(wet ? 'splash' : 'bonk'); if (!R.free) { this.shake = .3; this.lose(1.2); }
  },
  strider(dt, hands) {
    const Q = this.strider_ ||= this.striderStart(), R = this.striderRules(); this.stars = this.mode?.stars; Q.t += dt; Q.inv = Math.max(0, Q.inv - dt); Q.squash = Math.max(0, Q.squash - dt); Q.dip = Math.max(0, (Q.dip || 0) - dt * 3); Q.path.at(Q.n + 24);
    if (!this.touch) this.striderHand(Q, hands, dt);
    if (Q.hit > 0) { if (this.ending > 0) return; Q.hit -= dt; if (Q.hit <= 0) { Q.hit = 0; Object.assign(Q, { x: Q.safe.x, n: Q.safe.n, k: 1, inv: 1.6, how: '' }); } return; } if (this.ending > 0) return;
    if (Q.k < 1) { Q.k += dt / HOP; if (Q.k >= 1) this.striderLand(); if (Q.hit > 0) return; } const a = this.striderAt(Q), row = Q.path.at(Math.round(a.n));
    if (Q.k >= 1 && row.kind === 'dere' && !row.still) { Q.x += row.v * dt; if (Math.abs(Q.x) > EDGE + 1.3 || !this.striderLog(row, Q.x, Q.t)) { this.striderDown('su'); return; } }
    if (Q.inv > 0) return; const near = Math.abs(a.n - row.n) < .42;
    if (row.kind === 'yol' && near && row.list.some(o => Math.abs(place(row, o, Q.t) - a.x) < o.len / 2 + .2)) this.striderDown('araba');
    else if (row.kind === 'ray' && near) { const T = train(row, Q.t); if (T?.warn && Q.bell !== row.n) { Q.bell = row.n; this.say('tick', 1.3); } if (T && T.x != null && Math.abs(T.x - a.x) < TRAIN.len / 2 + .2) this.striderDown('araba'); }
  },
  // Kamerada: el ortadan bir yana gidince bir adım; orada beklerse adımlar sürer.
  striderHand(Q, hands, dt) {
    const h = hands.find(h => !h.lost), U = this.U; Q.pad = null; Q.hold = Math.max(0, (Q.hold || 0) - dt); if (!h) { Q.held = null; return; } const dx = h.c.x - this.W / 2, dy = h.c.y - this.H * .55, a = Math.abs(dx), b = Math.abs(dy); if (Math.max(a, b) < U * .11) { Q.held = null; return; } if (Math.abs(a - b) < U * .03) return;
    Q.pad = a > b ? dx > 0 ? 3 : 1 : dy > 0 ? 2 : 0; if (this.wait > 0 || Q.k < 1) return; if (Q.held !== Q.pad) { Q.held = Q.pad; Q.hold = .55; this.striderGo(Q.pad); } else if (!Q.hold) { Q.hold = .34; this.striderGo(Q.pad); }
  },

  // ---- çizim
  striderView() { const { W, H } = this, Q = this.strider_, s = Math.max(W / 17, W / (H > W ? 9.6 : 17)), a = this.striderAt(Q); Q.cam = Q.cam == null ? a.n : Q.cam + (a.n - Q.cam) * .12; return { s, y: H * .68 + Q.cam * s }; },
  striderPoint(x, n, up = 0) { if (this.deep_) return this.view.scene.point(x, n, up, this.W, this.H); const V = this.striderView(); return { x: this.W / 2 + x * V.s, y: V.y - n * V.s - up * V.s * .5 }; },
  striderDraw(x, dt = .016) {
    const Q = this.strider_ ||= this.striderStart(), { W, H } = this, art = this.view?.scene?.render?.({ Q, A: Q.hit > 0 && Q.fell ? { ...Q.fell, y: 0 } : this.striderAt(Q), W, H, t: this.clock, dt, touch: this.touch, playing: this.wait <= 0 && !this.over, over: this.over }); this.deep_ = !!art; x.save();
    if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.striderFlat(x, Q); if (this.wait <= 0 && !this.over && (!Q.go || !this.touch)) this.striderAsk(x, Q); x.restore();
  },
  striderAsk(x, Q) {
    const U = this.U, r = U * .05, cam = !this.touch, a = this.striderAt(Q), c = cam ? { x: this.W / 2, y: this.H * .55 } : this.striderPoint(a.x, a.n, .5), far = U * (cam ? .17 : .15);
    [[0, -1], [-1, 0], [0, 1], [1, 0]].forEach(([a, b], d) => { if (!cam && d === 2) return; const on = Q.pad === d, R = r * (on ? 1.25 : Q.go ? .8 : d ? .9 : 1.15 + .1 * Math.sin(this.clock * 6)), hot = on || !Q.go && !d; x.save(); x.globalAlpha = Q.go ? on ? .7 : .22 : hot ? .95 : .8; x.translate(c.x + a * far, c.y + b * far); x.fillStyle = hot ? '#ff3d7f' : '#ffffff'; x.strokeStyle = '#fff'; x.lineWidth = R * .13; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.stroke(); x.rotate([0, -1, 2, 1][d] * Math.PI / 2); x.fillStyle = hot ? '#fff' : INK; x.beginPath(); for (const [u, v] of [[0, -.62], [.55, -.02], [.2, -.02], [.2, .55], [-.2, .55], [-.2, -.02], [-.55, -.02]]) x.lineTo(u * R, v * R); x.fill(); x.restore(); });
  },
  striderFlat(x, Q) {
    const { W, H } = this, V = this.striderView(), s = V.s, X = u => W / 2 + u * s, Y = n => V.y - n * s, lo = Math.max(0, Math.floor((V.y - H) / s) - 1), hi = Math.ceil(V.y / s) + 1; x.globalAlpha = this.touch ? 1 : .75; x.fillStyle = '#7fae55'; x.fillRect(0, 0, W, H);
    for (let n = hi; n >= lo; n--) { const r = Q.path.at(n), y = Y(n); x.fillStyle = { cim: n % 2 ? '#86b85a' : '#7fae55', yol: '#4d5058', dere: '#3f9fd0', ray: '#a08a70' }[r.kind]; x.fillRect(0, y - s / 2, W, s + 1); if (r.kind === 'ray') { x.fillStyle = '#5a5560'; x.fillRect(0, y - s * .25, W, s * .08); x.fillRect(0, y + s * .2, W, s * .08); const T = train(r, Q.t); if (T) { x.fillStyle = '#ff4d5e'; x.beginPath(); x.arc(X(-EDGE - 1), y, s * .2 * T.warn, 0, TAU); x.fill(); if (T.x != null) { x.fillStyle = '#d43c3c'; x.fillRect(X(T.x - TRAIN.len / 2), y - s * .42, TRAIN.len * s, s * .84); } } }
      if (r.what) for (const [u, w] of r.what) { x.fillStyle = w === 'cam' ? '#2f7a34' : w === 'kaya' ? '#9a9da6' : w === 'yaprak' ? '#69b84a' : '#9a6b3f'; x.beginPath(); x.arc(X(u), y, s * .38, 0, TAU); x.fill(); }
      if (r.list) for (const o of r.list) { const u = place(r, o, Q.t); x.fillStyle = r.kind === 'dere' ? '#8a5a33' : ['#e5484d', '#3b82f6', '#f5b82e', '#f4f4f6', '#23a26d', '#8b5cf6'][o.tone]; x.beginPath(); x.roundRect(X(u - o.len / 2 + .05), y - s * .36, (o.len - .1) * s, s * .72, s * .16); x.fill(); }
      if (r.pil && !r.pil.got) { const k = s * .6; x.drawImage(sprite('pil'), X(r.pil.x) - k / 2, y - k / 2, k, k); } }
    x.globalAlpha = 1; const a = Q.hit > 0 && Q.fell ? { ...Q.fell, y: 0 } : this.striderAt(Q), k = s * 1.2, n = Q.best > 0 && this.over ? 'robot-sevinc' : 'robot-merhaba'; if (Q.inv > 0 && this.clock * 12 % 2 < .7) return; if (hasSprite(n)) x.drawImage(sprite(n), X(a.x) - k / 2, Y(a.n) - k * .75 - a.y * s, k, k); else { x.fillStyle = INK; x.beginPath(); x.arc(X(a.x), Y(a.n) - a.y * s, s * .3, 0, TAU); x.fill(); }
  },
});
