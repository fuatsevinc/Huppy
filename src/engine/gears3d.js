// Dişli çarklar'ın üç boyutlu atölyesi: ahşap tezgâhta emaye bir makine gövdesi, pirinç yuvalar, gerçek dişleri olan metal çarklar, takımlar ve maskot.
// Kamera tam tepeden bakar: gövdenin üst yüzü (y = 0) düz alanla bire bir örtüşür, dokunma yerleri hep doğrudur. Ölçü birimi iki delik arasıdır (s).
import { CircleGeometry, Color, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, MirroredRepeatWrapping, Object3D, Path, PlaneGeometry, RepeatWrapping, Shape, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden, wood } from './chess3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { paint } from './snake3d.js';
import { CELLS, COLS, NEAR, ROWS, TEETH, machine, spot, swirl } from './gears.js';
const TAU = Math.PI * 2, FLAT = -Math.PI / 2, FOV = 30, PAD = .65, WIDE = COLS + .8, DEEP = (ROWS - 1) * Math.sqrt(3) / 2 + 1.3, BENCH = -.62, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const spring = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
export const PAINTS = ['#2f7fe8', '#ee4f9c', '#4fb83a', '#8d55e6'];
export async function open() { return new Works(); }

// Çark: uçları yuvarlatılmış dişler, beş pencere, ortada mil deliği. Açı 0 iken sağda bir diş vardır.
function wheel(r = .54, deep = .15) {
  const s = new Shape(), at = (a, q) => [Math.cos(a) * r * q, Math.sin(a) * r * q], k = TAU / TEETH; s.moveTo(...at(-.34 * k, .80));
  for (let i = 0; i < TEETH; i++) { const a = i * k; s.lineTo(...at(a - .30 * k, .82)); s.lineTo(...at(a - .175 * k, .95)); s.quadraticCurveTo(...at(a - .15 * k, .985), ...at(a - .09 * k, .985)); s.lineTo(...at(a + .09 * k, .985)); s.quadraticCurveTo(...at(a + .15 * k, .985), ...at(a + .175 * k, .95)); s.lineTo(...at(a + .30 * k, .82)); s.quadraticCurveTo(...at(a + .5 * k, .775), ...at(a + .66 * k, .80)); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, h = new Path(), o = .43, d = .24; h.absarc(0, 0, r * .62, a - o, a + o, false); h.absarc(0, 0, r * .36, a + d, a - d, true); h.closePath(); s.holes.push(h); }
  return new ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelThickness: .022, bevelSize: .016, bevelSegments: 3, curveSegments: 9 }).rotateX(FLAT);
}
// Kesit içten dışa yazılır; yüzler dışa baksın diye ters çevrilir.
const turned = (p, n = 32) => new LatheGeometry(p.map(q => new Vector2(...q)).reverse(), n);
// Somun: altı köşe, ortası delik.
const nut = () => { const s = new Shape(), h = new Path(); for (let i = 0; i < 6; i++) s[i ? 'lineTo' : 'moveTo'](Math.cos(i * TAU / 6) * .15, Math.sin(i * TAU / 6) * .15); s.closePath(); h.absarc(0, 0, .075, 0, TAU, true); s.holes.push(h); return new ExtrudeGeometry(s, { depth: .09, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 2, curveSegments: 12 }).rotateX(FLAT); };
// İki ağızlı anahtar.
function spanner() {
  const jaw = (x, r, q, d) => { const s = new Shape(), g = r * .46; s.absarc(0, 0, r, .5, TAU - .5, false); s.lineTo(g * .5, -g); s.lineTo(-g * .3, -g * .55); s.lineTo(-g * .3, g * .55); s.lineTo(g * .5, g); s.closePath(); return new ExtrudeGeometry(s, { depth: .09, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 20 }).rotateZ(q).translate(x, 0, 0); };
  const b = new RoundedBoxGeometry(1.5, .19, .10, 3, .045).translate(0, 0, .045), A = jaw(.86, .25, .26), B = jaw(-.84, .21, Math.PI + .26); return mergeGeometries([b, A, B]).rotateX(FLAT);
}

