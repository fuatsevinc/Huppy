// Renk hafızası'nın üç boyutlu sahnesi: ay ışığında bir gölet, ışıyarak açılan dört nilüfer, yüzen yapraklar, ateş böcekleri ve yanan çiçeğe dönen maskot.
// Kurallar lotus.js'te ekran noktalarıyla kalır; her çiçek kendi noktasına oturur. Işık, gölge ve ekran-dünya çevirisi chess3d.js'teki bahçeden gelir.
import { AdditiveBlending, BackSide, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HemisphereLight, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, Vector4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden } from './chess3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { paint } from './snake3d.js';
const TAU = Math.PI * 2, FLAT = -Math.PI / 2, WIDE = 12, PITCH = .86, FLIES = 46, SPARKS = 72, WAVES = 6, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// Her çiçeğin taç yaprağı: kökte açık, uçta koyu. glow: suya ve havaya vuran ışığı.
const DYES = [['#ffd9d2', '#ff1f45', '#ff3352'], ['#cfe9ff', '#0f5bff', '#2f86ff'], ['#fff6c4', '#ffb400', '#ffc928'], ['#e6ffd0', '#0fae3c', '#2fe066']];
const RINGS = [[10, 1.34, .10, 1.16], [9, 1.16, .40, 1.28], [7, .90, .78, 1.38], [5, .62, 1.08, 1.46]];   // kaç yaprak, boyu, açıkken ve kapalıyken kalkış açısı
export async function open() { return new Pond(); }

const soft = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffffffa0'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new CanvasTexture(c); };
// Taç yaprağı: kayık gibi çukur, ucu sivri ve hafif içe kıvrık. Kökü başlangıç noktasında, boyu z yönünde.
function petal(a, b) {
  const g = new PlaneGeometry(2, 1, 10, 14), P = g.attributes.position, C = [], p = new Color(a), q = new Color(b), c = new Color(); for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i) + .5, w = .30 * Math.sin(Math.PI * Math.min(.999, .10 + .90 * v ** .82)) ** .8 * (v > .995 ? .02 : 1); P.setXYZ(i, u * w, u * u * w * .62 + .20 * v * v - .05 * Math.sin(v * Math.PI), v); c.copy(p).lerp(q, clamp((v - .05) * 1.25 + Math.abs(u) * .18 - .10 * Math.cos(u * 14), 0, 1)); C.push(c.r, c.g, c.b); }
  g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
// Nilüfer yaprağı: bir yanı yarık, kenarı hafif kalkık daire.
export function pad() {
  const g = new BufferGeometry(), pos = [], uv = [], idx = [], R = [0, .35, .7, .9, 1], N = 57; for (const r of R) for (let i = 0; i < N; i++) { const a = .16 + (TAU - .32) * i / (N - 1), k = r * (1 + .025 * Math.sin(a * 7)); pos.push(Math.cos(a) * k, r > .85 ? (r - .85) * .55 + .012 * Math.sin(a * 9) : 0, Math.sin(a) * k); uv.push(.5 + Math.cos(a) * r * .5, .5 + Math.sin(a) * r * .5); }
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i; idx.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); } g.setIndex(idx); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
export const leafArt = () => paint(512, 512, x => {
  const g = x.createRadialGradient(256, 256, 10, 256, 256, 256); g.addColorStop(0, '#a5d66a'); g.addColorStop(.25, '#4f9a45'); g.addColorStop(.86, '#256b3a'); g.addColorStop(1, '#7c5a3c'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.translate(256, 256); x.lineCap = 'round';
  for (let i = 0; i < 22; i++) { x.save(); x.rotate(i / 22 * TAU + .14); x.strokeStyle = '#b9e68a90'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(0, 0); x.lineTo(172, 0); x.lineTo(240, 22); x.moveTo(172, 0); x.lineTo(240, -22); x.stroke(); x.restore(); }
  for (let i = 0; i < 500; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 9)) * 250, q = 2 + hash(i + 4) * 9; x.fillStyle = hash(i + 2) > .5 ? '#0f3f2414' : '#d6ffa312'; x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, q, 0, TAU); x.fill(); }
});

