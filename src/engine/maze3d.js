// Labirent Mimarı'nın üç boyutlu bahçesi: akşam güneşinde çitli çim karolar, çakıl yollar, yol boyunca yanan ışık, fenerler ve evinde bekleyen oyuncular.
// Işık ve yaprak gölgeleri chess3d.js'teki bahçeden, maskotun gövdesi maskot3d.js'ten gelir. Kurallar maze.js'te kalır; see() karoyu ekrana, over() ekranı karoya çevirir.
import { AdditiveBlending, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace, Shape, SphereGeometry, Texture, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden } from './chess3d.js';
import { Maskot, POSES, TALL, stride } from './maskot3d.js';
import { image } from './snake3d.js';
import { gates } from './maze.js';
const TAU = Math.PI * 2, C = 2, FLAT = -Math.PI / 2, MAN = 2.5 / TALL, KIND = ['I', 'L', 'T'], TEAM = ['#1e7bff', '#ff3d5a'], GLOW = ['#38b6ff', '#ff4f6d'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const LIST = ['cit', 'cimen', 'yol', 'cicek'];
export async function open(root) { return new Grove(await Promise.all(LIST.map(n => image(`${root}cit/${n}.webp?v=1`)))); }
const tex = (i, k = 1) => { const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 4; t.needsUpdate = true; return t; };
const soft = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new CanvasTexture(c); };
const quarter = (g, k) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (k % 2 + u.getX(i)) / 2, (1 - (k >> 1) + u.getY(i)) / 2); return g; };
// Karonun yolu, w genişliğinde. Biçimler maze.js'teki ENDS ile aynı: I yukarı aşağı, L yukarı sağ, T yukarı sağ aşağı.
function road(kind, w, depth, edge = C / 2) {
  const h = w / 2, s = new Shape(), e = edge;
  if (kind === 'L') { s.absarc(1, 1, 1 + h, Math.PI, Math.PI * 1.5, false); s.absarc(1, 1, 1 - h, Math.PI * 1.5, Math.PI, true); }
  else { s.moveTo(-h, -e); s.lineTo(h, -e); if (kind === 'T') { s.lineTo(h, -h); s.lineTo(e, -h); s.lineTo(e, h); s.lineTo(h, h); } s.lineTo(h, e); s.lineTo(-h, e); }
  s.closePath(); const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 }).rotateX(FLAT), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .36, p.getZ(i) * .36); return g;
}
// Çit: yolun dışında kalan yerlere oturan, köşeleri yumuşak yaprak bloklar.
function hedge(kind) {
  const list = [], box = (x, z, w, d, h) => { const g = new RoundedBoxGeometry(w, h, d, 3, .13), p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal; g.translate(x, h / 2, z); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); p.setXYZ(i, X + .03 * Math.sin(Z * 9 + Y * 7), Y + .03 * Math.sin(X * 8 + Z * 6), Z + .03 * Math.sin(X * 9 + 2)); const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)), up = b >= a && b >= c; u.setXY(i, (up || c > a ? X : Z) * .5, (up ? Z : Y) * .5); } list.push(g); };
  if (kind === 'I') { box(-.69, 0, .36, 1.74, .46); box(.69, 0, .36, 1.74, .46); }
  if (kind === 'L') { box(-.69, .02, .36, 1.70, .46); box(.18, .69, 1.36, .36, .46); box(-.30, .32, .40, .40, .40); box(.72, -.72, .34, .34, .42); }
  if (kind === 'T') { box(-.69, 0, .36, 1.74, .46); box(.69, -.69, .36, .36, .46); box(.69, .69, .36, .36, .46); }
  return mergeGeometries(list);
}

// Bahçedeki budanmış, yuvarlak çalı.
function bush() { const g = new SphereGeometry(1, 28, 20), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + .035 * Math.sin(X * 9 + Y * 5) * Math.sin(Z * 8 + Y * 3); p.setXYZ(i, X * k, Math.max(-.5, Y * k * .92), Z * k); u.setXY(i, X * .55 + Y * .12, Z * .55 - Y * .42); } g.computeVertexNormals(); return g; }

