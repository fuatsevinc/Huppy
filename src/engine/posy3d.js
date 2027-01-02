// Çiçekten Resim'in üç boyutlu bahçesi: çimenlikte ahşap kasalı bir tarh, kabarık toprak kareler, katmer çiçekler, çakıllar, kelebekler ve maskot.
// Kamera tam tepeden bakar: y = 0 düzlemi düz alanla bire bir örtüşür, sayılar ve dokunma yerleri hep doğrudur. Ölçü birimi posy.js'teki kare boyudur (s).
import { Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, Texture } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden, wood } from './chess3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { image, paint } from './snake3d.js';
import { HUES } from './posy-rules.js';
const TAU = Math.PI * 2, FLAT = -Math.PI / 2, MAX = 100, WILD = 70, TUFTS = 120, FOV = 30, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// Açılırken hafif büyüyüp yerine oturur.
export const spring = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
export async function open(root) { return new Bed(await Promise.all(['cit/cimen.webp?v=1'].map(n => image(root + n)))); }
const tex = (i, k) => { const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 4; t.needsUpdate = true; return t; };
export const tint = (g, f) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) C.push(...f(P.getX(i), P.getY(i), P.getZ(i))); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g; };
// Taç yaprağı: kökü ortada, ucu yuvarlak ve hafif kalkık. Kökte koyu, uçta açık; rengi her çiçek kendi verir.
function petal(l, w, lift, curl) {
  const g = new PlaneGeometry(2, 1, 2, 5), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i) + .5, q = w * Math.sin(Math.PI * Math.min(.985, .10 + .80 * v ** .9)) ** .7 * (v > .99 ? .55 : 1); P.setXYZ(i, u * q, Math.sin(lift) * v * l + curl * v * v * l - u * u * q * .28, Math.cos(lift) * v * l + (v > .99 ? (1 - u * u) * l * .06 : 0)); } g.computeVertexNormals(); return tint(g, (x, y, z) => { const v = clamp(Math.hypot(x, z) / l, 0, 1), k = .42 + .58 * v ** .8; return [k, k, k]; });
}
export function blossom() { const L = []; for (const [n, l, w, lift, curl, a0] of [[9, .47, .165, .14, -.10, 0], [8, .36, .135, .50, -.12, .35], [6, .24, .105, .88, -.10, .1]]) for (let i = 0; i < n; i++) L.push(petal(l, w, lift, curl).rotateY(a0 + i / n * TAU).translate(0, .10 + (.47 - l) * .14, 0)); return mergeGeometries(L); }
const leaves = () => mergeGeometries([0, 1, 2, 3].map(i => { const g = petal(.62, .13, .06, -.02); return g.rotateY(TAU / 8 + i * TAU / 4 + .1).translate(0, .05, 0); }));
export const pebbles = () => mergeGeometries([[-.13, .05, .19, 1.0], [.15, .09, .155, .78], [.02, -.14, .135, 1.12]].map(([x, z, r, k], i) => tint(new SphereGeometry(r, 18, 12).scale(1, .62, .82).rotateY(i * 1.1).translate(x, r * .45, z), () => [k * .80, k * .84, k * .92])));
export const tuft = () => mergeGeometries(Array.from({ length: 11 }, (_, i) => { const g = new PlaneGeometry(.075, .34, 1, 3).translate(0, .17, 0), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const v = P.getY(k) / .34; P.setX(k, P.getX(k) * (1 - v * .85)); P.setZ(k, v * v * .26 + v * .08); } g.rotateY(i * 2.4).translate(Math.sin(i * 2.4) * .22 * Math.sqrt(i / 11), 0, Math.cos(i * 2.4) * .22 * Math.sqrt(i / 11)); g.computeVertexNormals(); return tint(g, (x, y) => { const v = y / .34; return [.13 + .20 * v, .34 + .30 * v, .06 + .09 * v]; }); }));

