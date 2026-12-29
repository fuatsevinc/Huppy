// Pil labirentinin üç boyutlu bahçesi: şimşir çitler, çakıl yol, çevresinde çimen. Kamera yukarıdan eğik bakar, robotu izler. Işık, maskot, piller ve son renk işi runner3d.js içindeki ortak sahneden gelir.
// Dünya: bir kare 1 birimdir, labirentin ortası (0, 0); x sağa, z kameraya doğru. Döşemeler, dal uçları ve bulut tools/cit/yap.py ile üretilir.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, DoubleSide, Group, InstancedMesh, LinearFilter, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshPhysicalMaterial, Object3D, PlaneGeometry, RepeatWrapping, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { star } from '../../tools/maskot/robot.js';
import { Mountain, raise } from './runner3d.js';
import { POSES, TALL, stride } from './maskot3d.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const HIGH = .74, HALF = .37, MAN = 1.46, FOV = 34, SUN = new Vector3(-.52, .80, .34).normalize(), YAW = [Math.PI, -Math.PI / 2, 0, Math.PI / 2];
export const open = root => raise(root, Garden, ['cit', 'yol', 'cimen', 'dal', 'cicek', 'bulut-dost'], 'cit');
// Bölümlerin saati: sabah, ikindi, akşamüstü, gece.
const HOURS = [
  { sun: '#fff0d2', power: 3.5, air: '#a9ccff', low: '#6f7a4a', fill: 1.9, back: .35, env: .5 },
  { sun: '#ffd49a', power: 3.6, air: '#a8b8f0', low: '#7a6a45', fill: 1.7, back: .35, env: .45 },
  { sun: '#ffbb82', power: 3.4, air: '#b79be0', low: '#6d5148', fill: 1.75, back: .4, env: .45 },
  { sun: '#9fc0ff', power: 1.5, air: '#4a62c4', low: '#23305a', fill: 1.9, back: .6, env: .35 },
];
const COATS = { iz: '#ffd3dc', on: '#d9d2ff', dalgin: '#ffe6bd', utangac: '#c9f3e2' };

