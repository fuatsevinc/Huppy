// Balon patlat'ın üç boyutlu gökyüzü: ışığı geçiren parlak balonlar, folyo altın balon, içinde yıldız dönen saydam balon, hediye kutusu taşıyan dev balon ve çimende sevinen maskot.
// Kurallar balloons.js'te ekran noktalarıyla kalır; izdüşüm Grove'dandır: z = 0 düzlemi ekranla örtüşür. Üst üste gelen balonlar iç içe girmesin diye her biri kendi derinliğinde durur, boyu buna göre düzeltilir.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, ShadowMaterial, Shape, SphereGeometry, SplineCurve, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Grove } from './grove3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
const TAU = Math.PI * 2, DEEP = 17, RAGS = 96, LAYERS = 4, GAP = 2.1, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, V = (x, y, z = 0) => new Vector3(x, y, z);
const gloss = (color, o) => new MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .8, clearcoatRoughness: .16, ...o });
export async function open() { return new Sky(); }

// Lateks: ortası ışığı geçirdiği için açık, kenarı koyu ve doygun; güneşin karşı yanından içeri sızan ışık.
function latex() {
  const m = new MeshPhysicalMaterial({ color: '#ff3d5a', roughness: .16, clearcoat: 1, clearcoatRoughness: .05, transparent: true });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float face = clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
    float leak = smoothstep(.1, 1., dot(normalize(normal), normalize(vec3(.5, -.62, .6))));
    outgoingLight = outgoingLight * mix(.72, 1.02, smoothstep(0., .55, face)) + diffuseColor.rgb * (leak * .34 + .10 * face);
    diffuseColor.a *= mix(1., .9, face * face);
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'lateks'; return m;
}
// Gövde: orta (0, 0), yarıçap 1, altta boyuna incelen damla.
const skin = new LatheGeometry(new SplineCurve([[0, 1.06], [.34, 1.0], [.70, .76], [.95, .32], [1.0, -.08], [.90, -.50], [.66, -.86], [.36, -1.12], [.13, -1.27], [.075, -1.33]].map(p => new Vector2(...p))).getPoints(46).map(p => new Vector2(Math.max(.0005, p.x), p.y)).reverse(), 44);
const knot = new LatheGeometry([[.07, .06], [.115, .0], [.075, -.055], [.10, -.10], [.20, -.17], [.185, -.185], [0, -.12]].map(p => new Vector2(...p)), 22);
const starShape = (R = 1, q = .5) => { const s = new Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? q : R, a = i / 10 * TAU + TAU / 4; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
const puff = (s, depth, bevel) => new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .7, bevelSegments: 4, curveSegments: 16 }).translate(0, 0, -depth / 2);
// Renk avının işaretleri balonun önüne oturur.
function marks() {
  const heart = new Shape(); heart.moveTo(0, -.95); heart.bezierCurveTo(-1.9, .25, -.75, 1.45, 0, .4); heart.bezierCurveTo(.75, 1.45, 1.9, .25, 0, -.95);
  const box = new Shape(), k = .78, c = .2; box.moveTo(-k + c, -k); box.lineTo(k - c, -k); box.quadraticCurveTo(k, -k, k, -k + c); box.lineTo(k, k - c); box.quadraticCurveTo(k, k, k - c, k); box.lineTo(-k + c, k); box.quadraticCurveTo(-k, k, -k, k - c); box.lineTo(-k, -k + c); box.quadraticCurveTo(-k, -k, -k + c, -k);
  const tri = new Shape(); tri.moveTo(0, 1); tri.lineTo(1, -.78); tri.lineTo(-1, -.78); tri.closePath(); const disc = new Shape(); disc.absarc(0, 0, .85, 0, TAU);
  return [heart, box, tri, disc, starShape(1.1, .5)].map(s => { return puff(s, .22, .1).scale(.36, .36, .6).rotateX(.08).translate(0, -.08, .93); });
}

// Dikenli balon: gövdenin her yanına oturan sivri koniler.
function thorns() {
  const up = V(0, 1), o = new Object3D(), N = 42; return mergeGeometries(Array.from({ length: N }, (_, i) => { const y = 1 - (i + .5) / N * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, n = V(Math.cos(a) * q, y, Math.sin(a) * q); o.position.copy(n).multiplyScalar(1.09); o.position.y = n.y * 1.1 - .04; o.quaternion.setFromUnitVectors(up, n); o.updateMatrix(); return new ConeGeometry(.085, .34, 10).applyMatrix4(o.matrix); }));
}

