// Robot Konvoyu'nun çevrimiçi alanının üç boyutlu sahnesi. Işık, kar, gökyüzü ve maskot snake3d.js içindeki Winter sınıfından gelir; burada büyük ova, kalabalık ve oyuncuyu izleyen kamera vardır.
// Alandaki (x, y) dünyada (x - SIZE / 2, y - SIZE) olur: oyuncu yukarı gidince görüntünün içine doğru yürür.
import { BoxGeometry, CircleGeometry, Color, CylinderGeometry, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLACES, SIZE } from '../net/field.js';
import { GUESTS, Guests } from './konuk3d.js';
import { pair } from './snake-arena.js';
import { MAX, ROCKS, SUN, TREES, Winter } from './snake3d.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, HALF = SIZE / 2;
const CROWD = 900, SHADE = 420, MARK = 1024;   // sade çizilen en çok robot (ayrıntılı çizilen MAX'i aşamaz: aşarsa ekran kartı o listenin tamamını atlar, yakındaki her robot kaybolur); yere düşen lekeler; iz resminin boyu
export const open = s => new Arena(...s.art, s.r);

export class Arena extends Winter {
  constructor(side, far, r) {
    super(side, far, true, r); this.lag = .0345; for (const o of [this.star, this.wire, ...this.box]) this.s.remove(o); const c = this.trail; c.width = c.height = MARK; this.spot = new Object3D(); this.last = new Map();
    // Uzaktaki robotlar az üçgenle çizilir: kalabalıkta telefonu yormaz.
    const tint = (g, c) => { c = new Color(c); const n = g.attributes.position.count, a = g.attributes.position.clone(); for (let i = 0; i < n; i++) a.setXYZ(i, c.r, c.g, c.b); g.setAttribute('color', a); return g; };
    const face = mergeGeometries([tint(new SphereGeometry(1, 9, 6).scale(.76, .54, .42).translate(0, .06, .58), '#0a0918'), tint(new CylinderGeometry(.05, .06, .5, 4).translate(0, 1.15, 0), '#7d8096'), ...[-1, 1].map(s => tint(new CylinderGeometry(.36, .36, .2, 7).rotateZ(Math.PI / 2).translate(s, 0, 0), '#f6f7fb'))]), eyes = mergeGeometries([...[-1, 1].map(s => new SphereGeometry(.18, 5, 4).scale(.8, 1.25, .4).translate(s * .3, .1, .97)), new SphereGeometry(.18, 5, 4).translate(0, 1.46, 0)]);
    const mk = (g, m, n) => { const o = new InstancedMesh(g, m, n); o.instanceMatrix.setUsage(DynamicDrawUsage); o.frustumCulled = false; this.s.add(o); return o; };
    this.many = [mk(new SphereGeometry(1, 12, 9), this.body.material, CROWD), mk(face, this.rest.material, CROWD), mk(eyes, this.glow.material, CROWD)]; this.blob = mk(new CircleGeometry(1, 14).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#4a6aa8', transparent: true, opacity: .3, depthWrite: false }), SHADE); this.blob.renderOrder = 0;
    this.few = [this.body, this.rest, this.glow]; for (const m of [this.many[0], this.body]) m.setColorAt(0, new Color());
    const pond = PLACES.filter(p => p.kind === 'gölet'), ice = mk(new CircleGeometry(1, 40).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#8fc4ee', roughness: .12, metalness: 0, clearcoat: 1, envMapIntensity: 1.3, polygonOffset: true, polygonOffsetFactor: -2 }), pond.length); ice.receiveShadow = true; pond.forEach((p, i) => { this.put(ice, i, p.x - HALF, .04, p.y - SIZE, i, p.r, 1); }); const snow = mk(new SphereGeometry(1, 8, 5), this.white, pond.length * 44); let n = 0; for (const p of pond) for (let i = 0; i < 44; i++) { const a = (i + hash(i) * .6) / 44 * Math.PI * 2, e = .7 + hash(i + p.x) * .9; this.put(snow, n++, p.x - HALF + Math.cos(a) * p.r, -.1, p.y - SIZE + Math.sin(a) * p.r, a, e * 1.25, e * .42); }
  }
  // Çit: binlerce üçgen yerine tekrarlanan tek parça.
  fence() {
    if (this.wall) return; const n = Math.round(SIZE / 3.2), L = SIZE / n, wood = mergeGeometries([new CylinderGeometry(.18, .2, 1.6, 6).translate(-L / 2, .7, 0), new BoxGeometry(L, .2, .11).translate(0, .55, 0), new BoxGeometry(L, .2, .11).translate(0, 1.08, 0)]), snow = mergeGeometries([new SphereGeometry(.27, 6, 4).scale(1, .6, 1).translate(-L / 2, 1.5, 0), new BoxGeometry(L, .09, .16).translate(0, 1.22, 0), new BoxGeometry(L, .09, .16).translate(0, .69, 0)]);
    this.wall = new InstancedMesh(wood, new MeshStandardMaterial({ color: '#7a5231', roughness: .9 }), n * 4); this.cap = new InstancedMesh(snow, this.white, n * 4); let k = 0; for (let i = 0; i < n; i++) for (const [x, z, a] of [[-HALF + (i + .5) * L, .4, 0], [-HALF + (i + .5) * L, -SIZE - .4, 0], [-HALF - .4, -(i + .5) * L, Math.PI / 2], [HALF + .4, -(i + .5) * L, Math.PI / 2]]) { this.put(this.wall, k, x, 0, z, a, 1); this.put(this.cap, k++, x, 0, z, a, 1); } for (const m of [this.wall, this.cap]) { m.frustumCulled = false; this.s.add(m); }
  }
  forest() {
    const list = [], add = (x, z, h, r, k) => list.push({ x, z, h, r, flip: hash(k) > .5 }), tree = k => TREES[Math.floor(hash(k + 7) * 3)];
    for (let i = 0; i < 230; i++) { const u = hash(i + 40) * (SIZE + 50) - 25 - HALF, e = 4 + hash(i + 900) * 16, s = i % 4; if (s < 2) add(u, -SIZE - e, 8 + hash(i + 5) * 7, tree(i), i); else add((s === 2 ? -1 : 1) * (HALF + e), -hash(i + 41) * SIZE, 8 + hash(i + 5) * 6, tree(i), i); }
    PLACES.forEach((p, k) => { const x = p.x - HALF, z = p.y - SIZE; if (p.kind === 'koru') for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, d = i ? p.r * .62 * Math.sqrt(hash(k * 9 + i)) : 0; add(x + Math.cos(a) * d, z + Math.sin(a) * d, 5.5 + hash(k + i * 3) * 4, tree(k + i), k + i); } if (p.kind === 'kaya') { add(x, z + p.r * .3, p.r * 2, ROCKS[k % 2], k); add(x + p.r * .5, z + p.r * .7, p.r * 1.1, ROCKS[(k + 1) % 2], k + 3); } }); this.plant(list);
  }
  // Ekranın biçimine göre bir kez kurulur. Kamera, tek kişilik oyundaki kadar bir alanı gösterir ve oyuncuyla gezer.
  stage(P, W, H, touch) {
    const key = [W, H, P.w | 0, P.h | 0, touch].join(); if (key !== this.key) { this.key = key; Object.assign(this, { P, W, H, calm: false, w: P.w / P.r * (W > H ? 1.5 : 1.7), d: P.h / P.r * (W > H ? 1.6 : 1.3) }); this.frame(W, H, touch); this.deep = this.d; this.eye = null; this.w = this.d = SIZE; if (!this.wall) { this.u.size.value.set(SIZE, SIZE); this.soil(); this.tx.fillStyle = '#000'; this.tx.fillRect(0, 0, MARK, MARK); this.fence(); } this.forest(); }
    this.w = this.d = SIZE;
  }
  aimCam(e, up = 0) { const { p, h, dN } = this.f, c = this.cam; c.position.set(e.x - HALF, h * (1 + up), e.y - SIZE + this.deep * .5 + dN); c.rotation.set(-p, 0, this.lean, 'YXZ'); c.updateMatrixWorld(); }
  look(o, up = 1) { const v = new Vector3(o.x - HALF, up, o.y - SIZE).applyMatrix4(this.cam.matrixWorldInverse), behind = v.z > -1; v.applyMatrix4(this.cam.projectionMatrix); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H, behind }; }
  point(p) { const v = new Vector3(p.x / this.W * 2 - 1, 1 - p.y / this.H * 2, .5).unproject(this.cam).sub(this.cam.position).normalize(), c = this.cam.position, k = v.y < -.03 ? -c.y / v.y : 400; return { x: c.x + v.x * k + HALF, y: c.z + v.z * k + SIZE }; }

