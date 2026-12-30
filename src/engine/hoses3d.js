// Hortum Bahçesi'nin üç boyutlu sahnesi: ahşap çerçeveli biçilmiş çimen, pirinç musluklar, parlak lastik hortumlar ve su gelince açan çiçekler.
// Işık ve yaprak gölgeleri chess3d.js'teki bahçeden, maskot maskot3d.js'ten gelir. Kurallar hoses.js'te kalır; see() kareyi ekrana, aim() ekranı kareye çevirir.
import { BufferGeometry, CapsuleGeometry, Color, CubicBezierCurve3, CurvePath, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LineCurve3, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, Texture, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden, wood } from './chess3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { image, paint } from './snake3d.js';
import { INKS } from './pour.js';
import { linked } from './hoses.js';
const TAU = Math.PI * 2, B = 10, FLAT = -Math.PI / 2, SIZE = 3.1 / TALL, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = u => u * u * (3 - 2 * u), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open(root) { return new Beds(await Promise.all(['cit/cimen', 'cit/cicek', 'cit/dal'].map(n => image(`${root}${n}.webp?v=1`)))); }
const tex = (i, k = 1) => { const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 4; t.needsUpdate = true; return t; };
const quarter = (g, k) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (k % 2 + u.getX(i)) / 2, (1 - (k >> 1) + u.getY(i)) / 2); return g; };
const plain = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; }, join = l => mergeGeometries(l.map(plain));
// Taç yaprağı: dipte dar, ucu yuvarlak, ortası çukur. z yönünde uzanır, dibi başlangıçta.
function petal() {
  const P = [], U = [], I = [], a = 8, b = 10; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const v = j / b, u = i / a * 2 - 1, w = .34 * Math.sin(Math.PI * (.08 + v * .84)) ** .55 * (.55 + .45 * v); P.push(u * w, .10 * u * u + .10 * Math.sin(v * 2.6) - .04 * v, v * .74); U.push(i / a, v); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i; I.push(q, q + a + 1, q + 1, q + 1, q + a + 1, q + a + 2); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export class Beds extends Garden {
  constructor(pics) { super(); this.s.remove(this.bot.root); this.dress(pics); }
  table() { this.top = new Group(); this.s.add(this.top); }
  board() { this.s.environmentIntensity = .75; }
  men() { this.d = new Object3D(); }
  dress([grass, bloom, bush]) {
    this.grass = grass; const s = this.s, d = this.d, mesh = (g, m, p = s) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const lawn = mesh(new PlaneGeometry(120, 120).rotateX(FLAT), new MeshStandardMaterial({ map: tex(grass, 11), roughness: .95 }), this.top); lawn.position.y = -.62; lawn.castShadow = false;
    const many = (g, m, list) => { const o = new InstancedMesh(g, m, list.length); list.forEach(([x, y, z, q, ry, rx], i) => { d.position.set(x, y, z); d.rotation.set(rx, ry, 0); d.scale.setScalar(q); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.top.add(o); };
    const leafy = new MeshStandardMaterial({ map: tex(bush), alphaTest: .45, roughness: .85, side: DoubleSide }), petals = new MeshStandardMaterial({ map: tex(bloom), alphaTest: .4, roughness: .7, side: DoubleSide });
    for (let k = 0; k < 4; k++) { many(quarter(new PlaneGeometry(3, 3), k), leafy, Array.from({ length: 22 }, (_, i) => { const n = i * 4 + k; return [(n / 87 - .5) * 48 + hash(n) * 1.2, .5, -9.4 - hash(n + 50) * 7, .75 + hash(n + 9) * .6, (hash(n + 3) - .5) * .9, -.45]; })); many(quarter(new PlaneGeometry(.62, .62), k), petals, Array.from({ length: 24 }, (_, i) => { const n = i * 4 + k + 200, u = hash(n) * TAU, r = 7.6 + hash(n + 50) * 11, x = Math.cos(u) * r * 1.2, z = Math.sin(u) * r; return [x, -.44, z > 5.6 || x > 6 && z > -5 ? z + 40 : z, .7 + hash(n) * .6, 0, -1]; })); }
    // Tahta: ahşap çerçeve içinde kareleri iki yöne biçilmiş çimen.
    const rim = new MeshPhysicalMaterial({ map: paint(1024, 128, x => wood(x, 0, 0, 1024, 128, ['#8a5a30', '#4a2812', '#c08a50'], 9)), roughness: .5, clearcoat: .45, clearcoatRoughness: .3 }); for (const [w, l, x, z] of [[B + 1, .5, 0, -B / 2 - .25], [B + 1, .5, 0, B / 2 + .25], [.5, B, -B / 2 - .25, 0], [.5, B, B / 2 + .25, 0]]) mesh(new RoundedBoxGeometry(w, .74, l, 3, .10), rim).position.set(x, -.22, z);
    this.turf = mesh(new PlaneGeometry(B, B).rotateX(FLAT), new MeshStandardMaterial({ roughness: .92 })); this.turf.castShadow = false; this.turfs = {};
    // Musluk: pirinç gövde ve ağız, renkli kelebek kol. Çiçek: sap, iki yaprak, altı taç yaprağı.
    const brass = new MeshPhysicalMaterial({ color: '#e2a93c', metalness: .9, roughness: .24, clearcoat: .5, emissive: '#7a4a00', emissiveIntensity: .25 }), leaf = new MeshStandardMaterial({ color: '#3f9a34', roughness: .6, side: DoubleSide }), heart = new MeshPhysicalMaterial({ color: '#ffd84a', roughness: .5, emissive: '#c87a00', emissiveIntensity: .35 });
    const body = join([new CylinderGeometry(.15, .19, .78, 28).translate(0, .39, 0), new TorusGeometry(.20, .05, 12, 28).rotateX(FLAT).translate(0, .06, 0), new SphereGeometry(.20, 24, 16).translate(0, .74, 0), new CylinderGeometry(.095, .095, .40, 20).rotateX(Math.PI / 2).translate(0, .66, .24), new SphereGeometry(.10, 18, 12).translate(0, .66, .44), new CylinderGeometry(.09, .12, .22, 20).translate(0, .55, .44), new CylinderGeometry(.05, .05, .24, 14).translate(0, .98, 0)]);
    const knob = join([new CapsuleGeometry(.085, .62, 6, 14).rotateZ(Math.PI / 2).translate(0, 1.08, 0), new CapsuleGeometry(.085, .62, 6, 14).rotateX(Math.PI / 2).translate(0, 1.08, 0), new SphereGeometry(.13, 18, 12).translate(0, 1.10, 0)]), stem = new CylinderGeometry(.05, .07, .62, 12).translate(0, .31, 0), blade = petal();
    this.rubber = INKS.map(c => { const m = paint(64, 8, x => { x.fillStyle = c; x.fillRect(0, 0, 64, 8); const e = new Color(c).lerp(new Color('#fff'), .45).getStyle(); x.fillStyle = e; x.fillRect(0, 3, 64, 2); }); m.wrapS = m.wrapT = RepeatWrapping; return new MeshPhysicalMaterial({ map: m, roughness: .30, clearcoat: .9, clearcoatRoughness: .12, emissive: c, emissiveIntensity: .16 }); }); this.skins = INKS.map(c => new MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: .4, side: DoubleSide, emissive: c, emissiveIntensity: .22 }));
    const cuff = new TorusGeometry(.205, .055, 12, 26);
    this.sets = INKS.map((_, c) => {
      const tap = new Group(), rose = new Group(), head = new Group(); mesh(body, brass, tap); tap.wheel = mesh(knob, this.skins[c], tap); mesh(stem, leaf, rose); for (const a of [.6, 3.7]) { const o = mesh(blade, leaf, rose); o.scale.setScalar(.62); o.position.y = .10; o.rotation.set(-.45, a, 0, 'YXZ'); } rose.add(head); head.position.y = .62; mesh(new SphereGeometry(.17, 22, 14).scale(1, .62, 1).translate(0, .05, 0), heart, head); rose.head = head; rose.leaves = Array.from({ length: 7 }, (_, i) => { const o = mesh(blade, this.skins[c], head); o.rotation.order = 'YXZ'; o.rotation.y = i / 7 * TAU; return o; });
      const hose = mesh(new BufferGeometry(), this.rubber[c]), ends = [0, 1].map(() => mesh(cuff, brass)); hose.frustumCulled = false; s.add(tap, rose); return { tap, rose, hose, ends, key: '', grow: 0 };
    });
    // Su damlaları: çiçek açarken çevresine sıçrar.
    this.drops = Array.from({ length: 24 }, () => mesh(new SphereGeometry(.05, 10, 8), this.water ||= new MeshPhysicalMaterial({ color: '#bfeaff', roughness: .05, clearcoat: 1, emissive: '#4ab4ff', emissiveIntensity: .35 }))); this.d.rotation.set(0, 0, 0);
    this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root); s.add(this.lean); this.man.move(POSES.dur);
  }
  // Çimen dokusu kare sayısına göre bir kez çizilir.
  lawn(n) {
    return this.turfs[n] ||= paint(1024, 1024, x => { const q = 1024 / n; x.drawImage(this.grass, 0, 0, 1024, 1024); x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < n * n; i++) { const X = i % n * q, Y = (i / n | 0) * q; x.fillStyle = (i % n + (i / n | 0)) % 2 ? 'rgba(214,255,120,.34)' : 'rgba(24,84,20,.26)'; x.fillRect(X, Y, q, q); } x.strokeStyle = 'rgba(20,60,14,.55)'; x.lineWidth = 4; x.beginPath(); for (let i = 1; i < n; i++) { x.moveTo(i * q, 0); x.lineTo(i * q, 1024); x.moveTo(0, i * q); x.lineTo(1024, i * q); } x.stroke(); });
  }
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
  // Hortum: köşeleri yuvarlak, çimenin üstünde yatan boru.
  tube(path, n) {
    const q = B / n, r = q * .13, y = r * .9, at = path.map(i => { const p = this.spot(i, n); return new Vector3(p.x, y, p.z); }), curve = new CurvePath(), R = q * .42; let from = at[0]; for (let i = 1; i < at.length - 1; i++) { const a = at[i - 1], m = at[i], b = at[i + 1], u = m.clone().addScaledVector(a.clone().sub(m).normalize(), R), v = m.clone().addScaledVector(b.clone().sub(m).normalize(), R); if (from.distanceTo(u) > 1e-3) curve.add(new LineCurve3(from, u)); curve.add(new CubicBezierCurve3(u, u.clone().lerp(m, .56), v.clone().lerp(m, .56), v)); from = v; } curve.add(new LineCurve3(from, at.at(-1)));
    const long = curve.getLength(), g = new TubeGeometry(curve, Math.max(4, path.length * 7), r, 12); g.long = long; return g;
  }
  render({ Q, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); const n = Q.n, q = B / n, h = Math.min(dt, .1), m = this.turf.material; if (m.map !== this.lawn(n)) { m.map = this.lawn(n); m.needsUpdate = true; }
    let wet = 0; this.sets.forEach((S, c) => {
      const e = Q.ends[c], on = !!e; S.tap.visible = S.rose.visible = on; if (!on) { S.hose.visible = S.ends[0].visible = S.ends[1].visible = false; S.key = ''; return; } const path = Q.paths[c], o = Q.open[c], a = this.spot(e[0], n), b = this.spot(e[1], n), full = linked(path, e), held = Q.hold === c, pulse = Q.call === c || held && path.length === 1 ? 1 + .08 * Math.sin(t * 7) : 1;
      S.tap.position.set(a.x, 0, a.z); S.tap.scale.setScalar(q * .70 * pulse); S.tap.rotation.y = .5; S.tap.wheel.rotation.y = ease(o) * TAU * .75; S.rose.position.set(b.x, 0, b.z); S.rose.scale.setScalar(q * .70 * pulse); const k = ease(o), back = k + .12 * Math.sin(Math.PI * k); S.rose.head.scale.setScalar(1.06 + .12 * back); S.rose.head.rotation.set(.30, Math.sin(t * .8 + c) * .12, Math.sin(t * 1.3 + c * 2) * .06); S.rose.leaves.forEach((p, i) => { p.rotation.x = -(1.05 - .85 * back) + .03 * Math.sin(t * 2 + i); });
      const key = n + ':' + path.join(); S.hose.visible = path.length > 1; if (key !== S.key) { S.key = key; if (path.length > 1) { S.hose.geometry.dispose(); S.hose.geometry = this.tube(path, n); this.rubber[c].map.repeat.set(S.hose.geometry.long / q * 1.5, 2); } }
      // Su gelince hortum hafifçe kabarıp parlar.
      this.rubber[c].emissiveIntensity = .16 + (full ? .10 + .10 * Math.sin(t * 5 + c) : held ? .16 : 0); [0, path.length - 1].forEach((j, w) => { const C = S.ends[w]; C.visible = path.length > 1; if (!C.visible) return; const p = this.spot(path[j], n), r = this.spot(path[j ? j - 1 : 1], n), f = path[j] === e[0] || path[j] === e[1] ? .30 : 0; C.position.set(p.x + (r.x - p.x) * f, q * .117, p.z + (r.z - p.z) * f); C.scale.setScalar(q * .72); C.rotation.y = Math.atan2(r.x - p.x, r.z - p.z); });
      if (full && o < 1) for (let i = 0; i < 12 && wet < this.drops.length; i++) { const u = (o * 1.5 + hash(i + c)) % 1, A = i / 12 * TAU + c, d = this.drops[wet++]; d.visible = true; d.position.set(b.x + Math.cos(A) * u * q * .7, q * (.5 + 1.5 * u - 2 * u * u), b.z + Math.sin(A) * u * q * .7); d.scale.setScalar(1.3 * (1 - u * .6)); }
    }); for (let i = wet; i < this.drops.length; i++) this.drops[i].visible = false;
    // Maskot: düşünür, bağlanınca sevinir.
    const M = this.man, a = this.home, joy = Q.joy > 0, done = Q.phase === 'son', p = structuredClone(joy ? POSES.sevin : POSES.dur), y = joy ? Math.abs(Math.sin(t * 6.5)) * .45 : 0; if (!joy) { p.y += .05 * Math.sin(t * 2.4); p.lean = 6 + 2 * Math.sin(t * 2.4); if (Q.t < 1.6 && !Q.stage) { p.w[0] = 150 + 16 * Math.sin(t * 9); p.e[0] = 20; } } M.move(p, 1 - Math.exp(-h * 10)); M.root.scale.setScalar(SIZE * a.k); this.lean.position.set(a.x, -.62 + y, a.z); M.root.rotation.y = a.yaw; M.neck.rotation.x -= joy ? .2 : -.12; const face = done ? 'yildiz' : joy ? 'mutlu' : Q.idle > 5 ? 'dusun' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (face + blink !== this.mood) { this.mood = face + blink; M.face(face, blink); }
    this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
