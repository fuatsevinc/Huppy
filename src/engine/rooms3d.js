// Robot odaları'nın üç boyutlu evi: çocuk odasının ahşap zemininde üstü açık bir oyuncak ev, renkli zeminli odalar, alçak duvarlar ve gerçek robotlar.
// Kamera tam tepeden bakar (posy3d.js'teki Bed): yer düzlemi düz alanla bire bir örtüşür. Ölçü birimi bir karenin boyudur.
// Kamerada ev ile robotlar ayrı ayrı çizilir: ev yarı saydam, robotlar dolgun görünür.
import { BufferAttribute, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, CanvasTexture, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wood } from './chess3d.js';
import { thin } from './konuk3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { Bed, spring } from './posy3d.js';
import { paint } from './snake3d.js';
const FLAT = -Math.PI / 2, TAU = Math.PI * 2, FOV = 30, MOST = 100, CREW = 10, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const MOODS = ['mutlu', 'sevinc', 'uzgun'], LOOK = { 'robot-sevinc': 'sevinc', 'robot-uzgun': 'uzgun', 'robot-uyku': 'uyku', 'robot-dusun': 'dusun', 'robot-merhaba': 'mutlu', 'robot-tamam': 'goz' };
export async function open() { return new House([]); }

// Zeminler gri çizilir, rengini oda verir: tahta, karo ve halı.
const FLOORS = [
  x => { x.fillStyle = '#e6e6e6'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) { x.fillStyle = ['#ffffff', '#dcdcdc', '#f0f0f0', '#d2d2d2'][i]; x.fillRect(0, i * 32, 128, 30); x.fillStyle = '#9a9a9a'; x.fillRect(0, i * 32 + 30, 128, 2); x.fillRect((i * 53 + 20) % 128, i * 32, 2, 30); x.strokeStyle = '#00000014'; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(0, i * 32 + 5 + j * 6); x.bezierCurveTo(40, i * 32 + 2 + j * 7, 80, i * 32 + 8 + j * 5, 128, i * 32 + 5 + j * 6); x.stroke(); } } },
  x => { for (let i = 0; i < 16; i++) { x.fillStyle = (i + (i >> 2)) % 2 ? '#ffffff' : '#d0d0d0'; x.fillRect(i % 4 * 32, (i >> 2) * 32, 32, 32); x.strokeStyle = '#a8a8a8'; x.lineWidth = 1.5; x.strokeRect(i % 4 * 32, (i >> 2) * 32, 32, 32); } },
  x => { x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { const v = 190 + hash(i) * 65 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(hash(i + 400) * 128, hash(i + 800) * 128, 2.4, 2.4); } },
];
// Başın üstüne ince kaplanan renkli parçalar sadeleşince altına gömülmesin diye biraz dışarı itilir.
const swell = (g, d, y = 0) => { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), q = X * N.getX(i) + (Y - y) * N.getY(i) + Z * N.getZ(i) < 0 ? -d : d; P.setXYZ(i, X + N.getX(i) * q, Y + N.getY(i) * q, Z + N.getZ(i) * q); } };
const cross = (l, w) => mergeGeometries([1, -1].map(q => new RoundedBoxGeometry(l, .07, w, 2, .03).rotateY(q * Math.PI / 4)));

