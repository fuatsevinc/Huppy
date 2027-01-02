// Robot Konvoyu'nun üç boyutlu sahnesi: karlı bir yayla, orman ve dağlar. Işık, gölge ve karda kalan iz oyun sırasında çizilir.
// Oyunun kuralları düz alanda (piksel) kalır; burada her yer dünyaya çevrilir. Dünyada 1 birim, bir robotun yarıçapıdır (P.r); alanın yakın kenarı z = 0, uzak kenarı z = -D.
// Çam, kaya ve dağ resimleri tools/doga ile hazırlanır (çoğunu ChatGPT çizdi).
import { BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, DynamicDrawUsage, Group, HemisphereLight, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, RepeatWrapping, RingGeometry, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Texture, TorusGeometry, Vector2, Vector3, WebGLRenderer } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose, star } from '../../tools/maskot/robot.js';
import { dressed } from './kostum3d.js';
import { Tour } from './snake-trip3d.js';
import { MINIS } from './snake.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, turn = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
export const SUN = new Vector3(-.80, .50, -.34).normalize(), MAX = 44, PUFFS = 150;
// kis-yan.webp içindeki yerler: x, y, en, boy (tools/doga/paket.py yazar).
export const TREES = [[8, 196, 464, 820], [488, 472, 464, 544], [968, 28, 464, 988]], ROCKS = [[1518, 8, 452, 496], [1448, 608, 592, 408]], ATLAS = [2048, 1024];
export const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('resim yok: ' + src)); i.src = src; });
export const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), c); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };

export const winterArt = root => Promise.all(['kis-yan', 'kis-dag'].map(n => image(`${root}doga/${n}.webp?v=1`)));
export async function open(root) { return Object.assign(new Winter(...await winterArt(root)), { root }); }

// Kar dokusu: r, g eğim, b pul pul parıltı. Kenarları birbirini tutar.
function snowTex() {
  const n = 256, h = new Float32Array(n * n), d = new Uint8Array(n * n * 4); let s = 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const [cells, amp] of [[8, 1], [19, .5], [43, .28], [97, .12]]) { const g = Float32Array.from({ length: cells * cells }, rnd); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * cells, v = y / n * cells, i = u | 0, j = v | 0, a = ease(u - i), b = ease(v - j), G = (p, q) => g[(q % cells) * cells + p % cells]; h[y * n + x] += amp * ((G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b); } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, X = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], Y = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; d[i * 4] = clamp(128 + X * 520, 0, 255); d[i * 4 + 1] = clamp(128 + Y * 520, 0, 255); d[i * 4 + 2] = rnd() * 255; d[i * 4 + 3] = 255; }
  const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), n, n), 0, 0); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
const tint = (g, c) => { c = new Color(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new BufferAttribute(a, 3)); return g; };
const at = (g, x, y, z) => g.translate(x, y, z);

