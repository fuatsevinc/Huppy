// Satrancın üç boyutlu sahnesi: bahçede ahşap bir masa, oyma taşlar, yaprak gölgeleri ve karşıda oturan maskot.
// Kurallar ekran noktalarıyla çalışır; see() kareyi ekrana, aim() ekranı masaya çevirir. Dokuların hepsi burada üretilir, resim inmez.
import { BackSide, CircleGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, HemisphereLight, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, RingGeometry, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, SplineCurve, Vector2, Vector3, WebGLRenderer } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Robot, pose } from '../../tools/maskot/robot.js';
import { paint } from './snake3d.js';
const TAU = Math.PI * 2, C = 2, B = C * 8, FOV = 25, MID = .8, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const SUN = new Vector3(-.62, .78, -.30).normalize();
export async function open() { await document.fonts.load('800 40px Rubik').catch(() => {}); return new Garden(); }

// Ahşap: uzun damarlar, aralarında koyu yıllık halkalar. seed her tahtayı başka yapar.
export function wood(x, X, Y, w, h, [base, dark, light], seed, across = false) {
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y); if (across) { x.translate(w, 0); x.rotate(Math.PI / 2); [w, h] = [h, w]; }
  x.fillStyle = base; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); for (let i = 0; i <= 5; i++) { x.globalAlpha = 1; g.addColorStop(i / 5, (hash(seed + i) > .5 ? light : dark) + '38'); } x.fillStyle = g; x.fillRect(0, 0, w, h);
  const n = Math.max(10, h / 5 | 0), bow = (hash(seed + 3) - .5) * h * .5, at = hash(seed + 4) * w; for (let i = 0; i < n; i++) { const y0 = (i + hash(seed + i * 3.7)) / n * h, a = hash(seed + i * 1.3); x.beginPath(); for (let k = 0; k <= 14; k++) { const u = k / 14 * w, d = (u - at) / w; x.lineTo(u, y0 + bow * Math.exp(-d * d * 7) * (.4 + y0 / h) + Math.sin(u * .013 + seed + i * .4) * 1.6); } x.strokeStyle = a > .62 ? light : dark; x.globalAlpha = .10 + a * .26; x.lineWidth = .6 + hash(seed + i * 5.1) * 2.6; x.stroke(); }
  x.globalAlpha = .28; x.strokeStyle = dark; for (let i = 0; i < w * h / 520; i++) { const u = hash(seed + i * 2.1) * w, v = hash(seed + i * 3.3) * h, l = 4 + hash(i) * 16; x.lineWidth = .7; x.beginPath(); x.moveTo(u, v); x.lineTo(u + l, v); x.stroke(); }
  x.restore();
}
export const OAK = ['#a8743f', '#5b3413', '#dba765'], MAPLE = ['#e6c998', '#b98d55', '#fbe9c6'], WALNUT = ['#6d4325', '#2c1609', '#99683c'], RIM = ['#54301a', '#200f05', '#83522c'];

