// Işık dostları: gece çayırında çalılardan utangaç yaratıklar çıkar. Robot feneriyle yavaşça yanaşınca güvenirler, peşine takılıp ışık halkasına gelirler ve albüme girerler.
// Koşan robot onları ürkütür. Mor robot ağıyla dolaşır; feneri ona tutunca kaçar.
// Dünya: ortası sıfırdır, x sağa, y ekranda aşağı. Üç boyutlu çayır glimmer3d.js içindedir, açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite } from './games.js';
import { pixel } from './shield.js';
import { span } from './halo.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c2450', dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Yaratıklar. shy: ne kadar çabuk ürker, warm: ne kadar çabuk güvenir, v: peşten gelme hızı. İlk altısı birinci sayfada, sonrakiler ikincide; üçüncü sayfadan sonra ışıltılı olurlar.
export const PALS = [
  { c: '#7fe0a8', d: '#2f9a6a', shy: .8, warm: 1.1, v: 3.1 }, { c: '#ff9fc4', d: '#d0508a', shy: 1.2, warm: 1.0, v: 3.5 }, { c: '#7fb4ff', d: '#3a68d0', shy: .8, warm: .9, v: 3.0 }, { c: '#ffdf6a', d: '#e09a1c', shy: 1.1, warm: 1.0, v: 3.3 }, { c: '#ffab6a', d: '#c8602a', shy: 1.0, warm: .8, v: 2.9 }, { c: '#c79bff', d: '#7a48d0', shy: 1.0, warm: .9, v: 3.2 },
  { c: '#6fe6e8', d: '#1f98a8', shy: 1.3, warm: .9, v: 3.5 }, { c: '#ff7f78', d: '#c03848', shy: .9, warm: .7, v: 2.9 }, { c: '#b4e06a', d: '#5f9a28', shy: 1.1, warm: .8, v: 3.2 }, { c: '#f2f6ff', d: '#9fb0dc', shy: 1.0, warm: .8, v: 3.0 }, { c: '#7f86e8', d: '#343a90', shy: 1.4, warm: .7, v: 3.4 }, { c: '#fff0e0', d: '#ff8fb0', shy: 1.2, warm: .7, v: 3.2 }];