export class House extends Bed {
  dress() {
    const s = this.s, mesh = (g, m, p = s) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, inst = (g, m, n, p = s) => { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; p.add(o); return o; }; this.rooms3 = true; this.sun.intensity = 2.7;
    const planks = paint(1024, 1024, x => { for (let i = 0; i < 8; i++) { wood(x, 0, i * 128, 1024, 128, i % 2 ? ['#d3a46c', '#a87742', '#efcf9f'] : ['#c99a62', '#9a6a38', '#e8c592'], i * 23 + 4); x.fillStyle = '#5a341688'; x.fillRect(0, i * 128, 1024, 4); x.fillRect((i * 389 + 200) % 1000, i * 128, 4, 128); x.fillStyle = '#fff0d050'; x.fillRect(0, i * 128 + 4, 1024, 3); } }); planks.wrapS = planks.wrapT = RepeatWrapping; this.planks = planks;
    const floor = this.ground = mesh(new PlaneGeometry(1, 1).rotateX(FLAT), new MeshPhysicalMaterial({ map: planks, roughness: .45, clearcoat: .35, clearcoatRoughness: .3 }), this.yard); floor.position.y = -.34; floor.castShadow = false;
    this.pile = new MeshStandardMaterial({ roughness: 1, map: paint(512, 512, x => { const c = ['#f7ead2', '#4aa6c9', '#f7ead2', '#f2b84b', '#f7ead2']; c.forEach((q, i) => { const e = i * 9; x.fillStyle = q; x.beginPath(); x.roundRect(e, e, 512 - 2 * e, 512 - 2 * e, 30); x.fill(); }); for (let i = 0; i < 5000; i++) { x.fillStyle = i % 2 ? '#ffffff18' : '#3a200018'; x.fillRect(hash(i) * 512, hash(i + 99) * 512, 3, 3); } }) });
    this.rimed = new MeshPhysicalMaterial({ map: paint(1024, 64, x => wood(x, 0, 0, 1024, 64, ['#8d5730', '#4b2811', '#c18a55'], 7)), roughness: .45, clearcoat: .5, clearcoatRoughness: .25 });
    this.box = new Group(); this.home3 = new Group(); s.add(this.home3); this.home3.add(this.box); const H3 = this.home3;
    const slab = new RoundedBoxGeometry(.985, .16, .985, 2, .035), uv = slab.attributes.uv, at = slab.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) + .5, .5 - at.getZ(i)); this.floors = FLOORS.map((f, i) => { const o = inst(slab, new MeshStandardMaterial({ map: paint(128, 128, f), roughness: [.5, .28, .95][i] }), MOST, H3); o.castShadow = false; return o; });
    this.walls = inst(new RoundedBoxGeometry(1.09, .44, .13, 2, .045), new MeshPhysicalMaterial({ color: '#fff3dd', roughness: .55, clearcoat: .25 }), MOST * 2, H3);
    this.signs = new Group(); s.add(this.signs); this.under = inst(cross(.62, .25), new MeshStandardMaterial({ color: '#fff', roughness: .5 }), MOST, this.signs); this.marks3 = inst(cross(.52, .13), new MeshStandardMaterial({ roughness: .5 }), MOST, this.signs); this.under.castShadow = this.marks3.castShadow = false;
    this.lit = new Group(); for (let i = 0; i < 4; i++) { const o = mesh(new RoundedBoxGeometry(.98, .10, .12, 2, .045), this.gold3 ||= new MeshStandardMaterial({ color: '#ffe14d', emissive: '#ffb400', emissiveIntensity: .8 }), this.lit); o.rotation.y = i * TAU / 4; o.position.set(Math.sin(i * TAU / 4) * .43, .2, Math.cos(i * TAU / 4) * .43); } s.add(this.lit);
    this.crew(s); this.toys(mesh); this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root); s.add(this.lean); this.man.move(POSES.dur);
  }
  // Odalara yerleşen robotlar: her eklem tek çizimdir, on robot bir robot kadar çağrı ister. Yüzler ayrıdır, çünkü robotlar başka başka bakar.
  crew(s) {
    const M = this.puppet = new Maskot(''), J = [M.trunk, M.neck, ...M.legs.flatMap(l => [l.hip, l.knee]), ...M.arms.flatMap(a => [a.sh, a.el])], V = M.bot.visor; this.stand = new Group(); this.stand.add(M.root); M.root.updateMatrixWorld(true); const coat = new MeshPhysicalMaterial({ vertexColors: true, side: DoubleSide, roughness: .3, clearcoat: .7, clearcoatRoughness: .2 }); this.team = [];
    for (const j of J) {
      const back = j.matrixWorld.clone().invert(), L = []; const walk = o => {
        if (o !== j && J.includes(o)) return; if (o.isMesh && o !== V && o.material.color) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), m = back.clone().multiply(o.matrixWorld); g.applyMatrix4(m); for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); if (j === M.neck && o.material !== M.bot.M.white) swell(g, .06, 1.7); const N = g.attributes.position.count, c = o.material.color, C = new Float32Array(N * 3); if (m.determinant() < 0) for (const a of Object.values(g.attributes)) for (let i = 0; i < N; i += 3) for (let k = 0; k < 3; k++) { const v = a.array[i * 3 + 3 + k]; a.array[i * 3 + 3 + k] = a.array[i * 3 + 6 + k]; a.array[i * 3 + 6 + k] = v; } for (let i = 0; i < N; i++) C.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new BufferAttribute(C, 3)); L.push(g); } o.children.forEach(walk);
      }; walk(j); if (!L.length) continue; const o = new InstancedMesh(thin(mergeGeometries(L), j === M.neck ? .09 : .1), coat, CREW); o.frustumCulled = false; o.count = 0; s.add(o); this.team.push({ o, j });
    }
    // Gölgeyi sade bir gövde ile baş düşürür: on robotun bütün üçgenleri ikinci kez çizilmesin.
    const shade = o => { const q = new InstancedMesh(o, new MeshStandardMaterial({ colorWrite: false, depthWrite: false }), CREW); q.castShadow = true; q.frustumCulled = false; q.count = 0; s.add(q); return q; }; this.team.push({ o: shade(new SphereGeometry(1.75, 14, 10).scale(1.05, .95, .95).translate(0, 1.7, 0)), j: M.neck }, { o: shade(new CapsuleGeometry(1.0, 2.1, 3, 10).translate(0, 2.2, 0)), j: M.trunk }, ...M.legs.map(l => ({ o: shade(new CapsuleGeometry(.42, 3.2, 2, 8).translate(0, -1.9, 0)), j: l.hip })), ...M.arms.map(a => ({ o: shade(new CapsuleGeometry(.34, 2.4, 2, 8).translate(0, -1.3, 0)), j: a.sh })));
    // Yüz ekranının örgüsü seyreltilir (128 x 40 parçadan 32 x 8'e).
    const dial = V.geometry.clone(), I = []; for (let j = 0; j < 40; j += 5) for (let i = 0; i < 128; i += 4) { const a = j * 129 + i, b = a + 5 * 129; I.push(a, b, b + 4, a, b + 4, a + 4); } dial.setIndex(I); swell(dial, .045);
    this.faces = MOODS.map(f => { M.face(f); const c = document.createElement('canvas'), i = M.bot.ftex.image; c.width = i.width / 2; c.height = i.height / 2; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); const t = new CanvasTexture(c), m = V.material.clone(); t.colorSpace = SRGBColorSpace; t.flipY = M.bot.ftex.flipY; m.emissiveMap = t; const o = new InstancedMesh(dial, m, CREW); o.frustumCulled = false; o.count = 0; s.add(o); return o; });
  }
  man3(x, y, z, h, lean, turn, pose, mood, roll = 0) {
    const M = this.puppet, L = this.stand; if (this.team[0].o.count >= CREW) return; M.move(pose, 1); M.root.scale.setScalar(h / TALL); M.root.rotation.y = turn; L.position.set(x, y, z); L.rotation.set(-lean, 0, 0); if (roll) { L.rotation.order = 'YXZ'; L.rotation.y = roll; } L.updateMatrixWorld(true); for (const q of this.team) q.o.setMatrixAt(q.o.count++, q.j.matrixWorld); const f = this.faces[mood]; f.setMatrixAt(f.count++, M.bot.visor.matrixWorld);
  }
  // Odanın zeminine dağılmış oyuncaklar: küpler, top, halkalı kule, boya kalemleri.
  toys(mesh) {
    const P = c => new MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .6, clearcoatRoughness: .2 }), C = ['#e8402f', '#ffc928', '#2f8fe8', '#38b455', '#ff8a2a', '#a35be0'].map(P), G = () => { const g = new Group(); this.yard.add(g); return g; }; this.play = [];
    const blocks = k => { const g = G(); [[0, 0, 0], [1.1, .15, 1], [.5, -.9, 2]].forEach(([x, z, c], i) => { const o = mesh(new RoundedBoxGeometry(.9, .9, .9, 3, .09), C[(c + k) % 6], g); o.position.set(x - .5, .45, z + .2); o.rotation.y = .3 * i + k; }); const r = mesh(new ConeGeometry(.62, .7, 4), C[(k + 3) % 6], g); r.position.set(-.5, 1.25, .2); r.rotation.y = k + TAU / 8; return g; };
    const ball = () => { const g = G(); for (let i = 0; i < 6; i++) { const o = mesh(new SphereGeometry(.95, 10, 24, i * TAU / 6, TAU / 6), [C[0], C[1], C[2], C[3], C[4], C[5]][i], g); o.position.y = .95; o.rotation.x = .9; } return g; };
    const tower = () => { const g = G(); [[.95, 0], [.78, 1], [.62, 3], [.46, 2]].forEach(([r, c], i) => { const o = mesh(new TorusGeometry(r, .24, 14, 36).rotateX(Math.PI / 2), C[c], g); o.position.y = .24 + i * .42; }); mesh(new SphereGeometry(.26, 18, 12), C[4], g).position.y = 2.0; return g; };
    const pens = () => { const g = G(); [[-.5, .25, 0], [0, -.1, 2], [.5, .35, 3]].forEach(([x, a, c]) => { const q = new Group(); q.position.set(x, .17, 0); q.rotation.y = a; g.add(q); mesh(new CylinderGeometry(.17, .17, 1.7, 12).rotateX(Math.PI / 2), C[c], q); const t = mesh(new ConeGeometry(.17, .42, 12).rotateX(FLAT), C[1], q); t.position.z = -1.06; const u = mesh(new ConeGeometry(.07, .17, 10).rotateX(FLAT), C[c], q); u.position.z = -1.2; }); return g; };
    const cars = () => { const g = G(); mesh(new RoundedBoxGeometry(1.0, .42, 1.8, 3, .16), C[2], g).position.y = .42; mesh(new RoundedBoxGeometry(.8, .4, .9, 3, .15), P('#dff3ff'), g).position.set(0, .76, .1); for (const [x, z] of [[.5, .55], [-.5, .55], [.5, -.55], [-.5, -.55]]) { const o = mesh(new CylinderGeometry(.26, .26, .2, 20).rotateZ(Math.PI / 2), P('#26222e'), g); o.position.set(x, .26, z); } return g; };
    this.play.push(blocks(0), ball(), tower(), pens(), cars(), blocks(2), pens());
  }
  place(P, W, H) {
    const key = [W, H, P.x, P.y, P.s, P.n, P.cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, D = this.far3 = H / P.s / 2 / Math.tan(FOV * Math.PI / 360); c.aspect = W / H; c.near = Math.max(.5, D - 8); c.far = D + 6; c.position.set(0, D, 0); c.rotation.set(FLAT, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const q = this.sun.shadow.camera, half = Math.max(W, H) / P.s / 2 + 1; q.left = q.bottom = -half; q.right = q.top = half; q.near = 2; q.far = 60; q.updateProjectionMatrix(); const { n, s } = P, a = this.at(P.x, P.y);
    for (const o of [...this.box.children]) { o.geometry.dispose(); o.removeFromParent(); } const add = (geo, m, x, y, z) => { const o = new Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; this.box.add(o); return o; }, t = n * .03 + .06; add(new RoundedBoxGeometry(n + .1, .2, n + .1, 2, .04), this.rimed, a.x + n / 2, -.2, a.z + n / 2); for (const e of [-t / 2, n + t / 2]) { add(new RoundedBoxGeometry(n + t * 2, .74, t, 3, .05), this.rimed, a.x + n / 2, .07, a.z + e); const o = add(new RoundedBoxGeometry(n + t * 2, .74, t, 3, .05), this.rimed, a.x + e, .07, a.z + n / 2); o.rotation.y = Math.PI / 2; }
    // Zemin, halı ve oyuncaklar yalnızca kamerasız oyunda görünür.
    this.yard.visible = !P.cam; const X = W / s, Z = H / s, size = 560 * Math.max(W, H) / 1280 / s; this.ground.scale.set(X * 1.2, 1, Z * 1.2); this.planks.repeat.set(X * 1.2 / size, Z * 1.2 / size); this.rug?.geometry.dispose(); this.rug?.removeFromParent(); const r = n + t * 2 + n * .15, g = new PlaneGeometry(r, r).rotateX(FLAT); this.rug = new Mesh(g, this.pile); this.pile.transparent = true; this.rug.position.set(a.x + n / 2, -.32, a.z + n / 2); this.rug.receiveShadow = true; this.yard.add(this.rug);
    const k = .052 * Math.min(W, H) / s * 1.1, R = k * 1.9 * s, full = [], { guide: G, tools: B, chips: K } = P, free = (x, y) => x > R * .9 && x < W - R * .9 && y < H - R * .9 && (x < P.x - r * .02 * s - R || x > P.x + P.S + R || y < P.y - R || y > P.y + P.S + R) && Math.hypot(x - G.x, y - G.y) > G.s * .5 + R && Object.values(B).every(b => Math.hypot(x - b.x, y - b.y) > P.r * 1.5 + R * .8) && y > (P.tall ? K.y + R * 1.6 : x < W * .3 ? H * .36 : x > W * .68 ? H * .33 : H * .2) && Math.hypot(x - W * .95, y - H * .94) > R + P.r * 1.6 && full.every(f => Math.hypot(x - f.x, y - f.y) > R * 2.1);
    this.play.forEach((o, i) => { o.visible = false; for (let j = 0; j < 90 && !o.visible; j++) { const x = W * (.02 + .96 * hash(i * 31 + j * 1.7)), y = H * (.02 + .96 * hash(i * 17 + j * 2.3 + 5)); if (!free(x, y)) continue; full.push({ x, y }); const p = this.at(x, y); o.visible = true; o.position.set(p.x, -.34, p.z); o.scale.setScalar(k); o.rotation.y = hash(i + 3) * TAU; } });
    const p = this.at(G.x, G.y + G.s * .46); this.seat3 = { x: p.x, z: p.z, h: G.s / s * 1.02 };
  }
  // part: 'ev' yalnızca ev, 'robot' yalnızca robotlar ve işaretler, boşsa hepsi.
  render({ Q, P, W, H, t, dt, colors, tip, part }) {
    if (part !== 'ev') { if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } } this.place(P, W, H); this.size(W, H);
    const { n } = P, a = this.at(P.x, P.y), fly = Q.phase === 'catch', full = part !== 'ev', house = part !== 'robot', C = this.c; this.home3.visible = house; this.signs.visible = full && !(fly && P.cam); for (const o of [...this.floors, this.walls, this.under, this.marks3, ...this.faces, ...this.team.map(q => q.o)]) o.count = 0;
    if (house) {
      const home = new Set(Q.bots.filter(b => b.age > .3).map(b => Q.grid[b.i])), open = i => Q.phase === 'open' ? spring(clamp(Q.t * 2.6 - (i % n + (i / n | 0)) / n * .5, 0, 1)) : 1;
      for (let i = 0; i < n * n; i++) {
        const c = i % n, r = i / n | 0, g = Q.grid[i], k = open(i), x = a.x + c + .5, z = a.z + r + .5, f = this.floors[g % 3]; if (k <= .01) continue; this.put(f, x, -.08, z, k, 0); f.setColorAt(f.count - 1, C.set(colors[g]).lerp(this.pale ||= new Color('#ffffff'), home.has(g) ? .26 : .06));
        if (c < n - 1 && Q.grid[i + 1] !== g) this.put(this.walls, x + .5, .2, z, k, Math.PI / 2); if (r < n - 1 && Q.grid[i + n] !== g) this.put(this.walls, x, .2, z + .5, k);
      }
    }
    if (full) {
      for (let i = 0; i < n * n; i++) {
        const M = Q.marks[i], u = clamp(Q.pops[i] * 6, 0, 1); if (!M || u <= 0) continue; const k = u * (1 + .5 * Math.sin(u * Math.PI)), w = M === 3 ? Math.sin(Math.min(1, Q.pops[i] * 2) * 20) * .05 * Math.max(0, 1 - Q.pops[i] * 2) : 0, x = a.x + i % n + .5 + w, z = a.z + (i / n | 0) + .5; if (M === 3) this.put(this.under, x, .03, z, k * 1.12);
        this.put(this.marks3, x, .07, z, k * (M === 3 ? 1.15 : .78)); this.marks3.setColorAt(this.marks3.count - 1, C.set(M === 3 ? '#e5203a' : M === 2 ? '#1d1235' : '#ffffff'));
      }
      this.troop(Q, P, a, t, fly, tip);
    }
    const g = Q.glow; this.lit.visible = full && g !== null && Q.phase === 'play'; if (this.lit.visible) { this.lit.position.set(a.x + g % n + .5, 0, a.z + (g / n | 0) + .5); this.lit.scale.setScalar(.94 + .06 * Math.sin(t * 6)); this.gold3.emissiveIntensity = .8 + .4 * Math.sin(t * 6); }
    for (const o of [...this.floors, this.walls, this.under, this.marks3, ...this.faces, ...this.team.map(q => q.o)]) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    this.lean.visible = full && !fly; if (this.lean.visible) this.greet(Q, P, t, dt, tip); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  troop(Q, P, a, t, fly, tip) {
    const { n, s } = P, W = this.W, H = this.H, D = this.far3, small = n > 6, lean = small ? .72 : 1.02, size = small ? 1.38 : 1.06, half = Math.sin(lean) * size * .5, pose = name => structuredClone(POSES[name]);
    if (fly) { const h = P.fly / s; for (const [k, f] of Q.fly.entries()) { if (f.got > .5) continue; const g = f.got * 2, q = pose('zipla'), v = Math.sin(t * 5 + f.seed * 3); q.a = [120 + v * 30, 120 - v * 30]; q.w = [50, 50]; q.t = [30 + v * 22, 30 - v * 22]; q.lean = 0; if (f.got) Object.assign(q, pose('sevin')); const p = this.at(f.x * W, f.y * H - g * W * .04), y = 1.2, m = 1 - y / D, z = h * (1 - g) * .95; this.man3(p.x * m, y, p.z * m + z * .42, z, 1.02, .35 * Math.sin(t * 2 + f.seed), q, f.got || k % 2 ? 1 : 0, f.got ? g * 6 : 0); } return; }
    for (const [k, b] of Q.bots.entries()) {
      const x = a.x + b.i % n + .5, z = a.z + (b.i / n | 0) + .5, o = this.at(b.from.x, b.from.y), f = clamp(b.age / .45, 0, 1), e = 1 - (1 - f) ** 2, party = Q.phase === 'party', joy = party || b.age < 1.6, sad = Q.phase === 'lost', hop = party ? Math.abs(Math.sin(Q.t * 7 - k * .5)) * .45 : f >= 1 ? Math.max(0, Math.sin(t * 1.3 + b.seed * 7) - .93) * 5 : 0, arc = Math.sin(f * Math.PI) * 1.6, wave = Math.sin(t * .7 + b.seed * 4) > .3, q = pose(joy ? 'sevin' : 'dur'); q.y += .06 * Math.sin(t * 2.6 + b.seed * 3);
      if (joy) q.w = [150 + 14 * Math.sin(t * 9 + k), 150 - 14 * Math.sin(t * 9 + k)]; else if (sad) { q.lean = 16; q.a = [14, 14]; } else if (wave) { q.w[0] = 150 + 18 * Math.sin(t * 7 + k); q.e[0] = 26; }
      // Ayakta duran robotun başı ortadan dışa kaymasın diye yeri biraz içeri alınır.
      const y = hop + arc, m = 1 - (y + Math.cos(lean) * size * .55) / D, X = o.x + (x - o.x) * e, Z = o.z + (z - o.z) * e; this.man3(X * m, y, Z * m + half * .98, size * (1 + (1 - e) * .5), lean, .3 * Math.sin(t * .9 + b.seed * 5), q, joy ? 1 : sad ? 2 : 0);
    }
  }
  greet(Q, P, t, dt, tip) {
    const M = this.man, h = this.seat3, m = Q.mood, joy = m === 'robot-sevinc', sad = m === 'robot-uzgun', p = structuredClone(joy ? POSES.sevin : POSES.dur), G = P.guide; if (joy) p.w = [150, 150]; p.y += .05 * Math.sin(t * 2.4); if (m === 'robot-merhaba') { p.w[0] = 150 + 16 * Math.sin(t * 7); p.e[0] = 26; } else if (m === 'robot-dusun') { p.a[0] = 96; p.w[0] = 4; p.e[0] = 118; } else if (m === 'robot-tamam') { p.a[0] = 80; p.w[0] = 20; p.e[0] = 40; } else if (sad) { p.lean = 15; p.a = [14, 14]; } else if (m === 'robot-uyku') p.lean = 12;
    M.move(p, 1 - Math.exp(-dt * 12)); M.root.scale.setScalar(h.h / TALL); M.root.rotation.y = tip ? clamp((tip.x - G.x) / this.W, -.5, .5) * 1.2 : .25 + .12 * Math.sin(t * .7); this.lean.position.set(h.x, joy ? Math.abs(Math.sin(t * 8)) * h.h * .12 : 0, h.z); this.lean.rotation.set(-1.05, sad ? .05 * Math.sin(t * 14) : 0, 0); const f = LOOK[m] || 'mutlu', blink = f !== 'uyku' && t % 4.1 < .12 ? 1 : 0; if (f + blink !== this.mood) { this.mood = f + blink; M.face(f, blink); }
  }
}
