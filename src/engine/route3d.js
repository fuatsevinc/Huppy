// Robotun yolu'nun üç boyutlu bahçesi: çimenin üstünde taş döşeli bir oyun alanı, yosunlu kayalar, dönen altın yıldız ve komutları gerçekten yürüyerek yapan maskot.
// Işık ve yaprak gölgeleri chess3d.js'teki bahçeden, maskotun gövdesi maskot3d.js'ten gelir. Kurallar route.js'te kalır; see() kareyi ekrana çevirir.
import { AdditiveBlending, CanvasTexture, CircleGeometry, Color, ConeGeometry, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, RingGeometry, SRGBColorSpace, Shape, Texture, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden } from './chess3d.js';
import { Maskot, POSES, TALL, stride } from './maskot3d.js';
import { image } from './snake3d.js';
import { COLS, ROWS, STEP } from './route.js';
const TAU = Math.PI * 2, C = 2, FLAT = -Math.PI / 2, SIZE = 3.0 / TALL, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = u => u * u * (3 - 2 * u), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const LIST = ['cit/cimen', 'cit/cicek', 'sarmal/tas', 'sarmal/tas-n', 'cit/dal', 'cit/yol'];
export async function open(root) { return new Yard(await Promise.all(LIST.map(n => image(`${root}${n}.webp?v=1`)))); }
const tex = (i, k = 1, color = true) => { const t = new Texture(i); if (color) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 4; t.needsUpdate = true; return t; };
const soft = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new CanvasTexture(c); };
// Dört resimli yaprağın k. karesi.
const quarter = (g, k) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (k % 2 + u.getX(i)) / 2, (1 - (k >> 1) + u.getY(i)) / 2); return g; };
// Kaya: köşeleri itilmiş, altı düz, üstü yosunlu.
function rock(seed) {
  let g = new IcosahedronGeometry(.74, 3); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new Color(), v = new Vector3();
  const cuts = Array.from({ length: 9 }, (_, i) => new Vector3(hash(seed + i) - .5, hash(seed + i + 20) * .8 - .15, hash(seed + i + 40) - .5).normalize()); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [k, n] of cuts.entries()) { const d = v.dot(n) - (.50 + hash(seed + k + 60) * .16); if (d > 0) v.addScaledVector(n, -d * .92); } v.multiplyScalar(1 + .035 * Math.sin(v.x * 9 + seed) * Math.sin(v.z * 8)); p.setXYZ(i, v.x * 1.08, Math.max(-.12, v.y * 1.02 + .36), v.z * .98); }
  g.computeVertexNormals(); const n = g.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const moss = clamp((n.getY(i) - .72) * 4 + Math.sin(p.getX(i) * 7 + seed) * .5, 0, 1); c.set('#c9c4bc').lerp(new Color('#7fa03c'), moss * .75); col.set([c.r, c.g, c.b], i * 3); uv[i * 2] = (p.getX(i) + p.getY(i) * .6) * .42 + seed * .13; uv[i * 2 + 1] = (p.getZ(i) + p.getY(i) * .8) * .42; }
  const A = p.constructor; g.setAttribute('color', new A(col, 3)); g.setAttribute('uv', new A(uv, 2)); return g;
}
const starShape = () => { const s = new Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .34 : .72, a = i * TAU / 10 + TAU / 4; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };

