// Fener Alayı'nın üç boyutlu sahnesi: ay ışığında çimen, taş yol, içten ışıyan kâğıt fenerler, yaprak yatağında uyuyan kirpi ve fener atan maskot.
// Kurallar parade.js'te ekran noktalarıyla kalır. Kamera yukarıdan eğik bakar; at() her şeyi kendi ekran noktasına oturtur, ölçü birimi fenerin boyudur.
import { AdditiveBlending, BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, RepeatWrapping, SRGBColorSpace, SphereGeometry, Texture, TorusGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden } from './chess3d.js';
import { hedgehog } from './hogs3d.js';
import { image, paint } from './snake3d.js';
import { PAINT, sign } from './parade.js';
const TILT = 1.02, FAR = 46, MANY = 70, UPS = 60, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open(root) { return new Lanterns(await Promise.all(['cit/cimen.webp?v=1', 'yaban/yaprak.webp?v=9'].map(n => image(root + n)))); }

// Dilimli kâğıt gövde. Resmi önden yansır, böylece üstündeki biçim hep oyuncuya bakar.
function paper() {
  const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; p.push(new Vector2(.13 + Math.sin(a) ** .8 * .35, -Math.cos(a) * .38)); }
  const g = new LatheGeometry(p, 32), v = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < v.count; i++) { const a = Math.atan2(v.getX(i), v.getZ(i)), k = 1 - .045 * Math.abs(Math.sin(a * 8)) ** .5; v.setX(i, v.getX(i) * k); v.setZ(i, v.getZ(i) * k); u.setXY(i, .5 + v.getX(i), .5 + v.getY(i)); } g.computeVertexNormals(); return g;
}

