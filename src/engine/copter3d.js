// Pervaneli robotun üç boyutlu dünyası: karlı vadinin üstünde uçuş, yandan izlenir. Işık, gökyüzü, maskot ve kar tozu runner3d.js içindeki dağ sahnesinden gelir.
// Dünya: x ileri, y yukarı, robot x = 0 düzleminde z = 0. Uçulan yol d arttıkça her şey sola akar. Kaya sütunları (direk, sarkit) tools/dag/yap.py ile üretilir.
import { BufferAttribute, BufferGeometry, CircleGeometry, CylinderGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, SphereGeometry } from 'three';
import { Mountain, raise } from './runner3d.js';
import { POSES, TALL } from './maskot3d.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const NAMES = ['ufuk', 'kar', 'cam-0', 'cam-1', 'cam-2', 'bank-0', 'bank-1', 'direk-0', 'direk-1', 'sarkit-0', 'sarkit-1'], MAN = 1.95, WAY = 90;
export const open = root => raise(root, Flight, NAMES);
// Yer: önde alçak tümsekler, arkada vadiye inen yamaç. Gölgelendiricideki ile aynı hesaptır.
const lie = (x, z) => { const b = Math.max(0, -z - 9); return .22 * Math.sin(x * .31 + z * .5) + .13 * Math.sin(x * .83 - z * .4) - .05 * b ** 1.5 + .05 * Math.max(0, z) ** 1.2; };
const LIE = 'float lie(vec2 p){ float b=max(0.,-p.y-9.); return .22*sin(p.x*.31+p.y*.5)+.13*sin(p.x*.83-p.y*.4)-.05*pow(b,1.5)+.05*pow(max(0.,p.y),1.2); }';
// Uçuş duruşu: bacaklar geriye sarkar, kollar öne uzanır.
const GLIDE = { t: [-14, 10], k: [38, 26], a: [58, 44], w: [26, 26], e: [22, 26], lean: 20, y: 4.02, sway: 0 }, CLIMB = { t: [6, -6], k: [14, 20], a: [120, 104], w: [18, 18], e: [10, 12], lean: 6, y: 4.02, sway: 0 };

