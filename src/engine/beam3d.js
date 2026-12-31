// Işık Pası'nın üç boyutlu denizi: mercanlı deniz dibi, güneş huzmeleri, balıklar, camlı iki denizaltı, ışıyan halka ve denizanaları.
// Oyunun geçtiği düzlemde (z = 0) bir birim bir ekran pikselidir ve y aşağı doğru eksidir: beam.js'in hesapladığı yerler olduğu gibi kullanılır.
import { AdditiveBlending, BackSide, CanvasTexture, CapsuleGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, HemisphereLight, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NeutralToneMapping, BufferAttribute, BufferGeometry, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, RepeatWrapping, Scene, ShaderMaterial, Shape, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Texture, TorusGeometry, Vector2, Vector3, WebGLRenderer } from 'three';
import { pose } from '../../tools/maskot/robot.js';
import { dressed } from './kostum3d.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const PICS = ['uzak-derin', 'zemin-kum', 'mercanlar', 'mercan', 'sunger', 'kaya', 'denizotu', 'denizanasi', 'sardalya', 'gumusbalik'];
export const seaPics = async root => {
  const pics = await Promise.all(PICS.map(async n => { const i = new Image(); i.src = `${root}yaban/${n}.webp?v=8`; await i.decode(); const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return [n, t]; }));
  return Object.fromEntries(pics);
};
export const open = async root => new Reef(await seaPics(root));

const WATER = `uniform float t, lit; const vec3 DEEP=vec3(.012,.085,.20), CLEAR=vec3(.035,.36,.52);
vec3 water(){ return mix(DEEP,CLEAR,lit); }
float caustic(vec2 p){ float a=0.; for(int i=0;i<3;i++){ float f=float(i); p+=vec2(sin(p.y*1.7+t*.7+f),cos(p.x*1.5-t*.6+f*2.)); a+=pow(1.-abs(sin(p.x+f)*sin(p.y*1.1)),5.); } return a*.33; }`;
const OUT = '\n#include <colorspace_fragment>\n';
// Resim levhaları. kind 1: ot ve mercan sallanır, 2: balık kuyruğunu sallar, 3: denizanası büzülüp açılır. far: suyun içinde ne kadar silikleştiği.
const PIC_V = `uniform float t, kind, seed; uniform vec4 part; varying vec2 vU, vP; void main(){ vec3 q=position; float u=uv.x, v=uv.y;
if(kind>.5&&kind<1.5) q.x+=sin(t*1.1+seed+v*2.)*.07*v*v; else if(kind>1.5&&kind<2.5){ q.y+=sin(t*7.+seed-u*5.)*.035*u*u; q.x-=(sin(t*7.+seed)*.5+.5)*.05*u*u; }
else if(kind>2.5){ float b=sin(t*3.+seed); q.x*=1.-b*.07*smoothstep(.55,1.,v); q.x+=sin(t*2.4+seed+v*7.)*.055*(1.-v)*(1.-v); q.y+=b*.02*v; }
vU=part.xy+uv*part.zw; vec4 w=modelMatrix*vec4(q,1.); vP=w.xy; gl_Position=projectionMatrix*viewMatrix*w; }`;
const PIC_F = WATER + `uniform sampler2D map; uniform float far, alpha, glow, unit; varying vec2 vU, vP; void main(){ vec4 c=texture2D(map,vU); if(c.a<.02) discard; vec3 k=c.rgb/max(c.a,.001)*c.a; k*=mix(vec3(.30,.44,.66),vec3(1.05,1.08,1.05),lit)+caustic(vP/unit*9.)*(.12+.38*lit); k=mix(k,water(),far)+c.rgb*glow; gl_FragColor=vec4(k,c.a*alpha);` + OUT + '}';

const star = r => { const s = new Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return new ExtrudeGeometry(s, { depth: r * .22, bevelEnabled: true, bevelSize: r * .13, bevelThickness: r * .16, bevelSegments: 6 }).center(); };
const halo = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#ffffff90'); g.addColorStop(.55, '#ffffff28'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };

