// Sayı penceresi'nin üç boyutlu odası: taş duvarda yuvarlak pencere, kenarı eğimli camlar, kurşun çıtalar, yere düşen renkli ışık ve maskot.
// Kamera pencereye tam karşıdan bakar; cam düzlemi (z = 0) ekrandaki daireye bire bir oturur, bu yüzden kurallar yalnızca panes.js'teki ölçüyü kullanır. Sayılar net kalsın diye orada üstüne yazılır.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Path, PlaneGeometry, PointLight, Quaternion, RepeatWrapping, Shape, ShaderMaterial, ShapeGeometry, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { drawPicture } from './panes.js';
import { paint } from './snake3d.js';
const TAU = Math.PI * 2, R = 8, MAX = 64, FLOOR = -10.3, SLOPE = 1.35, SIDE = .16, TAN = Math.tan(15 * Math.PI / 180), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open() { return new Chapel(); }

// Dışbükey çokgeni her kenarından d kadar içeri çeker.
function inset(P, d) { let out = P; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, e] = P[(i + 1) % P.length], l = Math.hypot(c - a, e - b); if (l < 1e-6) continue; const nx = -(e - b) / l, ny = (c - a) / l, f = p => (p[0] - a) * nx + (p[1] - b) * ny - d, next = []; for (let k = 0; k < out.length; k++) { const p = out[k], q = out[(k + 1) % out.length], u = f(p), v = f(q); if (u >= 0) next.push(p); if (u > 0 && v < 0 || u < 0 && v > 0) { const t = u / (u - v); next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } out = next; if (out.length < 3) return null; } return out; }
const canvas = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const NOISE = 'float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }';