// Toprak: koyu kahverengi topaklar, küçük taşlar ve kök parçaları.
const earth = () => paint(256, 256, x => { x.fillStyle = '#8a5c3c'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const X = hash(i) * 256, Y = hash(i + 500) * 256, r = 1.5 + hash(i + 77) ** 3 * 9; x.fillStyle = ['#6a4229', '#a37350', '#77492d', '#b98a63', '#5a3520'][i % 5] + '90'; x.beginPath(); x.ellipse(X, Y, r, r * .7, hash(i + 3) * 3, 0, TAU); x.fill(); } for (let i = 0; i < 26; i++) { x.fillStyle = '#d8c3a4b0'; x.beginPath(); x.arc(hash(i + 900) * 256, hash(i + 950) * 256, 1.6 + hash(i) * 2.2, 0, TAU); x.fill(); } });

export class Bed extends Garden {
  constructor(pics) { super(); this.s.remove(this.bot.root); this.dress(pics); }
  table() { this.yard = new Group(); this.s.add(this.yard); }
  board() { this.posy = true; this.leaves.visible = false; this.cam.fov = FOV; const k = this.sun; k.color.set('#fff0d2'); k.intensity = 3.1; k.position.set(-9, 20, -8); k.shadow.radius = 3; this.s.environmentIntensity = .72; }
  men() { this.d = new Object3D(); this.c = new Color(); }
  get fives() { return 5; }   // beşte bir kalın çıta
  dress([grass]) {
    const s = this.s, d = this.d, mesh = (g, m, p = s) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, inst = (g, m, n, p = s) => { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; p.add(o); return o; };
    const lawn = this.lawn = mesh(new PlaneGeometry(160, 160).rotateX(FLAT), new MeshStandardMaterial({ map: tex(grass, 26), roughness: .95, color: '#e6f2c8' }), this.yard); lawn.position.y = -.55; lawn.castShadow = false;
    const map = paint(1024, 1024, x => { for (let i = 0; i < 8; i++) { wood(x, 0, i * 128, 1024, 128, i % 2 ? ['#b07a45', '#6b4020', '#dcae74'] : ['#a56e3b', '#5f3819', '#d2a066'], i * 19 + 3); x.fillStyle = '#2b150788'; x.fillRect(0, i * 128, 1024, 5); x.fillStyle = '#ffe9c040'; x.fillRect(0, i * 128 + 5, 1024, 3); } }); this.deck = new MeshPhysicalMaterial({ map, roughness: .5, clearcoat: .4, clearcoatRoughness: .3 }); this.rimed = new MeshPhysicalMaterial({ map: paint(1024, 64, x => wood(x, 0, 0, 1024, 64, ['#7d4b26', '#3d200d', '#b27b47'], 7)), roughness: .45, clearcoat: .5, clearcoatRoughness: .25 });
    this.box = new Group(); s.add(this.box); this.tiles = inst(new RoundedBoxGeometry(.95, .24, .95, 3, .085), new MeshStandardMaterial({ map: earth(), roughness: .95 }), MAX); this.tiles.castShadow = false;
    const silk = new MeshPhysicalMaterial({ vertexColors: true, roughness: .5, sheen: .5, sheenRoughness: .5, side: DoubleSide }), green = new MeshStandardMaterial({ vertexColors: true, roughness: .6, side: DoubleSide, color: '#4fa83a' }); this.heads = inst(blossom(), silk, MAX); this.hearts = inst(mergeGeometries([new SphereGeometry(.105, 18, 10).scale(1, .75, 1), ...Array.from({ length: 12 }, (_, i) => new SphereGeometry(.022, 6, 5).translate(Math.cos(i / 12 * TAU) * .10, .02, Math.sin(i / 12 * TAU) * .10))]).translate(0, .25, 0), new MeshStandardMaterial({ roughness: .55 }), MAX); this.green = inst(leaves(), green, MAX);
    this.stones = inst(pebbles(), new MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .35 }), MAX); const herb = new MeshStandardMaterial({ vertexColors: true, roughness: .8, side: DoubleSide }), T = tuft(); this.grow = inst(T, herb, MAX * 3); this.tufts = inst(T, herb, TUFTS, this.yard); this.wild = inst(blossom(), silk, WILD, this.yard); this.wildH = inst(new SphereGeometry(.12, 12, 8).scale(1, .7, 1).translate(0, .24, 0), new MeshStandardMaterial({ color: '#ffcf2e', roughness: .6 }), WILD, this.yard); this.tufts.castShadow = this.wild.castShadow = this.wildH.castShadow = false;
    // Kelebekler: iki kanadı çırpılan boyalı yapraklar.
    const wing = c => paint(128, 128, x => { x.clearRect(0, 0, 128, 128); for (const [a, b, r, q] of [[60, 42, 50, 36], [48, 92, 36, 28]]) { x.beginPath(); x.ellipse(a, b, r, q, -.5, 0, TAU); x.fillStyle = '#2a1838'; x.fill(); x.beginPath(); x.ellipse(a - 3, b, r * .8, q * .76, -.5, 0, TAU); x.fillStyle = c; x.fill(); x.beginPath(); x.arc(a + r * .35, b - 4, 6, 0, TAU); x.fillStyle = '#fff'; x.fill(); } });
    this.flies = ['#ff9a2e', '#46b8ff', '#ff6fb8', '#ffe14d'].map((c, i) => { const g = new Group(), m = new MeshStandardMaterial({ map: wing(c), alphaTest: .4, side: DoubleSide, roughness: .7, emissive: c, emissiveIntensity: .15 }), W = [1, -1].map(q => { const o = mesh(new PlaneGeometry(.42, .42).translate(.21, 0, 0).rotateX(FLAT), m, g); o.scale.x = q; return o; }), b = mesh(new CylinderGeometry(.022, .016, .34, 8).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: '#2a1838' }), g); b.castShadow = false; s.add(g); return { g, W, r: i * 1.7 }; });
    this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root); s.add(this.lean); this.man.move(POSES.dur);
  }
  at(X, Y) { return { x: (X - this.W / 2) / this.P.s, z: (Y - this.H / 2) / this.P.s }; }
  put(o, x, y, z, k, ry = 0, rx = 0, ky = k) { const d = this.d; d.position.set(x, y, z); d.rotation.set(rx, ry, 0); d.scale.set(k, ky, k); d.updateMatrix(); o.setMatrixAt(o.count++, d.matrix); }
  place(P, W, H) {
    const key = [W, H, P.x, P.y, P.s, P.w, P.n, P.cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, D = H / P.s / 2 / Math.tan(FOV * Math.PI / 360); c.aspect = W / H; c.near = Math.max(.5, D - 8); c.far = D + 12; c.position.set(0, D, 0); c.rotation.set(FLAT, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const q = this.sun.shadow.camera, half = Math.max(W, H) / P.s / 2 + 2; q.left = q.bottom = -half; q.right = q.top = half; q.near = 2; q.far = 60; q.updateProjectionMatrix();
    // Kasa: sayıların durduğu tahta ve toprağı çeviren çıtalar.
    for (const o of [...this.box.children]) { o.geometry.dispose(); o.removeFromParent(); } const { s, n } = P, a = this.at(P.x, P.y), g = this.at(P.gx, P.gy), w = P.w / s, h = P.h / s, add = (geo, m, x, y, z) => { const o = new Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; this.box.add(o); return o; }; add(new RoundedBoxGeometry(w, .5, h, 4, .12), this.deck, a.x + w / 2, -.27, a.z + h / 2);
    const bar = (x, z, l, up, y = .07, t = .12) => add(new RoundedBoxGeometry(up ? t : l, .26, up ? l : t, 2, .05), this.rimed, x, y, z); for (const e of [-.05, n + .05]) { bar(g.x + n / 2, g.z + e, n + .22, false); bar(g.x + e, g.z + n / 2, n + .22, true); } for (let k = this.fives; k < n; k += 5) { bar(g.x + n / 2, g.z + k, n, false, .04, .06); bar(g.x + k, g.z + n / 2, n, true, .04, .06); }
    this.tiles.count = 0; for (let i = 0; i < n * n; i++) { const x = g.x + i % n + .5, z = g.z + (i / n | 0) + .5; this.put(this.tiles, x, -.03, z, 1, (hash(i) * 4 | 0) * TAU / 4);  } this.tiles.instanceMatrix.needsUpdate = true; this.turf = -1;
    // Çimenlik: tarhın ve maskotun dışında kalan yere otlar ve yaban çiçekleri serpilir.
    this.yard.visible = !P.cam; const b = P.bot, X = W / s / 2, Z = H / s / 2; this.tufts.count = this.wild.count = this.wildH.count = 0; const clear = (x, z, m) => x < a.x - m || x > a.x + w + m || z < a.z - m || z > a.z + h + m, k = clamp(110 * W / 1280 / s * 1.0, .5, 1.3); for (let i = 0; i < TUFTS * 2 && this.tufts.count < TUFTS; i++) { const x = (hash(i * 1.7) * 2 - 1) * X * 1.05, z = (hash(i * 2.9 + 4) * 2 - 1) * Z * 1.05; if (clear(x, z, .45 + k * .4)) this.put(this.tufts, x, -.55, z, k * (.7 + hash(i) * .5), hash(i + 3) * TAU); }
    const tone = ['#ffffff', '#ffd6ec', '#fff0a0', '#d8c4ff', '#ffb0a0']; for (let i = 0; i < 300 && this.wild.count < WILD; i++) { const x = (hash(i * 3.1 + 8) * 2 - 1) * X, z = (hash(i * 1.3 + 2) * 2 - 1) * Z; if (!clear(x, z, .4)) continue; const j = this.wild.count, q = k * (.40 + hash(i + 7) * .40); this.put(this.wild, x, -.5, z, q, hash(i) * TAU); this.wild.setColorAt(j, this.c.set(tone[hash(i + 5) * 5 | 0])); this.put(this.wildH, x, -.5, z, q); } for (const o of [this.tufts, this.wild, this.wildH]) o.instanceMatrix.needsUpdate = true; if (this.wild.instanceColor) this.wild.instanceColor.needsUpdate = true;
    this.lean.visible = !!b; if (b) { const p = this.at(b.x, b.y); this.home = { x: p.x, z: p.z - b.k / s * .04, k: b.k / s / TALL * .92 }; }
  }
  render({ Q, P, W, H, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(P, W, H); this.size(W, H); const { n } = P, g = this.at(P.gx, P.gy), end = Q.phase === 'son' ? Q.end : -1, L = [this.heads, this.hearts, this.green, this.stones, this.grow]; for (const o of L) o.count = 0;
    // Resim çıkınca boş kareler çimenle örtülür.
    const turf = clamp((end - .3) * 1.4, 0, 1); if (turf !== this.turf) { this.turf = turf; for (let i = 0; i < n * n; i++) this.tiles.setColorAt(i, this.c.set((i % n + (i / n | 0)) % 2 ? '#ffffff' : '#dccabd').lerp(this.moss ||= new Color('#5fae3e'), turf * .85)); this.tiles.instanceColor.needsUpdate = true; }
    for (let i = 0; i < n * n; i++) {
      const v = Q.set[i], x = g.x + i % n + .5, z = g.z + (i / n | 0) + .5, u = (Q.t - Q.at[i]) * 2.2, call = Q.hint?.i === i && v ? 1 + .06 * Math.sin(t * 7) : 1;
      if (v === 1) {
        // Bitişte ortadan dışa doğru bir dalga geçer.
        const far = Math.hypot(i % n - n / 2 + .5, (i / n | 0) - n / 2 + .5), w = end - .15 - far * .11, hop = end >= 0 && w > 0 && w < .5 ? Math.sin(w / .5 * Math.PI) : 0, k = spring(clamp(u * 1.1 - .15, 0, 1)) * call * (1 + hop * .22), hue = Q.hue[i] || 'w', ry = hash(i + 3) * TAU + (1 - clamp(u, 0, 1)) * 2;
        this.put(this.green, x, .05, z, spring(clamp(u * 1.6, 0, 1)) * .98, hash(i + 9) * 1.5); if (k > .01) { const y = .07 + hop * .45; this.put(this.heads, x, y, z, k * 1.05, ry + .03 * Math.sin(t * 1.4 + i), .03 * Math.sin(t * 1.7 + i * .7)); this.heads.setColorAt(this.heads.count - 1, this.c.set(HUES[hue])); this.put(this.hearts, x, y, z, k * 1.05); this.hearts.setColorAt(this.hearts.count - 1, this.c.set(hue === 'y' ? '#e8741a' : '#ffcf2e')); }
      } else if (v === 2 && end < .7) { const k = spring(clamp(u * 1.4, 0, 1)) * (end > 0 ? 1 - end / .7 : 1), bad = Q.bad > 0 && Q.at[i] > Q.t - 1 ? Math.sin(Q.bad * 40) * .05 * Q.bad : 0; if (k > .01) this.put(this.stones, x + bad, .09 + Math.max(0, .5 - u) * 1.2, z, k * .92, hash(i) * TAU); }
      if (end > .3 && v !== 1) for (let j = 0; j < 3; j++) { const k = spring(clamp((end - .3 - hash(i + j) * .5) * 1.8, 0, 1)); if (k > .01) this.put(this.grow, x + (hash(i * 3 + j) - .5) * .56, .06, z + (hash(i * 5 + j) - .5) * .56, k * .72, hash(i + j * 7) * TAU); }
    }
    for (const o of L) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    this.flutter(n, g, P, W, H, t, end);
    if (this.lean.visible) this.cheer(Q, t, dt); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Kelebekler bahçede dolaşır; resim çıkınca çevresinde döner.
  flutter(n, g, P, W, H, t, end) {
    const X = W / P.s / 2, Z = H / P.s / 2, cx = g.x + n / 2, cz = g.z + n / 2, big = clamp(90 / P.s, .8, 1.7); this.flies.forEach((f, i) => { const r = f.r + t * (.22 + i * .03), done = end >= 0 ? clamp(end * .8, 0, 1) : 0, wx = Math.sin(r) * X * .93, wz = Math.cos(r) * Z * .93, a = t * .9 + i * TAU / 4, x = wx + (cx + Math.cos(a) * n * .60 - wx) * done, z = wz + (cz + Math.sin(a) * n * .60 - wz) * done, dx = x - (f.x ?? x), dz = z - (f.z ?? z); f.x = x; f.z = z; if (Math.hypot(dx, dz) > .001) f.face = Math.atan2(-dx, -dz); f.g.position.set(x, 1.1 + .25 * Math.sin(t * 3 + i), z); f.g.rotation.y = f.face || 0; f.g.scale.setScalar(big); const b = Math.sin(t * 13 + i * 2) * .75 + .25; f.W[0].rotation.z = b; f.W[1].rotation.z = -b; f.g.visible = !P.cam || end >= 0; });
  }
  // Maskot tepeden bakışta sırtüstü eğik durur, yüzü oyuncuya bakar.
  cheer(Q, t, dt) {
    const M = this.man, a = this.home, joy = Q.joy > 0, oops = Q.bad > 0, p = structuredClone(joy ? POSES.sevin : POSES.dur), y = joy ? Math.abs(Math.sin(t * 6.5)) * .06 * a.k * TALL : 0; if (!joy) { p.y += .05 * Math.sin(t * 2.4); p.lean = 3 + 2 * Math.sin(t * 2.4); if (oops) p.w = [128, 128]; else if (Q.hint) { p.w[0] = 60; p.e[0] = 100; } } M.move(p, 1 - Math.exp(-dt * 12)); M.root.scale.setScalar(a.k); this.lean.position.set(a.x, 0, a.z - y); this.lean.rotation.set(-1.12, .12 * Math.sin(t * .7), 0);
    const mind = oops ? 'saskin' : joy ? 'mutlu' : Q.hint ? 'dusun' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (mind + blink !== this.mood) { this.mood = mind + blink; M.face(mind, blink); }
  }
  sleep() { this.key = null; }
}
