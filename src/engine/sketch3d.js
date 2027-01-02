// Müzik çiz yolculuğunun üç boyutlu parçaları: ışıklı yol, cam nota fenerleri, uyuyan bulutlar, altın yıldızlar ve süzülen tahtasıyla maskot.
// Birim ekran pikselidir: x sağa, y aşağı (eksi). Arkası saydamdır; manzara ya da kamera görüntüsü altta kalır.
import { BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshPhysicalMaterial, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Scene, Shape, SphereGeometry, TorusGeometry, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
const TAU = Math.PI * 2, SIDE = 12, MAX = 420, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mat = (color, o = {}) => new MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .9, ...o });
export const open = () => new Road();

// Yolun borusu: noktalar seyreltilir, her noktaya bir halka konur. Aynı tampon yeniden doldurulur.
class Tube {
  constructor(parent) {
    const g = this.g = new BufferGeometry(), idx = []; this.pos = new Float32BufferAttribute(new Float32Array(MAX * SIDE * 3), 3); this.nor = new Float32BufferAttribute(new Float32Array(MAX * SIDE * 3), 3); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor);
    for (let i = 0; i + 1 < MAX; i++) for (let j = 0; j < SIDE; j++) { const a = i * SIDE + j, b = i * SIDE + (j + 1) % SIDE; idx.push(a, b, a + SIDE, b, b + SIDE, a + SIDE); } g.setIndex(idx);
    this.m = mat('#fff', { roughness: .16, metalness: .55, emissiveIntensity: .16, envMapIntensity: 1.3 }); this.o = new Mesh(g, this.m); this.o.frustumCulled = false; this.ends = [0, 1].map(() => new Mesh(new SphereGeometry(1, 16, 12), this.m)); this.all = new Group(); this.all.add(this.o, ...this.ends); parent.add(this.all);
  }
  fill(pts, R, color, faint) {
    this.all.visible = pts.length > 0; if (!pts.length) return; this.m.color.set(color); this.m.emissive.set(color); this.m.transparent = faint; this.m.opacity = faint ? .6 : 1;
    const sig = pts.length + '/' + pts[0].x.toFixed(1) + '/' + pts[0].y.toFixed(1) + '/' + pts.at(-1).x.toFixed(1) + '/' + pts.at(-1).y.toFixed(1) + '/' + R; if (sig === this.sig) return; this.sig = sig;
    let P = [pts[0]]; for (const p of pts) if (Math.hypot(p.x - P.at(-1).x, p.y - P.at(-1).y) > R * .5) P.push(p); P.push(pts.at(-1)); if (P.length > MAX) { const k = P.length / MAX; P = Array.from({ length: MAX }, (_, i) => P[Math.min(P.length - 1, i * k | 0)]); }
    let ux = 1, uy = 0; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b.x - a.x, dy = -(b.y - a.y), l = Math.hypot(dx, dy); if (l > .01) { ux = dx / l; uy = dy / l; } for (let j = 0; j < SIDE; j++) { const q = j / SIDE * TAU, c = Math.cos(q), s = Math.sin(q), n = i * SIDE + j; this.nor.setXYZ(n, -uy * c, ux * c, s); this.pos.setXYZ(n, p.x - uy * c * R, -p.y + ux * c * R, s * R); } });
    this.g.setDrawRange(0, (P.length - 1) * SIDE * 6); this.pos.needsUpdate = this.nor.needsUpdate = true; [P[0], P.at(-1)].forEach((p, i) => { this.ends[i].position.set(p.x, -p.y, 0); this.ends[i].scale.setScalar(R * 1.25); });
  }
}
const starShape = () => { const s = new Shape(); for (let i = 0; i < 10; i++) { const a = TAU / 4 + i * TAU / 10, r = i % 2 ? .48 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelThickness: .16, bevelSize: .12, bevelSegments: 4 }); g.translate(0, 0, -.15); return g; };
// Havuz: her karede kaç parça gerekiyorsa o kadarı görünür.
class Pool { constructor(make) { this.make = make; this.list = []; } take(n) { while (this.list.length < n) this.list.push(this.make()); this.list.forEach((o, i) => { (o.all || o).visible = i < n; }); return this.list; } }