export class Grove extends Garden {
  constructor(pics) { super(); this.s.remove(this.bot.root); this.dress(pics); }
  table() { this.top = new Group(); this.s.add(this.top); }
  // Akşam güneşi: gün ışığı kısılır ki yolun ve fenerlerin ışığı seçilsin.
  board() { this.s.environmentIntensity = .62; this.sun.color.set('#ffc894'); this.sun.intensity = 3.9; for (const o of this.s.children) if (o.isHemisphereLight) { o.color.set('#a9b8ff'); o.groundColor.set('#5a4a3a'); o.intensity = 1.0; } }
  men() { this.d = new Object3D(); }
  dress(pics) {
    const [leaf, grass, gravel, bloom] = pics, s = this.s, d = this.d, mesh = (g, m, p = s) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, inst = (g, m, n, p = s) => { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o; };
    // Bahçe: yalnızca kamerasız oyunda görünür.
    const lawn = mesh(new PlaneGeometry(120, 120).rotateX(FLAT), new MeshStandardMaterial({ map: tex(grass, 11), color: '#d3dfae', roughness: 1 }), this.top); lawn.position.y = -.5; lawn.castShadow = false;
    const petals = new MeshStandardMaterial({ map: tex(bloom), alphaTest: .4, roughness: .7, side: DoubleSide }); this.wild = [];
    for (let k = 0; k < 4; k++) { const o = inst(quarter(new PlaneGeometry(.7, .7), k), petals, 34, this.top); o.userData = { k, n: 34 }; this.wild.push(o); }
    const bushes = inst(bush(), new MeshStandardMaterial({ map: tex(leaf), color: '#e6ffd0', roughness: .8 }), 44, this.top); bushes.userData = { k: 0, n: 44, tall: true }; this.wild.push(bushes);
    // Karolar: çim blok, çakıl yol, çit ve ışık. Aynı türden olanlar tek seferde çizilir.
    const stone = new MeshPhysicalMaterial({ map: tex(gravel, .5), color: '#c9b9a0', roughness: .8 }); this.tray = mesh(new RoundedBoxGeometry(1, 1, 1, 3, .02), stone); this.block = inst(new RoundedBoxGeometry(C * .97, .34, C * .97, 3, .07), new MeshStandardMaterial({ map: tex(grass, .55), roughness: .95 }), 25);
    const path = new MeshStandardMaterial({ map: tex(gravel), color: '#fff2d8', roughness: .9 }), green = new MeshStandardMaterial({ map: tex(leaf), color: '#e6ffd0', roughness: .8 }), glow = (c, o = 1) => new MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false });
    this.roads = KIND.map(k => inst(road(k, .72, .05, C * .487), path, 25)); this.hedges = KIND.map(k => inst(hedge(k), green, 25)); this.lights = [0, 1].map(w => KIND.map(k => [inst(road(k, .56, .004), glow(GLOW[w], .38), 25), inst(road(k, .26, .012), glow(GLOW[w]), 25), inst(road(k, .12, .02), glow(w ? GLOW[1] : '#ffffff', .9), 25)])); for (const o of this.lights.flat(2)) o.castShadow = o.receiveShadow = false;
    this.frame = new Mesh(new TorusGeometry(1.30, .075, 8, 4).rotateZ(TAU / 8).rotateX(FLAT), glow('#ffd23c')); s.add(this.frame);
    // Evler ve fenerler.
    const halo = soft(), brass = new MeshPhysicalMaterial({ color: '#3a3148', metalness: .6, roughness: .35, clearcoat: .6 }); this.sides = [0, 1].map(w => {
      const team = new MeshPhysicalMaterial({ color: TEAM[w], roughness: .35, clearcoat: .8 }), home = new Group(), lamp = new Group(), pad = (p, m = team) => { mesh(new CylinderGeometry(.92, .98, .24, 40), stone, p).position.y = -.02; mesh(new CylinderGeometry(.80, .82, .08, 40), m, p).position.y = .13; }; pad(home); pad(lamp);
      mesh(new CylinderGeometry(.44, .52, .16, 24), brass, lamp).position.y = .24; const glass = mesh(new CylinderGeometry(.50, .34, .86, 6), new MeshPhysicalMaterial({ color: '#fff0c0', emissive: '#ffb02a', emissiveIntensity: .5, roughness: .2 }), lamp); glass.position.y = .76; glass.castShadow = false; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + TAU / 12, o = mesh(new CylinderGeometry(.035, .035, .78, 8), brass, lamp); o.position.set(Math.sin(a) * .42, .71, Math.cos(a) * .42); o.rotation.set(Math.cos(a) * .17, 0, -Math.sin(a) * .17); } mesh(new ConeGeometry(.42, .30, 6), team, lamp).position.y = 1.34; const ring = mesh(new TorusGeometry(.15, .035, 8, 20), brass, lamp); ring.position.y = 1.58;
      const ray = new Mesh(new PlaneGeometry(5, 5), new MeshBasicMaterial({ map: halo, color: '#ffc45a', transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); ray.position.y = .8; lamp.add(ray); const way = [0, 1].map(() => { const g = new Group(); mesh(new RoundedBoxGeometry(.78, .20, 1.1, 2, .04), path, g).position.y = -.06; const l = new Mesh(new PlaneGeometry(.26, 1.2).rotateX(FLAT), glow(GLOW[w])); l.position.y = .07; g.add(l); g.userData.light = l; s.add(g); return g; }); s.add(home, lamp); return { home, lamp, glass, ray, way };
    });
    // Oyuncular: ördek, robot ve iki kişilik oyunda ayı.
    const skin = (c, o) => new MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .9, clearcoatRoughness: .2, ...o }), ball = (p, m, x, y, z, a, b = a, c = a) => { const o = mesh(new SphereGeometry(1, 28, 20), m, p); o.position.set(x, y, z); o.scale.set(a, b, c); return o; }, black = skin('#1c1430'), white = skin('#ffffff'), eyes = (p, x, y, z, r) => { for (const q of [-1, 1]) { ball(p, black, q * x, y, z, r); ball(p, white, q * x + r * .3, y + r * .4, z + r * .72, r * .34); } };
    const duck = new Group(), yolk = skin('#ffc81e'), beak = skin('#ff7a1a'); ball(duck, yolk, 0, .52, -.06, .62, .50, .74); ball(duck, yolk, 0, .74, -.72, .22, .24, .26).rotation.x = .7; ball(duck, yolk, 0, 1.28, .26, .46); for (const q of [-1, 1]) ball(duck, skin('#ffb400'), q * .56, .60, -.10, .16, .30, .44); ball(duck, beak, 0, 1.20, .72, .26, .09, .24); eyes(duck, .20, 1.42, .62, .095);
    const bear = new Group(), fur = skin('#a4683a', { roughness: .6, clearcoat: .2 }), cream = skin('#f0cfa2', { roughness: .6, clearcoat: .2 }); ball(bear, fur, 0, .60, 0, .56, .62, .50); ball(bear, cream, 0, .60, .20, .38, .44, .34); ball(bear, fur, 0, 1.46, .04, .52, .48, .47); for (const q of [-1, 1]) { ball(bear, fur, q * .40, 1.84, 0, .18); ball(bear, cream, q * .40, 1.84, .10, .11); ball(bear, fur, q * .58, .80, .14, .17, .30, .18).rotation.z = q * .5; ball(bear, fur, q * .32, .14, .26, .23, .17, .30); } ball(bear, cream, 0, 1.33, .42, .22, .16, .16); ball(bear, black, 0, 1.42, .57, .08, .06, .05); eyes(bear, .19, 1.56, .44, .07);
    this.man = new Maskot(); this.man.root.scale.setScalar(MAN); this.man.move(POSES.dur); this.toys = [duck, bear, this.man.root]; s.add(...this.toys);
  }
  // Tahtanın ölçüsü değişince tepsi, bitkiler, evler ve fenerler yerine konur.
  plot(n, side) {
    const key = n + '' + side; if (key === this.set) return; this.set = key; this.n = n; this.side = side; const d = this.d, B = n * C + .36; this.tray.scale.set(B, .5, B); this.tray.position.y = -.27;
    this.sides.forEach((o, w) => { const G = gates(n, side, w); for (const [k, e, p] of [['home', G.from, 0], ['lamp', G.to, 1]]) { const a = this.gate(e, 1.06), b = this.gate(e, .62); o[k].position.set(a.x, 0, a.z); o.way[p].position.set(b.x, 0, b.z); o.way[p].rotation.y = e.d % 2 ? Math.PI / 2 : 0; } });
    const X = n * C / 2 + (side ? 2.9 : 1.2), Z = n * C / 2 + (side ? 1.2 : 2.9); for (const o of this.wild) { const { k, n: m, tall } = o.userData; for (let i = 0; i < m; i++) { const q = i * 4 + k + (tall ? 0 : 300); let x, z; if (tall) { const row = i < 22; x = row ? (i / 21 - .5) * 40 + hash(i) * 1.1 : (i % 2 ? 1 : -1) * (X + 2.2 + hash(i + 5) * 11); z = row ? -Z - 2.6 - hash(i + 50) * 5 : -Z + 1 + hash(i + 8) * Z * 1.7; } else { const a = hash(q) * TAU, r = 1.05 + hash(q + 50) * 1.4; x = Math.cos(a) * X * r * 1.3; z = Math.sin(a) * Z * r * 1.2; } const big = tall ? .75 + hash(i + 9) * .75 : .75 + hash(q + 9) * .6; d.position.set(x, tall ? -.5 + big * .42 : -.3, z); d.rotation.set(tall ? 0 : -1, tall ? hash(i + 3) * TAU : 0, 0); d.scale.setScalar(big); d.updateMatrix(); o.setMatrixAt(i, d.matrix); } o.instanceMatrix.needsUpdate = true; }
  }
  cell(i) { const h = (this.n - 1) / 2; return { x: (i % this.n - h) * C, z: ((i / this.n | 0) - h) * C }; }
  gate({ i, d }, k = 1.06) { const p = this.cell(i); return { x: p.x + [0, 1, 0, -1][d] * C * k, z: p.z + [-1, 0, 1, 0][d] * C * k }; }
  // Kamera: evler ve fenerlerle birlikte bütün bahçe, düz çizimdeki alanın içine oturur.
  seat(P, W, H, cam) {
    const key = [W, H, P.x | 0, P.y | 0, P.s | 0, P.n, P.side, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.plot(P.n, P.side); const p = 1.08, c = this.cam, cols = P.n + (P.side ? 2 : 0), rows = P.n + (P.side ? 0 : 2), half = cols * C / 2, z = rows * C / 2, want = Math.min(P.s * cols * (H > W ? 1.14 : 1.2), W * (H > W ? .97 : .62)), low = P.y + P.S + (P.side ? 0 : P.s); c.aspect = W / H; c.clearViewOffset(); let lo = 8, hi = 400;
    const aim = D => { c.position.set(0, Math.sin(p) * D, Math.cos(p) * D); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, X = x => (new Vector3(x, 0, z).project(c).x * .5 + .5) * W; for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2; aim(D); if (X(half) - X(-half) > want) lo = D; else hi = D; }
    const y = (.5 - new Vector3(0, 0, z).project(c).y * .5) * H; c.near = Math.max(1, lo - 40); c.far = lo + 90; c.setViewOffset(W, H, W / 2 - (P.x + P.S / 2), y - low, W, H); c.updateMatrixWorld(); this.top.visible = !cam;
  }
  shot(x, y, z) { const v = new Vector3(x, y, z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  see(i) { const p = this.cell(i), a = this.shot(p.x - C / 2, .2, p.z), b = this.shot(p.x + C / 2, .2, p.z), u = this.shot(p.x, .2, p.z - C / 2), v = this.shot(p.x, .2, p.z + C / 2), s = b.x - a.x; return { x: (a.x + b.x) / 2, y: (u.y + v.y) / 2, s, r: s / 2, v: (v.y - u.y) / 2 }; }
  render({ Q, mine, solo, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    const d = this.d, n = [0, 0, 0], lamps = [[0, 0, 0], [0, 0, 0]], thin = [0, 0, 0], tint = this.tint ||= new Color(), won = Q.path && Q.win !== null ? new Set(Q.path) : null;
    Q.tiles.forEach((o, i) => {
      const p = this.cell(i), k = KIND.indexOf(o.k), left = clamp(o.goal - o.a, 0, 1), up = Math.sin(left * Math.PI) * .75, wag = Q.bad?.i === i ? Math.sin(Q.bad.t * 40) * (1 - Q.bad.t * 2) * .10 : 0, hop = won?.has(i) ? .12 * Math.max(0, Math.sin(t * 7 - Q.path.indexOf(i) * .8)) : 0, aim = Q.hold[i] > .04 || Q.aim === i && !Q.end ? .10 : 0; d.position.set(p.x + wag, up + hop + aim, p.z); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.rotation.y = -o.a * TAU / 4; d.updateMatrix(); this.block.setMatrixAt(i, d.matrix); this.block.setColorAt(i, tint.set(mine && !mine.has(i) ? '#6f7f78' : '#ffffff'));
      const set = (m, j, y) => { d.position.y = up + hop + aim + y; d.updateMatrix(); m.setMatrixAt(j, d.matrix); }; set(this.roads[k], n[k], .165); set(this.hedges[k], n[k], .15); this.hedges[k].setColorAt(n[k], tint.set(mine && !mine.has(i) ? '#7f8f86' : '#ffffff')); this.roads[k].setColorAt(n[k], tint.set(mine && !mine.has(i) ? '#b9b2ac' : '#ffffff')); n[k]++;
      const lit = [0, 1].filter(w => Q.lit[w].seen.has(i)); lit.forEach((w, j) => { const L = this.lights[w][k]; if (j) { set(L[2], thin[k]++, .25); return; } set(L[0], lamps[w][k], .222); set(L[1], lamps[w][k]++, .23); });
    });
    this.block.count = Q.tiles.length; KIND.forEach((_, k) => { for (const m of [this.roads[k], this.hedges[k]]) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } for (const w of [0, 1]) this.lights[w][k].forEach((m, j) => { m.count = j === 2 ? w ? thin[k] : 0 : lamps[w][k]; m.instanceMatrix.needsUpdate = true; }); }); this.block.instanceMatrix.needsUpdate = this.block.instanceColor.needsUpdate = true;
    this.frame.visible = Q.aim >= 0 && !Q.end; if (this.frame.visible) { const p = this.cell(Q.aim); this.frame.position.set(p.x, .72 + .05 * Math.sin(t * 8), p.z); }
    this.sides.forEach((o, w) => { const on = Q.win === w && Q.path && Q.end < 1.4, f = on ? 1 : .55 + .10 * Math.sin(t * 3 + w * 2); o.glass.material.emissiveIntensity = on ? 2.6 : 1.1 + .2 * Math.sin(t * 3 + w); o.ray.material.opacity = f; o.ray.scale.setScalar(on ? 1.6 + .1 * Math.sin(t * 9) : .75); o.ray.quaternion.copy(this.cam.quaternion); o.way[0].userData.light.visible = true; o.way[1].userData.light.visible = !!(Q.path && Q.win === w); });
    this.play(Q, solo, t, Math.min(dt, .1)); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Oyuncular evinde bekler; sırası gelen hoplar, kazanan yolundan fenerine yürür.
  play(Q, solo, t, h) {
    this.toys[1].visible = !solo; this.toys[2].visible = solo; [this.toys[0], this.toys[solo ? 2 : 1]].forEach((o, w) => {
      const G = gates(this.n, this.side, w), a = this.gate(G.from), l = this.gate(G.to, .55), won = Q.win === w, robot = o === this.man.root; let x = a.x, z = a.z, yaw = robot ? 0 : 0, walk = 0, y = .17;
      if (won && Q.path) { const pts = [a, ...Q.path.map(i => this.cell(i)), l], f = clamp((3 - Q.end) / 1.6, 0, 1) * (pts.length - 1), k = Math.min(f | 0, pts.length - 2), u = f - k; x = pts[k].x + (pts[k + 1].x - pts[k].x) * u; z = pts[k].z + (pts[k + 1].z - pts[k].z) * u; walk = f < pts.length - 1.01 ? 1 : 0; if (walk) yaw = Math.atan2(pts[k + 1].x - pts[k].x, pts[k + 1].z - pts[k].z); y = f > .3 ? .24 : .17; }
      const act = won ? !walk : !Q.end && Q.turn === w; y += won && !walk ? Math.abs(Math.sin(t * 6)) * .35 : act && !robot ? Math.abs(Math.sin(t * 5)) * .16 : 0; o.position.set(x, y, z); let turn = (yaw - (o.userData.yaw ?? yaw)) % TAU; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU; o.userData.yaw = (o.userData.yaw ?? yaw) + turn * (1 - Math.exp(-h * 12)); const back = walk ? 0 : -.38; o.rotation.set(back, o.userData.yaw, walk && !robot ? Math.sin(t * 13) * .10 : 0);
      if (!robot) return; const M = this.man, sad = Q.end && Q.win === 0; let q = structuredClone(POSES.dur), face = 'gulumse'; if (walk) { q = stride(t * 9, .7); face = 'mutlu'; } else if (won) { q = structuredClone(POSES.sevin); face = 'yildiz'; } else if (sad) { q.lean = 16; face = 'uzgun'; } else if (act) { q.a[0] = 92; q.e[0] = 100; q.lean = 5; face = 'dusun'; } q.y += .05 * Math.sin(t * 2.4); M.move(q, 1 - Math.exp(-h * 12)); const blink = t % 4.1 < .12 ? 1 : 0, mood = face + blink; if (mood !== this.mood) { this.mood = mood; M.face(face, blink); }
    });
  }
  sleep() { super.sleep(); this.set = null; }
}
