// Yapışkan top: maskot kocaman yapışkan topu çiftlikte yuvarlar; toptan küçük olan her şey yapışır, top büyür ve daha büyük şeyleri toplar. En son ahır yapışır, yeni çiftliğe geçilir.
// Elin ya da parmağın ekranın ortasına göre yeri topu sağa sola çevirir; el görünmeyince ya da parmak kalkınca top durur. Klavyede oklar.
// Klasik: üç can; topa süpürgeyle saldıran mor robot bir can götürür, top ondan yeterince büyükse o da yapışır. Süreli: 90 saniye. Sakin: mor robot yok, top çabuk büyür.
// Dünya: x sağa, z güneye doğru, birim metre; yön a = 0 kuzeye (-z) bakar. Görüntü clump3d.js içindedir, cihaz onu açamazsa aşağıdaki kuşbakışı düz çizim sürer.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const HALF = 24, FIRST = .34, LAST = 3.1, HOLD = .74;   // HALF: çiftliğin yarı kenarı. FIRST, LAST: topun ilk yarıçapı ve ahırın yapıştığı yarıçap. HOLD: yapışan şeyin topa göre en büyük boyu
export const RULES = { klasik: { rivals: [1, .7, 4], quick: 1.8, grow: 1 }, sure: { rivals: [1, .5, 2], quick: 1.8, grow: 1.7, free: true }, sakin: { rivals: [0, 0, 0], quick: 0, grow: 1.9, free: true, calm: true } };
// s: boyu (yarıçap gibi), p: puanı.
export const KINDS = {
  cilek: { s: .11, p: 1 }, elma: { s: .15, p: 1 }, havuc: { s: .17, p: 1 }, mantar: { s: .20, p: 1 }, misir: { s: .27, p: 1 }, karpuz: { s: .38, p: 2 }, kova: { s: .42, p: 2 }, kabak: { s: .50, p: 2 }, tavuk: { s: .46, p: 2 }, sepet: { s: .60, p: 3 }, fici: { s: .80, p: 3 }, korkuluk: { s: .95, p: 4 }, saman: { s: 1.05, p: 4 }, bank: { s: 1.0, p: 4 }, araba: { s: 1.25, p: 5 }, agac: { s: 1.5, p: 6, core: .5 }, traktor: { s: 1.95, p: 10 }, kulube: { s: 2.1, p: 10 }, ahir: { s: LAST * HOLD, p: 25, fat: 3.4 },
};
const FLAT = ['robot-merhaba', 'robot-sevinc'];
GAMES.push({ id: 'clump', icon: 'yapiskan-top', lives: 3, plain: true, ownEnd: true, load: root => import('./clump3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [150, 500, 1000] }, { id: 'sure', how: 'clumpRush', def: { lives: 0, time: 90 }, stars: [120, 250, 350] }, { id: 'sakin', how: 'clumpCalm', def: { lives: 0, time: 120, calm: true }, stars: [150, 330, 450] }] });
SPRITES.push('yapiskan-top');

// Çiftliği kurar: ahır kuzeyde, dört tarla köşelerde, aralarda yollar. Küçük şeyler oyuncunun başladığı yerde de vardır.
export function farm(seed) {
  const L = []; let no = 0, n = seed * 37 + 5; const r = () => hash(n++), put = (k, x, z, a = r() * TAU) => { L.push({ no: no++, k, x, z, a, tone: Math.floor(r() * 5), shake: 0 }); }, free = (x, z, R) => L.every(o => Math.hypot(o.x - x, o.z - z) > (KINDS[o.k].fat || KINDS[o.k].s) + R) && Math.hypot(x, z - 18) > R + 1.4, some = (k, cx, cz, w, d, many) => { for (let i = 0; i < many; i++) for (let q = 0; q < 14; q++) { const x = cx + (r() - .5) * w, z = cz + (r() - .5) * d; if (!free(x, z, KINDS[k].s + .1)) continue; put(k, x, z); break; } };
  put('ahir', 0, -20.4, 0); const turn = Math.floor(r() * 4), P = [[-13, 9], [13, 9], [-13, -8], [13, -8]];
  P.forEach(([cx, cz], i) => {
    const kind = (i + turn) % 4, rows = (k, a, b, da, db) => { for (let j = 0; j < a; j++) for (let q = 0; q < b; q++) put(k, cx + (j - (a - 1) / 2) * da, cz + (q - (b - 1) / 2) * db, (r() - .5) * .8); };
    if (kind === 0) { put('korkuluk', cx + .7, cz + .4, i % 2 ? -.4 : .4); rows('cilek', 7, 10, 1.4, .8); } else if (kind === 1) { put('traktor', cx, cz - 4.8, .5); rows('havuc', 7, 9, 1.4, .85); } else if (kind === 2) { some('kabak', cx, cz, 12, 10, 15); some('saman', cx, cz, 12, 10, 5); some('elma', cx, cz, 12, 10, 14); } else { for (const [x, z] of [[-5, -3.6], [0, -3.6], [5, -3.6], [-3.4, 3], [3.4, 3]]) put('agac', cx + x, cz + z); some('elma', cx, cz, 12, 10, 26); some('sepet', cx, cz, 12, 10, 3); }
  });
  put('kulube', -10, -21.4, .4); put('kulube', 10.5, -21.4, -.4); put('traktor', 6.5, -11, -.8); for (const [x, z] of [[-21, 0], [21, 0], [-21, -20], [21, -20], [-20.5, 20], [20.5, 20]]) put('agac', x, z);
  some('elma', 0, 17, 10, 7, 12); some('mantar', 0, 16, 13, 10, 12); some('cilek', 0, 14, 9, 8, 10); some('mantar', 0, 0, 44, 44, 22); some('misir', 0, 0, 44, 42, 26); some('karpuz', 0, 0, 42, 40, 18); some('kova', 0, 2, 40, 40, 12); some('tavuk', 0, 0, 40, 38, 14); some('sepet', 0, 0, 40, 40, 9); some('fici', 0, -4, 40, 34, 10); some('bank', 0, 0, 40, 40, 6); some('saman', 0, 0, 42, 42, 8); some('araba', 0, 0, 40, 40, 5); return L;
}
// Yapay oyuncu: yapışabilecek en kârlı şeyi seçer, büyük mor robottan kaçar.
export function seek(Q) {
  const b = Q.ball; for (const o of Q.foes) if (!o.out && o.s > b.r * HOLD && !(b.inv > 0)) { const d = Math.hypot(o.x - b.x, o.z - b.z); if (d < b.r + o.s + 2) { let x = b.x + (b.x - o.x) / d * 5, z = b.z + (b.z - o.z) / d * 5; if (Math.abs(x) > HALF - 3) x = b.x * .5; if (Math.abs(z) > HALF - 3) z = b.z * .5; return { x, z }; } }
  let best = null, top = 0; for (const o of Q.items) { const K = KINDS[o.k]; if (K.s > b.r * HOLD) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz), turn = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, -dz) - b.a), Math.cos(Math.atan2(dx, -dz) - b.a))), v = (K.p + K.s * 4) / (d + turn * (1.5 + b.r) + .8); if (o === Q.tired) continue; if (v > top) { top = v; best = o; } } return best;
}
Object.assign(Game.prototype, {
  clumpRules() { return RULES[this.mode?.id] || RULES.klasik; },
  clumpStart() { const Q = { seed: Math.floor(Math.random() * 900), t: 0, no: 0, got: 0, joy: 0, sad: 0, win: 0, rang: -1, steer: 0 }; this.clumpFarm(Q); return Q; },
  clumpFarm(Q) { const R = this.clumpRules(), [a, b, most] = R.rivals, n = Math.min(most, Math.floor(a + b * Q.no)); Q.items = farm(Q.seed + Q.no * 13); Q.ball = { x: 0, z: 18, r: FIRST, see: FIRST, a: 0, v: 0, inv: 2, hit: 9 }; Q.stuck = []; Q.age = 0; Q.win = 0; Q.farm = (Q.farm || 0) + 1; Q.foes = Array.from({ length: n }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (8 + i * 2), z: -6 - i * 3, a: 0, s: 1.0, out: 0, back: 0, way: i * 2.1, no: i })); },
  // [dönüş, hız]: el ya da parmak ekranda değilse top durur.
  clumpAim(Q, hands) {
    const side = x => { const d = (x / this.W - .5) / .30, k = clamp((Math.abs(d) - .10) / .9, 0, 1); return Math.sign(d) * k * (.45 + .55 * k); };
    if (this.touch) { const p = this.clumpPad; if (!p) return [0, 0]; if (p.dir || p.go) return [p.dir || 0, 1]; return p.on ? [side(p.x), 1] : [0, 0]; }
    const l = hands.filter(h => !h.lost), h = l.find(h => h.id === Q.hand) || l[0]; Q.hand = h?.id ?? null; return h ? [side(h.c.x), 1] : [0, 0];
  },
  clump(dt, hands) {
    const Q = this.clump_ ||= this.clumpStart(), R = this.clumpRules(), b = Q.ball, h = Math.min(dt, .05); this.stars = this.mode?.stars; Q.t += dt; Q.age += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); b.hit += dt; b.see += (b.r - b.see) * (1 - Math.exp(-h * 6)); if (this.ending > 0) { b.v = 0; return; }
    if (Q.win > 0) { Q.win -= dt; b.v *= Math.exp(-h * 3); if (Q.win <= 0) { Q.no++; this.clumpFarm(Q); this.say('go'); } return; }
    const [turn, go] = this.clumpAim(Q, hands); b.inv = Math.max(0, b.inv - h); Q.steer += (turn - Q.steer) * (1 - Math.exp(-h * 9)); b.a += Q.steer * 2.5 * h; const fast = (2.9 + b.r * 1.9) * (R.calm ? .85 : 1) * (1 - Math.abs(Q.steer) ** 1.5 * .6) * go; b.v += (fast - b.v) * (1 - Math.exp(-h * (go ? 3.5 : 5))); b.x += Math.sin(b.a) * b.v * h; b.z -= Math.cos(b.a) * b.v * h; const E = HALF - b.r * .8; if (Math.abs(b.x) > E || Math.abs(b.z) > E) { b.x = clamp(b.x, -E, E); b.z = clamp(b.z, -E, E); b.v *= Math.exp(-h * 4); if (go) { const g = Math.atan2(-b.x, b.z) - b.a; b.a += Math.sign(Math.atan2(Math.sin(g), Math.cos(g))) * 1.2 * h; } }
    // Çit ile yapı arasında sıkışan top çiftliğin ortasına doğru zıplar.
    if (!go || !Q.still || Math.hypot(b.x - Q.still.x, b.z - Q.still.z) > .7 + b.r * .3) Q.still = { x: b.x, z: b.z, t: Q.t }; else if (Q.t - Q.still.t > 1.6) { b.hop = .55; Q.still = null; this.say('bounce', .7); }
    if (b.hop > 0) { b.hop = Math.max(0, b.hop - h); const m = Math.hypot(b.x, b.z) || 1, q = (4 + b.r * 3) * h; b.x -= b.x / m * q; b.z -= b.z / m * q; }
    for (const o of Q.items) {
      const K = KINDS[o.k], dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz) || 1e-6; o.shake = Math.max(0, o.shake - h * 3); const F = K.fat || K.s; if (d > b.r + F) continue;
      if (K.s <= b.r * HOLD) { if (d < b.r + F * .35) this.clumpGet(Q, R, o, dx / d, dz / d); continue; }
      // Büyük şeye çarpan top yavaşlar ve çevresinden kayar; orta boy eşyayı önünde iter, ağaç, traktör ve yapılar yerinden oynamaz.
      if (b.hop > 0) continue; const gap = b.r * .92 + (K.core || F * .72); if (d < gap) { const push = K.s < 1.3 ? .75 : 0, l = gap - d; if (push) { o.x = clamp(o.x + dx / d * l * push, -HALF + K.s, HALF - K.s); o.z = clamp(o.z + dz / d * l * push, -HALF + K.s, HALF - K.s); } b.x -= dx / d * l * (1 - push); b.z -= dz / d * l * (1 - push); const into = Math.sin(b.a) * dx / d - Math.cos(b.a) * dz / d; if (into > .3 && go) { const side = Math.sin(b.a) * dz / d + Math.cos(b.a) * dx / d; if (Q.t - (o.touch ?? -9) > .5) o.side = side >= 0 ? 1 : -1; o.touch = Q.t; b.a -= o.side * 1.0 * into * h; b.x += dz / d * o.side * (1.4 + b.r) * h; b.z -= dx / d * o.side * (1.4 + b.r) * h; } if (into > .3 && b.v > 1.2) { if (o.shake <= 0) this.say('bonk', .5); o.shake = 1; b.v *= push ? .75 : into > .75 ? -.15 : .6; } }
    }
    if (Q.items.some(o => o.gone)) Q.items = Q.items.filter(o => !o.gone);
    for (const f of Q.foes) {
      if (f.out > 0) { f.out -= h; if (f.out <= 0) { f.s = Math.max(1, b.r * .85); f.x = b.x > 0 ? -HALF + 3 : HALF - 3; f.z = b.z > 0 ? -HALF + 4 : HALF - 4; f.back = 1; } continue; }
      const dx = b.x - f.x, dz = b.z - f.z, d = Math.hypot(dx, dz) || 1e-6, prey = f.s <= b.r * HOLD, near = d < 7 + b.r * 2.2 && Q.age > 12 && !(f.rest > 0); if (near && !prey && !(f.back > 0)) { f.run = (f.run || 0) + h; if (f.run > 5) { f.run = 0; f.rest = 5; } } f.rest = Math.max(0, (f.rest || 0) - h); f.back = Math.max(0, f.back - h); let wx, wz; if (f.back > 0) { wx = -dx / d; wz = -dz / d; } else if (near && !prey) { wx = dx / d; wz = dz / d; } else if (near) { wx = -dx / d * .7; wz = -dz / d * .7; } else { f.way += h * .5 * Math.sin(Q.t * .7 + f.no * 2); wx = Math.sin(f.way) * .5; wz = -Math.cos(f.way) * .5; if (Math.abs(f.x) > HALF - 3 || Math.abs(f.z) > HALF - 3) f.way = Math.atan2(-f.x, f.z); }
      const q = (R.quick + .15 * Q.no + b.r * .75) * h; f.x = clamp(f.x + wx * q, -HALF + 1, HALF - 1); f.z = clamp(f.z + wz * q, -HALF + 1, HALF - 1); if (Math.hypot(wx, wz) > .1) { const g = Math.atan2(wx, -wz) - f.a; f.a += Math.atan2(Math.sin(g), Math.cos(g)) * (1 - Math.exp(-h * 6)); } if (d > b.r + f.s * .55) continue;
      if (prey) { f.out = 14; Q.stuck.push({ k: 'mor', x: -dx / d, z: -dz / d, r: b.r, s: f.s, n: Q.got++ }); const p = this.clumpPoint(f.x, f.z, b.r); this.gain(10, p.x, p.y); this.burst(p.x, p.y, '#b07bff', 26); this.say('cheer', .7); Q.joy = 1.4; } else if (!(b.inv > 0) && !(f.back > 0)) { this.clumpHurt(Q, R, f); if (this.ending > 0) return; }
    }
  },
  clumpGet(Q, R, o, x, z) {
    const K = KINDS[o.k], b = Q.ball; o.gone = true; Q.stuck.push({ k: o.k, x, z, r: b.r, s: K.s, tone: o.tone, n: Q.got++ }); if (Q.stuck.length > 150) Q.stuck.shift(); b.r = Math.min(LAST + .4, b.r + R.grow * .5 * K.s ** 2.4 / (b.r + .12) ** 1.6 * .32); const p = this.clumpPoint(o.x, o.z, K.s); if (K.p > 2) this.gain(K.p, p.x, p.y); else this.gain(K.p); this.series++; this.bestSeries = Math.max(this.bestSeries, this.series);
    if (Q.t - Q.rang > .06) { Q.rang = Q.t; if (K.p > 4) this.say('boom', .5); else if (K.p > 1) this.say('pop', .7); else this.say('catch', .6); } if (K.p > 3) { this.burst(p.x, p.y, '#ffe07a', 16); Q.joy = .8; }
    if (o.k === 'ahir') { Q.win = 3; Q.joy = 3; this.say('goal'); this.say('cheer'); this.burst(this.W / 2, this.H * .45, '#ffd23a', 50); this.confetti?.(); if (!R.free && this.lives < 3) this.lives++; }
  },
  // Süpürge çarpınca son yapışanlar dökülür, top biraz küçülür, mor robot uzaklaşır.
  clumpHurt(Q, R, f) { const b = Q.ball, p = this.clumpPoint(b.x, b.z, b.r); Q.drop = { t: Q.t, list: Q.stuck.splice(-8), x: b.x, z: b.z, r: b.r }; b.r = Math.max(FIRST, b.r * .88); b.inv = 3; b.hit = 0; b.v *= -.6; f.back = 3; Q.sad = 1.3; this.series = 0; this.shake = .25; this.burst(p.x, p.y, '#8a3ff0', 26); this.say('punch', .8); this.say('miss'); if (!R.free) this.lose(1); },

  // ---- çizim
  clumpPoint(x, z, y = 0) { if (this.deep_) return this.view.scene.spot(x, z, y, this.W, this.H); const b = this.clump_.ball, s = Math.min(this.W, this.H) / (7 + b.see * 7); return { x: this.W / 2 + (x - b.x) * s, y: this.H * .56 + (z - b.z) * s, s }; },
  clumpDraw(x, dt = .016) {
    const Q = this.clump_ ||= this.clumpStart(), { W, H } = this, end = this.over || this.ending > 0, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, end, calm: !!this.clumpRules().calm }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.clumpFlat(x, Q);
    if (!end) { // Üstteki şerit: topun büyüklüğü ve ahıra kalan yol.
      const u = clamp(Math.min(W, H) * .030, 12, 24), y = H > W ? Math.max(H * .19, 132) : u * 1.7, w = clamp(W * .30, 130, 300), a = W / 2 - w / 2, k = clamp((Q.ball.see - FIRST) / (LAST - FIRST), 0, 1); x.fillStyle = '#10182ec8'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = u * .1; x.beginPath(); x.roundRect(a, y - u, w, u * 2, u); x.fill(); x.stroke(); const c = a + u * 1.1, e = a + w - u * 1.35; x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(c, y - u * .22, e - u * .9 - c, u * .44, u * .22); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.roundRect(c, y - u * .22, Math.max(u * .44, (e - u * .9 - c) * k), u * .44, u * .22); x.fill(); x.fillStyle = '#19c9d6'; x.strokeStyle = '#fff'; x.lineWidth = u * .12; x.beginPath(); x.arc(c + (e - u * .9 - c) * k, y, u * (.42 + .3 * k), 0, TAU); x.fill(); x.stroke();
      x.fillStyle = k >= 1 ? '#ff6a4a' : '#d8503c'; x.beginPath(); x.moveTo(e - u * .75, y + u * .55); x.lineTo(e - u * .75, y - u * .1); x.lineTo(e - u * .45, y - u * .55); x.lineTo(e, y - u * .75); x.lineTo(e + u * .45, y - u * .55); x.lineTo(e + u * .75, y - u * .1); x.lineTo(e + u * .75, y + u * .55); x.fill(); x.fillStyle = '#fff'; x.fillRect(e - u * .25, y, u * .5, u * .55);
    } x.restore();
  },
  clumpFlat(x, Q) {
    const { W, H } = this, P = (a, b) => this.clumpPoint(a, b), b = Q.ball, s = P(0, 0).s, a = P(-HALF, -HALF), dot = (u, v, r, f) => { const p = P(u, v); x.fillStyle = f; x.beginPath(); x.arc(p.x, p.y, r * s, 0, TAU); x.fill(); }; x.globalAlpha = this.touch ? 1 : .6; x.fillStyle = '#5f9a45'; x.fillRect(0, 0, W, H); x.fillStyle = '#8fc866'; x.fillRect(a.x, a.y, HALF * 2 * s, HALF * 2 * s); x.globalAlpha = 1; const C = { cilek: '#e8354a', elma: '#e8503c', havuc: '#ff8a2a', mantar: '#d9a066', misir: '#ffd23a', karpuz: '#2f8f4a', kova: '#8fa6c0', kabak: '#ff8a1e', tavuk: '#ffffff', sepet: '#c08a4a', fici: '#8a5a34', korkuluk: '#c9a04a', saman: '#e8c25a', bank: '#9a6a40', araba: '#c0503c', agac: '#3f8a45', traktor: '#d8402f', kulube: '#7a8fd0', ahir: '#c23a2c' }; for (const o of Q.items) dot(o.x, o.z, KINDS[o.k].fat || KINDS[o.k].s, C[o.k]);
    for (const f of Q.foes) if (!(f.out > 0)) dot(f.x, f.z, f.s * .7, '#8a3ff0'); dot(b.x, b.z, b.see, '#19c9d6'); const p = P(b.x - Math.sin(b.a) * b.see * 1.3, b.z + Math.cos(b.a) * b.see * 1.3), z = (1 + b.see) * s, n = Q.joy > 0 ? 'robot-sevinc' : 'robot-merhaba'; if (hasSprite(n)) x.drawImage(sprite(n), p.x - z / 2, p.y - z / 2, z, z);
  },
});
