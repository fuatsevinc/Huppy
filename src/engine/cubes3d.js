// Buz Küpleri'nin üç boyutlu sahnesi: ormanın ortasında donmuş bir göl, buzun üstünde kayan sayılı buz küpleri, yanda maskot.
// Kar, ışık, orman ve gökyüzü Robot Konvoyu'nun sahnesinden gelir (snake3d.js).
import { CapsuleGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose, star } from '../../tools/maskot/robot.js';
import { N, cubeText, toneOf } from './cubes.js';
import { Winter, paint, winterArt } from './snake3d.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => 1 - (1 - t) ** 3, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const C = 2.14, B = N * C + .5, TALL = 1.5, FOV = 34, TAN = Math.tan(FOV * Math.PI / 360);
export async function open(root) { const [art] = await Promise.all([winterArt(root), document.fonts.load('800 40px Rubik').catch(() => {})]); return new Pond(...art); }

export class Pond extends Winter {
  constructor(side, far) {
    super(side, far, false); this.skins = {}; this.turnTo = 0; this.lift = 0;
    // Buz: derinde çatlaklar, altta koyu su, kenarda kırağı.
    const ice = paint(1024, 1024, x => {
      const g = x.createRadialGradient(512, 512, 80, 512, 512, 760); g.addColorStop(0, '#2f7fb4'); g.addColorStop(.7, '#1f5f97'); g.addColorStop(1, '#8fc3e2'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 46; i++) { let X = hash(i) * 1024, Y = hash(i + 50) * 1024, a = hash(i + 90) * TAU; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 9; k++) { a += (hash(i * 9 + k) - .5) * 1.1; X += Math.cos(a) * 42; Y += Math.sin(a) * 42; x.lineTo(X, Y); } x.strokeStyle = `rgba(225,245,255,${.10 + hash(i + 7) * .28})`; x.lineWidth = 1 + hash(i + 3) * 3; x.stroke(); }
      for (let i = 0; i < 240; i++) { x.beginPath(); x.arc(hash(i + 300) * 1024, hash(i + 700) * 1024, 1 + hash(i + 5) * 5, 0, TAU); x.fillStyle = `rgba(235,248,255,${.08 + hash(i) * .2})`; x.fill(); }
      const c = 1024 * C / B, o = 512 - c * N / 2; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { x.beginPath(); x.roundRect(o + i * c + c * .05, o + j * c + c * .05, c * .9, c * .9, c * .14); x.fillStyle = 'rgba(8,38,84,.30)'; x.fill(); x.strokeStyle = 'rgba(232,247,255,.75)'; x.lineWidth = 7; x.stroke(); }
    });
    this.lake = new Mesh(new PlaneGeometry(B, B).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ map: ice, roughness: .16, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .7 })); this.lake.receiveShadow = true; this.lake.position.y = .09; this.s.add(this.lake);
    // Çevresi karlı kütükler
    const wood = [], snow = [], h = B / 2 + .32; for (const [x, z, a] of [[0, h, 0], [0, -h, 0], [h, 0, 1], [-h, 0, 1]]) { const log = new CapsuleGeometry(.34, B + .3, 6, 14).rotateZ(Math.PI / 2), cap = new CapsuleGeometry(.27, B + .1, 6, 12, 40).rotateZ(Math.PI / 2), p = cap.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (.8 + .3 * Math.sin(p.getX(i) * 2.1 + x) * Math.sin(p.getX(i) * 5.3))); if (a) { log.rotateY(Math.PI / 2); cap.rotateY(Math.PI / 2); } wood.push(log.translate(x, .28, z)); snow.push(cap.translate(x, .56, z)); } snow.forEach(q => q.computeVertexNormals());
    this.rim = [new Mesh(mergeGeometries(wood), new MeshStandardMaterial({ map: paint(128, 128, x => { x.fillStyle = '#6f4a2c'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 90; i++) { x.fillStyle = i % 2 ? '#3c241460' : '#a9794a45'; x.fillRect(hash(i) * 128, 0, 1 + hash(i + 7) * 4, 128); } }), roughness: .92 })), new Mesh(mergeGeometries(snow), new MeshStandardMaterial({ color: '#f1f5fc', roughness: .85 }))]; for (const m of this.rim) { m.castShadow = m.receiveShadow = true; this.s.add(m); }
    const g = new RoundedBoxGeometry(1.9, TALL, 1.9, 5, .24), uv = g.attributes.uv, top = g.groups[2];
    // Resmin solu yan yüzler, sağı sayılı üst yüz.
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (i >= top.start && i < top.start + top.count ? .5 : 0)); g.clearGroups(); this.pool = Array.from({ length: 34 }, () => { const m = new Mesh(g, this.skin(1, false)); m.castShadow = m.receiveShadow = true; m.visible = false; this.s.add(m); return m; });
    this.gold = Array.from({ length: 6 }, () => { const m = new Mesh(this.starry ||= star(.75, .3), this.yellow ||= new MeshPhysicalMaterial({ color: '#ffb914', roughness: .22, clearcoat: 1, metalness: .25, emissive: '#ff9a00', emissiveIntensity: .55 })); m.visible = false; m.castShadow = true; this.s.add(m); return m; });
  }
  // Küpün yüzü: renkli buz, içinde kabarcık ve çatlak, üstünde sayı.
  skin(v, ten) {
    return this.skins[v + (ten ? 't' : '')] ||= (() => { const c = toneOf(v, ten), map = paint(512, 256, x => { for (const side of [1, 0]) { x.save(); x.beginPath(); x.rect(side ? 0 : 256, 0, 256, 256); x.clip(); x.translate(side ? 0 : 256, 0); x.fillStyle = c; x.fillRect(0, 0, 256, 256); const g = side ? x.createLinearGradient(0, 0, 40, 256) : x.createRadialGradient(100, 84, 10, 128, 128, 190); g.addColorStop(0, side ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.52)'); g.addColorStop(.5, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(10,26,90,.34)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      // Buzun içi: buğulu öbekler, çatlaklar, donmuş kabarcıklar.
      for (let i = 0; i < 7; i++) { const X = hash(i + v + side * 31) * 256, Y = hash(i + v + 60 + side) * 256, R = 26 + hash(i + 4) * 50, m = x.createRadialGradient(X, Y, 0, X, Y, R); m.addColorStop(0, 'rgba(255,255,255,.26)'); m.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = m; x.fillRect(0, 0, 256, 256); }
      for (let i = 0; i < (side ? 14 : 8); i++) { let X = hash(i + v + side * 17) * 256, Y = hash(i + v + 40 + side) * 256, a = hash(i + v + 80) * TAU; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 5; k++) { a += (hash(i * 7 + k + v) - .5) * 1.4; X += Math.cos(a) * 22; Y += Math.sin(a) * 22; x.lineTo(X, Y); } x.strokeStyle = 'rgba(255,255,255,.38)'; x.lineWidth = 1 + hash(i) * 2; x.stroke(); } for (let i = 0; i < 46; i++) { x.beginPath(); x.arc(hash(i + v * 3 + side) * 256, hash(i + v * 5 + 9) * 256, 1 + hash(i + 2) * 4, 0, TAU); x.fillStyle = 'rgba(255,255,255,.30)'; x.fill(); }
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 9; x.strokeRect(4, 4, 248, 248); if (!side) { x.translate(128, 128); cubeText(x, v, 236); } x.restore(); } });
    return new MeshPhysicalMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .20, roughness: .13, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .9 }); })();
  }
  land(x, z) { const ox = Math.max(0, Math.abs(x) - B / 2 - .5), oz = Math.max(0, z - .5, -B - .5 - z), o = Math.hypot(ox, oz); if (!o) return 0; const n = Math.sin(x * .33 + 1.3) * Math.sin(z * .27) * .5 + Math.sin(x * .8 + z * .5) * .25; return .12 + n * clamp(o / 7, 0, .7) + (z > 0 ? 0 : Math.min(3, Math.max(0, ox - 4) ** 2 * .012)) - Math.max(0, -z - B - 8) ** 2 * .05; }
  build(P, W, H) {
    const key = [W, H, P.bx | 0, P.by | 0, P.s | 0].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; this.w = P.tall ? B + 3 : B + 11; this.d = B + (P.tall ? 3.5 : 1); this.calm = true; const p = P.tall ? .86 : .80, c = this.cam; this.f = { p }; this.tan = TAN; this.reach = 0;
    // Tahtanın ekrandaki eni P.s olacak uzaklık, ortası P.bx, P.by olacak kayma.
    c.fov = FOV; c.aspect = W / H; c.clearViewOffset(); let lo = 5, hi = 200; const o = new Vector3(0, .4, -B / 2), aim = D => { c.position.set(0, o.y + Math.sin(p) * D, o.z + Math.cos(p) * D); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }; for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2; aim(D); const X = q => (new Vector3(q * B / 2, .1, 0).project(c).x * .5 + .5) * W; if (X(1) - X(-1) > P.s * 1.1) lo = D; else hi = D; }
    c.setViewOffset(W, H, W / 2 - P.bx, H / 2 - P.by, W, H); c.updateMatrixWorld(); this.lake.position.z = -B / 2; for (const m of this.rim) m.position.z = -B / 2; this.u.size.value.set(1, 1); this.soil(); this.sun.shadow.normalBias = .03; this.forest();
    this.at = P.tall ? { x: -2.3, z: -B - 1.9, s: P.tiny ? 1.05 : 1.2 } : { x: -(B / 2 + (P.tiny ? 2.5 : 3.1)), z: -B * .42, s: P.tiny ? 1.2 : 1.45 };
    // Manzara: ekranın üst kenarına oturur.
    const far = 600, corner = (X, Y) => new Vector3(X, Y, .5).applyMatrix4(c.projectionMatrixInverse).setLength(1), q = (X, Y) => { const v = corner(X, Y); return v.multiplyScalar(-far / v.z); }, a = q(-1, 1), b = q(1, -1), hw = (b.x - a.x) / 2, hh = (a.y - b.y) / 2, bh = Math.max(hw * 2.05 * 660 / 2048, hh * .8), bw = bh * 2048 / 660; this.back.scale.set(bw, bh, 1); this.back.position.set((a.x + b.x) / 2, a.y - bh / 2 + bh * .3, -far);
  }
  cell(x, y) { return { x: (x - (N - 1) / 2) * C, z: -B / 2 + (y - (N - 1) / 2) * C }; }
  see(x, y) { const p = this.cell(x, y), v = new Vector3(p.x, TALL, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  render({ g, Q, all, t, dt, hurt, ten }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    this.pool.forEach((m, i) => { const c = all[i]; m.visible = !!c; if (!c) return; const k = ease(c.m), p = this.cell(c.fx + (c.x - c.fx) * k, c.fy + (c.y - c.fy) * k), born = clamp(c.age / .24, 0, 1), pop = c.pop < .28 ? Math.sin(c.pop / .28 * Math.PI) : 0, crack = hurt && !Q.broke && Q.t < .75 ? Math.sin(t * 40 + i) * .03 : 0, win = Q.end ? Math.abs(Math.sin(Q.end * 6 - (c.x + c.y) * .5)) * .9 : 0;
      m.material = this.skin(c.v, ten); m.position.set(p.x + crack, .12 + TALL / 2 * born + pop * .55 + win, p.z); const s = (.3 + .7 * ease(born)) * (1 + pop * .13); m.scale.set(s, s * (1 - pop * .06), s); if (c.m < 1 && dt && (c.x !== c.fx || c.y !== c.fy) && Math.random() < dt * 14) this.blow(p.x, .15, p.z, 1, 1.2); });
    if (Q.dirAt < .3 && this.did !== Q.moves) { this.did = Q.moves; } this.gold.forEach((m, i) => { const s = Q.tens[i]; m.visible = !!s; if (!s) return; const p = this.cell(s.x, s.y); m.position.set(p.x, 1 + s.t * 3.4, p.z + .4); m.rotation.set(-.6, Math.sin(t * 9) * .5, 0); m.scale.setScalar(Math.sin(Math.min(1, s.t * 1.15 + .12) * Math.PI) * 1.25); });
    // Kırılan küpler kar ve buz olur.
    if (Q.broke && this.broke !== Q.broke) { this.broke = Q.broke; for (const c of Q.broke) { const p = this.cell(c.x, c.y); this.blow(p.x, .8, p.z, 26, 5.5); } this.quake = .4; } this.quake = Math.max(0, (this.quake || 0) - dt);
    // Maskot: kaydırılan yöne bütün bedeniyle uzanır, birleşmede sevinir, yer kalmayınca küpleri kırmak için zıplar.
    const a = this.at, push = Q.dir && Q.dirAt < .5 ? Math.sin(Math.min(1, Q.dirAt / .5) * Math.PI) : 0, [dx, dy] = Q.dir || [0, 0], joy = Q.end ? 1 : Q.happy < .7 ? Math.sin(Q.happy / .7 * Math.PI) : 0, slam = hurt && Q.t < .8 ? Math.sin(clamp(Q.t / .8, 0, 1) * Math.PI) : 0, jump = Q.end ? Math.abs(Math.sin(t * 6)) * 1.2 : slam * 2.2 + (joy > .5 ? (joy - .5) * .8 : 0), base = this.P.tall ? .22 : .55, no = Q.no < .5 ? Math.sin(Q.no * 28) * .22 * (1 - Q.no * 2) : 0;
    this.bot.set(pose({ x: a.x + dx * push * .35, y: 1.42 * a.s + .1 + Math.sin(t * 2.4) * .07 + jump, z: a.z + dy * push * .3, s: a.s, yaw: base + dx * push * .35 + no, pitch: .10 + dy * push * .24 + slam * .25, roll: -dx * push * .3, hy: dx * push * .3 + no, hp: .14 + dy * push * .12, face: hurt ? Q.t < .8 ? 'kararli' : 'gulumse' : Q.end || joy > .1 ? 'sevinc' : Q.no < .5 ? 'dusun' : 'mutlu', look: [clamp(dx * push + .35 * (this.P.tall ? 0 : 1), -1, 1), -.4], R: slam || Q.end ? [-.75, .55, .3] : [-.86 + Math.min(0, dx) * push * .5, -.45 - dy * push * .5 + push * .35, .3 + dy * push * .5], L: slam || Q.end ? [.75, .55, .3] : [.86 + Math.max(0, dx) * push * .5, -.45 - dy * push * .5 + push * .35, .3 + dy * push * .5] }), t, { blink: t % 3.9 < .13 ? 1 : 0 });
    this.dusty({ x: 0, z: 0 }, Q, { yaw: 0 }, dt, false, 0, 0, false, 0); const c = this.cam, X = c.position.x, sway = Math.sin(t * .35) * .10 + (this.quake ? Math.sin(t * 60) * this.quake * .22 : 0); c.position.x = sway; c.updateMatrixWorld(); this.fall.material.uniforms.t.value = t; this.fall.material.uniforms.c.value.set(0, c.position.y * .45, -B * .4); this.r.render(this.s, c); c.position.x = 0; c.updateMatrixWorld(); return this.r.domElement;
  }
}