  show({ A, M, mine, others, t, dt, hurt, U }) {
    this.adapt(dt); const NEAR = this.scale > .75 ? MAX : 24; this.size(this.W, this.H); const at = o => ({ x: o.x - HALF, z: o.y - SIZE }), h = at(M), S = { ang: M.ang, v: M.v / 8.4 * .28 * U, go: M.v > .3, happy: A.happy, end: 0, t: A.hurt || 0 }, H = this.head; const { busy, f, spin, jump } = this.drive(h, S, U, t, dt, hurt);
    const eye = A.eye; this.lean += (clamp(-spin * .006, -.02, .02) - this.lean) * (1 - Math.exp(-dt * 3)); this.aimCam(eye, .012 * Math.sin(t * .5) + (hurt ? .02 * Math.sin(A.hurt * 38) * Math.exp(-A.hurt * 4) : 0));
    const cx = eye.x, cy = eye.y, front = cy + this.deep * .62, in_ = o => o.y < front && Math.abs(o.x - cx) < 46 + (cy - o.y) * .9 && cy - o.y < 95; let n = 0, m = 0, b = 0, rings = 0; const tone = c => this.tones[c];
    const ring = (x, z, s, c) => { if (rings >= 14) return; this.put(this.ring, rings, x, .07, z, 0, s, 1); this.ring.setColorAt(rings++, (this.tint ||= new Color()).set(c)); };
    // Yakındakiler ayrıntılı ve gölgeli, ötekiler sade ve altında lekeyle çizilir.
    const mini = (o, y, yaw, s, c, roll = 0, pitch = 0) => { const q = at(o), near = Math.hypot(o.x - cx, (o.y - cy - 4) * 1.1) < 19 && n < NEAR; if (near) { for (const g of this.few) this.put(g, n, q.x, y, q.z, yaw, s, s, pitch, roll); this.body.setColorAt(n++, tone(c)); } else if (m < CROWD) { for (const g of this.many) this.put(g, m, q.x, y, q.z, yaw, s, s, pitch, roll); this.many[0].setColorAt(m++, tone(c)); if (b < SHADE) this.put(this.blob, b++, q.x + .35 * s, .06, q.z + .15 * s, 0, s * 1.05, 1); } };
    const face = (a, o) => Math.atan2(a.x - o.x, a.y - o.y), train = (p, list, c) => { let was = p; const s = p.soft ? .84 + .1 * Math.sin(t * 8) : .98; list.forEach((o, i) => { if (in_(o)) mini(o, .98 + Math.max(0, Math.sin(t * 9 - i * .9)) * .22, face(was, o), s, c[i % 2], 0, .12); was = o; }); };
    const own = (this.guests ||= new Guests(this.s, false)).pick(others.filter(p => p.look && in_(p)).map(p => ({ id: p.id, look: p.look, d: Math.hypot(p.x - cx, p.y - cy) })), dt, this.scale < .75 ? 2 : GUESTS);
    train(M, mine, pair(A.id)); for (const p of others) { const c = pair(p.id); train(p, p.cars, c); if (!in_(p)) continue; const yaw = Math.PI / 2 - p.ang, q = at(p), g = own.get(p.id); if (g) { g.root.position.set(q.x, 1.72 + Math.sin(t * 3 + p.id) * .1, q.z); g.root.rotation.set(0, p.down ? yaw + t * 6 : yaw, p.down ? .4 : 0, 'YXZ'); } else mini(p, 1.62 + Math.sin(t * 3 + p.id) * .1, p.down ? yaw + t * 6 : yaw, 1.62, c[0], p.down ? .4 : 0, .16); if (!p.bot) ring(q.x, q.z, 2.6, '#ffcb2e'); }
    if (!hurt && A.dir != null) ring(h.x + Math.cos(A.dir) * 5, h.z + Math.sin(A.dir) * 5, .6, '#ff8a1c'); if (M.soft) ring(h.x, h.z, 2.6 + .2 * Math.sin(t * 8), '#3ed38a'); for (const q of A.food.values()) if (in_(q)) { const hop = Math.abs(Math.sin(t * 3.4 + q.id)); mini(q, 1 + hop * .75, clamp(Math.atan2(M.x - q.x, M.y - q.y), -.9, .9), (q.v > 1 ? 1.4 : 1.1) * Math.min(1, q.age * 3), q.c, Math.sin(t * 5 + q.id) * .12); if (q.v > 1) ring(q.x - HALF, q.y - SIZE, 2 + .15 * Math.sin(t * 6 + q.id), '#ffcb2e'); }
    const done = (list, k) => { for (const g of list) { g.count = k; g.instanceMatrix.needsUpdate = true; if (g.instanceColor) g.instanceColor.needsUpdate = true; } }; done(this.few, n); done(this.many, m); done([this.blob], b); done([this.ring], rings);
    this.marks(A, M, others, dt); this.dusty(h, S, H, dt, busy, f, spin, hurt, jump);
    const s = this.sun, R = 36; s.target.position.set(Math.round(cx - HALF), 0, Math.round(cy - SIZE - 3)); s.position.copy(s.target.position).addScaledVector(SUN, 80); if (this.reached !== R) { this.reached = R; Object.assign(s.shadow.camera, { left: -R, right: R, top: R * .8, bottom: -R * .8, near: 10, far: 160 }); s.shadow.camera.updateProjectionMatrix(); }
    const D = 700, hh = D * this.tan, hw = hh * this.W / this.H, bh = Math.max(hw * 2.3 * 660 / 2048, hh * 1.25), bw = bh * 2048 / 660; this.back.scale.set(bw, bh, 1); this.back.position.set(-(bw / 2 - hw) * .8 * clamp(this.cam.position.x / HALF, -1, 1), hh * 1.01 - bh / 2 + bh * .24, -D);
    this.fall.material.uniforms.t.value = t; this.fall.material.uniforms.c.value.set(this.cam.position.x, this.f.h * .45, cy - SIZE); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Karda kalan izler: çevredeki her konvoyunki. Resim saniyede en çok sekiz kez yenilenir.
  marks(A, M, others, dt) {
    this.due2 = (this.due2 || 0) + dt; if (this.due2 < .125) return; this.fade = (this.fade || 0) + this.due2; this.due2 = 0; const x = this.tx, k = MARK / SIZE; if (this.fade > 1) { this.fade = 0; x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, 0, MARK, MARK); }
    x.save(); x.scale(k, k); x.lineCap = 'round'; x.globalCompositeOperation = 'lighten'; const now = new Map(); for (const p of [M, ...others]) { if (p.down) continue; const l = this.last.get(p.id); now.set(p.id, { x: p.x, y: p.y }); if (!l || Math.hypot(l.x - p.x, l.y - p.y) > 6) continue; for (const [w, c] of [[2, '#4a4a4a'], [1.3, '#a0a0a0'], [.7, '#e4e4e4']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(l.x, l.y); x.lineTo(p.x, p.y); x.stroke(); } } x.restore(); this.last = now; this.mark.needsUpdate = true;
  }
  sleep() { this.last = new Map(); }
}