export const PAGE = 6, FAR = 3, NEAR = 2.3, RUN = 3.3, LAMP = 1.9;
export const RULES = { klasik: { lives: true, foe: 1, fear: 1, many: 1 }, sure: { foe: .9, fear: .9, many: 1.5 }, sakin: { foe: 0, fear: 0, many: 1 } };
const FLAT = ['robot-merhaba', 'robot-sevinc', 'robot-saskin'];
GAMES.push({ id: 'glimmer', icon: 'isik-dostlari', lives: 3, plain: true, ownEnd: true, load: root => import('./glimmer3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [10, 90, 180] }, { id: 'sure', how: 'glimmerRush', def: { lives: 0, time: 120 }, stars: [20, 100, 180] }, { id: 'sakin', how: 'glimmerCalm', def: { lives: 0, time: 180, calm: true }, stars: [50, 190, 290] }] });
SPRITES.push('isik-dostlari');

// Işık halkası ve çalılar ekranın biçimine göre yerleşir; üstteki sayaçların ve alttaki kayıt düğmesinin altına çalı gelmez.
export const home = (W, H) => { const [, b] = span(W, H); return { x: 0, y: H > W ? b * .38 : b * .22 }; };
export const bushes = (W, H) => { const [a, b] = span(W, H); return (H > W ? [[-.70, .06], [-.72, -.27], [-.26, -.46], [.30, -.47], [.74, -.22], [.70, .10], [-.72, .60], [.70, .56]] : [[-.74, .17], [-.80, -.27], [-.50, -.50], [-.06, -.62], [.38, -.50], [.76, -.12], [.76, .38]]).map(([x, y]) => ({ x: x * a, y: y * b })); };
// Çalının önü: yaratık buraya çıkıp bekler.
export const front = (p, h) => { const dx = h.x - p.x, dy = h.y - p.y, l = Math.hypot(dx, dy) || 1; return { x: p.x + dx / l * 1.25, y: p.y + dy / l * 1.25 }; };
// Halkaya gelen dostların oturduğu yer.
export const seat = (h, i) => { const a = Math.PI * (1.08 + i * .369); return { x: h.x + Math.cos(a) * 1.55, y: h.y + Math.sin(a) * 1.25 }; };
export const pageKinds = n => n % 3 === 2 ? [0, 7, 3, 10, 5, 11] : Array.from({ length: PAGE }, (_, i) => i + (n % 3) * PAGE);
export const line = Q => Q.pals.filter(p => p.st === 'izle').sort((a, b) => a.no - b.no);
// Yapay oyuncu: nereye yürümeli. most: kaç dostu birden götürür; care: eve dönerken adımlarını küçük tutar mı, mor robota ışık tutar mı.
export function advise(Q, most = 2, care = 1) {
  const m = Q.man, L = line(Q), F = Q.foe; if (care && F?.st === 'av' && [...L, ...Q.pals.filter(p => p.st === 'bekle' && dist(p, m) < 5)].some(p => dist(p, F) < 3.4)) return [F.x, F.y];
  const wait = Q.pals.filter(p => p.st === 'bekle' || p.st === 'cik').sort((a, b) => dist(a, m) - dist(b, m))[0]; let to = L.length >= most || !wait ? (L.length ? Q.home : null) : wait; if (!to) return [Q.home.x, Q.home.y - 1.2]; const d = dist(to, m), k = L.length && care ? Math.min(1, FAR * .86 / (d || 1)) : 1; return [m.x + (to.x - m.x) * k, m.y + (to.y - m.y) * k];
}

Object.assign(Game.prototype, {
  glimmerRules() { return RULES[this.mode?.id] || RULES.klasik; },
  glimmerStart() { const Q = { t: 0, page: 0, met: [], here: [], pals: [], foe: null, wait: 13, next: .6, done: 0, joy: 0, sad: 0, safe: 0, id: 0, no: 0, pops: [], goal: null, walk: 0, tall: this.H > this.W, man: { x: 0, y: 0, vx: 0, vy: 0, step: 0, face: 0 } }; this.glimmerPlace(Q); Q.man.x = Q.home.x; Q.man.y = Q.home.y - .2; return Q; },
  glimmerPlace(Q) { Q.home = home(this.W, this.H); Q.bush = bushes(this.W, this.H).map(b => ({ ...b, shake: 0 })); Q.reach = span(this.W, this.H); Q.tall = this.H > this.W; },
  glimmerScene() { const S = this.view?.scene; if (!S?.seat) return null; S.seat(this.W, this.H, this.glimmer_); return S; },
  glimmerPoint(x, y, h = 0) { const S = this.glimmerScene(); if (S) return S.see(x, y, h); const { W, H } = this, [a, b] = span(W, H), k = Math.min(W / a, H / b) / 2; return { x: W / 2 + x * k, y: H * .54 + (y - h) * k, s: k }; },
  glimmerGround(px, py) { const S = this.glimmerScene(); if (S) return S.from(px, py); const { W, H } = this, [a, b] = span(W, H), k = Math.min(W / a, H / b) / 2; return [(px - W / 2) / k, (py - H * .54) / k]; },
  glimmerSpots() { const Q = this.glimmer_; if (!Q || this.over || Q.done > 0) return []; return Q.pals.filter(p => p.st === 'bekle').map((p, i) => { const q = this.glimmerPoint(p.x, p.y, .4); return { x: q.x, y: q.y, r: q.s * .6, i }; }); },
  glimmerNew(Q) {
    const used = new Set(Q.pals.map(p => p.b)), L = Q.bush.map((b, i) => i).filter(i => !used.has(i) && i !== Q.last && dist(Q.bush[i], Q.man) > 1.6); if (!L.length) return; const b = L[Math.floor(Math.random() * L.length)], K = pageKinds(Q.page), miss = K.filter(k => !Q.met.includes(k) && !Q.pals.some(p => p.k === k)), k = miss.length && Math.random() < .72 ? miss[Math.floor(Math.random() * miss.length)] : K[Math.floor(Math.random() * K.length)], B = Q.bush[b]; Q.last = b;
    Q.pals.push({ id: Q.id++, k, gold: Q.page > 1, b, x: B.x, y: B.y, st: 'cali', t: 0, trust: 0, fear: 0, face: 0, step: 0, lost: 0, no: 0 }); B.shake = Q.t + 1.1; this.say('hoot', .25); },

  glimmer(dt, hands) {
    const Q = this.glimmer_ ||= this.glimmerStart(), R = this.glimmerRules(), h = Math.min(dt, .05); this.stars = this.mode?.stars; if (this.ending > 0) { Q.t += h; return; }
    if (Q.tall !== this.H > this.W) { this.glimmerPlace(Q); Q.pals = Q.pals.filter(p => p.st === 'ev'); Q.foe = null; Q.goal = null; Q.man.x = Q.home.x; Q.man.y = Q.home.y; }
    Q.t += h; for (const k of ['joy', 'sad', 'safe']) Q[k] = Math.max(0, Q[k] - h); Q.pops = Q.pops.filter(p => Q.t - p.t < .9); this.glimmerWalk(Q, h, hands);
    if (Q.done > 0) { if ((Q.done -= h) <= 0) { Q.page++; Q.met = []; Q.here = []; Q.pals = []; Q.fresh = Q.t; } for (const p of Q.pals) if (p.st === 'ev') this.glimmerSit(Q, p, h); return; }
    const out = Q.pals.filter(p => p.st !== 'ev' && p.st !== 'izle' && p.st !== 'kac').length, many = Math.min(4, Math.round((1 + Math.min(1.4, Q.page * .5 + Q.t / 80)) * R.many)); if ((Q.next -= h) <= 0) { Q.next = out < many ? 1.5 : .5; if (out < many) this.glimmerNew(Q); }
    this.glimmerPals(Q, R, h); if (R.foe && !(Q.done > 0)) this.glimmerFoe(Q, R, h);
  },
  // Parmak yakınsa robot yürür, uzaktaysa koşar. Dokunulan yer hedef olarak kalır.
  glimmerWalk(Q, h, hands) {
    const m = Q.man, K = this.glimmerPad; let x = 0, y = 0, V = 0; if (K?.dir) { [x, y] = K.dir; const l = Math.hypot(x, y) || 1; x /= l; y /= l; Q.goal = null; V = Q.pals.some(p => (p.st === 'bekle' || p.st === 'izle' || p.st === 'cik') && dist(p, m) < 4) ? 2.5 : 4.4; } else {
      let p = this.touch ? K : null; if (!this.touch) { const l = hands.find(o => o.id === Q.hand && !o.lost) || hands.find(o => !o.lost); Q.hand = l?.id ?? null; p = l?.l[8]; } if (p) Q.goal = this.glimmerGround(p.x, p.y); else if (!this.touch) Q.goal = null;
      if (Q.goal) { const dx = Q.goal[0] - m.x, dy = Q.goal[1] - m.y, d = Math.hypot(dx, dy); if (d > .3) { x = dx / d; y = dy / d; V = d > FAR ? 2.5 + 2.4 * clamp((d - FAR) / .8, 0, 1) : 2.5 * clamp((d - .2) / .6, .15, 1); } else if (this.touch && !p) Q.goal = null; } }
    const e = 1 - Math.exp(-h * 10), [a, b] = Q.reach; m.vx += (x * V - m.vx) * e; m.vy += (y * V - m.vy) * e; const nx = clamp(m.x + m.vx * h, -a * .92, a * .92), ny = clamp(m.y + m.vy * h, -b * .66, b * .80); m.v = Math.hypot(nx - m.x, ny - m.y) / (h || 1); m.step += m.v * h; Q.walk += m.v * h; m.x = nx; m.y = ny; for (const o of Q.bush) { const d = dist(o, m); if (d < .95) { m.x += (m.x - o.x) / (d || 1) * (.95 - d); m.y += (m.y - o.y) / (d || 1) * (.95 - d); if (m.v > .5) o.shake = Math.max(o.shake, Q.t + .2); } } m.go = m.v > .3; m.run = m.v > RUN; if (m.go) m.face = Math.atan2(m.vx, m.vy);
  },
  glimmerSit(Q, p, h) { const s = seat(Q.home, p.seat); this.glimmerStep(p, s.x, s.y, 2.8, h); if (!p.go) p.face += (0 - p.face) * Math.min(1, h * 5); },
  glimmerStep(p, x, y, V, h, stop = .06) { const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); p.go = d > stop; if (!p.go) return d; const v = Math.min(d - stop * .5, V * h); p.x += dx / d * v; p.y += dy / d * v; p.step += v; p.face = Math.atan2(dx, dy); return d; },
  glimmerScare(Q, p) { p.st = 'kac'; p.t = 0; p.b = Q.bush.reduce((a, b, i, L) => dist(b, p) < dist(L[a], p) ? i : a, 0); p.trust = 0; },
  glimmerPals(Q, R, h) {
    const m = Q.man, L = line(Q); L.forEach((p, i) => { p.i = i; }); for (const p of Q.pals) {
      const K = PALS[p.k]; p.t += h; const d = dist(p, m); if (p.st === 'ev') { this.glimmerSit(Q, p, h); continue; }
      if (p.st === 'cali') { if (p.t > 1.1) { p.st = 'cik'; p.t = 0; this.say('pop', .3); } continue; } if (p.st === 'cik') { const f = front(Q.bush[p.b], Q.home); if (this.glimmerStep(p, f.x, f.y, 2, h) < .1) { p.st = 'bekle'; p.t = 0; } }
      if (p.st === 'kac') { const b = Q.bush[p.b]; if (this.glimmerStep(p, b.x, b.y, 4.6, h) < .3 || p.t > 4) { p.gone = true; b.shake = Q.t + .5; } continue; }
      // Koşan robot yakındaysa ürker.
      if (R.fear && m.run && d < 2.7) p.fear += h / .5 * K.shy * R.fear; else p.fear = Math.max(0, p.fear - h * 1.2); if (p.fear >= 1) { this.glimmerScare(Q, p); this.series = 0; Q.sad = .6; this.say('bounce', .5); Q.pops.push({ x: p.x, y: p.y, k: '!', t: Q.t }); continue; }
      if (p.st === 'bekle') { p.go = false; if (d < NEAR) { p.t = 0; p.face = Math.atan2(m.x - p.x, m.y - p.y); p.trust += h * K.warm * (m.v < 1 ? 1.15 : .5); if (p.trust >= 1) { p.st = 'izle'; p.no = ++Q.no; p.i = L.length; L.push(p); p.lost = 0; Q.joy = .5; this.say('catch', .7); Q.pops.push({ x: p.x, y: p.y, k: 'kalp', t: Q.t }); } } else { p.trust = Math.max(0, p.trust - h * .25); if (p.t > (R.lives ? 11 : 16)) { p.st = 'kac'; p.t = 0; } } continue; }
      if (p.st !== 'izle') continue; const to = p.i ? L[p.i - 1] : m; if (d > 4.6 + p.i * .9) { p.lost += h; if (p.lost > 1.4) { p.st = 'bekle'; p.t = 0; p.trust = .4; } } else p.lost = 0; if (dist(p, to) > .85) this.glimmerStep(p, to.x, to.y, K.v * (dist(p, to) > 1.8 ? 1.15 : 1), h, .8); else { p.go = false; p.face = Math.atan2(to.x - p.x, to.y - p.y); }
      if (dist(p, Q.home) < 1.5) this.glimmerFriend(Q, p); if (Q.done > 0) return;
    } Q.pals = Q.pals.filter(p => !p.gone);
  },
  glimmerFriend(Q, p) {
    const K = pageKinds(Q.page), fresh = !Q.met.includes(p.k); Q.row = Q.t - (Q.last2 ?? -9) < 2 ? Q.row + 1 : 0; Q.last2 = Q.t; const n = (fresh ? 5 : 2) + Math.min(3, Q.row) + (p.gold ? 2 : 0); this.gain(n); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series); p.st = 'ev'; p.t = 0; Q.joy = 1; Q.pops.push({ x: p.x, y: p.y, k: '+' + n, t: Q.t }); const q = this.glimmerPoint(p.x, p.y, .5); this.burst(q.x, q.y, PALS[p.k].c, fresh ? 24 : 10);
    if (fresh) { Q.met.push(p.k); p.seat = K.indexOf(p.k); this.say('star'); } else { p.st = 'kac'; p.t = 0; p.b = Q.bush.reduce((a, b, i, L) => dist(b, p) < dist(L[a], p) ? i : a, 0); p.happy = true; this.say('catch'); } // Zaten albümde olan selam verip çalısına döner.
    if (Q.met.length < K.length) return; this.gain(10); Q.done = 4; Q.joy = 4; Q.foe = null; Q.wait = 11; Q.pals = Q.pals.filter(p => p.st === 'ev'); this.say('level'); this.say('cheer');
  },
  glimmerFoe(Q, R, h) {
    const F = Q.foe, m = Q.man, [a, b] = Q.reach; if (!F) { if ((Q.wait -= h) > 0) return; const s = Math.random() < .5 ? -1 : 1; Q.foe = { x: s * (a + 1), y: (Math.random() - .6) * b * .7, st: 'av', lit: 0, face: 0, step: 0, t: 0 }; this.say('buzz', .5); return; }
    F.t += h; if (F.st === 'git') { this.glimmerStep(F, F.x < 0 ? -a - 2 : a + 2, F.y, 4.2, h, .3); if (Math.abs(F.x) > a + 1.4 || F.t > 6) { Q.foe = null; Q.wait = clamp(12 - Q.page * 1.5 - Q.t * .01, 5, 12) / R.foe; } return; }
    const near = dist(F, m) < LAMP; if (near) F.lit += h / .75; else F.lit = Math.max(0, F.lit - h * .6); if (F.lit >= 1) { F.st = 'git'; F.t = 0; this.gain(3); Q.joy = .8; Q.pops.push({ x: F.x, y: F.y, k: '+3', t: Q.t }); this.say('bonk'); const p = this.glimmerPoint(F.x, F.y, .8); this.burst(p.x, p.y, '#a78bff', 20); return; }
    const L = Q.pals.filter(p => p.st === 'bekle' || p.st === 'izle' || p.st === 'cik').sort((p, q) => dist(p, F) - dist(q, F)), T = L[0], V = (1.15 + Math.min(1, Q.page * .16 + Q.t * .003)) * (near ? .35 : 1) * R.foe; if (T) this.glimmerStep(F, T.x, T.y, V, h, .1); else this.glimmerStep(F, Math.sin(F.t * .5) * a * .5, -b * .2 + Math.cos(F.t * .4) * b * .2, V * .8, h, .1);
    if (!T || dist(T, F) > .6 || Q.safe > 0) return; F.st = 'git'; F.t = 0; F.won = true; Q.safe = 2; Q.sad = 1.4; this.series = 0; this.shake = .2; this.say('miss'); this.say('bonk', .6); for (const p of R.lives ? [T] : line(Q).concat(T)) if (p.st !== 'kac') this.glimmerScare(Q, p); if (R.lives) this.lose(1);
  },

  // ---- çizim
  glimmerDraw(x, dt = .016) {
    const Q = this.glimmer_ ||= this.glimmerStart(), { W, H } = this, end = this.over || this.ending > 0, S = this.glimmerScene(), art = S?.render?.({ Q, W, H, t: this.clock, dt, end }), R = this.glimmerRules(); x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.glimmerFlat(x, Q); if (end) { x.restore(); return; }
    x.lineCap = x.lineJoin = 'round'; const m = Q.man, L = line(Q);
    // Yürüme halkası: parmak bunun dışına çıkarsa robot koşar ve dostlar ürker.
    if (R.fear && (L.length || Q.pals.some(p => p.st === 'bekle' && dist(p, m) < 4.2)) && !(Q.done > 0)) { x.setLineDash([Math.max(6, H * .012), Math.max(8, H * .018)]); x.lineWidth = Math.max(2.5, H * .005); x.strokeStyle = m.run ? '#ff8a3a' : 'rgba(255,246,200,.62)'; x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, p = this.glimmerPoint(m.x + Math.cos(a) * FAR, m.y + Math.sin(a) * FAR); x.lineTo(p.x, p.y); } x.stroke(); x.setLineDash([]); }
    for (const p of Q.pals) { if (p.st !== 'bekle' && p.st !== 'izle') continue; const q = this.glimmerPoint(p.x, p.y, 1.45), r = q.s * .27; if (p.fear > .15) { x.fillStyle = '#ff7a2e'; x.beginPath(); x.arc(q.x, q.y, r * (1 + p.fear * .35), 0, TAU); x.fill(); x.fillStyle = '#fff'; x.font = `800 ${r * 1.6}px Rubik, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', q.x, q.y + r * .08); } else if (p.st === 'bekle' && (p.trust > .02 || dist(p, m) < 5)) heart(x, q.x, q.y, r, p.trust, this.clock); }
    for (const o of Q.pops) { const u = (Q.t - o.t) / .9, q = this.glimmerPoint(o.x, o.y, 1.2 + u * .9), r = q.s * .3; x.globalAlpha = 1 - u * u; if (o.k === 'kalp') heart(x, q.x, q.y, r * (1 + u * .5), 1, 0); else { x.font = `800 ${r * 1.9}px Rubik, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = r * .35; x.strokeText(o.k, q.x, q.y); x.fillStyle = o.k === '!' ? '#ff8a3a' : '#ffe14a'; x.fillText(o.k, q.x, q.y); } x.globalAlpha = 1; }
    if (Q.foe?.st === 'av') { const F = Q.foe, q = this.glimmerPoint(F.x, F.y, 2.05), r = q.s * .26; if (F.lit > .02) { x.strokeStyle = INK; x.lineWidth = r * .6; x.beginPath(); x.arc(q.x, q.y, r, 0, TAU); x.stroke(); x.strokeStyle = '#ffe14a'; x.lineWidth = r * .4; x.beginPath(); x.arc(q.x, q.y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, F.lit)); x.stroke(); } }
    // Albüm sayfası: bulunanlar renkli, bulunmayanlar gölge.
    const tall = H > W, u = clamp(Math.min(W, H) * .036, 14, 27), K = pageKinds(Q.page), w = u * (K.length * 1.95 + .7), y = tall ? Math.max(H * .19, 132) : u * 1.5, a = tall ? W / 2 - w / 2 : Math.min(W / 2 - w / 2, W - 292 * pixel(W, H) - w); x.fillStyle = Q.done > 0 ? '#c98a12e8' : '#1a2250d8'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = u * .09; x.beginPath(); x.roundRect(a, y - u * 1.1, w, u * 2.2, u * .7); x.fill(); x.stroke(); K.forEach((k, i) => { const X = a + u * (1.33 + i * 1.95), has = Q.met.includes(k), pop = has && Q.met.at(-1) === k ? 1 + .35 * Math.max(0, 1 - (Q.t - Q.last2) * 2) : 1; drawPal(x, k, X, y + u * .06, u * 1.5 * pop, has, Q.page > 1); }); x.restore();
  },
  glimmerFlat(x, Q) {
    const { W, H } = this, u = this.glimmerPoint(0, 0).s, at = (o, h = 0) => this.glimmerPoint(o.x, o.y, h), ball = (o, r, c, h = 0) => { const p = at(o, h); x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, r * u, 0, TAU); x.fill(); return p; }; if (this.touch) { x.fillStyle = '#1c3f3a'; x.fillRect(0, 0, W, H); } ball(Q.home, 1.6, '#ffe98a40'); ball(Q.home, 1.3, '#ffe98a40'); for (const p of Q.pals) if (p.st !== 'cali') { const q = at(p, .4); drawPal(x, p.k, q.x, q.y, u * .95, true, p.gold); } for (const b of Q.bush) { const s = b.shake > Q.t ? .08 * Math.sin(Q.t * 40) : 0; for (const [a, c, r] of [[-.4, .1, .5], [.4, .1, .5], [0, -.2, .6]]) ball({ x: b.x + a + s, y: b.y + c }, r, '#2f7a4c'); }
    if (Q.foe) { const p = ball(Q.foe, .5, '#8a3ff0', .4); x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(p.x + s * u * .18, p.y - u * .06, u * .1, 0, TAU); x.fill(); } } ball(Q.man, LAMP, '#ffe98a30'); const p = at(Q.man), im = sprite(Q.sad > 0 ? 'robot-saskin' : Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'); if (im) x.drawImage(im, p.x - u * .8, p.y - u * 1.3, u * 1.6, u * 1.6); else ball(Q.man, .45, '#fff');
  },
});
function heart(x, X, Y, r, k, t) { x.save(); x.translate(X, Y); const b = 1 + (k > .02 ? .06 * Math.sin(t * 10) : 0); x.scale(b, b); const path = () => { x.beginPath(); x.moveTo(0, r * .95); x.bezierCurveTo(-r * 1.6, -r * .05, -r * .85, -r * 1.25, 0, -r * .48); x.bezierCurveTo(r * .85, -r * 1.25, r * 1.6, -r * .05, 0, r * .95); }; path(); x.fillStyle = '#1c2450c0'; x.fill(); x.save(); x.clip(); x.fillStyle = '#ff5a86'; x.fillRect(-r * 1.4, r - r * 1.95 * k, r * 2.8, r * 2.2); x.restore(); path(); x.strokeStyle = '#fff'; x.lineWidth = r * .18; x.stroke(); x.restore(); }
// Küçük yaratık resmi: albüm, simge ve düz çizim. has yoksa gölge.
export function drawPal(x, k, X, Y, s, has = true, gold = false) {
  const P = PALS[k], c = has ? P.c : '#5a669c', d = has ? P.d : '#48548a'; x.save(); x.translate(X, Y); x.scale(s, s); x.lineCap = x.lineJoin = 'round'; const o = (f, a, b, rx, ry = rx, q = 0) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, rx, ry, q, 0, TAU); x.fill(); }, tri = (f, ...p) => { x.fillStyle = f; x.beginPath(); for (const [a, b] of p) x.lineTo(a, b); x.fill(); };
  if (gold && has) o('rgba(255,236,140,.45)', 0, .02, .52);
  if (k === 0) { x.strokeStyle = d; x.lineWidth = .05; x.beginPath(); x.moveTo(0, -.3); x.lineTo(0, -.42); x.stroke(); o(d, -.11, -.44, .12, .06, .4); o(d, .11, -.44, .12, .06, -.4); } else if (k === 1) for (const i of [-1, 1]) { o(c, i * .15, -.38, .085, .2, i * .18); o(d, i * .15, -.37, .04, .13, i * .18); } else if (k === 2) for (const i of [-1, 1]) tri(has ? '#fff3c8' : d, [i * .1, -.26], [i * .27, -.2], [i * .27, -.46]); else if (k === 3) for (const i of [-1, 1]) { o(d, i * .38, -.1, .17, .2, i * .5); o(d, i * .35, .17, .12, .13); } else if (k === 4) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .12), q = .13; tri(d, [Math.cos(a - q) * .32, Math.sin(a - q) * .32], [Math.cos(a) * .5, Math.sin(a) * .5], [Math.cos(a + q) * .32, Math.sin(a + q) * .32]); } else if (k === 5) for (const i of [-1, 1]) { x.strokeStyle = d; x.lineWidth = .045; x.beginPath(); x.moveTo(i * .1, -.26); x.quadraticCurveTo(i * .12, -.4, i * .24, -.44); x.stroke(); o(has ? '#fff08a' : d, i * .25, -.44, .07); } else if (k === 6) { o(d, .36, -.08, .15, .22, .5); o(c, .42, -.24, .11); } else if (k === 8) for (const i of [-1, 1]) o(d, i * .34, -.22, .2, .1, i * -.7); else if (k === 9) for (const [a, b, r] of [[-.28, -.12, .18], [.28, -.12, .18], [-.12, -.28, .19], [.15, -.27, .18]]) o(c, a, b, r); else if (k === 10) { x.strokeStyle = has ? '#fff08a' : d; x.lineWidth = .08; x.beginPath(); x.arc(0, -.42, .13, .2, Math.PI - .2); x.stroke(); } else if (k === 11) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; o(d, Math.cos(a) * .34, .04 + Math.sin(a) * .34, .13); }
  o(c, 0, .04, .34, .32); if (k === 7) { x.fillStyle = d; x.beginPath(); x.ellipse(0, -.08, .43, .36, 0, Math.PI, 0); x.fill(); for (const [a, b, r] of [[-.2, -.2, .06], [.05, -.3, .07], [.24, -.17, .05]]) o(has ? '#fff' : c, a, b, r); } if (!has) { x.fillStyle = '#c4cdf0'; x.font = '800 .42px Rubik, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, .08); x.restore(); return; }
  for (const i of [-1, 1]) { o('#1a1c3a', i * .13, .06, .06, .075); o('#fff', i * .13 + .02, .03, .022); o('rgba(255,110,150,.55)', i * .22, .15, .05, .03); } x.strokeStyle = '#1a1c3a'; x.lineWidth = .028; x.beginPath(); x.arc(0, .13, .05, .2, Math.PI - .2); x.stroke(); x.restore();
}
