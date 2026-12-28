// Hayvan hikâyelerinin üç boyutlu dünyası: yol, dal, orman, uzak manzara, hava ve yolun üstündekiler. three.js ve resimler yalnızca bu oyunlar açılınca iner.
// Resimler tools/yaban ile üretilir ve ışığı içlerinde taşır; bu yüzden burada gerçek zamanlı gölge hesabı yoktur, telefon yorulmaz. z ileriye doğru eksidir.
import { BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, Object3D, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, Texture, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget } from 'three';
import { EYE, view } from './wild.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const LONG = 90, GAPS = 5;
// sincap-uzak ChatGPT'nin çizimidir (HUP-310), alt çeyreği kesilmiştir. Havalar: sis rengi ve uzaklığı, güneşin rengi, yere düşen ışık, yağan şey (0 yaprak, 1 yağmur, 2 kar, 3 çiçek yaprağı, 4 ateş böceği).
// Geceler gündüz manzarasının boyanmış halidir: dye göğün rengi, moon ay, veil patilerin üstüne düşen karanlık, lift yoldakilerin karanlıkta seçilmesi.
const AIR = {
  guz: { far: 'sincap-uzak', ground: 'zemin-guz', leaf: 'yaprakli-guz', fog: [.86, .52, .25], sun: [1, .78, .42], len: 44, light: [1.18, 1.0, .82], fall: 0, moss: 1, rays: .8 },
  firtina: { far: 'uzak-firtina', ground: 'zemin-guz', leaf: 'yaprakli-guz', fog: [.27, .28, .31], sun: [.42, .44, .5], len: 26, light: [.50, .53, .62], fall: 1, moss: .8, rays: 0 },
  kis: { far: 'uzak-kis', ground: 'zemin-kis', leaf: 'yaprakli-kis', fog: [.80, .84, .92], sun: [1, .9, .78], len: 42, light: [1.26, 1.28, 1.36], fall: 2, moss: 0, rays: .4 },
  bahar: { far: 'uzak-bahar', ground: 'zemin-bahar', leaf: 'yaprakli-bahar', fog: [.70, .80, .66], sun: [1, .95, .72], len: 50, light: [1.16, 1.14, .92], fall: 3, moss: 1, rays: .8 },
  aksam: { far: 'uzak-bahar', ground: 'zemin-bahar', leaf: 'yaprakli-bahar', fog: [.88, .60, .36], sun: [1, .68, .34], len: 46, light: [1.22, .95, .70], fall: 4, moss: 1, rays: .9, dye: [1.14, .82, .60] },
  gece: { far: 'uzak-bahar', ground: 'zemin-bahar', leaf: 'yaprakli-bahar', fog: [.075, .125, .21], sun: [.34, .46, .66], len: 34, light: [.40, .52, .78], fall: 4, moss: 1, rays: .5, dye: [.10, .17, .33], moon: 1, veil: '#0a1638', lift: 1.05 },
  kisgece: { far: 'uzak-kis', ground: 'zemin-kis', leaf: 'yaprakli-kis', fog: [.14, .20, .33], sun: [.40, .52, .74], len: 38, light: [.42, .54, .84], fall: 2, moss: 0, rays: .35, dye: [.12, .19, .36], moon: 1, veil: '#0a1638', lift: 1.05 },
};
const NOISE = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }`;
// Bütün yüzeyler aynı kıvrımı, sisi ve güneşi paylaşır. bend: yolun uzakta kıvrılması.
const VERT = `uniform vec2 bend; uniform float run, time; varying vec2 vU; varying vec3 vW; varying vec3 vN; varying float vD;
  vec4 place(vec4 w){ vD=max(0.,cameraPosition.z-w.z); vW=w.xyz; float d=max(0.,vD-5.); w.xy+=bend*d*d; return projectionMatrix*viewMatrix*w; }`;
const FRAG = `precision highp float; uniform vec3 fog, sun, light; uniform float len, run, time, bolt; varying vec2 vU; varying vec3 vW; varying vec3 vN; varying float vD; ${NOISE}
  float sunny(){ vec3 v=normalize(vW-cameraPosition); return pow(max(dot(v,normalize(vec3(0.,.25,-1.))),0.),10.); }
  vec3 misty(vec3 c){ float f=1.-exp(-pow(vD/len,1.35)); float s=sunny(); return mix(c*(1.+bolt*1.2),mix(fog,sun*1.15,s*.65)+bolt*.35,f)+sun*s*.10; }`;

const image = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => no(new Error('resim inmedi: ' + url)); i.src = url; });
const tex = (i, wrap) => { const t = new Texture(i); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; if (wrap) t.wrapS = t.wrapT = RepeatWrapping; t.needsUpdate = true; return t; };

export async function open(root, A) {
  const at = n => image(`${root}yaban/${n}.webp?v=2`), names = [...new Set([...A.food, ...A.parts, ...A.trash, ...A.hunters, A.baby, A.behind, A.paw, A.home, A.low, A.rock, A.high, A.mound, A.treat, A.prey, 'yaprak', ...[0, 1, 2, 3].map(i => `${A.hawk}-${i}`)])].filter(Boolean);
  const [bark, barkN, words, ...pics] = await Promise.all([at('kabuk'), at('kabuk-n'), import(`../i18n/yaban/${A.file}.js`).then(m => m.default), ...names.map(at)]);
  return new Wild(at, A, tex(bark, true), tex(barkN, true), words, Object.fromEntries(names.map((n, i) => [n, pics[i]])));
}

class Wild {
  constructor(at, A, bark, barkN, words, pics) {
    Object.assign(this, { at, A, words, pics, airs: {}, tex: {} }); this.r = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); this.r.outputColorSpace = 'srgb-linear'; this.r.setClearColor(0, 1); this.cam = new PerspectiveCamera(60, 1, .08, 400); this.s = new Scene(); this.scale = 1; this.slow = 0;
    this.u = { bend: { value: new Vector2() }, run: { value: 0 }, time: { value: 0 }, bolt: { value: 0 }, fog: { value: new Vector3() }, sun: { value: new Vector3() }, light: { value: new Vector3(1, 1, 1) }, len: { value: 40 }, ground: { value: null }, leaf: { value: null }, far: { value: null }, dye: { value: new Vector3(1, 1, 1) }, moon: { value: 0 }, moss: { value: 1 }, gaps: { value: Array.from({ length: GAPS }, () => new Vector2(-999, 0)) }, bark: { value: bark }, barkN: { value: barkN } };
    this.sky(); this.floor(); this.trees(); this.leaves(); this.branch(); this.falling(); this.rays(); this.things = []; this.finish();
  }
  mat(vertex, fragment, extra = {}, o = {}) { return new ShaderMaterial({ uniforms: { ...this.u, ...extra }, vertexShader: VERT + vertex, fragmentShader: FRAG + fragment, ...o }); }
  add(g, m, order = 0) { const o = new Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; this.s.add(o); return o; }
  sky() {
    // Manzara resmi eş dikdörtgendir; alt çeyreği kesilmiştir. Orta sütunu ileriye, güneşe bakar.
    this.dome = this.add(new SphereGeometry(300, 48, 32), this.mat('varying vec3 vL; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vD=0.; vN=vec3(0.); vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }',
      `varying vec3 vL; uniform sampler2D far; uniform vec3 dye; uniform float moon; void main(){ vec3 d=normalize(vL); float a=atan(d.x,-d.z)/6.28318+.5, e=(asin(clamp(d.y,-1.,1.))/3.14159+.5-.25)/.75; vec3 c=textureGrad(far,vec2(a,e),dFdx(d.xy)*.2,dFdy(d.xy)*.2).rgb; c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),moon*.6)*dye; if(moon>0.){ vec3 m=normalize(vec3(-.15,.27,-.95)); float k=distance(d,m), st=h21(floor(vec2(a*420.,e*300.))); c+=vec3(.75,.85,1.)*step(.9965,st)*smoothstep(.1,.35,d.y)*(.4+.6*fract(st*7131.)); float cr=vn((d-m).xy*70.)*.5+vn((d-m).xy*150.)*.3; c+=vec3(.95,.97,1.)*smoothstep(.052,.048,k)*(1.05-cr*.55)+vec3(.30,.42,.66)*(exp(-k*7.)*.55); } vec3 hz=mix(fog,sun*1.15,moon*.65*pow(max(dot(d,normalize(vec3(0.,.25,-1.))),0.),10.)); c=mix(c,hz,smoothstep(.02+moon*.24,-.12+moon*.16,d.y)); float s=pow(max(dot(d,normalize(vec3(0.,.25,-1.))),0.),24.); c+=sun*s*.28+bolt*.6; gl_FragColor=vec4(c,1.); }`, {}, { side: DoubleSide, depthWrite: false }), -10);
  }
  floor() {
    const g = new PlaneGeometry(150, LONG + 30, 60, 60); g.rotateX(-Math.PI / 2); g.translate(0, 0, -LONG / 2 + 10); this.ground = this.add(g, this.mat('void main(){ vec4 w=modelMatrix*vec4(position,1.); float z=w.z-run; w.y+=smoothstep(2.6,9.,abs(w.x))*(.55*sin(z*.21+w.x*.5)+.5*sin(w.x*.33+z*.13)+.55); vU=vec2(w.x,z); vN=vec3(0.,1.,0.); gl_Position=place(w); }',
      // Aynı dokunun iki ayrı ölçüsü karışır ki döşeme göze çarpmasın; yaprakların arasından süzülen ışık yola uzun lekeler bırakır.
      `uniform sampler2D ground; void main(){ vec2 p=vU*.36; vec3 a=texture2D(ground,p).rgb, b=texture2D(ground,p.yx*.63+.31).rgb; vec3 c=mix(a,b,smoothstep(.35,.65,vn(vU*.32))); float path=smoothstep(2.4,.6,abs(vU.x+.35*sin(vU.y*.18))); c*=1.-.16*path; float d=vn(vec2(vU.x*1.1,vU.y*.32))*.6+vn(vec2(vU.x*2.3+4.,vU.y*.7))*.4; float l=smoothstep(.42,.66,d); c*=light*mix(.58,1.34,l); c+=sun*l*.05; gl_FragColor=vec4(misty(c),1.); }`));
  }
  bark_(extra) { return `uniform sampler2D bark,barkN; uniform float moss; ${extra} vec3 wood(vec2 q,vec3 n,float up){ vec3 c=texture2D(bark,q).rgb, b=texture2D(barkN,q).rgb*2.-1.; vec3 t=normalize(cross(vec3(0.,1.,.01),n)); vec3 m=normalize(n+t*b.x*.9+vec3(0.,1.,0.)*b.y*.5); vec3 L=normalize(vec3(.35,.45,-.8)); float k=.42+.62*max(0.,dot(m,L))+.30*max(0.,dot(m,normalize(vec3(-.4,.6,.7)))); vec3 v=normalize(cameraPosition-vW); float rim=pow(1.-max(0.,dot(m,v)),3.); float g=smoothstep(.35,.75,up+vn(q*vec2(9.,7.))*.5-.18+b.z*.0)*moss; c=mix(c,vec3(.36,.42,.10)*(.55+.9*vn(q*70.))*(.7+.5*vn(q*18.)),g*.86); c*=k*light; return c+sun*rim*.30; }`; }
  trees() {
    const g = new CylinderGeometry(.34, .5, 17, 14, 12, true); g.translate(0, 8, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + 1.5 * Math.exp(-Math.max(0, y) * 1.5) * (.6 + .4 * Math.sin(a * 5)) + .1 * Math.sin(a * 3 + y * .7); p.setX(i, p.getX(i) * f + .16 * Math.sin(y * .5)); p.setZ(i, p.getZ(i) * f); } g.computeVertexNormals();
    const n = 74, m = this.mat(`attribute vec4 spot; uniform float drop; void main(){ vec3 q=position; float s=spot.z; q.xz*=s; float a=spot.w*6.28; q.y*=1.+drop*.09; q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz; float z=mod(spot.y+run,${LONG}.)-${LONG - 6}.; vec4 w=vec4(spot.x+q.x+(spot.w-.5)*q.y*.16,q.y-drop,z+q.z,1.); vU=vec2(uv.x*2.*floor(1.+s)+spot.w*7.,position.y*.34); vec3 n=normal; n.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xz; vN=n; gl_Position=place(w); }`, this.bark_('') + ' void main(){ vec3 n=normalize(vN); vec3 c=wood(vU,n,.55*(1.-smoothstep(-15.,3.5,vW.y))+.35*max(0.,-n.x)); gl_FragColor=vec4(misty(c),1.); }', { drop: this.drop = { value: 0 } });
    this.spots = Array.from({ length: n }, (_, i) => { const near = i < 26, side = i % 2 ? 1 : -1; return [side * (near ? 3.3 + hash(i) * 2.4 : 6 + hash(i) * 21), (near ? (i >> 1) / 13 + hash(i + 9) * .04 : hash(i + 50)) * LONG, .55 + hash(i + 3) * .95, hash(i + 7)]; });
    const o = new InstancedMesh(g, m, n); g.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(this.spots.flat()), 4)); o.frustumCulled = false; this.s.add(o);
  }
  // Yapraklı dallar: ağaçların tepesi, yolun üstündeki kemer ve yol kenarındaki çalılar.
  leaves() {
    const L = []; this.spots.forEach(([x, z, s], i) => { const n = Math.abs(x) < 6 ? 13 : 7; for (let k = 0; k < n; k++) { const h = q => hash(i * 17 + k * 3.7 + q), a = h(1) * TAU, r = (1 + h(2) * 2.6) * s, y = 4.6 + h(3) * 7.5; L.push([x + Math.cos(a) * r - Math.sign(x) * (Math.abs(x) < 6 ? h(5) * 2.2 : 0), y, z + Math.sin(a) * r, 2.2 + h(4) * 2.2, h(6)]); } });
    for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1; L.push([s * (3 + hash(i + 200) * 9), .45 + hash(i + 201) * .35, hash(i + 202) * LONG, 1.1 + hash(i + 203) * 1.1, hash(i + 204)]); }
    const g = new PlaneGeometry(1, 1), m = this.mat(`attribute vec3 spot; attribute vec2 look; uniform float drop; void main(){ float k=floor(look.y*3.99); float a=(fract(look.y*5.3)-.5)*1.5, w0=time*(1.+look.y)+look.y*40.; vec3 q=position*look.x; float sw=sin(w0)*.05*look.x*(position.y+.5); q.x+=sw; float t=(fract(look.y*13.7)-.5)*1.4; q.xy=mat2(cos(t),sin(t),-sin(t),cos(t))*q.xy; q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz; float z=mod(spot.z+run,${LONG}.)-${LONG - 6}.; float X=spot.x; if(drop>0.) X+=(X<0.?-1.:1.)*max(0.,3.5+look.x*.45-abs(X)); vec4 w=vec4(X+q.x,spot.y*(1.+drop*.11*fract(look.y*3.3))-drop+q.y,z+q.z,1.); vU=(uv+vec2(mod(k,2.),floor(k/2.)))*.5; vN=vec3(look.y,position.y,0.); gl_Position=place(w); }`,
      `uniform sampler2D leaf; void main(){ vec4 a=texture2D(leaf,vU,-.7); if(a.a<.42||vD<1.3) discard; vec3 c=a.rgb/max(a.a,.6); float s=sunny(); c*=light*(.62+.5*fract(vN.x*31.)+.35*vN.y); c*=1.+s*.35; c+=c*sun*s*.45; gl_FragColor=vec4(misty(c),1.); }`, { drop: this.drop }, { side: DoubleSide });
    const o = new InstancedMesh(g, m, L.length); g.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(0, 3))), 3)); g.setAttribute('look', new InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(3))), 2)); o.frustumCulled = false; this.s.add(o); this.crown = o; this.crowns = L.length;
  }
  // Üstünde koşulan kalın dal. Boşlukların yeri gaps içindedir; kesik uçlar koyu görünür.
  branch() {
    const g = new CylinderGeometry(2.1, 2.1, LONG + 12, 40, 160, true); g.rotateX(Math.PI / 2); g.translate(0, -2.1, -LONG / 2 + 8);
    this.log = this.add(g, this.mat('void main(){ vec4 w=modelMatrix*vec4(position,1.); float z=w.z-run; w.y+=.10*sin(z*.7+w.x*2.)+.05*sin(z*1.9); w.x+=.12*sin(z*.35); vU=vec2(atan(position.x,position.y+2.1)/6.28318*6.,z*.42); vN=normalize(vec3(position.x,position.y+2.1,0.)); gl_Position=place(w); }',
      this.bark_(`uniform vec2 gaps[${GAPS}];`) + ` void main(){ float z=vU.y/.42; float edge=9.; for(int i=0;i<${GAPS};i++){ float d=abs(z+gaps[i].x+gaps[i].y*.5)-gaps[i].y*.5+.22*sin(vU.x*14.)+.12*sin(vU.x*31.); edge=min(edge,d); } if(edge<0.) discard; vec3 n=normalize(vN); if(!gl_FrontFacing){ gl_FragColor=vec4(misty(vec3(.10,.055,.03)),1.); return; } vec3 c=wood(vU,n,n.y*.62); float l=smoothstep(.40,.68,vn(vec2(vW.x*1.3,z*.45))); c*=mix(.66,1.3,l); c=mix(vec3(.62,.40,.20)*light,c,smoothstep(0.,.10,edge)); gl_FragColor=vec4(misty(c),1.); }`, {}, { side: DoubleSide }));
  }
  falling() {
    const n = 150, g = new PlaneGeometry(1, 1), d = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) d[i] = hash(i * 1.37 + 5); g.setAttribute('spot', new InstancedBufferAttribute(d, 4));
    this.kind = { value: 0 }; this.leafPic = { value: tex(this.pics.yaprak) };
    const m = this.mat(`attribute vec4 spot; uniform float kind; void main(){ float v=kind==1.?13.:kind==2.?1.1:.9; if(kind==4.){ float Z=-mod(spot.z*22.-run,22.)+1.; vU=uv; vN=vec3(.5+.5*sin(time*(1.3+spot.w*2.)+spot.x*60.),0.,0.); vec3 o=vec3((spot.x-.5)*13.+sin(time*.5+spot.w*40.)*.9,.25+spot.y*2.7+sin(time*.8+spot.x*30.)*.35,Z); gl_Position=place(vec4(cameraPosition.x*.6+o.x+position.x*.17,o.y+position.y*.17,o.z,1.)); return; } float y=9.*(1.-fract(spot.y+time*v/9.*(0.7+spot.w*.6))); float z=-22.*fract(spot.z-run/22.*0.-time*.01)+0.; z=-mod(spot.z*22.-run,22.)+1.; vec3 c=vec3((spot.x-.5)*15.+(kind==1.?-y*.12:sin(time*.9+spot.w*30.)*.8),y-.6,z); vec3 q=position; if(kind==1.) q*=vec3(.012,.62,1.); else if(kind==2.) q*=.055+.05*spot.w; else { q*=kind==3.?.11:.24+.12*spot.w; float a=time*(1.5+spot.w*3.)+spot.x*40., b=time*2.1+spot.y*50.; q.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.yz; q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy; } vU=uv; vN=vec3(spot.w,0.,0.); gl_Position=place(vec4(cameraPosition.x*.6+c.x+q.x,c.y+q.y,c.z+q.z,1.)); }`,
      `uniform float kind; uniform sampler2D pic; void main(){ if(vD<.7) discard; vec4 c; if(kind==1.) c=vec4(.75,.80,.9,.34); else if(kind==2.) c=vec4(1.,1.,1.,smoothstep(.5,.2,distance(vU,vec2(.5)))*.95); else if(kind==4.){ float r=distance(vU,vec2(.5)); gl_FragColor=vec4(1.,.93,.42,(smoothstep(.14,.03,r)+.34*smoothstep(.5,.0,r))*vN.x*vN.x); return; } else if(kind==3.) c=vec4(1.,.82,.88,smoothstep(.5,.4,length((vU-.5)*vec2(1.,1.7)))); else { c=texture2D(pic,vU); c.rgb*=light*(.55+.45*vN.x+.35*sunny()); } if(c.a<.05) discard; gl_FragColor=vec4(kind==1.?c.rgb:misty(c.rgb),c.a); }`, { kind: this.kind, pic: this.leafPic }, { transparent: true, depthWrite: false, side: DoubleSide });
    const o = new InstancedMesh(g, m, n); o.frustumCulled = false; o.renderOrder = 6; this.s.add(o);
  }
  // Ağaçların arasından süzülen ışık huzmeleri.
  rays() {
    const n = 9, g = new PlaneGeometry(1, 1); g.translate(0, .5, 0); const d = []; for (let i = 0; i < n; i++) d.push((i % 2 ? 1 : -1) * (1.5 + hash(i + 70) * 8), hash(i + 71) * 50, 1.1 + hash(i + 72) * 2, hash(i + 73)); g.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(d), 4)); this.ray = { value: 1 };
    const o = new InstancedMesh(g, this.mat('attribute vec4 spot; void main(){ float z=-mod(spot.y-run*.8,50.)+4.; vec3 q=vec3(position.x*spot.z,position.y*15.,0.); q.x+=q.y*(.30-spot.x*.05); vU=uv; vN=vec3(spot.w); gl_Position=place(vec4(spot.x+q.x,q.y-1.,z,1.)); }', 'uniform float ray; void main(){ float a=smoothstep(0.,.5,vU.x)*smoothstep(1.,.5,vU.x)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.6,vU.y); a*=.55+.45*vn(vec2(vU.x*7.+vN.x*9.,time*.25)); a*=smoothstep(2.,9.,vD); gl_FragColor=vec4(sun*a*.20*ray,1.); }', { ray: this.ray }, { transparent: true, blending: 2, depthWrite: false, side: DoubleSide }), n); o.frustumCulled = false; o.renderOrder = 5; this.s.add(o);
  }
  // Yolun üstündeki resimli şeyler. Resim hep oyuncuya bakar, altında gölgesi durur.
  card(i) {
    if (this.things[i]) return this.things[i]; const g = new PlaneGeometry(1, 1), pic = { value: null }, tint = { value: new Vector4(1, 1, 1, 1) }, spin = { value: 0 };
    const c = new Mesh(g, this.mat('uniform float spin; void main(){ vec2 k=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); vec2 q=position.xy*k; q=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*q; vec4 w=vec4(modelMatrix[3].xyz+vec3(q,0.),1.); vU=uv; vN=vec3(0.); gl_Position=place(w); }', 'uniform sampler2D pic; uniform vec4 tint; void main(){ vec4 c=texture2D(pic,vU,-.6); if(c.a*tint.a<.02) discard; vec3 k=c.rgb*mix(vec3(1.),light,.7)*tint.rgb; gl_FragColor=vec4(misty(k),c.a*tint.a); }', { pic, tint, spin }, { transparent: true, side: DoubleSide })); c.frustumCulled = false; c.renderOrder = 3;
    const f = new PlaneGeometry(1, 1); f.rotateX(-Math.PI / 2); const dark = { value: .5 }, mark = { value: 0 }, d = new Mesh(f, this.mat('void main(){ vec4 w=modelMatrix*vec4(position,1.); vU=uv; vN=vec3(0.); gl_Position=place(w); }', `uniform float dark, mark; float dot_(vec2 p,vec2 c,vec2 r){ return smoothstep(1.15,.85,length((p-c)/r)); }
      void main(){ vec2 p=vU*2.-1.; float a=smoothstep(1.,.15,length(p)); vec3 c=vec3(.03,.015,.01); if(mark>0.5){ a=dot_(p,vec2(0.,-.35),mark>1.5?vec2(.5,.42):vec2(.34,.40)); for(int i=0;i<4;i++){ float k=float(i)-1.5; a=max(a,dot_(p,vec2(k*(mark>1.5?.36:.27),(mark>1.5?.42:.45)-abs(k)*.12),mark>1.5?vec2(.17,.24):vec2(.10,.30))); } if(mark<1.5){ c=vec3(1.,.86,.42); } } gl_FragColor=vec4(misty(c),a*dark); }`, { dark, mark }, { transparent: true, depthWrite: false })); d.frustumCulled = false; d.renderOrder = 2; this.s.add(d, c);
    return this.things[i] = { c, d, pic, tint, spin, dark, mark };
  }
  texOf(n) { const p = this.pics[n]; return p && (this.tex[n] ||= tex(p)); }
  put(i, o, x, y, z, h, { spin = 0, alpha = 1, shade = .5, flip = 1, wide = 0, tint = 1, floor = 0 } = {}) {
    const k = this.card(i), t = this.texOf(o); k.d.visible = shade > 0; k.c.visible = !!t; if (t) { const r = t.image.width / t.image.height, w = wide || h * r; k.pic.value = t; k.c.position.set(x, y, -z); k.c.scale.set(w * flip, h, 1); if (flip < 0) k.c.scale.x = w; k.c.rotation.y = 0; k.spin.value = spin; tint *= this.lift; k.tint.value.set(tint, tint, tint, alpha); k.d.position.set(x, floor + .03, -z); k.d.scale.set(w * .95, 1, Math.max(.4, w * .32)); } k.mark.value = 0; k.dark.value = shade * alpha; return k;
  }
  // Son geçiş: hızda kenarlar akar, köşeler kararır, renkler ısınır.
  finish() {
    this.rt = new WebGLRenderTarget(2, 2, { samples: 4 }); this.rt.texture.colorSpace = NoColorSpace; this.fast = { value: 0 }; this.hot = { value: 1 }; const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.post = new Scene(); const m = new Mesh(q, new ShaderMaterial({ depthTest: false, uniforms: { pic: { value: this.rt.texture }, fast: this.fast, hot: this.hot, mid: this.mid = { value: new Vector2(.5, .55) } }, vertexShader: 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position,1.); }', fragmentShader: `precision highp float; varying vec2 vU; uniform sampler2D pic; uniform float fast,hot; uniform vec2 mid;
      float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      void main(){ vec2 d=vU-mid; float r=length(d*vec2(1.,.8)); float k=fast*smoothstep(.26,.75,r)*.10; float j=h21(gl_FragCoord.xy); vec3 c=vec3(0.); for(int i=0;i<7;i++) c+=texture2D(pic,vU-d*k*(float(i)+j)/7.).rgb; c/=7.; vec3 b=max(vec3(0.),texture2D(pic,vU,4.).rgb-.72); c+=b*vec3(1.,.8,.55)*.30*hot; c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.84); c=min(c,1.); c=c*c*(3.-2.*c)*.30+c*.70; c=mix(c,1.-exp(-c*1.55),.55); c*=1.-.55*smoothstep(.45,.95,r); gl_FragColor=vec4(c,1.); }` })); m.frustumCulled = false; this.rt.texture.generateMipmaps = true; this.rt.texture.minFilter = LinearMipmapLinearFilter; this.post.add(m); this.flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  size(W, H) { const w = Math.round(W * this.scale), h = Math.round(H * this.scale); if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.rt.setSize(w, h); const v = view(W, H); this.cam.fov = v.fov; this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); }
  // Hikâyenin havası ilk gerektiğinde iner; o ana kadar oyun düz çizimle sürer.
  need(name) { const a = AIR[name]; this.airs[name] ??= Promise.all([a.far, a.ground, a.leaf].map(this.at)).then(([f, g, l]) => { this.airs[name] = { ...a, name, far: tex(f), ground: tex(g, true), leaf: tex(l) }; this.airs[name].far.generateMipmaps = false; this.airs[name].far.minFilter = LinearFilter; }).catch(e => { console.error(e); delete this.airs[name]; }); const r = this.airs[name]; return r.name ? r : null; }
  use(a) { if (this.now === a) return; if (this.now) for (const t of [this.now.far, this.now.ground, this.now.leaf]) t.dispose(); this.now = a; const u = this.u; u.far.value = a.far; u.ground.value = a.ground; u.leaf.value = a.leaf; u.fog.value.fromArray(a.fog); u.sun.value.fromArray(a.sun); u.light.value.fromArray(a.light); u.len.value = a.len; u.moss.value = a.moss; u.dye.value.fromArray(a.dye || [1, 1, 1]); u.moon.value = a.moon || 0; this.lift = a.lift || 1; this.kind.value = a.fall; this.ray.value = a.rays; this.hot.value = a.fall === 1 ? .2 : 1; }
  // Gece patiler de karanlıkta kalır: resim bir kez boyanır, sonra saklanır.
  shaded(n) { const v = this.now?.veil, p = this.pics[n]; if (!v || !p) return p; if (this.dark_?.n !== n + v) { const c = document.createElement('canvas'); c.width = p.width; c.height = p.height; const x = c.getContext('2d'); x.drawImage(p, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .5; x.fillStyle = v; x.fillRect(0, 0, c.width, c.height); this.dark_ = { n: n + v, c }; } return this.dark_.c; }
  sleep() { if (this.now) for (const t of [this.now.far, this.now.ground, this.now.leaf]) t.dispose(); for (const t of Object.values(this.tex)) t.dispose(); this.rt.dispose(); this.now = null; }

  render({ g, Q, S, W, H, t, dt }) {
    const a = this.need(S.air) || this.now; if (!a) return null; this.use(a);
    // Telefon yetişemiyorsa çözünürlük küçülür.
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .55) { this.scale = Math.max(.55, this.scale - .15); this.slow = 0; }
    this.size(W, H); const u = this.u, high = S.place === 'dal', { tilt } = view(W, H), run = Q.s, e = g.wildEye(), still = Q.speed < .5; u.run.value = run; u.time.value = t; u.bolt.value = Q.bolt * (Math.sin(t * 60) > -.3 ? 1 : .3); const curve = S.kind === 'koru' || S.kind === 'kaz' ? 0 : 1; u.bend.value.set(curve * .0034 * Math.sin(run * .021 + Q.seed) + curve * .0014 * Math.sin(run * .05), curve * (.0009 * Math.sin(run * .033 + 2) - (high ? .0006 : .0003)));
    this.drop.value = high ? 8 : 0; this.ground.position.y = high ? -8 : 0; this.log.visible = high; const bob = still ? Math.sin(t * 1.6) * .012 : Q.air ? 0 : Math.abs(Math.sin(run * 1.15)) * .07; this.cam.position.set(e.x, e.y + bob - (Q.land || 0) * .5, 0); this.cam.rotation.set(-tilt + (Q.jolt || 0) * .06 * Math.sin(t * 40), 0, clamp(-Q.sway * .022, -.1, .1), 'YXZ'); this.dome.position.copy(this.cam.position); this.dome.rotation.y = u.bend.value.x * 40;
    const gaps = Q.things.filter(o => o.k === 'gap').slice(0, GAPS); u.gaps.value.forEach((v, i) => gaps[i] ? v.set(gaps[i].at, gaps[i].len) : v.set(-999, 0)); this.draw(g, Q, S, t, W, H);
    this.fast.value += ((Q.phase === 'oyna' && !still ? 1 : 0) - this.fast.value) * .06; this.mid.value.set(.5 + clamp(u.bend.value.x * 30, -.15, .15), .5 + Math.tan(tilt) / Math.tan(view(W, H).fov * Math.PI / 360) / 2);
    this.r.setRenderTarget(this.rt); this.r.render(this.s, this.cam); this.r.setRenderTarget(null); this.r.render(this.post, this.flat); return this.r.domElement;
  }
  draw(g, Q, S, t, W, H) {
    let n = 0; const A = this.A, far = o => clamp((60 - o) / 12, 0, 1), list = Q.things.map(o => ({ o, z: o.z ?? o.at - Q.s })).filter(p => p.z > -.5 && p.z < 60).sort((a, b) => b.z - a.z);
    for (const { o, z } of list) {
      const al = far(z), hover = Math.sin(t * 2.6 + (o.at || 0)) * .05;
      if (o.k === 'food') this.put(n++, o.art, o.x, o.y + hover, z, o.h, { spin: Math.sin(t * 2 + o.at) * .25, alpha: al, tint: 1.12, shade: S.place === 'dal' && o.y > .8 ? 0 : .5 });
      else if (o.k === 'hop') this.put(n++, o.art, o.x, o.y + .3, z, o.h, { spin: Math.cos(t * 8.4) * .12, alpha: al, tint: 1.1, shade: .6 - o.y * .5 });
      else if (o.k === 'trash') this.put(n++, o.art, o.x, .34, z, o.h, { alpha: al });
      else if (o.k === 'block') this.put(n++, o.art, o.x, .34, z, 1, { alpha: al, shade: .7 });
      else if (o.k === 'log') this.put(n++, o.art, 0, .3, z, .8, { wide: 5.6, alpha: al, shade: .7 });
      else if (o.k === 'fall') { const f = clamp((z - 7) / 9, 0, 1); this.put(n++, o.art, o.x, .42 + f * f * 9, z, .95, { wide: 2.5, spin: f * 1.6, alpha: al, shade: .25 + .5 * (1 - f) }); }
      else if (o.k === 'hawk') { const u = clamp((z - 1) / 13, 0, 1), f = Math.floor(t * 9) % 4; this.put(n++, `${A.hawk}-${u > .45 ? f : 1}`, o.x * (1 - u * .6) + Math.sin(u * 5) * u * 1.4, 1.05 + u * u * 6.5, z, 1.5, { spin: Math.sin(u * 6) * .25, alpha: far(z + 14), shade: .2 + .5 * (1 - u), wide: 3, tint: .72 }); }
      else if (o.k === 'print') { const k = this.card(n++); k.c.visible = false; k.d.visible = true; k.d.position.set(o.x, .05, -z); k.d.scale.set(o.own ? .42 : .7, 1, o.own ? .55 : .9); k.mark.value = o.own ? 1 : 2; k.dark.value = al * (o.own ? .95 : .85); }
      else if (o.k === 'foe') { const bird = o.y0 > 0, run = Math.abs(Math.sin(t * 7 + o.x0)) * .08; this.put(n++, bird ? `${A.hawk}-${Math.floor(t * 8) % 4}` : o.art, o.x, o.y + o.h / 2 + (o.fled ? 0 : run), z, o.h, { spin: bird ? .1 * Math.sin(t * 3) : Math.sin(t * 7 + o.x0) * .035, alpha: al * (1 - clamp((o.out || 0) / .9, 0, 1)), shade: bird ? .3 : .6 }); }
      else if (o.k === 'mound') { this.put(n++, A.mound, o.x, .36, z, .78, { alpha: o.empty ? .5 : 1, shade: .35 }); if (o.open) this.put(n++, A.treat || A.food[0], o.x, .7 + .5 * Math.min(1, 1 - Q.pause), z - .1, A.treat ? .8 : .55, { shade: 0, tint: 1.15 }); }
    }
    // Yavrular: 2-4'te önden koşar, 1-4'ün ve 2-5'in sonunda bekler. Bakan tilki yolun yanından çıkar.
    if (S.kind === 'saklan') for (let i = 0; i < 3; i++) { const hop = Q.speed > 1 ? Math.abs(Math.sin(t * 8 + i * 1.3)) * .22 : 0; this.put(n++, A.behind, (i - 1) * .85 + Math.sin(t + i) * .1, .42 + hop, 6.4 + (i % 2) * 1.1, .85, { spin: Math.sin(t * 8 + i) * .06 * (Q.speed > 1), shade: .55 }); }
    if (Q.watch) { const w = Q.watch, k = clamp(Math.min(w.t / .5, (3.4 - w.t) / .4), 0, 1); this.put(n++, w.art, w.side * (W > H ? 4.2 - k * 1.7 : 3.1 - k * 1.5), .95, 7.2, 1.9, { alpha: k, shade: .6, spin: Math.sin(t * 1.5) * .02 }); }
    if ((S.kind === 'bul' || S.kind === 'son') && Q.finish) this.put(n++, A.baby, 0, .62, 3.2, 1.25, { alpha: clamp((Q.finish - g.clock) < .6 ? 1 : 0, 0, 1), shade: .6 });
    if (S.kind === 'koru') for (const i of [-1, 1]) this.put(n++, A.behind, i * (W > H ? 1.5 : .85), .36, 3.3, .72, { shade: .5, spin: Math.sin(t * 3 + i) * .03 });
    for (; n < this.things.length; n++) this.things[n].c.visible = this.things[n].d.visible = false;
  }
}
