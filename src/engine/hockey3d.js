// Hava hokeyi'nin üç boyutlu sahnesi: oyun odasında parlak bir masa, ışıklı kenarlar, karşı kalede maskot.
// Kurallar masanın kendi ölçüsüyle çalışır (u, v); see() masayı ekrana, from() parmağı masaya çevirir. Dokular burada üretilir, resim inmez.
import { CircleGeometry, CylinderGeometry, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { MALLET, MOUTH, PUCK, TEAM } from './hockey.js';
const TAU = Math.PI * 2, B = 10, RIM = .62, UP = .52, DEEP = 1.7, FLOOR = -7, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PARKE = ['#b98a58', '#7c5530', '#d9b483'];
const flat = g => g.rotateX(-Math.PI / 2);
export async function open() { return new Arena(); }

export class Arena extends Garden {
  table() {
    // Parke ve üstüne pencereden düşen ışık.
    const map = paint(2048, 2048, x => { for (let r = 0; r < 16; r++) for (let c = -1; c < 4; c++) { const X = c * 512 + (r % 2) * 256, k = r * 9 + (c + 4) % 4 * 5; wood(x, X, r * 128, 512, 128, PARKE, k); x.fillStyle = 'rgba(40,20,5,.5)'; x.fillRect(X, r * 128, 512, 3); x.fillRect(X, r * 128, 3, 128); } });
    map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(2, 2);
    this.top = new Mesh(flat(new PlaneGeometry(110, 110)), new MeshStandardMaterial({ map, roughness: .42, envMapIntensity: .5 })); this.top.position.y = FLOOR; this.top.receiveShadow = true;
    const rug = paint(512, 512, x => { x.fillStyle = '#23325e'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); for (const [r, c] of [[254, '#23325e'], [236, '#f3c23c'], [226, '#2c4380'], [150, '#35509a'], [140, '#f3c23c'], [134, '#2c4380']]) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = c; x.fill(); } x.globalAlpha = .10; for (let i = 0; i < 9000; i++) { const a = i * 2.39996, r = 254 * Math.sqrt(i / 9000); x.fillStyle = i % 2 ? '#fff' : '#000'; x.fillRect(Math.cos(a) * r, Math.sin(a) * r, 2, 2); } });
    this.rug = new Mesh(flat(new CircleGeometry(17, 72)), new MeshStandardMaterial({ map: rug, roughness: .95, envMapIntensity: .3 })); this.rug.position.y = FLOOR + .03; this.rug.receiveShadow = true; this.s.add(this.top, this.rug);
  }
  board() {
    this.leaves.visible = false; this.sun.position.set(-15, 34, -13); this.sun.color.set('#fff0d8'); this.sun.intensity = 2.5; this.s.environmentIntensity = .7;
    this.shell = new MeshPhysicalMaterial({ color: '#3550c4', roughness: .28, clearcoat: 1, clearcoatRoughness: .1 }); this.edge = new MeshPhysicalMaterial({ color: '#f4f7ff', roughness: .22, clearcoat: 1, clearcoatRoughness: .06 }); this.hole = new MeshBasicMaterial({ color: '#070816' });
    this.lamp = TEAM.map(c => new MeshBasicMaterial({ color: c, toneMapped: false })); this.built = [];
  }
  men() {
    const add = (g, m, up) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.y = up || 0; return o; }, R = MALLET * B, r = PUCK * B;
    const cup = new LatheGeometry([[.001, 0], [.94, 0], [1, .05], [1, .22], [.93, .32], [.80, .34], [.74, .26], [.52, .22], [.44, .32], [.40, .62], [.42, .80], [.36, .93], [.20, 1.0], [.001, 1.02]].map(([a, b]) => new Vector2(a * R, b * R)), 56);
    this.mallets = TEAM.map(c => { const o = add(cup, new MeshPhysicalMaterial({ color: c, roughness: .2, clearcoat: 1, clearcoatRoughness: .05 })); this.s.add(o); return o; });
    const disc = new LatheGeometry([[.001, 0], [.93, 0], [1, .07], [1, .24], [.93, .31], [.001, .31]].map(([a, b]) => new Vector2(a * r, b * r)), 48), skin = new MeshPhysicalMaterial({ color: '#ffc21f', roughness: .24, clearcoat: 1, clearcoatRoughness: .06 }), white = new MeshBasicMaterial({ color: '#fff' }), ink = new MeshBasicMaterial({ color: '#1c1430' });
    this.discs = [0, 1].map(() => { const o = add(disc, skin), eyes = [-1, 1].map(s => { const w = new Mesh(flat(new CircleGeometry(r * .27, 28)), white), k = new Mesh(flat(new CircleGeometry(r * .14, 22)), ink); w.position.set(s * r * .33, r * .325, -r * .08); k.position.y = r * .34; k.side = s; o.add(w, k); return k; }); o.eyes = eyes; this.s.add(o); return o; });
    this.tail = Array.from({ length: 18 }, () => { const o = new Mesh(flat(new CircleGeometry(r, 28)), new MeshBasicMaterial({ color: '#ffa800', transparent: true, depthWrite: false })); o.position.y = .02; this.s.add(o); return o; });
  }
  // Masanın yerdeki noktası: yatay ekranda u sağa, dik ekranda ileri gider.
  at3(u, v, y = 0) { const a = (u - this.L / 2) * B, b = (v - .5) * B; return this.tall ? new Vector3(b, y, -a) : new Vector3(a, y, b); }
  see(u, v, y = .2) { const p = this.at3(u, v, y).project(this.cam); return { x: (p.x * .5 + .5) * this.W, y: (.5 - p.y * .5) * this.H }; }
  from(x, y) { const p = this.aim(x, y, .2); return this.tall ? { u: this.L / 2 - p.z / B, v: p.x / B + .5 } : { u: p.x / B + this.L / 2, v: p.z / B + .5 }; }
  desk() {
    for (const o of this.built) { this.s.remove(o); o.geometry.dispose(); } this.face?.dispose(); this.built = []; const { L, tall } = this, l = L * B, m = MOUTH * B, add = (w, h, d, u, y, v, mat, r = .1) => { const o = new Mesh(new RoundedBoxGeometry(tall ? d : w, h, tall ? w : d, 3, Math.min(r, h * .45, w * .45, d * .45)), mat), p = this.at3(u / B, v / B + .5, y); o.position.copy(p); o.castShadow = o.receiveShadow = mat !== this.hole && !this.lamp.includes(mat); this.s.add(o); this.built.push(o); return o; };
    // Buz gibi parlak yüzey, hava delikleri ve çizgiler
    const K = 1024, N = Math.round(K * L), map = this.face = paint(N, K, x => {
      const g = x.createLinearGradient(0, 0, N, 0); g.addColorStop(0, '#d3e7ff'); g.addColorStop(.46, '#f5faff'); g.addColorStop(.54, '#fff6f7'); g.addColorStop(1, '#ffd9df'); x.fillStyle = g; x.fillRect(0, 0, N, K); x.fillStyle = '#5b6f9a66'; for (let i = 16; i < N; i += 32) for (let j = 16; j < K; j += 32) { x.beginPath(); x.arc(i, j, 2.1, 0, TAU); x.fill(); }
      // Kenar ışıklarının yüzeye vuran parıltısı
      for (const i of [0, 1]) for (const [a, b, w, h, X, Y, p, q] of [[0, 0, N / 2, 90, 0, 0, 0, 90], [0, K - 90, N / 2, 90, 0, K, 0, K - 90], [0, 0, 90, K, 0, 0, 90, 0]]) { x.save(); if (i) { x.translate(N, 0); x.scale(-1, 1); } const e = x.createLinearGradient(X, Y, p, q); e.addColorStop(0, TEAM[i] + '80'); e.addColorStop(1, TEAM[i] + '00'); x.fillStyle = e; x.fillRect(a, b, w, h); x.restore(); }
      x.lineWidth = 12; x.strokeStyle = '#f0466a'; x.beginPath(); x.moveTo(N / 2, 0); x.lineTo(N / 2, K); x.stroke(); x.beginPath(); x.arc(N / 2, K / 2, K * .16, 0, TAU); x.stroke(); x.fillStyle = '#f0466a'; x.beginPath(); x.arc(N / 2, K / 2, K * .026, 0, TAU); x.fill();
      for (const i of [0, 1]) { const X = i * N; x.beginPath(); x.arc(X, K / 2, K * .3, 0, TAU); x.fillStyle = TEAM[i] + '26'; x.fill(); x.strokeStyle = TEAM[i]; x.lineWidth = 11; x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.arc(X + (i ? -1 : 1) * N * .27, K * (.5 + s * .3), K * .075, 0, TAU); x.lineWidth = 8; x.stroke(); x.beginPath(); x.arc(X + (i ? -1 : 1) * N * .27, K * (.5 + s * .3), K * .016, 0, TAU); x.fillStyle = TEAM[i]; x.fill(); } }
    }); map.anisotropy = 8;
    const face = new Mesh(flat(new PlaneGeometry(l, B)), new MeshPhysicalMaterial({ map, roughness: .3, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: .55 })); if (tall) face.rotation.y = Math.PI / 2; face.receiveShadow = true; this.s.add(face); this.built.push(face);
    add(l + RIM * 2, DEEP, B + RIM * 2, l / 2, -DEEP / 2 - .02, 0, this.shell, .5); for (const u of [.16, .84]) add(1.5, -FLOOR - DEEP + .1, B * .62, l * u, (FLOOR - DEEP) / 2, 0, this.shell, .2);
    for (const s of [-1, 1]) { const v = s * (B + RIM) / 2; add(l + RIM * 2, UP + .3, RIM, l / 2, UP / 2 - .15, v, this.edge, .16); for (const i of [0, 1]) add(l / 2 - .3, .07, .16, l * (i ? .75 : .25), UP + .02, v, this.lamp[i], .03); }
    for (const i of [0, 1]) { const u = i ? l + RIM / 2 : -RIM / 2, w = B / 2 - m; for (const s of [-1, 1]) { add(RIM, UP + .3, w, u, UP / 2 - .15, s * (m + w / 2), this.edge, .16); add(.16, .07, w - .3, u, UP + .02, s * (m + w / 2), this.lamp[i], .03); } add(RIM * .9, .05, m * 2, u, .0, 0, this.hole); add(RIM * .5, .16, m * 2 + .3, i ? l + RIM * .8 : -RIM * .8, UP + .04, 0, this.lamp[i], .06); }
  }
  // Kamera: masanın ön kenarı düz çizimdeki masanın alt kenarına oturur.
  build(P, W, H, cam) {
    const key = [W, H, P.x | 0, P.y | 0, P.S | 0, P.L, cam].join(); if (key === this.key) return; this.key = key; const { tall, L } = P; if (this.L !== L || this.tall !== tall) { this.L = L; this.tall = tall; this.desk(); } this.W = W; this.H = H; const c = this.cam, p = tall ? 1.10 : 1.02, X = (tall ? B : L * B) / 2, Z = (tall ? L * B : B) / 2, low = new Vector3(), at = (x, y, z) => { low.set(x, y, z).project(c); return { x: (low.x * .5 + .5) * W, y: (.5 - low.y * .5) * H }; }; c.aspect = W / H; c.clearViewOffset(); let lo = 12, hi = 280;
    for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2; c.position.set(0, Math.sin(p) * D, Math.cos(p) * D); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); const a = at(X, 0, Z), b = at(-X, 0, Z), f = at(0, UP, -Z); if (a.x - b.x > P.w || a.y - f.y > P.h) lo = D; else hi = D; }
    c.setViewOffset(W, H, W / 2 - (P.x + P.w / 2), at(0, 0, Z).y - (P.y + P.h), W, H); c.updateMatrixWorld(); this.top.visible = this.rug.visible = !cam;
    const e = at(tall ? 0 : X + RIM, 0, tall ? -Z - RIM : 0), px = P.w / (X * 2), room = tall ? (e.y - P.chips.y - P.chips.h) / px : (W - e.x) / px; this.bot.root.visible = room > (tall ? 1.5 : 1.7); const s = clamp(room / (tall ? 2.3 : 2.7), .7, 1.7); this.home = tall ? { x: 0, z: -Z - RIM - .95 * s, s } : { x: X + RIM + 1.05 * s, z: -.6, s };
  }
  render({ P, Q, W, H, cam, duo, t, dt }) {
    this.build(P, W, H, cam); if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(W, H);
    this.lamp.forEach((m, i) => m.color.set(Q.glow[i] > 0 && Math.sin(Q.glow[i] * 25) > 0 ? '#ffffff' : TEAM[i]));
    Q.mallets.forEach((q, i) => { const o = this.mallets[i]; o.position.copy(this.at3(q.u, q.v, .02)); o.scale.setScalar(1 + .06 * q.hit); });
    let n = 0; this.discs.forEach((o, i) => {
      const p = Q.pucks[i]; o.visible = !!p; if (!p) return; const wait = Math.max(0, p.wait), k = wait > 0 ? clamp((.9 - wait) * 4, .01, 1) : 1; o.scale.setScalar(k); o.position.copy(this.at3(p.u, p.v, .03 + (wait > 0 ? wait * 1.6 : 0))); const q = this.at3(p.u + p.vu, p.v + p.vv).sub(this.at3(p.u, p.v)), l = Math.hypot(q.x, q.z), r = PUCK * B, a = Math.min(1, l / B * 3) * r * .11 / (l || 1);
      for (const e of o.eyes) { e.position.x = e.side * r * .33 + q.x * a; e.position.z = -r * .08 + q.z * a; } p.trail.forEach((s, j) => { const m = this.tail[n++]; if (!m) return; m.visible = true; const f = j / p.trail.length; m.position.copy(this.at3(s.u, s.v, .02 + n * .001)); m.scale.setScalar(.35 + .5 * f); m.material.opacity = f * .34; });
    }); for (; n < this.tail.length; n++) this.tail[n].visible = false;
    if (this.bot.root.visible) this.mascot(Q, duo, t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Maskot tokmağını gözüyle ve koluyla izler; gol atınca sevinir, yiyince üzülür.
  mascot(Q, duo, t) {
    const { x, z, s } = this.home, m = Q.mallets[1], v = m.v - .5, joy = Q.glow[0] > 0 || duo && Q.glow[1] > 0, sad = !duo && Q.glow[1] > 0, jump = joy ? Math.abs(Math.sin(t * 9)) * .6 : 0, yaw = this.tall ? 0 : -.62, lean = v * (this.tall ? 1.6 : 2.2);
    this.bot.set(pose({ x: x + (this.tall ? lean : 0), y: .2 * s + Math.sin(t * 2.2) * .07 + jump, z: z + (this.tall ? 0 : lean), s, yaw, pitch: (this.tall ? -.42 : -.26) + .12 * m.hit, roll: this.tall ? 0 : .38, hy: this.tall ? v * .5 : -.25 - v * .4, hp: .2, face: joy ? 'sevinc' : sad ? 'uzgun' : 'mutlu', look: [this.tall ? v : -.4, -.5], R: joy ? [-.75, .55, .3] : [-.55, -.35, .55 + .25 * m.hit], L: joy ? [.75, .55, .3] : [.55, -.4, .45] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; }
}
