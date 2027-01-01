// Civciv Onlusu'nun üç boyutlu kümesi: çimenlikte ahşap tepsi, saman yuvalar, renkli yumurtalar, örülü ip, çatlayan kabuklar ve maskota koşan civcivler.
// Çimen, çiçek, kelebek ve maskot Çiçekten Resim'in bahçesinden (posy3d.js) gelir. Kamera tam tepeden bakar: y = 0 düzlemi düz alanla bire bir örtüşür, dokunma yerleri hep doğrudur. 1 birim bir gözün enidir.
import { ConeGeometry, CylinderGeometry, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, DoubleSide } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TALL } from './maskot3d.js';
import { Bed, spring, tint } from './posy3d.js';
import { image, paint } from './snake3d.js';
import { LIFE, TINT } from './chick.js';
const TAU = Math.PI * 2, FLAT = -Math.PI / 2, LIE = -1.36, FOV = 30, EGGS = 54, MAX = 60, BEADS = 420, GROUND = -.55, INK = '#2a1838', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, rgb = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255].map(q => (q / 255) ** 2.2); };
export async function open(root) { return new Coop([await image(root + 'cit/cimen.webp?v=1')]); }
const dye = (g, c, f = () => 1) => { const q = rgb(c); return tint(g, (x, y, z) => { const k = f(x, y, z); return q.map(v => v * k); }); };
// Yumurtanın yarıçapı: altı dolgun, üstü sivri. y -.40 ile .46 arasındadır.
const wide = y => { const u = (y + .40) / .86; return .375 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * (1.13 - .30 * u); };
function shell(a, b, teeth = 0) {
  const n = 18, g = new LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const y = a + (b - a) * (1 - Math.cos(Math.PI * i / n)) / 2; return new Vector2(Math.max(.0005, wide(y)), y); }), 30), P = g.attributes.position, V = g.attributes.uv;
  if (teeth) for (let i = 0; i < P.count; i++) { const y = P.getY(i), e = teeth > 0 ? a : b; if (Math.abs(y - e) < .004) { const q = .05 * (Math.abs((Math.atan2(P.getZ(i), P.getX(i)) / TAU * 11 + 20) % 1 * 2 - 1) * 2 - 1), r = wide(y + q) / wide(y); P.setXYZ(i, P.getX(i) * r, y + q, P.getZ(i) * r); } }
  for (let i = 0; i < P.count; i++) V.setXY(i, P.getX(i) / .86 + .5, (P.getY(i) + .40) / .86); g.computeVertexNormals(); return g;
}
// Kabuk: sayının kendi rengi, benekler, ortada büyük sayı; küçük sayılarda altında o kadar nokta.
const skin = v => { const t = paint(256, 256, x => {
  x.fillStyle = TINT[v - 1]; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { x.fillStyle = i % 3 ? '#ffffff66' : '#5a2a1040'; x.beginPath(); x.ellipse(hash(i + v * 91) * 256, hash(i + v * 53 + 300) * 256, 1.5 + hash(i) * 4, 1.5 + hash(i + 9) * 3, 0, 0, TAU); x.fill(); }
  const y = v < 5 ? 138 : 150; x.font = '800 138px Rubik,system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#ffffffd0'; x.lineWidth = 20; x.strokeText(v, 128, y); x.fillStyle = INK; x.fillText(v, 128, y); if (v < 5) for (let i = 0; i < v; i++) { x.beginPath(); x.arc(128 + (i - (v - 1) / 2) * 25, 211, 8.5, 0, TAU); x.fill(); } }); t.anisotropy = 8; return t; };