export class Lanterns extends Garden {
  constructor(pics) { super(); this.dress(pics); }
  table() { this.lanterns = true; this.top = new Group(); this.s.add(this.top); }
  board() { this.s.environmentIntensity = .20; }
  men() {
    // Ay ışığı: serin ve alçak, fenerler kendi ışığıyla öne çıkar.
    this.leaves.visible = false; const k = this.sun; k.color.set('#aebfff'); k.intensity = 1.5; k.position.set(-14, 30, 12); const q = k.shadow.camera; q.left = q.bottom = -17; q.right = q.top = 17; k.shadow.radius = 5; this.s.traverse(o => { if (o.isHemisphereLight) { o.color.set('#8fa6ff'); o.groundColor.set('#26304f'); o.intensity = 1.05; } });
    const body = paper(), cap = new MeshStandardMaterial({ color: '#5a3a1e', roughness: .5, metalness: .2 }), tint = [...PAINT, '#ffffff', '#5fd4f0'], add = (g, m, n) => { const o = new InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = true; o.count = 0; this.s.add(o); return o; };
    const skin = i => paint(256, 256, x => { if (i === 6) { const g = x.createLinearGradient(40, 40, 216, 216); [0, 5, 2, 3, 1, 4].forEach((c, j) => g.addColorStop(j / 5, tint[c])); x.fillStyle = g; } else x.fillStyle = tint[i]; x.fillRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 140, 10, 128, 132, 128); g.addColorStop(0, '#fff3b0a0'); g.addColorStop(.55, '#fff3b018'); g.addColorStop(1, '#1a083055'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#2a103026'; x.lineWidth = 3; for (let y = 40; y < 230; y += 18) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); } x.translate(128, 130); x.scale(112, 112); x.shadowColor = '#000a'; x.shadowBlur = 12; x.fillStyle = '#fff'; sign(x, i); });
    this.sets = tint.map((_, i) => { const map = skin(i); return add(body, new MeshPhysicalMaterial({ map, roughness: .55, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .82, clearcoat: .25 }), MANY); });
    this.caps = add(mergeGeometries([new CylinderGeometry(.16, .19, .08, 18).translate(0, .40, 0), new CylinderGeometry(.18, .14, .08, 18).translate(0, -.40, 0), new TorusGeometry(.10, .018, 6, 16).translate(0, .50, 0)]), cap, MANY * 2);
    const soft = paint(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#ffffff70'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    this.pools = add(new CircleGeometry(1.25, 24).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: soft, transparent: true, opacity: .42, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), MANY * 2); this.pools.castShadow = false; this.pools.renderOrder = 1; this.ink = [...tint.slice(0, 6), '#fff0b8', '#9fe8ff'].map(c => new Color(c)); for (let i = 0; i < MANY * 2; i++) this.pools.setColorAt(i, this.ink[0]);
    this.stand = new Group(); this.s.add(this.stand); this.lamp = new PointLight('#ffd89a', 40, 10, 1.6); this.s.add(this.lamp);
  }
  dress([grass, leaf]) {
    this.stand.add(this.bot.root); const tex = (i, k) => { const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 4; t.needsUpdate = true; return t; };
    const lawn = new Mesh(new PlaneGeometry(110, 110).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: tex(grass, 14), roughness: .95, color: '#7f9ab0' })); lawn.position.y = -.05; lawn.receiveShadow = true; this.top.add(lawn);
    // Taş yol: kıvrımı izleyen şerit, kenarında açık renkli taşlar.
    const stones = paint(512, 512, x => { x.fillStyle = '#4c4a5e'; x.fillRect(0, 0, 512, 512); for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const n = r * 7 + (c + 5) % 5, w = 112 + hash(n) * 14; const X = c * 128 + (r % 2) * 64, h = 34 + hash(n + 9) * 9; for (const s of [0, 640]) { x.fillStyle = `hsl(${28 + hash(n + 3) * 22},${14 + hash(n + 4) * 12}%,${54 + hash(n + 5) * 18}%)`; x.beginPath(); x.roundRect(X + 4 + s * 0, r * 64 + 8, w - 4, 50, 16); x.fill(); x.fillStyle = '#ffffff22'; x.beginPath(); x.roundRect(X + 10, r * 64 + 11, w - 18, h * .4, 9); x.fill(); } } }); stones.wrapS = stones.wrapT = RepeatWrapping; stones.anisotropy = 8;
    this.way = new Mesh(new BufferGeometry(), new MeshStandardMaterial({ map: stones, roughness: .8, color: '#c9cbe6', side: DoubleSide })); this.way.receiveShadow = true; this.way.frustumCulled = false; this.s.add(this.way);
    this.curb = new InstancedMesh(new SphereGeometry(.13, 10, 7).scale(1.25, .7, 1), new MeshStandardMaterial({ color: '#d8d6ea', roughness: .7 }), 700); this.curb.frustumCulled = false; this.curb.castShadow = this.curb.receiveShadow = true; this.s.add(this.curb);
    // Kirpinin yatağı ve yolun başındaki fener kulübesi.
    this.nest = new Group(); const bed = new InstancedMesh(new PlaneGeometry(.55, .72, 1, 1).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: tex(leaf, 1), alphaTest: .4, side: DoubleSide, roughness: .7 }), 46), o = this.o, warm = ['#ffb35a', '#ff8a3c', '#ffd35e', '#e2582e'].map(c => new Color(c)); for (let i = 0; i < 46; i++) { const a = hash(i) * TAU, r = .25 + hash(i + 40) * .62; o.position.set(Math.cos(a) * r, .05 + .12 * hash(i + 7), Math.sin(a) * r); o.rotation.set((hash(i + 1) - .5) * .7, hash(i + 2) * TAU, (hash(i + 3) - .5) * .7); o.scale.setScalar(.8); o.updateMatrix(); bed.setMatrixAt(i, o.matrix); bed.setColorAt(i, warm[i % 4]); } bed.castShadow = bed.receiveShadow = true; this.nest.add(bed);
    const fur = new MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .25 }); this.hogs = [false, true].map(w => { const m = new Mesh(hedgehog(w), fur); m.castShadow = true; m.position.y = .08; this.nest.add(m); return m; }); this.s.add(this.nest);
    this.gate = new Group(); const wood = new MeshPhysicalMaterial({ color: '#8c4f2b', roughness: .55, clearcoat: .3 }), roof = new MeshPhysicalMaterial({ color: '#d8364e', roughness: .4, clearcoat: .6 }), put = (g, m) => { const e = new Mesh(g, m); e.castShadow = e.receiveShadow = true; this.gate.add(e); return e; }; put(new CylinderGeometry(.62, .68, .95, 8, 1), wood).position.y = .48; put(new ConeGeometry(.98, .72, 8), roof).position.y = 1.30; put(new SphereGeometry(.12, 14, 10), new MeshStandardMaterial({ color: '#ffcb2e', emissive: '#a86a00' })).position.y = 1.70; const door = put(new CircleGeometry(.40, 28), new MeshBasicMaterial({ color: '#ffdf8a', toneMapped: false })); door.position.set(0, .46, .665); this.s.add(this.gate);
    // Ateş böcekleri ve kenar çiçekleri.
    this.flies = Array.from({ length: 16 }, () => { const m = new Mesh(new SphereGeometry(.05, 8, 6), new MeshBasicMaterial({ color: '#eaff9a', toneMapped: false })); this.top.add(m); return m; });
    const petal = mergeGeometries([0, 1, 2, 3, 4].map(i => new SphereGeometry(.12, 8, 5).scale(1, .35, .7).translate(.14, .22, 0).rotateY(i / 5 * TAU))); this.blooms = new InstancedMesh(petal, new MeshStandardMaterial({ roughness: .6 }), 90); this.blooms.frustumCulled = false; this.blooms.castShadow = true; this.top.add(this.blooms);
  }
  // Kamera: ekranın ortası (0, 0, 0) noktasına bakar, orada bir fener boyu tam d pikseldir.
  seat(P, W, H, cam) {
    const key = [W, H, P.d, P.stage, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, { d } = P; c.fov = 2 * Math.atan(H / (2 * d * FAR)) * 180 / Math.PI; c.aspect = W / H; c.near = 12; c.far = 110; c.position.set(0, Math.sin(TILT) * FAR, Math.cos(TILT) * FAR); c.rotation.set(-TILT, 0, 0); c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.top.visible = !cam;
    const L = [], U = [], I = [], n = P.pts.length, a = new Vector3(), b = new Vector3(), m = P.pts.map(p => this.spot(p[0], p[1])); let far = 0, k = 0; const o = this.o;
    for (let i = 0; i < n; i++) { a.copy(m[Math.max(0, i - 2)]); b.copy(m[Math.min(n - 1, i + 2)]).sub(a).normalize(); if (i) far += m[i].distanceTo(m[i - 1]); const X = -b.z * .60, Z = b.x * .60; L.push(m[i].x - X, .012, m[i].z - Z, m[i].x + X, .012, m[i].z + Z); U.push(0, far * .42, .62, far * .42); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
      if (i % 4 === 0) for (const s of [-1, 1]) if (k < 700) { o.position.set(m[i].x + X * s * 1.08, .03, m[i].z + Z * s * 1.08); o.rotation.set(0, hash(k) * TAU, 0); o.scale.setScalar(.75 + hash(k + 5) * .5); o.updateMatrix(); this.curb.setMatrixAt(k++, o.matrix); } }
    this.curb.count = k; this.curb.instanceMatrix.needsUpdate = true; const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(L, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('normal', new Float32BufferAttribute(L.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); this.way.geometry.dispose(); this.way.geometry = g;
    this.nest.position.copy(m[n - 1]); this.nest.scale.setScalar(.95); this.gate.position.copy(m[0]); this.gate.position.y = 0; this.gate.scale.setScalar(.82);
    // Çiçekler yolun ve robotun dışında kalan yerlere serpilir.
    const mid = this.spot(P.L.x, P.L.y), hue = ['#ffd6f0', '#c7b6ff', '#fff0b0', '#a9d4ff'].map(q => new Color(q)); let f = 0; for (let i = 0; i < 500 && f < 90; i++) { const p = this.spot(hash(i) * W, hash(i + 300) * H); if (p.distanceTo(mid) < 2.4 || m.some((q, j) => j % 5 === 0 && q.distanceTo(p) < 1.05)) continue; o.position.copy(p); o.rotation.set(0, hash(i + 9) * TAU, 0); o.scale.setScalar(.6 + hash(i + 12) * .6); o.updateMatrix(); this.blooms.setMatrixAt(f, o.matrix); this.blooms.setColorAt(f++, hue[i % 4]); } this.blooms.count = f; this.blooms.instanceMatrix.needsUpdate = true; if (this.blooms.instanceColor) this.blooms.instanceColor.needsUpdate = true;
  }
  spot(X, Y, y = 0) { const c = this.cam, v = new Vector3(X / this.W * 2 - 1, 1 - Y / this.H * 2, .5).unproject(c).sub(c.position), k = (y - c.position.y) / v.y; return v.multiplyScalar(k).add(c.position); }
  // Nesneyi ekran noktasına koyar; uzaktaki küçülmesin diye boyu derinliğe göre düzelir.
  at(o, X, Y, s = 1, y = 0) { const p = this.spot(X, Y, y), c = this.cam.position, deep = (c.y - p.y) * Math.sin(TILT) + (c.z - p.z) * Math.cos(TILT); o.position.copy(p); o.scale.setScalar(s * deep / FAR); return o; }
  draw(x, { list, ups, a, mood, woke, low, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } const { W, H, o, P } = this; this.size(W, H); const n = this.sets.map(() => 0); let c = 0, g = 0;
    const lamp = (q, X, Y, s, y, roll) => { const m = this.sets[q.k]; if (!m || n[q.k] >= MANY || c >= MANY * 2) return; this.at(o, X, Y, s, y); o.rotation.set(-TILT + .30, 0, roll); o.updateMatrix(); m.setMatrixAt(n[q.k]++, o.matrix); this.caps.setMatrixAt(c++, o.matrix); };
    for (const q of list) { const step = q.n === undefined ? 0 : Math.abs(Math.sin(q.n * Math.PI * 1.5 + t * 1.2)); lamp(q, q.x, q.y - step * P.d * .05, q.s, .45 + (q.z || 0), Math.sin(t * 1.6 + q.x * .02 + q.y * .015) * .08); if (g < MANY * 2) { this.at(o, q.x, q.y + P.d * .12, q.s * (.94 + .06 * Math.sin(t * 5 + q.x)), .03); o.rotation.set(0, 0, 0); o.updateMatrix(); this.pools.setMatrixAt(g, o.matrix); this.pools.setColorAt(g++, this.ink[q.k]); } }
    for (const q of ups) if (q.t > 0) { const u = q.t / 2.6; lamp(q, q.x + Math.sin(q.t * 3 + q.seed) * P.d * .3, q.y - Math.min(W, H) * .5 * u * (1 + u), clamp((1 - u) * 1.6, .01, 1), 1.6, Math.sin(q.t * 4 + q.seed) * .16); }
    for (const [m, k] of [...this.sets.map((m, i) => [m, n[i]]), [this.caps, c], [this.pools, g]]) { m.count = k; m.instanceMatrix.needsUpdate = true; } this.pools.instanceColor.needsUpdate = true;
    this.hogs[0].visible = !woke; this.hogs[1].visible = woke; const h = this.hogs[woke ? 1 : 0]; h.scale.set(1, woke ? 1 + .12 * Math.abs(Math.sin(t * 9)) : 1 + .035 * Math.sin(t * 2), 1); this.nest.rotation.y = low && !woke ? Math.sin(t * 14) * .05 : 0;
    this.flies.forEach((m, i) => { this.at(m, W * (hash(i) + .05 * Math.sin(t * .5 + i * 2)), H * (hash(i + 20) + .05 * Math.cos(t * .4 + i)), .6 + .6 * Math.max(0, Math.sin(t * 2 + i * 1.7)), 1.2); });
    this.mascot(a, mood, t); this.r.render(this.s, this.cam); x.drawImage(this.r.domElement, 0, 0, W, H);
  }
  mascot(a, mood, t) {
    const { P } = this, joy = mood === 'joy', sad = mood === 'sad', vx = Math.cos(a), vy = Math.sin(a), up = joy ? Math.abs(Math.sin(t * 6)) * .25 : 0; this.at(this.stand, P.L.x, P.L.y - up * P.d, 1, .7); this.stand.rotation.set(-TILT + .28, 0, 0); this.lamp.position.copy(this.stand.position).add(new Vector3(vx * .9, 1.4, vy * .9));
    const arm = s => { const on = vx * s > -.25; return joy ? [s * .75, .55, .3] : on ? [clamp(vx, -.8, .8) + s * .18, clamp(-vy, -.6, .6), .42] : [s * .7, -.45, .25]; };
    this.bot.set(pose({ x: 0, y: Math.sin(t * 2.2) * .03, z: 0, s: .50, yaw: vx * .55, pitch: 0, roll: 0, hy: vx * .45, hp: sad ? .22 : vy * .22, hr: Math.sin(t * 1.1) * .05, face: joy ? 'sevinc' : sad ? 'uzgun' : mood === 'low' ? 'saskin' : 'gulumse', look: [vx * .7, -vy * .6], R: arm(-1), L: arm(1) }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; }
}
