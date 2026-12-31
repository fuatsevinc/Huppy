// Hava tenisi'nin üç boyutlu kortu: ağaçların arasında cam duvarlı mavi bir kort, file, telli raketler, karşıda oynayan maskot.
// Gökyüzü, ağaçlar, tel örgü ve ışık Potaya at sahnesindendir (hoops3d.js). Kurallar rally.js'te düz alanda kalır; see() alanı ekrana, from() eli rakete çevirir.
// Topun yüksekliği yalnızca görüntüdür: fileyi aşar, karşı alanda bir kez seker, rakete vuruş boyunda gelir.
import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { raise } from './runner3d.js';
import { Court } from './hoops3d.js';
import { TALL, stride } from './maskot3d.js';
const TAU = Math.PI * 2, DEG = Math.PI / 180, S = 4, HIT = .85, TAPE = .62, WALL = 2.3, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const TEAM = ['#1e7bff', '#ff3d5a'];
export const open = root => raise(root, Tennis, ['ufuk', 'agac-0', 'agac-1', 'cam-0', 'cali'], 'ralli');
// Vuruştan (0) karşı rakete (1) giden topun yerden yüksekliği.
export function flight(s) { if (s < 0) return HIT; if (s < .7) return HIT * (1 - s / .7) + .92 * s * (.7 - s) * 4 / .49 + .07; const u = (s - .7) / .3; return .07 + (HIT - .07) * (u < 1 ? u * (2 - u) : Math.max(0, 1 - (u - 1) ** 2 * 1.4)); }