// Göz göz saman yuva: iç içe geçmiş kıvrık saplar.
function nest() { const L = []; for (let i = 0; i < 30; i++) { const r = .34 + hash(i) * .11, a = .7 + hash(i + 40) * .9; L.push(dye(new TorusGeometry(r, .011 + hash(i + 8) * .008, 4, 7, a).rotateX(TAU / 4).rotateZ((hash(i + 3) - .5) * .34).rotateY(hash(i + 5) * TAU).translate((hash(i + 11) - .5) * .05, .05 + hash(i + 2) * .09, (hash(i + 12) - .5) * .05), ['#e9b94e', '#f6d67e', '#c98f2c', '#fbe7a4'][i % 4])); } return mergeGeometries(L); }
// Civciv: tüylü gövde ve baş, kanatlar, gaga, gözler, ayaklar. Yüzü +z'ye bakar, boyu yaklaşık .8.
function chick() {
  const fluff = (r, X, Y, Z, sy = 1) => { const g = new SphereGeometry(r, 26, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i) / r, b = P.getY(i) / r, c = P.getZ(i) / r, k = 1 + .012 * Math.sin(a * 31 + b * 17) * Math.cos(c * 29 - b * 19); P.setXYZ(i, a * r * k, b * r * k * sy, c * r * k); } g.computeVertexNormals(); return dye(g.translate(X, Y, Z), '#ffd427', (x, y) => .86 + .28 * clamp(y / .7, 0, 1)); }, L = [fluff(.27, 0, .29, 0, .94), fluff(.205, 0, .58, .04)];
  for (const s of [-1, 1]) { L.push(dye(new SphereGeometry(.13, 14, 10).scale(.42, 1, .8).rotateZ(s * .5).translate(s * .265, .32, .02), '#ffb916'), dye(new SphereGeometry(.036, 12, 8).translate(s * .085, .61, .222), '#150d22'), dye(new SphereGeometry(.013, 8, 6).translate(s * .085 + .012, .625, .253), '#ffffff'), dye(new SphereGeometry(.035, 10, 6).scale(1, .7, .4).translate(s * .135, .545, .195), '#ff9a7a'), dye(new CylinderGeometry(.016, .016, .09, 6).translate(s * .09, .03, .02), '#f07a14')); for (const a of [-.5, 0, .5]) L.push(dye(new CylinderGeometry(.013, .009, .09, 5).rotateX(TAU / 4).translate(0, 0, .045).rotateY(a).translate(s * .09, -.01, .02), '#f07a14')); }
  L.push(dye(new ConeGeometry(.055, .11, 10).rotateX(TAU / 4).scale(1, .75, 1).translate(0, .555, .275), '#ff8417')); for (let i = 0; i < 110; i++) { const b = i < 64, a = i * 2.39996, y = b ? .9 - 1.7 * i / 64 : .95 - 1.5 * (i - 64) / 46, q = Math.sqrt(1 - y * y), r = b ? .265 : .2; if (!b && Math.sin(a) > .35 && y < .5) continue; L.push(dye(new ConeGeometry(.017, .075, 4).rotateX(TAU / 4 - Math.asin(y)).rotateY(TAU / 4 - a).translate(Math.cos(a) * q * r, (b ? .29 : .58) + y * r * .97, Math.sin(a) * q * r + (b ? 0 : .04)), i % 3 ? '#ffdc4a' : '#ffe98a')); } for (let i = 0; i < 3; i++) L.push(dye(new ConeGeometry(.022, .11, 6).rotateZ((i - 1) * .5).translate((i - 1) * -.03, .80, .03), '#ffdf52')); return mergeGeometries(L);
}
const straw = () => paint(512, 512, x => { x.fillStyle = '#b98332'; x.fillRect(0, 0, 512, 512); x.lineCap = 'round'; for (let i = 0; i < 1500; i++) { const a = hash(i + 7) * TAU, l = 14 + hash(i) * 44, X = hash(i + 100) * 512, Y = hash(i + 2100) * 512; x.strokeStyle = ['#f0c763', '#d9a440', '#fbe39a', '#a8722a', '#e7b652'][i % 5]; x.lineWidth = 1.4 + hash(i + 4) * 2.4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); } });