export class Sky extends Grove {
  build() {
    const s = this.s; this.sky = true; this.grove = false; this.floor = new Mesh(new PlaneGeometry(70, 40).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: .22, color: '#16300c' })); this.floor.receiveShadow = true; s.add(this.floor); this.fall = new Object3D();
    this.goods = new Group(); s.add(this.goods); this.pool = {}; this.fruits(); this.latex();
    // Dev balonun taşıdığı kutu
    const B = this.box = new Group(), red = gloss('#ff4f8b'), band = gloss('#ffd23c', { roughness: .22 }); this.solid(new RoundedBoxGeometry(.66, .50, .66, 4, .05), red, B, 0, -.30); this.solid(new RoundedBoxGeometry(.74, .15, .74, 4, .05), red, B, 0, -.02); for (const r of [0, Math.PI / 2]) { this.solid(new RoundedBoxGeometry(.15, .655, .75, 3, .03), band, B, 0, -.236).rotation.y = r; const o = this.solid(new TorusGeometry(.12, .042, 10, 28), band, B, 0, .13); o.scale.set(1.5, 1, 1); o.rotation.y = r + .4; } s.add(B);
    // Patlayan balonun kıvrık parçaları
    const P = [], N = 5, at = (i, j) => { const u = i / N - .5, v = j / N - .5, k = 1 - .55 * Math.abs(v) * 2 * (.6 + .4 * hash(i + 3)); return [u * k, v * 1.6, .42 * (1 - Math.cos(u * 2.4)) + .22 * (1 - Math.cos(v * 2))]; }; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); P.push(...a, ...b, ...c, ...a, ...c, ...d); } const rag = new BufferGeometry(); rag.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); rag.computeVertexNormals();
    this.rags = new InstancedMesh(rag, gloss('#ffffff', { side: DoubleSide, roughness: .3, clearcoat: .5 }), RAGS); this.rags.frustumCulled = false; this.rags.count = 0; this.rags.setColorAt(0, new Color('#ffffff')); s.add(this.rags); this.torn = []; this.o = new Object3D(); this.c2 = new Color();
    const M = this.man = new Maskot(); this.rider = new Group(); this.rider.add(M.root); s.add(this.rider); M.root.scale.setScalar(1 / TALL); M.move(POSES.dur); for (let i = 0; i < 12; i++) this.balloon(i); this.ready = false;
  }
  // Balon parçaları; Top sektir'in sakin sürümü de kullanır (bounce3d.js).
  latex() {
    this.marks = marks(); this.white = gloss('#ffffff', { roughness: .24, emissive: '#ffffff', emissiveIntensity: .32 }); this.gold = gloss('#ffc51f', { metalness: .35, roughness: .2, emissive: '#ffa200', emissiveIntensity: .55 }); this.cord = new MeshStandardMaterial({ color: '#fdfbff', roughness: .6 });
    // İp: iki yana kıvrılan şerit; kıvrımı eksi ile artı arasında gidip gelince sallanır.
    this.rope = new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => V(Math.sin(i * .95) * .03 * i ** .7, -i * .17, Math.cos(i * 1.3) * .02))), 40, .019, 6);
    this.balls = []; this.spot = new SphereGeometry(1, 16, 12); this.star = puff(starShape(.5, .25), .12, .07);
  }
  // Balonun bütün parçaları: türüne göre yalnızca gerekenler görünür.
  balloon(n) {
    if (this.balls[n]) return this.balls[n]; const g = new Group(), m = latex(), m2 = latex(), add = (geo, mat, x = 0, y = 0, z = 0, p = g) => this.solid(geo, mat, p, x, y, z), body = add(skin, m); add(knot, m, 0, -1.33); body.renderOrder = 2; body.receiveShadow = false; const rope = add(this.rope, this.cord, 0, -1.48); rope.receiveShadow = false;
    const inner = new Group(); g.add(inner); const core = add(this.star, this.gold, 0, 0, 0, inner); core.castShadow = false; for (let i = 0; i < 16; i++) { const a = hash(i + 2) * TAU, r = .3 + hash(i + 31) * .4, o = add(this.spot, [this.white, this.gold, this.pink ||= gloss('#ff5fa2'), this.mint ||= gloss('#37d6c0')][i % 4], Math.cos(a) * r, (hash(i + 57) - .5) * 1.1, Math.sin(a) * r, inner); o.scale.set(.05, .05, .018); o.rotation.set(i, i * 2, 0); o.castShadow = false; }
    const ring = new Group(); g.add(ring); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(this.spot, this.gold, Math.cos(a) * 1.28, Math.sin(a) * 1.28, .1, ring).scale.setScalar(.065); }
    const pips = [-1, 0, 1].map(q => { const o = add(this.spot, this.white, q * .34, -.16, .90); o.scale.set(.115, .115, .07); return o; }), signs = this.marks.map(w => { const o = add(w, this.white); o.castShadow = false; o.renderOrder = 3; return o; });
    const spikes = add(this.thorns ||= thorns(), this.steel ||= gloss('#e9455f', { roughness: .22, metalness: .25, emissive: '#7a0a20', emissiveIntensity: .5 })), kernel = add(skin, m2); kernel.scale.setScalar(.7); kernel.castShadow = false; kernel.renderOrder = 1;
    this.goods.add(g); return this.balls[n] = { g, m, m2, spikes, kernel, rope, inner, core, ring, pips, signs };
  }
  dress1(b, i, t) {
    const gold = i.type === 'altın', star = i.type === 'yıldızlı'; b.m.color.set(i.col); b.m.metalness = gold ? .45 : 0; b.m.emissive.set(gold ? '#c77800' : '#000000'); b.m.roughness = gold ? .2 : .16; const shell = i.type === 'kat' && i.left > 1; if (shell) b.m.color.set('#cfeaff'); b.m2.color.set(i.col); b.m2.opacity = i.fade; b.kernel.visible = shell; b.spikes.visible = i.type === 'diken' && i.fade > .3; b.m.opacity = i.fade * (star ? .32 : shell ? .34 : 1); b.m.depthWrite = !star && !shell; b.inner.visible = b.ring.visible = star; b.inner.rotation.y = t * 1.6; b.core.rotation.y = Math.sin(t * 2) * .7 - t * 1.6; b.ring.rotation.z = t * 1.8; b.pips.forEach((o, n) => { o.visible = i.type === 'dev'; o.scale.setScalar(n < i.left ? .115 : .05); }); b.signs.forEach((o, n) => { o.visible = i.mark === n; }); b.rope.scale.x = Math.sin(i.w * 1.1); b.rope.visible = i.fade > .3;
  }
  // Tabeladaki balon: her renk bir kez çizilip saklanır.
  icon(c, col) {
    const l = this.icons ||= []; if (l[c]) return l[c]; const k = document.createElement('canvas'); k.width = k.height = 220; this.shot = { c, col, k }; return l[c] = k;
  }
  // items: { kind?, x, y, r, a, w, col, type, left, mark, fade, n, k } ekran noktalarıyla, y balonun ortası; rags: yeni kopan parçalar; gifts: düşen armağanlar
  render({ items, rags, gifts, W, H, U, cam, joy, sad, place = 0, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(W, H, U, null, cam); this.size(W, H); const k = this.k, used = {}; for (const l of Object.values(this.pool)) for (const g of l) g.visible = false; this.sun.color.set(['#fff3dc', '#ffd9c4', '#b9a8ff'][place]);
    this.balls.forEach(b => { b.g.visible = false; }); this.box.visible = false; let gift = null;
    items.forEach((i, n) => {
      const b = this.balloon(n), z = -(i.n % LAYERS) * GAP, d = (DEEP - z) / DEEP, q = this.at(i.x, i.y), R = i.r / k * d; b.g.visible = true; b.g.position.set(q.x * d, q.y * d, z); b.g.scale.set(R * i.k, R * (2 - i.k), R * i.k); b.g.rotation.set(.06 + (i.mark < 0 ? 0 : Math.atan(q.y * d / (DEEP - z))), Math.sin(i.w * .5) * (i.mark < 0 ? .25 : .08) - (i.mark < 0 ? 0 : Math.atan(q.x * d / (DEEP - z))), -i.a); this.dress1(b, i, t);
      if (i.type === 'dev') gift = { b, R };
    });
    if (gift) { const { b, R } = gift, B = this.box; b.rope.visible = false; B.visible = true; B.position.set(0, -2.02, 0).applyEuler(b.g.rotation).multiplyScalar(R).add(b.g.position); B.scale.setScalar(R * .8); B.rotation.set(.16, t * .5, Math.sin(t * 1.9) * .1); b.rope.visible = true; b.rope.scale.y = .3; } for (const b of this.balls) if (b !== gift?.b) b.rope.scale.y = 1;
    for (const f of gifts) { const g = this.good(f.art, used), q = this.at(f.x, f.y), z = 1.5, d = (DEEP - z) / DEEP; g.position.set(q.x * d, q.y * d, z); g.scale.setScalar(f.r * 1.2 / k * d); g.rotation.set(.2, f.a * 1.4, -f.a); }
    // Parçalar: hızla savrulur, havada yavaşlayıp dönerek düşer.
    for (const r of rags) { if (this.torn.length >= RAGS) this.torn.shift(); this.torn.push({ ...r, t: 0, life: .7 + r.k * .9, rx: r.a * 3, ry: r.spin * .3, z: 0, vz: (hash(r.x + r.y) - .3) * r.r * 9 }); } this.torn = this.torn.filter(r => (r.t += dt) < r.life);
    this.torn.forEach((r, n) => { const s = Math.exp(-dt * 3.2), o = this.o; r.vx *= s; r.vy = r.vy * s + U * 1.1 * dt; r.vz *= s; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; const q = this.at(r.x, r.y), z = clamp(r.z / k, -5, 4), d = (DEEP - z) / DEEP; o.position.set(q.x * d, q.y * d, z); o.rotation.set(r.rx + r.spin * r.t, r.ry + r.spin * .7 * r.t, r.a); o.scale.setScalar(r.r * 2.2 / k * Math.min(1, (r.life - r.t) * 4)); o.updateMatrix(); this.rags.setMatrixAt(n, o.matrix); this.rags.setColorAt(n, this.c2.set(r.c)); }); this.rags.count = this.torn.length; this.rags.instanceMatrix.needsUpdate = true; this.rags.instanceColor.needsUpdate = true;
    // Maskot sol altta, balonların arkasında durur; sevinince zıplar.
    const h = U * .27 / k, z = -(LAYERS * GAP), d = (DEEP - z) / DEEP, a = this.at(U * .15, this.foot), p = structuredClone(joy ? POSES.sevin : POSES.dur); if (!joy) { p.y += .05 * Math.sin(t * 2.4); if (sad) { p.w = [10, 10]; p.lean = 12; } else { p.w = [20, 130 + 14 * Math.sin(t * 6)]; p.e = [24, 24]; } } this.man.move(p, 1 - Math.exp(-dt * 11)); this.rider.scale.setScalar(h * d); this.rider.position.set(a.x * d, a.y * d + (joy ? Math.abs(Math.sin(t * 9)) * .09 * h * d : 0), z); this.rider.rotation.y = .35; this.floor.position.y = a.y * d; this.floor.visible = !place; const face = joy ? 'sevinc' : sad ? 'saskin' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (face + blink !== this.mood) { this.mood = face + blink; this.man.face(face, blink); }
    if (!this.ready) { this.r.compile(this.s, this.cam); this.ready = true; }
    if (this.shot) this.portrait();
    this.r.render(this.s, this.cam); return this.r.domElement;
  }
  portrait() {
    const { c, col, k: to } = this.shot, seen = this.s.children.map(o => o.visible), all = this.balls.map(b => b.g.visible); this.shot = null; for (const o of this.s.children) if (!o.isLight) o.visible = false; this.goods.visible = true; this.balls.forEach(b => { b.g.visible = false; }); const b = this.balloon(0), g = b.g, was = [g.position.clone(), g.scale.clone(), g.rotation.clone()], U = Math.min(this.W, this.H), r = U * .3;
    g.visible = true; const q = this.at(this.W / 2, this.H / 2), R = r / this.k; g.position.set(q.x, q.y, 0); g.scale.setScalar(R); g.rotation.set(.06, 0, 0); this.dress1(b, { col, type: '', left: 1, mark: c, fade: 1, w: 0 }, 0); b.rope.visible = false; this.r.render(this.s, this.cam);
    const e = this.r.domElement, s = e.width / this.W, w = r * 3.2; to.getContext('2d').drawImage(e, (this.W / 2 - w / 2) * s, (this.H / 2 - w / 2 + r * .15) * s, w * s, w * s, 0, 0, to.width, to.height);
    g.position.copy(was[0]); g.scale.copy(was[1]); g.rotation.copy(was[2]); this.s.children.forEach((o, n) => { o.visible = seen[n]; }); this.balls.forEach((o, n) => { o.g.visible = all[n]; });
  }
  sleep() { super.sleep(); this.torn = []; }
}
