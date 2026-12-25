// Kapaklar ve oyun resimleri için küçük 3B atölyesi. Resimler üretim sırasında çizilir; aynı modelleri sitede "yakından bak" ekranı da kurar (src/engine/closeup3d.js).
// Birim pikseldir: x sağa, y aşağı, z izleyiciye doğru. Sahne içinde y ters çevrilir.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };
export const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const V = (x, y, z = 0) => new THREE.Vector3(x, -y, z);
let seed = 7; export const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); }; export const reseed = n => { seed = n; };

export const RENDERER = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), R = RENDERER;
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.localClippingEnabled = true; R.shadowMap.type = THREE.VSMShadowMap;
export const ENV = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .035).texture;

// Parlak yüzeyler için stüdyo: solda büyük bir ışık kutusu, sağda ince bir şerit, altta yumuşak yansıma.
export const STUDIO = (() => { const s = new THREE.Scene(); s.background = new THREE.Color('#7f8794'); const p = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; p(5, 6, -6, 6, 7, 11); p(1.2, 9, 9, 1, 3, 6); p(14, 14, 0, 11, -2, 1.6); p(12, 5, 2, -9, 4, .9); return new THREE.PMREMGenerator(R).fromScene(s, .01).texture; })();

// Bir gruptaki nesneleri w x h alana çizer; bg varsa gölgeler arkaya düşer.
export function render(group, w, h, { scale = 2, cx = w / 2, cy = h / 2, tilt = 0, wall = null, flat = false } = {}) {
  const s = new THREE.Scene(); s.environment = ENV; s.environmentIntensity = .55; s.add(group);
  const key = new THREE.DirectionalLight('#fff3e0', 2.15); key.position.set(cx - w * .45, -cy + h * .9, h * 1.3); key.target.position.set(cx, -cy, 0); s.add(key, key.target);
  key.castShadow = true; const q = Math.max(w, h) * .75; Object.assign(key.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: h * 5 }); key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.blurSamples = 20; key.shadow.bias = -.0006; key.shadow.normalBias = h * .003;
  const rim = new THREE.DirectionalLight('#bcd4ff', 1.2); rim.position.set(cx + w, -cy + h * .3, -h * .5); rim.target.position.set(cx, -cy, 0); s.add(rim, rim.target);
  if (wall != null) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 3, h * 3), new THREE.ShadowMaterial({ color: '#0d0620', opacity: .34 })); p.position.set(cx, -cy, wall); p.receiveShadow = true; s.add(p); }
  let cam; const D = h * 3.2;
  if (flat) { cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, D * 3); } else cam = new THREE.PerspectiveCamera(2 * Math.atan(h / 2 / D) * 180 / Math.PI, w / h, D * .6, D * 1.6);
  cam.position.set(cx, -cy + Math.sin(tilt) * D, Math.cos(tilt) * D); cam.lookAt(cx, -cy, 0);
  group.traverse(o => { if (o.isMesh && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } });
  R.setSize(w * scale, h * scale, false); R.setClearColor(0, 0); R.render(s, cam); const [c, x] = cv(w * scale, h * scale); x.drawImage(R.domElement, 0, 0); return c;
}

export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .55, clearcoatRoughness: .22, ...o });
export const G = (...o) => { const g = new THREE.Group(); o.flat().forEach(m => m && g.add(m)); return g; };
export const at = (m, x, y, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { m.position.set(x, -y, z); m.rotation.set(rx, ry, rz); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); return m; };
export const ball = (r, m, seg = 64) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), m);
// Döndürülmüş biçim: [yarıçap, yükseklik] noktaları, yumuşatılır.
// Noktalar aşağıdan yukarı sıralanır, yoksa yüzey içe bakar.
export const lathe = (pts, m, smooth = true) => { if (pts[0][1] > pts.at(-1)[1]) pts = [...pts].reverse(); const v = pts.map(p => new THREE.Vector2(...p)); return new THREE.Mesh(new THREE.LatheGeometry(smooth ? new THREE.SplineCurve(v).getPoints(90) : v, 96), m); };
export const tube = (pts, r, m, closed = false) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), 160, r, 14, closed), m);
export const bar = (a, b, r, m) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 12, 28), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
export const slab = (pts, depth, bevel, m, hole) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); if (hole) s.holes.push(hole); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 40 }); g.translate(0, 0, -depth / 2); return new THREE.Mesh(g, m); };
export const box = (w, h, d, r, m) => { const k = Math.min(w, h) / 2 - .01, q = Math.min(r, k), p = []; for (const [sx, sy, a] of [[1, -1, -Math.PI / 2], [1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI]]) for (let i = 0; i <= 8; i++) { const t = a + i / 8 * Math.PI / 2; p.push([sx * (w / 2 - q) + Math.cos(t) * q, sy * (h / 2 - q) + Math.sin(t) * q]); } return slab(p, d, Math.min(r, d) * .35, m); };
export const texture = (w, h, f) => { const [c, x] = cv(w, h); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// Küre yüzeyini yön vektörüne göre boyar.
export const globe = (f, size = 1024) => texture(size, size / 2, (x, w, h) => { const d = x.createImageData(w, h), c = new THREE.Color(), n = new THREE.Vector3(); for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) { const u = k / w * TAU, v = (j + .5) / h * Math.PI; n.set(-Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v)); c.set(f(n)); d.data.set([c.r ** (1 / 2.2) * 255, c.g ** (1 / 2.2) * 255, c.b ** (1 / 2.2) * 255, 255], i); } x.putImageData(d, 0, 0); });