export class Coop extends Bed {
  board() { super.board(); this.posy = false; this.nest = true; }
  dress(pics) {
    super.dress(pics); for (const o of [this.tiles, this.heads, this.hearts, this.green, this.stones, this.grow]) o.visible = false; const s = this.s, inst = (g, m, n) => { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; s.add(o); return o; }, coat = { roughness: .36, clearcoat: .55, clearcoatRoughness: .25 };
    const whole = shell(-.40, .46); this.eggs = TINT.map((_, i) => inst(whole, new MeshPhysicalMaterial({ map: skin(i + 1), ...coat }), EGGS)); const half = new MeshPhysicalMaterial({ ...coat, side: DoubleSide }); this.caps = [inst(shell(.05, .46, 1), half, MAX), inst(shell(-.40, .05, -1), half, MAX)];
    this.cups = inst(nest(), new MeshStandardMaterial({ vertexColors: true, roughness: .8 }), EGGS); this.cups.castShadow = false; this.hay = new MeshStandardMaterial({ map: straw(), roughness: .95 }); this.chicks = inst(chick(), new MeshPhysicalMaterial({ vertexColors: true, roughness: .8, sheen: 1, sheenRoughness: .45, sheenColor: '#fff0a0' }), MAX);
    this.rope = inst(new SphereGeometry(.072, 9, 6).scale(1, .8, .62), new MeshStandardMaterial({ roughness: .7, color: '#fff6e0', emissive: '#10c83c', emissiveIntensity: 0 }), BEADS);
  }
  place(P, W, H) {
    const key = [W, H, P.x, P.y, P.s, P.c, P.cam, !!P.bot].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, D = H / P.s / 2 / Math.tan(FOV * Math.PI / 360); c.aspect = W / H; c.near = Math.max(.5, D - 8); c.far = D + 12; c.position.set(0, D, 0); c.rotation.set(FLAT, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const { s } = P, q = this.sun.shadow.camera, X = W / s / 2, Z = H / s / 2, half = Math.max(X, Z) + 1; q.left = q.bottom = -half; q.right = q.top = half; q.near = 2; q.far = 60; q.updateProjectionMatrix();
    for (const o of [...this.box.children]) { o.geometry.dispose(); o.removeFromParent(); } const a = this.at(P.x, P.y), w = P.w / s, h = P.h / s, add = (g, m, x, y, z) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; this.box.add(o); return o; };
    add(new RoundedBoxGeometry(w, .4, h, 3, .1), this.deck, a.x + w / 2, -.34, a.z + h / 2); const bed = new PlaneGeometry(w - .2, h - .2).rotateX(FLAT), uv = bed.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 3.4, uv.getY(i) * h / 3.4); this.hay.map.wrapS = this.hay.map.wrapT = 1000; add(bed, this.hay, a.x + w / 2, -.13, a.z + h / 2).castShadow = false;
    for (const e of [.09, h - .09]) add(new RoundedBoxGeometry(w, .34, .2, 3, .07), this.rimed, a.x + w / 2, 0, a.z + e); for (const e of [.09, w - .09]) add(new RoundedBoxGeometry(.2, .34, h, 3, .07), this.rimed, a.x + e, 0, a.z + h / 2);
    const g = this.at(P.gx, P.gy); this.cups.count = 0; for (let i = 0; i < P.c * P.r; i++) this.put(this.cups, g.x + i % P.c + .5, -.13, g.z + (i / P.c | 0) + .5, 1.02, hash(i) * TAU); this.cups.instanceMatrix.needsUpdate = true;
    // Çimenlik: tepsinin dışına otlar ve yaban çiçekleri serpilir.
    this.yard.visible = !P.cam; this.tufts.count = this.wild.count = this.wildH.count = 0; const clear = (x, z, m) => x < a.x - m || x > a.x + w + m || z < a.z - m || z > a.z + h + m, k = clamp(Math.max(X, Z) / 7, .7, 1.5), tone = ['#ffffff', '#ffd6ec', '#fff0a0', '#d8c4ff', '#ffb0a0'];
    for (let i = 0; i < 260 && this.tufts.count < 110; i++) { const x = (hash(i * 1.7) * 2 - 1) * X * 1.05, z = (hash(i * 2.9 + 4) * 2 - 1) * Z * 1.05; if (clear(x, z, .5)) this.put(this.tufts, x, GROUND, z, k * (.7 + hash(i) * .5), hash(i + 3) * TAU); }
    for (let i = 0; i < 300 && this.wild.count < 50; i++) { const x = (hash(i * 3.1 + 8) * 2 - 1) * X, z = (hash(i * 1.3 + 2) * 2 - 1) * Z; if (!clear(x, z, .4)) continue; const q = k * (.4 + hash(i + 7) * .4); this.wild.setColorAt(this.wild.count, this.c.set(tone[hash(i + 5) * 5 | 0])); this.put(this.wild, x, -.5, z, q, hash(i) * TAU); this.put(this.wildH, x, -.5, z, q); } for (const o of [this.tufts, this.wild, this.wildH]) o.instanceMatrix.needsUpdate = true; if (this.wild.instanceColor) this.wild.instanceColor.needsUpdate = true;
    this.lean.visible = !!P.bot; if (P.bot) { const p = this.at(P.bot.x, P.bot.y); this.home = { x: p.x, z: p.z - P.bot.k / s * .04, k: P.bot.k / s / TALL * .92 }; }
  }
  // İp: dikdörtgenin çevresine dizilen eğik boncuklar, örülü halat gibi görünür.
  cord(q, g, gold, t) {
    const o = this.rope; o.material.color.set(gold ? '#22d455' : '#fff6e0'); o.material.emissiveIntensity = gold ? .35 + .2 * Math.sin(t * 10) : 0; const r = .2, e = .0, x0 = g.x + q.x + e, z0 = g.z + q.y + e, w = q.w - e * 2, h = q.h - e * 2, arc = TAU / 4 * r, L = [w - 2 * r, arc, h - 2 * r, arc, w - 2 * r, arc, h - 2 * r, arc], all = L.reduce((a, b) => a + b), n = Math.min(BEADS, Math.round(all / .078)), at = d => { let i = 0; while (i < 7 && d > L[i]) d -= L[i++]; const C = [[x0 + w - r, z0 + r], [x0 + w - r, z0 + h - r], [x0 + r, z0 + h - r], [x0 + r, z0 + r]]; if (i % 2) { const k = i >> 1, a = -TAU / 4 + k * TAU / 4 + d / r; return [C[k][0] + Math.cos(a) * r, C[k][1] + Math.sin(a) * r, a + TAU / 4]; } return [[x0 + r + d, z0, 0], [x0 + w, z0 + r + d, TAU / 4], [x0 + w - r - d, z0 + h, TAU / 2], [x0, z0 + h - r - d, -TAU / 4]][i / 2]; };
    for (let i = 0; i < n; i++) { const [x, z, a] = at(all * i / n + (gold ? t * .5 % .078 : 0)); this.put(o, x, .46, z, 1.25, -a + .75); }
  }
  render({ Q, P, W, H, t, rope, gold, eggs, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(P, W, H); this.size(W, H); const L = [...this.eggs, ...this.caps, this.chicks, this.rope], g = this.at(P.gx, P.gy), come = Q.phase === 'gel', end = Q.phase === 'son' ? Q.end : -1; for (const o of L) o.count = 0;
    for (const e of eggs) {
      const in_ = rope?.cells.includes(e.i), tip = Q.tip?.includes(e.i), bad = Q.bad > 0 && Q.last?.includes(e.i) ? Math.sin(Q.bad * 45) * .07 * Q.bad : 0, u = come ? clamp(Q.age * 2.4 - (e.x + e.y) * .09, 0, 1) : 1, k = spring(u); if (u <= 0) continue;
      this.put(this.eggs[e.v - 1], g.x + e.x + .5 + bad, .16 + (1 - u) * 1.6 + e.up * .6 + (in_ ? .12 + .03 * Math.sin(t * 9 + e.i) : 0), g.z + e.y + .5, (in_ ? 1.06 : tip ? 1.02 + .07 * Math.sin(t * 7) : 1) * k, .05 * Math.sin(t * 1.5 + e.id * 1.9) + bad, LIE);
    }
    const home = this.at(P.home.x, P.home.y); for (const f of Q.fly) {
      const x = g.x + f.x + .5, z = g.z + f.y + .5; if (this.chicks.count >= MAX) break;
      if (f.t < .4) { this.put(this.eggs[f.v - 1], x + Math.sin(f.t * 62 + f.n) * .035, .18, z, 1.03, Math.sin(f.t * 50) * .08, LIE); continue; }
      // Kabuk ikiye ayrılır: üstü savrulur, altı yerinde kalıp küçülür.
      const u = f.t - .4, k = clamp(1.5 - u * 1.5, 0, 1); this.c.set(TINT[f.v - 1]); if (k > .01) { const d = f.n % 2 ? 1 : -1; for (const [o, X, Y, Z, rx, ry] of [[0, x + d * u * .9, .2 + Math.sin(Math.min(1, u * 1.4) * Math.PI) * 1.1, z - .1 - u * .7, LIE - u * 5, u * 4 * d], [1, x, .30, z + .04, LIE, 0]]) { this.caps[o].setColorAt(this.caps[o].count, this.c); this.put(this.caps[o], X, Y, Z, k, ry, rx); } }
      const pop = spring(clamp(u * 3.4, 0, 1)), run = clamp((f.t - 1.05 - f.n % 4 * .05) / (LIFE - 1.25), 0, 1), m = run * run * (3 - 2 * run), side = (f.n % 5 - 2) * .22, X = x + (home.x + side - x) * m, Z = z + .22 + (home.z - z - .22) * m, hop = run > 0 && run < 1 ? Math.abs(Math.sin(f.t * 15 + f.n)) * .22 : Math.abs(Math.sin(u * 9)) * .12 * (1 - run), turn = run > 0 ? clamp((home.x - x) * .25, -.8, .8) : Math.sin(u * 8) * .25, big = clamp(70 / P.s, 1, 1.25);
      if (pop > .01) this.put(this.chicks, X, .22 + hop, Z - hop * .4 - .1 * (1 - m), pop * big * (1 - .999 * clamp((run - .93) / .07, 0, 1)), turn, -1.12);
    }
    if (rope) this.cord(rope.q, g, gold, t); else if (Q.glow < .35 && Q.lit) this.cord(Q.lit, g, true, t);
    for (const o of L) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    this.flutter(Math.min(P.c, P.r), { x: -Math.min(P.c, P.r) / 2, z: -Math.min(P.c, P.r) / 2 }, P, W, H, t, end); if (this.lean.visible) this.cheer({ joy: Q.joy, bad: Q.bad, hint: Q.from !== null }, t, dt); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
