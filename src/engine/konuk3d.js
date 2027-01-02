// Ortak alanda öbür oyuncuların kendi tasarladığı robotlar (src/data/kostum.js). Kalabalık tek kalıptan çizilir; tasarımı olanlardan oyuncuya en yakın birkaçı burada giyinik çizilir.
// Giyinik robotun parçaları eklem başına tek parçada birleşir ve sadeleşir ki telefonu yormasın. Yüz ekranı ve cam başlık ayrı kalır.
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshPhysicalMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose } from '../../tools/maskot/robot.js';
import { valid } from '../data/kostum.js';
import { dressed } from './kostum3d.js';
import { Maskot } from './maskot3d.js';
export const GUESTS = 4;          // aynı anda giyinik çizilen en çok oyuncu
const KEEP = 8, GAP = .5;         // bellekte tutulan robot; iki robotun kurulması arasındaki saniye (kurmak kısa süre takabilir)

// Aynı küçük küpün içine ve aynı renge düşen, aynı yana bakan noktaları birleştirir (kalkan gibi ince parçaların iki yüzü karışırsa kararır): kalabalıkta küçük görünen robotlar telefonu yormasın.
export function thin(g, cell) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, at = new Map(), p = [], n = [], c = [], k = [], ix = []; for (let i = 0; i < P.length; i += 3) { const key = [P[i], P[i + 1], P[i + 2]].map(v => Math.round(v / cell)).join() + (N[i + 2] < 0 ? '-' : '|') + C[i].toFixed(2) + C[i + 1].toFixed(2) + C[i + 2].toFixed(2); let j = at.get(key); if (j === undefined) { at.set(key, j = k.length); k.push(0); p.push(0, 0, 0); n.push(0, 0, 0); c.push(C[i], C[i + 1], C[i + 2]); } k[j]++; for (let q = 0; q < 3; q++) { p[j * 3 + q] += P[i + q]; n[j * 3 + q] += N[i + q]; } ix.push(j); }
  k.forEach((v, j) => { const l = Math.hypot(n[j * 3], n[j * 3 + 1], n[j * 3 + 2]) || 1; for (let q = 0; q < 3; q++) { p[j * 3 + q] /= v; n[j * 3 + q] /= l; } }); const I = []; for (let i = 0; i < ix.length; i += 3) { const [a, b, d] = [ix[i], ix[i + 1], ix[i + 2]]; if (a !== b && b !== d && a !== d) I.push(a, b, d); }
  const o = new BufferGeometry(); o.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); o.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); o.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); o.setIndex(I); return o;
}

// Bir grubun bütün parçaları tek parça olur; stop: kendi başına dönen eklemler, onlara girilmez.
function fuse(root, look, cell, stop = []) {
  const back = root.matrixWorld.clone().invert(), list = [], keep = [], all = []; const walk = o => {
    if (o !== root && stop.includes(o) || !o.visible) return; const m = o.material; if (o.isMesh || o.isSprite) all.push(o); if (o.isMesh && (m.emissiveMap || m.transparent)) { if (m.emissiveMap || m.opacity > .05) keep.push(o); } else if (o.isMesh && m.color) {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), t = back.clone().multiply(o.matrixWorld), n = g.attributes.position.count, C = new Float32Array(n * 3); g.applyMatrix4(t); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
      if (t.determinant() < 0) for (const a of Object.values(g.attributes)) for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { const v = a.array[i * 3 + 3 + k]; a.array[i * 3 + 3 + k] = a.array[i * 3 + 6 + k]; a.array[i * 3 + 6 + k] = v; } for (let i = 0; i < n; i++) C.set([m.color.r, m.color.g, m.color.b], i * 3); g.setAttribute('color', new BufferAttribute(C, 3)); list.push(g);
    } o.children.forEach(walk);
  }; walk(root); const parts = keep.map(o => { const p = new Mesh(o.geometry, o.material); p.matrixAutoUpdate = false; p.matrix.copy(back.clone().multiply(o.matrixWorld)); p.renderOrder = o.renderOrder; return p; }); for (const o of all) o.removeFromParent();
  if (list.length) { const o = new Mesh(thin(mergeGeometries(list), cell), look); o.castShadow = true; parts.push(o); for (const g of list) g.dispose(); } for (const p of parts) { p.frustumCulled = false; root.add(p); } return parts;
}

export class Guests {
  // walks: yürüyen maskot mu (parkur, tuval), havada süzülen robot mu (konvoy).
  constructor(scene, walks) { this.s = scene; this.walks = walks; this.all = new Map(); this.look = new MeshPhysicalMaterial({ vertexColors: true, roughness: .32, clearcoat: .6 }); this.wait = 0; }
  make(code) {
    if (this.walks) { const M = new Maskot(code), J = [M.trunk, M.neck, ...M.legs.flatMap(l => [l.hip, l.knee]), ...M.arms.flatMap(a => [a.sh, a.el])]; M.root.updateMatrixWorld(true); return { root: M.root, man: M, parts: J.flatMap(j => fuse(j, this.look, .2, J)) }; }
    const bot = dressed(code), root = new Group(); bot.set(pose({ x: 0, y: 0, z: 0, yaw: 0, pitch: .3, s: 1.16, hp: -.2, face: 'mutlu', R: [-.86, -.5, -.32], L: [.86, -.5, -.32] }), 0, {}); root.add(bot.root); root.updateMatrixWorld(true); return { root, parts: fuse(root, this.look, .06) };
  }
  // Bu karede giyinik çizilecekler. list: [{ id, look, d }], d oyuncuya uzaklık. Döner: numara → robot. Kurulamayan ya da sırası gelmeyen kalabalıktaki gibi çizilir.
  pick(list, dt, most = GUESTS) {
    this.wait -= dt; const out = new Map(); for (const g of this.all.values()) g.root.visible = false;
    for (const q of list.filter(q => valid(q.look)).sort((a, b) => a.d - b.d).slice(0, most)) {
      let g = this.all.get(q.id); if (g && g.code !== q.look) { this.drop(q.id); g = null; } if (!g) { if (this.wait > 0) continue; this.wait = GAP; g = this.make(q.look); g.code = q.look; this.s.add(g.root); } this.all.delete(q.id); this.all.set(q.id, g); g.root.visible = true; out.set(q.id, g);
    }
    for (const id of this.all.keys()) { if (this.all.size <= KEEP) break; if (!out.has(id)) this.drop(id); } return out;
  }
  drop(id) { const g = this.all.get(id); if (!g) return; this.all.delete(id); this.s.remove(g.root); for (const p of g.parts) { p.geometry.dispose(); if (p.material !== this.look) { p.material.emissiveMap?.dispose(); p.material.map?.dispose(); p.material.dispose(); } } }
}
// Kalabalık için hesaplanan duruşu ve yeri giyinik robota geçirir; kalabalıktaki eşi görünmez olur.
export function wearAs(g, P) { const M = g.man; M.pose = null; M.move(P.pose, 1); M.root.position.copy(P.root.position); M.root.rotation.copy(P.root.rotation); M.root.scale.copy(P.root.scale); P.root.scale.setScalar(1e-4); }
