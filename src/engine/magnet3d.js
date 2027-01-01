// Mıknatıs labirenti'nin üç boyutlu masası: ceviz çerçeveli ahşap labirent, lake duvarlar, yuvarlanan çelik top, nal mıknatıslar ve robotun minderi.
// Kamera tam tepeden bakar: labirentin tabanı (y = 0) düz alanla bire bir örtüşür, parmağın yeri hep doğrudur. Ölçü birimi bir karenin kenarıdır.
import { BoxGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, MirroredRepeatWrapping, Object3D, Path, PlaneGeometry, Quaternion, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Garden, WALNUT, wood } from './chess3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
import { paint } from './snake3d.js';
import { BALL, WALL } from './magnet.js';
const TAU = Math.PI * 2, FLAT = -Math.PI / 2, FOV = 30, TABLE = -.5, HIGH = .27, HOVER = .62, RIM = .2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open() { return new Ferry(); }

// Nal mıknatıs: z = +1 yönüne bakan iki ucu çeliktir. Düz çizimdeki magnetShape ile aynı ölçüdedir.
function horseshoe() {
  const R = .385, r = .155, arc = new Shape(); arc.moveTo(-R, -.18); arc.lineTo(-R, .08); arc.absarc(0, .08, R, Math.PI, 0, true); arc.lineTo(R, -.18); arc.lineTo(r, -.18); arc.lineTo(r, .08); arc.absarc(0, .08, r, 0, Math.PI, false); arc.lineTo(-r, -.18); arc.closePath();
  const o = { depth: .17, bevelEnabled: true, bevelThickness: .03, bevelSize: .025, bevelSegments: 4, curveSegments: 28 }, body = new ExtrudeGeometry(arc, o).rotateX(FLAT).translate(0, .03, 0), tip = new RoundedBoxGeometry(R - r + .05, .23, .22, 3, .03); return { body, tips: [-1, 1].map(s => tip.clone().translate(s * (R + r) / 2, .115, .28)) };
}
function star() { const s = new Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .105 : .21; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelSegments: 4 }).center(); }
const nut = () => { const s = new Shape(), h = new Path(); for (let i = 0; i < 6; i++) s[i ? 'lineTo' : 'moveTo'](Math.cos(i * TAU / 6) * .15, Math.sin(i * TAU / 6) * .15); s.closePath(); h.absarc(0, 0, .075, 0, TAU, true); s.holes.push(h); return new ExtrudeGeometry(s, { depth: .09, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 2, curveSegments: 12 }).rotateX(FLAT); };
// Ataş: iki kıvrımlı tel.
const clip = () => new TubeGeometry(new CatmullRomCurve3([[-.16, .10], [.16, .10], [.24, .02], [.16, -.08], [-.18, -.08], [-.25, 0], [-.18, .06], [.10, .06], [.15, .01], [.10, -.04], [-.10, -.04]].map(([x, z]) => new Vector3(x, 0, z))), 60, .014, 7);

