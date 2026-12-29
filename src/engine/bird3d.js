// Kuş uçuşu'nun kuşları: gövde, kuyruk ve kanatlar tek tek tüylerden kurulur. Kanat omuz, dirsek ve bilekten bükülür; çırpınca, süzülünce ve dalınca tüyler yerini kendi bulur.
// Resim dosyası yoktur: tüyün biçimi, sapı, telleri ve deseni çizim kartında hesaplanır. Kuş kuzeye (-z) bakar, sağ kanat +x yönündedir.
import { DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, LatheGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, C = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);

// arm, fore, hand: kemikler. prim: en uzun uçuş tüyü, sec: kol tüyü. fan: el tüylerinin açıldığı açılar (içten dışa, 0 yana, 90 geriye). slot: parmak gibi ayrılan uçlar. tail: boy, açıklık, orta tüylerin uzunluğu.
// band: 1 enine çizgili, 2 benekli. Renkler: back sırt, cov örtü, sec kol tüyü, prim el tüyü, tip uçlar, tail, tailTip, head, nape, beak, edge tüy kenarı.
export const LOOKS = {
  kartal: { arm: .30, fore: .34, hand: .17, prim: .60, sec: .40, fan: [80, 6], slot: 1, tail: [.46, 30, .05], body: 1, neck: 0, legs: 0, band: 0, back: '#6b4a2f', cov: '#8a6440', sec_: '#4a3222', prim_: '#2a1d16', tip: '#17100d', tail_: '#5a4030', tailTip: '#241812', head: '#d08a42', nape: '#dc9c52', beak: '#d8a838', edge: '#b58a5c' },
  sahin: { arm: .27, fore: .30, hand: .19, prim: .66, sec: .27, fan: [74, 30], slot: 0, tail: [.42, 13, .02], body: .95, neck: 0, legs: 0, band: 1, back: '#5c6b80', cov: '#66778e', sec_: '#4e5b70', prim_: '#333c4c', tip: '#1c212b', tail_: '#76869c', tailTip: '#d9dde2', head: '#27303e', nape: '#39465a', beak: '#e0b23c', edge: '#9fb0c4' },
  marti: { arm: .33, fore: .37, hand: .17, prim: .62, sec: .24, fan: [72, 24], slot: 0, tail: [.34, 17, -.02], body: .95, neck: 0, legs: 0, band: 0, back: '#aab6c4', cov: '#b4c0cd', sec_: '#c3ccd6', prim_: '#6b7480', tip: '#15171c', tail_: '#f6f8fa', tailTip: '#ffffff', head: '#ffffff', nape: '#f4f6f8', beak: '#f2b21f', edge: '#e8eef4' },
  baykus: { arm: .28, fore: .32, hand: .18, prim: .56, sec: .43, fan: [80, 14], slot: .25, tail: [.32, 22, -.02], body: 1.1, neck: 0, legs: 0, band: 2, big: 1.35, back: '#c79a5c', cov: '#cfa468', sec_: '#d8b27c', prim_: '#c99e64', tip: '#8a6a48', tail_: '#d9b67e', tailTip: '#b99260', head: '#d9b27a', nape: '#cfa66c', beak: '#e9d8bc', edge: '#f2dfbd' },
  papagan: { arm: .27, fore: .30, hand: .17, prim: .52, sec: .43, fan: [78, 18], slot: .35, tail: [.98, 7, .42], body: .95, neck: 0, legs: 0, band: 0, back: '#d3202a', cov: '#e02a2c', mid: '#f7c21e', sec_: '#1c62cf', prim_: '#1746a8', tip: '#0f2c74', tail_: '#cf1f2c', tailTip: '#2a63d4', head: '#e2262c', nape: '#d8232b', beak: '#f3e6cf', edge: '#ff6a50' },
  leylek: { arm: .33, fore: .36, hand: .18, prim: .60, sec: .36, fan: [82, 6], slot: 1, tail: [.28, 24, 0], body: 1, neck: .42, legs: .62, band: 0, back: '#f7f5ef', cov: '#fbfaf5', sec_: '#23222a', prim_: '#17161c', tip: '#0d0c11', tail_: '#fbfaf6', tailTip: '#ffffff', head: '#ffffff', nape: '#f9f8f3', beak: '#e23c1e', edge: '#ffffff' },
  // Şahinin kovaladığı güvercin.
  guvercin: { arm: .24, fore: .27, hand: .15, prim: .46, sec: .30, fan: [74, 22], slot: 0, tail: [.36, 15, 0], body: 1.05, neck: 0, legs: 0, band: 0, back: '#8d97a6', cov: '#a3adbb', sec_: '#97a1b0', prim_: '#5c6472', tip: '#3a404b', tail_: '#7f8a9a', tailTip: '#343a45', head: '#5d6a80', nape: '#4f7f78', beak: '#5a5358', edge: '#c3cbd6' },
};