export class Pond extends Garden {
  light() {
    // Islak yaprakta ve maskotta görünen gece göğü: mor ufuk, tepede ay.
    this.twigs = []; const e = new Scene(); e.add(new Mesh(new SphereGeometry(50, 32, 20), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=mix(vec3(.03,.10,.14),mix(vec3(.46,.30,.66),vec3(.10,.16,.46),smoothstep(0.,.55,d.y)),smoothstep(-.1,.08,d.y)); float s=dot(d,normalize(vec3(-.45,.70,-.42))); c+=vec3(.86,.93,1.)*(smoothstep(.975,.985,s)*14.+.7*pow(max(s,0.),12.)); gl_FragColor=vec4(c,1.); }' })));
    const p = new PMREMGenerator(this.r); this.s.environment = p.fromScene(e, .02).texture; this.s.environmentIntensity = .95; p.dispose();
    const k = this.sun = new DirectionalLight('#cfe0ff', 2.1), q = k.shadow.camera; k.position.set(-14, 26, 6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0005; k.shadow.normalBias = .03; k.shadow.radius = 4; q.left = q.bottom = -15; q.right = q.top = 15; q.near = 4; q.far = 60; this.s.add(k, k.target, new HemisphereLight('#aebcff', '#2c5a58', 1.1));
  }
  table() {
    this.pond = true; const v = () => Array.from({ length: 4 }, () => new Vector4()); this.sea = { t: { value: 0 }, at: { value: v() }, tint: { value: DYES.map(d => new Color(d[2])) }, waves: { value: Array.from({ length: WAVES }, () => new Vector4(0, 0, 99, 0)) } };
    const o = this.top = new Mesh(new PlaneGeometry(220, 220).rotateX(FLAT), new ShaderMaterial({ uniforms: this.sea, vertexShader: 'varying vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 p; uniform float t; uniform vec4 at[4]; uniform vec3 tint[4]; uniform vec4 waves[${WAVES}];
      float h1(vec2 q){ q=fract(q*vec2(123.34,456.21)); q+=dot(q,q+45.32); return fract(q.x*q.y); } float vn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
      float hi(vec2 q){ float a=vn(q*.8+vec2(t*.10,t*.07))*.6+vn(q*2.1-vec2(t*.16,-t*.10))*.28+vn(q*5.+vec2(t*.3,t*.2))*.07; for(int i=0;i<${WAVES};i++){ vec4 w=waves[i]; float d=distance(q,w.xy), e=d-w.z*2.6; a+=sin(e*7.)*exp(-e*e*2.2)*exp(-w.z*1.3)*w.w*.34; } return a; }
      void main(){ vec2 q=p.xz; float e=.07, a=hi(q); vec3 n=normalize(vec3((a-hi(q+vec2(e,0.)))/e*.17,1.,(a-hi(q+vec2(0.,e)))/e*.17)), v=normalize(cameraPosition-p), r=reflect(-v,n); r.y=abs(r.y); float f=.05+.95*pow(1.-max(dot(n,v),0.),4.);
        vec3 deep=mix(vec3(.010,.085,.125),vec3(.020,.17,.20),vn(q*.35+3.)), sky=mix(vec3(.42,.30,.68),vec3(.10,.17,.50),smoothstep(.15,.9,r.y)); vec3 c=deep+sky*(f*1.5+.13);
        float m=dot(r,normalize(vec3(-.30,.80,-.42))); c+=vec3(.80,.90,1.)*(pow(max(m,0.),160.)*.4+pow(max(m,0.),14.)*.16);
        vec2 s=floor(q*1.6+n.xz*1.2); float st=h1(s+7.), tw=.5+.5*sin(t*1.7+st*40.); c+=vec3(.8,.9,1.)*step(.955,st)*smoothstep(.16,.0,length(fract(q*1.6+n.xz*1.2)-.5))*tw*.55;
        for(int i=0;i<4;i++){ vec2 d=q-at[i].xy+n.xz*1.5; float k=at[i].z; float g=exp(-dot(d,d)/(k*k*2.3)), l=exp(-dot(d*vec2(1.6,.55),d*vec2(1.6,.55))/(k*k*2.6)); c+=tint[i]*(g*(.16+at[i].w*.85)+l*(.05+at[i].w*.35)); }
        gl_FragColor=vec4(pow(c,vec3(.80)),1.); }` })); o.position.y = -.06; o.frustumCulled = false; this.s.add(o);
  }
  board() {
    const d = this.d = new Object3D(), leaf = this.leaf = new MeshPhysicalMaterial({ map: leafArt(), roughness: .34, clearcoat: .8, clearcoatRoughness: .22, side: DoubleSide }), shape = pad(); this.lawn = new InstancedMesh(shape, leaf, 34); this.lawn.castShadow = this.lawn.receiveShadow = true; this.lawn.frustumCulled = false; this.s.add(this.lawn);
    // Kıyı: saz yaprakları ve kahverengi başlı kamışlar.
    const blades = Array.from({ length: 7 }, (_, i) => { const g = new PlaneGeometry(.10, 3, 1, 6).translate(0, 1.5, 0), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const y = P.getY(k) / 3; P.setX(k, P.getX(k) * (1 - y * .9)); P.setZ(k, y * y * (.35 + hash(i) * .6)); } g.computeVertexNormals(); return g.scale(1, .7 + hash(i + 3) * .5, 1).rotateY(i * 2.3).translate(Math.cos(i * 2.3) * .16, 0, Math.sin(i * 2.3) * .16); });
    this.reeds = new InstancedMesh(mergeGeometries(blades), new MeshStandardMaterial({ color: '#3f8f56', roughness: .7, side: DoubleSide }), 60); const cat = mergeGeometries([new CylinderGeometry(.022, .03, 3, 6).translate(0, 1.5, 0), new CapsuleGeometry(.10, .5, 6, 12).translate(0, 2.85, 0)]); this.cats = new InstancedMesh(cat, new MeshStandardMaterial({ color: '#7a4a2b', roughness: .8 }), 26); for (const o of [this.reeds, this.cats]) { o.frustumCulled = false; o.castShadow = true; this.s.add(o); }
  }
  men() {
    const glow = this.glow = soft(), add = (g, m, p) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, light = o => new MeshBasicMaterial({ map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false, ...o });
    const core = new LatheGeometry([[.001, 0], [.12, .02], [.20, .14], [.25, .27], [.22, .32], [.001, .34]].map(q => new Vector2(...q)), 28), threads = mergeGeometries(Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = .22 + (i % 3) * .05; return new CapsuleGeometry(.018, .22 + (i % 4) * .03, 3, 6).translate(0, .16, 0).rotateX(.35 + (i % 3) * .16).rotateY(a).translate(Math.sin(a) * r, .05, Math.cos(a) * r); }));
    this.buds = DYES.map(([a, b, c], i) => {
      const root = new Group(), g = petal(a, b), skin = new MeshPhysicalMaterial({ vertexColors: true, roughness: .42, sheen: .7, sheenColor: new Color(a), sheenRoughness: .4, clearcoat: .25, side: DoubleSide, emissive: b, emissiveIntensity: .3 }), n = RINGS.reduce((s, r) => s + r[0], 0), leaves = new InstancedMesh(g, skin, n); leaves.castShadow = leaves.receiveShadow = true; leaves.frustumCulled = false; root.add(leaves);
      const heart = new MeshPhysicalMaterial({ color: '#ffd65a', roughness: .4, emissive: '#ffb52e', emissiveIntensity: .5 }), stem = new MeshStandardMaterial({ color: '#fff0a8', roughness: .5, emissive: '#ffc94a', emissiveIntensity: .5 }); add(core, heart, root); add(threads, stem, root);
      const halo = new Mesh(new PlaneGeometry(1, 1), light({ color: c, opacity: 0 })), spot = new Mesh(new PlaneGeometry(1, 1), light({ color: '#fff3c8', opacity: 0 })); halo.renderOrder = 3; spot.renderOrder = 4; this.s.add(root, halo, spot); return { root, leaves, skin, heart, stem, halo, spot, open: .3, was: 0, i };
    });
    this.lamp = new PointLight('#ffffff', 0, 9, 1.3); this.s.add(this.lamp);
    const dot = new PlaneGeometry(1, 1); this.flies = new InstancedMesh(dot, light({ color: '#ffffff' }), FLIES + SPARKS); this.flies.frustumCulled = false; this.flies.renderOrder = 5; for (let i = 0; i < FLIES + SPARKS; i++) this.flies.setColorAt(i, new Color('#e9ff8a')); this.s.add(this.flies); this.sparks = Array.from({ length: SPARKS }, () => ({ age: 9 })); this.next = 0; this.wave = 0;
  }
  seat(P, W, H, U, cam) {
    const key = [W, H, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; if (!this.man) { this.s.remove(this.bot.root); this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root); this.s.add(this.lean); this.man.move(POSES.dur); this.look = 0; }
    const c = this.cam, D = H / U * WIDE / (2 * Math.tan(c.fov * Math.PI / 360)); this.focus = H / (2 * Math.tan(c.fov * Math.PI / 360)); c.aspect = W / H; c.near = Math.max(1, D - 22); c.far = D + 60; c.clearViewOffset(); c.position.set(0, Math.sin(PITCH) * D, Math.cos(PITCH) * D); c.rotation.set(-PITCH, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.cam3 = cam; for (const o of [this.top, this.reeds, this.cats]) o.visible = !cam; const d = this.d, wide = W > H, put = (o, i, x, y, z, s, ry = 0, rx = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, rz); d.scale.setScalar(s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); };
    P.forEach((p, i) => { const q = this.aim(p.x, p.y), S = this.buds[i]; S.k = p.r / this.px(S.root.position.set(q.x, 0, q.z)) * .98; S.root.position.z = q.z += S.k * .52; S.root.scale.setScalar(S.k); this.sea.at.value[i].set(q.x, q.z, S.k, 0); });
    // Yapraklar: önce her çiçeğin altında ikişer, sonra robotunki, kalanı boş suya dağılır.
    const home = this.aim(W / 2, H * (wide ? .56 : .32)); this.home = { x: home.x, z: home.z, k: U * (wide ? .34 : .25) / this.px(new Vector3(home.x, 0, home.z)) / TALL }; this.lean.visible = !cam && Math.min(innerWidth, innerHeight) >= 330; let n = 0; const taken = [];
    for (const S of this.buds) for (const j of [0, 1]) { const a = S.i * 1.7 + j * 2.6 + .6, r = S.k * .62; put(this.lawn, n++, S.root.position.x + Math.cos(a) * r, -.03 + j * .02, S.root.position.z + Math.sin(a) * r, S.k * (.98 - j * .16), a); taken.push([S.root.position.x, S.root.position.z, S.k * 1.75]); }
    put(this.lawn, n++, home.x, -.02, home.z, this.lean.visible ? this.home.k * 4.6 : .001, 2); taken.push([home.x, home.z, this.home.k * 5]); const word = this.aim(W / 2, H * (wide ? .72 : .54)); taken.push([word.x, word.z, wide ? 1.9 : 2.2]);
    for (let i = 0; n < 34; n++) { let q = null, s = 0; for (let tries = 0; tries < 30 && !q; tries++, i++) { const a = this.aim(hash(i * 1.9 + 3) * W, H * (.02 + hash(i * 3.7 + 1) * 1.05)); s = .32 + hash(i + 60) * .62; if (!taken.some(([x, z, r]) => Math.hypot(a.x - x, a.z - z) < r + s * .75)) q = a; } if (q) taken.push([q.x, q.z, s * 1.02]); put(this.lawn, n, q ? q.x : 0, q && !cam ? -.035 : -9, q ? q.z : 0, q && !cam ? s : .001, hash(n) * TAU); } this.lawn.instanceMatrix.needsUpdate = true;
    // Kıyı ekranın üst kenarındadır; sazlar iki köşede sıklaşır.
    const top = this.aim(W / 2, H * .10).z, half = Math.abs(this.aim(0, 0).x); for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1, u = 1 - hash(i * 2.3) ** 1.6 * .62; put(this.reeds, i, side * half * u, -.1, top - .3 - hash(i + 5) * 1.6, .62 + hash(i + 8) * .5, hash(i) * TAU, 0, -side * .08); } for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1; put(this.cats, i, side * half * (1 - hash(i * 3.1 + 2) ** 1.4 * .5), -.1, top - .2 - hash(i + 15) * 1.4, .62 + hash(i + 4) * .5, 0, 0, -side * (.03 + hash(i) * .12)); } this.reeds.instanceMatrix.needsUpdate = this.cats.instanceMatrix.needsUpdate = true;
    this.air = Array.from({ length: FLIES }, (_, i) => { const a = this.aim(hash(i * 4.1) * W, H * hash(i * 2.7 + 9)); return { x: a.x, z: a.z, y: .5 + hash(i + 31) * 1.8, r: hash(i + 77) * TAU }; });
  }
  px(p) { const v = this.v ||= new Vector3(); v.copy(p).applyMatrix4(this.cam.matrixWorldInverse); return this.focus / -v.z; }
  // Taç yaprakları kapalıyken dik durur, açılınca dıştan içe doğru yatar.
  bloom(S, t) {
    const d = this.d; let n = 0; RINGS.forEach(([m, l, low, high], j) => { const k = clamp(S.open * 1.25 - j * .08, 0, 1), e = k * k * (3 - 2 * k), lift = mix(high, low, e); for (let i = 0; i < m; i++) { const a = (i + j * .5) / m * TAU + S.i * .4; d.position.set(Math.sin(a) * .10, .06 + j * .035, Math.cos(a) * .10); d.rotation.set(-(lift + .035 * Math.sin(t * 1.3 + i * 1.9 + j)), a, 0, 'YXZ'); d.scale.set(l * 1.12, l, l); d.updateMatrix(); S.leaves.setMatrixAt(n++, d.matrix); } }); d.rotation.order = 'XYZ'; S.leaves.instanceMatrix.needsUpdate = true;
  }
  // pads: lotus.js'teki yerler. hint: yardımla parlayan çiçek, yoksa -1.
  render({ pads, hint, joy, oops, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); const h = clamp(dt || 0, 0, .05), d = this.d; this.sea.t.value = t; let lit = null;
    for (const w of this.sea.waves.value) w.z += h;
    pads.forEach((p, i) => {
      const S = this.buds[i], help = i === hint ? .30 + .22 * Math.sin(t * 6) : 0, v = Math.max(p.hit, help), at = S.root.position; if (p.hit > .8 && S.was < .8) { this.sea.waves.value[this.wave++ % WAVES].set(at.x, at.z, 0, 1); for (let j = 0; j < 14; j++) { const a = Math.random() * TAU, r = Math.random() * .7 * S.k; Object.assign(this.sparks[this.next++ % SPARKS], { age: 0, x: at.x + Math.cos(a) * r, y: .5, z: at.z + Math.sin(a) * r, vx: Math.cos(a) * .7, vz: Math.sin(a) * .7, vy: 1.6 + Math.random() * 2.2, c: DYES[i][2], q: .16 + Math.random() * .2 }); } } S.was = p.hit;
      if (p.hit > .05 && (!lit || p.hit > lit.hit)) lit = p; const want = clamp(.50 + v * .9, 0, 1); S.open += (want - S.open) * (1 - Math.exp(-h * (want > S.open ? 16 : 3.2))); this.bloom(S, t); S.root.position.y = .05 * Math.sin(t * 1.1 + i * 2); S.root.rotation.z = .025 * Math.sin(t * .9 + i);
      S.skin.emissiveIntensity = .36 + v * 1.0; S.heart.emissiveIntensity = .6 + v * 2.6; S.stem.emissiveIntensity = .5 + v * 2.2; this.sea.at.value[i].w = v;
      S.halo.position.set(at.x, .5, at.z); S.halo.quaternion.copy(this.cam.quaternion); S.halo.scale.setScalar(S.k * (4.2 + v * 1.4)); S.halo.material.opacity = v * .55; S.spot.position.set(at.x, .7 * S.k, at.z); S.spot.quaternion.copy(this.cam.quaternion); S.spot.scale.setScalar(S.k * 1.5); S.spot.material.opacity = v * .75;
    });
    if (lit) { const at = this.buds[lit.i].root.position; this.lamp.position.set(at.x, 1.8, at.z); this.lamp.color.set(DYES[lit.i][2]); } this.lamp.intensity = lit ? lit.hit * 26 : 0;
    const col = this.col ||= new Color(), face = this.cam.quaternion, dot = (i, x, y, z, s, c) => { d.position.set(x, y, z); d.quaternion.copy(face); d.scale.setScalar(Math.max(.0001, s)); d.updateMatrix(); this.flies.setMatrixAt(i, d.matrix); this.flies.setColorAt(i, col.set(c)); };
    this.air.forEach((f, i) => { const b = Math.max(0, Math.sin(t * 1.6 + f.r * 3)); dot(i, f.x + Math.sin(t * .5 + f.r) * .7, f.y + Math.sin(t * .9 + f.r * 2) * .3, f.z + Math.cos(t * .4 + f.r) * .6, .10 + b * .20, '#dcff7a'); });
    this.sparks.forEach((p, i) => { p.age += h; const on = p.age < 1.2; if (on) { p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; p.vy *= Math.exp(-h * 1.4); } dot(FLIES + i, p.x || 0, on ? p.y : -9, p.z || 0, on ? p.q * (1 - p.age / 1.2) * 2 : 0, p.c || '#fff'); }); this.flies.instanceMatrix.needsUpdate = this.flies.instanceColor.needsUpdate = true; d.rotation.set(0, 0, 0);
    if (this.lean.visible) this.cheer(lit, joy, oops, t, h); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Maskot yanan çiçeği gösterir, doğru bitince zıplar, yanılınca ellerini başına götürür.
  cheer(lit, joy, oops, t, h) {
    const M = this.man, a = this.home, p = structuredClone(joy ? POSES.sevin : POSES.dur), to = lit && this.buds[lit.i].root.position, want = to && !joy ? clamp((to.x - a.x) * .20, -.8, .8) : Math.sin(t * .8) * .2; this.look += (want - this.look) * (1 - Math.exp(-h * 9));
    if (!joy) { p.y += .05 * Math.sin(t * 2.4); p.lean = 4 + 3 * Math.sin(t * 2.4); if (oops) { p.w = [128, 128]; p.lean = -10; } else if (to) { const k = to.x < a.x ? 1 : 0; p.w[k] = to.z < a.z ? 128 : 72; p.e[k] = 8; } } M.move(p, 1 - Math.exp(-h * 14)); M.root.scale.setScalar(a.k); M.neck.rotation.x -= .34; this.lean.position.set(a.x, .03 + (joy ? Math.abs(Math.sin(t * 7)) * .4 : .03 * Math.sin(t * 1.1)), a.z); this.lean.rotation.y = this.look; this.lean.rotation.x = -.16;
    const mind = oops ? 'saskin' : joy ? 'mutlu' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (mind + blink !== this.mood) { this.mood = mind + blink; M.face(mind, blink); }
  }
  sleep() { this.key = null; }
}
