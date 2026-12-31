// Köprü mühendisi'nin üç boyutlu vadisi: kayalık iki yar, akan nehir, taş ayaklar, iki yanı ahşap kirişli köprü, arabasında maskot.
// Kamera karşıdan bakar, gözü yoldan biraz yukarıdadır; mercek kaydırılır. Köprünün ön yüzü (z = 0) düz alanla bire bir örtüşür, dokunma yerleri hep doğrudur.
// Ölçü birimi yolun bir parçasıdır; ilk düğüm (0, 0, 0). Oyunda y aşağı, burada yukarı artar. Uzak manzara public/fon'dandır, bu sahnenin arkasında görünür.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, ShaderMaterial, SRGBColorSpace, SphereGeometry, Texture, TorusGeometry, Vector2, Vector4 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden, wood } from './chess3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { image, paint } from './snake3d.js';
const TAU = Math.PI * 2, EYE = .95, FAR = 7.4, DEEP = .62, FACE = .20, TOP = .075, MAX = 64, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const PICS = { tas: 'sarmal/tas', sarmasik: 'kule/sarmasik', egrelti: 'kule/egrelti', yaprakli: 'kule/yaprakli', agac0: 'ralli/agac-0', agac1: 'ralli/agac-1', cali: 'ralli/cali' };
export async function open(root) { const k = Object.keys(PICS), v = await Promise.all(k.map(n => image(`${root}${PICS[n]}.webp?v=1`))); return new Valley(Object.fromEntries(k.map((n, i) => [n, v[i]]))); }

// Yumuşak gürültü: kayaların girinti çıkıntısı.
const cell = (i, j, k) => hash(i * 1.31 + j * 57.7 + k * 113.9), ease = f => f * f * (3 - 2 * f);
function bumpy(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = ease(x - i), g = ease(y - j), h = ease(z - k), m = (a, b, t) => a + (b - a) * t, L = d => m(m(cell(i, j, k + d), cell(i + 1, j, k + d), f), m(cell(i, j + 1, k + d), cell(i + 1, j + 1, k + d), f), g); return m(L(0), L(1), h); }
const rough = (x, y, z) => bumpy(x * .9, y * .8, z * .9) * .55 + bumpy(x * 2.3 + 7, y * 2.1, z * 2.3) * .3 + bumpy(x * 5.1, y * 4.7 + 3, z * 5.1) * .15;

