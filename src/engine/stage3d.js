// Elde tutulan çalgıların üç boyutlu sahnesi. three.js yalnızca bu oyunlar açılınca iner.
// Model birimi yaklaşık bir santimetredir: x sağa, y yukarı, z izleyiciye doğru. Ekran birimi pikseldir.
import { BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, NeutralToneMapping, Path, PerspectiveCamera, PMREMGenerator, Scene, Shape, SphereGeometry, SplineCurve, SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TAU = Math.PI * 2, V = (x, y, z = 0) => new Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t;
const mat = (color, o = {}) => new MeshPhysicalMaterial({ color, roughness: .35, clearcoat: .6, clearcoatRoughness: .15, envMapIntensity: .5, ...o });
const metal = (color, o = {}) => mat(color, { metalness: 1, roughness: .2, clearcoat: .5, side: DoubleSide, envMapIntensity: 1.25, ...o });
const put = (o, x, y, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const G = (...o) => { const g = new Group(); o.flat(3).forEach(m => m && g.add(m)); return g; };
const ball = (r, m) => new Mesh(new SphereGeometry(r, 28, 20), m);
const rod = (a, b, r, m) => { const d = b.clone().sub(a), o = new Mesh(new CapsuleGeometry(r, d.length(), 6, 12), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
const ring = (R, r, m) => new Mesh(new TorusGeometry(R, r, 10, 40), m);
const cyl = (r0, r1, h, m) => new Mesh(new CylinderGeometry(r0, r1, h, 36), m);
const turned = (pts, m) => new Mesh(new LatheGeometry(new SplineCurve(pts.map(p => new Vector2(...p))).getPoints(48), 40), m);
// Kalınlığı boyunca değişen boru.
function horn(points, radius, m, seg = 120, side = 32) {
  const c = new CatmullRomCurve3(points), f = c.computeFrenetFrames(seg), pos = [], idx = [], p = V(0, 0), n = V(0, 0);
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, p); const r = radius(i / seg); for (let j = 0; j <= side; j++) { const a = j / side * TAU; n.copy(f.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); if (i && j) { const k = i * (side + 1) + j; idx.push(k - side - 2, k - side - 1, k - 1, k - side - 1, k, k - 1); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // Dikiş çizgisi görünmesin: ilk ve son sütunun normali ortaktır.
  const N = g.attributes.normal; for (let i = 0; i <= seg; i++) { const a = i * (side + 1), b = a + side, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); }
  const o = new Mesh(g, m); o.userData = { p: c.getPointAt(1), t: c.getTangentAt(1) }; return o;
}
// Borunun ağzındaki halka.
const rim = (h, R, r, m) => { const o = ring(R, r, m); o.position.copy(h.userData.p); o.quaternion.setFromUnitVectors(V(0, 0, 1), h.userData.t); return o; };
const plate = (pts, depth, bevel, m, holes = []) => { const s = new Shape(new CatmullRomCurve3(pts.map(p => V(p[0], p[1])), true, 'catmullrom', .5).getPoints(90).map(p => new Vector2(p.x, p.y))); s.holes.push(...holes); return new Mesh(new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 40 }), m); };
const slab = (w, h, d, m, r = .3) => { const s = new Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, TAU / 4).absarc(-x, y, r, TAU / 4, TAU / 2).absarc(-x, -y, r, TAU / 2, TAU * .75).absarc(x, -y, r, TAU * .75, TAU); const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: r * .4, bevelSize: r * .4, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return new Mesh(g, m); };

const REST = new Color('#16b8a8'), KEY = ['#ff3d5a', '#ff8a14', '#ffd000', '#1fc24a', '#1e9bff', '#a03cff'];
// Basılan parça: dir yönünde depth kadar iner ve parlar.
const key = (o, dir, depth, color, glow) => ({ o, home: o.position.clone(), dir, depth, glow, color: new Color(color), v: 0 });

const TUNE = { alto: ['#f2b23a', '#ffd071'], soprano: ['#dfe6f2', '#ffffff'], bariton: ['#8b4dff', '#ffe08a'] };
function sax(kind) {
  const [c, c2] = TUNE[kind] || TUNE.alto, brass = metal(c), bright = metal(c2), dark = mat('#17131f', { roughness: .15, clearcoat: 1 }), straight = kind === 'soprano', keys = [], g = G();
  if (straight) g.add(horn([V(0, 19), V(0, 0), V(0, -16), V(0, -21)], t => t < .8 ? lerp(.9, 2.1, t / .8) : 2.1 + ((t - .8) / .2) ** 2.2 * 3.6, brass), put(ring(5.7, .28, bright), 0, -21, 0, Math.PI / 2), horn([V(0, 18.5), V(-.2, 21), V(-1.6, 23), V(-3.6, 23.6)], t => lerp(.95, .7, t), brass, 40), rod(V(-3.4, 23.6), V(-7.4, 23.4), .95, dark), put(ring(1.02, .16, bright), -4.6, 23.5, 0, 0, Math.PI / 2));
  else { const body = horn([V(0, 17), V(0, 6), V(0, -8), V(0, -15), V(1.4, -19.6), V(5, -21), V(8.4, -18.6), V(9.4, -13), V(9.8, -7), V(10.8, -2, 1.2), V(12.6, 2, 3)], t => t < .78 ? lerp(1.25, 3, t / .78) : 3 + ((t - .78) / .22) ** 2.1 * 4.2, brass, 170);
    g.add(body, rim(body, 7.2, .32, bright), horn([V(0, 16.5), V(-.1, 19.5), V(-1.8, 22), V(-5, 22.8), V(-7.6, 21.8)], t => lerp(1.2, .8, t), brass, 60), rod(V(-7.4, 21.9), V(-11, 20.2), 1.05, dark), put(ring(1.12, .18, bright), -8.4, 21.45, 0, 0, Math.PI / 2, .44),
    put(ring(1.5, .3, bright), 0, 16.6, 0, Math.PI / 2), put(ring(2.55, .3, bright), 0, -13.6, 0, Math.PI / 2), rod(V(1.8, -9), V(7.4, -9), .35, bright), put(ring(3.2, .3, bright), 9.5, -11.8, 0, Math.PI / 2)); }
  const z = y => straight ? lerp(1.95, 1, (y + 16) / 35) : lerp(2.7, 1.4, (y + 15) / 32);
  // Uzun miller ve onları taşıyan ayaklar.
  for (const [x, a, b] of [[-2.1, 14, -12], [2.1, 13, -11]]) { g.add(rod(V(x, a, 1.7), V(x, b, 2.2), .22, bright)); for (let y = b + 2; y < a; y += 5) g.add(rod(V(x * .5, y, .9), V(x, y, 2), .16, bright)); }
  [10.6, 7.4, 4.2, -3, -6.2, -9.4].forEach((y, i) => {
    const front = z(y), cup = G(put(cyl(1.6, 1.48, .55, bright), 0, 0, 0, Math.PI / 2)), pearl = mat(REST, { roughness: .12, clearcoat: 1, emissive: KEY[i], emissiveIntensity: 0 });
    cup.add(put(cyl(1.28, 1.36, .5, pearl), 0, 0, .42, Math.PI / 2), rod(V(1.2, 0, 0), V(2.1, 0, -.3), .26, bright)); put(cup, 0, y, front + .95); g.add(cup, put(cyl(1.15, 1.3, .7, brass), 0, y, front + .05, Math.PI / 2)); keys.push(key(cup, V(0, 0, -1), .62, KEY[i], pearl));
  });
  for (const [x, y, r, q = 2.5] of [[-2.2, 1, 1.05], [-2.5, -11.8, 1.3], ...(straight ? [] : [[8.9, -15.6, 1.75, 3.2], [9.8, -9.4, 1.6, 3.6], [2.8, 12, .8], [2.9, 9.8, .8]])]) g.add(put(G(put(cyl(r, r * .9, .4, bright), 0, 0, 0, Math.PI / 2), put(ball(r * .28, bright), 0, 0, .2)), x, y, q));
  return { group: g, keys, a: V(0, 7.4, 2), b: V(0, -6.2, 2.6), bell: straight ? V(0, -23, 2) : V(13, 5, 5) };
}

function trumpet(kind) {
  const [c, c2] = { altin: ['#f2b23a', '#ffd071'], gumus: ['#dfe6f2', '#ffffff'], kirmizi: ['#f0283c', '#ffe08a'] }[kind], brass = metal(c), bright = metal(c2), keys = [], g = G();
  const pipe = horn([V(-20, 2.2), V(-8, 2.2), V(8, 2.2), V(15, 2.2), V(18.4, 0, .6), V(15, -2.6, 1), V(4, -2.8, 1), V(-7, -2.8, 1), V(-10.6, -.4, 0), V(-8, 1, -1.6), V(4, 1, -1.8), V(16, 1, -1), V(22, 1), V(27, 1)], t => t < .8 ? .62 : .62 + ((t - .8) / .2) ** 2.6 * 5.4, brass, 260);
  g.add(pipe, rim(pipe, 6.05, .3, bright), put(turned([[.45, 0], [.55, 1.4], [.95, 2.4], [1.35, 3.1], [1.3, 3.5], [.6, 2.9]], bright), -20, 2.2, 0, 0, 0, Math.PI / 2), rod(V(-20.4, 2.2), V(-17, 2.2), .75, bright), rod(V(-7, 2.2, .3), V(-7, -2.8, .9), .3, bright), rod(V(12, 2.2, .3), V(12, -2.8, .9), .3, bright), put(ring(1.1, .28, bright), 9.6, 4, .4));
  [-3.4, 0, 3.4].forEach((x, i) => {
    g.add(put(cyl(1.5, 1.5, 9, brass), x, -.6, .4), put(cyl(1.68, 1.68, .9, bright), x, 4.1, .4), put(cyl(1.68, 1.68, .9, bright), x, -5.2, .4), put(ball(.55, bright), x, -5.9, .4), put(ring(1.52, .14, bright), x, 1.2, .4, Math.PI / 2));
    const top = mat(REST, { roughness: .12, clearcoat: 1, emissive: KEY[i * 2], emissiveIntensity: 0 }), v = put(G(put(cyl(.38, .38, 3, bright), 0, -1.2), put(cyl(1.25, 1.15, .7, top), 0, .5)), x, 6.6, .4); g.add(v); keys.push(key(v, V(0, -1, 0), 1.5, KEY[i * 2], top));
  });
  return { group: g, keys, a: V(-1, 4.6, 1), b: V(9, -1.5, 1.4), bell: V(28.5, 1, 2) };
}

// Telli çalgılar. Sap sola, gövde sağa bakar. strings: tellerin iki ucu, sahnedeki yerleri titreşim çizimi içindir.
function neck(g, { x0, x1, w0, w1, n, z, wood, frets = 0, tail = true, body }) {
  const board = mat('#2a1a16', { roughness: .4 }), L = x1 - x0, bright = metal('#f1ecdf'), out = []; g.add(put(slab(L, w0, .5, board, .25), (x0 + x1) / 2, 0, z), put(slab(L - .5, w0 * .86, 1.1, wood, .4), (x0 + x1) / 2, 0, z - .75));
  for (let i = 1; i <= frets; i++) { const X = x1 - L * (1 - 2 ** (-i / 9)) * 1.6 + 0, q = x0 + (i / (frets + .4)) ** .86 * L; void X; g.add(rod(V(q, -w0 * .46, z + .32), V(q, w0 * .46, z + .32), .1, bright)); if ([3, 5, 7, 9].includes(i)) g.add(put(cyl(.32, .32, .1, mat('#fff')), q - L / frets * .45, 0, z + .38, Math.PI / 2)); }
  for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - .5 : 0; out.push([V(x0 - .4, t * w0 * .78, z + .62), V(body, t * w1, z + .95)]); }
  return out;
}
// Akustik gitarın kapağı: ladin damarları, kenara doğru koyulaşan vernik, kenar şeridi, deliğin çevresinde halka süs ve tırnaklık. Resim kodla çizilir.
function spruce(shape) {
  const k = 44, X0 = -2, X1 = 22, Y = 9.6, W = (X1 - X0) * k, H = Y * 2 * k, c = document.createElement('canvas'), x = c.getContext('2d'), X = a => (a - X0) * k, P = b => (Y - b) * k; c.width = W; c.height = H; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, line = new CatmullRomCurve3(shape.map(p => V(p[0], p[1])), true, 'catmullrom', .5).getPoints(160), path = (q = 1) => { x.beginPath(); line.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(9.5 + (p.x - 9.5) * q), P(p.y * q))); x.closePath(); };
  const g = x.createLinearGradient(0, 0, 0, H); for (const [t, q] of [[0, '#d98a35'], [.3, '#f0b25c'], [.5, '#f8c877'], [.7, '#f0b25c'], [1, '#d98a35']]) g.addColorStop(t, q); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // Damarlar ortada sık, kenarda seyrektir; iki yarı birbirinin aynasıdır.
  for (let d = 2; d < H / 2; d += 2.4 + d / H * 9 + rnd() * 2) { const a = .1 + rnd() * .2, w = .8 + rnd() * 1.3, f = rnd() * 6; for (const s of [1, -1]) { x.strokeStyle = `rgba(122,62,14,${a})`; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= W; i += 40) x[i ? 'lineTo' : 'moveTo'](i, H / 2 + s * (d + Math.sin(i * .0042 + f * .2) * 2.5)); x.stroke(); } }
  x.globalAlpha = .05; for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#fff3c8' : '#a85a18'; x.beginPath(); x.ellipse(rnd() * W, rnd() * H, 14 + rnd() * 30, 60 + rnd() * 120, .1, 0, TAU); x.fill(); } x.globalAlpha = 1;
  x.save(); path(); x.clip(); x.lineJoin = 'round'; x.strokeStyle = '#6e2408'; for (let i = 0; i < 16; i++) { x.globalAlpha = .075; x.lineWidth = k * (4.6 - i * .28); path(); x.stroke(); } x.globalAlpha = 1; x.strokeStyle = '#2b1206'; x.lineWidth = k * .34; path(.972); x.stroke(); x.strokeStyle = '#fff1cf'; x.lineWidth = k * .2; path(.972); x.stroke();
  for (const [r, w, q] of [[3.75, .9, '#3a1608'], [3.95, .12, '#ffe9bd'], [3.55, .12, '#ffe9bd']]) { x.strokeStyle = q; x.lineWidth = k * w; x.beginPath(); x.arc(X(6.4), P(0), k * r, 0, TAU); x.stroke(); } for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; x.fillStyle = i % 2 ? '#1fc2b2' : '#ffd66b'; x.beginPath(); x.arc(X(6.4) + Math.cos(a) * k * 3.75, P(0) + Math.sin(a) * k * 3.75, k * .11, 0, TAU); x.fill(); }
  // Tırnaklık: deliğin altında koyu, parlak damla.
  x.beginPath(); x.moveTo(X(7.2), P(-3.1)); x.bezierCurveTo(X(9.6), P(-3.2), X(10.4), P(-1.4), X(10.6), P(-1)); x.bezierCurveTo(X(13.4), P(-3), X(12.6), P(-6.6), X(10.4), P(-4.6)); x.bezierCurveTo(X(9), P(-3.9), X(8), P(-4.5), X(7.2), P(-3.1)); const t = x.createLinearGradient(X(8), P(-1), X(12), P(-6)); t.addColorStop(0, '#5a2310'); t.addColorStop(.45, '#2a0e06'); t.addColorStop(1, '#4a1a0c'); x.fillStyle = t; x.fill(); x.restore();
  const m = new CanvasTexture(c); m.colorSpace = SRGBColorSpace; m.anisotropy = 4; m.repeat.set(1 / (X1 - X0), 1 / (Y * 2)); m.offset.set(-X0 / (X1 - X0), .5); return m;
}
const pegs = (g, x, n, gap, y, m) => { for (let i = 0; i < n; i++) for (const s of [1, -1]) g.add(rod(V(x - i * gap, s * y * .6, 1), V(x - i * gap, s * (y + 1.1), 1), .22, m), put(ball(.52, m), x - i * gap, s * (y + 1.4), 1), put(cyl(.32, .32, .7, m), x - i * gap, s * y * .5, 1.6, Math.PI / 2)); };
function guitar(kind) {
  const g = G(), bright = metal('#f1ecdf'), dark = mat('#1b1420', { roughness: .3 }), z = 2.1; let strings;
  if (kind === 'elektro') {
    const red = mat('#e5162f', { roughness: .12, clearcoat: 1 }), wood = mat('#e2b277'), body = plate([[-2, 3], [-6.4, 7.6], [-5, 9.2], [0, 6.6], [5, 6.4], [10, 8], [15, 6.4], [16.4, 0], [15, -6.8], [9, -8.4], [4, -6.4], [-.6, -6.2], [-4.4, -7], [-5, -5.2], [-2, -3]], 1.9, .45, red); g.add(put(body, 0, 0, -1));
    g.add(put(plate([[-1, 3.4], [3, 5], [9, 5.8], [12, 3], [11, -5], [7, -7], [2, -5], [-1, -3.4]], .15, .08, mat('#fff8ec', { roughness: .2 })), 0, 0, 1.4)); for (const x of [1, 5.2, 9]) g.add(put(slab(1.7, 5.6, .7, dark, .5), x, 0, 1.9));
    for (const [x, y] of [[11.5, -4.4], [13, -2.9], [9.6, -5.8]]) g.add(put(cyl(.75, .85, .8, metal('#ffd66b')), x, y, 2, Math.PI / 2)); g.add(put(slab(1.5, 5.4, .8, bright, .3), 12.4, 0, 1.9));
    strings = neck(g, { x0: -25, x1: -.4, w0: 3.1, w1: 3.9, n: 6, z, wood, frets: 14, body: 12.4 }); g.add(put(plate([[-24.8, 1.6], [-27, 2.6], [-32, 2.9], [-33, 1], [-31.6, -1.4], [-27, -2.2], [-24.8, -1.6]], .7, .15, red), 0, 0, .6)); pegs(g, -26.8, 3, 1.9, 2.5, bright);
  } else {
    const uke = kind === 'ukulele', saz = kind === 'baglama', top = mat(uke ? '#3fc3e8' : '#f0b665', { roughness: .22, clearcoat: 1 }), edge = mat(uke ? '#1572a8' : saz ? '#7c3b17' : '#8a421c', { roughness: .22, clearcoat: 1 }), wood = mat(uke ? '#f3d3a0' : '#a8622e'), n = uke ? 4 : saz ? 6 : 6;
    if (saz) { // Bağlama: armut biçimli tekne, uzun sap.
      const bowl = turned([[0, -9.8], [3.4, -9.2], [6.4, -6.4], [7.4, -2.4], [6.7, 2], [4.8, 6], [2.6, 9.4], [1.3, 12]], edge); bowl.scale.z = .85; g.add(put(G(put(bowl, 0, 0, 0, 0, 0, Math.PI / 2)), 7, 0, -.4)); const ribs = turned([[0, -9.7], [3.3, -9.1], [6.3, -6.3], [7.25, -2.4], [6.55, 2], [4.7, 6], [2.5, 9.4], [1.2, 12]], top); ribs.scale.z = .1; g.add(put(G(put(ribs, 0, 0, 0, 0, 0, Math.PI / 2)), 7, 0, 4.9), put(cyl(.7, .7, .2, dark), 14.6, 0, 5.4, Math.PI / 2), put(slab(.6, 5, .8, wood, .2), 11.6, 0, 5.8));
      strings = neck(g, { x0: -27, x1: -.6, w0: 2.3, w1: 2.9, n, z: 4.9, wood, frets: 16, body: 11.6 }); g.add(put(slab(6, 2, 1.4, edge, .5), -30, 0, 4.2)); for (let i = 0; i < 3; i++) for (const s of [1, -1]) g.add(rod(V(-28.6 - i * 1.6, s * .8, 4.4), V(-28.6 - i * 1.6, s * 2.6, 4.4), .32, wood));
    } else {
      const k = uke ? .72 : 1, shape = [[-1, 0], [-.4, 5], [3, 6.9], [7, 5.4], [10, 5.4], [14, 8.4], [18.6, 7], [20, 0], [18.6, -7], [14, -8.4], [10, -5.4], [7, -5.4], [3, -6.9], [-.4, -5]].map(p => [p[0] * k, p[1] * k]), hole = new Path().absarc(6.4 * k, 0, 2.5 * k, 0, TAU);
      g.add(put(plate(shape, 2.6, .3, edge), 0, 0, -1.7), put(plate(shape.map(p => [9.5 * k + (p[0] - 9.5 * k) * .97, p[1] * .96]), .2, .12, uke ? top : mat('#fff', { map: spruce(shape), roughness: .3, clearcoat: .8 }), [hole]), 0, 0, 1.25), put(ring(2.75 * k, .28, mat(uke ? '#fff' : '#5a2410')), 6.4 * k, 0, 1.6), put(new Mesh(new CircleGeometry(2.55 * k, 32), mat('#160a06')), 6.4 * k, 0, 1.3), put(slab(1.3, 6 * k, .7, mat('#3a1a10'), .3), 14.2 * k, 0, 1.75));
      const x0 = uke ? -15 : -23.5; strings = neck(g, { x0, x1: 3.2 * k, w0: uke ? 2.6 : 3.2, w1: uke ? 2.9 : 4, n, z, wood, frets: uke ? 9 : 12, body: 14.2 * k }); g.add(put(slab(uke ? 4.4 : 6.6, uke ? 3 : 4, .9, edge, .6), x0 - (uke ? 2.4 : 3.5), 0, 1)); pegs(g, x0 - 1.4, n / 2, 1.9, uke ? 1.6 : 2.1, bright);
    }
  }
  const X = strings[0][1].x, x0 = strings[0][0].x; for (const [a, b] of strings) g.add(rod(a, b, .07, bright));
  return { group: g, keys: [], strings, a: V(x0 * .72, 0, 3), b: V(X - 5.4, 0, 4), neck: [V(x0, 0, 3), V(-1, 0, 3)], bell: V(X - 7, 0, 5) };
}
// Kemanın kapağı: ladin damarları, kenara doğru koyulaşan vernik, ince kenar çizgisi ve gerçek f delikleri. Resim kodla çizilir.
const TOP = { x0: -1, x1: 21, y: 7.6 }, outline = pts => new CatmullRomCurve3(pts.map(p => V(p[0], p[1])), true, 'catmullrom', .5).getPoints(120).slice(0, -1);
function varnish(pts, [edge, mid, glow], plain) {
  const k = 48, W = (TOP.x1 - TOP.x0) * k, H = TOP.y * 2 * k, c = document.createElement('canvas'), x = c.getContext('2d'), X = a => (a - TOP.x0) * k, Y = b => (TOP.y - b) * k; c.width = W; c.height = H; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const path = (q = 1) => { x.beginPath(); outline(pts).forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(10 + (p.x - 10) * q), Y(p.y * q))); x.closePath(); }; x.fillStyle = edge; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(.12, mid); g.addColorStop(.5, glow); g.addColorStop(.88, mid); path(); x.save(); x.clip(); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (!plain) for (let y = 0; y < H; y += 2.2 + rnd() * 3.4) { x.strokeStyle = rnd() > .3 ? `rgba(70,24,4,${.05 + rnd() * .13})` : `rgba(255,214,140,${.05 + rnd() * .1})`; x.lineWidth = .7 + rnd() * 1.1; x.beginPath(); x.moveTo(0, y); for (let a = 0; a <= W; a += W / 8) x.lineTo(a, y + Math.sin(a * .006 + y * .02) * 2.4); x.stroke(); }
  x.lineJoin = 'round'; x.strokeStyle = edge; for (let i = 0; i < 14; i++) { x.globalAlpha = .13; x.lineWidth = k * (2.9 - i * .2); path(); x.stroke(); } x.globalAlpha = 1; x.restore(); if (!plain) { x.strokeStyle = '#2a0f05'; x.lineWidth = 2.4; path(.955); x.stroke(); x.strokeStyle = '#e9b878'; x.lineWidth = 1.4; path(.948); x.stroke(); x.strokeStyle = '#2a0f05'; path(.941); x.stroke(); }
  for (const s of [1, -1]) { const P = (a, b) => [X(a), Y(b * s)]; x.fillStyle = x.strokeStyle = '#120806'; x.lineCap = 'round'; for (const [w, t] of [[.16, 0], [.3, .22], [.38, .36]]) { x.lineWidth = k * w; const A = [7.9, 2.15], B = [12.9, 2.75], m = a => a; x.beginPath(); if (!t) { x.moveTo(...P(A[0], A[1])); x.bezierCurveTo(...P(7.3, 1.2), ...P(9.2, 1.5), ...P(10.4, 2.45)); x.bezierCurveTo(...P(11.6, 3.4), ...P(13.5, 3.7), ...P(m(B[0]), B[1])); } else { x.moveTo(...P(10.4 - t * 3.4, 2.45 - t * 1.5)); x.quadraticCurveTo(...P(10.4, 2.45), ...P(10.4 + t * 3.4, 2.45 + t * 1.5)); } x.stroke(); } for (const [a, b, q] of [[8.05, 2.2, .3], [12.75, 2.72, .36]]) { x.beginPath(); x.arc(...P(a, b), k * q, 0, TAU); x.fill(); } x.lineWidth = k * .07; x.beginPath(); x.moveTo(...P(10.15, 2.95)); x.lineTo(...P(10.65, 1.95)); x.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
// Ortası kabarık kapak: dış çizgiden ortaya doğru halkalar.
function arch(pts, h, m, rings = 18) {
  const P = outline(pts), n = P.length, pos = [], uv = [], idx = []; for (let j = 0; j <= rings; j++) { const q = 1 - j / rings, z = h * (1 - q ** 3.2) - (q > .93 ? (q - .93) * 3 : 0); for (const p of P) { const x = 10 + (p.x - 10) * q, y = p.y * q; pos.push(x, y, z); uv.push((x - TOP.x0) / (TOP.x1 - TOP.x0), (y + TOP.y) / TOP.y / 2); } }
  for (let j = 0; j < rings; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return new Mesh(g, Object.assign(m, { side: DoubleSide }));
}
function violin(kind) {
  const col = { klasik: '#a3431a', elektro: '#1a63ff', cocuk: '#ff5aa5' }[kind], tone = { klasik: ['#4a1405', '#a8430f', '#e08a34'], elektro: ['#071a5c', '#1a5cf0', '#5aa2ff'], cocuk: ['#9c1a58', '#f0559c', '#ffa3c8'] }[kind], g = G(), wood = mat(kind === 'klasik' ? '#7d2b0c' : col, { roughness: .16, clearcoat: 1, clearcoatRoughness: .06 }), dark = mat('#17100f', { roughness: .5, clearcoat: .3, clearcoatRoughness: .4 }), bright = metal('#f4e6c4'), z = 2.4;
  const shape = [[0, 0], [.4, 4.2], [3.4, 5.8], [6.4, 5], [7.4, 3.2], [9.4, 2.9], [11.2, 3.7], [12, 5.6], [15.4, 6.8], [19, 5], [20, 0], [19, -5], [15.4, -6.8], [12, -5.6], [11.2, -3.7], [9.4, -2.9], [7.4, -3.2], [6.4, -5], [3.4, -5.8], [.4, -4.2]];
  g.add(put(plate(shape, 1.9, .5, wood), 0, 0, -1), put(arch(shape.map(p => [10 + (p[0] - 10) * 1.035, p[1] * 1.045]), .62, mat('#fff', { map: varnish(shape, tone, kind === 'elektro'), roughness: .4, clearcoat: .55, clearcoatRoughness: .3 })), 0, 0, 1.42));
  const strings = neck(g, { x0: -13, x1: 6.6, w0: 1.9, w1: 2.6, n: 4, z, wood, body: 10.4 }); for (const [a, b] of strings) g.add(rod(a, b, .06, bright)); g.add(put(slab(.45, 3.6, 1.6, mat('#e8c48a'), .15), 10.4, 0, 2.5), put(plate([[12.4, 1.1], [18, .5], [18.2, 0], [18, -.5], [12.4, -1.1]], .4, .15, dark), 0, 0, 2.3), put(plate([[16, -2.4], [19.2, -2], [19.4, -4.4], [17, -5]], .6, .25, dark), 0, 0, 1.9));
  g.add(put(slab(5, 1.7, 1.4, wood, .4), -15.4, 0, 1.6), horn([V(-17.6, 0, 1.6), V(-19.4, 0, 1.8), V(-20.4, 0, 3), V(-19.6, 0, 4), V(-18.6, 0, 3.4), V(-19.2, 0, 2.8)], t => lerp(.85, .5, t), wood, 50)); for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; g.add(rod(V(-14 - i, 0, 1.8), V(-14 - i, s * 2.3, 1.8), .24, dark), put(ball(.55, dark), -14 - i, s * 2.6, 1.8)); }
  // Yay ayrı bir parçadır, öbür elin elindedir.
  const bow = G(horn([V(-2, 0, 0), V(12, -.5, 0), V(26, -.3, 0), V(40, .5, 0)], t => lerp(.42, .3, t), mat('#6b2a12', { clearcoat: 1 }), 60, 12), put(slab(38, .12, .9, mat('#fffbe8', { roughness: .8, clearcoat: 0 }), .05), 21, 1.7, 0), put(slab(3.4, 1.7, 1, dark, .3), .8, .9, 0), put(slab(1.4, 2.2, .8, bright, .3), 40, 1, 0), put(ball(.55, bright), -2.6, 0, 0));
  return { group: g, keys: [], strings, bow, a: V(-9, 0, 2), b: V(13, 0, 2), bell: V(9, 2, 5), touch: V(7.4, 0, 3.6) };
}

export const MODELS = { sax, trumpet, guitar, violin };

export class Stage {
  constructor(W, H) {
    this.r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); this.r.toneMapping = NeutralToneMapping; this.r.toneMappingExposure = 1.05; this.r.setClearColor(0, 0);
    this.s = new Scene(); const p = new PMREMGenerator(this.r); this.s.environment = p.fromScene(new RoomEnvironment(), .03).texture; this.s.environmentIntensity = .85; p.dispose();
    const k = new DirectionalLight('#fff1dc', 1.9), rim = new DirectionalLight('#a9c8ff', .9); k.position.set(-.6, 1, 1.4); rim.position.set(1, .3, -.4); this.s.add(k, rim);
    this.cam = new PerspectiveCamera(20, 1, 1, 100); this.made = {}; this.size(W, H);
  }
  size(W, H) { if (this.W === W && this.H === H) return; this.W = W; this.H = H; const D = H * 2.8; this.r.setSize(W, H, false); Object.assign(this.cam, { fov: 2 * Math.atan(H / 2 / D) * 180 / Math.PI, aspect: W / H, near: D * .4, far: D * 1.8 }); this.cam.position.set(W / 2, -H / 2, D); this.cam.lookAt(W / 2, -H / 2, 0); this.cam.updateProjectionMatrix(); }
  // Çalgıyı kurar ve sahnede tek başına bırakır.
  use(name, kind) {
    if (this.crew && !this.tint) for (const k of this.crew) k.outer.visible = false;   // robotlar ve renkli tuşlar yalnızca turnede
    const id = name + '/' + kind; if (this.now === id) return this.rig;
    // Gitarın kapağı düzdür: eğik tutulunca odadaki lambayı ayna gibi yansıtıp bembeyaz görünmesin diye oda onun için döndürülür.
    this.s.environmentRotation.y = name === 'guitar' ? 2.4 : 0; let r = this.made[id];
    if (!r) { r = this.made[id] = MODELS[name](kind); r.mid = r.a.clone().add(r.b).multiplyScalar(.5); r.pivot = new Group(); r.outer = new Group(); r.group.position.copy(r.mid).negate(); r.pivot.add(r.group); r.outer.add(r.pivot); if (r.bow) { r.free = new Group(); r.free.add(r.bow); } }
    if (this.rig) { this.s.remove(this.rig.outer); if (this.rig.free) this.s.remove(this.rig.free); } this.s.add(r.outer); if (r.free) this.s.add(r.free); this.now = id; return this.rig = r;
  }
  // Boyu sabit çalgı: at noktası (modeldeki yer) p'ye oturur, a'dan b'ye yönü ekranda dir yönüne bakar.
  pin(at, p, angle, size, yaw = 0, pitch = 0) {
    const r = this.rig, d = r.b.clone().sub(r.a); r.outer.rotation.z = -angle - Math.atan2(d.y, d.x); r.outer.scale.setScalar(size); r.pivot.rotation.set(pitch, yaw, 0); r.outer.position.set(0, 0, 0); r.outer.updateMatrixWorld(true); const w = r.group.localToWorld(at.clone()); r.outer.position.set(p.x - w.x, -p.y - w.y, 0);
  }
  // a ve b: iki elin ekrandaki yeri. size: el boyuna göre bir birimin piksel karşılığı. yaw ve pitch: kendi çevresinde dönüş.
  pose(a, b, size, yaw = 0, pitch = 0) {
    const r = this.rig, d = r.b.clone().sub(r.a), want = Math.atan2(a.y - b.y, b.x - a.x), home = Math.atan2(d.y, d.x), fit = Math.hypot(b.x - a.x, b.y - a.y) / Math.hypot(d.x, d.y);
    r.outer.position.set((a.x + b.x) / 2, -(a.y + b.y) / 2, 0); r.outer.rotation.z = want - home; r.outer.scale.setScalar(Math.min(size * 1.25, Math.max(size * .8, fit))); r.pivot.rotation.set(pitch, yaw, 0);
  }
  // Yay: tutulan ucu p noktasında, kılları q noktasından geçer.
  bowTo(p, q, size) { const f = this.rig.free; f.position.set(p.x, -p.y, size * 7); f.rotation.set(0, 0, Math.atan2(p.y - q.y, q.x - p.x)); f.scale.setScalar(size); }
  press(values, dt) { this.rig.keys.forEach((k, i) => { k.v += ((values[i] ? 1 : 0) - k.v) * (1 - Math.exp(-dt * 30)); k.o.position.copy(k.home).addScaledVector(k.dir, k.depth * k.v); if (k.glow) { k.glow.emissiveIntensity = k.v * .9; k.glow.color.copy(this.tint ? k.dim ||= k.color.clone().multiplyScalar(.8) : REST).lerp(k.color, k.v); } }); }
  // Çalgının arkasındaki robotlar (Saksafon turnesi): gitarcı, trompetçi, dansçı. places: ayak yeri, boy (piksel), in: sahneye giriş (0-1).
  troupe(places, o) {
    this.tint = true;
    if (!this.crew) { this.crew = []; import('./maskot3d.js').then(m => { this.crew = places.map((_, i) => { const k = new m.Maskot(i ? '' : undefined), name = i < 2 ? o.tools?.[i] || ['guitar', 'trumpet'][i] : null, bowed = name === 'cello' || name === 'violin', made = name ? bowed ? MODELS.violin('klasik') : MODELS[name](i ? 'altin' : 'elektro') : null, tool = made?.group; k.tool = name; if (tool && bowed) { tool.traverse(q => { q.frustumCulled = false; }); const g = new Group(), low = name === 'cello'; g.add(tool); g.scale.setScalar(low ? .26 : .115); g.position.set(...low ? [.1, 1.6, 2.0] : [1.1, 4.0, 1.5]); g.rotation.set(0, low ? 0 : .5, low ? -1.42 : .12); k.trunk.add(g); k.bow = new Group(); k.bow.add(made.bow); k.bow.scale.setScalar(low ? .13 : .1); k.trunk.add(k.bow); } else if (tool) { tool.traverse(q => { q.frustumCulled = false; }); const g = new Group(); g.add(tool); g.scale.setScalar(i ? .115 : .15); g.position.set(...i ? [0, 4.0, 2.2] : [.25, 1.25, 1.35]); g.rotation.set(0, i ? -Math.PI / 2 + .25 : 0, i ? 0 : .38); k.trunk.add(g); } k.outer = new Group(); k.outer.add(k.root); k.outer.visible = false; this.s.add(k.outer); return k; }); this.poses = m.POSES; this.tall = m.TALL; }); return; }
    this.crew.forEach((k, i) => {
      const p = places[i], on = p.in > .02; k.outer.visible = on; if (!on) return; const far = 1 + p.h * 1.2 / (this.H * 2.8), s = p.h / this.tall * far, a = o.t * 4.4 + i * 1.3, w = Math.sin(a), hop = o.joy ? Math.abs(Math.sin(o.t * 6 + i)) * 1.5 : o.pulse * .28, P = this.poses.dur;
      k.outer.position.set(this.W / 2 + (p.x - this.W / 2) * far, -this.H / 2 - (p.y + (1 - p.in) * p.h * 1.1 - this.H / 2) * far, -p.h * 1.2); k.outer.scale.setScalar(s * (.6 + .4 * p.in)); k.root.position.y = hop; k.root.rotation.y = p.turn + w * .12;
      if (k.bow) { const low = k.tool === 'cello', d = Math.sin(a * .5) * (low ? 1.1 : .8); k.bow.position.set(...low ? [-2.6 + d, .7, 3.1] : [-1.2 + d * .6, 3.2 - d * .7, 2.9]); k.bow.rotation.set(0, 0, low ? .05 : .8); }
      const play = k.tool === 'cello' ? { a: [46 + w * 8, 60], w: [30 + w * 10, 24], e: [66, 92] } : k.tool === 'violin' ? { a: [70 + w * 8, 84], w: [16, 18], e: [70 + w * 10, 60] } : i === 0 ? { a: [34 + w * 16, 42], w: [20, 38], e: [84, 76] } : i === 1 ? { a: [74, 78], w: [-4, -2], e: [64, 70] } : o.joy ? { a: [0, 0], w: [150 + w * 14, 150 - w * 14], e: [14, 14] } : { a: [30 + w * 42, 30 - w * 42], w: [34, 34], e: [66, 66] };
      k.move({ ...P, ...play, t: [w * 12, -w * 12], k: [Math.max(0, w) * 34 + 4, Math.max(0, -w) * 34 + 4], lean: i === 1 && o.blow ? -8 : 2 + o.pulse * 4, sway: w * 9, y: P.y }, .35); k.face(o.sad ? 'uzgun' : o.joy ? 'sevinc' : 'mutlu', (o.t + i * 1.7) % 4.1 < .13 ? 1 : 0);
    });
  }
  // Modeldeki bir noktanın ekrandaki yeri.
  spot(v) { this.rig.outer.updateMatrixWorld(true); const p = this.rig.group.localToWorld(v.clone()).project(this.cam); return { x: (p.x + 1) / 2 * this.W, y: (1 - p.y) / 2 * this.H }; }
  render() { this.r.render(this.s, this.cam); this.tint = false; return this.r.domElement; }
}