// Taşların yandan kesiti: [yarıçap, yükseklik]. Hepsi aynı tabana oturur.
const FOOT = [[.001, 0], [.70, 0], [.74, .05], [.74, .16], [.66, .22], [.68, .29], [.60, .36]];
const TURN = {
  1: [...FOOT, [.36, .50], [.25, .78], [.23, .92], [.40, .97], [.40, 1.03], [.22, 1.07], [.30, 1.13], [.375, 1.30], [.33, 1.49], [.18, 1.60], [.001, 1.63]],
  3: [...FOOT, [.40, .52], [.27, .88], [.24, 1.16], [.45, 1.22], [.45, 1.29], [.26, 1.34], [.36, 1.48], [.40, 1.64], [.31, 1.86], [.15, 2.03], [.10, 2.07], [.13, 2.14], [.09, 2.22], [.001, 2.25]],
  4: [...FOOT, [.48, .50], [.40, .80], [.39, 1.14], [.56, 1.24], [.58, 1.34], [.58, 1.62], [.42, 1.62], [.42, 1.46], [.001, 1.44]],
  5: [...FOOT, [.44, .54], [.29, .96], [.25, 1.38], [.50, 1.45], [.50, 1.53], [.28, 1.58], [.34, 1.76], [.54, 2.06], [.46, 2.08], [.30, 2.00], [.12, 2.10], [.001, 2.12]],
  6: [...FOOT, [.46, .54], [.31, 1.00], [.27, 1.48], [.53, 1.55], [.53, 1.64], [.30, 1.69], [.36, 1.86], [.50, 2.18], [.44, 2.25], [.16, 2.36], [.001, 2.38]],
};
const HARD = 7;   // tabandan sonraki noktalar yumuşak eğriyle bağlanır
function lathe(p, soft = true) { const foot = p.slice(0, HARD).map(q => new Vector2(...q)), top = p.slice(HARD - 1).map(q => new Vector2(...q)), out = soft ? new SplineCurve(top).getPoints(70).slice(1).map(v => (v.x = Math.max(.001, v.x), v)) : top.slice(1); return new LatheGeometry([...foot, ...out], 44); }
const plain = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
function shapes() {
  const out = {}; for (const k of [1, 3, 5]) out[k] = [lathe(TURN[k])]; out[4] = [lathe(TURN[4], false)]; out[6] = [lathe(TURN[6])];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = new RoundedBoxGeometry(.26, .24, .17, 2, .035); out[4].push(b.translate(0, 1.70, .50).rotateY(a)); }
  const gold = { 5: [], 6: [] }; for (let i = 0; i < 8; i++) gold[5].push(new SphereGeometry(.10, 14, 10).translate(Math.cos(i * TAU / 8) * .49, 2.12, Math.sin(i * TAU / 8) * .49)); gold[5].push(new SphereGeometry(.15, 18, 12).translate(0, 2.2, 0));
  // Haç arkaya yatık durur ki yukarıdan bakınca da seçilsin.
  gold[6].push(...[new RoundedBoxGeometry(.19, .74, .16, 2, .04).translate(0, .30, 0), new RoundedBoxGeometry(.58, .19, .16, 2, .04).translate(0, .36, 0)].map(g => g.rotateX(-.45).translate(0, 2.34, 0)));
  // At: yandan at başı, kenarları yuvarlatılmış.
  const s = new Shape(); s.moveTo(-.44, .34); s.bezierCurveTo(-.50, .74, -.10, .98, -.06, 1.20); s.bezierCurveTo(-.22, 1.14, -.36, 1.04, -.50, 1.02); s.bezierCurveTo(-.66, 1.02, -.76, 1.14, -.70, 1.30); s.bezierCurveTo(-.58, 1.54, -.42, 1.70, -.24, 1.84); s.bezierCurveTo(-.20, 1.98, -.16, 2.08, -.08, 2.16); s.bezierCurveTo(0, 2.10, .04, 2.02, .08, 1.94); s.bezierCurveTo(.50, 1.78, .66, 1.20, .50, .34); s.closePath();
  const h = new ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelThickness: .13, bevelSize: .09, bevelSegments: 5, curveSegments: 16 }); h.translate(0, 0, -.11); const mane = []; for (let i = 0; i < 6; i++) { const a = .15 + i * .2; mane.push(new SphereGeometry(.13, 12, 10).scale(1, 1.15, 1.25).translate(.16 + Math.sin(a * 1.6) * .42, 1.92 - i * .25, 0)); }
  out[2] = [new LatheGeometry([...FOOT, [.56, .42], [.001, .44]].map(q => new Vector2(...q)), 44), h, ...mane, new SphereGeometry(.055, 10, 8).translate(-.30, 1.56, .235), new SphereGeometry(.055, 10, 8).translate(-.30, 1.56, -.235)];
  return Object.fromEntries(Object.entries(out).map(([k, list]) => { const body = mergeGeometries(list.map(plain)), top = gold[k] && mergeGeometries(gold[k].map(plain)), g = mergeGeometries(top ? [body, top] : [body], true), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) / TAU + .5, p.getY(i) / 2.9); return [k, g]; }));
}