export class Valley extends Garden {
  constructor(pics) { super(); this.valley = true; this.s.remove(this.bot.root); this.dress(pics); }
  table() { this.land = new Group(); this.s.add(this.land); }
  board() { this.leaves.visible = false; this.s.environmentIntensity = .62; const k = this.sun; k.color.set('#fff0d0'); k.intensity = 3.3; k.shadow.radius = 3; k.shadow.normalBias = .012; k.shadow.bias = -.0004; }
  men() { this.d = new Object3D(); this.c = new Color(); this.v = new Vector2(); }
  solid(g, m, x = 0, y = 0, z = 0, p = this.land) { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
  many(g, m, n, p = this.s) { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; p.add(o); return o; }
  dress(pics) {
    const tex = i => { const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }, stone = tex(pics.tas); stone.wrapS = stone.wrapT = RepeatWrapping;
    // Kaya: doku üç yandan da giydirilir, üstü ve çıkıntıların üstü çimendir.
    const rock = this.rock = new MeshStandardMaterial({ color: '#ffffff', roughness: .9 }); rock.onBeforeCompile = s => {
      s.uniforms.tas = { value: stone }; s.vertexShader = 'varying vec3 vP; varying vec3 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wp=vec4(position,1.);\n #ifdef USE_INSTANCING\n wp=instanceMatrix*wp;\n #endif\n vP=(modelMatrix*wp).xyz; vQ=normal;');
      s.fragmentShader = 'uniform sampler2D tas; varying vec3 vP; varying vec3 vQ;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 n=normalize(vQ), w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; vec3 c=texture2D(tas,vP.zy*.55).rgb*w.x+texture2D(tas,vP.xz*.55).rgb*w.y+texture2D(tas,vP.xy*.55).rgb*w.z; float g=c.g; c=mix(vec3(dot(c,vec3(.33))),c,.55)*vec3(1.18,1.12,1.10); c*=.72+.42*smoothstep(-2.6,.1,vP.y);
        float band=sin(vP.y*7.+sin(vP.x*1.7+vP.z*2.)*1.2)*.5+.5; c*=.88+.16*band; float moss=smoothstep(.62,.95,n.y+(g-.35)*.9)*.75+smoothstep(-.16,-.02,vP.y+(g-.35)*.5+.05*sin(vP.x*13.+vP.z*9.)); vec3 grass=mix(vec3(.10,.27,.03),vec3(.26,.50,.07),clamp(g*1.7+.2*sin(vP.x*3.)*sin(vP.z*4.),0.,1.)); c=mix(c,grass,clamp(moss,0.,1.)); diffuseColor.rgb*=c;`);
    };
    this.wild = Object.fromEntries(['sarmasik', 'egrelti', 'yaprakli', 'agac0', 'agac1', 'cali'].map(n => { const t = tex(pics[n]); return [n, { m: new MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .32, alphaTest: .45, side: DoubleSide, roughness: .85 }), a: pics[n].width / pics[n].height }]; }));
    // Ahşap kiriş, tahta döşeme, çelik.
    const grain = paint(512, 128, x => { wood(x, 0, 0, 512, 128, ['#f4e6cf', '#b89468', '#fff8ea'], 5); }); this.timber = new MeshPhysicalMaterial({ map: grain, roughness: .5, clearcoat: .3, clearcoatRoughness: .4 }); this.beams = this.many(new RoundedBoxGeometry(1, 1, 1, 2, .12), this.timber, MAX);
    this.steel = new MeshPhysicalMaterial({ color: '#5d6480', metalness: .55, roughness: .38, clearcoat: .4 }); this.rails = this.many(new RoundedBoxGeometry(1, 1, 1, 2, .12), new MeshPhysicalMaterial({ metalness: .35, roughness: .4, clearcoat: .4 }), 24); this.planks = this.many(new RoundedBoxGeometry(1, 1, 1, 2, .08), new MeshPhysicalMaterial({ map: grain, color: '#c98f56', roughness: .6 }), 90);
    const face = new CylinderGeometry(1, 1, 1, 26).rotateX(Math.PI / 2), hex = new CylinderGeometry(.42, .42, .5, 6).rotateX(Math.PI / 2).translate(0, 0, .55); this.plates = this.many(mergeGeometries([face.toNonIndexed(), hex.toNonIndexed()]), new MeshPhysicalMaterial({ metalness: .35, roughness: .32, clearcoat: .6 }), 32); this.rods = this.many(new CylinderGeometry(.026, .026, 1, 10).rotateX(Math.PI / 2), this.steel, 16);
    // Taş ayaklar
    const brick = paint(256, 512, x => { x.fillStyle = '#6f675f'; x.fillRect(0, 0, 256, 512); for (let r = 0; r < 8; r++) for (let c = -1; c < 2; c++) { const n = r * 3 + c + 2; x.fillStyle = `hsl(${30 + hash(n) * 14},${10 + hash(n + 5) * 10}%,${62 + hash(n + 9) * 16}%)`; x.beginPath(); x.roundRect(c * 128 + (r % 2) * 64 + 5, r * 64 + 5, 118, 54, 10); x.fill(); } x.fillStyle = `hsl(36,14%,70%)`; for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? '#ffffff18' : '#2a201818'; x.fillRect(hash(i) * 256, hash(i * 1.7) * 512, 3, 3); } });
    this.brick = new MeshStandardMaterial({ map: brick, roughness: .85 }); this.cap = new MeshStandardMaterial({ color: '#d9cfbd', roughness: .8 }); this.dirt = new MeshStandardMaterial({ roughness: 1, map: paint(256, 256, x => { x.fillStyle = '#c79f6a'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { x.fillStyle = `hsla(${28 + hash(i) * 12},${30 + hash(i + 3) * 20}%,${38 + hash(i + 7) * 38}%,.5)`; const r = 1 + hash(i + 5) * 3; x.beginPath(); x.ellipse(hash(i * 1.3) * 256, hash(i * 2.1) * 256, r * 1.4, r, 0, 0, TAU); x.fill(); } x.fillStyle = '#8f6a4040'; x.fillRect(0, 62, 256, 26); x.fillRect(0, 168, 256, 26); }) }); this.dirt.map.wrapS = RepeatWrapping;
    // Çimen demeti ve çiçek
    const blade = (() => { const P = [], C = [], N = []; for (let i = 0; i < 9; i++) { const a = hash(i) * TAU, r = hash(i + 20) * .05, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .10 + hash(i + 40) * .10, w = .011, t = hash(i + 60) * TAU, dx = Math.cos(t), dz = Math.sin(t), l = (hash(i + 80) - .3) * .09; for (const [p, q] of [[[x - dx * w, 0, z - dz * w], .45], [[x + dx * w, 0, z + dz * w], .45], [[x + Math.cos(a) * l, h, z + Math.sin(a) * l], 1.15]]) { P.push(...p); C.push(q, q, q); N.push(0, .9, .43); } } const g = new BufferGeometry(); for (const [k, v] of [['position', P], ['color', C], ['normal', N]]) g.setAttribute(k, new BufferAttribute(new Float32Array(v), 3)); return g; })(); this.grass = this.many(blade, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .8 }), 1500); this.grass.castShadow = false;
    this.blooms = this.many(mergeGeometries([...Array.from({ length: 5 }, (_, i) => new SphereGeometry(.026, 8, 6).scale(1, 1, .4).translate(Math.cos(i / 5 * TAU) * .032, Math.sin(i / 5 * TAU) * .032, 0)), new SphereGeometry(.018, 8, 6).translate(0, 0, .012)]), new MeshStandardMaterial({ roughness: .6 }), 46); this.stones = this.many(this.boulder(), rock, 40);
    this.water(); this.wagon();
  }
  boulder() { const g = new SphereGeometry(1, 18, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + .5 * rough(x * 1.5 + 4, y * 1.5, z * 1.5 + 9); p.setXYZ(i, x * k, y * k * .8, z * k); } g.computeVertexNormals(); return g; }
  // Yar: köprüye bakan yüzü düzgün, geri kalanı girintili kaya.
  cliff(w, high, deep) {
    let g = new BoxGeometry(w, high, deep, Math.round(w * 9), Math.round(high * 9), Math.round(deep * 6)); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.translate(-w / 2, -high / 2, FACE - deep / 2); g = mergeVertices(g, .001); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = rough(x + 20, y + 9, z + 5), low = clamp(-y / .25, 0, 1), out = (n - .45) * low; let X = x, Y = y, Z = z; if (z > FACE - .01) Z += out * .5 + low * .10 * Math.sin(y * 5.3 + n * 5); if (x > -.01) X -= Math.max(0, n * .20 * low - .02) + (y < -1.5 ? -.10 : 0); if (y > -.01) { const road = z > -DEEP - .12 && z < .06; Y += road ? 0 : (rough(x * .8, 3, z * .8) - .4) * .22 * clamp(-x * 2, 0, 1); } p.setXYZ(i, X, Y, Z); } g.computeVertexNormals(); return g;
  }
  // Nehir: dalgalı, göğü yansıtan, kıyıda ve ayakların çevresinde köpüren su. Uzakta görünmez olur, arkadaki resme karışır.
  water() {
    const U = this.river = { t: { value: 0 }, n: { value: 3 }, solid: { value: 1 }, pier: { value: [new Vector4(-9, 0, 0, 0), new Vector4(-9, 0, 0, 0)] }, drop: { value: new Vector4(0, 0, -9, 0) } };
    this.sea = new Mesh(new PlaneGeometry(40, 13).rotateX(-Math.PI / 2).translate(0, 0, -.4), new ShaderMaterial({ transparent: true, uniforms: U, vertexShader: 'varying vec3 q; void main(){ vec4 w=modelMatrix*vec4(position,1.); q=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 q; uniform float t,n,solid; uniform vec4 pier[2]; uniform vec4 drop;
      float h1(vec2 q){ q=fract(q*vec2(123.34,456.21)); q+=dot(q,q+45.32); return fract(q.x*q.y); } float vn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
      float hi(vec2 p){ p.y-=t*.55; return vn(p*vec2(1.6,.9))+vn(p*vec2(3.7,2.1)+vec2(t*.2,-t*.3))*.5+vn(p*vec2(9.,5.)+vec2(-t*.3,-t*.6))*.26+vn(p*vec2(21.,12.)+vec2(t*.5,-t*.9))*.11; }
      float bank(vec2 p){ float e=.10*sin(p.y*3.1)+.06*sin(p.y*7.7+1.); float d=min(p.x+e,n-p.x+e); return p.y>${(FACE + .1).toFixed(2)}?9.:d; }
      void main(){ vec2 p=q.xz; float e=.04,w=hi(p); vec3 N=normalize(vec3((w-hi(p+vec2(e,0.)))/e*.10,1.,(w-hi(p+vec2(0.,e)))/e*.10)), V=normalize(cameraPosition-q), R=reflect(-V,N); float F=.05+.75*pow(1.-max(dot(N,V),0.),2.2);
        vec3 deep=mix(vec3(.015,.21,.30),vec3(.03,.42,.46),clamp(w*.8-.25,0.,1.)), sky=mix(vec3(.62,.84,.95),vec3(.12,.42,.85),clamp(R.y*1.5,0.,1.)), c=mix(deep,sky,F); float s=pow(max(dot(R,normalize(vec3(-.45,.62,.45))),0.),60.); c+=vec3(1.,.95,.8)*s*.9;
        float foam=smoothstep(.20,.02,bank(p)+.10*(vn(p*7.-vec2(0.,t*1.4))-.5)); foam=max(foam,p.x<0.||p.x>n?smoothstep(.26,.05,p.y-${(FACE + .12).toFixed(2)}+.12*(vn(p*6.+t*.4)-.5))*.85:0.);
        for(int i=0;i<2;i++){ vec2 d=abs(p-vec2(pier[i].x,${(-DEEP / 2).toFixed(2)}))-vec2(.17,.45); float o=length(max(d,0.))+min(max(d.x,d.y),0.); foam=max(foam,smoothstep(.15,.02,o+.08*(vn(p*8.-vec2(0.,t*2.))-.5))*.9); if(p.y>.1) foam=max(foam,smoothstep(.22+.10*(p.y-.1),.0,abs(p.x-pier[i].x))*smoothstep(1.7,.1,p.y)*.45*vn(p*vec2(9.,4.)-vec2(0.,t*3.))); }
        float a=drop.w, r=length(p-drop.xy); if(a>0.&&a<2.5) foam=max(foam,smoothstep(.12,.0,abs(r-a*.75))*(1.-a/2.5)+smoothstep(.12,.0,abs(r-a*.45))*(1.-a/2.5)*.7);
        foam=max(foam,smoothstep(1.25,1.6,w+.25*vn(p*11.))*.35); c=mix(c,vec3(.93,.99,1.),clamp(foam,0.,1.)*.9); float al=mix(.62,1.,solid)*smoothstep(-6.2,-4.2,p.y); gl_FragColor=vec4(pow(c,vec3(1./2.))*al,al); }`, premultipliedAlpha: true })); this.sea.renderOrder = 1; this.s.add(this.sea);
  }
  // Robotun üstü açık arabası
  wagon() {
    const C = this.car = new Group(), red = new MeshPhysicalMaterial({ color: '#f0432e', roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }), cream = new MeshPhysicalMaterial({ color: '#fff3dc', roughness: .4, clearcoat: .5 }), dark = new MeshStandardMaterial({ color: '#23263a', roughness: .6 }), lamp = new MeshStandardMaterial({ color: '#fff0b0', emissive: '#ffd75a', emissiveIntensity: .9 }), put = (g, m, x, y, z = 0) => this.solid(g, m, x, y, z, C); this.s.add(C);
    put(new RoundedBoxGeometry(.66, .13, .34, 4, .055), red, 0, .15); put(new RoundedBoxGeometry(.22, .11, .32, 4, .05), red, .20, .225); put(new RoundedBoxGeometry(.13, .13, .32, 4, .05), red, -.25, .235); put(new RoundedBoxGeometry(.24, .02, .24, 2, .01), dark, -.03, .215); put(new RoundedBoxGeometry(.05, .16, .24, 3, .022), cream, -.175, .27).rotation.z = .14; put(new RoundedBoxGeometry(.70, .035, .37, 3, .016), cream, 0, .105);
    for (const z of [-.10, .10]) { const o = put(new SphereGeometry(.036, 16, 12), lamp, .315, .225, z); o.scale.x = .6; put(new TorusGeometry(.037, .009, 8, 22).rotateY(Math.PI / 2), cream, .322, .225, z); } put(new RoundedBoxGeometry(.012, .10, .27, 2, .005), new MeshPhysicalMaterial({ color: '#bfeaff', transparent: true, opacity: .45, roughness: .05 }), .10, .315).rotation.z = .35;
    this.wheels = [[-.20, .175], [.21, .175], [-.20, -.175], [.21, -.175]].map(([x, z]) => { const w = new Group(), s = Math.sign(z); w.position.set(x, .075, z); C.add(w); this.solid(new TorusGeometry(.052, .026, 12, 26), dark, 0, 0, 0, w); this.solid(new CylinderGeometry(.042, .042, .035, 20).rotateX(Math.PI / 2), cream, 0, 0, 0, w); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; this.solid(new SphereGeometry(.009, 6, 5), red, Math.cos(a) * .026, Math.sin(a) * .026, s * .019, w); } this.solid(new SphereGeometry(.013, 10, 8), red, 0, 0, s * .019, w); return w; });
    const M = this.man = new Maskot(); this.size3 = .56 / TALL; M.root.scale.setScalar(this.size3); this.rider = new Group(); this.rider.add(M.root); C.add(this.rider); M.move(POSES.dur);
  }
  // Kamera: z = 0 düzlemi ekrana düz oyundaki ölçüyle oturur.
  place(P, W, H, Q, cam, sea) {
    const key = [W, H, P.x, P.y, P.u, cam].join(); if (key !== this.key) { this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, n = .5, x = Q.p.n / 2, k = n / FAR / P.u; c.near = n; c.far = 40; c.position.set(x, EYE, FAR); c.rotation.set(0, 0, 0); c.projectionMatrix.makePerspective((-P.x - x * P.u) * k, (W - P.x - x * P.u) * k, (P.y - EYE * P.u) * k, (P.y - H - EYE * P.u) * k, n, 40); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(); this.built = null; }
    if (this.built === Q.p && this.level === sea) return; this.built = Q.p; this.level = sea; this.world(P, W, H, Q, cam, sea);
  }
  world(P, W, H, Q, cam, sea) {
    const L = this.land, { n, nodes } = Q.p, u = P.u, d = this.d, k = this.sun, q = k.shadow.camera, side = Math.max(P.x, W - P.x - n * u) / u, w = side + 1.3, high = sea + .06, R = this.river, far = z => (FAR - z) / FAR; L.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); L.clear(); for (const o of [this.grass, this.blooms, this.stones, this.planks]) o.count = 0;
    k.position.set(n / 2 - 5, 9, 7.5); k.target.position.set(n / 2, -.4, -.6); k.target.updateMatrixWorld(); const half = n / 2 + Math.min(side, 2.4) + .3; q.left = -half; q.right = half; q.top = 3; q.bottom = -3; q.near = 2; q.far = 26; q.updateProjectionMatrix();
    R.n.value = n; R.solid.value = cam ? 0 : 1; this.sea.position.set(n / 2, -sea, 0); R.pier.value.forEach((v, i) => v.set(nodes.filter(p => p.pier)[i]?.x ?? -9, 0, 0, 0)); this.rock.transparent = cam; this.rock.opacity = cam ? .82 : 1;
    const put = (o, x, y, z, s, ry = 0, rx = 0, rz = 0) => { if (o.count >= o.instanceMatrix.count) return -1; d.position.set(x, y, z); d.rotation.set(rx, ry, rz); if (Array.isArray(s)) d.scale.set(...s); else d.scale.setScalar(s); d.updateMatrix(); o.setMatrixAt(o.count, d.matrix); return o.count++; }, deep = cam ? 1.9 : 3.4;
    const rock = this.cliff(w, high, deep), card = (name, x, y, z, h, flip = 1, hang = false) => { const { m, a } = this.wild[name], o = this.solid(new PlaneGeometry(h * a, h).translate(0, hang ? -h / 2 : h / 2, 0), m, x, y, z); o.scale.x = flip; o.receiveShadow = false; return o; };
    for (const s of [0, 1]) {
      const X = v => s ? n - v : v, o = this.solid(rock, this.rock, s ? n : 0, 0, 0); if (s) o.scale.x = -1; const way = this.solid(new PlaneGeometry(w, DEEP + .10).rotateX(-Math.PI / 2), this.dirt, X(-w / 2), .028, -DEEP / 2); way.castShadow = false; const uv = way.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w);
      this.solid(new RoundedBoxGeometry(.16, .10, DEEP + .2, 2, .02), this.cap, X(-.09), .02, -DEEP / 2);
      // Çimen: yolun iki yanında ve kenarda.
      for (let i = 0; i < 640; i++) { const v = i + s * 700, x = -hash(v) * w - .03, front = hash(v + .3) < .42, z = front ? FACE - .02 - hash(v + .7) * .13 : -DEEP - .10 - hash(v + .7) ** 1.6 * (deep - DEEP - .3), j = put(this.grass, X(x), front ? -.015 : -.02, z, (front ? .42 : .9) + hash(v + .9) * (front ? .4 : .7), hash(v + .1) * TAU); if (j >= 0) this.grass.setColorAt(j, this.c.setHSL(.24 + hash(v + .5) * .06, .62, .26 + hash(v + .2) * .14)); }
      for (let i = 0; i < 20; i++) { const v = i * 3.3 + s * 91, j = put(this.blooms, X(-.12 - hash(v) * Math.min(side, 3)), .09 + hash(v + 2) * .05, i % 2 ? FACE - .04 : -DEEP - .14 - hash(v + 4) * .3, .8 + hash(v + 6) * .6, 0, -.2, hash(v + 7) * TAU); this.blooms.setColorAt(j, this.c.set(['#ff7ac0', '#ffffff', '#ffd23a', '#c58bff'][i % 4])); }
      const lush = cam ? .55 : 1; if (side > .35) card('sarmasik', X(-Math.min(side * .55, 1.0)), .03, FACE + .13, .85, s ? -1 : 1, true); if (side > 1.1) card('sarmasik', X(-1.75), .02, FACE + .16, 1.05, s ? 1 : -1, true);
      if (!cam) { card('cali', X(-.62), -.03, -DEEP - .42, .42, s ? -1 : 1); card('egrelti', X(-.22), -.03, -DEEP - .30, .17); card(s ? 'agac1' : 'agac0', X(-side * (s ? .42 : .72) - .3), -.03, -DEEP - 1.2, s ? 1.85 : 1.6, s ? -1 : 1); if (side > 1) { card('cali', X(-side * .95), -.03, -DEEP - .9, .62, s ? 1 : -1); card('yaprakli', X(-1.25), -.03, -DEEP - .34, .34); } } else card('egrelti', X(-.4), -.03, -DEEP - .3, .17 * lush);
      for (let i = 0; i < 7; i++) { const v = i * 7.7 + s * 41, near = i < 4; put(this.stones, near ? X(-hash(v) * Math.min(w, 2.6) + .10) : X(-.05 + hash(v) * .12), -sea + .02, near ? FACE + .20 + hash(v + 1) * .16 : -.2 - hash(v + 2) * 2.4, .11 + hash(v + 3) * .13, hash(v + 5) * TAU); }
    }
    // Karşı kıyı: çalılar, taşlar ve ağaçlar; arkasında resimdeki vadi başlar.
    if (!cam) { const m = 3 + n * 2; for (let i = 0; i < m; i++) { const x = -1 + (n + 2) * (i + .5) / m + (hash(i) - .5) * .3, z = -4.3 - hash(i + 3) * .7; card(i % 3 === 1 ? 'yaprakli' : 'cali', x, -sea - .06, z, (.42 + hash(i + 7) * .22) * far(0), i % 2 ? 1 : -1); put(this.stones, x + .25, -sea, z + .35, .14 + hash(i + 9) * .16, i); } }
    for (const p of nodes) if (p.pier) { const h = sea + .5 + p.y * -1; this.solid(new BoxGeometry(.28, h, DEEP + .22), this.brick, p.x, -p.y - .07 - h / 2, -DEEP / 2); this.solid(new RoundedBoxGeometry(.36, .09, DEEP + .32, 2, .02), this.cap, p.x, -p.y - .05, -DEEP / 2); }
    for (const o of [this.grass, this.blooms, this.stones]) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
  }
  // İki nokta arasına uzanan kiriş
  span(o, a, b, z, w, t, color) { const d = this.d, x = b.x - a.x, y = a.y - b.y, l = Math.hypot(x, y); if (o.count >= o.instanceMatrix.count) return; d.position.set((a.x + b.x) / 2, -(a.y + b.y) / 2, z); d.rotation.set(0, 0, Math.atan2(y, x)); d.scale.set(l + w * .3, w, t); d.updateMatrix(); o.setMatrixAt(o.count, d.matrix); if (color) o.setColorAt(o.count, this.c.set(color)); o.count++; }
  // where: düğümlerin o anki yeri. bars: ayakta duran çubuklar ve zorlanma oranları (stress, yoksa -1).
  render({ Q, P, W, H, t, dt, cam, sea, where, bars, car }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(P, W, H, Q, cam, sea); this.size(W, H);
    const d = this.d, all = [this.beams, this.rails, this.planks, this.plates, this.rods], fall = !!Q.fall; for (const o of all) o.count = 0;
    for (const { b: [i, j], road, stress } of bars) {
      const a = where[i], b = where[j], tone = stress < .02 ? road ? '#6a7090' : '#d98f45' : this.c.setHSL((1 - clamp(stress, 0, 1)) * .36, .92, .42).getStyle(); for (const z of [0, -DEEP]) this.span(road ? this.rails : this.beams, a, b, z, road ? .085 : .10, road ? .07 : .085, tone);
      if (!road) continue; const x = b.x - a.x, y = b.y - a.y, r = Math.atan2(-y, x); for (let q = 0; q < 8; q++) { const f = (q + .5) / 8, n = this.planks.count; if (n >= 90) break; d.position.set(a.x + x * f - Math.sin(r) * .052, -(a.y + y * f) + Math.cos(r) * .052, -DEEP / 2); d.rotation.set(0, 0, r); d.scale.set(.115, .03, DEEP + .08); d.updateMatrix(); this.planks.setMatrixAt(this.planks.count++, d.matrix); }
    }
    Q.p.nodes.forEach((p, i) => { const a = where[i]; for (const z of [.055, -DEEP - .055]) { d.position.set(a.x, -a.y, z); d.rotation.set(0, 0, i); d.scale.set(.075, .075, .035); d.updateMatrix(); this.plates.setMatrixAt(this.plates.count, d.matrix); this.plates.setColorAt(this.plates.count++, this.c.set(p.fix ? '#e8631c' : '#aab4c8')); } d.position.set(a.x, -a.y, -DEEP / 2); d.rotation.set(0, 0, 0); d.scale.set(1, 1, DEEP); d.updateMatrix(); this.rods.setMatrixAt(this.rods.count++, d.matrix); });
    for (const o of all) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    // Araba ve sürücüsü
    const C = this.car, won = Q.phase === 'won', roll = Q.phase === 'ride' || won; C.position.set(car.x, -car.y + (fall ? .03 - .12 * Math.min(1, (this.drop || 0) * 4) : TOP), -DEEP / 2 + .01); C.rotation.set(0, 0, -car.a); if (roll) this.turn = (this.turn || 0) - dt * 1.15 / .075; for (const w of this.wheels) w.rotation.z = this.turn || 0;
    const p = structuredClone(won ? POSES.sevin : POSES.dur), M = this.man; p.t = [88, 88]; p.k = [70, 70]; p.y = 1.2; if (fall && !Q.wet) p.w = [150, 150]; else if (!won) { p.a = [58, 58]; p.e = [34, 34]; p.lean = roll ? 6 + 2 * Math.sin(t * 9) : 2; if (Q.phase === 'plan' && Math.sin(t * .8) > .55) { p.a[1] = 0; p.w[1] = 140 + 16 * Math.sin(t * 9); } } M.move(p, 1 - Math.exp(-dt * 12)); this.rider.position.set(-.055, .165, 0); this.rider.rotation.y = Math.PI / 2 - (roll ? .55 : .95);
    const mind = fall ? 'saskin' : won ? 'mutlu' : roll ? 'gulumse' : Q.on.length ? 'gulumse' : 'dusun', blink = t % 4.1 < .12 ? 1 : 0; if (mind + blink !== this.mood) { this.mood = mind + blink; M.face(mind, blink); }
    const R = this.river; R.t.value = t % 600; if (Q.wet) this.drop = (this.drop || 0) + dt; else this.drop = 0; R.drop.value.set(car.x, .1, 0, this.drop); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  sleep() { this.key = null; this.built = null; }
}