export class Ferry extends Garden {
  constructor() { super(); this.magnets = true; this.s.remove(this.bot.root); this.dress(); }
  table() { this.desk = new Group(); this.s.add(this.desk); }
  board() { this.leaves.visible = false; this.cam.fov = FOV; const k = this.sun; k.color.set('#fff0d8'); k.intensity = 3; k.position.set(-8, 17, -9); k.shadow.radius = 3; this.s.environmentIntensity = .75; }
  men() { this.d = new Object3D(); this.q = new Quaternion(); this.v = new Vector3(); }
  mesh(g, m, p = this.s, x = 0, y = 0, z = 0) { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
  many(g, m, n, p) { const o = new InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; p.add(o); return o; }
  put(o, x, y, z, k = 1, ry = 0) { const d = this.d; d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.setScalar(k); d.updateMatrix(); o.setMatrixAt(o.count++, d.matrix); }
  dress() {
    const s = this.s, lac = (color, o) => new MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .8, clearcoatRoughness: .15, ...o });
    const map = paint(1024, 1024, x => { for (let i = 0; i < 5; i++) { wood(x, 0, i * 205, 1024, 205, i % 2 ? ['#6fb0bd', '#47869a', '#93cbd3'] : ['#78b8c2', '#4c8d9f', '#9dd3d8'], i * 23 + 4); x.fillStyle = '#17404c99'; x.fillRect(0, i * 205, 1024, 4); x.fillStyle = '#e6fbff50'; x.fillRect(0, i * 205 + 4, 1024, 3); } }); map.wrapS = MirroredRepeatWrapping; map.wrapT = RepeatWrapping; map.repeat.set(8, 8); map.anisotropy = 4;
    const top = this.mesh(new PlaneGeometry(64, 64).rotateX(FLAT), new MeshPhysicalMaterial({ map, roughness: .6, clearcoat: .2, clearcoatRoughness: .5 }), this.desk, 0, TABLE); top.castShadow = false;
    const B = this.tray = new Group(); s.add(B); this.build = new Group(); B.add(this.build);
    // Taban: açık ve koyu kareli kayın; dokusu iki kareyi kapsar.
    const floor = paint(512, 512, x => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) wood(x, i * 256, j * 256, 256, 256, (i + j) % 2 ? ['#eec98d', '#d2a260', '#f9dfb0'] : ['#fae6c0', '#e5c48e', '#fff4da'], i * 7 + j * 13 + 3); }); floor.wrapS = floor.wrapT = RepeatWrapping; floor.repeat.set(.5, .5); floor.anisotropy = 4;
    this.floor = new MeshPhysicalMaterial({ map: floor, roughness: .5, clearcoat: .35, clearcoatRoughness: .35, transparent: true }); this.frame = lac('#ffffff', { map: paint(1024, 128, x => wood(x, 0, 0, 1024, 128, WALNUT, 5)), roughness: .4, transparent: true }); this.brass = new MeshPhysicalMaterial({ color: '#d99a35', metalness: .85, roughness: .28, clearcoat: .3 }); this.well = new MeshStandardMaterial({ color: '#4a3324', roughness: .9, side: DoubleSide }); this.deep = new MeshBasicMaterial({ color: '#0d0710' });
    const wall = new RoundedBoxGeometry(1 + WALL * 2, HIGH, WALL * 2, 4, .045).translate(0, HIGH / 2, 0), blue = lac('#2468e8'), line = new BoxGeometry(1, .012, WALL * .7).translate(0, HIGH + .001, 0); this.walls = this.many(wall, blue, 80, B); this.lines = this.many(line, lac('#8fc0ff', { roughness: .4 }), 80, B); this.lines.castShadow = false;
    // Mıknatıslar
    const H = horseshoe(), steel = new MeshStandardMaterial({ color: '#dfe5ee', metalness: .7, roughness: .28, transparent: true }), shoe = color => { const g = new Group(), m = lac(color, { transparent: true }), e = steel.clone(); this.mesh(H.body, m, g); H.tips.forEach(t => this.mesh(t, e, g)); g.mats = [m, e]; s.add(g); return g; };
    this.mine = shoe('#1fc24a'); this.red = shoe('#f0263f'); B.add(this.red); this.waves = [0, 1, 2].map(() => { const o = new Mesh(new TorusGeometry(1, .03, 8, 48).rotateX(FLAT), new MeshBasicMaterial({ color: '#ff3d5a', transparent: true, depthWrite: false })); B.add(o); return o; });
    // Çelik top: ince mavi şeridi yuvarlandığını gösterir.
    this.ball = this.mesh(new SphereGeometry(BALL, 48, 32), new MeshPhysicalMaterial({ metalness: .92, roughness: .16, envMapIntensity: 1.5, map: paint(256, 128, x => { x.fillStyle = '#e4eaf3'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#4f86e8'; x.fillRect(0, 57, 256, 14); x.fillStyle = '#ffffff'; x.fillRect(0, 55, 256, 2); x.fillRect(0, 71, 256, 2); }) }), B); this.ball.quaternion.set(.5, .2, .4, .74).normalize();
    const gold = lac('#ffc21f', { metalness: .25, roughness: .25, emissive: '#c86a00', emissiveIntensity: .25 }), g = star(); this.stars = [0, 1].map(() => this.mesh(g, gold, B));
    this.pad = new Group(); B.add(this.pad); this.mesh(new LatheGeometry([[.001, .05], [.30, .05], [.37, .045], [.40, .02], [.40, 0]].map(q => new Vector2(...q)).reverse(), 48), lac('#2fbf5a'), this.pad); this.halo = this.mesh(new TorusGeometry(.40, .025, 10, 56).rotateX(FLAT), new MeshBasicMaterial({ color: '#f2fff5' }), this.pad, 0, .03); this.halo.castShadow = false;
    this.man = new Maskot(); this.lean = new Group(); this.lean.add(this.man.root); B.add(this.lean); this.man.move(POSES.dur); this.man.root.scale.setScalar(.86 / TALL);
    // Masadaki eşyalar: somunlar, ataşlar, yedek toplar, kırmızı mavi çubuk mıknatıs ve cetvel
    const P = this.props = new Group(), m = new MeshStandardMaterial({ color: '#c9d2dc', metalness: .85, roughness: .3 }); this.desk.add(P); this.nuts = this.many(nut(), m, 16, P); this.clips = ['#ff4f86', '#ffb81c', '#3ed35c'].map(c => this.many(clip(), lac(c, { metalness: .3 }), 8, P)); this.beads = this.many(new SphereGeometry(.13, 30, 20), new MeshPhysicalMaterial({ color: '#dde4ee', metalness: .92, roughness: .16, envMapIntensity: 1.5 }), 6, P);
    this.bar = new Group(); P.add(this.bar); for (const [q, c] of [[-1, '#f0263f'], [1, '#2468e8']]) this.mesh(new RoundedBoxGeometry(.72, .2, .3, 3, .035), lac(c), this.bar, q * .35, .1, 0);
    this.rule = this.mesh(new RoundedBoxGeometry(2.6, .07, .42, 2, .02), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? lac('#ffffff', { map: paint(1024, 166, x => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, 1024, 166); x.fillStyle = '#5a3a00'; for (let i = 0; i <= 50; i++) x.fillRect(22 + i * 19.6, 0, 3, i % 5 ? 34 : 62); x.font = '700 44px Rubik, sans-serif'; x.textAlign = 'center'; for (let i = 0; i <= 10; i++) x.fillText(String(i), clamp(22 + i * 98, 26, 990), 112); }) }) : lac('#f2b91f')), P);
  }
  // Labirent hep yatay hesaplanır; dik ekranda iki ekseni yer değiştirir.
  spot(p) { const { P, M } = this, x = P.flip ? p.y : p.x, z = P.flip ? p.x : p.y; return { x: x - (P.flip ? M.b : M.a) / 2, z: z - (P.flip ? M.a : M.b) / 2 }; }
  cell(i) { return this.spot({ x: i % this.M.a + .5, y: (i / this.M.a | 0) + .5 }); }
  place(P, M, W, H, cam) {
    const key = [W, H, P.x, P.y, P.u, P.flip, cam].join(); if (key === this.key && M === this.M) return; this.key = key; this.M = M; this.P = P; this.W = W; this.H = H; const c = this.cam, D = this.far = H / P.u / 2 / Math.tan(FOV * Math.PI / 360); c.aspect = W / H; c.near = Math.max(.5, D - 6); c.far = D + 8; c.position.set(0, D, 0); c.rotation.set(FLAT, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const X = W / P.u / 2, Z = H / P.u / 2, half = Math.max(X, Z) + 1, q = this.sun.shadow.camera; q.left = q.bottom = -half; q.right = q.top = half; q.near = 2; q.far = 50; q.updateProjectionMatrix();
    const w = P.flip ? M.b : M.a, h = P.flip ? M.a : M.b, B = this.build; this.tray.position.set((P.x - W / 2) / P.u + w / 2, 0, (P.y - H / 2) / P.u + h / 2); B.traverse(o => o.isMesh && o.geometry.dispose()); B.clear();
    // Taban, içinde çukurların deliği olan tek parçadır.
    const s = new Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); for (const i of M.pits) { const p = this.cell(i), o = new Path(); o.absarc(p.x, -p.z, .29, 0, TAU, true); s.holes.push(o); } const g = new ShapeGeometry(s, 40), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + w / 2, uv.getY(i) + h / 2); g.rotateX(FLAT); this.mesh(g, this.floor, B).castShadow = false;
    for (const i of M.pits) { const p = this.cell(i); this.mesh(new CylinderGeometry(.29, .25, .44, 36, 1, true), this.well, B, p.x, -.22, p.z).castShadow = false; const o = this.mesh(new CylinderGeometry(.26, .26, .01, 30), this.deep, B, p.x, -.43, p.z); o.castShadow = false; this.mesh(new TorusGeometry(.30, .022, 10, 44).rotateX(FLAT), this.brass, B, p.x, .01, p.z); }
    for (const [x, z, a, b] of [[0, -h / 2 - RIM / 2 - WALL, w + RIM * 2 + WALL * 2, RIM], [0, h / 2 + RIM / 2 + WALL, w + RIM * 2 + WALL * 2, RIM], [-w / 2 - RIM / 2 - WALL, 0, RIM, h + WALL * 2], [w / 2 + RIM / 2 + WALL, 0, RIM, h + WALL * 2]]) { const o = this.mesh(new RoundedBoxGeometry(Math.max(a, b), .62, RIM, 4, .06), this.frame, B, x, .01, z); if (b > a) o.rotation.y = Math.PI / 2; } for (const a of [-1, 1]) for (const b of [-1, 1]) this.mesh(new CylinderGeometry(.06, .06, .03, 20), this.brass, B, a * (w / 2 + RIM / 2 + WALL), .33, b * (h / 2 + RIM / 2 + WALL));
    for (const o of [this.walls, this.lines]) o.count = 0; for (const [x1, y1, x2, y2] of M.walls) { const n = Math.round(Math.hypot(x2 - x1, y2 - y1)); for (let i = 0; i < n; i++) { const k = (i + .5) / n, p = this.spot({ x: x1 + (x2 - x1) * k, y: y1 + (y2 - y1) * k }), up = (x1 === x2) !== P.flip; for (const o of [this.walls, this.lines]) this.put(o, p.x, 0, p.z, 1, up ? Math.PI / 2 : 0); } } for (const o of [this.walls, this.lines]) o.instanceMatrix.needsUpdate = true;
    this.desk.visible = !cam; this.floor.opacity = cam ? .55 : 1; this.frame.opacity = cam ? .85 : 1; this.floor.depthWrite = !cam; this.at = null; this.spread(X, Z, w, h);
  }
  // Masadaki eşyalar labirentin dışındaki boş yerlere konur; yazıların durduğu üst bölüm boş kalır.
  spread(X, Z, w, h) {
    const t = this.tray.position, L = X + t.x - w / 2 - .4, R = X - t.x - w / 2 - .4, low = Z - t.z - h / 2 - .4, all = [this.nuts, ...this.clips, this.beads]; for (const o of all) o.count = 0; this.bar.visible = this.rule.visible = false;
    const big = (o, x, z, r, k = 1) => { o.visible = true; o.position.set(x, TABLE + (o === this.rule ? .04 : .01), z); o.rotation.y = r; o.scale.setScalar(k); for (const e of [-1, 0, 1]) { const l = e * (o === this.rule ? 1.1 : .5) * k; this.busy.push([x + Math.cos(r) * l, z - Math.sin(r) * l, .75 * k]); } }; this.busy = []; if (L > .8) big(this.rule, -X + L * .5, t.z + h * .08, 1.45, Math.min(1, L / 1.1)); if (R > .9) big(this.bar, X - R * .5, t.z - h * .04, .5, Math.min(1, R / 1.3)); if (low > 1 && L < .8) { big(this.rule, -X * .25, Z - low * .32, .1, Math.min(1, X / 2)); big(this.bar, X * .1, Z - low * .75, -.3, Math.min(.9, X / 2)); }
    for (let i = 0, n = 0; i < 160 && n < 26; i++) { const x = (hash(i * 3.1 + 2) * 2 - 1) * X * .96, z = (hash(i * 1.7 + 5) * 2 - 1) * Z * .95; if (z < t.z - h / 2 - .1 || Math.abs(x - t.x) < w / 2 + .6 && Math.abs(z - t.z) < h / 2 + .6 || this.busy.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)) continue; const o = all[n++ % 5]; if (o.count >= o.instanceMatrix.count) continue; this.put(o, x, TABLE + (o === this.beads ? .13 : .02), z, .85 + hash(i) * .35, hash(i + 4) * 6); this.busy.push([x, z, .5]); } for (const o of all) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; }
  }
  render({ Q, P, W, H, t, dt, cam, hand, aim }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } const { M, ball } = Q; this.place(P, M, W, H, cam); this.size(W, H); const won = Q.phase === 'won' && Q.end !== 7, lost = Q.phase === 'lost', T = this.tray, ease = 1 - Math.exp(-dt * 6);
    // Labirent mıknatıstan yana çok hafif yatar.
    const hx = hand ? (hand.x - W / 2) / P.u - T.position.x : 0, hz = hand ? (hand.y - H / 2) / P.u - T.position.z : 0; T.rotation.x += (clamp(hz * .012, -.03, .03) - T.rotation.x) * ease; T.rotation.z += (clamp(-hx * .012, -.03, .03) - T.rotation.z) * ease;
    // Top: gittiği yöne yuvarlanır. Çukura düşer ya da kırmızı mıknatısa yapışıp titrer.
    const p = this.spot(ball), o = this.ball; if (this.at) { const dx = p.x - this.at.x, dz = p.z - this.at.z, d = Math.hypot(dx, dz); if (d > 1e-5 && d < 1) o.quaternion.premultiply(this.q.setFromAxisAngle(this.v.set(dz / d, 0, -dx / d), d / BALL)); } this.at = p; const fall = lost && Q.why === 3 ? clamp(Q.t * 2.4, 0, 1) : 0, shake = lost && Q.why === 4 ? Math.sin(Q.t * 60) * .012 * Math.max(0, 1 - Q.t * 1.5) : 0; let x = p.x, z = p.z; if (fall) { const i = M.pits.map(i => this.cell(i)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; x += (i.x - x) * fall; z += (i.z - z) * fall; } o.position.set(x + shake, BALL - fall * fall * .5, z); o.visible = !won && !(fall >= 1); o.scale.setScalar(1 - fall * .25);
    M.stars.forEach((i, k) => { const s = this.stars[k], c = this.cell(i), on = !Q.got.includes(i); s.visible = on; s.position.set(c.x, .34 + .04 * Math.sin(t * 3 + i), c.z); s.rotation.set(-1.25, .5 * Math.sin(t * 2 + i), 0); });
    const has = M.reds.length > 0; this.red.visible = has; this.waves.forEach(w => { w.visible = has; }); if (has) { const c = this.cell(M.reds[0]); this.red.position.set(c.x, .01, c.z); this.red.scale.setScalar(.66); this.red.rotation.y = Math.sin(t * 3) * .12; this.waves.forEach((w, k) => { const f = 1 - (t * .5 + k / 3) % 1; w.position.set(c.x, .03 + k * .002, c.z); w.scale.set(.25 + f * .6, 1, .25 + f * .6); w.material.opacity = .7 * (1 - f); }); }
    const e = this.cell(M.exit); this.pad.position.set(e.x, 0, e.z); this.halo.scale.setScalar(1 + .04 * Math.sin(t * 4)); this.cheer(e, Q, won, t, dt);
    const g = this.mine; g.visible = !!hand; if (hand) { const k = (this.far - HOVER) / this.far; g.position.set((hand.x - W / 2) / P.u * k, HOVER, (hand.y - H / 2) / P.u * k); g.rotation.set(0, -aim, 0); g.scale.setScalar(.84); const a = hand.near ? .5 : 1; for (const m of g.mats) m.opacity += (a - m.opacity) * ease; g.children.forEach(o => { o.castShadow = !hand.near; }); }
    this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Maskot minderinde geriye yaslanır, topu çağırır.
  cheer(e, Q, won, t, dt) {
    const M = this.man, sad = Q.phase === 'lost' || Q.end === 7, p = structuredClone(won ? POSES.sevin : POSES.dur), y = won ? Math.abs(Math.sin(t * 6.5)) * .07 : 0; if (!won) { p.y += .05 * Math.sin(t * 2.4); if (!sad) { p.a[1] = 128; p.e[1] = 34 + 22 * Math.sin(t * 5); } } M.move(p, 1 - Math.exp(-dt * 12)); this.lean.position.set(e.x, .14 + y, e.z + .36 - y); this.lean.rotation.set(-1.15, .12 * Math.sin(t * .8), 0);
    const mind = won ? 'mutlu' : sad ? Q.end === 7 ? 'uzgun' : 'saskin' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (mind + blink !== this.mood) { this.mood = mind + blink; M.face(mind, blink); }
  }
  sleep() { this.key = null; }
}