export class Chapel extends Garden {
  light() {
    super.light(); this.leaves.visible = false; this.s.environmentIntensity = .42; const k = this.sun; k.color.set('#ffe6c4'); k.intensity = 2.1; k.position.set(-17, 24, 30); k.target.position.set(0, -3, 0); k.shadow.radius = 5;
    this.lamp = new PointLight('#ffd9a0', 0, 40, 1.6); this.lamp.position.set(1, -2, 6); this.s.add(this.lamp);
  }
  table() {
    // Yer: geniş ahşap tahtalar.
    const map = paint(1024, 1024, x => { for (let i = 0; i < 5; i++) { wood(x, 0, i * 205, 1024, 205, ['#8a5c36', '#442511', '#b98550'], i * 29 + 3); x.fillStyle = 'rgba(15,5,0,.6)'; x.fillRect(0, i * 205, 1024, 5); } }); map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(3, 7);
    this.top = new Mesh(new PlaneGeometry(110, 60).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ map, roughness: .46, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .6 })); this.top.position.set(0, FLOOR, 30.4); this.top.receiveShadow = true; this.s.add(this.top);
  }
  board() {
    // Duvar: aralarında harç olan, elle yontulmuş taşlar. Bir karo 16 birimdir.
    const rows = (x, f) => { for (let r = 0; r < 6; r++) { let X = -hash(r * 7) * 150; for (let i = 0; X < 1024; i++) { const w = 170 + hash(r * 31 + i) * 150, end = X + w > 960 ? 1024 - X + 40 : w; f(x, X, r * 170.7, end, 170.7, r * 31 + i); X += end; } } }, S = 1024;
    const map = paint(S, S, x => { x.fillStyle = '#8a8074'; x.fillRect(0, 0, S, S); rows(x, (x, X, Y, w, h, k) => { const l = 58 + hash(k + 3) * 13; x.fillStyle = `hsl(${32 + hash(k) * 12} ${11 + hash(k + 9) * 8}% ${l + 8}%)`; x.beginPath(); x.roundRect(X + 5, Y + 5, w - 10, h - 10, 16); x.fill(); x.save(); x.clip(); for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? '#ffffff12' : '#2a1c1016'; x.beginPath(); x.ellipse(X + hash(k * 9 + i) * w, Y + hash(k * 5 + i * 3) * h, 3 + hash(i) * 24, 2 + hash(i + 5) * 9, hash(i) * 3, 0, TAU); x.fill(); } x.restore(); }); }), bump = paint(512, 512, x => { x.scale(.5, .5); x.fillStyle = '#303030'; x.fillRect(0, 0, S, S); rows(x, (x, X, Y, w, h, k) => { x.fillStyle = '#d0d0d0'; x.beginPath(); x.roundRect(X + 6, Y + 6, w - 12, h - 12, 18); x.fill(); x.save(); x.clip(); for (let i = 0; i < 180; i++) { x.fillStyle = i % 2 ? '#ffffff30' : '#00000028'; x.beginPath(); x.ellipse(X + hash(k * 9 + i) * w, Y + hash(k * 5 + i * 3) * h, 4 + hash(i) * 26, 3 + hash(i + 5) * 11, hash(i) * 3, 0, TAU); x.fill(); } x.restore(); }); });
    for (const m of [map, bump]) { m.wrapS = m.wrapT = RepeatWrapping; m.repeat.set(1 / 16, 1 / 16); } const s = new Shape(); s.moveTo(-60, FLOOR); s.lineTo(60, FLOOR); s.lineTo(60, 60); s.lineTo(-60, 60); s.closePath(); const o = new Path(); o.absarc(0, 0, R + .3, 0, TAU, true); s.holes.push(o);
    const wall = this.wall = new Mesh(new ShapeGeometry(s, 64), new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 5, roughness: .92, color: '#e4dcd6' })); wall.position.z = .4; wall.receiveShadow = true; this.s.add(wall);
    // Pencerenin taş çemberi: yirmi dört kemer taşı.
    const parts = [], N = 24, tone = new Color(); for (let i = 0; i < N; i++) { const a = i / N * TAU + .012, b = (i + 1) / N * TAU - .012, q = new Shape(); q.absarc(0, 0, R + .92, a, b, false); q.absarc(0, 0, R + .20, b, a, true); q.closePath(); const g = new ExtrudeGeometry(q, { depth: .85, bevelEnabled: true, bevelSize: .06, bevelThickness: .10, bevelSegments: 3, curveSegments: 6 }), n = g.attributes.position.count, C = new Float32Array(n * 3); tone.setHSL(.085 + hash(i) * .02, .20, .60 + hash(i + 50) * .14); for (let j = 0; j < n; j++) tone.toArray(C, j * 3); g.setAttribute('color', new BufferAttribute(C, 3)); parts.push(g); }
    const ring = this.ring = new Mesh(mergeGeometries(parts), new MeshStandardMaterial({ vertexColors: true, roughness: .8, bumpMap: bump, bumpScale: 1.5 })); ring.castShadow = ring.receiveShadow = true; this.s.add(ring);
  }
  men() {
    // Doku: tam resim ve yalnızca açılmış camların ışığı. İkincisi yeri, duvarı ve huzmeleri boyar.
    this.full = canvas(1024); this.fullMap = new CanvasTexture(this.full); this.fullMap.anisotropy = 4; this.small = canvas(256); this.glow = canvas(256); this.glowMap = new CanvasTexture(this.glow); for (const m of [this.fullMap, this.glowMap]) { m.minFilter = LinearMipmapLinearFilter; m.magFilter = LinearFilter; }
    const u = this.u = { map: { value: this.fullMap }, glow: { value: this.glowMap }, lit: { value: new Float32Array(MAX) }, t: { value: 0 }, power: { value: 0 }, win: { value: 0 } };
    this.glass = new Mesh(new BufferGeometry(), new ShaderMaterial({ uniforms: u, vertexShader: `attribute float cell; attribute float far; attribute float edge; uniform float lit[${MAX}]; varying vec2 p; varying vec3 n; varying float l, f, e, c; void main(){ p=position.xy/${R}.; n=normal; c=cell; l=lit[int(cell+.5)]; f=far; e=edge; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform sampler2D map; uniform float t,win; varying vec2 p; varying vec3 n; varying float l,f,e,c; ${NOISE}
      void main(){ vec2 w=vec2(ns(p*9.+c),ns(p*9.+c+7.))-.5; float grain=ns(p*60.+c*3.), wave=ns(p*vec2(7.,22.)+c*5.); float tilt=dot(n,normalize(vec3(-.5,.75,.55)));
        vec3 paint=texture2D(map,p*.5+.5+w*.010+n.xy*.012).rgb; float sky=.80+.26*(p.y*.5+.5)+.07*sin(t*.5+p.x*2.); vec3 on=paint*(sky+.10*wave)+paint*paint*.16+vec3(1.,.93,.78)*(.05+.10*win)*(1.-length(p));
        vec3 ice=mix(vec3(.80,.88,.96),vec3(.95,.975,1.),.35+.35*wave+.30*(p.y*.5+.5))-.035*grain; float open=smoothstep(f-.25,f+.05,l*1.35-.02); vec3 col=mix(ice,on,open); col+=vec3(1.,.92,.6)*smoothstep(.30,0.,abs(f-l*1.35+.1))*step(.001,l)*step(l,.999)*.8;
        float bevel=1.-e; col*=1.+bevel*(tilt-.55)*.62; col+=vec3(1.)*pow(max(tilt,0.),14.)*bevel*.34; float shine=smoothstep(.045,0.,abs(p.x*.8+p.y-.62-.10*wave))+.6*smoothstep(.02,0.,abs(p.x*.8+p.y-.50)); col+=shine*.10*e; gl_FragColor=vec4(col,1.); }` })); this.glass.frustumCulled = false; this.s.add(this.glass);
    const lead = new MeshStandardMaterial({ color: '#4b4b58', metalness: .75, roughness: .42, envMapIntensity: 1.5 }); this.bars = new InstancedMesh(new CylinderGeometry(.095, .095, 1, 10), lead, 420); this.knots = new InstancedMesh(new SphereGeometry(.135, 12, 9), lead, 420); for (const m of [this.bars, this.knots]) { m.frustumCulled = false; m.count = 0; this.s.add(m); }
    const add = (g, vertexShader, fragmentShader, order) => { const m = new Mesh(g, new ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide })); m.renderOrder = order; m.frustumCulled = false; this.s.add(m); return m; };
    // Yere düşen ışık: yerdeki nokta, güneşin geldiği yoldan pencereye geri izlenir.
    this.patch = add(new PlaneGeometry(26, 15).rotateX(-Math.PI / 2), 'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', `uniform sampler2D glow; uniform float power,t; varying vec3 w; void main(){ vec2 p=vec2(w.x-w.z*${SIDE},w.y+w.z*${SLOPE})/${R}.; float d=length(p); vec3 c=texture2D(glow,p*.5+.5,1.6).rgb*smoothstep(1.02,.90,d); gl_FragColor=vec4(c*power,1.); }`, 2); this.patch.position.set(1.4, FLOOR + .03, 7.9);
    // Taş çemberin ve duvarın üstündeki renkli parıltı.
    this.halo = add(new PlaneGeometry(40, 40), 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', `uniform sampler2D glow; uniform float power,win; varying vec2 p; void main(){ float r=length(p); if(r<${R}.05) discard; vec2 q=p/r*.72; vec3 c=texture2D(glow,q*.5+.5,5.).rgb; float a=exp(-(r-${R}.)*.42)*.75; gl_FragColor=vec4(c*a*(.35+power*.6+win*.18),1.); }`, 3); this.halo.position.z = 1.45;
    // Işık huzmeleri: pencere bitince belirir.
    const L = Array.from({ length: 9 }, (_, i) => { const z = 1.6 + i * 1.15, g = new CircleGeometry(R - .1, 48), q = new Float32Array(g.attributes.position.count).fill(i / 8); g.setAttribute('k', new BufferAttribute(q, 1)); return g.translate(z * SIDE, -z * SLOPE, z); });
    this.beam = add(mergeGeometries(L), 'attribute float k; varying vec2 u2; varying float f; void main(){ u2=uv; f=k; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', 'uniform sampler2D glow; uniform float win; varying vec2 u2; varying float f; void main(){ float d=length(u2-.5)*2.; vec3 c=texture2D(glow,u2,3.).rgb; gl_FragColor=vec4(c*win*.055*(1.-f*.6)*smoothstep(1.,.7,d),1.); }', 4);
    this.V = new Vector3(); this.q = new Quaternion(); this.up = new Vector3(0, 1, 0);
  }
  // Yeni pencere: camlar, çıtalar ve resim.
  deal(Q) {
    this.deck = Q.id; this.list = Q.list; const P = [], N = [], C = [], F = [], E = [], { o } = this, push = (p, z, n, i, c, big, e) => { const x = p[0] * R, y = -p[1] * R; P.push(x, y, z); N.push(...n); C.push(i); F.push(Math.hypot(p[0] - c.x, p[1] - c.y) / big); E.push(e); };
    Q.list.forEach((c, i) => {
      const a = inset(c.P, .006), b = a && inset(c.P, .006 + Math.min(.035, c.r * .22)); if (!b) return; const big = Math.max(...c.P.map(p => Math.hypot(p[0] - c.x, p[1] - c.y))), m = a.length;
      for (let k = 1; k < b.length - 1; k++) for (const p of [b[0], b[k + 1], b[k]]) push(p, .16, [0, 0, 1], i, c, big, 1);
      // Eğimli kenar: dıştaki her kenar, içteki en yakın noktalara bağlanır.
      const near = p => b.reduce((u, v) => Math.hypot(v[0] - p[0], v[1] - p[1]) < Math.hypot(u[0] - p[0], u[1] - p[1]) ? v : u); for (let k = 0; k < m; k++) { const p = a[k], q = a[(k + 1) % m], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-5) continue; const n = [(q[1] - p[1]) / l * .72, (q[0] - p[0]) / l * .72, .69], s = near(p), r = near(q); for (const [v, z, e] of [[p, 0, 0], [s, .16, 1], [q, 0, 0], [q, 0, 0], [s, .16, 1], [r, .16, 1]]) push(v, z, n, i, c, big, e); }
    });
    const g = new BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['cell', C, 1], ['far', F, 1], ['edge', E, 1]]) g.setAttribute(k, new BufferAttribute(new Float32Array(v), n)); this.glass.geometry.dispose(); this.glass.geometry = g; this.glass.material.side = DoubleSide;
    const seen = new Set(), key = p => p.map(v => Math.round(v * 400)).join(), knots = new Map(); let n = 0; for (const c of Q.list) for (let i = 0; i < c.P.length; i++) { const a = c.P[i], b = c.P[(i + 1) % c.P.length]; if (Math.hypot(...a) > .995 && Math.hypot(...b) > .995 || Math.hypot(a[0] - b[0], a[1] - b[1]) < .004) continue; const k = [key(a), key(b)].sort().join('/'); if (seen.has(k) || n >= 420) continue; seen.add(k); for (const p of [a, b]) if (Math.hypot(...p) < .99) knots.set(key(p), p); const A = new Vector3(a[0] * R, -a[1] * R, .14), B = new Vector3(b[0] * R, -b[1] * R, .14), d = B.clone().sub(A), l = d.length(); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(this.up, d.divideScalar(l)); o.scale.set(1, l, 1); o.updateMatrix(); this.bars.setMatrixAt(n++, o.matrix); }
    this.bars.count = n; n = 0; o.rotation.set(0, 0, 0); for (const p of knots.values()) { if (n >= 420) break; o.position.set(p[0] * R, -p[1] * R, .14); o.scale.setScalar(1); o.updateMatrix(); this.knots.setMatrixAt(n++, o.matrix); } this.knots.count = n; this.bars.instanceMatrix.needsUpdate = this.knots.instanceMatrix.needsUpdate = true;
    for (const c of [this.full, this.small]) { const x = c.getContext('2d'), h = c.width / 2; x.clearRect(0, 0, c.width, c.width); drawPicture(x, Q.pic, h, h, h); } this.fullMap.needsUpdate = true; this.sum = null;
  }
  // Açılan camların ışığı: kapalı camlar karanlıktır.
  shed(lit) { const sum = lit.reduce((a, v) => a + v, 0); if (sum === this.sum) return; this.sum = sum; const x = this.glow.getContext('2d'), h = 128; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.drawImage(this.small, 0, 0); this.list.forEach((c, i) => { if (lit[i] >= 1) return; x.globalAlpha = 1 - lit[i]; x.fillStyle = '#0b0c12'; x.beginPath(); c.P.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](h + a * h, h + b * h)); x.closePath(); x.fill(); }); this.glowMap.needsUpdate = true; }
  // Kamera: pencerenin camı, ekrandaki daireye tam oturur.
  seat(P, W, H) {
    const b = P.board, key = [W, H, b.x | 0, b.y | 0, b.r | 0, P.cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; const c = this.cam, D = this.D = H * R / b.r / (2 * TAN); this.px = b.r / R; c.fov = 30; c.aspect = W / H; c.near = Math.max(1, D - 34); c.far = D + 20; c.position.set(0, 0, D); c.rotation.set(0, 0, 0); c.setViewOffset(W, H, W / 2 - b.x, H / 2 - b.y, W, H); c.updateMatrixWorld();
    this.wall.visible = this.top.visible = this.patch.visible = this.beam.visible = !P.cam; const m = P.bot; this.bot.root.visible = !!m && !P.cam && !(P.wide && H < 330); if (!m) return; const z = P.wide ? 2.4 : 10, k = (D - z) / D / this.px; this.home = P.wide ? { x: (m.x - b.x) * k, y: -(m.y - b.y) * k + .55, z, s: 1.5 } : { x: -W * .36 * k, y: FLOOR + 1.42 * 1.3 + .1, z, s: 1.3 };
  }
  render({ Q, P, W, H, t, dt, lit }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.seat(P, W, H); this.size(W, H); if (this.deck !== Q.id || this.list !== Q.list) this.deal(Q);
    const { u } = this, L = Q.list.map(lit), f = L.reduce((a, v) => a + v, 0) / L.length, win = Q.phase === 'son' ? clamp((Q.end - .2) / 1.1, 0, 1) : 0; L.forEach((v, i) => { u.lit.value[i] = v; }); u.t.value = t; u.win.value = win; u.power.value = .42 + .30 * win; this.shed(L); this.beam.visible = !P.cam && win > 0; this.lamp.intensity = P.cam ? 0 : 40 * f + 90 * win; this.sun.intensity = 2.1 - win * .75;
    this.mascot(Q, t, win); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  mascot(Q, t, win) {
    if (!this.bot.root.visible) return; const { x, y, z, s } = this.home, joy = win > 0 || Q.joy > 0, sad = Q.sad > 0, seek = Math.sin(t * .8), jump = win > 0 ? Math.abs(Math.sin(t * 5)) * .7 : joy ? Math.sin(clamp(Q.joy / .9, 0, 1) * Math.PI) * .45 : 0, turn = x > 4 ? -.42 : .35;
    this.bot.set(pose({ x, y: y + Math.sin(t * 2.2) * .10 + jump, z, s, yaw: turn, pitch: 0, roll: 0, hy: turn * .5 + seek * .16, hp: -.10 + .08 * Math.sin(t * .6), hr: sad ? .12 : 0, face: joy ? 'sevinc' : sad ? 'saskin' : Q.wait > 12 ? 'dusun' : 'gulumse', look: [turn > 0 ? .5 : -.5, .25 * seek], R: joy ? [-.75, .55, .3] : [-.70, -.50, .40], L: joy ? [.75, .55, .3] : Q.wait > 12 ? [.30, -.02, .62] : [.70, -.50, .40] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; this.deck = null; }
}
