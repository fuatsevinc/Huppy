// Mikrop avının üç boyutlu sahnesi: el, kir, mikroplar, köpük, su ve mercek. three.js ve resimler yalnızca bu oyun açılınca iner.
// Elin resimleri tools/el ile üretilir: kirli ve temiz hali ayrı resimdir, hangi yerin kirli görüneceğine burada karar verilir. Ekran birimi pikseldir, y aşağı doğru eksidir.
import { BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, HalfFloatType, IcosahedronGeometry, InstancedMesh, LatheGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshPhysicalMaterial, NoColorSpace, NeutralToneMapping, Object3D, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Texture, TorusGeometry, TubeGeometry, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2, MAX = 8, CREW = 8, SUDS = 11, V = (x, y, z = 0) => new Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// Ten renkleri: resmin rengiyle çarpılır. Avuç içi her tende daha açıktır.
const TONES = [[1, 1, 1], [.36, .25, .19], [.66, .54, .44], [1.06, 1.03, 1]];
const NOISE = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15; }`;

const skinMat = () => new ShaderMaterial({ transparent: true, side: DoubleSide,
  uniforms: { clean: { value: null }, dirty: { value: null }, face: { value: null }, win: { value: new Vector4() }, spots: { value: Array.from({ length: MAX }, () => new Vector4()) }, line: { value: 9 }, light: { value: V(0, 0, 1) }, tone: { value: V(1, 1, 1) }, flip: { value: 1 }, shade: { value: new Vector4() }, t: { value: 0 }, fine: { value: 1 }, rinse: { value: 0 } },
  vertexShader: `varying vec2 vP; varying vec3 vN; varying vec3 vW; void main(){ vP=position.xy; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float; varying vec2 vP; varying vec3 vN; varying vec3 vW; uniform sampler2D clean,dirty,face; uniform vec4 win,shade; uniform vec4 spots[${MAX}]; uniform float line,flip,t,fine,rinse; uniform vec3 light,tone; ${NOISE}
  void main(){
    vec2 uv=vec2((vP.x-win.x)/(win.y-win.x),(vP.y-win.z)/(win.w-win.z)); vec4 a=texture2D(clean,uv); if(a.a<.03) discard; vec3 c=pow(a.rgb,vec3(2.2));
    c*=mix(tone,sqrt(tone),clamp((c.r+c.g)*.35,0.,1.));
    // Kir: her yerin kendi lekesi, kenarı düzensiz. Suyun geçtiği yer temizdir.
    float m=0.; for(int i=0;i<${MAX};i++){ vec4 s=spots[i]; if(s.w<=0.) continue; float d=distance(vP,s.xy)/s.z; m=max(m,s.w*(1.-smoothstep(1.15,1.75,d+(fbm(vP/s.z*2.2+s.xy*40.)-.5)*.7))); }
    float wave=line+(fbm(vec2(vP.x*9.,t*2.))-.5)*.12; float washed=smoothstep(-.02,.04,vP.y-wave); m*=1.-washed; vec3 d=pow(texture2D(dirty,uv).rgb,vec3(2.2)); c=mix(c,d,m);
    // Yakından bakınca görünen ince doku; büyütme artınca resim bulanık kalmaz.
    float g=vn(vP*fine*2.)*.5+vn(vP*fine*5.)*.5; c*=1.+(g-.5)*.16;
    vec4 f=texture2D(face,uv); vec2 b=(f.xy*2.-1.)*vec2(flip,1.); vec3 n=normalize(vN); if(n.z<0.) n=-n; n=normalize(n+vec3(b*1.1,0.)); float wet=washed*step(line,8.);
    vec2 drop=vec2(vn(vec2(vP.x*60./(win.y-win.x),vP.y*14./(win.w-win.z)+t*rinse*9.)),vn(vec2(vP.x*70./(win.y-win.x)+9.,vP.y*20./(win.w-win.z)+t*rinse*7.)))-.5; n=normalize(n+vec3(drop,0.)*wet*(.15+.5*rinse));
    vec3 L=normalize(light), Lo=normalize(vec3(-.5,.55,.75)), H=normalize(L+vec3(0,0,1)); c*=1.+.55*(dot(n,L)-dot(n,Lo)); float gloss=(1.-f.z)*(1.-m*.6)+wet*.6; float s=pow(max(dot(n,H),0.),mix(22.,150.,clamp(gloss,0.,1.)))*mix(.03,.5,clamp(gloss*gloss,0.,1.)); c+=s*vec3(1.,.97,.93);
    // Merceğin elin üstüne düşen gölgesi: halka koyu, ortası hafif.
    if(shade.w>0.){ float q=distance(vW.xy,shade.xy)/shade.z; c*=1.-shade.w*(.34*smoothstep(1.35,.95,q)*smoothstep(.55,1.,q)+.12*smoothstep(1.2,.6,q)); }
    gl_FragColor=vec4(c,smoothstep(.12,.7,a.a));
    #include <colorspace_fragment>
  }` });
const glassMat = () => new ShaderMaterial({ transparent: true, depthWrite: false,
  uniforms: { view: { value: null }, back: { value: null }, tilt: { value: new Vector2() }, show: { value: 1 } },
  vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `precision highp float; varying vec2 vP; uniform sampler2D view,back; uniform vec2 tilt; uniform float show;
  vec3 look(vec2 p){ vec2 u=p*.5+.5; vec4 a=texture2D(view,u); return a.rgb+texture2D(back,u).rgb*(1.-a.a); }
  void main(){ float r=length(vP); vec2 p=vP*(.80+.17*r*r*r); vec3 c=vec3(look(p*(1.-.012*r*r)).r,look(p).g,look(p*(1.+.012*r*r)).b);
    c*=1.-.42*smoothstep(.72,1.,r); vec2 q=vP-tilt*.5; c+=vec3(.9,.97,1.)*(.17*smoothstep(.93,.86,length(q))*smoothstep(.60,.9,length(q-vec2(.16,-.2)))*smoothstep(-.1,.75,dot(q,vec2(-.62,.78))));
    vec2 w=(q-vec2(-.43,.5))*mat2(.86,.5,-.5,.86); float pane=smoothstep(.15,.12,abs(w.x))*smoothstep(.10,.07,abs(w.y))*smoothstep(.0,.018,abs(w.x))*smoothstep(.0,.016,abs(w.y)); c+=pane*.42; c+=.35*pow(r,14.)*vec3(.7,.9,1.);
    gl_FragColor=vec4(c,show);
    #include <colorspace_fragment>
  }` });
const waterMat = () => new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, low: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `precision highp float; varying vec2 vP; uniform float t,low; ${NOISE}
  void main(){ float x=vP.x*26., s=vn(vec2(x,vP.y*2.6+t*5.))*.6+vn(vec2(x*2.7,vP.y*5.+t*8.))*.4, y=vP.y-low-(vn(vec2(x*.5,t*3.))-.5)*.10; float edge=smoothstep(0.,.03,y), foam=smoothstep(.10,0.,y)*edge; float a=edge*(.10+.55*smoothstep(.52,.8,s))+foam*.55; a*=smoothstep(1.,.9,vP.y)*smoothstep(0.,.08,vP.x)*smoothstep(1.,.92,vP.x);
    gl_FragColor=vec4(mix(vec3(.45,.78,.92),vec3(1.),smoothstep(.6,.85,s)+foam),a);
    #include <colorspace_fragment>
  }` });

// ---- mikroplar: elektron mikroskobu görüntülerindeki biçimler, canlı renklerle. Yüzleri yoktur.
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const o = new Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrix(); const c = g.index ? g.toNonIndexed() : g.clone(); c.applyMatrix4(o.matrix); return c; };
const spike = (from, dir, len, r) => { const g = new CylinderGeometry(r * .35, r, len, 5, 1), o = new Object3D(); o.position.copy(from).addScaledVector(dir, len / 2); o.quaternion.setFromUnitVectors(V(0, 1, 0), dir); o.updateMatrix(); const c = g.toNonIndexed(); c.applyMatrix4(o.matrix); return c; };
const tail = (pts, r) => new TubeGeometry(new CatmullRomCurve3(pts), 22, r, 5).toNonIndexed();
const GERMS = [
  // Çubuk: kısa tüyler ve uzun kamçılar.
  () => { const p = [at(new CapsuleGeometry(.3, .8, 10, 20), 0, 0, 0, 0, 0, Math.PI / 2)]; for (let i = 0; i < 46; i++) { const a = i * 2.4, x = -.62 + 1.24 * (i + .5) / 46, d = V(Math.abs(x) > .45 ? x * .8 : 0, Math.cos(a), Math.sin(a)).normalize(); p.push(spike(V(clamp(x, -.4, .4), 0, 0).addScaledVector(d, .27), d, .16, .014)); } for (const [y, z] of [[.1, .05], [-.12, .08], [0, -.1]]) p.push(tail([V(-.6, y, z), V(-.85, y * 2 + .12, z), V(-1.1, y * 2 - .14, z), V(-1.35, y * 3 + .1, z), V(-1.6, y * 3, z)], .018)); return p; },
  // Salkım: birbirine yapışmış toplar.
  () => [[0, 0, .1, .36], [.44, .12, 0, .34], [-.38, .22, 0, .35], [.1, .48, -.05, .33], [-.12, -.42, 0, .35], [.36, -.32, .05, .33], [-.5, -.22, -.05, .31], [.1, .06, .42, .33]].map(([x, y, z, r], i) => { const g = new IcosahedronGeometry(r, 4), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const u = V(q.getX(k), q.getY(k), q.getZ(k)), b = 1 + .035 * Math.sin(u.x * 24 + i) * Math.sin(u.y * 26) * Math.sin(u.z * 22); q.setXYZ(k, u.x * b, u.y * b, u.z * b); } g.computeVertexNormals(); return at(g, x, y, z); }),
  // Dikenli top.
  () => { const p = [at(new SphereGeometry(.44, 28, 20), 0, 0, 0)]; for (let i = 0; i < 38; i++) { const y = 1 - 2 * (i + .5) / 38, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = V(r * Math.cos(a), y, r * Math.sin(a)); p.push(spike(d.clone().multiplyScalar(.42), d, .17, .035), at(new SphereGeometry(.066, 8, 6), d.x * .61, d.y * .61, d.z * .61)); } return p; },
  // Burgu.
  () => [new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const t = i / 39; return V(-1 + 2 * t, Math.cos(t * TAU * 2.6) * .24, Math.sin(t * TAU * 2.6) * .24); })), 110, .135, 12).toNonIndexed(), at(new SphereGeometry(.135, 12, 10), -1, .24, 0), at(new SphereGeometry(.135, 12, 10), 1, Math.cos(TAU * 2.6) * .24, Math.sin(TAU * 2.6) * .24)],
];
const TINT = [['#57b52a', '#d8ff9a'], ['#8f35d8', '#f0c4ff'], ['#e8502c', '#ffd2b0'], ['#13a5b8', '#bff8ff']];
const germMat = ([c, rim]) => new MeshPhysicalMaterial({ color: c, roughness: .34, clearcoat: .7, clearcoatRoughness: .25, sheen: 1, sheenColor: new Color(rim), sheenRoughness: .35, emissive: new Color(c), emissiveIntensity: .16, envMapIntensity: .7, transparent: true });

function lens() {
  const steel = new MeshPhysicalMaterial({ color: '#dfe4ea', metalness: 1, roughness: .16, clearcoat: .6, envMapIntensity: 1.35 }), brass = new MeshPhysicalMaterial({ color: '#e0a845', metalness: 1, roughness: .2, clearcoat: .5, envMapIntensity: 1.3 }), wood = new MeshPhysicalMaterial({ color: '#5a2713', roughness: .32, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .8 });
  const g = new Group(), glass = glassMat(), pane = new Mesh(new SphereGeometry(1, 8, 4), glass), turned = (pts, m) => new Mesh(new LatheGeometry(pts.map(p => new Vector2(...p)), 36), m);
  const disc = new BufferGeometry(), pos = [0, 0, 0], idx = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU; pos.push(Math.cos(a), Math.sin(a), 0); if (i) idx.push(0, i, i + 1); } disc.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); disc.setIndex(idx); pane.geometry = disc; pane.renderOrder = 10;
  // Çerçeve: kalın çelik halka, içinde ince pirinç halka.
  const ring = new Mesh(new TorusGeometry(1.04, .062, 20, 96), steel), inner = new Mesh(new TorusGeometry(.985, .02, 10, 96), brass); ring.scale.z = 1.7; for (const o of [ring, inner]) o.renderOrder = 11;
  // Sap aşağı uzanır: boyun, bilezik, torna işi ahşap, uçta topuz.
  const neck = turned([[.05, -1.07], [.075, -1.1], [.06, -1.2], [.06, -1.3], [.1, -1.33], [.115, -1.36], [.115, -1.42]], steel), band = turned([[.115, -1.42], [.135, -1.43], [.135, -1.5], [.12, -1.52]], brass), grip = turned([[.12, -1.52], [.15, -1.6], [.165, -1.75], [.145, -1.95], [.14, -2.1], [.17, -2.35], [.185, -2.6], [.17, -2.8], [.13, -2.92]], wood), cap = turned([[.13, -2.92], [.15, -2.94], [.15, -3], [.1, -3.05], [0, -3.07]], brass);
  const body = new Group(); body.add(neck, band, grip, cap); for (const o of body.children) o.renderOrder = 9; g.add(pane, ring, inner, body); return { group: g, glass };
}

const image = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => no(new Error('el resmi inmedi: ' + url)); i.src = url; });
const tex = i => { const t = new Texture(i); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
async function part(root, S) {
  const [clean, dirty, face, bin] = await Promise.all([image(`${root}el/${S.id}-temiz.webp`), image(`${root}el/${S.id}-kirli.webp`), image(`${root}el/${S.id}-yuzey.webp`), fetch(`${root}el/${S.id}.bin`).then(r => { if (!r.ok) throw new Error('el ağı inmedi'); return r.arrayBuffer(); })]);
  const [n, m] = new Uint32Array(bin, 0, 2), p = new Int16Array(bin, 8, n * 3), q = new Int16Array(bin, 8 + n * 6, n * 3), g = new BufferGeometry(), pos = Float32Array.from(p, v => v / 16000); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(Float32Array.from(q, v => v / 100), 3)); g.setIndex(new BufferAttribute(new Uint16Array(bin, 8 + n * 12, m), 1));
  // Bir yerin derinliği: en yakın ön tepe noktaları.
  const depth = (x, y) => { let s = 0, w = 1e-9; for (let i = 0; i < n; i++) { const d = (pos[i * 3] - x) ** 2 + (pos[i * 3 + 1] - y) ** 2; if (d > .02 || q[i * 3 + 2] < 0) continue; const k = 1 / (d + 2e-5) ** 2; s += pos[i * 3 + 2] * k; w += k; } return s / w; };
  return { S, geo: g, clean: tex(clean), dirty: tex(dirty), face: tex(face), depth, cells: S.cells.map(([x, y]) => depth(x, y)) };
}
// İlk aşama hemen, ötekiler oyun sürerken iner. İnmezse kareler çizgi elle sürer (germs.js, flat).
export async function open(root, stages) { const s = new HandScene(); s.parts[0] = await part(root, stages[0]); s.rest_ = (async () => { for (let i = 1; i < stages.length; i++) for (let k = 0; !s.parts[i]; k++) try { s.parts[i] = await part(root, stages[i]); } catch (e) { console.error(e); if (k > 3) break; await new Promise(r => setTimeout(r, 1500 * 2 ** k)); } })(); return s; }

class HandScene {
  constructor() {
    this.parts = []; this.r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); this.r.toneMapping = NeutralToneMapping; this.r.setClearColor(0, 0); this.s = new Scene(); const p = new PMREMGenerator(this.r); this.s.environment = p.fromScene(new RoomEnvironment(), .03).texture; this.s.environmentIntensity = .9; p.dispose();
    const k = new DirectionalLight('#fff1dc', 2.2), f = new DirectionalLight('#b9d4ff', .8); k.position.set(-.6, 1, 1.4); f.position.set(1, .1, .5); this.s.add(k, f); this.cam = new PerspectiveCamera(20, 1, 1, 100);
    this.germs = GERMS.map((g, i) => { const geo = mergeGeometries(g().map(a => { a.deleteAttribute('uv'); return a; })); return { geo, mat: germMat(TINT[i]) }; }); this.icons = this.germs.map(g => this.icon(g));
    this.skin = skinMat(); this.hand = new Mesh(new BufferGeometry(), this.skin); this.outer = new Group(); this.inner = new Group(); this.inner.add(this.hand); this.outer.add(this.inner); this.s.add(this.outer);
    // Her mikrop yerinde küçük bir koloni durur.
    this.bugs = Array.from({ length: MAX }, () => this.germs.map(g => { const m = new InstancedMesh(g.geo, g.mat.clone(), CREW); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; this.inner.add(m); return m; }));
    const cells = 140; this.foam = new InstancedMesh(new IcosahedronGeometry(1, 2), new MeshPhysicalMaterial({ color: '#eef8fc', roughness: .2, clearcoat: 1, clearcoatRoughness: .04, iridescence: 1, iridescenceIOR: 1.4, transparent: true, opacity: .8, envMapIntensity: 1, emissive: '#a9d8ea', emissiveIntensity: .12 }), cells * SUDS); this.foam.frustumCulled = false; this.foam.renderOrder = 3; this.foam.count = 0; this.inner.add(this.foam);
    this.water = new Mesh(new PlaneGeometry(1, 1), waterMat()); this.water.renderOrder = 5; this.water.visible = false; this.inner.add(this.water);
    this.lens = lens(); this.front = new Scene(); this.front.environment = this.s.environment; this.front.environmentIntensity = 1; this.front.add(this.lens.group, k.clone(), f.clone()); this.rt = new WebGLRenderTarget(512, 512, { type: HalfFloatType, samples: 4 }); this.crop = document.createElement('canvas'); this.crop.width = this.crop.height = 256; this.back = new CanvasTexture(this.crop); this.back.colorSpace = SRGBColorSpace; this.back.generateMipmaps = false; this.back.minFilter = LinearFilter; this.lens.glass.uniforms.view.value = this.rt.texture; this.lens.glass.uniforms.back.value = this.back; this.o = new Object3D(); this.k = -1;
  }
  // Karttaki küçük resim: mikrobun tek başına görünüşü.
  icon(g) { const s = new Scene(), c = new PerspectiveCamera(24, 1, .1, 20), m = new Mesh(g.geo, g.mat), k = new DirectionalLight('#fff', 2.4), z = 160, out = document.createElement('canvas'); s.environment = this.s.environment; k.position.set(-1, 1.5, 2); m.rotation.set(.35, -.5, .5); g.geo.computeBoundingSphere(); m.position.copy(g.geo.boundingSphere.center).multiplyScalar(-1).applyEuler(m.rotation); s.add(m, k); c.position.z = Math.min(3.1, g.geo.boundingSphere.radius) * 5; this.r.setSize(z, z, false); this.r.render(s, c); out.width = out.height = z; out.getContext('2d').drawImage(this.r.domElement, 0, 0); return out; }
  size(W, H) { if (this.W === W && this.H === H) return; this.W = W; this.H = H; const D = H * 2.8; this.r.setSize(W, H, false); Object.assign(this.cam, { fov: 2 * Math.atan(H / 2 / D) * 180 / Math.PI, aspect: W / H, near: D * .4, far: D * 1.8 }); this.cam.position.set(W / 2, -H / 2, D); this.cam.lookAt(W / 2, -H / 2, 0); this.cam.updateProjectionMatrix(); }
  // Ekran kartında yalnızca oynanan aşamanın resimleri durur; telefonda bellek taşmasın.
  use(k) {
    const p = this.parts[k]; if (!p || this.k === k) return; const o = this.parts[this.k]; if (o) for (const t of [o.clean, o.dirty, o.face]) t.dispose(); this.k = k; const u = this.skin.uniforms, w = u.win.value; w.fromArray(p.S.win); u.clean.value = p.clean; u.dirty.value = p.dirty; u.face.value = p.face; u.fine.value = 90 / (w.y - w.x); this.hand.geometry = p.geo;
  }
  // Başka oyuna geçilince büyük resimler bırakılır; dönülünce kendiliğinden yeniden yüklenir.
  sleep() { const o = this.parts[this.k]; if (o) for (const t of [o.clean, o.dirty, o.face]) t.dispose(); this.rt.dispose(); }

  render({ W, H, U, P, Q, t, back, line, need, hold }) {
    this.size(W, H); this.use(Q.k); const p = this.parts[Q.k], S = p?.S, u = this.skin.uniforms, L = Q.lens, seek = Q.phase === 'find' && L?.show > 0; this.outer.visible = !!p; if (!p) { this.r.render(this.s, this.cam); return this.r.domElement; }
    // El hafifçe salınır, mercek gezdikçe ona doğru döner. Yeni aşama yakınlaşarak açılır.
    const mx = P.mid.x, my = P.mid.y, dive = Q.phase === 'find' && Q.k ? ease(clamp(Q.t / 1, 0, 1)) : 1, z = P.s * (.42 + .58 * dive), lx = seek ? (L.x - mx) / W : 0, ly = seek ? (L.y - my) / H : 0; this.yaw = (this.yaw || 0) + (lx * .22 - (this.yaw || 0)) * .08; this.nod = (this.nod || 0) + (ly * .16 - (this.nod || 0)) * .08;
    const cx = (mx - P.X) / P.s, cy = (P.Y - my) / P.s, cz = p.depth0 ??= p.depth(...S.spots[0]); this.outer.position.set(mx, -my, 0); this.outer.scale.setScalar(z); this.outer.rotation.set(this.nod + Math.sin(t * .7) * .018, this.yaw + Math.sin(t * .53) * .03, 0); this.inner.scale.set(P.flip, 1, 1); this.inner.position.set(-cx, -cy, -cz);
    u.flip.value = P.flip; u.t.value = t; u.line.value = line; u.rinse.value = Q.phase === 'rinse' ? 1 : 0; u.tone.value.fromArray(TONES[Q.skin]).lerp(V(1, 1, 1), S.id === 'tirnak' ? 0 : .3); u.light.value.set(-.5 + Math.sin(t * .5) * .12 + lx * .5, .55 - ly * .4, .75);
    u.spots.value.forEach((s, i) => { const b = Q.bugs[i]; if (b) s.set(b.x0, b.y0, b.r, 1); else s.w = 0; }); if (seek) u.shade.value.set(L.x + L.R * .22, -L.y - L.R * .3, L.R, L.show * .9); else u.shade.value.w = 0;
    this.placeBugs(p, Q, t, line, need, hold); this.placeFoam(p, Q, t, line); this.water.visible = Q.phase === 'rinse';
    if (this.water.visible) { const [a, b, c, d] = S.span, h = d - c; this.water.scale.set((b - a) * 1.02, h * 1.35, 1); this.water.position.set((a + b) / 2, c + h * .4, cz + .3 * h / 2); this.water.material.uniforms.t.value = t; this.water.material.uniforms.low.value = clamp((line - (c + h * .4 - h * .675)) / (h * 1.35), 0, 1); }
    const G = this.lens;
    if (seek) {
      // Merceğin içi: aynı sahne, camın altındaki küçük pencereden yeniden çizilir; bu yüzden büyüyünce ayrıntı kaybolmaz.
      const q = L.R / (S.zoom * 1.02) * 1.25, w = q * 2; const x = this.crop.getContext('2d'); if (back) { x.fillStyle = '#d9f6ff'; x.fillRect(0, 0, 256, 256); const f = back.width / W, sx = L.x - q, sy = L.y - q; x.drawImage(back, sx * f, sy * f, w * f, w * f, 0, 0, 256, 256); this.back.needsUpdate = true; }
      for (const set of this.bugs) for (const m of set) { m.material.opacity = m.userData.in ?? 0; m.visible = m.material.opacity > .01; } u.shade.value.w = 0;
      this.cam.setViewOffset(W, H, L.x - q, L.y - q, w, w); this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(this.s, this.cam); this.r.setRenderTarget(null); this.cam.clearViewOffset(); u.shade.value.w = L.show * .9;
      G.group.position.set(L.x, -L.y, U * .12); G.group.scale.setScalar(L.R * (1 - .12 * U / (H * 2.8))); G.group.rotation.set(-L.tip * .9, L.turn * .9, Math.atan2(-L.dy, L.dx) - Math.PI / 2, 'YXZ'); G.glass.uniforms.tilt.value.set(L.turn, -L.tip).rotateAround(new Vector2(), -G.group.rotation.z); G.glass.uniforms.show.value = 1;
      G.turn ??= G.group.children[0]; G.turn.rotation.z = -G.group.rotation.z;   // görüntü sapla birlikte dönmez
    }
    for (const set of this.bugs) for (const m of set) { m.material.opacity = m.userData.out ?? 0; m.visible = m.material.opacity > .01; }
    this.r.render(this.s, this.cam); if (seek) { this.r.autoClear = false; this.r.clearDepth(); this.r.render(this.front, this.cam); this.r.autoClear = true; } return this.r.domElement;
  }
  placeBugs(p, Q, t, line, need, hold) {
    const { o } = this, k = Q.lens?.k || 1; this.bugs.forEach((set, i) => {
      const b = Q.bugs[i]; set.forEach((m, kind) => {
        const on = b && b.kind === kind && b.y < line; m.userData.in = m.userData.out = 0; if (!on) return; const z = b.z0 ??= p.depth(b.x, b.y);
        // Mercek yeterince yaklaşınca belirir; bulununca merceksiz de görünür.
        m.userData.in = b.found || !need ? 1 : clamp((k - need * .82) / (need * .15), 0, 1); m.userData.out = b.found ? clamp(b.age * 4, 0, 1) : 0; const pop = b.found && b.age < .4 ? 1 + .5 * Math.sin(b.age / .4 * Math.PI) : 1, shy = 1 + .12 * clamp(b.held / hold, 0, 1) * Math.sin(t * 22);
        for (let j = 0; j < CREW; j++) { const h = n => hash(i * 31 + j * 7 + n), a = j ? j * 2.4 + h(1) : 0, d = j ? b.r * (.5 + .45 * Math.sqrt(j / CREW)) : 0, w = b.r * (j ? .2 + .09 * h(2) : .4) * pop * shy, s = t * (.5 + h(3)) + h(4) * TAU; o.position.set(b.x + Math.cos(a) * d + Math.sin(s) * b.r * .05, b.y + Math.sin(a) * d + Math.cos(s * 1.3) * b.r * .05, z + w * .55); o.rotation.set(Math.sin(s * .8) * .5, Math.cos(s * .7) * .5, h(5) * TAU + Math.sin(s) * .35); o.scale.setScalar(w); o.updateMatrix(); m.setMatrixAt(j, o.matrix); } m.instanceMatrix.needsUpdate = true;
      });
    });
  }
  placeFoam(p, Q, t, line) {
    const { S, cells } = p, { o } = this; let n = 0; if (Q.phase !== 'find' && Q.phase !== 'clean') S.cells.forEach(([x, y], i) => { const f = clamp(Q.foam[i], 0, 1); if (f <= 0 || y > line) return;
      for (let j = 0; j < SUDS && n < this.foam.instanceMatrix.count; j++) { const h = q => hash(i * 13 + j * 3.7 + q), r = S.gap * (.13 + .5 * h(1) ** 3.2) * f, a = h(2) * TAU, d = S.gap * .82 * Math.sqrt(h(3)); o.position.set(x + Math.cos(a) * d + Math.sin(t * 1.4 + i) * S.gap * .04, y + Math.sin(a) * d, cells[i] + r * .35 + S.gap * .3 * h(4)); o.rotation.set(0, 0, 0); o.scale.setScalar(r * (1 + .05 * Math.sin(t * 3 + i + j))); o.updateMatrix(); this.foam.setMatrixAt(n++, o.matrix); } });
    this.foam.count = n; this.foam.visible = n > 0; this.foam.instanceMatrix.needsUpdate = true;
  }
}