export class Works extends Garden {
  constructor() { super(); this.s.remove(this.bot.root); this.dress(); }
  table() { this.bench = new Group(); this.s.add(this.bench); }
  board() { this.gears = true; this.leaves.visible = false; this.cam.fov = FOV; const k = this.sun; k.color.set('#fff0d8'); k.intensity = 3; k.position.set(-9, 19, -8); k.shadow.radius = 3; this.s.environmentIntensity = .8; }
  men() { this.d = new Object3D(); this.c = new Color(); }
  dress() {
    const s = this.s, mesh = (g, m, p = s) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, inst = (g, m, n, p) => { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; p.add(o); return o; };
    const map = paint(1024, 1024, x => { for (let i = 0; i < 5; i++) { wood(x, 0, i * 205, 1024, 205, i % 2 ? ['#b98350', '#6d4222', '#e2b77e'] : ['#ad7644', '#61391b', '#d8a96c'], i * 23 + 4); x.fillStyle = '#2b150799'; x.fillRect(0, i * 205, 1024, 4); x.fillStyle = '#ffe9c040'; x.fillRect(0, i * 205 + 4, 1024, 3); } }); map.wrapS = MirroredRepeatWrapping; map.wrapT = RepeatWrapping; map.repeat.set(8, 8); map.anisotropy = 4;
    const top = mesh(new PlaneGeometry(64, 64).rotateX(FLAT), new MeshPhysicalMaterial({ map, roughness: .55, clearcoat: .3, clearcoatRoughness: .4 }), this.bench); top.position.y = BENCH; top.castShadow = false;
    // Gövde: emaye yüzde, hangi yuvaların birbirine değdiğini gösteren ince oluklar vardır.
    const B = this.body = new Group(); s.add(B); const K = 1024 / WIDE, face = paint(1024, Math.round(DEEP * K), x => {
      const h = DEEP * K, g = x.createLinearGradient(0, 0, 1024, h); g.addColorStop(0, '#17857f'); g.addColorStop(1, '#0c5560'); x.fillStyle = g; x.fillRect(0, 0, 1024, h); for (let i = 0; i < 1400; i++) { x.fillStyle = hash(i) > .5 ? '#ffffff07' : '#00000010'; x.fillRect(hash(i + 9) * 1024, hash(i + 31) * h, 30 + hash(i + 3) * 160, 1.2); }
      const P = i => { const p = spot(i); return [(p.x + PAD) * K, (p.y + PAD) * K]; }; for (const [c, w, o] of [['#04282e', 8, 0], ['#5fd0c4', 2.5, 4]]) { x.strokeStyle = c; x.lineWidth = w; x.globalAlpha = .5; x.beginPath(); for (let a = 0; a < CELLS; a++) for (const b of NEAR[a]) if (b > a) { const p = P(a), q = P(b); x.moveTo(p[0] + o, p[1] + o); x.lineTo(q[0] + o, q[1] + o); } x.stroke(); } x.globalAlpha = 1;
    });
    this.enamel = new MeshPhysicalMaterial({ map: face, roughness: .38, metalness: .1, clearcoat: .7, clearcoatRoughness: .2, transparent: true }); this.shell = new MeshPhysicalMaterial({ color: '#0d5a62', roughness: .4, clearcoat: .6, transparent: true });
    this.brass = new MeshPhysicalMaterial({ color: '#d99a35', metalness: .85, roughness: .28, clearcoat: .3 }); this.steel = new MeshStandardMaterial({ color: '#c9d2dc', metalness: .85, roughness: .3 });
    this.block = mesh(new RoundedBoxGeometry(WIDE + .1, .58, DEEP + .1, 4, .2), this.shell, B); this.block.position.set(WIDE / 2, -.32, DEEP / 2); const plate = mesh(new PlaneGeometry(WIDE - .22, DEEP - .22).rotateX(FLAT), this.enamel, B); plate.position.set(WIDE / 2, -.015, DEEP / 2); plate.castShadow = false; const uv = plate.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + (uv.getX(i) - .5) * (WIDE - .22) / WIDE, .5 + (uv.getY(i) - .5) * (DEEP - .22) / DEEP);
    for (const [x, z, w, h] of [[WIDE / 2, .02, WIDE, .12], [WIDE / 2, DEEP - .02, WIDE, .12], [.02, DEEP / 2, .12, DEEP], [WIDE - .02, DEEP / 2, .12, DEEP]]) mesh(new RoundedBoxGeometry(w, .16, h, 3, .05), this.brass, B).position.set(x, .01, z);
    const screw = turned([[.001, .09], [.05, .085], [.085, .05], [.10, 0]], 20), cut = new RoundedBoxGeometry(.15, .02, .03, 1, .004), dark = new MeshStandardMaterial({ color: '#2a2320', roughness: .7 }); [[.17, .17], [WIDE - .17, .17], [.17, DEEP - .17], [WIDE - .17, DEEP - .17]].forEach(([x, z], i) => { const o = mesh(screw, this.steel, B); o.position.set(x, .07, z); o.scale.setScalar(.85); const q = mesh(cut, dark, B); q.castShadow = false; q.position.set(x, .143, z); q.rotation.y = i * 1.3 + .4; });
    // Yuvalar: pirinç bilezik, karanlık delik.
    this.rings = inst(turned([[.125, 0], [.125, .05], [.145, .07], [.19, .07], [.215, .045], [.225, 0]], 30), this.brass, CELLS, B); this.wells = inst(new CircleGeometry(.13, 26).rotateX(FLAT), new MeshBasicMaterial({ color: '#03191d' }), CELLS, B); this.wells.castShadow = false;
    // Çarklar ve ortalarındaki göbekler
    const metal = new MeshPhysicalMaterial({ metalness: .45, roughness: .34, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: .72 }); this.cogs = inst(wheel(), metal, CELLS + 6, B); this.hubs = inst(mergeGeometries([turned([[.001, .10], [.055, .095], [.07, .07], [.075, 0]], 24).translate(0, .06, 0).toNonIndexed(), turned([[.09, .06], [.14, .055], [.16, .03], [.165, 0]], 28).toNonIndexed(), turned([[.075, .06], [.09, .06]], 24).toNonIndexed()]), this.steel, CELLS + 6, B);
    // Motorun ve altın çarkların kapağı: yönü gösteren ok kapağın üstündedir ve dönmez.
    const cap = (bg, fg, d, bolt) => { const m = paint(256, 256, x => { x.fillStyle = bg; x.fillRect(0, 0, 256, 256); swirl(x, 128, 128, bolt ? 84 : 76, d, fg, bolt ? 19 : 21); if (bolt) { x.beginPath(); for (const [a, b] of [[.03, -.13], [-.08, .02], [0, .02], [-.03, .13], [.08, -.03], [0, -.03]]) x.lineTo(128 + a * 370, 128 + b * 370); x.closePath(); x.fillStyle = '#fff'; x.fill(); } }); m.anisotropy = 4; return new MeshPhysicalMaterial({ map: m, roughness: .35, clearcoat: .8, clearcoatRoughness: .15 }); };
    this.skins = {}; for (const d of [1, -1]) for (const [k, bg, fg] of [['wait', '#ffffff', '#3a2a6e'], ['good', '#22a94c', '#ffffff'], ['bad', '#ee3b34', '#ffffff']]) this.skins[k + d] = cap(bg, fg, d); this.skins.motor = cap('#33246a', '#ffcb2e', 1, true);
    const lid = new CircleGeometry(.31, 48).rotateX(FLAT), edge = turned([[.31, .06], [.325, .075], [.35, .065], [.36, 0]], 44); this.lids = [0, 1, 2].map(i => { const g = new Group(), o = mesh(lid, this.skins.wait1, g); o.position.y = .062; mesh(edge, i ? this.brass : this.steel, g); B.add(g); return { g, o }; });
    this.glow = mesh(new TorusGeometry(.40, .06, 14, 48).rotateX(FLAT), new MeshBasicMaterial({ color: '#ffe14d', transparent: true, toneMapped: false }), B); this.glow.castShadow = false;
    // Tezgâhtaki takımlar
    const P = this.props = new Group(); this.bench.add(P); this.spanner = mesh(spanner(), this.steel, P); this.driver = new Group(); P.add(this.driver); const grip = mesh(turned([[.001, .35], [.08, .34], [.14, .22], [.15, .05], [.13, -.12], [.15, -.30], [.11, -.40], [.001, -.42]], 26).rotateZ(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#e8452e', roughness: .3, clearcoat: .8 }), this.driver); grip.position.y = .15; const rod = mesh(new CylinderGeometry(.038, .038, .85, 14).rotateZ(Math.PI / 2), this.steel, this.driver); rod.position.set(.75, .15, 0); const tip = mesh(new RoundedBoxGeometry(.13, .03, .10, 1, .01), this.steel, this.driver); tip.position.set(1.2, .15, 0);
    this.spare = inst(wheel(), metal, 4, P); this.nuts = inst(nut(), this.steel, 14, P);
    this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root); s.add(this.lean); this.man.move(POSES.dur); this.gone = []; this.had = new Map();
  }
  at(X, Y) { return { x: (X - this.W / 2) / this.P.s, z: (Y - this.H / 2) / this.P.s }; }
  put(o, x, y, z, k, ry = 0, rx = 0) { const d = this.d; d.position.set(x, y, z); d.rotation.set(rx, ry, 0); d.scale.setScalar(k); d.updateMatrix(); o.setMatrixAt(o.count++, d.matrix); }
  // Yüksekteki bir noktanın ekrandaki yeri ve orada bir birimin boyu.
  see(c, y) { const p = spot(c), k = this.far / (this.far - y), b = this.body.position; return { x: this.W / 2 + (b.x + p.x + PAD) * this.P.s * k, y: this.H / 2 + (b.z + p.y + PAD) * this.P.s * k, k }; }
  place(P, W, H, cam) {
    const key = [W, H, P.x, P.y, P.s, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, D = this.far = H / P.s / 2 / Math.tan(FOV * Math.PI / 360); c.aspect = W / H; c.near = Math.max(.5, D - 8); c.far = D + 12; c.position.set(0, D, 0); c.rotation.set(FLAT, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const q = this.sun.shadow.camera, half = Math.max(W, H) / P.s / 2 + 1; q.left = q.bottom = -half; q.right = q.top = half; q.near = 2; q.far = 60; q.updateProjectionMatrix();
    const a = this.at(P.x, P.y); this.body.position.set(a.x, 0, a.z); this.bench.visible = !cam; this.enamel.opacity = cam ? .5 : 1; this.shell.opacity = cam ? .15 : 1; this.enamel.depthWrite = this.shell.depthWrite = !cam;
    // Takımlar gövdenin yanındaki boş yere konur: geniş ekranda sola, dik ekranda alta.
    const X = W / P.s / 2, Z = H / P.s / 2, side = a.x + X, low = Z - (a.z + DEEP), wide = side > low, room = wide ? side : low, stand = !wide && !P.robot && !cam && low > 2.1, k = wide ? clamp(side / 1.7, .5, .84) : stand ? clamp(X / 3.4, .6, .85) : Math.min(clamp(low / 1.5, .5, 1), X / 3.3); this.props.visible = room > .55; this.spare.count = this.nuts.count = 0;
    const T = (o, x, z, r) => { o.position.set(x, BENCH + .03, z); o.rotation.y = r; o.scale.setScalar(k); }, G = (x, z, q, r) => this.put(this.spare, x, BENCH + .02, z, k * q, r);
    if (wide) { const x = -X + side * .47, z = a.z + .35; T(this.spanner, x, z + 1.12 * k, 1.4); T(this.driver, x - .10 * k, z + 3.85 * k, 1.42); G(x, z + 5.0 * k, .95, .3); }
    else if (stand) { const z = a.z + DEEP; T(this.spanner, X * .42, z + low * .22, .12); T(this.driver, X * .06, z + low * .50, -.12); G(X * .16, z + low * .78, 1, .3); }
    else { const z = a.z + DEEP + low * .45; G(-2.6 * k, z, 1, .3); T(this.spanner, -.85 * k, z, .12); T(this.driver, .85 * k, z + .05, -.1); G(2.75 * k, z, .8, .8); }
    ['#e8b23a', '#d9784a'].forEach((v, i) => this.spare.setColorAt(i, this.c.set(v))); this.spare.instanceColor.needsUpdate = this.spare.instanceMatrix.needsUpdate = true;
    const b = P.robot || (stand ? { x: W * .27, y: P.y + P.h + low * P.s * .50, z: low * P.s * .86 } : null), S = P.stars; for (let i = 0; i < 60 && this.nuts.count < 14; i++) { const x = (hash(i * 3.1 + 2) * 2 - 1) * X * .96, z = (hash(i * 1.7 + 5) * 2 - 1) * Z * .94, near = x > a.x - .35 && x < a.x + WIDE + .35 && z > a.z - .35 && z < a.z + DEEP + .35, p = b && this.at(b.x, b.y); if (near || z < -Z * .62 || Math.abs(x - this.at(S.x, 0).x) < S.r / P.s * 4.6 && Math.abs(z - this.at(0, S.y).z) < S.r / P.s * 2 || p && Math.hypot(x - p.x, z - p.z) < b.z / P.s * .62 || (wide ? x < a.x : stand || z > a.z + DEEP)) continue; this.put(this.nuts, x, BENCH + .02, z, .8 + hash(i) * .5, hash(i + 4) * 3); } this.nuts.instanceMatrix.needsUpdate = true;
    this.lean.visible = !!b; if (b) { const p = this.at(b.x, b.y + b.z * .46); this.home = { x: p.x, z: p.z, k: b.z / P.s / TALL * .98 }; }
  }
  render({ Q, P, W, H, t, dt, hint, cam }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(P, W, H, cam); this.size(W, H);
    const L = Q.level, M = machine(L, Q.placed), won = Q.phase === 'won', all = [this.rings, this.wells, this.cogs, this.hubs]; for (const o of all) o.count = 0;
    if (this.level !== L) { this.level = L; this.gone = []; this.had.clear(); }
    for (const c of L.pegs) { const p = spot(c); this.put(this.rings, p.x + PAD, -.01, p.y + PAD, 1); this.put(this.wells, p.x + PAD, -.005, p.y + PAD, 1); }
    const angle = c => { const d = M.sign.get(c) || 0; return d * Q.spin + (d < 0 ? Math.PI / TEETH : 0); }, cog = (c, color, y = 0, k = 1, a = angle(c), hub = true) => { const p = spot(c), j = M.jam && M.sign.get(c) ? Math.sin(t * 45 + c) * .02 : 0; this.put(this.cogs, p.x + PAD + j, .10 + y, p.y + PAD, k, -a); this.cogs.setColorAt(this.cogs.count - 1, this.c.set(M.clash.has(c) ? '#ff2f26' : color)); if (hub) this.put(this.hubs, p.x + PAD + j, .26 + y, p.y + PAD, k, -a); return j; };
    // Takılan çark yukarıdan iner, çıkarılan havalanıp küçülür.
    for (const [c, a] of this.had) if (!Q.placed.includes(c)) { this.gone.push({ c, a, t: 0 }); this.had.delete(c); } for (const c of Q.placed) { const k = Q.pop[c] ?? 1, a = angle(c); this.had.set(c, a); cog(c, PAINTS[c % 4], (1 - k) * (1 - k) * 1.3, .6 + .4 * spring(k)); }
    this.gone = this.gone.filter(g => (g.t += dt * 4) < 1); for (const g of this.gone) cog(g.c, PAINTS[g.c % 4], g.t * 1.4, 1 - g.t * g.t, g.a);
    const list = [{ c: L.motor, skin: 'motor', color: '#e8762a' }, ...L.goals.map(o => { const d = M.sign.get(o.c), ok = !M.jam && d === o.dir; return { c: o.c, ok, skin: (ok ? 'good' : !M.jam && d ? 'bad' : 'wait') + o.dir, color: '#f2b01e' }; })];
    this.lids.forEach(({ g, o }, i) => { const q = list[i]; g.visible = !!q; if (!q) return; const p = spot(q.c), j = cog(q.c, q.color, 0, 1, undefined, false), hop = won && q.ok ? 1 + .07 * Math.sin(t * 9) : 1; o.material = this.skins[q.skin]; g.position.set(p.x + PAD + j, .275, p.y + PAD); g.scale.setScalar(hop); });
    this.glow.visible = hint >= 0; if (hint >= 0) { const p = spot(hint), on = Q.placed.includes(hint); this.glow.position.set(p.x + PAD, on ? .34 : .04, p.y + PAD); this.glow.scale.setScalar((on ? 1.02 : .86) + .06 * Math.sin(t * 6)); this.glow.material.opacity = .92 + .08 * Math.sin(t * 6); }
    for (const o of all) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    if (this.lean.visible) this.cheer(won, M.jam, hint >= 0, t, dt); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Maskot tepeden bakışta geriye yaslanır, yüzü oyuncuya bakar.
  cheer(joy, jam, tip, t, dt) {
    const M = this.man, a = this.home, p = structuredClone(joy ? POSES.sevin : POSES.dur), y = joy ? Math.abs(Math.sin(t * 6.5)) * .06 * a.k * TALL : 0; if (!joy) { p.y += .05 * Math.sin(t * 2.4); p.lean = 3 + 2 * Math.sin(t * 2.4); if (jam) p.w = [128, 128]; else if (tip) { p.w[0] = 60; p.e[0] = 100; } } M.move(p, 1 - Math.exp(-dt * 12)); M.root.scale.setScalar(a.k); this.lean.position.set(a.x, BENCH, a.z - y); this.lean.rotation.set(-1.12, .12 * Math.sin(t * .7), 0);
    const mind = jam ? 'saskin' : joy ? 'mutlu' : tip ? 'dusun' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (mind + blink !== this.mood) { this.mood = mind + blink; M.face(mind, blink); }
  }
  sleep() { this.key = null; }
}
