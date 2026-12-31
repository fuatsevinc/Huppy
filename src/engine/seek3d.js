// Kayıp oyuncaklar'ın üç boyutlu çocuk odası: ahşap yer, duvar kâğıdı, açılan kapaklar, kumaş perde ve çadır, aynada maskot.
// Kurallar seek.js'te düz ekranda kalır. pin() her eşyayı, derinliği ne olursa olsun, seek.js'in hesapladığı ekran noktasına oturtur.
import { BackSide, BoxGeometry, BufferAttribute, CircleGeometry, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, CanvasTexture, TorusGeometry, Vector3, WebGLRenderer } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { dressed } from './kostum3d.js';
import { MAPLE, OAK, WALNUT, wood } from './chess3d.js';
import { paint } from './snake3d.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const DEEP = .42;   // dolapların derinliği, genişliğine oranla
export async function open() { return new Room(); }

const cloth = (c, line) => paint(256, 256, x => { x.fillStyle = c; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 2) { x.fillStyle = i % 4 ? '#ffffff12' : '#0000000e'; x.fillRect(i, 0, 1, 256); x.fillRect(0, i, 256, 1); } if (line) { x.fillStyle = line; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc((i % 3 + .5 + (i / 3 | 0) % 2 * .5) * 85 % 256, ((i / 3 | 0) + .5) * 85, 11, 0, TAU); x.fill(); } } });

