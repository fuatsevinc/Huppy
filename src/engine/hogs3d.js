// Uykucu Kirpiler'in üç boyutlu sahnesi: sonbahar bahçesi, kuru yaprak yığınları, uyuyan dikenli kirpiler, ay işaretleri ve tırmıklı maskot.
// Işık ve yaprak gölgeleri chess3d.js'teki bahçeden, maskot maskot3d.js'ten gelir. Kurallar hogs.js'te kalır; see() kareyi ekrana, aim() ekranı kareye çevirir.
import { CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, Texture, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden, wood } from './chess3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { image, paint } from './snake3d.js';
import { drawMoon } from './hogs.js';
const TAU = Math.PI * 2, B = 10, FLAT = -Math.PI / 2, SIZE = 3.1 / TALL, MAX = 64, LEAVES = 16, HOGS = 13, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = u => u * u * (3 - 2 * u), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open(root) { return new Autumn(await Promise.all(['yaban/zemin-guz.webp?v=9', 'yaban/yaprakli-guz.webp?v=9', 'yaban/yaprak.webp?v=9', 'cit/cimen.webp?v=1'].map(n => image(root + n)))); }
const tex = (i, k = 1) => { const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 4; t.needsUpdate = true; return t; };
const quarter = (g, k) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (k % 2 + u.getX(i)) / 2, (1 - (k >> 1) + u.getY(i)) / 2); return g; };
// Renkli parçalar tek örgüde birleşir; renk köşelerde durur.
const dye = (g, a, b = a) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const P = g.attributes.position, C = []; g.computeBoundingBox(); const lo = g.boundingBox.min.y, hi = g.boundingBox.max.y - lo || 1, p = new Color(a), q = new Color(b), c = new Color(); for (let i = 0; i < P.count; i++) { c.copy(p).lerp(q, (P.getY(i) - lo) / hi); C.push(c.r, c.g, c.b); } g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g; };
// Kirpi: yüzü +z'ye bakar, tabanı y = 0, boyu yaklaşık 1. Dikenler sırtı kaplar.
export function hedgehog(awake) {
  const L = [dye(new SphereGeometry(.46, 26, 18).scale(1, .82, 1.08).translate(0, .34, -.06), '#5b3a22'), dye(new SphereGeometry(.30, 24, 16).scale(1.04, .86, 1).translate(0, .27, .32), '#efcfa0', '#f8e2bd'), dye(new SphereGeometry(.15, 18, 12).scale(1, .82, 1.4).translate(0, .24, .60), '#f8e2bd'), dye(new SphereGeometry(.062, 14, 10).translate(0, .27, .80), '#20131a')], o = new Object3D(), up = new Vector3(0, 1, 0), v = new Vector3();
  for (const s of [-1, 1]) { L.push(dye(new SphereGeometry(.10, 14, 10).scale(1, 1, .5).translate(s * .25, .53, .30), '#e2b184'), dye(new SphereGeometry(.09, 12, 8).scale(1, .55, 1.4).translate(s * .22, .05, .40), '#e8bd8c'), dye(new SphereGeometry(.055, 10, 8).scale(1.2, .7, .5).translate(s * .20, .22, .555), '#ff9a88')); if (awake) L.push(dye(new SphereGeometry(.062, 14, 10).translate(s * .125, .37, .565), '#1a1016'), dye(new SphereGeometry(.022, 8, 6).translate(s * .125 + .02, .395, .62), '#fff')); else L.push(dye(new TorusGeometry(.055, .016, 6, 12, Math.PI).rotateZ(Math.PI).rotateX(-.5).translate(s * .125, .385, .59), '#2a1a16')); }
  const N = 210; for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.55, r = Math.sqrt(1 - y * y), a = i * 2.39996; v.set(Math.cos(a) * r, y, Math.sin(a) * r); if (v.z > .52 - .25 * v.y && v.y < .8 || v.y < -.35) continue; o.position.set(v.x * .44, .34 + v.y * .37, -.06 + v.z * .47); v.y += .15; v.z -= .35; v.normalize(); o.quaternion.setFromUnitVectors(up, v); const q = .85 + hash(i) * .4; o.scale.set(1, q, 1); o.updateMatrix(); L.push(dye(new ConeGeometry(.034, .27, 5).translate(0, .11, 0), '#4a2e1c', i % 3 ? '#f0dcb4' : '#c79a68').applyMatrix4(o.matrix)); }
  return mergeGeometries(L);
}

