// Renkli balon atışı'nın üç boyutlu sahnesi: lunaparkta çizgili iki direğin arasında asılı parlak balonlar, dönen bir atıcı ve maskot.
// Kurallar aim.js'te ekran noktalarıyla kalır. Kamera dik bakar; ölçü birimi balonun çapıdır, at() her şeyi kendi ekran noktasına oturtur.
import { CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Plane, PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace, Texture, TorusGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden } from './chess3d.js';
import { paint } from './snake3d.js';
const FAR = 46, MANY = 130, CAGES = 14, BULBS = 26, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open() { return new Fair(); }

// Balon: hafif damla biçimli gövde, altta düğüm. Resmi önden yansır, böylece üstündeki biçim hep oyuncuya bakar.
function balloon() {
  const p = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI, low = Math.max(0, -Math.cos(Math.PI - a)); p.push(new Vector2(Math.max(.001, Math.sin(a) * .5 * (1 - .05 * low)), Math.cos(Math.PI - a) * .5)); }
  const body = new LatheGeometry(p, 26), knot = new LatheGeometry([[.001, .06], [.035, .03], [.03, 0], [.075, -.05], [.06, -.065], [.001, -.05]].reverse().map(q => new Vector2(...q)), 14).translate(0, -.51, 0), g = mergeGeometries([body, knot]), v = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < v.count; i++) u.setXY(i, .5 + v.getX(i), .5 + v.getY(i)); return g;
}
const polygon = (x, n, turn, r, inner = 1) => { x.beginPath(); for (let i = 0; i < n; i++) { const a = turn + i / n * TAU, z = i % 2 ? r * inner : r; x.lineTo(Math.cos(a) * z, Math.sin(a) * z); } x.closePath(); x.fill(); };
// Üstündeki biçimler düz çizimdekilerle aynıdır: renkleri ayırt edemeyenler içindir.
const SIGNS = [x => { x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.fill(); }, x => polygon(x, 4, TAU / 8, 70), x => polygon(x, 10, -TAU / 4, 76, .5), x => polygon(x, 3, -TAU / 4, 72), x => polygon(x, 4, 0, 76), x => { x.fillRect(-60, -17, 120, 34); x.fillRect(-17, -60, 34, 120); }, x => polygon(x, 8, -TAU / 4, 104, .38), x => { x.fillStyle = '#ff8a14'; polygon(x, 16, 0, 104, .55); x.fillStyle = '#ffe27a'; polygon(x, 16, .2, 58, .55); }];