export class Room {
  constructor() {
    const r = this.r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1; r.setClearColor(0, 0);
    this.s = new Scene(); this.cam = new PerspectiveCamera(20, 1, 1, 100); this.scale = 1; this.slow = 0; this.n = 0; this.light(); this.walls(); this.things(); this.toys = new Map(); this.bot = dressed(); this.s.add(this.bot.root);
  }
  light() {
    // Cilada görünen çevre: açık renkli oda, solda büyük pencere.
    const e = new Scene(); e.add(new Mesh(new SphereGeometry(50, 32, 20), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=mix(vec3(.42,.30,.20),vec3(.95,.90,.84),smoothstep(-.4,.5,d.y)); float w=smoothstep(.28,.24,abs(d.y-.42))*smoothstep(.30,.26,abs(d.z-.45))*step(d.x,0.); c+=vec3(1.,.96,.86)*w*7.; gl_FragColor=vec4(c,1.); }' })));
    const p = new PMREMGenerator(this.r); this.s.environment = p.fromScene(e, .03).texture; this.s.environmentIntensity = .55; p.dispose();
    const k = this.sun = new DirectionalLight('#ffe6c2', 2.5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 5; this.s.add(k, k.target, new HemisphereLight('#fff6ea', '#b98a62', .75));
  }
  walls() {
    // Duvar kâğıdı: açık adaçayı yeşili, küçük yıldız ve noktalar.
    const paper = this.paper = paint(512, 512, x => {
      x.fillStyle = '#c4d6c6'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { x.fillStyle = hash(i) > .5 ? '#ffffff14' : '#5a7a6010'; x.fillRect(hash(i * 1.7) * 512, hash(i * 2.3) * 512, 2, 2 + hash(i * 3.1) * 5); }
      for (let i = 0; i < 8; i++) { const X = (i % 2) * 256 + 128 * ((i >> 1) % 2) + 64, y = (i >> 1) * 128 + 64; x.fillStyle = '#e4eee0'; x.beginPath(); if (i % 2) x.arc(X, y, 9, 0, TAU); else for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? 9 : 19; x.lineTo(X + Math.cos(a) * q, y + Math.sin(a) * q); } x.fill(); }
    }); paper.wrapS = paper.wrapT = RepeatWrapping;
    this.wall = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ map: paper, roughness: .95, envMapIntensity: .6 })); this.wall.receiveShadow = true;
    const planks = this.planks = paint(1024, 1024, x => { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const X = i * 171, y = j * 512 + (i % 2) * 256; for (const q of [y, y - 1024]) { wood(x, X, q, 171, 512, hash(i * 7 + j) > .45 ? OAK : ['#b98450', '#6f431d', '#e6b984'], i * 13 + j * 5 + 2, true); x.fillStyle = '#2a120299'; x.fillRect(X, q, 3, 512); x.fillRect(X, q, 171, 3); x.fillStyle = '#ffe6bb30'; x.fillRect(X + 3, q, 2, 512); } } }); planks.wrapS = planks.wrapT = RepeatWrapping;
    this.floor = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ map: planks, roughness: .5, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .8 })); this.floor.receiveShadow = true;
    this.skirt = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: '#fbf6ec', roughness: .5 })); this.skirt.castShadow = this.skirt.receiveShadow = true; this.s.add(this.wall, this.floor, this.skirt);
    // Ayna: camın yerinde duvar deliktir. Kamerada oradan görüntü, kamerasız oyunda maskot görünür.
    const gold = new MeshPhysicalMaterial({ color: '#e0a83c', metalness: .8, roughness: .28, clearcoat: .5 }); this.ring = new Mesh(new TorusGeometry(1, .09, 20, 80), gold); this.bead = new Mesh(new TorusGeometry(.93, .025, 10, 80), gold); for (const m of [this.ring, this.bead]) { m.castShadow = true; this.s.add(m); }
    this.behind = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ toneMapped: false, map: paint(128, 256, x => { const g = x.createLinearGradient(0, 0, 128, 256); g.addColorStop(0, '#eaf6f6'); g.addColorStop(.5, '#b9d9dc'); g.addColorStop(1, '#d6ebe6'); x.fillStyle = g; x.fillRect(0, 0, 128, 256); }) })); this.s.add(this.behind);
    this.shine = new Mesh(new CircleGeometry(1, 64), new ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=v.x+v.y*.8, a=smoothstep(.62,.66,d)*smoothstep(.86,.82,d)*.20+smoothstep(.92,.94,d)*smoothstep(1.02,1.,d)*.16; gl_FragColor=vec4(vec3(a),a); }' })); this.shine.material.premultipliedAlpha = true; this.s.add(this.shine);
  }
  // Eşyalar: genişliği 1, yüksekliği h olan kutuların ön yüzü z = 0'dadır. Her birinin open(o) işlevi kapağını açar.
  things() {
    const box = (p, w, h, d, m, x = 0, y = 0, z = 0, r = .02) => { const o = new Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const lac = (color, o) => new MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .5, clearcoatRoughness: .3, ...o }), oak = c => new MeshPhysicalMaterial({ map: paint(256, 256, x => wood(x, 0, 0, 256, 256, c, 11)), roughness: .5, clearcoat: .3, clearcoatRoughness: .4 }), fab = (c, l) => new MeshStandardMaterial({ map: cloth(c, l), roughness: .95, side: DoubleSide });
    const knob = new MeshPhysicalMaterial({ color: '#e6b04a', metalness: .85, roughness: .25 }), ball = (p, x, y, z, r = .035) => { const o = new Mesh(new SphereGeometry(r, 20, 14), knob); o.position.set(x, y, z); o.castShadow = true; p.add(o); }, hinge = (p, x, y, z) => { const g = new Group(); g.position.set(x, y, z); p.add(g); return g; };
    // Açık raf kutusu: arka, yanlar, alt, üst
    const shell = (p, h, m, back, t = .055, d = DEEP) => { box(p, 1, h, .03, back, 0, 0, -d + .015); for (const k of [-1, 1]) { box(p, t, h, d, m, k * (.5 - t / 2), 0, -d / 2); box(p, 1, t, d, m, 0, k * (h / 2 - t / 2), -d / 2); } };
    const M = this.mats = { white: lac('#fbf5e9'), oak: oak(OAK), maple: oak(MAPLE), walnut: oak(WALNUT) }, make = f => h => { const g = new Group(); g.open = f(g, h) || (() => {}); return g; };
    this.makers = [
      // Pencere ve perdesi
      make((g, h) => {
        const view = new Mesh(new PlaneGeometry(.92, h * .92), new MeshBasicMaterial({ toneMapped: false, map: paint(256, 256, x => { const q = x.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#8cc8f2'); q.addColorStop(.6, '#dff1f7'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.filter = 'blur(5px)'; for (let i = 0; i < 46; i++) { x.fillStyle = ['#6fa04a', '#87b557', '#5b8c3f', '#a3c76a'][i % 4]; x.beginPath(); x.arc(hash(i) * 256, 165 + hash(i * 3) * 34, 16 + hash(i * 5) * 20, 0, TAU); x.fill(); } x.fillStyle = '#9ccb62'; x.fillRect(0, 205, 256, 60); x.filter = 'none'; }) })); view.position.z = -.16; g.add(view);
        for (const k of [-1, 1]) { box(g, .06, h, .2, M.white, k * .47, 0, -.08); box(g, 1, .06, .2, M.white, 0, k * (h / 2 - .03), -.08); } box(g, .03, h * .92, .04, M.white, 0, 0, -.13); box(g, .92, .03, .04, M.white, 0, h * .12, -.13); box(g, 1.1, .05, .26, M.white, 0, -h / 2 - .01, -.05);
        const rod = new Mesh(new CylinderGeometry(.022, .022, 1.2, 16).rotateZ(Math.PI / 2), knob); rod.position.set(0, h / 2 + .05, .09); rod.castShadow = true; g.add(rod); ball(g, -.61, h / 2 + .05, .09, .04); ball(g, .61, h / 2 + .05, .09, .04);
        const mat = fab('#e8737a', '#ffffff55'), sides = [-1, 1].map(k => { const p = new PlaneGeometry(1, h + .04, 48, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) + .5) * TAU * 5) * .035); p.translate(-k * .5, 0, 0); p.computeVertexNormals(); const o = new Mesh(p, mat); o.position.set(k * .55, .02, .09); o.castShadow = o.receiveShadow = true; g.add(o); return o; });
        return o => sides.forEach(m => { m.scale.x = .56 - .37 * o; m.scale.z = 1 + o * .7; });
      }),
      // Resimli dolap
      make((g, h) => {
        shell(g, h, M.maple, M.walnut); const d = hinge(g, -.5, 0, .005); box(d, 1, h, .045, M.maple, .5, 0, .022);
        const art = new Mesh(new PlaneGeometry(.76, h * .74), new MeshStandardMaterial({ roughness: .8, map: paint(256, 256, x => { x.fillStyle = '#bfe3ee'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#f6c65b'; x.beginPath(); x.arc(190, 62, 30, 0, TAU); x.fill(); for (const [c, a, b, y] of [['#8fbf8a', -30, 180, 250], ['#5f9f79', 90, 290, 236]]) { x.fillStyle = c; x.beginPath(); x.moveTo(a, 256); x.quadraticCurveTo((a + b) / 2, 256 - y + 40, b, 256); x.fill(); } x.fillStyle = '#ffffffd0'; for (const [X, y] of [[54, 60], [80, 52], [104, 62]]) { x.beginPath(); x.arc(X, y, 18, 0, TAU); x.fill(); } }) })); art.position.set(.5, 0, .047); art.receiveShadow = true; d.add(art); ball(d, .94, 0, .07); return o => { d.rotation.y = -o * 1.5; };
      }),
      // Çift kapılı dolap
      make((g, h) => { shell(g, h, M.white, lac('#2f6f6c')); const m = lac('#4fb0a6'), ds = [-1, 1].map(k => { const d = hinge(g, k * .5, 0, .005); box(d, .497, h, .045, m, -k * .25, 0, .022); box(d, .34, h * .76, .02, lac('#79cabf'), -k * .25, 0, .05, .01); ball(d, -k * .44, 0, .08); return d; }); return o => ds.forEach((d, i) => { d.rotation.y = i ? o * 1.5 : -o * 1.66; }); }),
      // Kepenkli dolap: çıtalar yukarı toplanır
      make((g, h) => { shell(g, h, M.walnut, lac('#5b4a86')); const m = lac('#a78bd8'), N = 9, q = (h - .1) / N, bars = Array.from({ length: N }, (_, i) => box(g, .9, q * .94, .035, m, 0, 0, -.01, .015)), grip = new Group(); g.add(grip); box(grip, .26, .035, .05, knob, 0, 0, .03, .015); return o => { const f = 1 - .86 * o; bars.forEach((b, i) => { b.position.set(0, h / 2 - .05 - q * (i + .5) * f, -.012 - (i % 2) * .012 * o); }); grip.position.y = h / 2 - .05 - q * (N - .5) * f; }; }),
      // Oyuncak sandığı
      make((g, h) => {
        const m = lac('#e07a43'), b = -h / 2, H = h * .5; box(g, 1, H, .045, m, 0, b + H / 2, -.022); box(g, 1, H * 1.1, .045, M.walnut, 0, b + H * .55, -DEEP); for (const k of [-1, 1]) box(g, .045, H, DEEP, m, k * .478, b + H / 2, -DEEP / 2); box(g, 1, .04, DEEP, m, 0, b + .02, -DEEP / 2);
        for (const k of [-1, 1]) box(g, .07, H * 1.01, .02, knob, k * .32, b + H / 2, .006, .008); box(g, .15, .14, .03, knob, 0, b + H * .84, .012, .02); const l = hinge(g, 0, b + H + .005, -DEEP); box(l, 1.03, .10, DEEP + .03, m, 0, .05, DEEP / 2, .045); for (const k of [-1, 1]) box(l, .07, .108, DEEP + .04, knob, k * .32, .052, DEEP / 2, .03); return o => { l.rotation.x = -o * 1.72; };
      }),
      // Çekmeceli dolap: üst kapak öne iner
      make((g, h) => { const m = lac('#5b93cf'), low = h * .32; shell(g, h, M.white, lac('#2e5684')); box(g, .89, low, .04, m, 0, -h / 2 + .055 + low / 2, -.01); box(g, .9, .04, DEEP, M.white, 0, -h / 2 + .075 + low, -DEEP / 2); ball(g, -.18, -h / 2 + .055 + low / 2, .04); ball(g, .18, -h / 2 + .055 + low / 2, .04); const up = h - low - .15, d = hinge(g, 0, -h / 2 + .095 + low, .012); box(d, .89, up, .04, m, 0, up / 2, 0); ball(d, 0, up * .86, .045); return o => { d.rotation.x = o * 2.9; }; }),
      // Hasır sepet ve örtüsü
      make((g, h) => {
        const map = paint(512, 256, x => { x.fillStyle = '#7a4c1e'; x.fillRect(0, 0, 512, 256); for (let j = 0; j < 14; j++) for (let i = 0; i < 17; i++) { const X = i * 32 - (j % 2) * 16, y = j * 18.4, q = x.createLinearGradient(0, y, 0, y + 17); q.addColorStop(0, '#b88443'); q.addColorStop(.4, '#e8bd78'); q.addColorStop(1, '#8c5d28'); x.fillStyle = q; x.beginPath(); x.roundRect(X, y, 30, 16, 7); x.fill(); } }), m = new MeshStandardMaterial({ map, bumpMap: map, bumpScale: 4, roughness: .8, side: DoubleSide }), H = h * .5, body = new Mesh(new CylinderGeometry(.50, .43, H, 48, 1, true), m), rim = new Mesh(new TorusGeometry(.5, .035, 12, 60).rotateX(Math.PI / 2), m), inside = new Mesh(new CircleGeometry(.46, 40).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#5a3716' }));
        for (const o of [body, rim, inside]) { o.scale.z = .62; o.position.z = -.31; o.castShadow = o.receiveShadow = true; g.add(o); } body.position.y = -h / 2 + H / 2; rim.position.y = -h / 2 + H; inside.position.y = -h / 2 + H * .5;
        const c = new Mesh(new SphereGeometry(.5, 40, 20, 0, TAU, 0, Math.PI / 2), fab('#ef9dbb', '#ffffffb0')); c.scale.set(1.08, .38, .72); c.castShadow = c.receiveShadow = true; g.add(c); return o => { c.position.set(-.39 * o, -h / 2 + H - .03 + .03 * o, -.31 + .28 * o); c.scale.set(1.08 - .66 * o, .38 + .2 * o, .72 - .42 * o); };
      }),
      // Bez oyun çadırı: önü iki yana açılır
      make((g, h) => {
        const T = h * .52, B = -h / 2, tri = (a, b, c) => { const s = new Shape(); s.moveTo(...a); s.lineTo(...b); s.lineTo(...c); s.closePath(); const q = new ShapeGeometry(s), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 1.6, p.getY(i) * 1.6); return q; }, a = fab('#f3e3c3', '#e0a23f'), dark = new MeshStandardMaterial({ color: '#6c5877', roughness: 1, side: DoubleSide }); a.map.wrapS = a.map.wrapT = RepeatWrapping;
        const back = new Mesh(tri([0, T], [-.52, B], [.52, B]), dark); back.position.z = -DEEP; back.receiveShadow = true; g.add(back); for (const k of [-1, 1]) { const w = new Mesh(new PlaneGeometry(1, 1), a), q = w.geometry.attributes.position; [[0, T, -DEEP], [0, T, 0], [k * .52, B, -DEEP], [k * .52, B, 0]].forEach((v, i) => q.setXYZ(i, ...v)); w.geometry.computeVertexNormals(); w.castShadow = w.receiveShadow = true; g.add(w);
          const L = Math.hypot(.52, T - B), p = new Mesh(new CylinderGeometry(.016, .016, L * 1.17, 12), M.maple); p.position.set(k * .52 / 2 - k * .02, (T + B) / 2 + .06, .012); p.rotation.z = k * Math.atan2(.52, T - B); p.castShadow = true; g.add(p); }
        const flap = [-1, 1].map(k => { const o = new Mesh(new PlaneGeometry(1, 1, 10, 10), a); o.castShadow = o.receiveShadow = true; g.add(o); return { o, k }; }); let was = -1; const flag = new Mesh(tri([0, .12], [0, 0], [.17, .06]), fab('#e8574f')); flag.position.set(.03, T + .06, .02); g.add(flag);
        return o => { if (Math.abs(o - was) < .001) return; was = o; for (const { o: m, k } of flap) { const p = m.geometry.attributes.position, u = m.geometry.attributes.uv; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 10; i++) { const v = j / 10, out = .52 * v, inn = o * .36 * v * v ** .6, X = inn + (out - inn) * (i / 10), y = T + (B - T) * v; p.setXYZ(j * 11 + i, k * X, y, .004 + Math.sin(i / 10 * TAU * 2) * .02 * o * v); u.setXY(j * 11 + i, k * X * 1.6, y * 1.6); } p.needsUpdate = u.needsUpdate = true; m.geometry.computeVertexNormals(); } };
      })];
    // Üstünde oyuncak duran iki yer: duvarda raf, yerde yuvarlak halı
    this.shelf = () => { const g = new Group(); box(g, 1, .07, .36, M.oak, 0, 0, -.18); for (const k of [-1, 1]) box(g, .04, .14, .22, M.oak, k * .34, -.10, -.25); return g; };
    const rug = paint(512, 512, x => { for (const [q, c] of [[256, '#f2e6cf'], [232, '#5fa9b8'], [186, '#f2e6cf'], [168, '#e98a78'], [112, '#f2e6cf'], [94, '#f0bd5e']]) { x.fillStyle = c; x.beginPath(); x.arc(256, 256, q, 0, TAU); x.fill(); } for (let i = 0; i < 9000; i++) { const a = hash(i) * TAU, q = Math.sqrt(hash(i * 1.9)) * 254; x.fillStyle = i % 2 ? '#ffffff1c' : '#0000001a'; x.fillRect(256 + Math.cos(a) * q, 256 + Math.sin(a) * q, 3, 3); } }); this.rug = () => { const o = new Mesh(new CylinderGeometry(.5, .5, .03, 60), [new MeshStandardMaterial({ color: '#e6d8bd', roughness: 1 }), new MeshStandardMaterial({ map: rug, roughness: 1 }), M.white]); o.receiveShadow = true; const g = new Group(); g.add(o); return g; };
  }
  // Ekrandaki (X, y) noktasını z derinliğinde bulur; k: orada bir pikselin boyu.
  pin(o, X, y, z) { const k = (this.D - z) / this.D; o.position.set((X - this.W / 2) * k, (this.H / 2 - y) * k, z); o.scale.setScalar(k); return k; }
  // Alt kenarı y noktasında yere basan eşyanın derinliği
  rest(y) { return Math.max(0, this.D * (1 - (this.fy - this.H / 2) / Math.max(1, y - this.H / 2))); }
  build(P, W, H, U, cam) {
    const id = [W, H, cam].join(); if (id === this.id) return; this.id = id; this.W = W; this.H = H; this.fy = P.floor; const D = this.D = H * 2.7, c = this.cam, { cw, ch, mirror: m } = P, h = ch / cw; Object.assign(c, { fov: 2 * Math.atan(H / 2 / D) * 180 / Math.PI, aspect: W / H, near: D * .08, far: D * 1.5 }); c.position.set(0, 0, D); c.updateProjectionMatrix();
    const drop = H / 2 - P.floor, hole = new Shape(); hole.absellipse(m.x - W / 2, H / 2 - m.y, m.rx, m.ry, 0, TAU); const s = new Shape(), x1 = W * .75, y1 = H * .8; s.moveTo(-x1, drop - 2); s.lineTo(x1, drop - 2); s.lineTo(x1, y1); s.lineTo(-x1, y1); s.closePath(); s.holes.push(hole); this.wall.geometry.dispose(); this.wall.geometry = new ShapeGeometry(s, 48); this.paper.repeat.setScalar(1 / (U * .42));
    this.floor.scale.set(W * 1.5, 1, D * .92); this.floor.position.set(0, drop, D * .46); const q = U * .46; this.planks.repeat.set(W * 1.5 / q, D * .92 / (q * 1.6)); this.skirt.scale.set(W * 1.5, U * .05, U * .018); this.skirt.position.set(0, drop + U * .025, U * .009);
    this.ring.position.set(m.x - W / 2, H / 2 - m.y, U * .012); this.ring.scale.set(m.rx * 1.05, m.ry * 1.05, m.rx * 1.05); this.bead.position.copy(this.ring.position).setZ(U * .03); this.bead.scale.copy(this.ring.scale); this.shine.position.copy(this.ring.position).setZ(1); this.shine.scale.set(m.rx, m.ry, 1); this.behind.visible = this.bot.root.visible = !cam; this.behind.position.set(m.x - W / 2, H / 2 - m.y, -U * .9); this.behind.scale.set(m.rx * 3, m.ry * 3, 1);
    for (const g of this.all || []) this.s.remove(g); this.all = P.at.map((p, i) => { const g = i < 8 ? this.makers[i](h) : p.y < P.floor ? this.shelf() : this.rug(); g.at = i; g.low = p.y > P.floor; this.s.add(g); const b = i < 8 ? p.y + ch / 2 : p.y + P.r * 1.04; g.z = g.low ? this.rest(b) : cw * (i === 0 ? .16 : i < 8 ? DEEP : .36); const k = this.pin(g, p.x, i < 8 ? p.y : b + (g.low ? 0 : cw * .035), g.z); g.scale.setScalar(k * cw * (i < 8 ? 1 : g.low ? 1.02 : .95)); if (g.low && i > 7) g.scale.z *= 1.25; g.k = k; return g; });
    const S = this.sun, sc = S.shadow.camera, half = Math.max(W, H) * .62; S.position.set(-D * .30, D * .42, D * .72); S.target.position.set(0, -H * .06, D * .12); Object.assign(sc, { left: -half, right: half, top: half * .86, bottom: -half * .86, near: D * .05, far: D * 1.9 }); sc.updateProjectionMatrix(); S.shadow.bias = -.0006; S.shadow.normalBias = U * .002; this.n = 0;
  }
  size(W, H) { const k = Math.min(1, 1600 / Math.max(W, H)) * this.scale * Math.min(2, Math.max(1, 1200 / Math.max(W, H))), w = Math.round(W * k), h = Math.round(H * k), c = this.r.domElement; if (c.width !== w || c.height !== h) { this.r.setPixelRatio(1); this.r.setSize(w, h, false); } }
  // Oyuncağın resmi ve en alt noktası (resmin boyuna oranla): rafa ve yere otursun diye bir kez ölçülür.
  toy(kind, img) {
    const c = document.createElement('canvas'), N = 64; c.width = c.height = 256; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 256, 256); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
    const q = document.createElement('canvas'); q.width = q.height = N; const y = q.getContext('2d', { willReadFrequently: true }); y.drawImage(img, 0, 0, N, N); const d = y.getImageData(0, 0, N, N).data; let low = N - 1; while (low > 0 && !Array.from({ length: N }, (_, i) => d[(low * N + i) * 4 + 3]).some(a => a > 90)) low--;
    const o = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: t, transparent: true, alphaTest: .25, toneMapped: false, side: DoubleSide })); o.castShadow = true; o.low = (low + 1) / N - .5; o.from = img; this.s.add(o); this.toys.set(kind, o); return o;
  }
  // toys: { kind, img, at, x, y, r, a } ekran pikseliyle; doors: sekiz kapağın açıklığı; mood ve look: aynadaki maskot.
  render({ P, W, H, U, cam, toys, doors, mood, look, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(W, H); this.build(P, W, H, U, cam);
    for (let i = 0; i < 8; i++) this.all[i].open(doors[i]); for (const o of this.toys.values()) o.visible = false;
    for (const q of toys) {
      let o = this.toys.get(q.kind); if (o && o.from !== q.img) { this.s.remove(o); o = null; } o ||= this.toy(q.kind, q.img); const g = this.all[q.at], box = q.at < 8, deep = q.at === 0 ? .06 : q.at === 6 ? .3 : DEEP * .5, z = g.z - (box ? deep * P.cw * g.k : 0), room = P.ch * .68 - P.cw * .2, s = Math.min(q.r * 2.5, q.at === 5 ? room / .8 : 1e4), base = P.at[q.at].y + P.ch / 2 - P.cw * .06;
      // Kapalı kutulardaki oyuncak yarısı görünür durur; öbürleri tabana oturur.
      const y = q.at === 4 || q.at === 6 ? q.y : q.at === 5 ? Math.min(q.y + q.r, P.at[5].y + P.ch * (.5 - .32) - P.cw * .115) - o.low * s : (box ? base : P.at[q.at].y + P.r * 1.02) - o.low * s; o.visible = true; const k = this.pin(o, q.x, y, z); o.scale.setScalar(k * s); o.rotation.z = q.a; q.y = y;
    }
    if (!cam) { const m = P.mirror, s = Math.min(m.rx * .84, m.ry * .60), joy = mood === 'sevinc'; this.bot.set(pose({ x: m.x - W / 2, y: H / 2 - m.y - s * .12 + (joy ? Math.abs(Math.sin(t * 8)) * s * .22 : Math.sin(t * 2) * s * .05), z: -s * 1.5, s, hy: look[0] * .4, hp: -look[1] * .2, hr: joy ? Math.sin(t * 8) * .1 : Math.sin(t) * .04, face: mood, look, R: joy ? [-.8, .5, .3] : [-.72, -.6, .3], L: joy ? [.8, .5, .3] : [.66, .1 + Math.sin(t * 5) * .06, .45] }), t, { blink: t % 4.1 < .13 ? 1 : 0 }); }
    if (this.n++ % 2 === 0) this.r.shadowMap.needsUpdate = true; this.r.render(this.s, this.cam); return this.r.domElement;
  }
  sleep() { this.id = null; }
}
