// Meyve kes'in üç boyutlu sahnesi: dönerek fırlayan gerçek kabuklu meyveler, içi görünen ıslak yarımlar, sıçrayan su damlaları ve köşede sevinen maskot.
// Kurallar slicing.js'te ekran noktalarıyla kalır; izdüşüm ve bütün meyve modelleri Grove'dandır. Üst üste gelen meyveler iç içe girmesin diye her biri kendi derinliğinde uçar.
import { CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion, ShadowMaterial, Shape, ShapeGeometry, SphereGeometry, SplineCurve, SRGBColorSpace, TorusGeometry, Vector2, Vector3 } from 'three';
import { Grove } from './grove3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { paint } from './snake3d.js';
const TAU = Math.PI * 2, DEEP = 17, LAYERS = 4, GAP = 2, DROPS = 220, SIZE = 1.16, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const gloss = (color, o) => new MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .8, clearcoatRoughness: .16, ...o });
const curve = pts => new SplineCurve(pts.map(p => new Vector2(...p))).getPoints(40).map(p => new Vector2(Math.max(.0005, p.x), p.y));
export async function open() { return new Slices(); }

// Su damlası: içinden ışık geçtiği için gölgede kalan yanı da parlaktır.
function juice() {
  const m = gloss('#ffffff', { roughness: .08, clearcoat: 1, transparent: true, opacity: .93 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight = outgoingLight * .6 + diffuseColor.rgb * .5;
    #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'meyvesuyu'; return m;
}

// ---- Meyvelerin içi: 512 noktalık kare, ortası (256, 256), kenarı 1,1 birim
const S = 512, R1 = 256 / 1.1, face = draw => paint(S, S, x => { x.translate(S / 2, S / 2); x.scale(R1, R1); draw(x); });
const disc = (x, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); };
const grain = (x, n, r, colors, w = .012) => { for (let i = 0; i < n; i++) { const a = hash(i * 1.3) * TAU, d = Math.sqrt(hash(i * 2.9)) * r, v = hash(i * 7.1); x.globalAlpha = .12 + v * .3; x.fillStyle = colors[i % colors.length]; x.beginPath(); x.ellipse(Math.cos(a) * d, Math.sin(a) * d, w * (1 + v * 2), w * .7, a, 0, TAU); x.fill(); } x.globalAlpha = 1; };
// Portakal ile limon: dilimler, içlerinde ışınsal su kesecikleri
const citrus = (peel, pith, pulp, deep, light, n) => face(x => {
  disc(x, 1.1, peel); disc(x, .93, pith); for (let i = 0; i < n; i++) { const a = i / n * TAU, h = Math.PI / n, d = .07 / Math.sin(h) * .62; x.save(); x.rotate(a); x.beginPath(); x.moveTo(d, 0); x.lineTo(Math.cos(h * .88) * .80, -Math.sin(h * .88) * .80); x.quadraticCurveTo(.93, 0, Math.cos(h * .88) * .80, Math.sin(h * .88) * .80); x.closePath(); x.lineJoin = 'round'; x.lineWidth = .045; x.strokeStyle = pulp; x.fillStyle = pulp; x.fill(); x.stroke(); x.clip();
    for (let j = 0; j < 46; j++) { const v = hash(i * 50 + j), r = .15 + hash(i * 31 + j * 3) * .68, q = (hash(i * 17 + j * 5) - .5) * h * 1.9; x.save(); x.rotate(q); x.globalAlpha = .18 + v * .4; x.fillStyle = v > .5 ? light : deep; x.beginPath(); x.ellipse(r, 0, .085 + v * .05, .016 + v * .012, 0, 0, TAU); x.fill(); x.restore(); } x.restore(); } disc(x, .055, pith);
});
const melon = () => face(x => {
  disc(x, 1.1, '#15702f'); disc(x, 1.0, '#8fd37a'); disc(x, .94, '#f3ffe0'); const g = x.createRadialGradient(0, 0, .1, 0, 0, .88); g.addColorStop(0, '#ff5a63'); g.addColorStop(.75, '#f8263f'); g.addColorStop(.94, '#ff5d6b'); g.addColorStop(1, '#ffc9c0'); disc(x, .88, g); grain(x, 700, .84, ['#ffb0ac', '#c40f2b', '#ff8b8d']);
  for (const [n, r] of [[7, .34], [13, .62]]) for (let i = 0; i < n; i++) { const a = (i + hash(i + n) * .5) / n * TAU, d = r + (hash(i * 3 + n) - .5) * .09; x.save(); x.rotate(a); x.translate(d, 0); x.fillStyle = '#ffb6ae'; x.beginPath(); x.ellipse(0, 0, .075, .046, 0, 0, TAU); x.fill(); x.fillStyle = '#1d0f12'; x.beginPath(); x.moveTo(-.07, 0); x.quadraticCurveTo(0, -.055, .05, -.022); x.quadraticCurveTo(.065, 0, .05, .022); x.quadraticCurveTo(0, .055, -.07, 0); x.fill(); x.fillStyle = '#ffffff90'; x.beginPath(); x.ellipse(.015, -.014, .018, .006, 0, 0, TAU); x.fill(); x.restore(); }
});
const outline = (x, pts, k) => { x.beginPath(); pts.forEach(p => x.lineTo(p.x * k, -p.y * k)); [...pts].reverse().forEach(p => x.lineTo(-p.x * k, -p.y * k)); x.closePath(); };
const apple = pts => face(x => {
  outline(x, pts, 1.1); x.fillStyle = '#d3182e'; x.fill(); outline(x, pts, .955); const g = x.createRadialGradient(0, 0, .1, 0, 0, .95); g.addColorStop(0, '#fffbe2'); g.addColorStop(.8, '#fff3c6'); g.addColorStop(1, '#f2e08c'); x.fillStyle = g; x.fill(); x.save(); x.clip(); grain(x, 500, .95, ['#ffffff', '#e9d68e']); x.restore();
  x.strokeStyle = '#c8cf74'; x.lineWidth = .022; x.beginPath(); x.moveTo(0, -.58); x.bezierCurveTo(-.55, -.42, -.52, .4, 0, .56); x.bezierCurveTo(.52, .4, .55, -.42, 0, -.58); x.stroke(); for (const q of [-1, 1]) { x.save(); x.scale(q, 1); x.fillStyle = '#e7cf86'; x.beginPath(); x.moveTo(.03, -.3); x.quadraticCurveTo(.34, -.02, .03, .28); x.closePath(); x.fill(); x.fillStyle = '#4a2410'; x.beginPath(); x.moveTo(.1, -.19); x.quadraticCurveTo(.21, .03, .1, .12); x.quadraticCurveTo(.02, .03, .1, -.19); x.fill(); x.fillStyle = '#ffffff80'; x.beginPath(); x.ellipse(.11, -.02, .012, .05, .1, 0, TAU); x.fill(); x.restore(); }
});
const plum = pts => face(x => { outline(x, pts, 1.1); x.fillStyle = '#5b1fa0'; x.fill(); outline(x, pts, .945); const g = x.createRadialGradient(0, 0, .15, 0, 0, .9); g.addColorStop(0, '#ffdc7c'); g.addColorStop(.6, '#ffb94e'); g.addColorStop(1, '#f0785a'); x.fillStyle = g; x.fill(); x.save(); x.clip(); grain(x, 600, .9, ['#fff0b4', '#e88a2c']); for (let i = 0; i < 60; i++) { x.save(); x.rotate(i / 60 * TAU); x.globalAlpha = .22; x.fillStyle = '#fff3c0'; x.fillRect(.38, 0, .36, .012); x.restore(); } x.restore(); x.fillStyle = '#c0622a'; x.beginPath(); x.ellipse(0, 0, .30, .43, 0, 0, TAU); x.fill(); });

export class Slices extends Grove {
  build() {
    const s = this.s; this.slices = true; this.grove = false; this.floor = new Mesh(new PlaneGeometry(70, 40).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: .22, color: '#16300c' })); this.floor.receiveShadow = true; s.add(this.floor); this.fall = new Object3D(); this.warm = new Color('#fff3dc'); this.cold = new Color('#8fd8ff');
    this.goods = new Group(); s.add(this.goods); this.pool = {}; this.more(this.fruits()); this.skins = {}; this.halves = []; this.parts = {}; this.n = 0;
    // Su damlaları: her biri kendi renginde, hızlandıkça uzar.
    this.drops = new InstancedMesh(new SphereGeometry(1, 12, 9), juice(), DROPS); this.drops.frustumCulled = false; this.drops.count = 0; this.drops.setColorAt(0, new Color('#ffffff')); s.add(this.drops); this.wet = []; this.o = new Object3D(); this.c2 = new Color(); this.up = new Vector3(0, 1, 0); this.v = new Vector3(); this.q = new Quaternion(); this.q2 = new Quaternion();
    const M = this.man = new Maskot(); this.rider = new Group(); this.rider.add(M.root); s.add(this.rider); M.root.scale.setScalar(1 / TALL); M.move(POSES.dur); for (const k of ['elma', 'portakal', 'karpuz', 'limon', 'erik', 'bomba', 'buz', 'yıldız', 'ceviz', 'ceviz2', 'balon']) this.good(k, {}); for (const k in HALF) this.part(k, 0); this.ready = false;
  }
  // Yolculuğun ek modelleri: hindistan cevizi, kabuğu çatlamış hâli, balon ve bardak
  more({ add }) {
    const husk = open => { const t = paint(1024, 512, x => { x.fillStyle = '#7a4a24'; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 2600; i++) { const v = hash(i * 1.7), X = hash(i * 3.1) * 1024, Y = hash(i * 5.3) * 512; x.globalAlpha = .25 + v * .4; x.strokeStyle = ['#4a2910', '#a87240', '#c6935c', '#5f3718'][i % 4]; x.lineWidth = 1 + v * 2; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + (v - .5) * 14, Y + 18, X + (hash(i) - .5) * 18, Y + 26 + v * 34); x.stroke(); } x.globalAlpha = 1; if (open) for (const [c, w] of [['#2a1508', 40], ['#fffbea', 24]]) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'miter'; x.beginPath(); for (let i = 0; i <= 32; i++) x.lineTo(i * 32, 256 + (i % 32 ? (hash(i * 2.2) - .5) * 90 : 0)); x.stroke(); } }); return new MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, roughness: .86 }); };
    for (const k of ['ceviz', 'ceviz2']) this.make[k] = g => { add(g, new SphereGeometry(1, 44, 32), husk(k === 'ceviz2')).scale.set(.97, 1, .97); const eye = new MeshStandardMaterial({ color: '#24120a', roughness: .9 }); for (const [x, y] of [[-.2, .1], [.2, .1], [0, -.2]]) { const e = add(g, new SphereGeometry(.11, 14, 10), eye, x, y + .12, .95); e.scale.z = .35; } };
    this.make.balon = g => { const m = gloss('#ffffff', { roughness: .12, clearcoat: 1, transparent: true, opacity: .95 }), P = [[0, -1.16], [.10, -1.10], [.34, -.92], [.72, -.50], [.96, .05], [.92, .55], [.62, .95], [.26, 1.11], [0, 1.14]]; add(g, new LatheGeometry(curve(P), 40), m); add(g, new LatheGeometry(curve([[0, -1.12], [.07, -1.16], [.15, -1.30], [.10, -1.31], [0, -1.24]]), 20), m); };
    // Bardak: 1 birim yüksekliğinde; içindeki suyun rengi kesilen meyvelerden gelir.
    const G = this.glass = new Group(), clear = new MeshPhysicalMaterial({ color: '#eafaff', transparent: true, opacity: .26, roughness: .04, clearcoat: 1, side: DoubleSide, depthWrite: false }); this.liquid = new Mesh(new LatheGeometry([[0, 0], [.255, 0], [.30, 1]].map(p => new Vector2(...p)), 40), new MeshPhysicalMaterial({ roughness: .15, clearcoat: .6, emissive: '#ffffff', emissiveIntensity: .25 })); this.top = new Mesh(new CircleGeometry(1, 40).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ roughness: .2, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: .2 })); this.tint = document.createElement('canvas'); this.tint.width = 4; this.tint.height = 128; const t = new CanvasTexture(this.tint); t.colorSpace = SRGBColorSpace; this.liquid.material.map = this.liquid.material.emissiveMap = t; this.liquid.position.y = .05; G.add(this.liquid, this.top);
    const wall = new Mesh(new LatheGeometry([[0, 0], [.27, 0], [.29, .03], [.385, 1.02], [.395, 1.04], [.375, 1.04], [.35, 1.0], [.27, .06], [0, .06]].map(p => new Vector2(...p)), 44), clear); wall.renderOrder = 3; const rim = new Mesh(new TorusGeometry(.383, .013, 10, 48).rotateX(Math.PI / 2).translate(0, 1.035, 0), gloss('#ffffff', { transparent: true, opacity: .8 })); rim.renderOrder = 4; G.add(wall, rim);
    const D = this.deco = new Group(), straw = new Mesh(new CylinderGeometry(.035, .035, 1.5, 12).rotateZ(-.28).translate(.13, .95, 0), gloss('#ff4f6d')), slice = new Mesh(new CylinderGeometry(.24, .24, .05, 36).rotateX(Math.PI / 2), gloss('#ffb02e')), face = new Mesh(new CircleGeometry(.235, 36).translate(0, 0, .03), new MeshStandardMaterial({ map: citrus('#ff8a12', '#fff1cf', '#ffa01f', '#f27400', '#ffd37a', 10), roughness: .3 })); const o = new Group(); o.add(slice, face); o.position.set(-.36, 1.08, .1); D.add(straw, o); G.add(D); G.visible = false; G.traverse(m => { if (m.isMesh && m !== wall) m.castShadow = true; }); this.s.add(G); this.full = 0;
  }
  drink(glass, U, t, dt) {
    const G = this.glass; G.visible = !!glass; if (!glass) { this.full = 0; return; } const z = -(LAYERS * GAP) + 1.5, d = (DEEP - z) / DEEP, a = this.at(U * .305, this.foot), h = U * .155 / this.k * d, n = glass.juice.length; if (glass.fill < this.full - .2) this.full = 0; this.full += (glass.fill - this.full) * (1 - Math.exp(-dt * 7)); G.position.set(a.x * d, a.y * d, z); G.scale.setScalar(h * (1 + (glass.done ? .08 * Math.abs(Math.sin(t * 8)) : 0))); G.rotation.set(.16, .2, 0);
    if (n !== this.poured) { this.poured = n; const x = this.tint.getContext('2d'), g = x.createLinearGradient(0, 128, 0, 0); if (n) glass.juice.forEach((c, i) => g.addColorStop(n > 1 ? i / (n - 1) : 0, c)); x.fillStyle = n ? g : '#fff'; x.fillRect(0, 0, 4, 128); this.liquid.material.map.needsUpdate = true; if (n) this.top.material.color.set(this.top.material.emissive.set(glass.juice.at(-1))); }
    const f = this.full * .88; this.liquid.visible = this.top.visible = f > .01; this.liquid.scale.y = Math.max(.001, f); this.top.position.y = .05 + f; this.top.rotation.z = .02 * Math.sin(t * 5); this.top.scale.setScalar(.30); this.deco.visible = !!glass.done;
  }
  // Yarım meyve: kesik yüzü +z'ye bakar, kabuğu arkadadır. Boyuna kesilenlerin sapı +y'dedir.
  part(kind, n) {
    const l = this.parts[kind] ||= []; if (l[n]) return l[n]; const g = new Group(); if (l[0]) for (const c of l[0].children) g.add(c.clone()); else {
      const { long, pts, map, bump = 1 } = HALF[kind], P = curve(pts), whole = this.pool[kind][0].model.children[0].material, skin = whole.clone(), wet = gloss('#ffffff', { map: map(P), roughness: .2, clearcoat: 1, clearcoatRoughness: .1 }); wet.bumpMap = wet.emissiveMap = wet.map; wet.bumpScale = bump; wet.emissive.set('#ffffff'); wet.emissiveIntensity = .34;   // aşağı bakan kesik yüz kararmasın
      if (long) { const b = new LatheGeometry(P, 30, Math.PI / 2, Math.PI), u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * .5); this.solid(b, skin, g, 0, 0, 0); const f = new Shape(); P.forEach((p, i) => f[i ? 'lineTo' : 'moveTo'](p.x, p.y)); [...P].reverse().forEach(p => f.lineTo(-p.x, p.y)); const c = new ShapeGeometry(f), w = c.attributes.uv, a = c.attributes.position; for (let i = 0; i < w.count; i++) w.setXY(i, a.getX(i) / 2.2 + .5, a.getY(i) / 2.2 + .5); this.solid(c, wet, g, 0, 0, .002); }
      else { const low = P.filter(p => p.y < 0), e = low.at(-1); low.push(new Vector2(HALF[kind].wide, 0)); const b = new LatheGeometry(low, 44), u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * .5); b.rotateX(Math.PI / 2); this.solid(b, skin, g, 0, 0, 0); this.solid(new CircleGeometry(e ? HALF[kind].wide : 1, 44), wet, g, 0, 0, .002); }
      if (kind === 'erik') this.solid(new SphereGeometry(1, 24, 18), new MeshStandardMaterial({ color: '#8a4a20', roughness: .7 }), g, 0, 0, .02).scale.set(.24, .36, .16);
    } this.goods.add(g); g.visible = false; return l[n] = g;
  }
  // items: { kind, x, y, r, a, giant } ekran noktalarıyla; fresh: yeni kopan yarımlar ve damlalar
  render({ items, fresh, glass = null, W, H, U, cam, joy, sad, cold, slow = 1, man = true, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(W, H, U, null, cam); this.size(W, H); const k = this.k, used = {}; for (const l of Object.values(this.pool)) for (const g of l) g.visible = false; for (const l of Object.values(this.parts)) for (const g of l) g.visible = false;
    this.sun.color.lerp(cold ? this.cold : this.warm, 1 - Math.exp(-dt * 6));
    for (const i of items) {
      const g = this.good(i.kind, used), z = i.giant ? 1.5 : -(i.n % LAYERS) * GAP, d = (DEEP - z) / DEEP, q = this.at(i.x, i.y), m = g.model; g.position.set(q.x * d, q.y * d, z); g.scale.setScalar(i.r * SIZE / k * d);
      // Bombanın kızgın yüzü hep öne bakar, yıldız ile buz kendi çevresinde döner; meyveler takla atar.
      if (i.kind === 'bomba') { g.rotation.set(.1, 0, Math.sin(i.a * 2) * .35); m.rotation.set(0, Math.sin(t * 2) * .2, .25); } else if (i.kind === 'yıldız' || i.kind === 'buz') { g.rotation.set(.2, 0, Math.sin(t * 3 + i.n) * .15); m.rotation.set(0, Math.sin(t * 2.6 + i.n) * .7, 0); } else if (i.kind === 'balon') { m.children[0].material = m.children[1].material = this.skins[i.c] ||= Object.assign(m.children[0].material.clone(), { color: new Color(i.c) }); g.rotation.set(0, 0, -i.a); m.rotation.set(0, .4, 0); } else if (i.giant) { g.rotation.set(.35, 0, -i.a); m.rotation.set(0, t * .5, .35); } else { g.rotation.set(.3 + .5 * Math.sin(i.a * .7), 0, -i.a); m.rotation.set(0, i.a * .9 + i.n, 0); }
      if (g.spark) g.spark.scale.setScalar(.8 + .5 * Math.abs(Math.sin(t * 23)));
    }
    this.cam3 = cam; this.fly(fresh, U, dt, dt * slow); this.cheer(U, joy, sad, man, t, dt); this.drink(man ? glass : null, U, t, dt);
    if (!this.ready) { for (const l of [this.pool, this.parts]) for (const k2 in l) l[k2][0].userData.was = l[k2][0].visible, l[k2][0].visible = true; this.drops.count ||= 1; this.r.compile(this.s, this.cam); for (const l of [this.pool, this.parts]) for (const k2 in l) l[k2][0].visible = l[k2][0].userData.was; this.drops.count = this.wet.length; this.ready = true; }
    this.r.render(this.s, this.cam); return this.r.domElement;
  }
  fly(fresh, U, dt, d) {
    const k = this.k, used = {};
    for (const b of fresh) if (b.half) this.halves.push({ ...b, t: 0, n: this.n++ }); else { if (this.wet.length >= DROPS) this.wet.shift(); this.wet.push({ x: b.x, y: b.y, vx: b.vx, vy: b.vy, r: b.r, c: b.c, t: 0, life: b.life * 1.3, z: 0, vz: (hash(b.x + b.y * 3.1) - .35) * U * .7 }); }
    // Yarımlar: kesik boyunca ayrılır, ıslak yüzünü oyuncuya çevirip düşer.
    this.halves = this.halves.filter(h => (h.t += d) < h.life); for (const h of this.halves) {
      h.vy += U * 1.3 * d; h.x += h.vx * d; h.y += h.vy * d; const n = used[h.kind] = (used[h.kind] || 0) + 1, g = this.part(h.kind, n - 1), e = 1 - Math.exp(-h.t * 9), z = .8 * e + (h.half > 0 ? .5 : 0), far = h.half * h.r * .42 * e, q = this.at(h.x - Math.sin(h.cut) * far, h.y + Math.cos(h.cut) * far), w = (DEEP - z) / DEEP; g.visible = true; g.position.set(q.x * w, q.y * w, z); g.scale.setScalar(h.r * SIZE / k * w * Math.min(1, (h.life - h.t) * 6));
      // Yerel +y kesik boyuncadır; yüz önce kesiğin içine, sonra oyuncuya döner.
      const a = -h.cut - Math.PI / 2; this.q.setFromAxisAngle(AXES.z, a + h.half * (.12 + h.t * .9)); this.q2.setFromAxisAngle(AXES.y, h.half * (Math.PI / 2 - e * 1.15 + h.t * .35)); g.quaternion.copy(this.q).multiply(this.q2);
    }
    this.wet = this.wet.filter(b => (b.t += dt) < b.life); this.wet.forEach((b, i) => {
      b.vy += U * 1.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const o = this.o, z = clamp(b.z / k, -6, 5), w = (DEEP - z) / DEEP, q = this.at(b.x, b.y), v = Math.hypot(b.vx, b.vy) / U, r = b.r * 1.15 / k * w * Math.min(1, (b.life - b.t) * 5), m = 1 + Math.min(.6, v * .6); o.position.set(q.x * w, q.y * w, z); o.quaternion.setFromUnitVectors(this.up, this.v.set(b.vx, -b.vy, 0).normalize()); o.scale.set(r / Math.sqrt(m), r * m, r / Math.sqrt(m)); o.updateMatrix(); this.drops.setMatrixAt(i, o.matrix); this.drops.setColorAt(i, this.c2.set(b.c));
    }); this.drops.count = this.wet.length; this.drops.instanceMatrix.needsUpdate = true; this.drops.instanceColor.needsUpdate = true;
  }
  // Maskot sol altta, meyvelerin arkasında durur; kesince zıplar.
  cheer(U, joy, sad, man, t, dt) {
    this.rider.visible = man; this.floor.visible = man && !this.cam3; const h = U * .27 / this.k, z = -(LAYERS * GAP), d = (DEEP - z) / DEEP, a = this.at(U * .15, this.foot), p = structuredClone(joy ? POSES.sevin : POSES.dur); if (!joy) { p.y += .05 * Math.sin(t * 2.4); if (sad) { p.w = [10, 10]; p.lean = 12; } else { p.w = [20, 130 + 14 * Math.sin(t * 6)]; p.e = [24, 24]; } }
    this.man.move(p, 1 - Math.exp(-dt * 11)); this.rider.scale.setScalar(h * d); this.rider.position.set(a.x * d, a.y * d + (joy ? Math.abs(Math.sin(t * 9)) * .09 * h * d : 0), z); this.rider.rotation.y = .35; this.floor.position.y = a.y * d; const look = joy ? 'sevinc' : sad ? 'saskin' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (look + blink !== this.mood) { this.mood = look + blink; this.man.face(look, blink); }
  }
  sleep() { super.sleep(); this.halves = []; this.wet = []; }
}
const AXES = { y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) }, ROUND = (r, h) => Array.from({ length: 17 }, (_, i) => { const a = -Math.PI / 2 + i / 16 * Math.PI; return [Math.cos(a) * r, Math.sin(a) * h]; });
const HALF = {
  elma: { long: true, map: apple, pts: [[0, -.74], [.14, -.80], [.40, -.84], [.70, -.62], [.93, -.10], [.94, .28], [.76, .68], [.42, .84], [.14, .72], [0, .58]] },
  erik: { long: true, map: plum, pts: [[0, -.92], [.34, -.88], [.72, -.56], [.90, -.04], [.82, .44], [.50, .80], [.16, .82], [0, .74]] },
  portakal: { wide: .97, map: () => citrus('#ff8a12', '#fff1cf', '#ffa01f', '#f27400', '#ffd37a', 10), pts: ROUND(.97, .93), bump: 2 },
  limon: { wide: .76, map: () => citrus('#ffd51e', '#fffbe0', '#ffe65a', '#e9bf17', '#fffbc0', 9), pts: [[0, -1.10], [.10, -1.05], [.17, -.92], [.44, -.72], [.70, -.36], [.76, 0], [.70, .36]], bump: 2 },
  karpuz: { wide: 1.02, map: melon, pts: ROUND(1.02, .96) },
  ceviz: { wide: .98, map: () => face(x => { disc(x, 1.1, '#5a3418'); disc(x, .98, '#8a5a30'); disc(x, .93, '#fffef6'); const g = x.createRadialGradient(-.1, -.12, .1, 0, 0, .66); g.addColorStop(0, '#d9ddd2'); g.addColorStop(.75, '#b9bdb0'); g.addColorStop(1, '#8f9488'); disc(x, .64, g); x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(.05, .22, .42, .2, 0, 0, TAU); x.fill(); grain(x, 300, .92, ['#ffffff', '#e8e4d2'], .008); }), pts: ROUND(.98, .98), bump: 2 },
};
