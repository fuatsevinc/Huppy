// Güneş sistemi'nin üç boyutlu sahnesi: kaynayan Güneş, dönen gezegenler, göktaşı kuşağı ve boşlukta süzülen maskot.
// Kurallar solar.js'te ekran noktalarıyla kalır. Kamera dik ve paraleldir: her şey düz çizimdeki yerinde ve boyundadır. Ölçü birimi ekranın kısa kenarının onda biridir.
// Yüzeyler public/gunes içindedir (tools/gunes/yap.py). Gezegenler kendi ışığını Güneş'ten alır: Güneş'e bakan yanları gündüz, öbür yanları gecedir.
import { Color, CustomBlending, DodecahedronGeometry, DoubleSide, Group, InstancedMesh, LinearFilter, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PlaneGeometry, RepeatWrapping, RingGeometry, ShaderMaterial, SphereGeometry, SRGBColorSpace, Texture, Vector3 } from 'three';
import { pose } from '../../tools/maskot/robot.js';
import { Garden } from './chess3d.js';
import { image } from './snake3d.js';
const NAMES = ['merkur', 'venus', 'dunya', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'], TAU = Math.PI * 2, ROCKS = 210, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// air: havanın kenardaki parıltısı ve gücü. bump: yüzeyin pürüzü. tilt: eksenin eğikliği. spin: dönüş hızı (Venüs ters döner).
const LOOK = {
  merkur: { air: ['#ffffff', 0], bump: 1.5, tilt: .03, spin: .10 }, venus: { air: ['#ffe2a0', .85], bump: 0, tilt: .05, spin: -.12 }, dunya: { air: ['#5db4ff', 1.15], bump: .5, tilt: -.41, spin: .22, cloud: 1 }, mars: { air: ['#ffb489', .5], bump: 1.2, tilt: -.44, spin: .2 },
  jupiter: { air: ['#ffe6c8', .4], bump: 0, tilt: -.05, spin: .3 }, saturn: { air: ['#fff0c4', .4], bump: 0, tilt: -.36, spin: .28, ring: [1.24, 2.15] }, uranus: { air: ['#c9fbff', .7], bump: 0, tilt: -1.32, spin: .2, thin: 1.3 }, neptun: { air: ['#7fb0ff', .9], bump: 0, tilt: -.49, spin: .22 },
};
export async function open(root) { const all = [...NAMES, 'bulut', 'halka'], pics = await Promise.all(all.map(n => image(`${root}gunes/${n}.webp?v=1`))), sky = await image(`${root}uzay/gok.webp?v=1`); return new Cosmos(Object.fromEntries(all.map((n, i) => [n, pics[i]])), sky); }

const NOISE = `float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*vn(p); p=p*2.03+7.1; a*=.5; } return v; }`;
const over = { transparent: true, depthWrite: false, premultipliedAlpha: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor };
// Gezegen: gündüz ve gece yanı, hava parıltısı, pürüz, bulut ve gölgesi, denizde Güneş'in yansıması, halkanın gölgesi. ghost: boş yerde duran saydam ışık resmi.
const BALL = `varying vec3 n, o; varying vec2 u; void main(){ u=uv; o=position; n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SKIN = `uniform sampler2D map, cloud, belt; uniform vec3 sun, air, axis; uniform float haze, bump, t, clouds, ghost, lift; uniform vec2 ring; varying vec3 n, o; varying vec2 u;
float lum(vec2 q){ return dot(texture2D(map,q).rgb,vec3(.33)); }
void main(){ vec3 N=normalize(n), c=texture2D(map,u).rgb; float rim=1.-max(N.z,0.);
if(ghost>.5){ float g=dot(c,vec3(.3,.5,.2)), a=.34+.70*pow(rim,2.0)+.05*sin(gl_FragCoord.y*.9+t*5.); vec3 k=mix(c,vec3(.50,.86,1.)*(.35+g),.55)*a; gl_FragColor=vec4(k,a*.8); return; }
if(bump>0.){ vec2 e=vec2(1./1024.,1./512.)*1.5; float a=lum(u); vec3 T=normalize(cross(vec3(0.,1.,.02),N)), B=cross(N,T); N=normalize(N-bump*((lum(u+vec2(e.x,0.))-a)*T+(lum(u+vec2(0.,e.y))-a)*B)); }
float d=dot(N,sun), day=smoothstep(-.16,.42,d), shade=1.; vec3 R=reflect(-sun,normalize(n));
if(clouds>.5){ float sea=smoothstep(.06,.24,c.b-max(c.r,c.g*.8)); vec2 q=vec2(u.x-t*.006,u.y); float w=texture2D(cloud,q).r, s=texture2D(cloud,q+vec2(.006,-.006)).r; c*=1.-.45*s*(1.-w); c+=vec3(1.,.9,.7)*sea*pow(max(R.z,0.),22.)*.9*(1.-w); c=mix(c,vec3(1.),w*.95); }
if(ring.y>0.){ float k=dot(axis,sun), h=-dot(axis,normalize(n)); if(h/k>0.){ float r=length(normalize(n)+sun*h/k), q=(r-ring.x)/(ring.y-ring.x); shade=1.-.5*smoothstep(.12,.3,q)*smoothstep(1.,.85,q)*smoothstep(.10,.32,abs(k)); } }
c=pow(c,vec3(1.12))*(lift+(1.30-lift)*day*shade*(.62+.38*max(d,0.)));
c+=air*haze*pow(rim,2.6)*(.12+.95*day); c*=mix(1.,.78,pow(rim,4.)*(1.-haze*.6));
gl_FragColor=vec4(pow(c,vec3(1.)),1.); }`;
const HALO = `uniform vec3 sun, air; uniform float haze; varying vec2 u; void main(){ vec2 p=(u-.5)*2.6; float r=length(p); if(r<.97) discard; float a=haze*exp(-(r-1.)*13.)*smoothstep(1.3,1.12,r)*(.10+.75*smoothstep(-.5,.8,dot(p/r,normalize(sun.xy+vec2(.0001))))); vec3 c=air*a; gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))*.8); }`;
const BELT = `uniform sampler2D belt; uniform vec3 sun; uniform vec2 ring; uniform float ghost; varying vec3 w; varying float q; void main(){ vec4 c=texture2D(belt,vec2(q,.5)); float a=c.a; if(ghost>.5){ a*=.34; gl_FragColor=vec4(mix(c.rgb,vec3(.5,.86,1.),.5)*a,a); return; } float k=dot(w,sun), s=(k<0.)?smoothstep(.96,1.05,length(w-sun*k)):1.; gl_FragColor=vec4(c.rgb*1.12*(.16+.84*s)*a,a); }`;

export class Cosmos extends Garden {
  constructor(pics, sky) { super(); this.solar = true; this.skyPic = sky; this.cam = new OrthographicCamera(-5, 5, 5, -5, 1, 100); this.cam.position.set(0, 0, 50); this.dress(pics); }
  table() {} board() {}
  men() { this.leaves.visible = false; const k = this.sun; k.castShadow = false; k.color.set('#ffe6bd'); k.intensity = 2.6; k.position.set(-20, 12, 22); this.r.shadowMap.enabled = false; }
  dress(pics) {
    const tex = (n, srgb = true) => { const t = new Texture(pics[n]); t.colorSpace = srgb ? '' : ''; t.wrapS = RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; }, cloud = tex('bulut'), belt = tex('halka'); belt.minFilter = LinearFilter; belt.generateMipmaps = false; belt.wrapS = 1001;
    const ball = new SphereGeometry(1, 64, 40), card = new PlaneGeometry(2.6, 2.6), no = { value: null }; this.time = { value: 0 }; this.planets = new Map();
    for (const k of NAMES) for (const ghost of [0, 1]) {
      const L = LOOK[k], g = new Group(), U = { map: k in this.maps_ ? this.maps_[k] : (this.maps_[k] = { value: tex(k) }), cloud: { value: cloud }, belt: { value: belt }, sun: { value: new Vector3(-.6, .4, .7) }, air: { value: new Color(L.air[0]) }, axis: { value: new Vector3(0, 1, 0) }, haze: { value: L.air[1] }, bump: { value: L.bump * 2.2 }, t: this.time, clouds: { value: L.cloud || 0 }, ghost: { value: ghost }, lift: { value: .2 }, ring: { value: { x: L.ring?.[0] || 0, y: L.ring?.[1] || 0 } } };
      const lean = new Group(), b = new Mesh(ball, new ShaderMaterial({ uniforms: U, vertexShader: BALL, fragmentShader: SKIN, ...(ghost ? over : {}) })); lean.rotation.set(L.ring ? .42 : L.thin ? .35 : .22, 0, L.tilt, 'XZY'); lean.add(b); g.add(lean); g.userData = { b, U, L, lean };
      if (!ghost && L.air[1]) { const h = new Mesh(card, new ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: HALO, ...over })); h.renderOrder = 2; g.add(h); }
      if (L.ring || L.thin) { const [a, z] = L.ring || [L.thin - .06, L.thin], m = new RingGeometry(a, z, 120, 1).rotateX(-Math.PI / 2), o = new Mesh(m, new ShaderMaterial({ uniforms: { ...U, thin: { value: L.thin ? 1 : 0 } }, side: DoubleSide, vertexShader: `varying vec3 w; varying float q; void main(){ q=(length(position)-${a.toFixed(3)})/${(z - a).toFixed(3)}; w=mat3(modelMatrix)*position/length(modelMatrix[0].xyz); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: L.ring ? BELT : `varying vec3 w; varying float q; uniform float ghost; void main(){ float a=(ghost>.5?.35:.85)*smoothstep(0.,.3,q)*smoothstep(1.,.7,q); gl_FragColor=vec4(vec3(.86,1.,1.)*a,a); }`, ...over })); o.renderOrder = 3; lean.add(o); g.userData.ring = o; }
      g.visible = false; this.s.add(g); this.planets.set(k + ghost, g);
    }
    // Dünya'nın Ay'ı.
    this.moon = new Mesh(new SphereGeometry(1, 28, 18), new ShaderMaterial({ uniforms: { ...this.planets.get('merkur0').userData.U, sun: { value: new Vector3() } }, vertexShader: BALL, fragmentShader: SKIN })); this.s.add(this.moon);
    // Güneş: kaynayan yüzey ve ışık tacı.
    const S = this.star = new Group(), plain = 'varying vec3 o, n; varying vec2 u; void main(){ u=uv; o=position; n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
    S.add(new Mesh(new SphereGeometry(1, 64, 40), new ShaderMaterial({ uniforms: { t: this.time }, vertexShader: plain, fragmentShader: `${NOISE} uniform float t; varying vec3 o, n; void main(){ vec3 p=o*3.2; float a=fb(p+vec3(0.,t*.05,t*.09)), b=fb(p*2.1+a*2.4-vec3(t*.10,0.,t*.05)), g=fb(o*17.+vec3(t*.3)), v=b*1.15+g*.35-.32; vec3 c=mix(vec3(.93,.27,.01),vec3(1.,.60,.06),smoothstep(.12,.48,v)); c=mix(c,vec3(1.,.90,.42),smoothstep(.42,.74,v)); c=mix(c,vec3(1.,1.,.86),smoothstep(.72,.95,v)); float z=max(normalize(n).z,0.); c=mix(c,vec3(1.,.46,.05),pow(1.-z,2.4)*.75)*(1.02+.16*z); gl_FragColor=vec4(c,1.); }` })));
    const crown = this.crown = new Mesh(new PlaneGeometry(6, 6), new ShaderMaterial({ uniforms: { t: this.time }, vertexShader: plain, fragmentShader: `${NOISE} uniform float t; varying vec2 u; void main(){ vec2 p=(u-.5)*6.; float r=length(p), a=0.; vec3 d=vec3(p/r,0.); float ray=fb(vec3(d.xy*3.4,t*.07))*1.2+fb(vec3(d.xy*9.,r*.6-t*.16))*.6; a=exp(-(r-1.)*2.5)*(.42+.75*ray)*smoothstep(3.,1.7,r)+.55*exp(-(r-1.)*11.); a=clamp(a,0.,1.); float f=fb(vec3(d.xy*5.+3.,t*.05)), tongue=smoothstep(.54,.70,f)*smoothstep(1.+.42*(f-.35)*2.,1.,r)*step(1.,r); vec3 c=mix(vec3(1.,.36,.03),vec3(1.,.80,.36),a)*a+vec3(1.,.44,.08)*tongue*.8; gl_FragColor=vec4(c,clamp(max(a*.86,tongue*.7),0.,1.)); }`, ...over })); crown.position.z = -.5; crown.renderOrder = -2; S.add(crown); this.s.add(S);
    // Mars ile Jüpiter arasındaki göktaşı kuşağı.
    const rock = new DodecahedronGeometry(1, 1), P = rock.attributes.position; for (let i = 0; i < P.count; i++) { const v = new Vector3().fromBufferAttribute(P, i).normalize(), k = .72 + .5 * hash(Math.round(v.x * 9) * 3.1 + Math.round(v.y * 9) * 7.7 + Math.round(v.z * 9) * 1.3); P.setXYZ(i, v.x * k, v.y * k * .8, v.z * k); } rock.computeVertexNormals(); this.rocks = new InstancedMesh(rock, new MeshStandardMaterial({ color: '#ffffff', roughness: .95, envMapIntensity: .45, flatShading: true }), ROCKS); this.rocks.frustumCulled = false; for (let i = 0; i < ROCKS; i++) this.rocks.setColorAt(i, new Color().setHSL(.07 + hash(i) * .03, .16 + hash(i + 3) * .16, .30 + hash(i + 5) * .26)); this.s.add(this.rocks);
  }
  get maps_() { return this.maps__ ||= {}; }
  seat(W, H, U) { const key = [W, H, U].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.k = U / 10; const c = this.cam; c.left = -W / 2 / this.k; c.right = -c.left; c.top = H / 2 / this.k; c.bottom = -c.top; c.updateProjectionMatrix(); this.back = null; }
  at(o, X, Y, z = 0) { o.position.set((X - this.W / 2) / this.k, (this.H / 2 - Y) / this.k, z); return o; }
  // Gökyüzü: kendi resmimiz ve yıldızlar bir kez boyanır, her karede kopyalanır. Kamerada elin arkasında kalır.
  sky(x, t) {
    const { W, H } = this; if (!this.back) {
      const k = Math.min(1.5, 1600 / Math.max(W, H)), c = this.back = document.createElement('canvas'), w = c.width = Math.round(W * k), h = c.height = Math.round(H * k), q = c.getContext('2d'), wide = W > H, P = this.skyPic, g = q.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0d0726'); g.addColorStop(.5, '#050516'); g.addColorStop(1, '#070b26'); q.fillStyle = g; q.fillRect(0, 0, w, h);
      const sw = P.width * (wide ? .72 : .34), sh = Math.min(P.height, sw * h / w), sx = P.width * (wide ? .26 : .42); q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { q.globalAlpha = .62; q.drawImage(P, sx, (P.height - sh) * .3, sw, sh, 0, 0, w, h); }
      for (let i = 0; i < 620; i++) { const s = hash(i + 9) ** 9, r = (.5 + s * 1.7) * k * Math.max(W, H) / 1280, X = hash(i) * w, Y = hash(i + 400.5) * h; q.globalAlpha = .25 + .7 * hash(i + 31); q.fillStyle = ['#ffffff', '#cfe2ff', '#ffe9c8', '#bcd2ff'][i % 4]; q.beginPath(); q.arc(X, Y, r, 0, TAU); q.fill(); if (s > .45) { const d = q.createRadialGradient(X, Y, 0, X, Y, r * 7); d.addColorStop(0, '#bcd4ff66'); d.addColorStop(1, '#bcd4ff00'); q.fillStyle = d; q.beginPath(); q.arc(X, Y, r * 7, 0, TAU); q.fill(); } }
    }
    x.drawImage(this.back, 0, 0, W, H); x.save(); const a0 = x.globalAlpha; x.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { x.globalAlpha = a0 * (.5 + .5 * Math.sin(t * (1 + i % 3 * .6) + i * 2.1)) ** 2; x.beginPath(); x.arc(hash(i + 60.5) * W, hash(i + 77.5) * H, this.k * (.012 + .008 * (i % 3)), 0, TAU); x.fill(); }
    // Arada bir kuyruklu yıldız geçer.
    const u = t % 17 / 2.6; if (u < 1) { const n = Math.floor(t / 17), X = W * (1.1 - 1.3 * u), Y = H * (.05 + .3 * hash(n + 2) + .22 * u), L = this.k * 2.6, g = x.createLinearGradient(X, Y, X + L, Y - L * .3); g.addColorStop(0, '#e9f6ffdd'); g.addColorStop(1, '#9fd0ff00'); x.globalAlpha = a0 * Math.sin(u * Math.PI) * .8; x.strokeStyle = g; x.lineCap = 'round'; x.lineWidth = this.k * .07; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + L, Y - L * .3); x.stroke(); } x.restore();
  }
  // star: { x, y, r } ya da boş. balls: { k, x, y, r, z, ghost }. belt: { x, y, a, b, w } kuşağın elipsi ve genişliği. robot: { x, y, z, joy }.
  render({ star, balls, belt, robot, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); this.time.value = t; const { k } = this;
    this.star.visible = !!star; if (star) { this.at(this.star, star.x, star.y, 0); this.star.scale.setScalar(star.r / k); this.star.children[0].rotation.y = t * .05; }
    for (const g of this.planets.values()) g.visible = false; this.moon.visible = false;
    for (const b of balls) {
      const g = this.planets.get(b.k + (b.ghost ? 1 : 0)), { U, L, lean } = g.userData, r = b.r / k; g.visible = true; this.at(g, b.x, b.y, b.z || 0); g.scale.setScalar(r); g.userData.b.rotation.y = t * L.spin + (b.k === 'dunya' ? 3.4 : b.k === 'jupiter' ? 1.2 : 0);
      if (star) { const X = star.x - b.x, Y = b.y - star.y, d = Math.hypot(X, Y) || 1; U.sun.value.set(X / d, Y / d, .62).normalize(); } else U.sun.value.set(-.58, .42, .70).normalize(); U.axis.value.set(0, 1, 0).applyEuler(lean.rotation); U.lift.value = .24;
      if (b.k === 'dunya' && !b.ghost && b.moon) { const a = t * .5, m = this.moon; m.visible = true; m.position.set(g.position.x + Math.cos(a) * r * 1.62, g.position.y + Math.sin(a) * r * .42, g.position.z + Math.sin(a) * r * 1.5); m.scale.setScalar(r * .23); m.material.uniforms.sun.value.copy(U.sun.value); }
    }
    const R = this.rocks; R.visible = !!belt; if (belt) { const { o } = this; for (let i = 0; i < ROCKS; i++) { const a = hash(i + 2) * TAU + t * (.012 + .006 * hash(i + 8)), w = (hash(i + 4) + hash(i + 6) - 1) * belt.w, s = .022 + .062 * hash(i + 1) ** 3; this.at(o, belt.x + Math.cos(a) * (belt.a + w), belt.y - Math.sin(a) * (belt.b + w * belt.b / belt.a), -6 + hash(i)); o.rotation.set(t * (.3 + hash(i)) + i, i * 2.1, t * .2); o.scale.setScalar(s); o.updateMatrix(); R.setMatrixAt(i, o.matrix); } R.instanceMatrix.needsUpdate = true; }
    this.bot.root.visible = !!robot; if (robot) this.mascot(robot, t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  mascot({ x, y, z, joy }, t) {
    const o = this.at(this.o, x, y, 8).position, s = z / this.k * .40; this.bot.root.position.copy(o);
    this.bot.set(pose({ x: o.x, y: o.y + Math.sin(t * 1.7) * .10 + s * .1, z: 8, s, yaw: .42 + Math.sin(t * .6) * .1, pitch: 0, roll: Math.sin(t * .9) * .10, hy: .3, hp: -.12, hr: Math.sin(t * 1.1) * .07, face: joy ? 'sevinc' : 'gulumse', look: [.55, .35], R: joy ? [-.75, .55, .3] : [-.72, -.35 + Math.sin(t * 1.9) * .12, .3], L: joy ? [.75, .55, .3] : [.82, .10 + Math.sin(t * 2.3) * .10, .3] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; }
}