export class Fair extends Garden {
  table() { this.balloons = true; }
  board() {
    const stripes = paint(64, 512, x => { x.fillStyle = '#fff6ea'; x.fillRect(0, 0, 64, 512); x.fillStyle = '#ff2f55'; for (let i = -1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 128); x.lineTo(64, i * 128 + 128); x.lineTo(64, i * 128 + 192); x.lineTo(0, i * 128 + 64); x.fill(); } }); stripes.wrapS = stripes.wrapT = 1000; this.stripes = stripes;
    const enamel = this.enamel = new MeshPhysicalMaterial({ map: stripes, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .6 }), gold = this.gold = new MeshPhysicalMaterial({ color: '#ffb52a', metalness: .7, roughness: .22, clearcoat: .7, emissive: '#a85a00', emissiveIntensity: .35 });
    this.posts = [0, 1].map(() => { const m = new Mesh(new CylinderGeometry(.17, .17, 1, 20), enamel); m.castShadow = true; this.s.add(m); return m; }); this.beam = new Mesh(new CylinderGeometry(.19, .19, 1, 20).rotateZ(Math.PI / 2), gold); this.s.add(this.beam);
    // Direklerdeki ampuller sırayla yanıp söner.
    this.bulbs = Array.from({ length: BULBS }, (_, i) => { const m = new Mesh(new SphereGeometry(.085, 12, 8), new MeshBasicMaterial({ toneMapped: false })); this.s.add(m); return m; });
  }
  men() {
    this.r.localClippingEnabled = true; this.edge = new Plane(new Vector3(0, -1, 0), 0); const body = balloon(), tint = ['#ff3d5a', '#1e7bff', '#ffcb2e', '#1fc24a', '#b14bff', '#ff8a14', '#ffffff', '#3a3050'];
    const skin = k => paint(256, 256, x => { if (k === 6) { const g = x.createLinearGradient(40, 40, 216, 216); [0, 5, 2, 3, 1, 4].forEach((c, i) => g.addColorStop(i / 5, tint[c])); x.fillStyle = g; } else x.fillStyle = tint[k]; x.fillRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 128, 30, 128, 128, 130); g.addColorStop(0, '#ffffff30'); g.addColorStop(.6, '#ffffff00'); g.addColorStop(1, k === 7 ? '#00000040' : '#ffffff26'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.translate(128, 132); x.scale(.62, .62); x.shadowColor = '#00000055'; x.shadowBlur = 10; x.fillStyle = '#ffffff'; SIGNS[k](x); });
    this.sets = tint.map((_, k) => { const map = skin(k), m = new InstancedMesh(body, new MeshPhysicalMaterial({ map, roughness: .2, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .75, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .3, clippingPlanes: [this.edge] }), MANY); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.s.add(m); return m; });
    // Kurtarılacak robotlar saydam bir baloncuğun içindedir.
    this.cages = Array.from({ length: CAGES }, () => { const m = new Mesh(new PlaneGeometry(.92, .92), new MeshBasicMaterial({ transparent: true, toneMapped: false, clippingPlanes: [this.edge] })); m.visible = false; m.renderOrder = 4; this.s.add(m); return m; });
    this.glass = new InstancedMesh(new SphereGeometry(.49, 28, 20), new MeshPhysicalMaterial({ color: '#9ffcf0', transparent: true, opacity: .42, roughness: .05, clearcoat: 1, envMapIntensity: 1.3, depthWrite: false, clippingPlanes: [this.edge] }), CAGES); this.glass.frustumCulled = false; this.glass.renderOrder = 3; this.s.add(this.glass);
    // Atıcı: altın tablada dönen, ağzı genişleyen çizgili boru. Balon önünde durur.
    const horn = new LatheGeometry([[.46, -.25], [.5, 0], [.44, .35], [.40, .72], [.45, .98], [.52, 1.06], [.47, 1.06], [.38, .8]].map(q => new Vector2(...q)), 32), wrap = this.enamel.clone(); wrap.side = 2; this.gun = new Group(); const add = (g, m, to = this.gun) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
    add(horn, wrap); for (const [y, r] of [[1.05, .5], [.36, .445], [-.12, .495]]) add(new TorusGeometry(r, .055, 12, 36).rotateX(Math.PI / 2).translate(0, y, 0), this.gold); add(new SphereGeometry(.5, 28, 18).scale(1, .8, 1).translate(0, -.22, 0), this.gold); this.s.add(this.gun);
    const arrow = new Shape(); arrow.moveTo(0, .30); arrow.lineTo(.26, 0); arrow.lineTo(-.26, 0); arrow.closePath(); add(new ExtrudeGeometry(arrow, { depth: .05, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }).translate(0, 1.16, 0), this.gold);
    const blue = new MeshPhysicalMaterial({ color: '#2b6bff', roughness: .25, clearcoat: 1, envMapIntensity: .8 }); this.foot = new Group(); add(new CylinderGeometry(.62, .86, .34, 36).translate(0, -.80, 0), blue, this.foot); add(new CylinderGeometry(.66, .66, .08, 36).translate(0, -.60, 0), this.gold, this.foot); for (const s of [-1, 1]) add(new CapsuleGeometry(.09, .55, 6, 14).rotateZ(s * .12).translate(s * .56, -.34, .1), blue, this.foot); this.s.add(this.foot);
    this.leaves.visible = false; this.sun.position.set(-12, 22, 34); this.sun.target.position.set(0, 0, 0); this.sun.color.set('#fff1dc'); this.sun.intensity = 2.5; const q = this.sun.shadow.camera; q.left = q.bottom = -17; q.right = q.top = 17; this.sun.shadow.normalBias = .03; this.sun.shadow.radius = 5; this.skins = new Map();
  }
  // P: aimPlace(). Ekranın ortası (0, 0) noktasıdır.
  seat(P, W, H) {
    const key = [W, H, P.x0, P.top, P.d].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, { d } = P; c.fov = 2 * Math.atan(H / (2 * d * FAR)) * 180 / Math.PI; c.aspect = W / H; c.near = 20; c.far = 80; c.position.set(0, 0, FAR); c.rotation.set(0, 0, 0); c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const h = (H - P.top) / d + 1.2, top = (H / 2 - P.top) / d; this.edge.constant = top + .02; this.posts.forEach((m, i) => { m.scale.set(1, h, 1); this.at(m, (i ? P.x1 : P.x0) + (i ? 1 : -1) * d * .19, P.top + (h / 2 - .2) * d, -.2); }); this.stripes.repeat.set(1, h / 3.2); this.beam.scale.set((P.x1 - P.x0) / d + .7, 1, 1); this.at(this.beam, (P.x0 + P.x1) / 2, P.top - d * .16, 0);
    this.bulbs.forEach((m, i) => this.at(m, (i % 2 ? P.x1 + d * .19 : P.x0 - d * .19), P.top + d * .7 + (i >> 1) * d * 1.3, .05));
  }
  at(o, X, Y, z = 0) { const { d } = this.P, k = (FAR - z) / FAR; o.position.set((X - this.W / 2) / d * k, (this.H / 2 - Y) / d * k, z); return o; }
  photo(img) { let t = this.skins.get(img); if (!t && img?.complete !== false && (img?.naturalWidth || img?.width)) { t = new Texture(img); t.colorSpace = SRGBColorSpace; t.needsUpdate = true; this.skins.set(img, t); } return t; }
  // list: { k, x, y, s, tilt } balonlar; cages: { x, y } robotlar; gun: { a, back, x, y }.
  draw(x, { list, cages, face, gun, mood, t, dt, robot }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } const { W, H, o } = this; this.size(W, H);
    const n = this.sets.map(() => 0); for (const q of list) { const m = this.sets[q.k]; if (!m || n[q.k] >= MANY) continue; this.at(o, q.x, q.y, q.z || 0); o.rotation.set(0, 0, (q.tilt || 0) + Math.sin(t * 1.3 + q.x * .02 + q.y * .013) * .05); const e = q.long || 0; o.scale.set(q.s * (1 - e), q.s * (1 + e), q.s); o.updateMatrix(); m.setMatrixAt(n[q.k]++, o.matrix); } this.sets.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; });
    const map = this.photo(face); let c = 0; this.cages.forEach((m, i) => { const q = cages[i]; m.visible = !!q && !!map; if (!q) return; this.at(m, q.x, q.y, .1); m.rotation.z = Math.sin(t * 3 + q.x) * .14; if (map && m.material.map !== map) { m.material.map = map; m.material.needsUpdate = true; } this.at(o, q.x, q.y); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); this.glass.setMatrixAt(c++, o.matrix); }); this.glass.count = c; this.glass.instanceMatrix.needsUpdate = true;
    this.bulbs.forEach((m, i) => { const on = .5 + .5 * Math.sin(t * 4 - (i >> 1) * 1.1); m.material.color.set(mood === 'low' ? '#ff5a4a' : '#ffe08a').multiplyScalar(.55 + on * .75); });
    this.at(this.gun, gun.x - Math.sin(gun.a) * gun.back * this.P.d, gun.y + Math.cos(gun.a) * gun.back * this.P.d, -.75); this.gun.rotation.z = -gun.a; this.at(this.foot, gun.x, gun.y, -1.1);
    this.mascot(robot, mood, t); this.r.render(this.s, this.cam); x.drawImage(this.r.domElement, 0, 0, W, H);
  }
  mascot({ x, y, s, look }, mood, t) {
    const joy = mood === 'joy', sad = mood === 'sad', low = mood === 'low', up = joy ? Math.abs(Math.sin(t * 6)) * .35 : 0; this.at(this.bot.root, x, y - up * this.P.d, .4); const p = this.bot.root.position;
    this.bot.set(pose({ x: p.x, y: p.y + Math.sin(t * 2.2) * .04, z: .4, s, yaw: .32, pitch: 0, roll: 0, hy: look * .5, hp: sad ? .22 : -.10, hr: Math.sin(t * 1.1) * .06, face: joy ? 'sevinc' : sad ? 'uzgun' : low ? 'saskin' : 'gulumse', look: [look, sad ? -.4 : .35], R: joy ? [-.75, .55, .3] : [-.70, -.5 + Math.sin(t * 2.2) * .1, .3], L: joy ? [.75, .55, .3] : sad ? [.6, -.6, .3] : [.72, .1 + Math.sin(t * 3) * .12, .35] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; }
}