class Garden extends Mountain {
  sky() { this.far = new MeshBasicMaterial(); }
  charge() { super.charge(170); }
  build() {
    this.bend.value.set(0, 0); this.fast.value = 0; this.s.fog = null; this.cells.forEach((o, i) => { o.castShadow = !i; }); this.dummy = new Object3D(); this.man.root.scale.setScalar(MAN / TALL); this.wind = { value: 0 }; for (const n of ['cit', 'yol', 'cimen']) { const t = this.tex[n]; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; }
    const S = this.sun.shadow; S.bias = -.0008; S.normalBias = .025; S.radius = 2.4; this.floor(); this.looks(); this.friends(); this.extras();
  }
  // Yer: labirentin içi çakıl, dışı çimen. Çitlerin dibi, tarlası gibi kararır (mask: r çit, g bahçe).
  floor() {
    this.mask = { value: null }; this.area = { value: new Vector3(1, 1, 0) }; const m = new MeshLambertMaterial({ color: '#ffffff' }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { yol: { value: this.tex.yol }, cimen: { value: this.tex.cimen }, mask: this.mask, area: this.area }); s.vertexShader = 'varying vec2 vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vG=position.xz;');
      s.fragmentShader = 'varying vec2 vG; uniform sampler2D yol, cimen, mask; uniform vec3 area;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q=vG/area.xy+.5; vec3 k=texture2D(mask,q).rgb; float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.); k*=in_;
        vec3 A=texture2D(yol,vG*.52).rgb, B=texture2D(yol,vG.yx*.19+.37).rgb, G=texture2D(cimen,vG*.30).rgb, G2=texture2D(cimen,vG.yx*.071+.2).rgb; vec3 path=A*(.62+.52*B.g); path*=mix(vec3(1.),vec3(1.02,.95,.78),1.); vec3 lawn=G*(.55+2.2*G2.g); vec3 leaf=mix(path,G*.7,smoothstep(.34,.62,k.r+(A.r-.5)*.5)*.75);
        diffuseColor.rgb*=mix(lawn,leaf,smoothstep(.45,.55,k.g))*(1.-.62*smoothstep(.12,.95,k.r));`);
    }; const g = new PlaneGeometry(90, 70); g.rotateX(-Math.PI / 2); this.ground = new Mesh(g, m); this.ground.receiveShadow = true; this.s.add(this.ground);
  }
  looks() {
    // Çitin gövdesi: doku dünyadaki yerden üç yönden giydirilir, dibe doğru kararır.
    this.body = new MeshLambertMaterial(); this.body.onBeforeCompile = s => {
      s.uniforms.cit = { value: this.tex.cit }; s.vertexShader = 'varying vec3 vP, vN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP=position; vN=normal;');
      s.fragmentShader = 'varying vec3 vP, vN; uniform sampler2D cit;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec3 b=abs(normalize(vN)); b=pow(b,vec3(4.)); b/=b.x+b.y+b.z; vec3 q=vP*.62; vec3 c=texture2D(cit,q.zy).rgb*b.x+texture2D(cit,q.xz).rgb*b.y+texture2D(cit,q.xy).rgb*b.z; float d=texture2D(cit,vP.xz*.11).g; diffuseColor.rgb*=c*(.82+1.1*d)*mix(.38,1.,smoothstep(0.,.55,vP.y));');
    };
    // Çitten çıkan dal uçları: ışığı yüzeyin yönünden alır, rüzgârda hafifçe oynar.
    this.twig = new MeshLambertMaterial({ map: this.tex.dal, side: DoubleSide, alphaTest: .42, alphaToCoverage: true, vertexColors: true }); this.twig.onBeforeCompile = s => {
      s.uniforms.wind = this.wind; s.vertexShader = 'attribute float tip; uniform float wind;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.xz+=tip*.022*vec2(sin(wind*1.7+position.x*2.1+position.z),cos(wind*1.3+position.z*1.9));');
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
    };
  }
  // Labirent değişince çitler yeniden kurulur.
  grow(Q) {
    if (this.has === Q.wall) return; this.has = Q.wall; for (const o of [this.hedgeBody, this.twigs, this.blooms]) if (o) { this.s.remove(o); o.geometry.dispose(); } const { W, D, wall } = Q, X = x => x - W / 2 + .5, Z = z => z - D / 2 + .5, at = (x, z) => !!wall[z]?.[x], P = [], N = [], I = [], p = [], n = [], u = [], c = [], tip = [], idx = []; let r = Q.level * 1000 + 5; const rnd = () => hash(r++);
    const box = (x0, x1, z0, z1, h) => { for (const [a, b, cx, d, nn] of [[[x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], [0, 1, 0]], [[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1], [0, 0, 1]], [[x1, 0, z0], [x0, 0, z0], [x0, h, z0], [x1, h, z0], [0, 0, -1]], [[x1, 0, z1], [x1, 0, z0], [x1, h, z0], [x1, h, z1], [1, 0, 0]], [[x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0], [-1, 0, 0]]]) { const k = P.length / 3; P.push(...a, ...b, ...cx, ...d); for (let i = 0; i < 4; i++) N.push(...nn); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } };
    const ball = (x, y, z, R) => { const g = new SphereGeometry(R, 20, 14), k = P.length / 3, a = g.attributes; for (let i = 0; i < a.position.count; i++) { P.push(x + a.position.getX(i), y + a.position.getY(i), z + a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); } for (const i of g.index.array) I.push(k + i); };
    // Dal ucu: q kökü, m yüzeyin yönü. Kök yüzeyin biraz içindedir ki dal çitten çıkıyor görünsün.
    const O = new Object3D(), a = new Vector3(), b = new Vector3(), e = new Vector3(), m = new Vector3(), sprig = (x, y, z, nx, ny, nz, size) => {
      m.set(nx, ny, nz); a.set(rnd() - .5, rnd() * .55 - .1, rnd() - .5).multiplyScalar(2.1).add(m.clone().multiplyScalar(.75)).normalize(); b.crossVectors(a, m).normalize(); if (!b.lengthSq()) b.set(1, 0, 0); b.applyAxisAngle(a, (rnd() - .5) * 1.3); const S = size * (.75 + .5 * rnd()), v = Math.floor(rnd() * 4), U = v % 2 * .5, V = v < 2 ? .5 : 0, k = p.length / 3, lit = .74 + .42 * rnd(), warm = rnd() < .12 ? .16 : 0;
      for (const [i, j] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { e.set(x, y, z).addScaledVector(m, -.07).addScaledVector(b, i * S).addScaledVector(a, j * S); p.push(e.x, Math.max(.01, e.y), e.z); n.push(nx * .8 + a.x * .35, ny * .8 + .28 + a.y * .3, nz * .8 + a.z * .35); u.push(U + (i + .5) * .5, V + j * .5); const f = lit * (j ? 1 : .55) * (.5 + .5 * clamp(y / .5, 0, 1)); c.push(f * (1 + warm), f, f * (1 - warm)); tip.push(j); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      if (!at(x, z)) continue; const l = at(x - 1, z) ? .5 : HALF, R = at(x + 1, z) ? .5 : HALF, f = at(x, z - 1) ? .5 : HALF, g = at(x, z + 1) ? .5 : HALF, cx = X(x), cz = Z(z); box(cx - l, cx + R, cz - HALF, cz + HALF, HIGH); if (f === .5) box(cx - HALF, cx + HALF, cz - .5, cz - HALF, HIGH); if (g === .5) box(cx - HALF, cx + HALF, cz + HALF, cz + .5, HIGH);
      const alone = l + R + f + g < HALF * 4 + .01; if (alone || x % 2 === 0 && z % 2 === 0 && hash(x * 7 + z * 13 + Q.level) < .16) { ball(cx, HIGH + .22, cz, .36); for (let i = 0; i < 46; i++) { const A = rnd() * TAU, B = Math.acos(1 - 1.65 * rnd()), nx = Math.sin(B) * Math.cos(A), ny = Math.cos(B), nz = Math.sin(B) * Math.sin(A); sprig(cx + nx * .36, HIGH + .22 + ny * .36, cz + nz * .36, nx, ny, nz, .26); } }
      for (let i = 0; i < 26; i++) { const s = rnd() * 2 - 1, t = rnd() * 2 - 1; if (Math.abs(s) > HALF * 2 && !(s < 0 ? l === .5 : R === .5) || Math.abs(t) > HALF * 2 && !(t < 0 ? f === .5 : g === .5) || Math.abs(s) > HALF * 2 && Math.abs(t) > HALF * 2) continue; sprig(cx + s * .5, HIGH, cz + t * .5, 0, 1, 0, .30); }
      for (const [on, nx, nz] of [[g === .5, 0, 1], [f === .5, 0, -1], [R === .5, 1, 0], [l === .5, -1, 0]]) if (!on) for (let i = 0; i < (nz > 0 ? 17 : 11); i++) { const s = (rnd() - .5), y = HIGH * (.06 + .94 * rnd() ** .8); sprig(cx + (nx ? nx * HALF : s), y, cz + (nz ? nz * HALF : s), nx, 0, nz, .27); }
    }
    // Labirentin dışında, çimenin üstünde budanmış toplar.
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, back = i % 3 === 0, R = .55 + hash(i + 3) * .5, x = back ? (hash(i + 9) - .5) * (W + 8) : s * (W / 2 + 1.5 + hash(i + 5) * 3), z = back ? -D / 2 - 1.6 - hash(i + 7) * 2.4 : (hash(i + 11) - .5) * D * 1.1; ball(x, R * .8, z, R); for (let k = 0; k < 90 * R; k++) { const A = rnd() * TAU, B = Math.acos(1 - 1.7 * rnd()), nx = Math.sin(B) * Math.cos(A), ny = Math.cos(B), nz = Math.sin(B) * Math.sin(A); sprig(x + nx * R, R * .8 + ny * R, z + nz * R, nx, ny, nz, .32); } }
    // Çiçekler: çimende serpili, çitlerin üstünde bölüme göre gül ya da papatya.
    const fp = [], fu = [], fi = [], bloom = (x, y, z, S, k) => { const A = rnd() * TAU, i0 = fp.length / 3, tx = (rnd() - .5) * .5, tz = .25 + rnd() * .3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const u = (i * Math.cos(A) - j * Math.sin(A)) * S, v = (i * Math.sin(A) + j * Math.cos(A)) * S; fp.push(x + u, y + u * tx - v * tz, z + v); fu.push(k % 2 * .5 + (i + 1) * .25, (k < 2 ? .5 : 0) + (1 - j) * .25); } fi.push(i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2); };
    for (let i = 0; i < 420; i++) { const c = Math.floor(rnd() * 26) * 9 + 3, a = hash(c) * TAU, r = 1.6 * rnd(), x = (hash(c + 1) - .5) * (W + 13) + Math.cos(a + i) * r, z = (hash(c + 2) - .5) * (D + 11) + Math.sin(a + i) * r; if (Math.abs(x) < W / 2 + .1 && Math.abs(z) < D / 2 + .1) continue; bloom(x, .10, z, .075 + rnd() * .05, Math.floor(hash(c + 4) * 3)); }
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (at(x, z) && hash(x * 3.7 + z * 11 + Q.level * 5) < .30) for (let i = 0; i < 3; i++) bloom(X(x) + (rnd() - .5) * .6, HIGH + .12 + rnd() * .05, Z(z) + (rnd() - .5) * .6, .10 + rnd() * .05, [3, 0, 3, 2, 3, 0][Q.level % 6]);
    const make = (P, N, I) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); return g; };
    this.hedgeBody = new Mesh(make(P, N, I), this.body); this.hedgeBody.castShadow = this.hedgeBody.receiveShadow = true; const t = make(p, n, idx); t.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2)); t.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); t.setAttribute('tip', new BufferAttribute(new Float32Array(tip), 1)); this.twigs = new Mesh(t, this.twig); this.twigs.receiveShadow = true; const F = make(fp, fp.map((_, i) => i % 3 === 1 ? 1 : 0), fi); F.setAttribute('uv', new BufferAttribute(new Float32Array(fu), 2)); this.blooms = new Mesh(F, this.petal ||= new MeshLambertMaterial({ map: this.tex.cicek, side: DoubleSide, alphaTest: .45, alphaToCoverage: true })); this.blooms.receiveShadow = true; for (const o of [this.hedgeBody, this.twigs, this.blooms]) { o.frustumCulled = false; this.s.add(o); } this.shape(Q); this.twigs.renderOrder = 1;
  }
  // Çitlerin yumuşatılmış haritası: dipteki gölge ve çimenle çakılın sınırı için.
  shape({ W, D, wall }) {
    const K = 12, w = W * K, h = D * K; let v = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.floor(x / K), cz = Math.floor(y / K), fx = (x + .5) / K - cx - .5, fz = (y + .5) / K - cz - .5; const o = (a, b) => wall[cz + b]?.[cx + a]; v[y * w + x] = o(0, 0) && (Math.abs(fx) < HALF || o(Math.sign(fx), 0)) && (Math.abs(fz) < HALF || o(0, Math.sign(fz))) ? 1 : 0; }
    for (let q = 0; q < 3; q++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += v[clamp(y + dy * k, 0, h - 1) * w + clamp(x + dx * k, 0, w - 1)]; o[y * w + x] = s / 5; } v = o; }
    const d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0, e = Math.min(x, y, w - 1 - x, h - 1 - y); d[i * 4] = v[i] * 255; d[i * 4 + 1] = e > K * .5 ? 255 : 0; d[i * 4 + 3] = 255; } this.mask.value?.dispose(); const t = new DataTexture(d, w, h); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; this.mask.value = t; this.area.value.set(W, D, 0);
  }
  // Bulutlar: ışığı içinde dağılan bulut resmi, önünde gerçek gözler. Gölgeyi görünmeyen bir küre düşürür.
  friends() {
    const ball = new SphereGeometry(1, 28, 20), w = this.pics['bulut-dost'], dark = new MeshPhysicalMaterial({ color: '#171425', roughness: .12, clearcoat: 1 }), shine = new MeshBasicMaterial({ color: '#ffffff' }), arc = new TorusGeometry(1, .22, 10, 24, Math.PI), ghost = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    this.pals = Array.from({ length: 4 }, () => {
      const g = new Group(), G = g.userData, put = (p, a, b, x, y, z, s) => { const o = new Mesh(a, b); o.position.set(x, y, z); o.scale.set(...s); p.add(o); return o; }; G.look = new MeshBasicMaterial({ map: this.tex['bulut-dost'], transparent: true, depthWrite: false, alphaTest: .02 }); G.puff = put(g, new PlaneGeometry(1.42, 1.42 * w.height / w.width), G.look, 0, 0, 0, [1, 1, 1]); G.puff.renderOrder = 4;
      G.face = new Group(); g.add(G.face); G.open = new Group(); G.shut = new Group(); G.face.add(G.open, G.shut); for (const s of [-1, 1]) { put(G.open, ball, dark, s * .18, .02, .12, [.092, .122, .05]); put(G.open, ball, shine, s * .18 - .028, .066, .165, [.031, .036, .012]); put(G.shut, arc, dark, s * .18, .0, .12, [.085, .06, .085]).rotation.z = Math.PI; } G.blush = new MeshBasicMaterial({ color: '#ff9db4', transparent: true, opacity: .75 }); for (const s of [-1, 1]) put(G.face, ball, G.blush, s * .36, -.11, .09, [.085, .05, .01]); G.smile = put(G.face, arc, dark, 0, -.11, .12, [.065, .06, .065]); G.smile.rotation.z = Math.PI; g.traverse(o => { if (o.isMesh && o !== G.puff) o.renderOrder = 5; });
      G.shade = new Mesh(ball, ghost); G.shade.castShadow = true; G.shade.scale.set(.46, .28, .36); this.s.add(g, G.shade); g.visible = G.shade.visible = false; return g;
    });
  }
  extras() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); this.tex.isik = new CanvasTexture(c); const plane = new PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
    this.glow = new InstancedMesh(plane, new MeshBasicMaterial({ map: this.tex.isik, color: '#4dffa0', transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: .85 }), 8); this.glow.frustumCulled = false; this.glow.renderOrder = 2; this.s.add(this.glow);
    this.gift = new Mesh(star(.36, .13), new MeshPhysicalMaterial({ color: '#ffb914', metalness: .25, roughness: .22, clearcoat: 1, emissive: '#ff9a00', emissiveIntensity: .5 })); this.gift.castShadow = true; this.s.add(this.gift);
  }
  point(x, z, up, W, H) { const v = (this.v3 ||= new Vector3()).set(x - this.mid_.x, up, z - this.mid_.z).project(this.cam); return { x: (v.x * .5 + .5) * W, y: (.5 - v.y * .5) * H }; }
  // Işık bölümün saatine yumuşakça geçer.
  clockwork(level, k) { const h = HOURS[[0, 1, 0, 2, 1, 3][level % 6]], c = this.tone ||= new Color(), to = (o, v) => o.lerp(c.set(v), k), n = (o, a, v) => { o[a] += (v - o[a]) * k; }; to(this.sun.color, h.sun); to(this.fill.color, h.air); to(this.fill.groundColor, h.low); n(this.sun, 'intensity', h.power); n(this.fill, 'intensity', h.fill); n(this.back, 'intensity', h.back); n(this.s, 'environmentIntensity', h.env); this.dim = h.power < 2 ? '#c3cdfa' : '#ffffff'; this.dotTint.value.set(h.power < 2 ? '#d8ff9a' : '#fff6d8'); }
  render({ Q, P, foes, W, H, t, dt, touch, playing }) {
    this.pace(dt); this.size(W, H); const h = Math.min(dt, .1), e = k => 1 - Math.exp(-h * k), D = this.dummy, first = this.has !== Q.wall; this.grow(Q); this.clockwork(Q.level, first ? 1 : e(2)); this.wind.value = t; const M = this.mid_ = { x: Q.W / 2 - .5, z: Q.D / 2 - .5 }, X = P.x - M.x, Z = P.z - M.z;
    // Kamera: labirent sığarsa ortada durur, sığmazsa robotu izler.
    const tall = this.tall, pitch = (tall ? 66 : 60) * Math.PI / 180, asp = W / H, wide = tall ? 9.6 : Math.max(15.5, Math.min(Q.W + 1.5, 19)), dist = wide / 2 / Math.tan(FOV * Math.PI / 360) / asp, deep = wide / asp / Math.sin(pitch), lim = (v, span, all) => all <= span ? 0 : clamp(v, (span - all) / 2, (all - span) / 2), c = this.eye; const tx = lim(X, wide, Q.W + 1.2), tz = lim(Z, deep * .80, Q.D + .6); if (first || !c) this.eye = { x: tx, z: tz }; else { c.x += (tx - c.x) * e(4.5); c.z += (tz - c.z) * e(4.5); } const C = this.eye, cam = this.cam, off = deep * (tall ? .02 : .055), shake = Q.hit > .6 ? Math.sin(t * 44) * .05 : 0;
    cam.fov = FOV; cam.updateProjectionMatrix(); cam.position.set(C.x + shake, dist * Math.sin(pitch), C.z - off + dist * Math.cos(pitch)); cam.lookAt(C.x + shake, 0, C.z - off); cam.updateMatrixWorld();
    const S = this.sun, s = S.shadow.camera, R = Math.max(wide * .58, deep * .62) + 1; S.target.position.set(C.x, 0, C.z - off); S.position.copy(S.target.position).addScaledVector(SUN, 34); if (s.right !== R) { Object.assign(s, { left: -R, right: R, top: R, bottom: -R, near: 4, far: 70 }); s.updateProjectionMatrix(); }
    let n = 0, g = 0; for (const q of Q.cells.values()) { if (n >= this.cellMax) break; const k = q.big ? 1.5 : .82; D.position.set(q.x - M.x, q.big ? .10 + .05 * Math.sin(t * 3.2 + q.x) : .02, q.z - M.z); D.rotation.set(0, q.big ? t * 2.2 : t * 1.1 + q.x + q.z, q.big ? .7 : .95); D.scale.setScalar(k); D.updateMatrix(); for (const o of this.cells) o.setMatrixAt(n, D.matrix); n++; if (q.big && g < 6) { D.position.y = .05; D.rotation.set(0, 0, 0); D.scale.setScalar(1.5 + .18 * Math.sin(t * 4)); D.updateMatrix(); this.glow.setMatrixAt(g++, D.matrix); } }
    const G = this.gift; G.visible = Q.gift?.t > 0 && (Q.gift.t > 3 || t * 6 % 2 < 1.3); if (G.visible) { G.position.set(Q.gift.x - M.x, .55 + .07 * Math.sin(t * 3), Q.gift.z - M.z); G.rotation.set(-.5, t * 1.6, 0); D.position.set(G.position.x, .05, G.position.z); D.rotation.set(0, 0, 0); D.scale.setScalar(1.7); D.updateMatrix(); this.glow.setMatrixAt(g++, D.matrix); }
    for (const o of this.cells) { o.count = n; o.instanceMatrix.needsUpdate = true; } this.glow.count = g; this.glow.instanceMatrix.needsUpdate = true;
    this.pals.forEach((o, i) => this.pal(o, Q.foes[i], foes[i], Q, M, X, Z, t, h, e)); this.runner(Q, X, Z, h, t, e); this.air(h, t, C, wide, deep); return this.shoot();
  }
  pal(o, f, p, Q, M, X, Z, t, h, e) {
    const G = o.userData; o.visible = G.shade.visible = !!f; if (!f) return; const nap = Q.nap > 0 && !f.gone, end = nap && Q.nap < 2 && t * 6 % 2 < 1, up = f.gone ? 1.15 + Math.sin(f.gone * Math.PI) * .5 : f.up * f.up * 1.9, x = p.x - M.x, z = p.z - M.z; o.position.set(x, .92 + up + .05 * Math.sin(t * 2.6 + f.no * 2), z); o.quaternion.copy(this.cam.quaternion); const k = f.gone ? .42 + .58 * (1 - f.gone) ** 6 : 1, b = Math.sin(t * 3.1 + f.no) * .035; G.big = (G.big ?? 1) + (k - (G.big ?? 1)) * e(9); G.puff.scale.set(G.big * (1 + b), G.big * (1 - b), 1); G.face.scale.setScalar(.55 + .45 * G.big);
    G.look.color.set(nap && !end ? '#8795cf' : COATS[f.mood]).multiply(this.tone.set(this.dim)); G.look.opacity = f.gone ? .8 : 1; G.open.visible = !nap; G.shut.visible = nap; G.smile.rotation.z = nap ? 0 : Math.PI; G.blush.opacity = nap ? .2 : .75; const d = Math.hypot(X - x, Z - z) || 1; G.lx = (G.lx || 0) + ((X - x) / d - (G.lx || 0)) * e(6); G.lz = (G.lz || 0) + ((Z - z) / d - (G.lz || 0)) * e(6); G.face.position.set(G.lx * .10, -G.lz * .06 + .02, .1); G.shade.position.set(x, .45 + up, z); if (nap && Math.random() < h * 2) this.puff(x, .9, z, 1, .3, .06); if (f.gone > .97) this.puff(x, .6, z, 12, 1, .2);
  }
  runner(Q, X, Z, h, t, e) {
    const M = this.man, L = this.lean, run = Q.v > .6; let q, k = 14; if (Q.win > 0) { q = POSES.sevin; k = 7; } else if (Q.hit > 0) q = POSES.sendele; else if (run) { q = stride(Q.step * 2.9, .62 + .08 * Q.v); k = 40; } else { q = structuredClone(POSES.dur); q.y += .05 * Math.sin(t * 2.4); q.lean = 2 + 2 * Math.sin(t * 2.4); } M.move(q, 1 - Math.exp(-h * k)); const hop = Q.win > .3 ? Math.abs(Math.sin(Q.win * 7)) * .3 : 0; L.position.set(X, hop, Z); const turn = Q.win > 0 || !Q.go ? 0 : YAW[Q.face]; this.turn ??= turn; const d = ((turn - this.turn + Math.PI) % TAU + TAU) % TAU - Math.PI; this.turn += d * e(13); M.root.rotation.y = this.turn + (Q.hit > .2 ? Math.sin(Q.hit * 9) * .7 : 0); L.rotation.x = -.10; L.visible = !(Q.inv > 0 && !Q.win && t * 12 % 2 < .7);
    const f = Q.win > 0 || Q.nap > 0 ? 'sevinc' : Q.hit > 0 ? 'saskin' : 'bak'; if (f !== this.mood) { this.mood = f; M.face(f); } const foot = Math.floor(Q.step * 2.9 / Math.PI); if (run && foot !== this.foot) this.puff(X, .02, Z, 2, .35, .05); this.foot = foot;
  }
  // Havada uçuşan çiçek tozu (gece ateş böceği) ve ayaktan kalkan toz.
  air(dt, t, C, w, v) {
    const P = this.dots, L = this.dotLook, A = this.flakes, night = this.dim !== '#ffffff'; for (let i = 0; i < A; i++) { const s = .2 + hash(i + 7) * .4; P[i * 3] = C.x + ((hash(i + 27) + t * s * .02) % 1 - .5) * (w + 3); P[i * 3 + 1] = .5 + hash(i + 17) * 1.6 + .3 * Math.sin(t * s + i); P[i * 3 + 2] = C.z + (hash(i + 37) - .5) * (v + 2) + .4 * Math.sin(t * s * .7 + i * 2); L[i * 2] = (night ? .05 : .02) + hash(i + 3) * .015; L[i * 2 + 1] = i < (night ? 60 : 90) ? Math.max(0, (night ? .5 : .25) + .4 * Math.sin(t * 2.2 * s + i)) : 0; }
    this.dust.forEach((p, i) => { const j = A + i, k = p.a / p.life; if (k < 1) { p.a += dt; p.vy -= 2.4 * dt; p.x += p.vx * dt; p.y = Math.max(.02, p.y + p.vy * dt); p.z += p.vz * dt * .4; } P[j * 3] = p.x; P[j * 3 + 1] = p.y; P[j * 3 + 2] = p.z; L[j * 2] = p.r * (1 + 2 * k); L[j * 2 + 1] = k < 1 ? .4 * (1 - k) * Math.min(1, p.a * 14) : 0; }); this.cloud.attributes.position.needsUpdate = this.cloud.attributes.look.needsUpdate = true;
  }
}