export class Road {
  constructor() {
    const r = this.r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05; r.setClearColor(0, 0); r.domElement.addEventListener('webglcontextlost', () => { this.dead = true; });
    const s = this.s = new Scene(), p = new PMREMGenerator(r); s.environment = p.fromScene(new RoomEnvironment(), .03).texture; s.environmentIntensity = .9; p.dispose(); const k = new DirectionalLight('#fff1dc', 2), rim = new DirectionalLight('#a9c8ff', 1.1); k.position.set(-.6, 1, 1.4); rim.position.set(1, .4, -.4); s.add(k, rim);
    this.cam = new PerspectiveCamera(20, 1, 1, 100); this.tubes = new Pool(() => new Tube(s)); this.gold = mat('#ffc02e', { metalness: 1, roughness: .22 }); this.lamps = new Pool(() => this.lamp());
    const star = starShape(); this.stars = new Pool(() => { const o = new Mesh(star, this.gold); s.add(o); return o; }); this.clouds = new Pool(() => this.cloud());
    this.man = new Maskot(); this.man.move(POSES.dur); this.ride = new Group(); this.ride.add(this.man.root); this.man.root.scale.setScalar(1 / TALL);
    const board = new Mesh(new CapsuleGeometry(.085, .5, 8, 24), mat('#16b8a8')), glow = new Mesh(new CapsuleGeometry(.05, .44, 6, 18), mat('#bffcff', { emissive: '#5ff2ff', emissiveIntensity: 1.6 })); board.rotation.z = glow.rotation.z = TAU / 4; board.scale.z = 2; glow.scale.z = 2.2; board.position.y = -.05; glow.position.y = -.1; this.ride.add(board, glow); s.add(this.ride); this.t = 0;
  }
  size(W, H) { if (this.W === W && this.H === H) return; this.W = W; this.H = H; const D = H * 2.8; this.r.setSize(W, H, false); Object.assign(this.cam, { fov: 2 * Math.atan(H / 2 / D) * 180 / Math.PI, aspect: W / H, near: D * .4, far: D * 1.8 }); this.cam.position.set(W / 2, -H / 2, D); this.cam.lookAt(W / 2, -H / 2, 0); this.cam.updateProjectionMatrix(); }
  // Cam fener: altın başlık ve halka, camın içinde ışıyan çekirdek.
  lamp() {
    const all = new Group(), glass = mat('#fff', { transparent: true, opacity: .34, roughness: .04, envMapIntensity: 1.7, depthWrite: false }), core = mat('#fff', { roughness: .5, clearcoat: 0 }), geo = (r, h) => { const g = new CapsuleGeometry(r, h, 10, 26); g.rotateZ(TAU / 4); return g; }; const ball = new Mesh(new SphereGeometry(1, 28, 20), glass), heart = new Mesh(new SphereGeometry(.62, 20, 14), core), cap = new Mesh(new CylinderGeometry(.34, .52, .26, 22), this.gold), ring = new Mesh(new TorusGeometry(.2, .07, 8, 20), this.gold), belt = new Mesh(new TorusGeometry(1.0, .07, 8, 40), this.gold), long = new Mesh(geo(1, 1), glass), fuse = new Mesh(geo(.4, 1), core);
    cap.position.y = 1.0; ring.position.y = 1.3; ball.renderOrder = long.renderOrder = 2; all.add(heart, ball, cap, ring, belt, long, fuse); this.s.add(all); return { all, glass, core, ball, heart, belt, long, fuse, len: -1 };
  }
  cloud() { const o = new Group(), parts = [[-.62, -.1, 0, .46], [.62, -.1, 0, .46], [-.22, .22, .05, .56], [.3, .18, .05, .5], [0, -.14, .2, .58], [-.95, -.24, 0, .28], [.95, -.24, 0, .28]].map(([x, y, z, r]) => { const g = new SphereGeometry(r, 24, 18); g.translate(x, y, z); return g; }); o.add(new Mesh(mergeGeometries(parts), new MeshPhysicalMaterial({ color: '#dfe7fa', roughness: .95, sheen: 1, sheenColor: new Color('#fff') }))); const ink = mat('#3b4470', { roughness: .5 }); for (const d of [-1, 1]) { const e = new Mesh(new TorusGeometry(.13, .03, 8, 18, Math.PI), ink); e.rotation.z = Math.PI; e.position.set(d * .24, -.06, .76); o.add(e); } const m = new Mesh(new SphereGeometry(.05, 12, 10), ink); m.position.set(0, -.26, .77); o.add(m); this.s.add(o); return o; }
  render(D, dt = .016) {
    this.size(D.W, D.H); this.t += dt; const { U, clock } = D, T = this.tubes.take(D.roads.length); D.roads.forEach((q, i) => T[i].fill(q.pts, D.R, q.c, q.copy > 0));
    const L = this.lamps.take(D.orbs.length); D.orbs.forEach((q, i) => {
      const o = L[i], ring = clamp(1 - (clock - (q.o.rang ?? -9)) / .5, 0, 1), sad = clamp(1 - (clock - (q.o.sad ?? -9)) / .6, 0, 1), on = q.o.on, r = q.r * (1 + .5 * ring * Math.abs(Math.cos(ring * 9)) + (on ? .08 : 0)) * (.3 + .7 * q.seen); o.all.visible = q.seen > .02; o.all.position.set(q.x + Math.sin(clock * 50) * sad * r * .2, -q.y, 0); o.all.rotation.z = Math.sin(clock * 1.6 + q.o.phase) * .1; o.all.scale.setScalar(r);
      o.core.color.set(q.c); o.core.emissive.set(q.c); o.core.emissiveIntensity = on ? .75 + ring * 1.6 : .12 + ring * 1.6 - sad * .1; o.glass.color.set(q.c).lerp(WHITE, .25); o.glass.opacity = on ? .4 : .26; const len = Math.abs(q.len) / r; o.long.visible = o.fuse.visible = len > .1; o.ball.visible = o.belt.visible = !o.long.visible;
      if (o.long.visible) { o.all.rotation.z = 0; if (Math.abs(o.len - len) > .25) { o.len = len; for (const [m, rr] of [[o.long, .95], [o.fuse, .36]]) { m.geometry.dispose(); m.geometry = new CapsuleGeometry(rr, len, 10, 24); m.geometry.rotateZ(TAU / 4); } } o.long.position.x = o.fuse.position.x = Math.sign(q.len) * len / 2; }
    });
    const G = this.stars.take(D.gems.length); D.gems.forEach((g, i) => { G[i].visible = !g.g.got; G[i].position.set(g.x, -g.y + Math.sin(clock * 2 + i) * g.r * .15, 0); G[i].rotation.y = clock * 1.6 + i; G[i].scale.setScalar(g.r * (g.g.on ? 1.15 : 1)); });
    const C = this.clouds.take(D.clouds.length); D.clouds.forEach((c, i) => { C[i].position.set(c.x, -c.y, 0); C[i].scale.setScalar(c.r * (1 + .03 * Math.sin(clock * 1.5 + i))); });
    const b = D.bot; this.ride.visible = !!b; if (b) {
      const h = U * .17, hop = D.joy ? Math.abs(Math.sin(clock * 6)) * h * .35 : b.road ? 0 : Math.sin(clock * 5) * h * .05, d = b.back ? -1 : 1; this.ride.position.set(b.x, -b.y + D.R + h * .14 + hop, U * .03); this.ride.rotation.z = -b.tilt * d * .6; this.ride.scale.setScalar(h); const w = Math.sin(clock * 5), P = POSES.dur; this.man.root.rotation.y = d * (D.listen ? .25 : .85);
      this.man.move({ ...P, a: D.joy ? [0, 0] : D.listen ? [60 + w * 14, 60 - w * 14] : [18, 18], w: D.joy ? [150 + w * 14, 150 - w * 14] : D.listen ? [26, 26] : [58 + w * 6, 58 - w * 6], e: D.listen ? [70, 70] : [14, 14], lean: D.listen ? 0 : 7, sway: w * 5 }, .3); this.man.face(D.sad ? 'uzgun' : D.joy ? 'sevinc' : 'mutlu', clock % 3.9 < .13 ? 1 : 0);
    }
    this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
const WHITE = new Color('#fff');