export class Autumn extends Garden {
  constructor(pics) { super(); this.s.remove(this.bot.root); this.dress(pics); }
  table() { this.top = new Group(); this.s.add(this.top); }
  board() { this.s.environmentIntensity = .75; }
  men() { this.d = new Object3D(); }
  dress([litter, bush, leaf, grass]) {
    this.grass = grass; const s = this.s, d = this.d, mesh = (g, m, p = s) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const lawn = mesh(new PlaneGeometry(120, 120).rotateX(FLAT), new MeshStandardMaterial({ map: tex(litter, 11), roughness: .95, color: '#d8c4b0' }), this.top); lawn.position.y = -.62; lawn.castShadow = false;
    const leafy = new MeshStandardMaterial({ map: tex(bush), alphaTest: .45, roughness: .85, side: DoubleSide }); for (let k = 0; k < 4; k++) { const L = 16, o = new InstancedMesh(quarter(new PlaneGeometry(4, 4), k), leafy, L); for (let i = 0; i < L; i++) { const n = i * 4 + k; d.position.set((n / 63 - .5) * 50 + hash(n) * 1.4, .9, -9.6 - hash(n + 50) * 8); d.rotation.set(-.45, (hash(n + 3) - .5) * .8, 0); d.scale.setScalar(.8 + hash(n + 9) * .6); d.updateMatrix(); o.setMatrixAt(i, d.matrix); } o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.top.add(o); }
    const rim = new MeshPhysicalMaterial({ map: paint(1024, 128, x => wood(x, 0, 0, 1024, 128, ['#8a5a30', '#4a2812', '#c08a50'], 9)), roughness: .5, clearcoat: .45, clearcoatRoughness: .3 }); for (const [w, l, x, z] of [[B + 1, .5, 0, -B / 2 - .25], [B + 1, .5, 0, B / 2 + .25], [.5, B, -B / 2 - .25, 0], [.5, B, B / 2 + .25, 0]]) mesh(new RoundedBoxGeometry(w, .74, l, 3, .10), rim).position.set(x, -.22, z);
    this.turf = mesh(new PlaneGeometry(B, B).rotateX(FLAT), new MeshStandardMaterial({ roughness: .92 })); this.turf.castShadow = false; this.turfs = {};
    const inst = (g, m, n) => { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; s.add(o); return o; };
    // Yığın: yaprak dokulu tümsek ve üstüne serpilmiş ayrı yapraklar.
    this.mounds = inst(new SphereGeometry(.40, 26, 12, 0, TAU, 0, Math.PI / 2).scale(1, .78, 1), new MeshStandardMaterial({ map: tex(litter, .8), roughness: .9 }), MAX); const page = new PlaneGeometry(.30, .39, 2, 2), P = page.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .28 * P.getX(i) ** 2 * 6 + .10 * P.getY(i)); page.rotateX(FLAT); page.computeVertexNormals();
    this.litter = inst(page, new MeshStandardMaterial({ map: tex(leaf), alphaTest: .4, roughness: .65, side: DoubleSide }), MAX * LEAVES); const tint = ['#ffb35a', '#ff8a3c', '#ffd35e', '#e2582e', '#ffe9a0', '#c9d95a'].map(c => new Color(c)); for (let i = 0; i < MAX * LEAVES; i++) this.litter.setColorAt(i, tint[hash(i) * 6 | 0]);
    const fur = new MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .25 }); this.sleep = inst(hedgehog(false), fur, HOGS); this.woke = inst(hedgehog(true), fur, HOGS);
    // İşaret: yığının üstüne konan yuvarlak tahtada ay resmi. Kısa kazığı var ki üstteki kareye taşmasın.
    this.posts = inst(mergeGeometries([dye(new CylinderGeometry(.035, .045, .26, 12).translate(0, .10, -.02), '#7a4a26', '#b57a44'), dye(new CylinderGeometry(.255, .255, .07, 36).rotateX(Math.PI / 2).translate(0, .30, 0), '#f6efe2')]), fur, MAX);
    this.moons = inst(new CircleGeometry(.235, 36).translate(0, .30, .038), new MeshStandardMaterial({ map: paint(256, 256, x => { x.fillStyle = '#2f4fc4'; x.fillRect(0, 0, 256, 256); drawMoon(x, 128, 128, 116); }), roughness: .5, color: '#dfe2ee' }), MAX);
    // Tırmık: ahşap sap, metal dişler.
    const rake = this.rake = new Group(), steel = new MeshPhysicalMaterial({ color: '#2fb7b0', roughness: .3, metalness: .3, clearcoat: .8 }), pole = new MeshPhysicalMaterial({ color: '#c98f52', roughness: .5, clearcoat: .4 }); mesh(new CylinderGeometry(.055, .055, 3.1, 14).translate(0, 1.55, 0), pole, rake); mesh(new CylinderGeometry(.045, .045, 1.05, 12).rotateZ(Math.PI / 2), steel, rake); for (let i = 0; i < 7; i++) { const o = mesh(new CylinderGeometry(.028, .018, .34, 8).translate(0, -.15, 0), steel, rake); o.position.x = (i / 6 - .5) * .98; o.rotation.x = -.35; }
    this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root, rake); s.add(this.lean); this.man.move(POSES.dur);
  }
  // Çimen dokusu kare sayısına göre bir kez çizilir.
  lawn(n) { return this.turfs[n] ||= paint(1024, 1024, x => { const q = 1024 / n; x.drawImage(this.grass, 0, 0, 1024, 1024); for (let i = 0; i < n * n; i++) { x.fillStyle = (i % n + (i / n | 0)) % 2 ? 'rgba(226,214,104,.30)' : 'rgba(60,74,16,.34)'; x.fillRect(i % n * q, (i / n | 0) * q, q, q); } x.strokeStyle = 'rgba(44,50,12,.55)'; x.lineWidth = 4; x.beginPath(); for (let i = 1; i < n; i++) { x.moveTo(i * q, 0); x.lineTo(i * q, 1024); x.moveTo(0, i * q); x.lineTo(1024, i * q); } x.stroke(); }); }
  spot(i, n) { return { x: ((i % n + .5) / n - .5) * B, z: (((i / n | 0) + .5) / n - .5) * B }; }
  seat(P, W, H, cam, wide) {
    const key = [W, H, P.x | 0, P.y | 0, P.w | 0, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; const p = 1.02, c = this.cam, half = B / 2, z = B / 2; c.aspect = W / H; c.clearViewOffset(); let lo = 8, hi = 400;
    const aim = D => { c.position.set(0, Math.sin(p) * D, Math.cos(p) * D); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, X = x => (new Vector3(x, 0, z).project(c).x * .5 + .5) * W; for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2; aim(D); if (X(half) - X(-half) > P.w) lo = D; else hi = D; }
    const y = (.5 - new Vector3(0, 0, z).project(c).y * .5) * H; c.near = Math.max(1, lo - 34); c.far = lo + 90; c.setViewOffset(W, H, W / 2 - (P.x + P.w / 2), y - (P.y + P.h), W, H); c.updateMatrixWorld(); this.top.visible = !cam;
    // Maskot geniş ekranda tahtanın solunda, dik ekranda arkasında durur.
    this.home = wide ? { x: -B / 2 - 2.3, z: 1.6, k: 1.15, yaw: .55 } : { x: -3.2, z: -B / 2 - 1.5, k: .9, yaw: .15 }; this.lean.visible = !(wide && Math.min(W, H) < 330) && (wide || !cam);
  }
  see(i, n, y = 0) { const p = this.spot(i, n), v = new Vector3(p.x, y, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  aim(p) { const c = this.cam, v = new Vector3(p.x / this.W * 2 - 1, 1 - p.y / this.H * 2, .5).unproject(c).sub(c.position), k = -c.position.y / v.y; return { u: (c.position.x + v.x * k) / B + .5, v: (c.position.z + v.z * k) / B + .5 }; }
  render({ Q, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); const n = Q.n, q = B / n, h = Math.min(dt, .1), m = this.turf.material, d = this.d, over = Q.phase === 'son' ? Q.end : 0; if (m.map !== this.lawn(n)) { m.map = this.lawn(n); m.needsUpdate = true; }
    const set = (o, x, y, z, k, rx = 0, ry = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.setScalar(k); d.updateMatrix(); o.setMatrixAt(o.count++, d.matrix); }, all = [this.mounds, this.litter, this.sleep, this.woke, this.posts, this.moons]; for (const o of all) o.count = 0;
    for (let i = 0; i < n * n; i++) {
      // u: yığının dağılması, 0 duruyor, 1 gitti. Uyanan kirpi yaprakları fırlatır; bahçe bitince kalanlar da açılır.
      const p = this.spot(i, n), woke = Q.awake.get(i), hog = Q.hogs?.has(i), since = Q.open.has(i) ? (Q.t - Q.at[i]) * 2.2 : woke !== undefined ? (t - woke) * 1.7 : over ? (over - hash(i) * .5) * 1.5 : 0, u = clamp(since, 0, 1), seed = i * 31 + Q.stage * 7, sign = Q.signs.has(i) && !over, sh = Q.hint?.i === i && !over ? 1 + .05 * Math.sin(t * 6) : 1; let k;
      if (u < 1) { k = (1 - ease(u)) * sh; if (k > .02) set(this.mounds, p.x, -.02, p.z, q * k * (.94 + hash(seed) * .08), 0, hash(seed + 1) * TAU); for (let j = 0; j < LEAVES; j++) { const a = j * 2.4 + hash(seed) * TAU, g = Math.sqrt((j + .5) / LEAVES), R = q * (.03 + .33 * g) * (1 + u * 1.5), y = q * (.38 * Math.sqrt(Math.max(0, 1 - (g * .92) ** 2)) + .035) + q * (2.4 * u - 2.6 * u * u) * (.6 + hash(seed + j) * .7), w = hash(seed + j * 3); set(this.litter, p.x + Math.cos(a) * R, Math.max(.03, y), p.z + Math.sin(a) * R, q * (.72 + w * .28) * (1 - u ** 3), Math.sin(a) * g * .8 + u * 6 * (w - .5), w * TAU, -Math.cos(a) * g * .8 + u * 5 * (w - .3)); } }
      if (hog && woke !== undefined) { const v = t - woke, y = v < 1.5 ? Math.abs(Math.sin(v * 6)) * .5 * (1 - v / 1.5) : 0; set(this.woke, p.x, y * q, p.z + q * .06, q * .72 * Math.min(1, v * 4 + .3), 0, .25 * Math.sin(v * 14) * Math.max(0, 1 - v / 1.4)); }
      else if (hog && over) { const v = ease(clamp(u * 1.4 - .2, 0, 1)); if (v > .02) set(this.sleep, p.x, 0, p.z + q * .06, q * .72 * v * (1 + .02 * Math.sin(t * 2.2 + i)), 0, (hash(seed + 5) - .5) * 1.1); }
      if (sign) { set(this.posts, p.x, q * .40, p.z + q * .16, q * 1.05, -.85); this.d.updateMatrix(); this.moons.setMatrixAt(this.moons.count++, this.d.matrix); }
    } for (const o of all) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; }
    // Maskot: tırmığıyla bekler, yığın dağılınca tırmıklar, kirpi uyanınca irkilir.
    const M = this.man, a = this.home, done = Q.phase === 'son', joy = Q.joy > 0, oops = Q.oops > 0, p = structuredClone(joy ? POSES.sevin : POSES.dur), y = joy ? Math.abs(Math.sin(t * 6.5)) * .45 : 0, T = Object.values(Q.at), last = T.length ? Q.t - Math.max(...T) : 9, work = last < .5 && !joy ? Math.sin(last / .5 * Math.PI) : 0;
    if (!joy) { p.y += .05 * Math.sin(t * 2.4); p.lean = 6 + 2 * Math.sin(t * 2.4) + work * 14; p.a[0] = 34 + work * 24; p.w[0] = 24; p.e[0] = 62; if (oops) { p.w[1] = 130; p.lean = -8; } } M.move(p, 1 - Math.exp(-h * 10)); M.root.scale.setScalar(SIZE * a.k); this.lean.position.set(a.x, -.62 + y, a.z); this.lean.rotation.y = a.yaw; M.neck.rotation.x -= joy ? .2 : -.12;
    this.rake.position.set(.78 * a.k, .34, .62 * a.k + work * .35); this.rake.rotation.set(-.10 + work * .35, 0, -.05); this.rake.scale.setScalar(a.k * .92); const face = done ? 'yildiz' : oops ? 'saskin' : joy ? 'mutlu' : Q.idle > 6 ? 'dusun' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (face + blink !== this.mood) { this.mood = face + blink; M.face(face, blink); }
    this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