class Flight extends Mountain {
  catchNear = 1.2;
  build() {
    this.bend.value.set(0, 0); Object.assign(this.sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -16, far: 110 }); this.sun.shadow.camera.updateProjectionMatrix(); this.dummy = new Object3D(); this.s.fog.near = 30; this.s.fog.far = 95;
    const g = new BufferGeometry(), pos = [], idx = [], X = 90, Z = 60; for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) pos.push((i / X - .5) * 110 + 8, 0, 9 - 52 * (j / Z) ** 1.4); for (let j = 0; j < Z; j++) for (let i = 0; i < X; i++) { const a = j * (X + 1) + i; idx.push(a, a + 1, a + X + 1, a + 1, a + X + 2, a + X + 1); } g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(pos.map((_, i) => i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); const o = new Mesh(g, this.field(LIE, true)); o.receiveShadow = true; o.frustumCulled = false; this.s.add(o);
    this.plants(); this.columns(); this.rotor(); this.man.root.scale.setScalar(MAN / TALL);
  }
  plants() {
    this.wood = []; const add = (name, list, h, foot) => { const p = this.pics[name], g = new PlaneGeometry(p.width / p.height, 1); g.translate(0, .5, 0); const o = new InstancedMesh(g, this.card(name, { alphaToCoverage: true, alphaTest: .35 }, foot), list.length); o.castShadow = h > 1; o.frustumCulled = false; this.s.add(o); this.wood.push({ o, list, h }); };
    const T = [[], [], []]; for (let i = 0; i < 90; i++) { const near = i < 26; T[i % 7 % 3].push({ x: hash(i + 1) * WAY, z: near ? -3.2 - hash(i + 40) * 4 : -8 - hash(i + 40) * 26, s: near ? .42 + hash(i + 80) * .4 : .8 + hash(i + 80) * .7, flip: hash(i + 9) < .5 }); } T.forEach((l, k) => add('cam-' + k, l.sort((a, b) => a.z - b.z), 6, .03));
    const S = [[], []]; for (let i = 0; i < 26; i++) S[i % 2].push({ x: hash(i + 300) * WAY, z: i % 4 ? -1.5 - hash(i + 320) * 5 : 2.4 + hash(i + 320), s: .5 + hash(i + 340) * .8, flip: hash(i + 360) < .5 }); S.forEach((l, k) => add('bank-' + k, l, 1, .16));
  }
  // Aşağıdaki sütunun tepesi ve yukarıdakinin ucu resmin kenarındadır; boyları sabittir, aralığa göre kayarlar.
  columns() { const make = (n, up) => { const p = this.pics[n], w = 2.05, h = w * p.height / p.width, g = new PlaneGeometry(w, h); g.translate(0, up ? h / 2 : -h / 2, 0); const m = this.card(n, { alphaTest: .4, alphaToCoverage: true }, .0001); return { g, m, all: [] }; }; this.rock = { d0: make('direk-0'), d1: make('direk-1'), s0: make('sarkit-0', true), s1: make('sarkit-1', true) };
    // Sütunun yere girdiği yer: önünde karlı kayalar durur.
    for (const k of [0, 1]) { const p = this.pics['bank-' + k], g = new PlaneGeometry(2.9, 2.9 * p.height / p.width); g.translate(0, .32, 0); this.rock['b' + k] = { g, m: this.card('bank-' + k, { alphaTest: .35, alphaToCoverage: true }, .12), all: [] }; } }
  column(k, i) { const S = this.rock[k]; return S.all[i] ||= (() => { const o = new Mesh(S.g, S.m); o.castShadow = true; o.frustumCulled = false; this.s.add(o); return o; })(); }
  // Pervane sırt çantasına takılıdır: direk başın arkasından yükselir, dönen kanatlar hızlanınca saydam bir daireye karışır.
  rotor() {
    const k = TALL / MAN, G = new Group(), metal = new MeshStandardMaterial({ color: '#cfd6e4', metalness: .9, roughness: .25 }), teal = new MeshStandardMaterial({ color: '#17b3ad', metalness: .2, roughness: .35 }), dark = new MeshStandardMaterial({ color: '#23232e', roughness: .5 }), put = (p, g, m, x, y, z) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    put(G, new CylinderGeometry(.03, .04, 1.05, 12), metal, 0, .5, 0); const hub = this.hub = new Group(); hub.position.y = 1.2; put(hub, new CylinderGeometry(.075, .095, .11, 20), teal, 0, 0, 0); put(hub, new SphereGeometry(.07, 20, 14), metal, 0, .07, 0);
    for (let i = 0; i < 3; i++) { const a = new Group(); a.rotation.y = i / 3 * TAU; const b = put(a, new CylinderGeometry(.075, .075, .84, 16), dark, .47, .02, 0); b.scale.z = .16; b.rotation.set(0, 0, Math.PI / 2); b.rotation.x = .18; const t = put(a, new CylinderGeometry(.078, .078, .13, 16), teal, .83, .02, 0); t.scale.z = .18; t.rotation.z = Math.PI / 2; hub.add(a); }
    G.add(hub); this.disc = new Mesh(new CircleGeometry(.9, 48), new MeshBasicMaterial({ color: '#dfe9f5', transparent: true, opacity: .16, depthWrite: false, side: 2 })); this.disc.rotation.x = -Math.PI / 2; this.disc.position.y = 1.22; G.add(this.disc); G.scale.setScalar(k * .82); G.position.set(0, 2.2, -1.25); this.man.bare('sirt'); this.man.trunk.add(G);
  }
  point(x, y, W, H) { const v = this.cam.position.clone().set(x, y, 0).project(this.cam); return { x: (v.x * .5 + .5) * W, y: (.5 - v.y * .5) * H }; }
  render({ Q, W, H, t, dt, low, calm }) {
    this.pace(dt); this.size(W, H); const d = Q.d, h = Math.min(dt, .1), D = this.dummy, tall = H > W, e = k => 1 - Math.exp(-h * k); this.run.value = d; this.hour(d); this.fast.value = 0; const wrap = (x, a = 34) => ((x - d + a) % WAY + WAY) % WAY - a;
    for (const { o, list, h: tl } of this.wood) { list.forEach((q, i) => { const x = wrap(q.x); D.position.set(x, lie(x + d, q.z) - (tl > 1 ? .2 : .08), q.z); D.scale.setScalar(q.s * tl); D.rotation.set(0, q.flip ? Math.PI : 0, tl > 1 ? Math.sin(t * 1.1 + i) * .006 : 0); D.updateMatrix(); o.setMatrixAt(i, D.matrix); }); o.instanceMatrix.needsUpdate = true; }
    const used = {}, set = (k, x, y, no) => { const m = this.column(k, used[k] = (used[k] ?? -1) + 1); m.visible = true; m.position.set(x, y, k[0] === 'b' ? .55 : (no % 3 - 1) * .04); }; for (const g of Q.gates) { const x = g.at - d; if (x < -16 || x > 26) continue; set('d' + g.no % 2, x, g.y - g.gap / 2, g.no); set('b' + g.no % 2, x + .1, lie(x + d, .55), g.no); set('s' + (g.no + (g.no >> 1)) % 2, x, g.y + g.gap / 2, g.no); } for (const k in this.rock) this.rock[k].all.forEach((o, i) => { if (i > (used[k] ?? -1)) o.visible = false; });
    let n = 0; for (const c of Q.cells) { const x = c.at - d; if (c.y === null || x < -16 || x > 26 || n >= this.cellMax) continue; D.position.set(x, c.y - .4 + .08 * Math.sin(t * 3 + c.at), 0); D.scale.setScalar(1.7); D.rotation.set(.12, t * 2.4 + c.at, .2); D.updateMatrix(); for (const m of this.cells) m.setMatrixAt(n, D.matrix); n++; } for (const m of this.cells) { m.count = n; m.instanceMatrix.needsUpdate = true; }
    // Robot: yükselirken doğrulur, inerken öne eğilir; pervane dokununca hızlanır.
    const M = this.man, up = clamp(Q.vy / 7, -1, 1), q = Q.bump > 0 ? POSES.sendele : up > .15 ? CLIMB : GLIDE; M.move(q, e(9)); this.tilt = (this.tilt ?? 0) + ((Q.down ? .5 : -up * .32) - (this.tilt ?? 0)) * e(8); this.lean.position.set(0, Q.y - MAN * .52, 0); this.lean.rotation.set(0, 0, -this.tilt); M.root.rotation.y = Math.PI / 2 - .55; this.lean.visible = !(Q.inv > 0 && !Q.down && t * 12 % 2 < .7); const f = Q.down ? 'uzgun' : Q.bump > 0 ? 'saskin' : Q.push > .4 ? 'sevinc' : 'bak'; if (f !== this.mood) { this.mood = f; M.face(f); } this.hub.rotation.y = Q.spin; this.disc.material.opacity = Q.down ? .03 : .13 + .1 * Q.push;
    if (Q.push > .92 && !this.was) this.puff(-.1, Q.y - .9, .1, 7, .7, .16); this.was = Q.push > .92; if (Q.y < 1.9 && !Q.down && Math.random() < h * 30) this.puff((Math.random() - .5) * 1.4, .15, .3, 2, .9, .22); if (Q.bump > .62) this.puff(.6, Q.y, .2, 9, 1.6, .24);
    this.drift(h, t, d); const C = this.eye ||= { y: 5 }; C.y += (Q.y - C.y) * e(3); const view = tall ? 11.8 : 10.6, fov = 34, z = view / 2 / Math.tan(fov * Math.PI / 360), wide = view * W / H, x = wide * (.5 - (tall ? .3 : .28)), mid = view / 2 - (tall ? 1.3 : low ? .9 : .5); this.cam.fov = fov; this.cam.updateProjectionMatrix(); this.cam.position.set(x, mid + (C.y - 5) * .10, z); this.cam.lookAt(x, mid + (C.y - 5) * .03, 0); if (Q.bump > .4) this.cam.rotateZ(Math.sin(t * 40) * .008);
    this.dome.position.copy(this.cam.position); this.dome.position.y += 6; this.dome.rotation.y = Math.PI + .55 * Math.sin(d / 260); return this.shoot();
  }
  // Yağan kar ve pervanenin savurduğu toz: uçuş yönünün tersine akar.
  drift(dt, t, d) {
    const P = this.dots, L = this.dotLook, A = this.flakes, w = d - (this.lastD ?? d); this.lastD = d; for (let i = 0; i < A; i++) { const v = .5 + hash(i + 7) * .7; P[i * 3] = ((hash(i + 27) * 34 - d * (1 + hash(i + 5) * .25)) % 34 + 34) % 34 - 12; P[i * 3 + 1] = 13 - ((t * v + hash(i + 17) * 14) % 14); P[i * 3 + 2] = hash(i + 37) * 14 - 8; L[i * 2] = .035 + hash(i + 3) * .04; }
    this.dust.forEach((p, i) => { const j = A + i, k = p.a / p.life; if (k < 1) { p.a += dt; p.vy -= 2.6 * dt; p.x += (p.vx - .4) * dt - w * .7; p.y = Math.max(.05, p.y + p.vy * dt); } P[j * 3] = p.x; P[j * 3 + 1] = p.y; P[j * 3 + 2] = p.z; L[j * 2] = p.r * (1 + 2.4 * k); L[j * 2 + 1] = k < 1 ? .4 * (1 - k) * Math.min(1, p.a * 14) : 0; }); this.cloud.attributes.position.needsUpdate = this.cloud.attributes.look.needsUpdate = true;
  }
}
