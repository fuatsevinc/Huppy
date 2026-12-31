// Boşluktaki robot'un üç boyutlu masası: ceviz çerçeve, camla kaplı kalın kareler, ışıklı oluk ve boşlukta duran küçük maskot.
// Masa, güneş ve yaprak gölgeleri Satranç'ın bahçesinden, kamera Robot yapbozu'ndan gelir. Kurallar nook.js'te kalır.
import { Color, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Puzzle } from './jigsaw3d.js';
import { crop } from './jigsaw.js';
import { paint } from './snake3d.js';
import { MIXES, badge, size } from './nook.js';
const B = 16, FLAT = -Math.PI / 2, HIGH = .13, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), GOLD = new Color('#ffc21a'), OFF = new Color(0, 0, 0), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export async function open() { return new Nook(); }

export class Nook extends Puzzle {
  board() {
    super.board(); this.nook = true; this.dish.visible = this.felt.visible = false;
    // Yatak: koyu cam, içinde turkuaz ışık yolları.
    this.pit = new MeshStandardMaterial({ roughness: .35, metalness: .1, envMapIntensity: .5, emissive: '#ffffff', emissiveIntensity: .75 });
  }
  men() {
    this.tiles = []; this.live = new Map(); this.glass = { roughness: .16, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .55 }; this.wood3 = new MeshStandardMaterial({ color: '#e8d2a4', roughness: .6 });
    this.gem = new Mesh(new PlaneGeometry(1, 1).rotateX(FLAT), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: paint(256, 256, x => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#9ffcff'); g.addColorStop(.45, '#2fe3e8a0'); g.addColorStop(1, '#2fe3e800'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) })); this.gem.position.y = .03; this.gem.renderOrder = 2; this.s.add(this.gem);
    this.motes = new InstancedMesh(new SphereGeometry(.07, 8, 6), new MeshBasicMaterial({ color: '#d9ffff', toneMapped: false }), 26); this.motes.frustumCulled = false; this.s.add(this.motes);
  }
  dress(L) {
    if (this.L === L) return; super.dress(L); const { a, b } = L, C = this.C; for (const o of [...this.frame3.children].slice(-2)) { this.frame3.remove(o); o.geometry.dispose(); } this.pit.emissiveMap?.dispose();
    const map = paint(128 * a, 128 * b, x => { x.fillStyle = '#04161d'; x.fillRect(0, 0, 128 * a, 128 * b); x.lineCap = x.lineJoin = 'round'; for (let c = 0; c < a; c++) for (let r = 0; r < b; r++) { x.save(); x.translate(c * 128 + 64, r * 128 + 64); for (const [w, k] of [[9, '#0b5560'], [3, '#2fe3e8']]) { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.roundRect(-46, -46, 92, 92, 20); x.moveTo(-64, 0); x.lineTo(-46, 0); x.moveTo(64, 0); x.lineTo(46, 0); x.moveTo(0, -64); x.lineTo(0, -46); x.moveTo(0, 64); x.lineTo(0, 46); x.stroke(); } x.restore(); } });
    this.pit.color.set('#0a2a35'); this.pit.emissiveMap = map; this.pit.needsUpdate = true; const bed = this.add3(new PlaneGeometry(B, this.deep).rotateX(FLAT), this.pit, -.02, this.frame3); bed.castShadow = false; for (const m of this.tiles) { this.s.remove(m); m.geometry.dispose(); } this.tiles = []; this.pic3 = null;
  }
  // Yeni resim: her kare kendi üst yüzünü taşır. Kolay ve orta sürümde köşede numarası yazar; ustada yazmaz.
  picture(Q, im) {
    if (this.pic3 === Q && this.im === im) return; const { a, b } = Q.L, n = a * b, C = this.C, W = 1440, s = W / a, H = s * b, [w, h] = size(im), q = crop(w, h, a, b), all = x => { x.imageSmoothingQuality = 'high'; if (im) x.drawImage(im, q.x, q.y, q.k * a, q.k * b, 0, 0, W, H); else { x.fillStyle = '#7cc4e8'; x.fillRect(0, 0, W, H); } };
    this.map?.dispose(); this.clean?.dispose(); this.pic3 = Q; this.im = im; this.clean = paint(W, H, all); this.map = paint(W, H, x => { all(x); if (Q.L !== MIXES.zor) for (let i = 0; i < n - 1; i++) badge(x, i + 1, (i % a) * s + s * .16, (i / a | 0) * s + s * .16, s * .105); }); this.map.anisotropy = this.clean.anisotropy = 8;
    if (!this.tiles.length) this.tiles = Array.from({ length: n }, (_, i) => {
      const w = C * .965, y = C * HIGH, g = new RoundedBoxGeometry(w, y, w, 5, C * .035), top = new PlaneGeometry(w - C * .05, w - C * .05).rotateX(FLAT), u = top.attributes.uv, p = top.attributes.position; for (let k = 0; k < u.count; k++) u.setXY(k, (i % a + .5 + p.getX(k) / C) / a, 1 - ((i / a | 0) + .5 + p.getZ(k) / C) / b);
      const m = new Mesh(g, this.wood3), f = m.face = new Mesh(top, new MeshPhysicalMaterial({ ...this.glass })); f.position.y = y / 2 + .004; f.receiveShadow = m.castShadow = m.receiveShadow = true; m.add(f); this.s.add(m); return m;
    });
    for (const m of this.tiles) { m.face.material.map = this.map; m.face.material.emissiveMap = this.map; m.face.material.needsUpdate = true; }
  }
  seat3(P, W, H) { const t = { ...P, wide: false, board: P, tray: { x: P.x + P.w / 2, y: P.y + P.h / 2, w: 40, h: 40 }, bot: null }; this.seat(t, W, H, P.cam, null); this.bot.root.visible = true; }
  see(i) { return super.see(i, this.C * HIGH); }
  render({ Q, P, im, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); this.picture(Q, im); const { C, L } = this, { a, b } = L, n = a * b, base = C * HIGH / 2, beat = .5 + .5 * Math.sin(t * 7), son = Q.phase === 'son', X = c => (c - (a - 1) / 2) * C, Z = r => (r - (b - 1) / 2) * C, tip = Q.hint === null ? -1 : Q.cells[Q.hint];
    // Robot: boşluktan boşluğa kayan karenin üstünden atlar. Resim bitince son kare yerine iner, robot üstüne çıkar.
    const h = Q.hop, u = ease(clamp(h.t / (Q.phase === 'karis' ? .12 : .30), 0, 1)), at = i => [X(i % a), Z(i / a | 0)], [fx, fz] = at(h.from), [tx, tz] = at(h.to), drop = Q.phase === 'bak' ? 1 : Q.phase === 'karis' && !Q.step ? 1 - ease(clamp(Q.t / .5, 0, 1)) : 0, fit = son ? ease(clamp((Q.t - .15) / .35, 0, 1)) : 0;
    this.tiles.forEach((m, v) => {
      const f = m.face.material, last = v === n - 1, map = son && Q.t > .5 ? this.clean : this.map; if (f.map !== map) f.map = f.emissiveMap = map; m.rotation.set(0, 0, 0); m.scale.setScalar(1);
      if (last) { const up = Q.phase === 'bak' ? 0 : Q.phase === 'karis' ? ease(clamp(Q.t / .45, 0, 1)) : 1; m.visible = son ? Q.t > .15 : up < 1; m.position.set(X(a - 1), base + (son ? (1 - fit) * 3 : up * 5), Z(b - 1)); m.scale.setScalar(son ? 1 : Math.max(.01, 1 - up)); f.emissive.copy(OFF); return; }
      const p = Q.pose[v], w = son ? (Q.t - .55 - (v % a + (v / a | 0)) * .09) / .5 : -1, hop = w > 0 && w < 1 ? Math.sin(w * Math.PI) * C * .14 : 0; m.visible = true; m.position.set(X(p.c), base + hop + (v === tip ? C * .03 * beat : 0), Z(p.r));
      if (v === tip) { f.emissive.copy(GOLD); f.emissiveIntensity = .15 + .5 * beat; } else { f.emissive.set('#ffffff'); f.emissiveIntensity = .10 + .10 * p.ok; } m.material = this.wood3;
    });
    const jump = Math.sin(clamp(u, 0, 1) * Math.PI) * C * (Q.phase === 'karis' ? .3 : .42), x = fx + (tx - fx) * u, z = fz + (tz - fz) * u, joy = son || Q.joy > 0, s = C * .235, y = son ? fit * C * HIGH + Math.abs(Math.sin(t * 6)) * C * .16 : jump + drop * C * 2.4, dir = Math.sign(tx - fx) * (u < 1 ? .5 : 0);
    this.gem.position.x = x; this.gem.position.z = z; this.gem.scale.setScalar(C * (1.02 + .05 * Math.sin(t * 3))); this.gem.material.opacity = (1 - drop) * (son ? 1 - fit : .8); this.gem.visible = Q.phase !== 'bak'; this.pit.emissiveIntensity = .65 + .15 * Math.sin(t * 2);
    const o = this.o; for (let i = 0; i < 26; i++) { const k = (t * (.25 + hash(i) * .3) + hash(i + 40)) % 1, A = hash(i + 80) * 6.28 + t * .6, R = C * (.18 + .24 * hash(i + 9)); o.position.set(x + Math.cos(A) * R, .1 + k * C * .5, z + Math.sin(A) * R); o.rotation.set(0, 0, 0); o.scale.setScalar(Q.phase === 'bak' ? .001 : Math.sin(k * Math.PI) * C * .16); o.updateMatrix(); this.motes.setMatrixAt(i, o.matrix); } this.motes.instanceMatrix.needsUpdate = true;
    this.bot.root.visible = drop < 1; this.bot.set(pose({ x, y: s * 1.42 - .02 + y + Math.sin(t * 2.4) * C * .012, z: z + C * .10, s, yaw: Math.sin(t * .7) * .12 + dir, pitch: -.86, roll: Q.bad > 0 ? Math.sin(t * 34) * .12 : -dir * .3, hy: Math.sin(t * .9) * .15, hp: .20, hr: 0, face: joy ? 'sevinc' : Q.bad > 0 ? 'saskin' : tip >= 0 ? 'dusun' : 'gulumse', look: [Math.sin(t * .9) * .5, -.2], R: joy || u < 1 ? [-.75, .55, .3] : [-.60, -.45, .45], L: joy || u < 1 ? [.75, .55, .3] : [.60, -.45, .45] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
    this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