export class Winter {
  // all: false ise yalnızca ışık, kar, gökyüzü, savrulan ve yağan kar kurulur (başka karlı oyunlar buradan türer).
  // r: başka bir sahnenin çizicisi (aynı oyunun iki sahnesi tek çiziciyi paylaşır).
  constructor(side, far, all = true, r = null) {
    this.art = [side, far]; r = this.r = r || new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = .78;
    this.s = new Scene(); this.cam = new PerspectiveCamera(46, 1, 1, 900); this.scale = 1; this.slow = 0; this.o = new Object3D(); this.head = { x: 0, z: 0, yaw: 0, roll: 0, v: 0 }; this.lean = 0; this.eye = null; this.puffs = Array.from({ length: PUFFS }, () => ({ age: 9, life: 1 })); this.puff = 0;
    const wrap = (img, srgb = true) => { const t = new Texture(img); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.needsUpdate = true; return t; }; this.side = wrap(side); this.far = wrap(far);
    this.light(); this.snow(); this.backdrop(); this.dust(); this.flakes(); this.bot = dressed(); this.s.add(this.bot.root); if (!all) return;
    this.minis(); this.crates(); this.rings(); this.star = new Mesh(star(1.5, .55), new MeshPhysicalMaterial({ color: '#ffb914', metalness: .25, roughness: .22, clearcoat: 1, emissive: '#ff9a00', emissiveIntensity: .55 })); this.star.castShadow = true; this.s.add(this.star);
  }
  light() {
    // Parlak nesnelerde görünen çevre: mavi gök, beyaz kar, solda güneş.
    const e = new Scene(); e.add(new Mesh(new SphereGeometry(50, 32, 20), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 p; void main(){ vec3 d=normalize(p); vec3 sky=mix(vec3(.62,.78,.95),vec3(.10,.27,.62),smoothstep(0.,.8,d.y)), c=mix(vec3(.62,.70,.86),sky,smoothstep(-.03,.05,d.y+.03*sin(d.x*21.)*sin(d.z*17.))); float s=dot(d,normalize(vec3(${SUN.x},${SUN.y},${SUN.z}))); c+=vec3(1.,.86,.66)*(smoothstep(.965,.99,s)*26.+.6*pow(max(s,0.),12.)); gl_FragColor=vec4(c,1.); }` }))); const pm = new PMREMGenerator(this.r); this.s.environment = pm.fromScene(e, .01).texture; this.s.environmentIntensity = .62; pm.dispose();
    const k = this.sun = new DirectionalLight('#ffd9a8', 3.7); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .06; k.shadow.radius = 3; this.s.add(k, k.target); this.s.add(this.hemi = new HemisphereLight('#7fb0ff', '#a9c4f0', .75));
  }
  // Yer: alanın içi düz, kenarında kar yığını, dışarısı tepecikli. İz resmi kara oyuk olarak işlenir.
  snow() {
    const c = this.trail = document.createElement('canvas'); c.width = c.height = 512; this.tx = c.getContext('2d', { willReadFrequently: false }); this.mark = new CanvasTexture(c); this.mark.minFilter = LinearFilter; this.mark.generateMipmaps = false;
    this.u = { mark: { value: this.mark }, grain: { value: snowTex() }, size: { value: new Vector2(50, 22) }, eye: { value: new Vector3() }, haze: { value: new Color(.62, .75, .93) }, sand: { value: 0 } };
    const m = this.ice = new MeshStandardMaterial({ color: '#e9eff9', roughness: .8, envMapIntensity: .8 }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { mark: this.u.mark, grain: this.u.grain, size: this.u.size, haze: this.u.haze, sand: this.u.sand }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vP; uniform sampler2D mark, grain; uniform vec2 size; uniform vec3 haze; uniform float sand; float dent(vec2 q){ vec2 u=vec2(q.x/size.x+.5,-q.y/size.y); vec2 e=step(vec2(0.),u)*step(u,vec2(1.)); return texture2D(mark,u).r*e.x*e.y; }`)
        .replace('#include <normal_fragment_maps>', `vec2 q=vP.xz; float E=.22, d0=dent(q), dx=dent(q+vec2(E,0.))-dent(q-vec2(E,0.)), dz=dent(q+vec2(0.,E))-dent(q-vec2(0.,E));
        vec3 g1=texture2D(grain,q*.021).rgb, g2=texture2D(grain,q*.097+.3).rgb, g3=texture2D(grain,q*.41).rgb; vec2 sl=(g1.rg-.5)*.85+(g2.rg-.5)*.42+(g3.rg-.5)*(.26+.6*d0); if(sand>.5){ float w=q.y*3.1+q.x*.8+1.9*sin(q.x*.31+q.y*.10)+1.3*sin(q.y*.43-q.x*.19+2.)+.5*sin(q.x*.83+q.y*.3), k=.55+.45*sin(q.x*.13+1.)*sin(q.y*.17-.6); sl=(g3.rg-.5)*.16+(g2.rg-.5)*.10+vec2(.25,.97)*(cos(w)+.35*cos(w*2.+.8))*.24*k*(1.-.9*d0)*smoothstep(95.,30.,length(vViewPosition)); } vec3 wn=normalize(vec3(-sl.x+dx*.95,1.,-sl.y+dz*.95)); vec3 base=inverseTransformDirection(normal,viewMatrix); normal=normalize((viewMatrix*vec4(normalize(base+vec3(wn.x,0.,wn.z)),0.)).xyz);
        float far_=length(vViewPosition); diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.74,.84,.97),vec3(.80,.66,.54),sand),smoothstep(.1,1.,d0)*.75); diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.52,.23)*(.95+.10*g3.b),sand); diffuseColor.rgb*=.965+.07*g2.b*step(far_,60.);`)
        .replace('#include <opaque_fragment>', `vec3 vd=normalize(vViewPosition); float tw=step(.988,texture2D(grain,vP.xz*.29+vd.xy*.05).b)*step(.45,texture2D(grain,vP.xz*.13-vd.xy*.11).b); outgoingLight+=tw*(1.-sand)*vec3(1.,.96,.9)*1.5*smoothstep(75.,20.,length(vViewPosition))*step(.5,length(reflectedLight.directDiffuse)); outgoingLight=mix(outgoingLight,haze,smoothstep(55.,190.,length(vViewPosition))*.6);\n#include <opaque_fragment>`);
    };
    this.ground = new Mesh(new BufferGeometry(), m); this.ground.receiveShadow = true; this.ground.frustumCulled = false; this.s.add(this.ground);
  }
  land(x, z) { const { w, d, calm } = this, ox = Math.max(0, Math.abs(x) - w / 2), oz = Math.max(0, z, -d - z), o = Math.hypot(ox, oz); if (!o) return 0; const n = Math.sin(x * .21 + 1.3) * Math.sin(z * .17) * .5 + Math.sin(x * .47 + z * .31) * .3 + Math.sin(x * 1.1 - z * .8) * .12, bank = (calm ? 1.15 : .5) * Math.exp(-((o - 1.9) ** 2) / 1.7) * (1 + n * .4), rise = z > 0 ? 0 : Math.min(7, ox * ox * .013), drop = -z - d > 6 ? -((-z - d - 6) ** 2) * .07 : 0; return bank + rise + drop + n * clamp((o - 1) / 6, 0, z < -d ? .5 : 1.2); }
  // Alanın biçimine göre kurulanlar: yer, çit, ağaçlar, kayalar, gölge alanı, kamera açısı.
  build(P, W, H, touch, mode) {
    const key = [W, H, P.w | 0, P.h | 0, touch, mode].join(); if (key === this.key) return; this.key = key; this.P = P; const w = this.w = P.w / P.r, d = this.d = P.h / P.r; this.calm = mode === 'sakin'; this.W = W; this.H = H; this.u.size.value.set(w, d); this.eye = null;
    this.soil();
    this.tx.globalCompositeOperation = 'source-over'; this.tx.fillStyle = '#000'; this.tx.fillRect(0, 0, 512, 512); this.last = null; this.mark.needsUpdate = true;
    this.frame(W, H, touch); this.place(0); this.near = touch ? 1 : clamp(1 + this.ground_(W / 2, H - Math.min(W, H) * .45).z / d, .3, 1); this.forest(); this.fence();
  }
  soil() {
    const { w, d } = this;
    const GX = 150, GZ = 110, g = new PlaneGeometry(w + 110, d + 74, GX, GZ).rotateX(-Math.PI / 2).translate(0, 0, -d / 2 - 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, this.land(p.getX(i), p.getZ(i))); g.computeVertexNormals(); this.ground.geometry.dispose(); this.ground.geometry = g;
    const S = this.sun, R = Math.hypot(w, d) / 2 + 5; S.target.position.set(0, 0, -d / 2); S.position.copy(S.target.position).addScaledVector(SUN, 80); Object.assign(S.shadow.camera, { left: -R, right: R, top: R * .72, bottom: -R * .72, near: 10, far: 170 }); S.shadow.camera.updateProjectionMatrix();
  }
  // Kamera: alanın yakın kenarı ekranın altına, uzak kenarı yazıların altına gelir. Yakın kenardan ne kadarının göründüğü eğimi belirler.
  frame(W, H, touch) {
    const { w, d, P } = this, asp = W / H, fov = W > H ? 46 : 60, TAN = this.tan = Math.tan(fov * Math.PI / 360), bot = touch ? .95 : .93, nN = 1 - 2 * bot, nF = 1 - 2 * clamp(P.y / H + (W > H ? .05 : .01), .3, .5), show = w / (W > H ? 1.7 : 1.36); let lo = .2, hi = 1.35;
    const fit = p => { const aF = p - Math.atan(nF * TAN), aN = p - Math.atan(nN * TAN); if (aF <= .03) return null; const h = d / (1 / Math.tan(aF) - 1 / Math.tan(Math.min(aN, 1.565))), dN = h / Math.tan(Math.min(aN, 1.565)), depth = dN * Math.cos(p) + h * Math.sin(p); return { p, h, dN, half: depth * TAN * asp }; };
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, f = fit(m); if (!f || f.half * 2 < show) lo = m; else hi = m; } this.f = fit(hi); this.cam.aspect = asp; this.cam.fov = fov; this.cam.updateProjectionMatrix(); this.reach = Math.max(0, w / 2 - this.f.half + 1.2);
  }
  place(x, up = 0, roll = 0) { const { p, h, dN } = this.f, c = this.cam; c.position.set(clamp(x, -this.reach, this.reach), h * (1 + up), dN); c.rotation.set(-p, 0, roll, 'YXZ'); c.updateMatrixWorld(); }
  world(o) { return { x: (o.x - this.P.x) / this.P.r - this.w / 2, z: (o.y - this.P.y) / this.P.r - this.d }; }
  see(o, up = 0) { const q = this.world(o), v = new Vector3(q.x, up, q.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  // Kamera oradayken o yer ekranda nereye düşer (düğmelerin altına yiyecek konmasın diye).
  seeFrom(o) { const c = this.cam.position.clone(), q = this.world(o); this.cam.position.x = clamp(q.x * .8, -this.reach, this.reach); this.cam.updateMatrixWorld(); const s = this.see(o); this.cam.position.copy(c); this.cam.updateMatrixWorld(); return s; }
  ground_(X, Y) { const v = new Vector3(X / this.W * 2 - 1, 1 - Y / this.H * 2, .5).unproject(this.cam).sub(this.cam.position).normalize(), c = this.cam.position, k = v.y < -.03 ? -c.y / v.y : 400; return { x: c.x + v.x * k, z: Math.max(-this.d - 60, c.z + v.z * k) }; }
  aim(o) { const q = this.ground_(o.x, o.y); return { x: (q.x + this.w / 2) * this.P.r + this.P.x, y: (q.z + this.d) * this.P.r + this.P.y }; }
  forest() {
    const { w, d } = this, list = [], add = (x, z, h, r, flip) => list.push({ x, z, h, r, flip });
    const n = Math.round((w + 40) / 2.9); for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) { const k = i + row * 57, x = -(w + 40) / 2 + (i + .5 + (hash(k) - .5) * .8) * (w + 40) / n; const gap = Math.abs(x - w * .10) / (w * .24); if (hash(k + 9) < [.45, .25, .15][row] || gap < 1 && (row || hash(k + 4) < .8)) continue; add(x, -d - 3.6 - row * 3.4 - hash(k + 3) * 2, 6.5 + hash(k + 5) * 6 + row * 1.5, TREES[Math.floor(hash(k + 7) * 3)], hash(k + 2) > .5); }
    for (const s of [-1, 1]) for (let i = 0; i < d / 2; i++) { const k = i * 2 + (s > 0) + 300, z = -d + 1.5 + i * 2 + hash(k), out = 4.4 + hash(k + 1) * 10; if (z > -d * .12) continue; add(s * (w / 2 + out), z, 8 + hash(k + 5) * 7, TREES[Math.floor(hash(k + 7) * 3)], hash(k + 2) > .5); }
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, z = -d * (.1 + .1 * i), k = i + 500; add(s * (w / 2 + 3.4 + hash(k)), z, 1.7 + hash(k + 1) * 1.6, ROCKS[i % 2], hash(k + 2) > .5); } for (let i = 0; i < 6; i++) add((hash(i + 600) - .5) * w, -d - 3.1, 1.4 + hash(i + 610), ROCKS[i % 2], i % 3 > 0);
    this.plant(list);
  }
  // Resimler kameraya dönük durur, dibi karın içine biraz gömülür.
  plant(list) {
    this.wood?.geometry.dispose(); if (this.wood) this.s.remove(this.wood); const pos = [], uv = [], nor = [], idx = [];
    const tilt = Math.min(.5, this.f.p * .45), [AW, AH] = ATLAS; list.sort((a, b) => a.z - b.z); for (const { x, z, h, r, flip } of list) { const b = pos.length / 3, W2 = h * r[2] / r[3] / 2, y = this.land(x, z) - h * (r === ROCKS[0] || r === ROCKS[1] ? .1 : .035); for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(x + (u - .5) * 2 * W2, y + v * h * Math.cos(tilt), z - v * h * Math.sin(tilt)); const U = flip ? 1 - u : u; uv.push((r[0] + U * r[2]) / AW, 1 - (r[1] + (1 - v) * r[3]) / AH); nor.push(0, 1, 0); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setIndex(idx);
    this.wood = new Mesh(g, this.leaf ||= new MeshBasicMaterial({ map: this.side, alphaTest: .35, transparent: true, side: DoubleSide, toneMapped: false, color: '#ffffff' })); this.wood.castShadow = true; this.wood.frustumCulled = false; this.wood.renderOrder = 1; this.s.add(this.wood);
  }
  // Çarpmalı sürümlerde alanın sınırı: karlı ahşap çit. Sakin sürümde yalnızca kar yığını vardır.
  fence() {
    if (this.wall) { this.s.remove(this.wall); this.wall.geometry.dispose(); this.cap.geometry.dispose(); this.s.remove(this.cap); this.wall = null; } if (this.calm) return; const { w, d } = this, wood = [], snow = [], post = (x, z, k) => { const h = 1.5 + hash(k) * .2; wood.push(at(new CylinderGeometry(.17, .2, h, 9).rotateZ((hash(k + 1) - .5) * .12), x, h / 2 - .1, z)); snow.push(at(new SphereGeometry(.27, 10, 7).scale(1, .62, 1), x, h - .1, z)); };
    const rail = (x0, z0, x1, z1, k) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0); for (const y of [.55, 1.08]) { const t = (hash(k + y) - .5) * .05; wood.push(at(new BoxGeometry(L * 1.03, .2, .11).rotateZ(t).rotateY(a), (x0 + x1) / 2, y, (z0 + z1) / 2)); snow.push(at(new CapsuleGeometry(.095, L * .94, 4, 8).rotateZ(Math.PI / 2 + t).scale(1, .75, 1.1).rotateY(a), (x0 + x1) / 2, y + .13, (z0 + z1) / 2)); } };
    const X = w / 2 + .35, run = (x0, z0, x1, z1, k) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 3.1); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, p = [x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, x0 + (x1 - x0) * b, z0 + (z1 - z0) * b]; post(p[0], p[1], k + i); rail(...p, k + i); } }; run(-X, .35, -X, -d - .35, 1); run(-X, -d - .35, X, -d - .35, 100); run(X, -d - .35, X, .35, 200); run(X, .35, -X, .35, 300);
    this.wall = new Mesh(mergeGeometries(wood), this.log ||= new MeshStandardMaterial({ map: paint(128, 128, (x, c) => { x.fillStyle = '#7a5231'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 90; i++) { x.fillStyle = i % 2 ? '#4f321c50' : '#a9794a45'; x.fillRect(0, hash(i) * 128, 128, 1 + hash(i + 7) * 3); } }), roughness: .9 })); this.cap = new Mesh(mergeGeometries(snow), this.white ||= new MeshStandardMaterial({ color: '#f1f5fc', roughness: .85 })); for (const m of [this.wall, this.cap]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.s.add(m); }
  }
  backdrop() { this.back = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: this.far, toneMapped: false, depthWrite: false, depthTest: false })); this.back.renderOrder = -9; this.back.frustumCulled = false; this.s.add(this.cam); this.cam.add(this.back); }
  // Küçük robotlar: gövde rengi her birinde ayrı, ötekiler ortak parça.
  minis() {
    const body = mergeGeometries([new SphereGeometry(1, 26, 18).scale(1, .95, .95)]), eye = s => at(new SphereGeometry(.17, 12, 10).scale(.8, 1.25, .35), s * .3, .1, .93), rest = mergeGeometries([tint(new SphereGeometry(1, 20, 12).scale(.76, .54, .42).translate(0, .06, .56), '#0a0918'), ...[-1, 1].flatMap(s => [tint(new CylinderGeometry(.34, .38, .2, 20).rotateZ(-s * Math.PI / 2).translate(s * 1.0, .02, 0), '#f6f7fb'), tint(new CylinderGeometry(.17, .17, .1, 14).rotateZ(-s * Math.PI / 2).translate(s * 1.12, .02, 0), '#19a8b0')]), tint(new CylinderGeometry(.045, .06, .5, 8).translate(0, 1.15, 0), '#7d8096'), tint(new TorusGeometry(.62, .1, 8, 28).rotateX(Math.PI / 2).translate(0, -.74, 0), '#e9ecf4')]), glow = mergeGeometries([eye(-1), eye(1), at(new SphereGeometry(.17, 14, 10), 0, 1.46, 0), new TorusGeometry(.17, .035, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, -.12, .97), new TorusGeometry(.6, .06, 6, 28).rotateX(Math.PI / 2).translate(0, -.88, 0)]);
    const mk = (g, m, shade) => { const o = new InstancedMesh(g, m, MAX); o.instanceMatrix.setUsage(DynamicDrawUsage); o.castShadow = shade; o.receiveShadow = shade; o.frustumCulled = false; this.s.add(o); return o; };
    this.body = mk(body, new MeshPhysicalMaterial({ roughness: .24, clearcoat: 1, clearcoatRoughness: .05 }), true); this.rest = mk(rest, new MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: .1 }), true); this.glow = mk(glow, new MeshBasicMaterial({ color: '#7bf6ff', toneMapped: false }), false); this.wire = mk(new CylinderGeometry(.13, .13, 1, 8).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: '#10a7b8', emissive: '#19cfe6', emissiveIntensity: .8, roughness: .4 }), true); this.tones = MINIS.map(c => new Color(c));
  }
  crates() {
    const T = paint(256, 256, x => { for (let i = 0; i < 4; i++) { x.fillStyle = ['#a8733f', '#b98350', '#9c6836', '#b07a45'][i]; x.fillRect(0, i * 64, 256, 64); for (let k = 0; k < 26; k++) { x.fillStyle = k % 2 ? '#6d421f38' : '#e0b07a30'; x.fillRect(0, i * 64 + hash(k + i * 40) * 62, 256, 1 + hash(k + 9) * 2.4); } x.fillStyle = '#3e2410'; x.fillRect(0, i * 64, 256, 3); } x.fillStyle = '#8a5a2e'; for (const [a, b, c, d] of [[0, 0, 256, 30], [0, 226, 256, 30], [0, 0, 30, 256], [226, 0, 30, 256]]) x.fillRect(a, b, c, d); x.strokeStyle = '#3e241090'; x.lineWidth = 3; x.strokeRect(30, 30, 196, 196); x.save(); x.beginPath(); x.rect(31, 31, 194, 194); x.clip(); x.lineWidth = 30; x.strokeStyle = '#8a5a2e'; x.beginPath(); x.moveTo(30, 226); x.lineTo(226, 30); x.stroke(); x.restore(); x.fillStyle = '#2b2a30'; for (const a of [15, 241]) for (const b of [15, 241]) { x.beginPath(); x.arc(a, b, 4, 0, TAU); x.fill(); } });
    const cap = new BoxGeometry(1.1, .24, 1.1, 14, 4, 14), p = cap.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = Math.max(Math.abs(x), Math.abs(z)) / .55; if (y > 0) p.setY(i, y * (1.25 - .75 * e ** 5) + .05 * Math.sin(x * 7 + 1) * Math.sin(z * 6)); else p.setY(i, y - (e > .9 ? .10 * (.6 + .6 * Math.sin(x * 11 + z * 9)) : 0)); } cap.computeVertexNormals();
    this.box = Array.from({ length: 6 }, () => { const g = new Group(), a = new Mesh(new BoxGeometry(1, 1, 1), this.plank ||= new MeshStandardMaterial({ map: T, roughness: .85 })), b = new Mesh(cap, this.white ||= new MeshStandardMaterial({ color: '#f1f5fc', roughness: .85 })); a.position.y = .5; b.position.y = 1.05; a.castShadow = b.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); g.visible = false; this.s.add(g); return g; });
  }
  rings() { const g = new RingGeometry(.78, 1, 48).rotateX(-Math.PI / 2); this.ring = new InstancedMesh(g, new MeshBasicMaterial({ transparent: true, opacity: .85, depthWrite: false, toneMapped: false }), 14); this.ring.setColorAt(0, new Color()); this.ring.frustumCulled = false; this.ring.renderOrder = 0; this.s.add(this.ring); }
  // Savrulan kar
  dust() {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(PUFFS * 3), 3)); g.setAttribute('k', new BufferAttribute(new Float32Array(PUFFS * 2), 2)); this.spray = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { H: { value: 700 }, lo: { value: new Color(.80, .87, .97) }, hi: { value: new Color(1, 1, 1) } }, vertexShader: 'attribute vec2 k; varying float a; uniform float H; void main(){ a=k.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=k.x*H/-p.z; }', fragmentShader: 'varying float a; uniform vec3 lo,hi; void main(){ vec2 p=gl_PointCoord*2.-1.; float d=dot(p,p); if(d>1.) discard; gl_FragColor=vec4(mix(lo,hi,clamp(.6-p.x*.4-p.y*.5,0.,1.)),(1.-d)*a); }' })); this.spray.frustumCulled = false; this.spray.renderOrder = 3; this.s.add(this.spray);
  }
  blow(x, y, z, n, power, dx = 0, dz = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (.35 + Math.random() * .65); this.puffs[this.puff = (this.puff + 1) % PUFFS] = { x: x + Math.cos(a) * .5, y, z: z + Math.sin(a) * .5, vx: Math.cos(a) * v + dx, vy: (.7 + Math.random()) * v, vz: Math.sin(a) * v * .8 + dz, age: 0, life: .5 + Math.random() * .6, s: .5 + Math.random() * .8 }; } }
  flakes() {
    const n = 260, p = new Float32Array(n * 3), k = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([hash(i), hash(i + 400), hash(i + 900)], i * 3); k[i] = hash(i + 77); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('k', new BufferAttribute(k, 1)); this.fall = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, H: { value: 700 }, box: { value: new Vector3(60, 24, 40) }, c: { value: new Vector3() } }, vertexShader: 'attribute float k; uniform float t,H; uniform vec3 box,c; varying float a; void main(){ vec3 q=fract(position+vec3(sin(t*.5+k*40.)*.012+t*.012,-t*(.05+k*.05),0.)-c/box); vec4 p=viewMatrix*vec4((q-.5)*box+c,1.); a=smoothstep(3.,9.,-p.z)*.85; gl_Position=projectionMatrix*p; gl_PointSize=max(1.5,(.10+k*.13)*H/-p.z); }', fragmentShader: 'varying float a; void main(){ vec2 p=gl_PointCoord*2.-1.; float d=dot(p,p); if(d>1.) discard; gl_FragColor=vec4(1.,1.,1.,(1.-d)*a); }' })); this.fall.frustumCulled = false; this.fall.renderOrder = 4; this.s.add(this.fall);
  }
  size(W, H) { const k = Math.min(1, 1500 / Math.max(W, H)) * this.scale, w = Math.round(W * k), h = Math.round(H * k), c = this.r.domElement; if (c.width !== w || c.height !== h) { this.r.setPixelRatio(1); this.r.setSize(w, h, false); } this.spray.material.uniforms.H.value = this.fall.material.uniforms.H.value = h / this.tan; }
  put(m, i, x, y, z, yaw, s, sy = s, pitch = 0, roll = 0) { const o = this.o; o.position.set(x, y, z); o.rotation.set(pitch, yaw, roll, 'YXZ'); o.scale.set(s, sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }

  // Yavaş cihazda önce çözünürlük, sonra gölge küçülür, sonra gölge kapanır. Bunlar da yetmezse (saniyede on kareden az) weak olur ve oyun düz çizime geçer.
  adapt(dt) {
    if (dt > (this.lag || .036)) this.slow += Math.min(4, dt / .04); else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45) { this.slow = 0; if (this.scale > .6) this.scale -= .14; else if (this.sun.shadow.mapSize.x > 1024) { this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } else if (this.sun.castShadow) this.sun.castShadow = false; else if (this.scale > .4) this.scale -= .1; else if (dt > .1) this.weak = true; }
  }
  // Maskotun duruşu: yönü, yatışı, zıplayışı ve yüzü.
  drive(h, S, U, t, dt, hurt) {
    const H = this.head, k = 1 - Math.exp(-dt * 9), v = hurt || S.end ? 0 : S.v / U, busy = S.go && v > .02;
    // Robot gittiği yöne döner, dönüşte bütün gövdesiyle yatar; beklerken oyuncuya bakar.
    const to = busy ? Math.atan2(Math.cos(S.ang), Math.sin(S.ang)) : 0, dy = turn(to - H.yaw), was = H.yaw; H.yaw = turn(H.yaw + dy * (1 - Math.exp(-dt * (busy ? 14 : 5)))); const spin = dt ? turn(H.yaw - was) / dt : 0; H.roll += (clamp(-spin * .16, -.5, .5) - H.roll) * k; H.v += (v - H.v) * k; const jump = S.end ? Math.abs(Math.sin(t * 7)) * 1.6 : S.happy < .45 ? Math.sin(S.happy / .45 * Math.PI) * .9 : 0, spinOut = hurt ? S.t * 9 * Math.exp(-S.t * 2.2) : 0;
    const f = clamp(H.v / .35, 0, 1.3), sw = Math.sin(t * 6), hop = Math.sin(t * 3.1) * .1; this.bot.sway(t, f); this.bot.set(pose({ x: h.x, y: 1.72 + hop + jump * 1.1 - (hurt ? .35 : 0), z: h.z, yaw: H.yaw + spinOut, pitch: f * .34 + (hurt ? Math.sin(S.t * 24) * .12 : 0), roll: H.roll + (hurt ? Math.sin(S.t * 19) * .22 * Math.exp(-S.t) : 0), s: 1.16, hp: -f * .22, hy: clamp(dy, -.6, .6) * .7, hr: -H.roll * .45, face: hurt ? 'uzgun' : S.end || S.happy < .8 ? 'sevinc' : busy ? 'kararli' : 'mutlu', R: S.end || jump ? [-.95, .35, .25] : busy ? [-.86, -.5 + sw * .05, -.42 * f + .1] : [-.92, .12 + .1 * Math.sin(t * 7), .3], L: S.end || jump ? [.95, .35, .25] : busy ? [.86, -.5 - sw * .05, -.42 * f + .1] : [.84, -.72, .22] }), t, { vx: -spin * .05, blink: t % 3.7 < .13 ? 1 : 0 });
    return { busy, f, spin, jump };
  }
  // g: oyun, cars: kuyruktaki robotların düz alandaki yerleri. Çizilmiş tuvali döndürür.
  render({ g, S, cars, t, dt, hurt }) {
    this.adapt(dt);
    this.size(this.W, this.H); const h = this.world(S.head), H = this.head, { busy, f, spin, jump } = this.drive(h, S, g.U, t, dt, hurt);
    // Küçük robotlar: karda yuvarlanır gibi iner çıkar, önündekine bakar, dönüşte yatar.
    let n = 0, was_ = h; const mini = (x, y, z, yaw, s, c, sq = 1, roll = 0, pitch = 0) => { if (n >= MAX) return; for (const m of [this.body, this.rest, this.glow]) this.put(m, n, x, y, z, yaw, s, s * sq, pitch, roll); this.body.setColorAt(n++, this.tones[c]); };
    cars.forEach((c, i) => { const q = this.world(c), yaw = Math.atan2(was_.x - q.x, was_.z - q.z), wave = Math.sin(t * 9 - i * .9), up = S.end ? Math.abs(Math.sin(S.end * 7 - i * .45)) * 1.5 : busy ? Math.max(0, wave) * .22 : 0, sq = 1 + (busy ? wave * .055 : 0), pop = S.happy < .06 * (i + 3) && S.happy > .06 * i ? 1.22 : 1; mini(q.x, .98 + up, q.z, S.end ? 0 : yaw, pop * .98, S.cars[i], sq, hurt ? Math.sin(S.t * 30 + i) * .25 * Math.exp(-S.t * 1.5) : 0, busy ? .12 : 0); const o = this.o, dx = was_.x - q.x, dz = was_.z - q.z; o.position.set((q.x + was_.x) / 2, .62 + up * .5, (q.z + was_.z) / 2); o.rotation.set(0, Math.atan2(dx, dz), 0); const far = Math.hypot(dx, dz); o.scale.set(far > 5 ? 0 : 1, far > 5 ? 0 : 1, far); o.updateMatrix(); this.wire.setMatrixAt(i, o.matrix); was_ = q; }); this.wire.count = cars.length;
    let rings = 0; const ring = (x, z, s, c) => { this.put(this.ring, rings, x, .07, z, 0, s, 1); this.ring.setColorAt(rings++, (this.tint ||= new Color()).set(c)); };
    for (const q of S.food) { const p = this.world(g.snakeAt(q)), grow = ease(Math.min(1, q.age * 3)), hop_ = Math.abs(Math.sin(t * 3.4 + q.c)), look = Math.atan2(h.x - p.x, h.z - p.z), front = clamp(look, -.9, .9); mini(p.x, 1 + hop_ * .75, p.z, front, 1.12 * grow, q.c, .93 + hop_ * .1, Math.sin(t * 5 + q.c) * .12); ring(p.x, p.z, 1.55 + .18 * Math.sin(t * 5), MINIS[q.c]); }
    for (const m of [this.body, this.rest, this.glow, this.wire]) { m.count = m === this.wire ? cars.length : n; m.instanceMatrix.needsUpdate = true; } if (this.body.instanceColor) this.body.instanceColor.needsUpdate = true;
    this.star.visible = !!S.star && (S.star.left > 2.5 || Math.sin(t * 16) > -.3); if (S.star) { const p = this.world(g.snakeAt(S.star)); this.star.position.set(p.x, 2.1 + Math.sin(t * 3) * .25, p.z); this.star.rotation.set(-.35, Math.sin(t * 2.2) * .75, Math.sin(t * 1.7) * .12); ring(p.x, p.z, 2 + .2 * Math.sin(t * 6), '#ffb400'); }
    // Yeni kutu önce kırmızı halkayla yerini belli eder, sonra gökten iner.
    this.box.forEach((b, i) => { const c = S.crates[i]; b.visible = !!c && c.age > 1.45; if (!c) return; const p = this.world(g.snakeAt(c)), z = g.snakePlace().box / this.P.r, fall = clamp((2 - c.age) / .5, 0, 1); b.position.set(p.x, fall * fall * 16, p.z); b.scale.set(z, z * .92, z); b.rotation.y = hurt && S.why === 5 ? Math.sin(S.t * 40) * .05 : 0; if (c.age < 2) { ring(p.x, p.z, z * (.78 + .08 * Math.sin(t * 12)), '#ff5a4a'); b.userData.down = false; } else if (!b.userData.down) { b.userData.down = true; if (c.age < 2.3) this.blow(p.x, .3, p.z, 22, 5); } });
    if (S.aim && !S.aim.key && !S.end && !hurt) { const p = this.world(S.aim); ring(p.x, p.z, 1.15 + .12 * Math.sin(t * 8), '#ffcb2e'); ring(p.x, p.z, .55, '#ff8a1c'); } this.ring.count = rings; this.ring.instanceMatrix.needsUpdate = true; this.ring.instanceColor.needsUpdate = true;
    // Yolculukta bölümün kendi ışığı ve engelleri, çarpmalı öbür sürümlerde konvoy uzadıkça akşam olur.
    const tour = this.tour ||= new Tour(this); tour.shine(S.trip ? S.trip.sky : g.mode?.id === 'sakin' ? 0 : Math.min(3, S.got / 10 | 0), dt); if (S.trip) tour.show(g, S, h, t, dt); else tour.hide();
    this.tracks(h, cars, dt, busy); this.dusty(h, S, H, dt, busy, f, spin, hurt, jump);
    // Kamera robotu yandan izler, dönüşe hafifçe yatar.
    const want = h.x * .8; this.eye = this.eye == null ? want : this.eye + (want - this.eye) * (1 - Math.exp(-dt * 2.6)); this.lean += (clamp(-spin * .006, -.02, .02) - this.lean) * (1 - Math.exp(-dt * 3)); this.place(this.eye, .012 * Math.sin(t * .5) + (hurt ? .02 * Math.sin(S.t * 38) * Math.exp(-S.t * 4) : 0), this.lean);
    const D = 700, hh = D * this.tan, hw = hh * this.W / this.H, bh = Math.max(hw * 2.3 * 660 / 2048, hh * 1.25), bw = bh * 2048 / 660; this.back.scale.set(bw, bh, 1); this.back.position.set(-(bw / 2 - hw) * .8 * (this.reach ? this.cam.position.x / this.reach : 0), hh * 1.01 - bh / 2 + bh * .24, -D); tour.sky(D, hw, hh, this.H);
    this.fall.material.uniforms.t.value = t; this.fall.material.uniforms.c.value.set(this.cam.position.x, this.f.h * .45, -this.d * .4); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // İz: robotun ve kuyruğun geçtiği yer karda oyuk kalır, yağan kar onu yavaşça kapatır.
  tracks(h, cars, dt, busy) {
    const x = this.tx, X = q => (q.x / this.w + .5) * 512, Y = q => (q.z / this.d + 1) * 512, l = this.last; this.fade = (this.fade || 0) + dt; let dirty = false; if (this.fade > .5) { this.fade = 0; x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(0,0,0,.02)'; x.fillRect(0, 0, 512, 512); dirty = true; }
    if (l && Math.hypot(h.x - l.x, h.z - l.z) > 6) this.last = { ...h }; else if (!l) this.last = { ...h }; else if (busy && Math.hypot(h.x - l.x, h.z - l.z) > .35) { x.save(); x.scale(512 / this.w, 512 / this.d); x.lineCap = 'round'; x.globalCompositeOperation = 'lighten'; for (const [w, c] of [[2.1, '#3a3a3a'], [1.7, '#7d7d7d'], [1.25, '#c4c4c4'], [.8, '#eee']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(l.x + this.w / 2, l.z + this.d); x.lineTo(h.x + this.w / 2, h.z + this.d); x.stroke(); } x.restore(); this.last = { ...h }; dirty = true; } if (dirty) this.mark.needsUpdate = true;
  }
  dusty(h, S, H, dt, busy, f, spin, hurt, jump) {
    if (busy) { this.due = (this.due || 0) + dt * (10 + 26 * f + Math.abs(spin) * 14); while (this.due > 1) { this.due--; const s = Math.sin(H.yaw), c = Math.cos(H.yaw); this.blow(h.x - s * .7, .15, h.z - c * .7, 1, 1.5 + Math.abs(spin) * .5, -s * 2.4 * f, -c * 2.4 * f); } } if (hurt && this.hit !== S) { this.hit = S; this.blow(h.x, .3, h.z, 40, 6); } if (!hurt) this.hit = null; if (jump < .1 && this.up) this.blow(h.x, .2, h.z, 14, 3); this.up = jump > .3 || this.up && jump >= .1;
    const p = this.spray.geometry.attributes.position, k = this.spray.geometry.attributes.k; this.puffs.forEach((q, i) => { q.age += dt; const u = q.age / q.life; if (u >= 1) { k.setXY(i, 0, 0); return; } q.x += q.vx * dt; q.y = Math.max(.05, q.y + q.vy * dt); q.z += q.vz * dt; q.vy -= 6 * dt; q.vx *= 1 - dt * 1.6; q.vz *= 1 - dt * 1.6; p.setXYZ(i, q.x, q.y, q.z); k.setXY(i, q.s * (.35 + u * .9), (1 - u) * .8); }); p.needsUpdate = k.needsUpdate = true;
  }
  sleep() { this.key = null; this.last = null; }
}