// Hazır boyanmış yüzey varsa (SKINS) o kullanılır, yoksa burada boyanır.
export const SKINS = new Map(), skin = (name, f, size) => { const i = SKINS.get(name); if (!i) return globe(f, size); const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };

// ---- yumuşak birleşen biçimler: uzaklık alanından yüzey çıkarır (surface nets)
export const cap = (a, b, ra, rb = ra) => ({ a, b, ra, rb }), egg = (c, x, y, z) => ({ c, r: new THREE.Vector3(x, y, z) });
// Oyun sırasında kurulan modellerde yüzey biraz daha seyrek örülür, telefon beklemesin.
let fine = 1; export const detail = k => { fine = k; };
export function blob(parts, k, m, res = 84) {
  res = Math.round(res * fine);
  const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate();
  for (const p of parts) for (const [c, r] of p.c ? [[p.c, p.r]] : [[p.a, new THREE.Vector3().setScalar(p.ra)], [p.b, new THREE.Vector3().setScalar(p.rb)]]) { lo.min(c.clone().sub(r)); hi.max(c.clone().add(r)); }
  lo.subScalar(k + 2); hi.addScalar(k + 2); const L = hi.clone().sub(lo), h = Math.max(L.x, L.y, L.z) / res, nx = Math.ceil(L.x / h) + 2, ny = Math.ceil(L.y / h) + 2, nz = Math.ceil(L.z / h) + 2;
  const P = parts.map(p => p.c ? [1, p.c.x, p.c.y, p.c.z, p.r.x, p.r.y, p.r.z] : [0, p.a.x, p.a.y, p.a.z, p.b.x - p.a.x, p.b.y - p.a.y, p.b.z - p.a.z, p.ra, p.rb, p.a.distanceToSquared(p.b) || 1]);
  const f = (x, y, z) => { let d = 1e9; for (const q of P) { let e; const X = x - q[1], Y = y - q[2], Z = z - q[3]; if (q[0]) { const a = Math.hypot(X / q[4], Y / q[5], Z / q[6]), b = Math.hypot(X / q[4] ** 2, Y / q[5] ** 2, Z / q[6] ** 2) || 1e-6; e = a * (a - 1) / b; } else { const t = clamp((X * q[4] + Y * q[5] + Z * q[6]) / q[9], 0, 1); e = Math.hypot(X - q[4] * t, Y - q[5] * t, Z - q[6] * t) - lerp(q[7], q[8], t); } const m = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - m * m * k * .25; } return d; };
  const D = new Float32Array(nx * ny * nz), I = (i, j, l) => i + nx * (j + ny * l); for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[I(i, j, l)] = f(lo.x + i * h, lo.y + j * h, lo.z + l * h);
  const id = new Int32Array(D.length).fill(-1), pos = [], nor = [], idx = [], C = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = I(i, j, l); let X = 0, Y = 0, Z = 0, n = 0; for (const [a, b] of E) { const u = D[o + C[a]], v = D[o + C[b]]; if (u < 0 === v < 0) continue; const t = u / (u - v), w = a ^ b; X += (a & 1) + (w === 1 ? t : 0); Y += (a >> 1 & 1) + (w === 2 ? t : 0); Z += (a >> 2 & 1) + (w === 4 ? t : 0); n++; }
    if (!n) continue; X = lo.x + (i + X / n) * h; Y = lo.y + (j + Y / n) * h; Z = lo.z + (l + Z / n) * h; const e = h * .6, gx = f(X + e, Y, Z) - f(X - e, Y, Z), gy = f(X, Y + e, Z) - f(X, Y - e, Z), gz = f(X, Y, Z + e) - f(X, Y, Z - e), g = Math.hypot(gx, gy, gz) || 1;
    id[o] = pos.length / 3; pos.push(X, Y, Z); nor.push(gx / g, gy / g, gz / g);
  }
  const quad = (a, b, c, d, r) => r ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c), s = [1, nx, nx * ny];
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = I(i, j, l); for (let a = 0; a < 3; a++) if (D[o] < 0 !== D[o + s[a]] < 0) { const u = s[(a + 1) % 3], v = s[(a + 2) % 3]; quad(id[o - u - v], id[o - v], id[o], id[o - u], D[o] < 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return new THREE.Mesh(g, m);
}