export class Yard extends Garden {
  constructor(pics) { super(); this.s.remove(this.bot.root); this.dress(pics); }
  table() { this.top = new Group(); this.s.add(this.top); }
  board() { this.s.environmentIntensity = .7; }
  men() { this.d = new Object3D(); }
  dress(pics) {
    const [grass, bloom, stone, bump, bush, gravel] = pics, s = this.s, mesh = (g, m, p = s) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, d = this.d;
    // Çimen, çalılar ve çiçekler: yalnızca kamerasız oyunda görünür.
    const lawn = mesh(new PlaneGeometry(120, 120).rotateX(FLAT), new MeshStandardMaterial({ map: tex(grass, 11), roughness: .95 }), this.top); lawn.position.y = -.42; lawn.castShadow = false;
    const many = (g, m, list, p = this.top) => { const o = new InstancedMesh(g, m, list.length); list.forEach(([x, y, z, q, ry = 0, rx = 0], i) => { d.position.set(x, y, z); d.rotation.set(rx, ry, 0); d.scale.setScalar(q); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o; }, far = (i, a, b) => { const u = hash(i) * TAU, r = a + hash(i + 50) * b; return [Math.cos(u) * r * 1.25, Math.sin(u) * r]; };
    const leafy = new MeshStandardMaterial({ map: tex(bush), alphaTest: .45, roughness: .85, side: DoubleSide }), petals = new MeshStandardMaterial({ map: tex(bloom), alphaTest: .4, roughness: .7, side: DoubleSide });
    // Çalılar alanın arkasında sıralanır; düğmelerin durduğu ön ve sağ taraf sade çimendir.
    for (let k = 0; k < 4; k++) { many(quarter(new PlaneGeometry(3, 3), k), leafy, Array.from({ length: 22 }, (_, i) => { const n = i * 4 + k, x = (n / 87 - .5) * 46 + hash(n) * 1.2; return [x, .75, -6.6 - hash(n + 50) * 7 - Math.max(0, Math.abs(x) - 9) * .1, .75 + hash(n + 9) * .6, (hash(n + 3) - .5) * .9, -.45]; })); many(quarter(new PlaneGeometry(.62, .62), k), petals, Array.from({ length: 26 }, (_, i) => { const [x, z] = far(i * 4 + k + 200, 7.4, 15); return [x, -.24, z > 5.4 || x > 6 && z > -5 ? z + 40 : z, .7 + hash(i + k) * .6, 0, -1.0]; })); }
    // Alan: toprak ve çakıl üstünde taş kaldırım, çevresinde bordür.
    const curb = new MeshStandardMaterial({ map: tex(stone, 1), normalMap: tex(bump, 1, false), color: '#d9cdb8', roughness: .85 }), base = mesh(new RoundedBoxGeometry(COLS * C + .8, .5, ROWS * C + .8, 3, .14), curb); base.position.y = -.27; const bed = mesh(new PlaneGeometry(COLS * C + .16, ROWS * C + .16).rotateX(FLAT), new MeshStandardMaterial({ map: tex(gravel, 2.6), color: '#b9a88c', roughness: 1 })); bed.position.y = -.012; bed.castShadow = false;
    const look = (color, k) => new MeshPhysicalMaterial({ map: tex(stone, .42), normalMap: tex(bump, .42, false), color, roughness: .72, clearcoat: .18, clearcoatRoughness: .5, emissive: color, emissiveIntensity: k }), slab = new RoundedBoxGeometry(C * .93, .2, C * .93, 3, .07), tone = [look('#fff3dc', .10), look('#a9cfe6', .13)];
    this.slabs = Array.from({ length: COLS * ROWS }, (_, i) => { const g = slab.clone(), u = g.attributes.uv, q = hash(i) * 4, w = hash(i + 30) * 4; for (let j = 0; j < u.count; j++) u.setXY(j, u.getX(j) + q, u.getY(j) + w); const o = mesh(g, tone[(i % COLS + (i / COLS | 0)) % 2]), p = this.cell(i); o.position.set(p.x, -.04, p.z); o.rotation.y = (hash(i + 7) - .5) * .02; return o; });
    const boulder = new MeshStandardMaterial({ map: tex(stone, 1), normalMap: tex(bump, 1, false), vertexColors: true, roughness: .9 }); this.rocks = [3, 14, 27, 41, 58].map(k => { const o = mesh(rock(k), boulder); o.rotation.y = hash(k) * TAU; return o; });
    // Yıldız: kalın altın, çevresinde ışık.
    const gold = new MeshPhysicalMaterial({ color: '#ffc62b', metalness: .45, roughness: .2, clearcoat: 1, emissive: '#e08a00', emissiveIntensity: .6 }); this.star = mesh(new ExtrudeGeometry(starShape(), { depth: .16, bevelEnabled: true, bevelThickness: .10, bevelSize: .09, bevelSegments: 4 }).translate(0, 0, -.08), gold); const glow = soft(); this.halo = new Mesh(new PlaneGeometry(3.4, 3.4), new MeshBasicMaterial({ map: glow, color: '#ffce3a', transparent: true, opacity: .5, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); s.add(this.halo);
    // Yer işaretleri: başlangıç halkası, geçilen yol, ipucu, yön oku ve iki kişilik oyunda seçilecek kareler.
    const mark = (g, color, y, opacity = 1) => { const o = new Mesh(g, new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })); o.position.y = y; s.add(o); return o; }, flat = g => g.rotateX(FLAT);
    this.home = mark(flat(new RingGeometry(.70, .82, 56)), '#ffffff', .072, .95); this.steps = Array.from({ length: 26 }, () => mark(flat(new CircleGeometry(.13, 24)), '#ffffff', .075, .95)); this.choice = Array.from({ length: 4 }, () => ({ pad: mark(flat(new PlaneGeometry(1.8, 1.8)), '#ff3d5a', .09, .55), star: mesh(this.star.geometry, gold) }));
    this.way = mark(new ConeGeometry(.40, .60, 3).rotateX(Math.PI / 2).scale(1, .25, 1), '#ff2f4f', .14);
    this.bot = this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root); this.man.root.scale.setScalar(SIZE); s.add(this.lean); this.man.move(POSES.dur); this.at = null;
  }
  cell(i) { return { x: (i % COLS - (COLS - 1) / 2) * C, z: ((i / COLS | 0) - (ROWS - 1) / 2) * C }; }
  // Kamera: alanın ön kenarı düz çizimdeki tahtanın alt kenarına oturur.
  seat(B, W, H, cam) {
    const key = [W, H, B.x | 0, B.y | 0, B.s | 0, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; const p = 1.02, c = this.cam, want = B.s * COLS, half = COLS * C / 2 + .2, z = ROWS * C / 2 + .3; c.aspect = W / H; c.clearViewOffset(); let lo = 8, hi = 400;
    const aim = D => { c.position.set(0, Math.sin(p) * D, Math.cos(p) * D); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, X = x => (new Vector3(x, 0, z).project(c).x * .5 + .5) * W; for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2; aim(D); if (X(half) - X(-half) > want) lo = D; else hi = D; }
    const y = (.5 - new Vector3(0, 0, z).project(c).y * .5) * H; c.near = Math.max(1, lo - 30); c.far = lo + 90; c.setViewOffset(W, H, W / 2 - (B.x + want / 2), y - (B.y + B.s * ROWS), W, H); c.updateMatrixWorld(); this.top.visible = !cam;
  }
  see(i, y = 0) { const p = this.cell(i), v = new Vector3(p.x, y, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  render({ Q, hint, team, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); const L = Q.level, put = (o, i, y) => { const p = this.cell(i); o.position.x = p.x; o.position.z = p.z; if (y !== undefined) o.position.y = y; };
    this.rocks.forEach((o, k) => { const i = L.rocks[k]; o.visible = i !== undefined; if (o.visible) put(o, i, .06); }); put(this.home, L.start.i); this.home.material.opacity = Q.phase === 'plan' ? .95 : .5;
    // Yıldız döner; yeni yerine yay çizerek uçar.
    const S = this.star, gone = Q.phase === 'won' || Q.phase === 'pick'; S.visible = this.halo.visible = !gone; if (!gone) { const p = this.cell(L.star); let { x, z } = p, up = 0; if (Q.phase === 'move') { const a = this.cell(Q.from), e = ease(clamp((Q.t - .2) / 1, 0, 1)); x = a.x + (p.x - a.x) * e; z = a.z + (p.z - a.z) * e; up = Math.sin(e * Math.PI) * 2.2; } S.position.set(x, .80 + .08 * Math.sin(t * 3) + up, z); S.rotation.set(-.35, Math.sin(t * 1.7) * .7, 0); this.halo.position.copy(S.position); this.halo.position.y -= .2; this.halo.quaternion.copy(this.cam.quaternion); this.halo.material.opacity = .38 + .12 * Math.sin(t * 3); }
    this.choice.forEach((o, k) => { const v = Q.phase === 'pick' ? Q.options[k] : null; o.pad.visible = o.star.visible = !!v; if (!v) return; put(o.pad, v.star); o.pad.material.color.set(team); o.pad.scale.setScalar(1 + .05 * Math.sin(t * 6)); put(o.star, v.star, .7 + .06 * Math.sin(t * 4 + k)); o.star.rotation.set(-.4, Math.sin(t * 2 + k) * .5, 0); o.star.scale.setScalar(.8); });
    // Ayak izi yerine noktalar: ipucunda bütün yol, yürürken geçilen yol.
    const dots = [], trail = (tr, end) => { for (let k = 0; k + 1 < tr.length; k++) { const a = this.cell(tr[k].i), b = this.cell(tr[k + 1].i); if (tr[k].i !== tr[k + 1].i) for (const u of [.36, .64]) if (k + u < end) dots.push([a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u]); } }; if (hint && Q.phase === 'plan') trail(hint, 99); if (Q.phase === 'run') trail(Q.res.trace, Q.t / STEP - .25); this.steps.forEach((o, k) => { const p = dots[k]; o.visible = !!p; if (!p) return; o.position.x = p[0]; o.position.z = p[1]; o.material.color.set(Q.phase === 'plan' ? '#fff27a' : '#ffffff'); o.scale.setScalar(Q.phase === 'plan' ? 1 + .25 * Math.sin(t * 6 - k) : 1); });
    this.walk(Q, t, Math.min(dt, .1)); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  walk(Q, t, h) {
    const e = k => 1 - Math.exp(-h * k), M = this.man, yaw = d => [Math.PI, Math.PI / 2, 0, -Math.PI / 2][d]; let s = Q.bot, x, z, d = s.d, q = null, k = 12, face = 'bak', y = 0, want = null, snap = false; ({ x, z } = this.cell(s.i));
    if (Q.phase === 'run') {
      const r = Q.res, n = Math.min(Q.t / STEP | 0, r.trace.length - 1), u = clamp(Q.t / STEP - n, 0, 1), a = r.trace[n], b = r.trace[n + 1], A = this.cell(a.i); ({ x, z } = A); d = a.d; snap = true; face = 'kararli';
      if (b) { const B = this.cell(b.i); x += (B.x - x) * u; z += (B.z - z) * u; d = b.d; if (a.i !== b.i) { q = stride((n + u) * TAU, .8); k = 40; } else { q = structuredClone(POSES.dur); q.y += .12 * Math.sin(u * Math.PI); y = .18 * Math.sin(u * Math.PI); } }
      else if (r.bump === n) { const c = Q.prog[n]; d = c === 'F' ? a.d : c; const m = Math.sin(u * Math.PI) * .52; x += [0, m, 0, -m][d]; z += [-m, 0, m, 0][d]; q = u < .4 ? stride((n + u) * TAU, .7) : POSES.sendele; k = 20; if (u > .4) face = 'saskin'; }
    } else if (Q.phase === 'back') { const o = Q.res.trace.at(-1); ({ x, z } = this.cell(o.i)); d = Q.turns ? o.d : 2; face = 'uzgun'; q = structuredClone(POSES.dur); q.lean = 16; q.y -= .15; q.sway = Math.sin(Q.t * 16) * 9 * Math.max(0, 1 - Q.t); if (Q.t > .8) { ({ x, z } = this.cell(Q.level.start.i)); } }
    else if (Q.phase === 'won') { d = 2; q = structuredClone(POSES.sevin); y = Math.abs(Math.sin(Q.t * 7)) * .5; face = 'yildiz'; k = 9; }
    else { want = Q.turns ? d : 2; q = structuredClone(POSES.dur); q.y += .05 * Math.sin(t * 2.4); q.lean = 2 + 2 * Math.sin(t * 2.4); if (Q.phase === 'plan') { face = Q.press ? 'mutlu' : 'dusun'; if (Q.t < 1.4 && !Q.fix && !Q.tries) { q.w[0] = 150 + 16 * Math.sin(t * 9); q.e[0] = 20; face = 'mutlu'; } } else face = 'gulumse'; d = want; }
    // Robotun yeri birden değişince (başa dönüş, yeni bölüm) oraya zıplar.
    const P = this.at ||= { x, z, yaw: yaw(d), hop: null }; if (!snap && !P.hop && Math.hypot(x - P.x, z - P.z) > .6) P.hop = { x: P.x, z: P.z, u: 0 }; if (snap) P.hop = null; if (P.hop) { const o = P.hop; o.u = Math.min(1, o.u + h / .5); const g = ease(o.u); P.x = o.x + (x - o.x) * g; P.z = o.z + (z - o.z) * g; y = Math.sin(o.u * Math.PI) * 1.5; q = o.u < .75 ? POSES.zipla : POSES.inis; k = 16; if (o.u >= 1) P.hop = null; } else { P.x += (x - P.x) * (snap ? 1 : e(14)); P.z += (z - P.z) * (snap ? 1 : e(14)); }
    let turn = (yaw(d) - P.yaw) % TAU; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU; P.yaw += turn * e(13); M.move(q, e(k)); M.neck.rotation.x -= .42 * Math.max(0, Math.cos(P.yaw)); this.lean.position.set(P.x, .06 + y, P.z); M.root.rotation.y = P.yaw; const blink = t % 4.1 < .12 ? 1 : 0, mood = face + blink; if (mood !== this.mood) { this.mood = mood; M.face(face, blink); }
    // Dönüşlü sürümde yerdeki kırmızı ok robotun baktığı yönü gösterir.
    const W = this.way; W.visible = Q.turns && Q.phase !== 'won' && !P.hop; W.position.x = P.x + Math.sin(P.yaw) * 1.02; W.position.z = P.z + Math.cos(P.yaw) * 1.02; W.rotation.y = P.yaw;
  }
  sleep() { super.sleep(); this.at = null; }
}
