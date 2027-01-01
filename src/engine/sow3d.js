// Mangala'nın üç boyutlu sahnesi: bahçe masasında oyma kuyulu ceviz tahta, parlak çakıllar ve karşıda oynayan maskot.
// Masa ve ışık Mevsim Merdiveni'nden gelir (seasons3d.js). Kuyular sow.js'teki ekran noktalarının altına oyulur, dokunma yerleri değişmez.
import { Color, DoubleSide, ExtrudeGeometry, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Path, RepeatWrapping, RingGeometry, Shape, SphereGeometry, Vector2, Vector3 } from 'three';
import { pose } from '../../tools/maskot/robot.js';
import { Deck } from './seasons3d.js';
import { wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { GEMS, SIDE, slot } from './sow.js';
const CW = 2, PITCH = 1.05, FLAT = -Math.PI / 2, DEEP = .78, THICK = .9, R = .25, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), SQ = 1 / Math.sin(PITCH);
export async function open() { return new Seeds(); }

export class Seeds extends Deck {
  board() {
    this.sows = true; const map = paint(1024, 1024, x => { for (let i = 0; i < 5; i++) wood(x, 0, i * 205, 1024, 206, ['#7d4a26', '#3a1c0b', '#b0743f'], i * 7 + 3); }); map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(.05, .05); map.offset.set(.5, .5); map.anisotropy = 8;
    this.oak = new MeshPhysicalMaterial({ map, roughness: .36, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .6 }); this.slab = new Mesh(new SphereGeometry(.1, 3, 2), this.oak); this.slab.castShadow = this.slab.receiveShadow = true; this.s.add(this.slab);
    const bowl = new LatheGeometry(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return new Vector2(Math.max(.001, Math.sin(a)), -Math.cos(a)); }), 40), inside = new MeshPhysicalMaterial({ map: paint(256, 256, x => wood(x, 0, 0, 256, 256, ['#c08a54', '#8a5527', '#e0b27a'], 5)), side: DoubleSide, roughness: .45, clearcoat: .45, clearcoatRoughness: .3, envMapIntensity: .5 });
    this.bowls = Array.from({ length: 14 }, (_, i) => { const o = new Mesh(bowl, inside); o.receiveShadow = true; const m = new MeshStandardMaterial({ color: SIDE[i < 7 ? 0 : 1], roughness: .35, metalness: .2, transparent: true }), ring = new Mesh(new RingGeometry(1.0, 1.12, 48).rotateX(FLAT), m); ring.receiveShadow = true; this.s.add(o, ring); return { o, ring, m }; });
  }
  men() {
    const g = new SphereGeometry(R, 22, 16).scale(1, .72, .88); this.gems = new InstancedMesh(g, new MeshPhysicalMaterial({ roughness: .1, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.1 }), 48); this.gems.castShadow = this.gems.receiveShadow = true; this.gems.frustumCulled = false; this.s.add(this.gems); const c = new Color(); for (let i = 0; i < 48; i++) this.gems.setColorAt(i, c.set(GEMS[i % 6]));
    this.at = []; this.o3 = new Object3D();
  }
  far(p, y) { const c = this.cam.position; return ((c.y - y) * Math.sin(PITCH) + (c.z - p.z) * Math.cos(PITCH)) * this.w / CW / this.f; }
  // Kamera: masanın üstünde iki birim, ekrandaki kuyu aralığına eşittir. Tahta her ekran boyunda yeniden oyulur.
  seat(P, W, H, cam) {
    const key = [W, H, P.c, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, f = this.f = H / 2 / Math.tan(c.fov * Math.PI / 360), w = this.w = P.c, d = f * CW / w; c.aspect = W / H; c.clearViewOffset(); c.near = Math.max(1, d * .3); c.far = d * 3.4; c.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); c.rotation.set(-PITCH, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.top.visible = !cam;
    this.pit = P.at.map(p => { const g = this.ground(p, 0), k = this.far(g, 0); return { x: g.x, z: g.z, k, rx: p.rx / w * CW * k, rz: p.ry / w * CW * k * SQ, big: p.big, turn: p.big && !P.wide, lean: this.lean(p, P.c) }; });
    const e = (u, v) => this.ground({ x: P.X + u * P.w / 2, y: P.Y + v * P.h / 2 }, 0), a = e(-1, -1), b = e(1, -1), q = e(1, 1), h = e(-1, 1), r = .7, s = new Shape(), pts = [[h.x, -h.z], [q.x, -q.z], [b.x, -b.z], [a.x, -a.z]], cut = (i, j, t) => { const A = pts[i], B = pts[j], l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [A[0] + (B[0] - A[0]) * t / l, A[1] + (B[1] - A[1]) * t / l]; };
    for (let i = 0; i < 4; i++) { const A = cut(i, (i + 3) % 4, r), B = cut(i, (i + 1) % 4, r); if (i) s.lineTo(...A); else s.moveTo(...A); s.quadraticCurveTo(...pts[i], ...B); } s.closePath();
    for (const o of this.pit) { s.holes.push(new Path(Array.from({ length: 56 }, (_, i) => { const a = -i / 56 * TAU, z = Math.sin(a) * o.rz * .97; return new Vector2(o.x + Math.cos(a) * o.rx * .97 + z * o.lean, -o.z - z); }))); }
    this.slab.geometry.dispose(); this.slab.geometry = new ExtrudeGeometry(s, { depth: THICK - .08, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelOffset: -.08, bevelSegments: 4, curveSegments: 28 }).rotateX(FLAT).translate(0, -THICK, 0);
    this.pit.forEach((p, i) => { const { o, ring } = this.bowls[i]; for (const [m, y, a, h, b] of [[o, -.05, p.rx, DEEP, p.rz], [ring, .012, p.rx + .03, 1, p.rz + .03]]) { m.matrixAutoUpdate = false; m.matrix.set(a, 0, b * p.lean, p.x, 0, h, 0, y, 0, 0, b, p.z, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; } });
    const g = this.ground(P.bot, -.9); this.home = { ...g, s: P.bot.s / w * .8 * this.far(g, -.9) }; this.fresh = true;
  }
  // Kenardaki kuyular bakışla yana yatmasın diye ekranın dikine göre eğilir.
  lean(p, c) { const a = this.ground({ x: p.x, y: p.y - c }, 0), b = this.ground({ x: p.x, y: p.y + c }, 0); return (b.x - a.x) / (b.z - a.z); }
  spot(i, n) { const p = this.pit[i], s = slot(n, p.big), a = (p.turn ? s.z : s.x) * CW * p.k, b = (p.turn ? s.x : s.z) * CW * p.k * SQ, u = Math.min(.96, Math.hypot(a / p.rx, b / p.rz)); return new Vector3(p.x + a + b * p.lean, -.05 - DEEP * Math.sqrt(1 - u * u) + R * .75 * p.k + s.y * R * 1.15, p.z + b); }
  render({ Q, can, good, on, to, duo, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    if (this.Q !== Q) { this.Q = Q; this.at = []; } const beat = .5 + .5 * Math.sin(t * 7), snap = this.fresh; this.fresh = false; let most = 0;
    this.bowls.forEach(({ m }, i) => { const hot = i === on || i === to || Q.mark.includes(i) || good.includes(i), live = can.includes(i); m.color.set(hot ? '#ffc928' : SIDE[i < 7 ? 0 : 1]); m.emissive.set(hot ? '#ffb300' : SIDE[i < 7 ? 0 : 1]); m.emissiveIntensity = hot ? .5 + .7 * beat : live ? .55 + .2 * beat : .08; m.opacity = hot || live ? 1 : .6; });
    // Yerini değiştiren taş yay çizerek gider; toplanan taşlar art arda kalkar.
    const go = (id, key, p, hop, wait = 0) => { let a = this.at[id]; if (!a) a = this.at[id] = { key, from: p, to: p, now: p.clone(), t: 9, hop: 0, wait: 0 }; else if (a.key !== key || snap) { const same = a.key.split('.')[0] === key.split('.')[0]; Object.assign(a, { key, from: a.now.clone(), to: p, t: snap ? 9 : 0, hop: same ? 0 : hop, wait }); } a.t += dt; const u = ease(clamp((a.t - a.wait) / .3, 0, 1)); a.now.lerpVectors(a.from, a.to, u); a.now.y += Math.sin(u * Math.PI) * a.hop; most = Math.max(most, id); };
    Q.cells.forEach((l, i) => l.forEach((id, n) => go(id, i + '.' + n, this.spot(i, n), i % 7 === 6 && Q.phase !== 'ek' ? 1.6 : .7, i % 7 === 6 && Q.phase !== 'ek' ? n % 8 * .035 : 0)));
    Q.air.forEach((id, n) => { const k = Q.move.way[Q.go], p = this.spot(k, n % 7); p.y = 1.5 + (n / 7 | 0) * .4; go(id, 'el' + k + '.' + n, p, 0); });
    const o = this.o3, k0 = this.pit[3].k; for (let id = 0; id < 48; id++) { const a = this.at[id]; if (!a) o.scale.setScalar(.0001); else { o.position.copy(a.now); o.rotation.set(Math.sin(id * 3.1) * .25, id * 1.7, Math.cos(id * 2.3) * .25); o.scale.setScalar(k0 * (.94 + id * 7 % 5 * .03)); } o.updateMatrix(); this.gems.setMatrixAt(id, o.matrix); } this.gems.instanceMatrix.needsUpdate = true; this.gems.count = most + 1;
    this.mascot(Q, duo, t); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Sırası gelince düşünür, taş dağıtırken kolunu tahtaya uzatır.
  mascot(Q, duo, t) {
    const { x, z, s } = this.home, end = Q.phase === 'son', mine = !duo && Q.turn === 1 && !end, think = mine && Q.phase === 'oyna', act = mine && !think, joy = end && (duo || Q.won !== 0), sad = end && !joy, jump = joy ? Math.abs(Math.sin(t * 6)) * .5 * s : 0, wide = this.P.wide, side = wide ? 1 : -1, arm = [.62, -.05, .55 + .25 * Math.sin(t * 9)];
    this.bot.set(pose({ x, y: 1.42 * s - .9 + Math.sin(t * 2.2) * .06 * s + jump, z, s, yaw: side * .28, pitch: -.5, roll: 0, hy: Math.sin(t * .7) * .1 + side * .2, hp: .2, hr: think ? .14 : 0, face: joy ? 'sevinc' : sad ? 'saskin' : think ? 'dusun' : 'gulumse', look: [side * .5, -.5], R: joy ? [-.75, .55, .3] : act && !wide ? [-arm[0], arm[1], arm[2]] : [-.62, -.55, .42], L: joy ? [.75, .55, .3] : act && wide ? arm : think ? [.42, .05, .55] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
}