export class Reef {
  constructor(pics) {
    const r = this.r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1; r.setClearColor(0, 0); this.pics = pics; this.scale = 1; this.slow = 0;
    const s = this.s = new Scene(); this.cam = new PerspectiveCamera(20, 1, 1, 100); this.u = { t: { value: 0 }, lit: { value: 0 }, unit: { value: 1 } }; this.dot = halo();
    // Camda ve boyada görünen çevre: yukarıda ışıklı su yüzeyi, aşağıda koyu deniz.
    const e = new Scene(); e.add(new Mesh(new SphereGeometry(50, 32, 20), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=mix(vec3(.05,.12,.20),vec3(.30,.72,.90),smoothstep(-.3,.75,d.y)); float w=sin(d.x*17.+sin(d.z*11.)*2.)*sin(d.z*15.+sin(d.x*9.)*2.); c+=vec3(1.,1.,.92)*(smoothstep(.55,.95,d.y)*(1.2+w)+smoothstep(.965,.99,dot(d,normalize(vec3(-.4,.75,.55))))*14.); gl_FragColor=vec4(c,1.); }' })));
    const p = new PMREMGenerator(r); s.environment = p.fromScene(e, .02).texture; p.dispose();
    this.key = new DirectionalLight('#eaffff', 2); this.key.position.set(-.35, 1, .8); this.sky = new HemisphereLight('#a8ecff', '#1c4a63', 1); s.add(this.key, this.sky);
    this.far = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ depthWrite: false, uniforms: { ...this.u, map: { value: pics['uzak-derin'] }, crop: { value: 1 } }, vertexShader: 'uniform float crop; varying vec2 vU; void main(){ vU=vec2(.5+(uv.x-.5)*crop,uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: WATER + 'uniform sampler2D map; varying vec2 vU; void main(){ vec3 c=texture2D(map,vec2(vU.x+sin(vU.y*24.+t)*.0015,vU.y)).rgb; c=mix(c*vec3(.20,.24,.42)+DEEP*.35,c*1.18+CLEAR*.10,lit); c=mix(water(),c,smoothstep(.10,.42,vU.y)); gl_FragColor=vec4(c,1.);' + OUT + '}' })); this.far.renderOrder = -10; s.add(this.far);
    const sand = pics['zemin-kum']; sand.wrapS = sand.wrapT = RepeatWrapping;
    this.bed = new Mesh(new PlaneGeometry(1, 1, 60, 40).rotateX(-Math.PI / 2), new ShaderMaterial({ transparent: true, uniforms: { ...this.u, map: { value: sand }, clear: { value: 0 } }, vertexShader: 'uniform float unit; varying vec3 vP; varying float vZ; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 g=w.xz/unit; w.y+=unit*(.030*sin(g.x*4.1+g.y*1.3)+.022*sin(g.x*7.3-g.y*3.7)+.05*smoothstep(-.6,-2.,g.y)*sin(g.x*1.7+1.)); vP=w.xyz; vZ=uv.y; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: WATER + 'uniform sampler2D map; uniform float clear, unit; varying vec3 vP; varying float vZ; void main(){ vec2 g=vP.xz/unit; vec3 c=texture2D(map,g*1.5).rgb; c*=mix(vec3(.17,.26,.44),vec3(.92,1.02,.95),lit); c+=c*caustic(g*vec2(8.,5.))*(.35+1.5*lit); float f=smoothstep(.27,.935,vZ); gl_FragColor=vec4(mix(c,water(),f),mix(1.,(1.-f)*.9,clear));' + OUT + '}' })); this.bed.renderOrder = -9; s.add(this.bed);
    // Yüzeyden inen güneş huzmeleri
    this.rays = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: this.u, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: WATER + 'varying vec2 vU; void main(){ float d=1.25-vU.y, a=(vU.x-.46)/(d+.35); float k=.5+.5*sin(a*19.+t*.23)*sin(a*31.-t*.31+1.); k*=.55+.45*sin(a*53.+t*.4); float f=smoothstep(.02,.95,vU.y)*k*k*(.05+.30*lit); gl_FragColor=vec4(vec3(.62,.95,1.)*f,f);' + OUT + '}' })); this.rays.renderOrder = 4; s.add(this.rays);
    this.plants(); this.fish = Array.from({ length: 26 }, (_, i) => this.pic(i % 13 < 8 ? 'sardalya' : 'gumusbalik', 2, i)); this.jelly = [0, 1].map(i => { const o = this.pic('denizanasi', 3, i * 3); o.material.uniforms.glow.value = .5; o.renderOrder = 10; return o; });
    this.subs = ['#1f6fff', '#ff9a12'].map(c => this.sub(c)); this.bot = dressed(); this.duck = this.rubber();
    // Halka ve yıldız
    const gold = this.gold = new MeshPhysicalMaterial({ color: '#ffc02a', metalness: .35, roughness: .2, clearcoat: 1, emissive: '#ff9d00', emissiveIntensity: .55 }); this.hoop = new Group(); const tube = new Mesh(new TorusGeometry(.86, .17, 20, 60), gold), core = new Mesh(new TorusGeometry(.86, .075, 12, 60), new MeshBasicMaterial({ color: '#fffbe0', toneMapped: false })); core.position.z = .12; this.spin = new Group(); this.spin.add(tube, core); this.hoopGlow = this.flare('#ffdf70', 4.6); this.hoop.add(this.hoopGlow, this.spin); s.add(this.hoop);
    this.star = new Group(); this.starBody = new Mesh(star(.9), new MeshPhysicalMaterial({ color: '#ffd12e', roughness: .22, clearcoat: 1, emissive: '#ffa200', emissiveIntensity: .45 })); this.starGlow = this.flare('#ffe9a0', 3.6); this.star.add(this.starGlow, this.starBody); s.add(this.star);
    // Kabarcıklar
    const n = this.N = 90, g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('size', new BufferAttribute(new Float32Array(n), 1)); this.air = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.u, dpr: this.dpr = { value: 1 } }, vertexShader: 'attribute float size; uniform float dpr; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=size*dpr; }', fragmentShader: WATER + 'void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if(r>1.) discard; float e=smoothstep(.62,.95,r)*smoothstep(1.,.93,r), h=smoothstep(.34,.0,length(p-vec2(-.36,-.38))); gl_FragColor=vec4(vec3(.78,.96,1.),(e*.75+h*.9+.07)*(.45+.55*lit));' + OUT + '}' })); this.air.frustumCulled = false; this.air.renderOrder = 12; s.add(this.air);
  }
  flare(color, s) { const o = new Sprite(new SpriteMaterial({ map: this.dot, color, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); o.scale.setScalar(s); o.position.z = -.3; o.renderOrder = 6; return o; }
  pic(name, kind, seed, part = [0, 0, 1, 1]) {
    const map = this.pics[name], k = kind === 2 ? 14 : 12, o = new Mesh(new PlaneGeometry(1, 1, kind === 2 ? k : 3, kind === 2 ? 1 : k), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { ...this.u, map: { value: map }, kind: { value: kind }, seed: { value: seed * 1.7 }, part: { value: part }, far: { value: 0 }, alpha: { value: 1 }, glow: { value: 0 } }, vertexShader: PIC_V, fragmentShader: PIC_F })); if (kind < 2) o.geometry.translate(0, .5, 0);
    o.ratio = map.image.width * part[2] / (map.image.height * part[3]); this.s.add(o); return o;
  }
  // Deniz dibinde duranlar: x ekran eninin oranı, z ekran yüksekliğinin katı kadar geride, h boyu.
  plants() {
    const q = (i, j) => ['mercanlar', [i * .5, j * .5, .5, .5]], L = [['kaya', .10, -.95, .24, 0], [q(1, 0), .17, -.5, .26, 0], [q(0, 1), .30, -1.1, .34, 1], ['mercan', .84, -.9, .30, 0], ['sunger', .93, -.45, .20, 0], [q(0, 0), .74, -.55, .26, 1], ['denizotu', .05, -.3, .22, 1], ['denizotu', .40, -.75, .20, 1], [q(1, 1), .58, -.8, .22, 0], ['kaya', .66, -1.35, .26, 0], [q(0, 1), .97, -1.3, .36, 1], ['mercan', .24, -1.6, .30, 0], ['denizotu', .88, -.2, .17, 1], ['sunger', .47, -1.5, .22, 0], [q(1, 0), .52, -.35, .15, 0]];
    this.reef = L.map(([n, x, z, h, k], i) => { const [name, part] = Array.isArray(n) ? n : [n]; return Object.assign(this.pic(name, k, i, part), { at: { x, z, h } }); });
  }
  // Denizaltı: burnu +x'e bakar, birimi beam.js'teki boydur (s).
  sub(color) {
    const g = new Group(), paint = new MeshPhysicalMaterial({ color, roughness: .26, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .9 }), cream = new MeshPhysicalMaterial({ color: '#fff1d6', roughness: .35, clearcoat: .8 }), brass = new MeshPhysicalMaterial({ color: '#ffc24a', metalness: .9, roughness: .25, clearcoat: .4 }), dark = new MeshPhysicalMaterial({ color: '#24304a', roughness: .5, metalness: .3 }), add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
    const hull = pts => new LatheGeometry(pts.map(([a, b]) => new Vector2(b, a)), 48).rotateZ(-Math.PI / 2), H = u => Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.4)) * .44, line = (a, b, o = 0) => Array.from({ length: 41 }, (_, i) => { const u = a + (b - a) * i / 40; return [u * .86, Math.max(.001, H(u) + o)]; });
    add(hull(line(-1, 1)), paint, 0, -.22); add(hull(line(.52, .72, .012)), cream, 0, -.22); add(hull(line(-.74, -.58, .012)), cream, 0, -.22);
    const keel = add(new CapsuleGeometry(.10, .78, 8, 20).rotateZ(Math.PI / 2), dark, -.02, -.66); keel.scale.z = 1.5; for (const z of [-.24, .24]) { const k = add(new CapsuleGeometry(.05, .62, 6, 14).rotateZ(Math.PI / 2), brass, 0, -.72, z); k.renderOrder = 1; }
    // Pencereler iki yanda da vardır, denizaltı hangi yöne baksa görünür.
    const glass = new MeshPhysicalMaterial({ color: '#8fe9ff', roughness: .05, clearcoat: 1, emissive: '#3fc8f0', emissiveIntensity: .55 }); for (const z of [-1, 1]) for (const x of [-.40, .02]) { const R = H(x / .86) * .985; const f = add(new TorusGeometry(.135, .038, 12, 36), brass, x, -.25, z * R); add(new CircleGeometry(.125, 32), glass, x, -.25, z * (R + .008)).rotation.y = z < 0 ? Math.PI : 0; f.rotation.x = z * .06; }
    const base = add(new TorusGeometry(.43, .055, 14, 56), brass, .02, .13); base.rotation.x = Math.PI / 2; add(new CylinderGeometry(.42, .42, .02, 40), dark, .02, .10);
    const dome = add(new SphereGeometry(.50, 48, 32, 0, TAU, 0, 2.02), new MeshPhysicalMaterial({ color: '#dff8ff', transparent: true, opacity: .20, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.5, depthWrite: false }), .02, .36); dome.renderOrder = 8;
    // Camdaki parıltı: iki yana da konur, öndeki görünür.
    for (const z of [-1, 1]) { const q = add(new TorusGeometry(.43, .016, 8, 24, .75), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75, depthWrite: false }), .02, .37, z * .2); q.rotation.z = z > 0 ? 1.9 : .5; q.scale.y = .98; q.renderOrder = 9; }
    // Dümen, pervane ve far
    const fin = new Shape(); fin.moveTo(0, 0); fin.bezierCurveTo(-.10, .20, -.22, .30, -.34, .32); fin.lineTo(-.30, 0); fin.closePath(); const plate = new ExtrudeGeometry(fin, { depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 3 }).translate(0, 0, -.025); for (const a of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) add(plate, cream, -.50, -.22 + Math.cos(a) * .22, Math.sin(a) * .22).rotation.x = a;
    add(new CylinderGeometry(.09, .13, .16, 24).rotateZ(Math.PI / 2), dark, -.88, -.22); const prop = new Group(); prop.position.set(-.97, -.22, 0); g.add(prop); add(new SphereGeometry(.075, 20, 14), brass, 0, 0, 0, prop); for (let i = 0; i < 4; i++) { const b = add(new SphereGeometry(1, 18, 12), brass, 0, 0, 0, prop); b.scale.set(.022, .125, .062); b.position.set(0, Math.cos(i * TAU / 4) * .14, Math.sin(i * TAU / 4) * .14); b.rotation.set(i * TAU / 4, .5, 0, 'XYZ'); }
    const hoop = add(new TorusGeometry(.29, .034, 12, 44), brass, -.95, -.22); hoop.rotation.y = Math.PI / 2; const lamp = new MeshBasicMaterial({ color: '#fff8d8', toneMapped: false }); add(new CylinderGeometry(.16, .11, .16, 32).rotateZ(-Math.PI / 2), brass, .86, -.22); add(new CircleGeometry(.135, 32).rotateY(Math.PI / 2), lamp, .946, -.22);
    const beam = add(new ConeGeometry(.85, 3.2, 40, 1, true).rotateZ(Math.PI / 2).translate(1.6, 0, 0), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { ...this.u, k: { value: 1 } }, vertexShader: 'varying float vA, vE; void main(){ vA=clamp(position.x/3.2,0.,1.); vec4 w=modelViewMatrix*vec4(position,1.); vE=abs(normalize(normalMatrix*normal).z); gl_Position=projectionMatrix*w; }', fragmentShader: 'uniform float k, lit; varying float vA, vE; void main(){ float f=pow(1.-vA,1.7)*pow(vE,1.5)*.42*k*(1.-.62*lit); gl_FragColor=vec4(vec3(1.,.94,.70)*f,f); }' }), .94, -.22); beam.renderOrder = 5;
    const seat = new Group(); seat.position.set(.02, .36, 0); g.add(seat); g.rotation.order = 'ZYX'; this.s.add(g); const flare = this.flare('#fff2b0', .9); flare.position.set(1.0, -.22, 0); g.add(flare); return Object.assign(g, { prop, beam, seat, flare });
  }
  rubber() {
    const g = new Group(), y = new MeshPhysicalMaterial({ color: '#ffcf1f', roughness: .3, clearcoat: .9 }), o = new MeshPhysicalMaterial({ color: '#ff7a14', roughness: .35, clearcoat: .8 }), k = new MeshBasicMaterial({ color: '#1a1426' }), w = new MeshBasicMaterial({ color: '#ffffff' }), add = (r, m, x, Y, z, s = [1, 1, 1]) => { const e = new Mesh(new SphereGeometry(r, 32, 22), m); e.position.set(x, Y, z); e.scale.set(...s); g.add(e); return e; };
    add(.27, y, 0, -.30, 0, [1.05, .8, 1]); add(.235, y, 0, .02, .02); add(.10, o, 0, -.05, .235, [1.25, .36, 1.1]); add(.085, o, 0, -.085, .215, [1.05, .34, 1]); for (const s of [-1, 1]) { add(.062, w, s * .092, .085, .190, [1, 1.15, .6]); add(.043, k, s * .088, .083, .216, [1, 1.2, .5]); add(.015, w, s * .088 + .014, .107, .236); add(.12, y, s * .26, -.28, .02, [.45, .8, 1.1]); } add(.05, y, .02, .25, 0, [.6, 1.3, .6]).rotation.z = -.4; return g;
  }

  size(W, H) { const k = Math.min(1, 1600 / Math.max(W, H)) * this.scale * Math.min(2, Math.max(1, 1200 / Math.max(W, H))), w = Math.round(W * k), h = Math.round(H * k), c = this.r.domElement; this.dpr.value = w / W; if (c.width !== w || c.height !== h) { this.r.setPixelRatio(1); this.r.setSize(w, h, false); } }
  build(W, H, U, cam) {
    const key = [W, H, cam].join(); if (key === this.id) return; this.id = key; const D = this.D = H * 2.6, c = this.cam, far = H * 2.4, k = (D + far) / D; this.W = W; this.H = H; Object.assign(c, { fov: 2 * Math.atan(H / 2 / D) * 180 / Math.PI, aspect: W / H, near: D * .4, far: D + far * 1.2 }); c.position.set(W / 2, -H / 2, D); c.updateProjectionMatrix(); this.u.unit.value = H;
    this.far.visible = !cam; this.far.scale.set(W * k * 1.02, H * k * 1.02, 1); this.far.position.set(W / 2, -H / 2, -far); this.far.material.uniforms.crop.value = Math.min(1, W / H / (2048 / 768)); this.bed.material.uniforms.clear.value = cam ? 1 : 0;
    this.floor = -H * (H > W ? .955 : .965); this.bed.scale.set(W * k * 1.3, 1, H * 3.3); this.bed.position.set(W / 2, this.floor, -H * .75); this.rays.scale.set(W * 1.3, H * 1.3, 1); this.rays.position.set(W / 2, -H / 2, -H * .25); this.rays.visible = !cam;
    const small = clamp(W / H, .62, 1.2) * .92; for (const o of this.reef) { const { x, z, h } = o.at, q = (D - z * H) / D, s = h * H * small; o.position.set(W / 2 + (x - .5) * W * q * 1.02, this.floor - H * .02, z * H); o.scale.set(s * o.ratio, s, 1); o.material.uniforms.far.value = clamp(-z * .46, 0, .8); o.renderOrder = -5 + z * 2; o.visible = !cam || z > -1; }
  }
  // sub: iki denizaltının yeri, ring: halka, star: yıldız, jelly: denizanaları; hepsi ekran pikseli.
  render({ W, H, U, s, cam, t, dt, shine, subs, ring, star, jelly }) {
    this.build(W, H, U, cam); if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(W, H);
    const lit = clamp(shine * 1.05 + .06, 0, 1), D = this.D; this.u.t.value = t % 3600; this.u.lit.value = cam ? .55 + lit * .45 : lit; this.key.intensity = 1.5 + lit * 1.5; this.sky.intensity = .7 + lit * .9; this.s.environmentIntensity = .55 + lit * .5;
    subs.forEach((o, k) => {
      const g = this.subs[k], dir = k ? -1 : 1; g.position.set(o.x, -o.y + Math.sin(t * 2 + k * 2) * s * .04, 0); g.scale.setScalar(s); g.rotation.set(Math.sin(t * 1.3 + k) * .05, k ? Math.PI + .42 : -.42, -o.tilt * dir); g.prop.rotation.x = t * 11; g.beam.material.uniforms.k.value = 1 + o.glow; g.beam.visible = !cam; g.flare.scale.setScalar(.8 + o.glow * 1.6 + Math.sin(t * 3 + k) * .05);
      const face = (k ? -1 : 1) * .45 + (k ? Math.PI : 0); if (o.robot) { if (this.bot.root.parent !== g.seat) g.seat.add(this.bot.root); this.bot.set(pose({ y: -.335 + (o.mood === 'sevinc' ? Math.abs(Math.sin(t * 9)) * .03 : 0), s: .40, yaw: (k ? -Math.PI - .42 : .42) + dir * .5, pitch: -.02, hy: Math.sin(t * .8) * .12, hp: .02, hr: Math.sin(t * 1.1) * .05, face: o.mood, look: [dir * .35, -clamp(o.tilt * 2, -.6, .6)], R: [-.5, -.5, .35], L: [.5, -.5, .35] }), t, { blink: t % 4.3 < .13 ? 1 : 0 }); }
      else { if (this.duck.parent !== g.seat) g.seat.add(this.duck); this.duck.rotation.set(0, face - (k ? .42 : -.42), Math.sin(t * 2.2) * .06); this.duck.position.y = .06 + (o.mood === 'sevinc' ? Math.abs(Math.sin(t * 9)) * .07 : 0); }
    });
    this.hoop.visible = !!ring && ring.a > .02; if (ring) { this.hoop.position.set(ring.x, -ring.y, 0); this.hoop.scale.setScalar(ring.r * Math.max(.05, ring.a)); this.spin.rotation.set(Math.sin(t * 2.3) * .28, Math.sin(t * 1.9) * .55, t * .8); this.hoopGlow.material.opacity = (.62 + .14 * Math.sin(t * 5)) * ring.a; }
    this.star.visible = !!star; if (star) { this.star.position.set(star.x, -star.y, 0); this.star.scale.setScalar(star.r * (1 + star.k * .8)); this.starBody.rotation.set(0, Math.sin(t * 1.7) * .6 + star.k * 6, Math.sin(t * 2) * .13); this.starBody.scale.setScalar(Math.max(.01, 1 - star.k)); this.starGlow.material.opacity = .55 * (1 - star.k); }
    this.jelly.forEach((o, i) => { const j = jelly[i]; o.visible = !!j; if (j) { o.position.set(j.x, -j.y - j.r * .55, 1); o.scale.set(j.r * 3.1 * o.ratio, j.r * 3.1, 1); } });
    this.shoal(W, H, t, shine);
    // Kabarcıklar: yarısı denizin dibinden, yarısı pervanelerden yükselir.
    const a = this.air.geometry.attributes, half = this.N * .5; for (let i = 0; i < this.N; i++) {
      if (i < half) { const u = (t * (.045 + hash(i) * .05) + hash(i + 50)) % 1, z = -hash(i + 9) * H; a.position.setXYZ(i, W / 2 + (hash(i % 9 + 70) - .5 + (hash(i) - .5) * .05) * W * 1.2 + Math.sin(t * 2 + i) * H * .006, this.floor + u * H * 1.05, z); a.size.array[i] = H * (.006 + hash(i + 31) * .013) * Math.min(1, (1 - u) * 6, u * 9); continue; }
      const k = i % 2, o = subs[k], u = (t * (.55 + hash(i) * .3) + hash(i + 50)) % 1, back = k ? 1 : -1; a.position.setXYZ(i, o.x + back * s * (.95 + u * .3) + Math.sin(i + t * 5) * s * .05, -o.y - s * .22 + u * u * s * 1.7 + (hash(i + 4) - .5) * s * .3, 2); a.size.array[i] = s * (.05 + hash(i + 31) * .12) * Math.min(1, (1 - u) * 3, u * 8);
    } a.position.needsUpdate = a.size.needsUpdate = true;
    this.r.render(this.s, this.cam); return this.r.domElement;
  }
  shoal(W, H, t, shine) {
    const D = this.D;
    // Balıklar ışık çoğaldıkça gelir: önce tek tek, sonra sürü halinde.
    this.fish.forEach((o, i) => {
      const f = clamp(shine * 13 - i * .42 - .3, 0, 1), herd = i % 13 < 8, dir = i < 13 ? 1 : -1, z = -(herd ? .35 + hash(i + 3) * .3 : .5 + hash(i + 3) * .8) - (i > 12 ? .35 : 0), q = 1 - z * H / D, base = herd ? (i > 12 ? .55 : .1) + (i % 13 % 4) * .055 + hash(i) * .03 : hash(i + 9), v = .021 + (herd ? 0 : hash(i) * .012) + (i > 12 ? .006 : 0), X = ((base + t * v) % 1.3 + 1.3) % 1.3 - .15, Y = herd ? (i > 12 ? .30 : .56) + ((i % 13) >> 2) * .055 + hash(i + 5) * .04 + Math.sin(t * .5 + (i > 12 ? 2 : 0)) * .03 : .16 + hash(i + 21) * .6, w = H * (herd ? .10 : .14) * (.85 + hash(i + 7) * .3) * clamp(W / H, .7, 1);
      o.visible = f > 0; if (!f) return; o.position.set(W / 2 + ((dir > 0 ? X : 1 - X) - .5) * W * q, -(H / 2 + (Y - .5) * H * q) + Math.sin(t * 1.3 + i) * H * .006, z * H); o.scale.set(w * -dir, w / o.ratio, 1); const m = o.material.uniforms; m.alpha.value = f; m.far.value = clamp(-z * .42, .1, .6); o.renderOrder = -3 + z;
    });
  }
  sleep() { this.id = null; }
}