export class Tennis extends Court {
  build() {
    super.build(); this.man.root.scale.setScalar(2.05 / TALL); this.man.root.rotation.y = 0; this.sun.position.set(7, 15, 6); this.sun.target.position.set(0, 0, -3.5); Object.assign(this.sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); this.sun.shadow.camera.updateProjectionMatrix(); this.kick = [0, 0]; this.side3 = 1; this.step3 = 0;
  }
  stand() {} netting() {}
  // Yer: kortun çevresinde koyu yeşil zemin, içinde mavi alan. Aynı pütürlü doku iki renge boyanır.
  ground() {
    const N = 1024, grit = this.paper(N, N, x => { x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, N, N); const d = x.getImageData(0, 0, N, N), a = d.data; for (let i = 0; i < N * N; i++) { const u = i % N / N * TAU, v = (i / N | 0) / N * TAU, g = (Math.random() - .5) * 34 + Math.sin(u * 2 + 2 * Math.sin(v)) * Math.sin(v * 3 + Math.sin(u)) * 8 + (Math.random() < .01 ? -30 : 0); for (let j = 0; j < 3; j++) a[i * 4 + j] = clamp(a[i * 4 + j] + g, 0, 255); } x.putImageData(d, 0, 0); }); grit.wrapS = grit.wrapT = RepeatWrapping; const more = grit.clone(); more.repeat.set(5, 5); more.needsUpdate = true;
    const flat = (w, l, m, y) => { const o = new Mesh(new PlaneGeometry(w, l).rotateX(-Math.PI / 2), m); o.position.y = y; o.receiveShadow = true; this.s.add(o); return o; };
    flat(22, 34, new MeshStandardMaterial({ map: more, color: '#3f8f6a', roughness: .85 }), 0).position.z = -1; this.field3 = flat(1, 1, new MeshStandardMaterial({ map: grit, color: '#2f74d0', roughness: .78 }), .012); this.fields = TEAM.map(c => flat(1, 1, new MeshStandardMaterial({ map: grit, color: c === TEAM[0] ? '#2f74d0' : '#c4564a', roughness: .78 }), .016));
    this.lines = Array.from({ length: 8 }, () => flat(1, 1, new MeshStandardMaterial({ color: '#ffffff', roughness: .7 }), .022));
    const grass = this.paper(512, 512, x => { x.fillStyle = '#5f9a3c'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 16000; i++) { const h = Math.random(); x.strokeStyle = `hsl(${84 + h * 26},${42 + h * 18}%,${24 + Math.random() * 24}%)`; x.lineWidth = 1.4; const a = Math.random() * 512, b = Math.random() * 512; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (Math.random() - .5) * 6, b - 4 - Math.random() * 8); x.stroke(); } }); grass.wrapS = grass.wrapT = RepeatWrapping; grass.repeat.set(70, 70); flat(300, 300, new MeshStandardMaterial({ map: grass, roughness: 1 }), -.03);
    this.glass = new MeshPhysicalMaterial({ color: '#dff3ff', roughness: .05, transparent: true, opacity: .16, clearcoat: 1, side: DoubleSide, depthWrite: false }); this.steel = new MeshPhysicalMaterial({ color: '#f3f6fb', roughness: .3, metalness: .25, clearcoat: .8 }); this.post3 = new MeshPhysicalMaterial({ color: '#27303f', roughness: .4, metalness: .4 });
    this.mesh3 = this.paper(128, 128, x => { x.clearRect(0, 0, 128, 128); x.strokeStyle = '#1b2533'; x.lineWidth = 9; x.strokeRect(0, 0, 128, 128); }); this.mesh3.wrapS = this.mesh3.wrapT = RepeatWrapping; this.rig = new Group(); this.s.add(this.rig);
  }
  // Kort ölçüye göre kurulur. long: boyu ekranda sağa giden kort (iki kişi, yatay ekran).
  lay(w, l, long) {
    const R = this.rig; for (const o of [...R.children]) { o.geometry.dispose(); R.remove(o); } const L = {}, at = (o, x, z, a, b) => { o.position.x = x; o.position.z = z; o.scale.set(a, 1, b); }, W = w + .02, line = (i, x, z, a, b) => at(this.lines[i], x, z, a, b), back = long ? -.0 : 1.5, z0 = -l - back, z1 = long ? 0 : 1.9, mid = -l / 2, T = .06;
    at(this.field3, 0, (z0 + z1) / 2, W, z1 - z0); this.fields.forEach((o, i) => long ? at(o, (i ? 1 : -1) * w / 4, mid, w / 2, l) : at(o, 0, ((i ? z0 : z1) + mid) / 2, W, Math.abs((i ? z0 : z1) - mid)));
    if (long) { line(0, 0, mid, T, l); for (const s of [0, 1]) line(1 + s, (s ? 1 : -1) * w * .25, mid, T, l); line(3, 0, mid, w * .5, T); for (const s of [0, 1]) line(4 + s, 0, s ? -.04 : -l + .04, w, T); line(6, -w / 2 + .05, mid, T, l); line(7, w / 2 - .05, mid, T, l); }
    else { line(0, 0, mid, T, l * .56); for (const s of [0, 1]) line(1 + s, 0, mid + (s ? 1 : -1) * l * .28, w, T); for (const s of [0, 1]) line(3 + s, (s ? 1 : -1) * (w / 2 - .05), mid, T, l + .5); for (const s of [0, 1]) line(5 + s, 0, s ? .25 : -l - .25, w, T * 1.3); line(7, 0, mid, .01, .01); }
    // Cam duvarlar: topun sektiği iki kenar ve arka. Uzun kortta öndeki duvar alçak bir kenardır.
    const pane = (x, z, len, ry, h) => { const g = new Mesh(new PlaneGeometry(len, h), this.glass); g.position.set(x, h / 2 + .04, z); g.rotation.y = ry; g.renderOrder = 4; R.add(g); const n = Math.max(2, Math.round(len / 2.2)); for (let i = 0; i <= n; i++) { const u = (i / n - .5) * len; this.put(L, 'steel', new BoxGeometry(.06, h + .06, .06), x + Math.cos(ry) * u, h / 2, z - Math.sin(ry) * u); } this.put(L, 'steel', new BoxGeometry(len + .06, .07, .08), x, h + .04, z, 0, ry); this.put(L, 'steel', new BoxGeometry(len, .10, .08), x, .05, z, 0, ry); };
    const e = w / 2 + .05; if (long) { pane(0, -l - .1, w + 1.6, 0, 1.25); this.put(L, 'steel', new BoxGeometry(w + 1.6, .16, .12), 0, .08, .1); } else { for (const s of [-1, 1]) pane(s * e, (z0 + z1) / 2, z1 - z0, Math.PI / 2, WALL); pane(0, z0, w + .1, 0, WALL); }
    // File
    const n = long ? l : w, net = new PlaneGeometry(n, TAPE - .06), u = net.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n * 9, u.getY(i) * TAPE * 9); const cloth = new Mesh(net, this.cloth3 ||= new MeshStandardMaterial({ map: this.mesh3, transparent: true, side: DoubleSide, depthWrite: false, roughness: .9 })); cloth.position.set(0, TAPE / 2 - .02, mid); cloth.rotation.y = long ? Math.PI / 2 : 0; cloth.renderOrder = 3; R.add(cloth); const ry = cloth.rotation.y; this.put(L, 'steel', new BoxGeometry(n, .075, .03), 0, TAPE, mid, 0, ry); for (const s of [-1, 1]) this.put(L, 'post', new CylinderGeometry(.05, .06, TAPE + .12, 16), long ? 0 : s * n / 2, TAPE / 2 + .04, long ? mid + s * n / 2 : mid);
    this.join(L, { steel: this.steel, post: this.post3 }, R);
  }
  balls() {
    const m = new MeshStandardMaterial({ color: '#d8f03a', roughness: .85, emissive: '#5a6a00', emissiveIntensity: .35 }); m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=normal;'); s.fragmentShader = 'varying vec3 vB;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n vec3 n=normalize(vB); float q=abs(n.y-.55*sin(2.*atan(n.z,n.x))*(1.-n.y*n.y)*1.25); diffuseColor.rgb=mix(vec3(1.),diffuseColor.rgb,smoothstep(.055,.10,q)); diffuseColor.rgb*=.92+.12*fract(sin(dot(floor(n*46.),vec3(12.9,78.2,37.7)))*43758.5);'); };
    this.yellow = [0, 1, 2].map(() => { const o = new Mesh(new SphereGeometry(.15, 40, 28), m); o.castShadow = true; o.visible = false; o.tail = Array.from({ length: 7 }, (_, i) => { const t = new Mesh(new SphereGeometry(.13 - i * .013, 16, 12), new MeshBasicMaterial({ color: '#f3ff9a', transparent: true, opacity: .30 - i * .038, depthWrite: false })); t.visible = false; this.s.add(t); return t; }); o.path = []; this.s.add(o); return o; });
    // Raket: kasnak vurulabilen genişliği gösterir, tellerin arasından karşısı görünür.
    const cords = this.paper(256, 256, x => { x.clearRect(0, 0, 256, 256); x.strokeStyle = '#ffffff'; x.lineWidth = 3.4; for (let i = 0; i < 14; i++) { const p = (i + .5) * 256 / 14; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 256); x.moveTo(0, p); x.lineTo(256, p); x.stroke(); } }), disc = (() => { const n = 48, g = new CylinderGeometry(1, 1, .001, n).rotateX(Math.PI / 2); return g; })();
    this.bats = [0, 1].map(() => {
      const o = new Group(), head = new Group(), skin = new MeshPhysicalMaterial({ color: '#ffcb2e', roughness: .25, clearcoat: 1, clearcoatRoughness: .08 }), grip = new MeshStandardMaterial({ color: '#2a2d3a', roughness: .8 }), add = (g, k, p = o) => { const b = new Mesh(g, k); b.castShadow = true; p.add(b); return b; }; add(new TorusGeometry(1, .075, 14, 64), skin, head); const face = add(disc, new MeshBasicMaterial({ map: cords, transparent: true, opacity: .55, side: DoubleSide, depthWrite: false }), head); face.castShadow = false; face.renderOrder = 5;
      const g = []; for (const s of [-1, 1]) g.push(new CylinderGeometry(.032, .032, .30, 10).rotateZ(-s * .42).translate(s * .065, -.13, 0)); const low = new Group(); o.add(low); add(mergeGeometries(g), skin, low); add(new CylinderGeometry(.052, .058, .44, 16).translate(0, -.47, 0), grip, low); add(new SphereGeometry(.075, 16, 12).translate(0, -.70, 0), skin, low); o.add(head); Object.assign(o, { head, skin, low }); this.s.add(o); return o;
    });
  }
  // half: raketin yarı eni, dünya ölçüsünde
  bat(i, x, z, half, ry, tilt, c, lie = 0) { const o = this.bats[i], h = clamp(half * .62, .36, .56); o.position.set(x, HIT, z); o.rotation.set(tilt, ry, 0, 'YXZ'); o.head.scale.set(half - .04, h, 1); const a = lie * Math.PI / 2, R = mix(h, half - .04, Math.abs(lie)); o.low.rotation.z = a; o.low.position.set(Math.sin(a) * R, -Math.cos(a) * R, 0); o.skin.color.set(c); }
  // Kamera: yakın raketin sırası ekranı enine doldurur ve düz çizimdeki yerine oturur, uzak raket de öyle.
  aimAt(P, W, H, U) {
    const key = [W, H, P.side, P.q[0] | 0, P.q[1] | 0, P.lo | 0].join(); if (key === this.key3) return; this.key3 = key; this.P3 = P; this.U3 = U; this.W3 = W; this.H3 = H; const c = this.cam, tall = H > W; c.aspect = W / H; this.long = P.side;
    if (this.long) { const w = Math.abs(P.q[1] - P.q[0]) / U * S, l = 4.6; Object.assign(this, { wide3: w + 1.1, len3: l }); this.lay(this.wide3, l, true); c.fov = 26; c.updateProjectionMatrix(); const p = .72, t = Math.tan(13 * DEG), D = W / U * S / (2 * t * c.aspect) * 1.02, y = (P.hi / H * 2 - 1) * t, a = Math.atan(y), r = D / Math.cos(a); c.position.set(((W / 2) - (P.q[0] + P.q[1]) / 2) / U * S, HIT + r * Math.sin(p + a), r * Math.cos(p + a)); c.rotation.set(-p, 0, 0); c.updateMatrixWorld(); return; }
    const w = (P.hi - P.lo) / U * S, l = tall ? 9 : 7.2; this.wide3 = w; this.len3 = l; this.lay(w, l, false); c.fov = tall ? 40 : 27; c.updateProjectionMatrix(); const t = Math.tan(c.fov / 2 * DEG), D = w / (2 * t * c.aspect), a = Math.atan((P.q[0] / H * 2 - 1) * t), r = D / Math.cos(a), want = tall ? .345 : .43, v = new Vector3(); let lo = .05, hi = 1.2;
    for (let i = 0; i < 30; i++) { const p = (lo + hi) / 2; c.position.set(0, HIT + r * Math.sin(p + a), r * Math.cos(p + a)); c.rotation.set(-p, 0, 0); c.updateMatrixWorld(); if (.5 - v.set(0, HIT, -l).project(c).y * .5 > want) lo = p; else hi = p; }
    this.near3 = D; this.far3 = -v.set(0, HIT, -l).applyMatrix4(c.matrixWorldInverse).z;
  }
  // Oyundaki (p, q) noktasının yerdeki karşılığı
  spot(p, q) { const { P3: P, U3: U } = this; return this.long ? [(q - (P.q[0] + P.q[1]) / 2) / U * S, (p - P.hi) / (P.hi - P.lo) * this.len3] : [(p - (P.lo + P.hi) / 2) / U * S, -(P.q[0] - q) / (P.q[0] - P.q[1]) * this.len3]; }
  see(p, q, y = HIT) { const [x, z] = this.spot(p, q), v = (this.v5 ||= new Vector3()).set(x, y, z).applyMatrix4(this.cam.matrixWorldInverse), d = -v.z; v.applyMatrix4(this.cam.projectionMatrix); return { x: (v.x * .5 + .5) * this.W3, y: (.5 - v.y * .5) * this.H3, k: this.H3 / (2 * d * Math.tan(this.cam.fov / 2 * DEG)) * S / this.U3 }; }
  from(x, y) {
    const { P3: P, U3: U, W3: W, H3: H, cam: c } = this, v = (this.v6 ||= new Vector3()).set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(c).sub(c.position), k = v.y < -.001 ? (HIT - c.position.y) / v.y : 1e4, X = c.position.x + v.x * k, Z = c.position.z + v.z * k; if (this.long) return { p: P.hi + Z / this.len3 * (P.hi - P.lo), q: (P.q[0] + P.q[1]) / 2 + X / S * U };
    const q = clamp(P.q[0] + Z / this.len3 * (P.q[0] - P.q[1]), P.q[1], P.q[0]), far = q < (P.q[0] + P.q[1]) / 2; return { p: (P.lo + P.hi) / 2 + (x - W / 2) * (far && this.duo3 ? this.far3 / this.near3 : 1), q };
  }
  render({ Q, P, W, H, U, t, dt, half, duo, calm, end }) {
    this.duo3 = duo; this.pace(dt); this.size(W, H); this.aimAt(P, W, H, U); const h = Math.min(dt, .1), e = k => 1 - Math.exp(-h * k); this.fields.forEach(o => o.visible = duo); for (const o of [].concat(this.cells)) o.count = 0;
    // Raketler: vuruşta öne savrulur.
    const color = i => duo ? TEAM[i] : i ? '#ff3d5a' : '#ffcb2e', at = [0, 1].map(i => this.spot(Q.at[i], P.q[i]));
    for (const i of [0, 1]) { const hit = Q.balls.some(b => b.by === i && t - (b.hitAt ?? -9) < .05 && Math.abs(b.q - P.q[i]) < U * .2); this.kick[i] = hit ? 1 : Math.max(0, this.kick[i] - h * 4.5); const w = this.long ? half[i] / (P.hi - P.lo) * this.len3 : half[i] / U * S, f = Math.sin(this.kick[i] * Math.PI) * .5, turn = this.long ? Math.PI / 2 : 0; this.bat(i, at[i][0], at[i][1], w, turn, (i ? 1 : -1) * f * (this.long ? -1 : 1) + (this.long ? 0 : -.10), color(i), i && !duo ? this.side3 : 0); }
    this.yellow.forEach((o, i) => {
      const b = Q.balls[i]; o.visible = !!b && !end; if (!o.visible) { o.path.length = 0; o.tail.forEach(m => m.visible = false); return; } const to = b.vq * (P.q[1] - P.q[0]) > 0 ? 1 : 0, s = (b.q - P.q[1 - to]) / (P.q[to] - P.q[1 - to]), [x, z] = this.spot(b.p, b.q), y = Math.max(.15, flight(s) + (b.hold > 0 ? Math.abs(Math.sin(t * 5)) * .12 : 0)); o.position.set(x, y, z); o.rotation.set(-b.a * (to ? 1 : -1), b.a * .3, b.a * .2);
      if (s > .7 && o.was < .7 && !(b.hold > 0)) this.puff(x, .05, z, 7, .7, .08); o.was = s; if (o.ball !== b) { o.ball = b; o.path.length = 0; } o.path.unshift([x, y, z]); o.path.length = Math.min(o.path.length, 16); o.tail.forEach((m, j) => { const q = o.path[(j + 1) * 2]; m.visible = !!q && !(b.hold > 0); if (q) m.position.set(...q); });
    });
    this.player(Q, at[1], h, t, e, duo, end, half[1] / U * S, calm);
    this.sun.target.updateMatrixWorld(); this.back.target.updateMatrixWorld(); this.fast.value = 0; this.mid.value.set(.5, .5); this.air(h, t, (this.v4 ||= new Vector3()).set(0, 2, -4), 9, 5); return this.shoot();
  }
  // Maskot raketinin yanında koşar; duvara yaklaşınca öbür eline alır. İki kişilik oyunda filenin yanından izler.
  player(Q, [x, z], h, t, e, duo, end, half, calm) {
    const M = this.man, L = this.lean, i = Math.sin(t * 2.4), joy = end || t < Q.till && Q.face === 'robot-sevinc', sad = !end && t < Q.till && Q.face === 'robot-uzgun', ok = this.ok3; let q, X, Z, ry = 0, hop = 0;
    if (duo) { const b = Q.balls[0], g = b && this.spot(b.p, b.q), win = Q.glow[0] > 0 || Q.glow[1] > 0; X = this.long ? (Math.min(this.W3 / 2, this.W3 - this.U3 * .98) - (this.P3.q[0] + this.P3.q[1]) / 2) / this.U3 * S * 1.3 : -this.wide3 / 2 - .62; Z = this.long ? -this.len3 - .75 : -this.len3 * .62; ry = this.long ? clamp((g?.[0] ?? 0) * .3, -.8, .8) : .75 - clamp(((g?.[1] ?? Z) - Z) * .12, -.5, .5); hop = win ? Math.abs(Math.sin(t * 8)) * .22 : 0; q = win ? { t: [2, 2], k: [6, 6], a: [0, 0], w: [150, 150], e: [14, 14], lean: 0, y: 4.02, sway: 6 * i } : { t: [0, 0], k: [4, 4], a: [40, 40], w: [16, 16], e: [70 + 8 * i, 70 - 8 * i], lean: 3, y: 4.02, sway: 3 * i }; }
    else {
      const edge = Math.max(.25, this.wide3 / 2 - half - 1.15); if (x > edge) this.hand3 = -1; else if (x < -edge) this.hand3 = 1; this.hand3 ??= 1; this.side3 += (this.hand3 - this.side3) * (ok ? e(7) : 1); X = clamp(x + this.side3 * (half + .78), -this.wide3 / 2 + .42, this.wide3 / 2 - .42); Z = z - .2; const v = (X - (this.x3 ?? X)) / Math.max(h, .001), run = clamp(Math.abs(v) / 2.4, 0, 1); this.x3 = X; this.step3 += Math.abs(v) * h * 4.2; const g = stride(this.step3, .55 * run), k = this.side3 > 0 ? 1 : 0, o = 1 - k, swing = Math.sin(this.kick[1] * Math.PI);
      ry = clamp(v * .16, -.45, .45); if (joy) { hop = Math.abs(Math.sin(t * 9)) * .22; q = { t: [2, 2], k: [8, 8], a: [0, 0], w: [140, 140], e: [16, 16], lean: 0, y: 4.02, sway: 5 * i }; } else { q = { t: g.t.map(a => a * run + 16 * (1 - run)), k: g.k.map(a => a * run + 28 * (1 - run)), a: [20, 20], w: [30, 30], e: [50, 50], lean: 6 + 6 * swing, y: mix(3.88 + .05 * i, g.y, run), sway: (k ? -1 : 1) * 10 * swing }; q.a[k] = 26 + 30 * swing; q.w[k] = 27; q.e[k] = 8; if (sad) { q.a[o] = 118; q.e[o] = 98; q.w[o] = -10; q.lean = 12; } }
    }
    M.move(q, ok ? e(16) : 1); L.position.set(X, hop + .01, Z); this.turn3 = ok ? this.turn3 + (ry - this.turn3) * e(9) : ry; M.root.rotation.set(0, this.turn3, 0); L.visible = true; const f = joy ? 'sevinc' : sad ? 'saskin' : 'bak', blink = t % 4.1 < .13 ? 1 : 0; if (f + blink !== this.mood) { this.mood = f + blink; M.face(f, blink); } this.ok3 = true;
  }
  sleep() { super.sleep(); this.key3 = null; this.ok3 = false; this.x3 = null; }
}
