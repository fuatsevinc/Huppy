// Pınardan Bahçeye'nin üç boyutlu bahçesi: çimenlikte ahşap kasa, içine su yolu oyulmuş taşlar, kayalı pınar, akan su, havuzda açan çiçekler ve maskot.
// Çimen, çiçek, kelebek ve kamera Çiçekten Resim'in bahçesinden (posy3d.js) gelir: kamera tam tepeden bakar, y = 0 düzlemi düz alanla örtüşür. Ölçü birimi kare boyudur (s).
import { ExtrudeGeometry, MeshPhysicalMaterial, MeshStandardMaterial, InstancedMesh, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Bed, spring } from './posy3d.js';
import { image, paint } from './snake3d.js';
import { HUES } from './posy-rules.js';
import { TONES } from './rill.js';
import { ENDS } from './rill-rules.js';
const TAU = Math.PI * 2, FLAT = -Math.PI / 2, MAX = 64, C = .15, S = .465, POOL = .31, KINDS = ['I', 'L', 'T', 'E'], TOP = .27, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open(root) { return new Rill([await image(root + 'cit/cimen.webp?v=1')]); }

// Taşın su yolu dışında kalan yüksek parçaları. Yukarısı +y; döndürülünce ekranın üstüne bakar.
function banks(k) {
  const L = [], poly = p => { const s = new Shape(); p.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); L.push(s); return s; }, nook = (x, y) => { const s = new Shape(), r = S - C; s.moveTo(x * S, y * S); s.lineTo(x * C, y * S); s.lineTo(x * C, y * (C + r * .45)); s.quadraticCurveTo(x * C, y * C, x * (C + r * .45), y * C); s.lineTo(x * S, y * C); s.closePath(); L.push(s); };
  if (k === 'I') for (const x of [1, -1]) poly([[x * C, S], [x * S, S], [x * S, -S], [x * C, -S]]);
  if (k === 'T') { poly([[-C, S], [-S, S], [-S, -S], [-C, -S]]); nook(1, 1); nook(1, -1); }
  if (k === 'L') { const a = new Shape(), r = S - C, q = S + C; a.moveTo(S, S); a.lineTo(C, S); a.absarc(S, S, r, Math.PI, Math.PI * 1.5, false); a.closePath(); L.push(a); const b = new Shape(); b.moveTo(-C, S); b.lineTo(-S, S); b.lineTo(-S, -S); b.lineTo(S, -S); b.lineTo(S, -C); b.absarc(S, S, q, Math.PI * 1.5, Math.PI, true); b.closePath(); L.push(b); }
  if (k === 'E') { const s = new Shape(), a = Math.asin(C / POOL); s.moveTo(C, S); s.lineTo(S, S); s.lineTo(S, -S); s.lineTo(-S, -S); s.lineTo(-S, S); s.lineTo(-C, S); s.lineTo(-C, POOL * Math.cos(a)); s.absarc(0, 0, POOL, TAU / 4 + a, TAU / 4 - a + TAU, false); s.closePath(); L.push(s); }
  const e = .025, g = new ExtrudeGeometry(L, { depth: TOP - .05 - e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 3, curveSegments: 14 }).rotateX(FLAT).translate(0, .05, 0); return g;
}
// Su yüzü: yolun tamamı, havuzda ortadaki göl de.
function water(k) {
  const s = new Shape(), w = C + .02, e = .5; if (k === 'L') { s.moveTo(-w, e); s.absarc(e, e, e + w, Math.PI, Math.PI * 1.5, false); s.lineTo(e, w); s.absarc(e, e, e - w, Math.PI * 1.5, Math.PI, true); }
  else if (k === 'E') { const r = POOL + .02, a = Math.asin(w / r); s.moveTo(w, e); s.lineTo(-w, e); s.lineTo(-w, r * Math.cos(a)); s.absarc(0, 0, r, TAU / 4 + a, TAU / 4 - a + TAU, false); }
  else { s.moveTo(-w, e); s.lineTo(-w, -e); s.lineTo(w, -e); if (k === 'T') { s.lineTo(w, -w); s.lineTo(e, -w); s.lineTo(e, w); s.lineTo(w, w); } s.lineTo(w, e); } s.closePath(); return new ShapeGeometry(s, 16).rotateX(FLAT);
}
// Taş: benekli yüzey, açık koyu lekeler ve birkaç kılcal çatlak. Su: üstünde ışık çizgileri dolaşan mavi.
const stone = (base, lo, hi) => { const t = paint(256, 256, x => { x.fillStyle = base; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { x.fillStyle = (i % 2 ? lo : hi) + '30'; x.beginPath(); x.ellipse(hash(i) * 256, hash(i + 90) * 256, 14 + hash(i + 4) * 34, 10 + hash(i + 6) * 22, hash(i + 2) * 3, 0, TAU); x.fill(); } for (let i = 0; i < 2600; i++) { x.fillStyle = (hash(i + 5) > .5 ? lo : hi) + '90'; x.fillRect(hash(i) * 256, hash(i + 3000) * 256, 1 + hash(i + 9) * 2.6, 1 + hash(i + 8) * 2.6); } for (let i = 0; i < 6; i++) { let X = hash(i + 70) * 256, Y = hash(i + 80) * 256, a = hash(i) * TAU; x.strokeStyle = lo + 'a0'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 6; k++) { a += (hash(i * 7 + k) - .5) * 1.4; X += Math.cos(a) * 12; Y += Math.sin(a) * 12; x.lineTo(X, Y); } x.stroke(); } }); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; return t; };
const ripple = () => { const t = paint(256, 256, x => { x.fillStyle = '#2aa6ea'; x.fillRect(0, 0, 256, 256); for (const [c, w, n] of [['#1583cc60', 16, 9], ['#8fe2ff90', 5, 13], ['#ffffffb0', 2, 9]]) { x.strokeStyle = c; x.lineWidth = w; for (let i = 0; i < n; i++) { const X = hash(i * 3 + w) * 256, Y = hash(i * 7 + w) * 256; for (const a of [-256, 0, 256]) for (const b of [-256, 0, 256]) { x.beginPath(); x.ellipse(X + a, Y + b, 14 + hash(i + w) * 26, 26 + hash(i + 2) * 34, hash(i) * 3, 0, 2 + hash(i + 1) * 3); x.stroke(); } } } }); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1.3, 1.3); return t; };