const VERT = `attribute vec3 iRoot, iDir, iNor, iSize, iCol, iTip; attribute vec4 iLook; varying vec2 vU; varying vec3 vN, vW, vC, vT; varying vec4 vL;
  void main(){ float x=position.x, y=position.y; vec3 s=normalize(cross(iDir,iNor)); vec3 p=iRoot+iDir*(iSize.x*y)+s*(iSize.y*x)+iNor*(iSize.z*iSize.x*y*y-iSize.y*x*x*.55);
    vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vU=vec2(x*2.,y); vN=mat3(modelMatrix)*normalize(iNor+s*x*1.0-iDir*iSize.z*2.*y); vC=iCol; vT=iTip; vL=iLook; gl_Position=projectionMatrix*viewMatrix*w; }`;
const LIGHT = `uniform vec3 L, sunC, skyC, gndC; uniform float glow;
  vec3 lit(vec3 c, vec3 n, float thin){ vec3 v=normalize(cameraPosition-vW); float d=dot(n,L), up=n.y*.5+.5; vec3 a=max(mix(gndC,skyC,up)*1.2,vec3(.40,.38,.36)); vec3 k=a+sunC*(max(d,0.)*.95+thin*pow(max(dot(-v,L),0.),3.)*.75); float rim=pow(1.-abs(dot(n,v)),3.); return c*k+sunC*rim*pow(max(dot(-v,L)*.5+.5,0.),2.)*(.10+.25*thin)*(c+.15); }
  vec3 film(vec3 c){ c=mix(c,1.-exp(-c*1.55),.55); return c; }`;
// Tüy: ucu yuvarlak ya da sivri, kenarı yer yer ayrık, ortasında açık renkli sapı, iki yana eğik telleri vardır.
const FRAG = `precision highp float; varying vec2 vU; varying vec3 vN, vW, vC, vT; varying vec4 vL; ${LIGHT}
  float h1(float n){ return fract(sin(n)*43758.5453); }
  void main(){ float x=vU.x, y=vU.y, a=abs(x), pt=vL.x, sd=vL.w; float w=smoothstep(-.02,.16,y)*mix(sqrt(max(0.,1.-pow(y,5.))),pow(max(0.,1.-y),.55)*1.08,pt); w=min(w,mix(1.,.62,pt*smoothstep(.45,.7,y)));
    float nick=floor(y*9.+sd*7.+a*1.5); float cut=smoothstep(.86,1.,h1(nick+sd*51.))*.30*smoothstep(.25,.5,y); float saw=.05*sin(y*70.+sd*30.)*smoothstep(.2,.6,y); if(a>w-cut*step(.45,a)-saw*.6) discard;
    vec3 c=mix(vC,vT,smoothstep(.45,.98,y)); float bar=0.; if(vL.y>1.5){ bar=smoothstep(.55,.8,sin(y*11.+sd*3.)*.5+.5)*.45+.35*smoothstep(.12,.05,distance(vec2(x*.4,fract(y*3.+sd)),vec2(0.,.5))); } else if(vL.y>.5) bar=smoothstep(.4,.7,sin(y*26.+sd*2.)*.5+.5)*.38; c*=1.-bar;
    float f=(y*46.-a*13.)*3.14159, fw=fwidth(f); float barb=sin(f)*clamp(1.4-fw*.5,0.,1.); c*=1.+.11*barb+.10*sin(y*9.+sd*40.)*(1.-a); c=mix(c,c*1.7+.05,smoothstep(.07*(1.15-y),.0,a)*.7); c=mix(c,vec3(1.,.93,.82)*dot(vC,vec3(.45))+vC*.75,smoothstep(.55,1.,max(a/max(w,.05),y))*vL.z);
    c*=mix(.42,1.,smoothstep(.0,.55,y)); c*=1.-.18*smoothstep(.3,1.,-x*sign(vN.x+.0001)); vec3 n=normalize(vN); if(!gl_FrontFacing) { n=-n; c*=.82; } c=lit(c*(.86+.28*h1(sd*91.)),n,smoothstep(.2,.9,y)); gl_FragColor=vec4(film(c),glow); }`;
