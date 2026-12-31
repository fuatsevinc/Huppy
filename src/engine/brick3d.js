// Tuğla tüneli'nin üç boyutlu sahnesi: kristal mağarada çelik çerçeveli, derinliği olan bir duvar; parlak tuğlalar, altın tuğlalar, cam gibi top ve maskot.
// Kurallar brick.js'te kare ölçüsünde kalır. Kamera duvara dik bakar: tuğlaların ön yüzü (z = 0) düz çizimdeki kareyle aynı yere düşer, at() öndeki ve arkadaki her şeyi kendi ekran noktasına oturtur.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CapsuleGeometry, Color, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Shape, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden } from './chess3d.js';
import { paint } from './snake3d.js';
import { BRICK, COLS, GOLD, LEVELS, PAINT, ROWS, WALL } from './brick.js';
const N = COLS * ROWS, FAR = 46, DEEP = 1.15, CHIPS = 160, BALLS = 14, TRAIL = 7, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, ease = t => t * t * (3 - 2 * t);
export async function open() { return new Tunnel(); }

// Kenarları pahlı küp: ön yüz, dört pah ve dört yan. Yüzlercesi tek seferde çizilir. Ön yüzü z = 0'dadır.
function block(w = .94, e = .13, d = DEEP) {
  const a = w / 2, b = a - e, p = [], q = (...v) => { for (const i of [0, 1, 2, 0, 2, 3]) p.push(...v[i]); }, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  q(...C.map(([x, y]) => [x * b, y * b, 0])); for (let i = 0; i < 4; i++) { const [x, y] = C[i], [u, v] = C[(i + 1) % 4]; q([x * a, y * a, -e], [u * a, v * a, -e], [u * b, v * b, 0], [x * b, y * b, 0]); q([x * a, y * a, -d], [u * a, v * a, -d], [u * a, v * a, -e], [x * a, y * a, -e]); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); return g;
}