export class Rill extends Bed {
  board() { super.board(); this.posy = false; this.rill = true; }
  get fives() { return 99; }
  dress(pics) {
    super.dress(pics); const s = this.s, inst = (g, m, n = MAX) => { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; s.add(o); return o; };
    const rock = new MeshPhysicalMaterial({ map: stone('#b9b3a6', '#857d70', '#dedacf'), roughness: .85 }), clay = new MeshPhysicalMaterial({ map: stone('#cf7a4c', '#96492b', '#eba57a'), roughness: .6, clearcoat: .25 }), pale = new MeshPhysicalMaterial({ map: stone('#dfe6ee', '#a3b0c0', '#ffffff'), roughness: .5, clearcoat: .35 });
    this.wave = ripple(); const wet = new MeshPhysicalMaterial({ map: this.wave, roughness: .08, clearcoat: 1, clearcoatRoughness: .05, emissive: '#0a6fb0', emissiveIntensity: .28 }); this.kerb = {}; this.pond = {}; for (const k of KINDS) { const g = banks(k); this.kerb[k] = inst(g, k === 'E' ? clay : rock); this.pond[k] = inst(water(k), wet); this.pond[k].castShadow = false; if (k === 'E') this.well = inst(g, pale, 1); }
    // Köpük: suyun üstünde akıntıyla giden açık lekeler. Damla: pınarda ve açık uçta sıçrar.
    this.foam = inst(new SphereGeometry(.05, 10, 6).scale(.55, .18, 1.25), new MeshStandardMaterial({ color: '#eafaff', roughness: .3, emissive: '#bfeaff', emissiveIntensity: .35 }), 420); this.foam.castShadow = false; this.drops = inst(new SphereGeometry(.055, 12, 8), new MeshPhysicalMaterial({ color: '#7fd6ff', roughness: .05, clearcoat: 1, emissive: '#2a9be0', emissiveIntensity: .3 }), 260);
    this.bud = inst(mergeGeometries([new SphereGeometry(.12, 16, 12).scale(1, 1.1, 1), ...[0, 1, 2, 3].map(i => new SphereGeometry(.055, 10, 8).scale(.7, 1.3, .7).translate(Math.cos(i * TAU / 4) * .09, -.02, Math.sin(i * TAU / 4) * .09))]), new MeshStandardMaterial({ color: '#7f9a4a', roughness: .8 }), 8);
  }
  // Akan suyun bir taştaki yolu: a ucundan b ucuna (yoksa ortaya) u kadar ilerlemiş nokta ve yönü.
  way(a, b, u) { const V = e => e < 0 ? [0, 0] : [[0, -.5], [.5, 0], [0, .5], [-.5, 0]][e], [ax, az] = V(a), [bx, bz] = V(b), p = (1 - u) ** 2, q = u * u; return { x: ax * p + bx * q, z: az * p + bz * q, r: Math.atan2(-2 * (1 - u) * ax + 2 * u * bx, -2 * (1 - u) * az + 2 * u * bz) }; }
  render({ Q, P, W, H, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(P, W, H); this.size(W, H); const { n } = P, g = this.at(P.gx, P.gy), end = Q.phase === 'son' ? Q.end : -1, L = [this.heads, this.hearts, this.green, this.stones, this.grow, this.well, this.foam, this.drops, this.bud, ...Object.values(this.kerb), ...Object.values(this.pond)]; for (const o of L) o.count = 0;
    if (this.turf === -1 || this.set !== Q.tiles) { if (this.set !== Q.tiles) this.bloom = []; this.set = Q.tiles; this.turf = 0; for (let i = 0; i < n * n; i++) this.tiles.setColorAt(i, this.c.set(Q.tiles[i] ? '#c9b49a' : (i % n + (i / n | 0)) % 2 ? '#69b93f' : '#7fcb4c')); this.tiles.instanceColor.needsUpdate = true; }
    this.wave.offset.set(.04 * Math.sin(t * .7), -t * .35); const X = i => g.x + i % n + .5, Z = i => g.z + (i / n | 0) + .5, foam = (x, z, q, u, k = 1) => this.put(this.foam, x + q.x, .185, z + q.z, k * (.5 + .7 * Math.sin(Math.PI * clamp(u, .03, .97))), q.r);
    for (let i = 0; i < n * n; i++) {
      const T = Q.tiles[i], x = X(i), z = Z(i); if (!T) { for (let j = 0; j < 4; j++) this.put(this.grow, x + (hash(i * 3 + j) - .5) * .62, .06, z + (hash(i * 5 + j) - .5) * .62, .55 + hash(i + j) * .3, hash(i + j * 7) * TAU + .06 * Math.sin(t * 1.5 + i)); if (hash(i + 60) > .55) this.put(this.stones, x + .1, .09, z - .08, .5, hash(i) * TAU); continue; }
      const k = T.k === 'S' ? 'E' : T.k, v = Q.lvl[i], ry = -T.show * TAU / 4, spin = Math.abs(T.turn - T.show), lift = Math.min(.12, spin * .3), hop = Q.hint === i ? .03 + .03 * Math.sin(t * 6) : 0;
      this.put(T.k === 'S' ? this.well : this.kerb[k], x, lift + hop, z, 1, ry); if (v > .02) this.put(this.pond[k], x, .045 + .115 * v, z, 1, ry);
      const F = Q.F.wet.get(i); if (F && v > .7 && spin < .2) { const from = F.e, out = ENDS[T.k].map(e => (e + T.rot) % 4).filter(e => e !== from); for (const e of out.length ? out : [-1]) for (let j = 0; j < 3; j++) { const u = (t * .9 + j / 3 + hash(i + j * 9) * .12) % 1, q = this.way(from, e, u), o = (hash(i * 7 + j) - .5) * .13; foam(x + Math.cos(q.r) * o, z - Math.sin(q.r) * o, q, u); } }
      if (T.k === 'E') {
        // Susuz çiçek kapalı tomurcuktur; su gelince yaprakları açılır.
        const j = Q.goals.indexOf(i), far = end >= 0 ? Math.max(0, Math.sin((end - j * .15) * 7)) * Math.exp(-end * .7) : 0, u = clamp((v - .6) * 2.5, 0, 1); const B = this.bloom, b = B[j] = clamp((B[j] || 0) + (u > .5 ? dt * 1.8 : -dt * 2.5), 0, 1), q = spring(b);
        this.put(this.green, x, .20, z, .62 + .28 * b, j * 1.3 + .05 * Math.sin(t * 1.3 + j)); if (b < .5) this.put(this.bud, x, .30, z, 1 - b, j); if (q > .02) { this.put(this.heads, x, .22 + far * .3, z, q * (1.12 + far * .15), j + (1 - b) * 2 + .04 * Math.sin(t * 1.4 + j), .03 * Math.sin(t * 1.7 + j)); this.heads.setColorAt(this.heads.count - 1, this.c.set(HUES[TONES[j % 6]])); this.put(this.hearts, x, .22 + far * .3, z, q * 1.12); this.hearts.setColorAt(this.hearts.count - 1, this.c.set(TONES[j % 6] === 'y' ? '#e8741a' : '#ffcf2e')); }
      }
      if (T.k === 'S') { for (let j = 0; j < 7; j++) { const a = T.rot * -TAU / 4 - TAU / 4 + .75 + j / 6 * (TAU - 1.5); this.put(this.stones, x + Math.cos(a) * .37, .24, z + Math.sin(a) * .37, .46 + hash(j) * .18, j * 2.1); } for (let j = 0; j < 14; j++) { const u = (t * 1.1 + j / 14) % 1, a = j * 2.4, r = u * .22; this.put(this.drops, x + Math.cos(a) * r, .18 + Math.sin(u * Math.PI) * .75, z + Math.sin(a) * r, 1.35 - u * .6); } }
    }
    for (const { i, e } of Q.F.leaks) if (Q.lvl[i] > .7) { const [dx, dz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][e]; for (let j = 0; j < 8; j++) { const u = (t * 1.7 + j / 8 + hash(j) * .1) % 1, o = (hash(j + i) - .5) * .5 * u; this.put(this.drops, X(i) + dx * (.46 + u * .34) + dz * o, .20 + Math.sin(u * Math.PI) * .32, Z(i) + dz * (.46 + u * .34) + dx * o, (1.1 - u * .5) * .85); } }
    for (const o of L) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    this.flutter(n, g, P, W, H, t, end); if (this.lean.visible) this.cheer(Q, t, dt); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  cheer(Q, t, dt) { super.cheer({ joy: Q.joy, bad: Q.bad, hint: Q.hint !== null }, t, dt); }
}