const SKIN_V = 'varying vec3 vN, vW; varying vec3 vP; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }';
const SKIN_F = `precision highp float; varying vec3 vN, vW, vP; uniform vec3 col; ${LIGHT} void main(){ gl_FragColor=vec4(film(lit(col*(.9+.1*sin(vP.z*90.)),normalize(vN),.1)),glow); }`;

export class Bird {
  // light: bütün kuşların paylaştığı ışık değerleri (L, sunC, skyC, gndC, glow).
  constructor(kind, light) {
    const S = this.S = LOOKS[kind], F = this.F = []; this.kind = kind; this.build(S, F); const n = this.n = F.length, g = this.g = new InstancedBufferGeometry(), base = new PlaneGeometry(1, 1, 2, 5); base.translate(0, .5, 0); g.index = base.index; g.attributes.position = base.attributes.position; g.instanceCount = n;
    this.root = new Float32Array(n * 3); this.dir = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.size = new Float32Array(n * 3); const put = (name, a, k, dyn) => { const t = new InstancedBufferAttribute(a, k); if (dyn) t.setUsage(DynamicDrawUsage); g.setAttribute(name, t); return t; };
    this.dyn = [put('iRoot', this.root, 3, true), put('iDir', this.dir, 3, true), put('iNor', this.nor, 3, true), put('iSize', this.size, 3, true)]; put('iCol', new Float32Array(F.flatMap(f => f.c)), 3); put('iTip', new Float32Array(F.flatMap(f => f.tip || f.c)), 3); put('iLook', new Float32Array(F.flatMap((f, i) => [f.pt || 0, f.band || 0, f.edge || 0, hash(i)])), 4);
    this.mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: light, side: DoubleSide }); this.skins = {}; this.parts = this.skin(S, light); this.fixed = false; this.pose({ up: .1, hand: .05, fold: 0, turn: 0, spread: 0 });
  }
  // Gövdenin yarıçapı: z başta eksi, kuyrukta artıdır.
  girth(z) { const S = this.S, b = S.body, n = S.neck, big = S.big || 1, head = -.52 - n, r = (c, w, h) => h * Math.sqrt(Math.max(0, 1 - ((z - c) / w) ** 2)); return Math.max(r(.0, .50, .148 * b), r(-.13, .30, .155 * b), r(head, .105 * big, .088 * big), z < -.05 && z > head ? mix(n ? .042 : .10 * big, .13 * b, smooth(-.42, -.12, z)) : 0, z > .1 && z < .62 ? mix(.13, .02, (z - .1) / .52) : 0); }
  spine(z) { return this.S.neck && z < -.3 ? .04 * Math.sin((z + .3) * 5) : z > .2 ? (z - .2) * .06 : 0; }
  build(S, F) {
    const head = -.52 - S.neck, c = k => C(S[k]);
    // Gövde tüyleri baştan kuyruğa kiremit gibi dizilir; küçükler önde.
    const rows = S.neck ? 30 : 22; for (let j = 0; j < rows; j++) { const t = j / (rows - 1), z = mix(head - .07 * (S.big || 1), .44, t), r = this.girth(z), n = Math.max(7, Math.round(r * (z < -.35 ? 190 : 118))), l = mix(.075, .19, smooth(0, .75, t)); for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) / n * 6.283; F.push({ part: 'body', z: z + hash(j * 31 + i) * .012, a, l: l * (.9 + .25 * hash(i + j * 7)), w: Math.max(.035, l * .62), c: z < head + .1 ? c('head') : z < -.20 ? c('nape') : Math.sin(a) < -.35 && this.kind !== 'papagan' ? c('edge') : c('back'), band: S.band && z > -.3 ? S.band : 0, edge: z < -.35 ? .06 : .16 }); } }
    const [tl, , wedge] = S.tail, tn = 12; for (let i = 0; i < tn; i++) { const u = (i + .5) / tn * 2 - 1; F.push({ part: 'tail', u, k: i, l: tl * (1 - Math.abs(u) * (wedge > .2 ? .62 : wedge * 2)), w: wedge > .2 ? .06 : .105, c: c('tail_'), tip: wedge > .2 && i % 3 === 0 ? c('tailTip') : wedge > .2 ? c('tail_') : c('tailTip'), pt: wedge > .2 ? .75 : .1, band: S.band, edge: .1 }); }
    for (let i = 0; i < 9; i++) F.push({ part: 'tailcov', u: (i + .5) / 9 * 2 - 1, l: .17, w: .08, c: this.kind === 'papagan' ? C('#3f8ee0') : c('back'), edge: .25 });
    for (const side of [1, -1]) {
      for (let i = 0; i < 10; i++) { const q = i / 9, L = S.slot > .5 ? .66 + .34 * Math.sin(Math.PI * clamp(.12 + q * .72, 0, 1)) : S.slot > .1 ? .70 + .30 * Math.sin(Math.PI * clamp(.05 + q * .80, 0, 1)) : .46 + .54 * q ** .8; F.push({ part: 'prim', side, q, k: i, l: S.prim * L, w: mix(.112, .092, q) * (S.slot > .5 ? 1 : .92), c: c('prim_'), tip: c('tip'), pt: S.slot > .5 ? smooth(.3, .6, q) * .55 : .35 + .4 * q, band: S.band, edge: .06 }); }
      for (let i = 0; i < 15; i++) { const q = i / 14; F.push({ part: 'sec', side, q, k: i, l: S.sec * mix(.92, 1, Math.sin(q * 3)), w: .098, c: c('sec_'), tip: q < .15 && S.neck ? c('cov') : S.neck ? c('prim_') : c('sec_'), band: S.band, edge: .22, pt: .05 }); }
      // Örtü tüyleri: arkadakiler uzun, öne doğru kısalır ve üst üste biner.
      [[.185, S.mid ? .19 : .27, .085, 21], [.135, .21, .075, 23], [.09, .16, .066, 25], [.05, .125, .058, 27], [.012, .10, .052, 29], [-.022, .08, .05, 30]].forEach(([o, l, w, n], r) => { for (let i = 0; i < n; i++) F.push({ part: 'cov', side, q: (i + (r % 2) * .5) / n, o, r, l: l * (.92 + .16 * hash(i * 3 + r)), w, c: r === 0 ? S.mid ? C(S.mid) : C(S.sec_).map((v, k) => mix(v, C(S.cov)[k], .35)) : r === 1 && S.mid ? C(S.mid).map((v, k) => mix(v, C(S.cov)[k], .25)) : c('cov'), band: S.band, edge: .38 }); });
    }
  }
  skin(S, light) {
    const G = new Group(), head = -.52 - S.neck, big = S.big || 1, add = (g, c) => { const m = new Mesh(g, new ShaderMaterial({ vertexShader: SKIN_V, fragmentShader: SKIN_F, uniforms: { ...light, col: { value: new Vector3(...C(c)) } } })); m.frustumCulled = false; G.add(m); return m; };
    const pts = []; for (let i = 0; i <= 40; i++) { const z = mix(head - .1 * big, .6, i / 40); pts.push(new Vector2(Math.max(.001, this.girth(z) * .86), z)); } const l = new LatheGeometry(pts, 16); l.rotateX(Math.PI / 2); { const p = l.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + this.spine(p.getZ(i))); } add(l, S.back);
    const bl = S.neck ? .30 : .10, beak = new LatheGeometry([new Vector2(.001, 0), new Vector2(S.neck ? .012 : .02, bl * .4), new Vector2(S.neck ? .022 : .034, bl)], 10); beak.rotateX(Math.PI / 2); beak.translate(0, -.01 + this.spine(head), head - .07 * big - bl); add(beak, S.beak);
    if (S.legs) for (const s of [-1, 1]) { const g = new LatheGeometry([new Vector2(.012, 0), new Vector2(.009, S.legs), new Vector2(.013, S.legs + .03), new Vector2(.007, S.legs + .10), new Vector2(.001, S.legs + .17)], 7); g.rotateX(Math.PI / 2); g.translate(s * .035, -.03, .42); add(g, S.beak); }
    return G;
  }
  // Kuşu sahneye koyan yeni bir nesne; aynı duruşu paylaşan sürü için birden çok kez çağrılabilir.
  mesh() { const G = new Group(), m = new Mesh(this.g, this.mat); m.frustumCulled = false; G.add(m, this.parts.clone()); return G; }
  // up: kolun kalkması (radyan), hand: elin buna eklediği, fold: 0 açık 1 toplu, turn: dönüş (-1..1), spread: kuyruk yelpazesi, 0..1.
  pose({ up, hand, fold, turn, spread, bend = 0 }) {
    const S = this.S, F = this.F, R = this.root, D = this.dir, N = this.nor, Z = this.size, set = (i, r, d, n, l, w, c) => { i *= 3; R[i] = r[0]; R[i + 1] = r[1]; R[i + 2] = r[2]; D[i] = d[0]; D[i + 1] = d[1]; D[i + 2] = d[2]; N[i] = n[0]; N[i + 1] = n[1]; N[i + 2] = n[2]; Z[i] = l; Z[i + 1] = w; Z[i + 2] = c; };
    // Kemik: sweep geriye, lift yukarıya açı. Kanadın düzleminde along dışarı, back geriye, nor yukarı bakar.
    const bone = (sweep, lift) => { const s = Math.sin(sweep), c = Math.cos(sweep), L = Math.sin(lift), l = Math.cos(lift); return { d: [c * l, c * L, s], b: [-s * l, -s * L, c], n: [-L, l, 0] }; };
    const add = (p, ...v) => { const o = [...p]; for (let i = 0; i < v.length; i += 2) for (let k = 0; k < 3; k++) o[k] += v[i][k] * v[i + 1]; return o; };
    const chain = side => { const t = 1 + turn * side * -.10, f = fold, a = bone(mix(.16, 1.02, f), up * t + .06 * (1 - f)), b = bone(mix(-.34, -.60, f), up * t * .82 + hand * .35 - .03), h = bone(mix(.10, 1.18, f), up * t * .70 + hand - .05 * (1 - f)), s = [.105, .055, -.20], e = add(s, a.d, S.arm), w = add(e, b.d, S.fore * mix(1, .86, f)), x = add(w, h.d, S.hand); return { a, b, h, s, e, w, x }; };
    const W = { 1: chain(1), [-1]: chain(-1) }, total = S.arm + S.fore + S.hand, unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
    // Kanadın ön kenarında q (0 omuz, 1 el ucu) noktasının yeri ve kemiği; eklemlerde yumuşak geçer.
    const along = (K, q) => { const m = q * total; let r, u, v, t; if (m < S.arm) { r = add(K.s, K.a.d, m); u = K.a; v = K.b; t = smooth(S.arm * .55, S.arm * 1.45, m); } else if (m < S.arm + S.fore) { const k = m - S.arm; r = add(K.e, K.b.d, k * Math.hypot(K.w[0] - K.e[0], K.w[1] - K.e[1], K.w[2] - K.e[2]) / S.fore); if (k < S.fore / 2) { u = K.a; v = K.b; t = smooth(-S.arm * .45, S.arm * .45, k) ; } else { u = K.b; v = K.h; t = smooth(S.fore - S.hand, S.fore + S.hand, k); } } else { r = add(K.w, K.h.d, m - S.arm - S.fore); u = K.b; v = K.h; t = smooth(-S.hand, S.hand, m - S.arm - S.fore); } const w = (p, q) => unit(p.map((a, i) => mix(a, q[i], t))); return { r, d: w(u.d, v.d), b: w(u.b, v.b), n: w(u.n, v.n) }; };
    const flip = (v, side) => side > 0 ? v : [-v[0], v[1], v[2]], rad = Math.PI / 180;
    for (let i = 0; i < F.length; i++) {
      const f = F[i];
      if (f.part === 'body') { if (this.fixed && Math.abs(turn - this.was) < .004) continue; const r = this.girth(f.z), r2 = this.girth(f.z + .05), s = Math.sin(f.a), c = Math.cos(f.a), k = f.z < -.3 ? turn * .09 * smooth(-.3, -.6, f.z) : 0, nz = (r - r2) / .05, y = this.spine(f.z); set(i, [c * r * .97 + k, s * r * .97 + y, f.z], unit([c * -nz * .95 + c * .03, s * -nz * .95 + s * .03, 1]), unit([c, s, nz]), f.l, f.w, -.14); }
      else if (f.part === 'tail' || f.part === 'tailcov') { const cov = f.part === 'tailcov', open = S.tail[1] * (1 + spread * .9) * (1 - fold * .65) * rad, a = f.u * open, tw = turn * .42, x = Math.sin(a), n0 = [Math.sin(tw), Math.cos(tw), 0], side = [Math.cos(tw), -Math.sin(tw), 0], d = unit([side[0] * x, side[1] * x - .05, Math.cos(a)]); set(i, add([0, this.spine(.4) + (cov ? .035 : .012), cov ? .30 : .37], side, f.u * (cov ? .055 : .045), n0, -Math.abs(f.u) * .02 + (f.k || 0) * .0008), d, n0, f.l, f.w * (1 - fold * .2), cov ? -.05 : -.03 - spread * .05); }
      else {
        const K = W[f.side];
        if (f.part === 'prim') { const p = add(K.w, K.h.d, S.hand * (.05 + .95 * f.q), K.h.b, .055 * (1 - f.q * .8), K.h.n, -.012 - .003 * (9 - f.k)), open = mix(S.fan[0], S.fan[1], f.q ** .92), a = mix(open, mix(88, 60, f.q), fold) * rad, tipUp = S.slot * f.q * .10 * (1 - fold) + bend * .3, d = unit(add([0, 0, 0], K.h.d, Math.cos(a), K.h.b, Math.sin(a), K.h.n, tipUp * .55)); set(i, flip(p, f.side), flip(d, f.side), flip(K.h.n, f.side), f.l, f.w * mix(1, .8, fold), (S.slot * .13 * f.q + .02 + bend * .16) * (1 - fold)); }
        else if (f.part === 'sec') { const A = along(K, .03 + f.q * (S.arm + S.fore) / total * .99), a = mix(mix(97, S.fan[0] + 2, f.q), mix(80, 92, f.q), fold) * rad, p = add(A.r, A.b, .06, A.n, -.014 - .0015 * (14 - f.k)), d = unit(add([0, 0, 0], A.d, Math.cos(a), A.b, Math.sin(a), A.n, -.05)); set(i, flip(p, f.side), flip(d, f.side), flip(A.n, f.side), f.l * mix(1, .94, fold), f.w * mix(1, .74, fold), -.06 + bend * .08); }
        else { const A = along(K, f.q), tipward = smooth(.74, 1, f.q), a = mix(mix(95, 84, f.q), mix(60, 46, f.q), tipward) * rad, o = f.o * mix(1, .62, tipward), p = add(A.r, A.b, o, A.n, .012 + .008 * f.r - (f.r === 5 ? .012 : 0)), d = unit(add([0, 0, 0], A.d, Math.cos(a), A.b, Math.sin(a), A.n, -.10 - .06 * f.r)); set(i, flip(p, f.side), flip(d, f.side), flip(unit(add(A.n, A.b, -.12 * f.r)), f.side), f.l * mix(1, .82, tipward), f.w * mix(1, .85, fold), -.10); }
      }
    }
    this.fixed = true; this.was = turn; for (const a of this.dyn) a.needsUpdate = true;
  }
}