export class Garden {
  constructor() {
    const r = this.r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = .92; r.setClearColor(0, 0);
    const s = this.s = new Scene(); this.cam = new PerspectiveCamera(FOV, 1, 1, 300); this.scale = 1; this.slow = 0; this.o = new Object3D(); this.lift = new Map(); this.light(); this.table(); this.board(); this.men();
    this.bot = new Robot(); s.add(this.bot.root);
  }
  light() {
    // Parlak taşlarda görünen çevre: üstte açık gök, çevrede yeşil bahçe, solda güneş.
    const e = new Scene(); e.add(new Mesh(new SphereGeometry(50, 32, 20), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 p; void main(){ vec3 d=normalize(p); float t=.10*sin(d.x*9.+1.)*sin(d.z*7.)+.05*sin(d.x*31.)*sin(d.z*27.); vec3 c=mix(mix(vec3(.22,.14,.08),vec3(.17,.30,.09),smoothstep(-.25,.02,d.y)),mix(vec3(.95,.97,.95),vec3(.42,.63,.92),smoothstep(.3,1.,d.y)),smoothstep(.12,.34,d.y+t)); float s=dot(d,normalize(vec3(${SUN.x},${SUN.y},${SUN.z}))); c+=vec3(1.,.9,.7)*(smoothstep(.97,.99,s)*18.+.5*pow(max(s,0.),10.)); gl_FragColor=vec4(c,1.); }` })));
    const p = new PMREMGenerator(this.r); this.s.environment = p.fromScene(e, .02).texture; this.s.environmentIntensity = .62; p.dispose();
    const k = this.sun = new DirectionalLight('#ffe2b4', 3.3), q = k.shadow.camera; k.position.copy(SUN).multiplyScalar(46); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0005; k.shadow.normalBias = .035; k.shadow.radius = 4; q.left = q.bottom = -19; q.right = q.top = 19; q.near = 8; q.far = 80; this.s.add(k, k.target, new HemisphereLight('#cfe4ff', '#8a6a42', .55));
    // Görünmeyen yapraklar: yalnızca masaya düşen gölgeleri vardır.
    const leafShape = new Shape(); leafShape.moveTo(-1, 0); leafShape.bezierCurveTo(-.4, .62, .45, .5, 1.15, 0); leafShape.bezierCurveTo(.45, -.5, -.4, -.62, -1, 0);
    const leaf = this.leaves = new InstancedMesh(new ShapeGeometry(leafShape, 6), new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }), 130); leaf.castShadow = true; leaf.frustumCulled = false; this.s.add(leaf);
    this.twigs = Array.from({ length: 130 }, (_, i) => { const a = hash(i) * TAU, far = 9.6 + hash(i + 40) * 8; return { x: Math.cos(a) * far * 1.25, z: Math.sin(a) * far, y: 9 + hash(i + 90) * 3, r: hash(i + 7) * TAU, s: .55 + hash(i + 17) * .55 }; });
  }
  table() {
    const map = paint(2048, 1024, x => { for (let i = 0; i < 6; i++) { wood(x, 0, i * 171, 2048, 171, OAK, i * 31 + 5); x.fillStyle = 'rgba(20,8,0,.62)'; x.fillRect(0, i * 171, 2048, 4); x.fillStyle = 'rgba(255,225,170,.20)'; x.fillRect(0, i * 171 + 4, 2048, 3); } });
    map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(1.3, 2.6);
    this.top = new Mesh(new PlaneGeometry(96, 96).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map, roughness: .55, envMapIntensity: .7 })); this.top.position.set(0, -.9, -8); this.top.receiveShadow = true; this.s.add(this.top);
  }
  board() {
    const N = 2048, u = N / 18, e = u, map = paint(N, N, x => {
      wood(x, 0, 0, N, N, RIM, 3); for (let i = 0; i < 64; i++) { const c = i % 8, r = i >> 3; wood(x, e + c * 2 * u, e + r * 2 * u, 2 * u, 2 * u, (r + c) % 2 ? WALNUT : MAPLE, i * 17 + 2, (r + c) % 2 === 0); }
      x.strokeStyle = '#e0b56b'; x.lineWidth = 7; x.strokeRect(e - 5, e - 5, N - 2 * e + 10, N - 2 * e + 10); x.fillStyle = '#e9c481'; x.font = `800 ${u * .46}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 8; i++) { const p = e + (i * 2 + 1) * u; x.fillText('abcdefgh'[i], p, N - e * .47); x.fillText(String(8 - i), e * .47, p); }
    });
    const side = new MeshPhysicalMaterial({ map: paint(512, 64, x => wood(x, 0, 0, 512, 64, RIM, 9)), roughness: .4, clearcoat: .6, clearcoatRoughness: .25 }), body = new Mesh(new RoundedBoxGeometry(18, .86, 18, 4, .16), side); body.position.y = -.45; body.castShadow = body.receiveShadow = true;
    const face = new Mesh(new PlaneGeometry(17.7, 17.7).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ map, roughness: .42, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .75 })), uv = face.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + (uv.getX(i) - .5) * 17.7 / 18, .5 + (uv.getY(i) - .5) * 17.7 / 18); face.receiveShadow = true; this.s.add(body, face);
    // Kare boyaları ve gidilecek yer işaretleri
    const pool = (g, n, y) => Array.from({ length: n }, () => { const m = new Mesh(g, new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.position.y = y; m.visible = false; this.s.add(m); return m; }), flat = g => g.rotateX(-Math.PI / 2);
    this.tiles = pool(flat(new PlaneGeometry(C, C)), 4, .012); this.dots = pool(flat(new CircleGeometry(.36, 32)), 32, .03); this.dark = pool(flat(new RingGeometry(.34, .44, 32)), 32, .028); this.rings = pool(flat(new RingGeometry(.80, .98, 48)), 16, .03);
  }
  men() {
    const G = shapes(), map = (c, seed) => paint(256, 256, x => wood(x, 0, 0, 256, 256, c, seed, true)), mat = (c, seed, o) => new MeshPhysicalMaterial({ map: map(c, seed), roughness: .32, clearcoat: .85, clearcoatRoughness: .14, envMapIntensity: .95, ...o });
    this.kinds = G; const gold = new MeshPhysicalMaterial({ color: '#ffb52a', metalness: .75, roughness: .22, clearcoat: .6, emissive: '#a85a00', emissiveIntensity: .35 }); this.coats = [mat(['#f7dca6', '#c98f48', '#fff0cc'], 4), mat(['#5a35b0', '#2d1470', '#8a63e0'], 6)].map(m => [m, gold]);
    this.pool = Array.from({ length: 34 }, () => { const m = new Mesh(G[1], this.coats[0]); m.castShadow = m.receiveShadow = true; m.visible = false; m.rotation.order = 'ZYX'; this.s.add(m); return m; });
    this.fallen = Array.from({ length: 30 }, () => { const m = new Mesh(G[1], this.coats[0]); m.castShadow = m.receiveShadow = true; m.visible = false; this.s.add(m); return m; });
  }
  // Kamera: tahtanın ön kenarı düz çizimdeki tahtanın alt kenarına oturur.
  build(P, W, H, cam) {
    const key = [W, H, P.x | 0, P.y | 0, P.s | 0, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; this.wide = W > H; const p = this.wide ? 1.0 : 1.06, c = this.cam, want = P.w * (this.wide ? cam ? 1.03 : 1.06 : cam ? .97 : 1); c.aspect = W / H; c.clearViewOffset(); let lo = 10, hi = 280;
    const aim = D => { c.position.set(0, Math.sin(p) * D, Math.cos(p) * D); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, X = x => (new Vector3(x, 0, B / 2).project(c).x * .5 + .5) * W; for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2; aim(D); if (X(B / 2) - X(-B / 2) > want) lo = D; else hi = D; }
    const y = (.5 - new Vector3(0, 0, B / 2).project(c).y * .5) * H; c.setViewOffset(W, H, W / 2 - (P.x + P.w / 2), y - (P.y + P.w + P.s * (cam ? -.36 : this.wide ? .06 : .55)), W, H); c.updateMatrixWorld(); this.top.visible = !cam;
    const at = this.wide ? this.aim(P.chips.x, P.chips.y - P.chips.h * .95, -.9) : { x: 0, z: -B / 2 - (cam ? 2.2 : 2.6) }; this.bot.root.visible = !(this.wide && Math.min(innerWidth, innerHeight) < 500); this.home = { x: at.x, z: at.z, s: this.wide ? clamp(P.chips.y / P.s * .40, .9, 2.1) : cam ? .95 : 1.15 };
  }
  cell(i) { return { x: (i % 8 - 3.5) * C, z: ((i >> 3) - 3.5) * C }; }
  see(i, y = 0) { const p = this.cell(i), v = new Vector3(p.x, y, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  aim(X, Y, y = 0) { const c = this.cam, v = new Vector3(X / this.W * 2 - 1, 1 - Y / this.H * 2, .5).unproject(c).sub(c.position), k = (y - c.position.y) / v.y; return { x: c.position.x + v.x * k, z: c.position.z + v.z * k }; }
  size(W, H) { const k = Math.min(1, 1500 / Math.max(W, H)) * this.scale * Math.min(2, Math.max(1, 1100 / Math.max(W, H))), w = Math.round(W * k), h = Math.round(H * k), c = this.r.domElement; if (c.width !== w || c.height !== h) { this.r.setPixelRatio(1); this.r.setSize(w, h, false); } }
  render({ Q, held, mine, hint, duo, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    const side = v => v > 0 ? 0 : 1, king = Q.check ? Q.S.B.indexOf(6 * Q.S.turn) : -1, beat = .5 + .5 * Math.sin(t * 7), over = Q.phase === 'bitti';
    // Kare boyaları
    const paints = [Q.last && [Q.last.from, '#ffd23c', .34], Q.last && [Q.last.to, '#ffd23c', .46], king >= 0 && [king, '#ff2a48', .45 + .3 * beat], held && [held.at, '#2fe06c', .5]]; this.tiles.forEach((m, i) => { const q = paints[i]; m.visible = !!q; if (!q) return; const p = this.cell(q[0]); m.position.set(p.x, .012 + i * .002, p.z); m.material.color.set(q[1]); m.material.opacity = q[2]; });
    const go = held ? Q.moves.filter(m => m.from === held.at) : [], still = go.filter(m => m.eat !== m.to), eat = go.filter(m => m.eat === m.to), pulse = 1 + .09 * Math.sin(t * 6);
    this.dots.forEach((m, i) => { const q = still[i], e = this.dark[i]; m.visible = e.visible = !!q; if (!q) return; const p = this.cell(q.to); for (const o of [m, e]) { o.position.x = p.x; o.position.z = p.z; o.scale.setScalar(pulse); } m.material.color.set('#ffe14d'); e.material.color.set('#1c1430'); });
    const marks = [...eat.map(m => [m.to, '#ff4860', 1]), ...Q.men.filter(m => m !== held && (hint === m.at || mine && Q.check && !m.fixed)).map(m => [m.at, '#ffe14d', .55 + .45 * beat])]; this.rings.forEach((m, i) => { const q = marks[i]; m.visible = !!q; if (!q) return; const p = this.cell(q[0]); m.position.x = p.x; m.position.z = p.z; m.scale.setScalar(pulse); m.material.color.set(q[1]); m.material.opacity = q[2]; });
    // Taşlar: tutulan havaya kalkar, giden taş yay çizer, mat olan şah devrilir.
    const all = [...Q.men.map(m => ({ m })), ...Q.gone.map(e => ({ e }))]; for (const m of this.lift.keys()) if (!Q.men.includes(m)) this.lift.delete(m);
    this.pool.forEach((o, i) => {
      const it = all[i]; o.visible = !!it; if (!it) return; const v = (it.m || it.e).v, w = side(v), kind = Math.abs(v); o.geometry = this.kinds[kind]; o.material = this.coats[w]; o.scale.setScalar(kind === 1 ? 1 : 1.04); o.rotation.set(0, kind === 2 ? (w ? 1 : -1) * .55 + (w ? Math.PI : 0) : 0, 0);
      if (it.e) { const k = it.e.t / .5, p = this.aim(it.e.x, it.e.y); o.position.set(p.x + k * 1.2, Math.sin(k * Math.PI * .6) * 2.4, p.z); o.rotation.z = -k * 2.4; o.scale.setScalar(Math.max(.01, 1 - k * k)); return; }
      const m = it.m, far = Math.hypot(m.x - m.hx, m.y - m.hy) / this.P.s, want = m === held ? 1.5 : Math.min(1.5, far * 1.2), was = this.lift.get(m) || 0, up = was + (want - was) * (1 - Math.exp(-dt * (want > was ? 16 : 12))); this.lift.set(m, up); const p = this.aim(m.x, m.y, MID + up), won = over && Q.won === w; o.position.set(p.x, up + (won ? Math.abs(Math.sin(t * 5 + m.at)) * .5 : 0), p.z); if (up > .05) o.rotation.z = clamp((m.hx - m.x) / this.P.s, -1, 1) * .12;
      if (over && Q.end === 'mat' && kind === 6 && w !== Q.won) { const k = ease(clamp((Q.t - .35) / .7, 0, 1)); o.rotation.set(0, 0, 0); o.rotation.z = -k * 1.42; o.position.x -= k * .8; o.position.y = k * .46; }
    });
    // Alınan taşlar geniş ekranda tahtanın yanında, masanın üstünde durur.
    const left = this.wide ? this.lost(Q) : []; this.fallen.forEach((o, i) => { const q = left[i]; o.visible = !!q; if (!q) return; o.geometry = this.kinds[q.kind]; o.material = this.coats[q.w]; o.position.set(-10 - (q.n % 2) * 1.25, -.88, (q.w ? 7.4 - (q.n >> 1) * 1.3 : -7.4 + (q.n >> 1) * 1.3)); o.scale.setScalar(.72); o.rotation.set(0, q.n * 1.7, 0); });
    this.robot(Q, duo, t, over); this.sway(t);
    this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Yaprak gölgeleri rüzgârda oynar.
  sway(t) { const o = this.o; this.twigs.forEach((q, i) => { o.position.set(q.x + SUN.x / SUN.y * q.y + Math.sin(t * .7 + q.r) * .22, q.y, q.z + SUN.z / SUN.y * q.y + Math.sin(t * .9 + q.r * 2) * .16); o.rotation.set(-Math.PI / 2 + Math.sin(t + q.r) * .25, 0, q.r + Math.sin(t * .8 + q.r) * .12); o.scale.setScalar(q.s); o.updateMatrix(); this.leaves.setMatrixAt(i, o.matrix); }); this.leaves.instanceMatrix.needsUpdate = true; }
  // Başlangıçta olup tahtada bulunmayan taşlar; vezir olan piyon eksik sayılmaz.
  lost(Q) { const had = { 1: 8, 2: 2, 3: 2, 4: 2, 5: 1 }, out = []; for (const w of [0, 1]) { const now = k => Q.men.filter(m => m.v === (w ? -k : k)).length, more = [2, 3, 4, 5].reduce((n, k) => n + Math.max(0, now(k) - had[k]), 0); let n = 0; for (const k of [5, 4, 3, 2, 1]) for (let i = now(k) + (k === 1 ? more : 0); i < had[k]; i++) out.push({ w, kind: k, n: n++ }); } return out.filter(q => q.n < 15).slice(0, 30); }
  // Maskot tahtaya bakar: düşünürken eğilir, hamlesinde uzanır, sonuca göre sevinir ya da üzülür.
  robot(Q, duo, t, over) {
    const a = this.home, s = a.s, think = !duo && !over && Q.S.turn < 0, just = !duo && Q.last && Q.S.turn > 0 && Q.busy > 0 ? Math.sin(clamp(Q.busy / .55, 0, 1) * Math.PI) : 0, joy = over && (duo || Q.won === 1), sad = over && !duo && Q.won === 0, d = this.wide ? -.62 : 0, bow = think ? .20 + .04 * Math.sin(t * 2) : .10, jump = joy ? Math.abs(Math.sin(t * 5)) * .7 : 0;
    this.bot.set(pose({ x: a.x, y: 1.42 * s - .85 + Math.sin(t * 2.2) * .06 + jump, z: a.z, s, yaw: d, pitch: bow + just * .22 - .42, roll: 0, hy: Math.sin(t * .7) * .08 + d * .25, hp: .26 + (think ? .08 * Math.sin(t * 1.4) : 0), hr: think ? .10 : 0, face: joy ? 'sevinc' : sad ? 'uzgun' : think ? 'dusun' : Q.check ? 'saskin' : 'mutlu', look: [this.wide ? -.5 : 0, -.55], R: joy ? [-.75, .55, .3] : think ? [-.30, -.02, .62] : [-.62 - just * .1, -.55, .42 + just * .3], L: joy ? [.75, .55, .3] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; this.lift.clear(); }
}