export class Tunnel extends Garden {
  table() { this.bricks = true; }
  board() {
    // Arka duvar: koyu, pürüzlü kaya; üstüne tuğlaların ve topun gölgesi düşer.
    const rock = paint(1024, 1024, x => { x.fillStyle = '#232a63'; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 2600; i++) { const r = 4 + hash(i) * 34; x.fillStyle = hash(i + 5) > .5 ? 'rgba(96,112,214,.07)' : 'rgba(6,6,34,.10)'; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = r * (.6 + hash(i * 7 + k) * .6); x.lineTo(hash(i + 9) * 1024 + Math.cos(a) * q, hash(i + 77) * 1024 + Math.sin(a) * q); } x.fill(); } });
    this.back = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ map: rock, roughness: .85, envMapIntensity: .35, transparent: true })); this.back.receiveShadow = true; this.s.add(this.back);
    const steel = this.steel = new MeshPhysicalMaterial({ color: '#c0c9ec', metalness: .5, roughness: .3, clearcoat: .5, envMapIntensity: .9 }); this.rails = [0, 1, 2].map(() => { const m = new Mesh(new RoundedBoxGeometry(1, 1, 1, 2, .2), steel); m.castShadow = m.receiveShadow = true; this.s.add(m); return m; });
  }
  men() {
    const many = (g, m, n, shade = true) => { const o = new InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = o.receiveShadow = shade; o.instanceColor = null; o.setColorAt(0, new Color('#fff')); this.s.add(o); return o; }, add = (g, m) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; this.s.add(o); return o; };
    const cube = block(); this.wall = many(cube, new MeshPhysicalMaterial({ roughness: .3, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .55 }), N); this.iron = many(block(1, .1, DEEP + .3), this.steel, N); this.bits = many(block(.7, .1, .6).translate(0, 0, .3), new MeshPhysicalMaterial({ roughness: .35, clearcoat: .6, envMapIntensity: .5 }), CHIPS, false);
    const gold = new MeshPhysicalMaterial({ color: '#ffb61f', metalness: .55, roughness: .22, clearcoat: .8, emissive: '#b45a00', emissiveIntensity: .45 }), pearl = new MeshPhysicalMaterial({ color: '#fff7dc', roughness: .2, clearcoat: 1, emissive: '#ffe9a0', emissiveIntensity: .45 }), five = new Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i / 10 * TAU, r = i % 2 ? .32 : .7; five[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } five.closePath();
    const lump = new RoundedBoxGeometry(1.92, 1.92, DEEP, 3, .2).translate(0, 0, -DEEP / 2 + .12), star = new ExtrudeGeometry(five, { depth: .12, bevelEnabled: true, bevelThickness: .07, bevelSize: .07, bevelSegments: 2 }).translate(0, 0, .12);
    this.golds = Array.from({ length: 8 }, () => { const g = new Group(), a = new Mesh(lump, gold), b = new Mesh(star, pearl); a.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); g.star = b; this.s.add(g); return g; });
    const red = new MeshPhysicalMaterial({ color: '#ff1f3f', roughness: .22, clearcoat: 1, emissive: '#ff0d2e', emissiveIntensity: .55 }), eye = new MeshBasicMaterial({ color: '#ffffff' }); this.keep = Array.from({ length: 2 }, () => { const g = new Group(), b = new Mesh(new RoundedBoxGeometry(1, 1, 1, 3, .16), red); b.castShadow = true; g.add(b); g.body = b; for (const s of [-1, 1]) { const e = new Mesh(new SphereGeometry(.13, 12, 10), eye); e.position.set(s * .22, 0, .3); g.add(e); } this.s.add(g); return g; });
    // Çubuk: kırmızı emaye gövde, beyaz uçlar. Ortası uzar, uçlar yuvarlak kalır.
    this.paddle = new Group(); this.s.add(this.paddle); const skin = new MeshPhysicalMaterial({ color: '#ff2f4e', roughness: .2, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .9, emissive: '#c4001f', emissiveIntensity: .3 }), white = new MeshPhysicalMaterial({ color: '#ffffff', roughness: .25, clearcoat: 1, envMapIntensity: .7, emissive: '#8090b0', emissiveIntensity: .25 }), tube = new CapsuleGeometry(.52, .7, 8, 24).rotateZ(Math.PI / 2); this.bar = new Mesh(new CapsuleGeometry(.5, 1, 8, 28).rotateZ(Math.PI / 2), skin); this.caps = [-1, 1].map(() => new Mesh(tube, white)); for (const m of [this.bar, ...this.caps]) { m.castShadow = m.receiveShadow = true; this.paddle.add(m); }
    const ball = new SphereGeometry(.56, 28, 20); this.orbs = Array.from({ length: BALLS }, () => add(ball, new MeshPhysicalMaterial({ color: '#ffffff', roughness: .12, clearcoat: 1, emissive: '#bff6ff', emissiveIntensity: .5 })));
    this.tail = many(new SphereGeometry(.5, 12, 8), new MeshBasicMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), BALLS * TRAIL, false); this.tail.renderOrder = 5;
    this.lamp = new PointLight('#8ff2ff', 0, 11, 1.4); this.s.add(this.lamp); this.leaves.visible = false; this.seen = new Uint8Array(N); this.c = new Color();
    this.sun.position.set(-15, 20, 34); this.sun.target.position.set(0, -20, 0); this.sun.position.y -= 20; this.sun.color.set('#fff1dc'); this.sun.intensity = 2.7; this.sun.shadow.camera.left = this.sun.shadow.camera.bottom = -28; this.sun.shadow.camera.right = this.sun.shadow.camera.top = 28; this.sun.shadow.normalBias = .02; this.sun.shadow.radius = 3;
  }
  // P: brickPlace(). Kamera çubuğa yakın bir yükseklikten bakar; tahtanın üstündeki tuğlaların alt yüzleri görünür.
  seat(P, W, H, cam) {
    const key = [W, H, P.x, P.y, P.s, P.pad, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; this.ey = -ROWS * .62; const c = this.cam, { s } = P, low = P.pad + 1.4; c.fov = 2 * Math.atan(H / (2 * s * FAR)) * 180 / Math.PI; c.aspect = W / H; c.near = 20; c.far = 80; c.position.set(0, this.ey, FAR); c.rotation.set(0, 0, 0); c.setViewOffset(W, H, W / 2 - (P.x + P.w / 2), H / 2 - (P.y - this.ey * s), W, H); c.updateMatrixWorld();
    const z = -DEEP - .05, k = (FAR - z) / FAR, top = this.ey + (0 - this.ey) * k, bottom = this.ey + (-low - this.ey) * k; this.back.scale.set(COLS * k, top - bottom, 1); this.back.position.set(0, (top + bottom) / 2, z); this.back.material.map.repeat.set(1, 1); this.back.material.opacity = cam ? .72 : .94;
    const R = this.rails, h = low + .9; for (const [i, X] of [[0, -COLS / 2 - .3], [1, COLS / 2 + .3]]) { R[i].scale.set(.6, h, 1.5); R[i].position.set(X, -low + h / 2, -.45); } R[2].scale.set(COLS + 1.2, .5, 1.3); R[2].position.set(0, .62, -.5);
    const under = H - (P.y + low * s), tall = H > W; this.stand = !cam && (tall ? under > s * 9 : P.x > s * 8); const k2 = tall ? Math.min(under * .34, s * 6) : Math.min(P.x * .28, s * 6.4); this.home = { x: tall ? W * .42 : P.x * .5, y: H - k2 * 1.02, s: k2 };
  }
  at(o, u, v, z) { const k = (FAR - z) / FAR, X = u - COLS / 2; o.position.set(X * k, this.ey + (-v - this.ey) * k, z); return o; }
  // Yalnızca değişen kareler yeniden yazılır; bölüm başında tuğlalar dalga dalga yerine oturur.
  lay(S) {
    const fresh = this.S !== S, o = this.o, { wall, iron, seen, c } = this; if (fresh) { this.S = S; seen.fill(255); this.rise = 0; const tone = PAINT[LEVELS[S.k].paint]; for (let i = 0; i < N; i++) { c.set(tone(i % COLS, i / COLS | 0)); c.multiplyScalar(.93 + hash(i) * .14); wall.setColorAt(i, c); iron.setColorAt(i, c.set('#fff').multiplyScalar(.92 + hash(i + 3) * .12)); } wall.instanceColor.needsUpdate = iron.instanceColor.needsUpdate = true; }
    const moving = S.t < 1.2 && !S.done; if (!moving && !fresh && this.settled && !S.g.some((v, i) => v !== seen[i])) return; let a = false, b = false;
    for (let i = 0; i < N; i++) { const v = S.g[i]; if (v === seen[i] && !moving && this.settled) continue; const x = i % COLS, y = i / COLS | 0, u = moving ? ease(clamp((S.t - (x + ROWS - y) / (COLS + ROWS) * .7) / .4, 0, 1)) : 1; o.rotation.set(0, 0, 0); for (const [m, kind] of [[wall, BRICK], [iron, WALL]]) { const on = v === kind; o.position.set(x + .5 - COLS / 2, -y - .5, kind === WALL ? .14 : (1 - u) * 5); o.scale.setScalar(on ? kind === WALL ? 1 : Math.max(.001, u) : 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } seen[i] = v; a = b = true; }
    this.settled = !moving; if (a) wall.instanceMatrix.needsUpdate = true; if (b) iron.instanceMatrix.needsUpdate = true;
  }
  // between: kamerada arka duvar ile tuğlaların arasına gerçek el çizilir.
  draw(x, { S, W, H, cam, t, dt, wide, guards, between }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(W, H); this.lay(S); const { P, o, c } = this;
    this.golds.forEach((g, i) => { const q = S.gold[i]; g.visible = !!q && S.g[q.y * COLS + q.x] === GOLD; if (!g.visible) return; const u = S.done ? 1 : ease(clamp((S.t - .5 - i * .06) / .3, 0, 1)); g.position.set(q.x + 1 - COLS / 2, -q.y - 1, (1 - u) * 4); g.scale.setScalar(Math.max(.001, u)); g.star.rotation.z = Math.sin(t * 2 + i) * .16; });
    this.keep.forEach((g, i) => { const q = guards[i]; g.visible = !!q; if (!q) return; this.at(g, q.x + q.w / 2, q.y + q.h / 2, .1); g.body.scale.set(q.w * .96, q.h * .96, 1); });
    this.at(this.paddle, S.pad.x, P.pad + .52 + S.pad.hit * .25, -.2); const half = wide / 2 - .52; this.bar.scale.set(Math.max(.1, (wide - .4) / 2), 1, 1); this.caps.forEach((m, i) => { m.position.set((i ? 1 : -1) * (half - .35), 0, 0); });
    let n = 0; this.orbs.forEach((m, i) => { const b = S.balls[i]; m.visible = !!b; if (!b) return; this.at(m, b.x, b.y, -.42); const hot = b.fire > 0; m.material.emissive.set(hot ? '#ff8a1e' : '#a8f2ff'); m.material.emissiveIntensity = hot ? .9 : .5; b.trail.forEach((q, k) => { if (n >= BALLS * TRAIL) return; this.at(o, q.x, q.y, -.55); o.rotation.set(0, 0, 0); o.scale.setScalar(.45 + k / TRAIL * .85); o.updateMatrix(); this.tail.setMatrixAt(n, o.matrix); this.tail.setColorAt(n++, c.set(hot ? '#ff7a10' : '#3fd9ff').multiplyScalar((k + 1) / TRAIL * .5)); }); });
    this.tail.count = n; this.tail.instanceMatrix.needsUpdate = true; if (this.tail.instanceColor) this.tail.instanceColor.needsUpdate = true;
    // Baştaki top çevresini aydınlatır.
    const lead = S.balls[0]; this.lamp.intensity = lead ? 26 : 0; if (lead) { this.at(this.lamp, lead.x, lead.y, 1.6); this.lamp.color.set(lead.fire > 0 ? '#ffa24a' : '#8ff2ff'); }
    S.chips.forEach((q, i) => { if (i >= CHIPS) return; this.at(o, q.x, q.y, q.t * 7); o.rotation.set(q.a * .7, q.a, q.a * .4); o.scale.setScalar(Math.max(.001, 1 - (q.t / .7) ** 3)); o.updateMatrix(); this.bits.setMatrixAt(i, o.matrix); this.bits.setColorAt(i, c.set(q.c)); }); this.bits.count = Math.min(CHIPS, S.chips.length); this.bits.instanceMatrix.needsUpdate = true; if (this.bits.instanceColor) this.bits.instanceColor.needsUpdate = true;
    this.mascot(S, t); const m = this.cam; if (!cam) { this.r.render(this.s, m); x.drawImage(this.r.domElement, 0, 0, W, H); return; }
    const front = this.s.children.filter(q => q.visible && !q.isLight && q !== this.back), show = v => { for (const q of front) q.visible = v; }; show(false); this.r.render(this.s, m); show(true); x.drawImage(this.r.domElement, 0, 0, W, H); between?.(); this.back.visible = false; this.r.render(this.s, m); this.back.visible = true; x.drawImage(this.r.domElement, 0, 0, W, H);
  }
  // Maskot yatay ekranda duvarın yanında durur; bölüm bitince boşalan duvarın önüne uçar.
  mascot(S, t) {
    const { P } = this, won = S.done > .9, u = won ? ease(clamp((S.done - .9) * 2.2, 0, 1)) : 0, root = this.bot.root; root.visible = won || this.stand; if (!root.visible) return;
    const z = 1.5, a = this.stand ? { x: this.home.x, y: this.home.y, s: this.home.s / P.s } : { x: P.x + P.w / 2, y: P.y + P.s * ROWS, s: .01 }, b = { x: P.x + P.w / 2, y: P.y + P.s * ROWS * .5, s: 7 }, X = a.x + (b.x - a.x) * u, Y = a.y + (b.y - a.y) * u - (won ? Math.abs(Math.sin(t * 7)) * P.s * 1.2 : 0), s = a.s + (b.s - a.s) * u, low = S.balls.length && S.balls.every(q => q.vy > 0 && q.y > ROWS + 4), joy = won || S.run > 12;
    this.at(root, (X - P.x) / P.s, (Y - P.y) / P.s, z); const p = root.position; this.bot.set(pose({ x: p.x, y: p.y + Math.sin(t * 2.2) * .12, z, s: s * .62, yaw: won || P.x < P.s * 8 ? 0 : .35, pitch: 0, roll: 0, hy: won ? Math.sin(t * 3) * .1 : .25, hp: .02, hr: Math.sin(t * 1.1) * .06, face: joy ? 'sevinc' : low ? 'saskin' : 'gulumse', look: [won ? 0 : .5, .1], R: joy ? [-.75, .55, .3] : [-.70, -.5 + Math.sin(t * 2.2) * .1, .3], L: joy ? [.75, .55, .3] : [.70, -.5, .3] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; this.S = null; }
}
