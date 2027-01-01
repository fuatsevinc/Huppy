// Robot Defilesi'nin raf resimleri: robot tasarımının kendi parçaları. Başlık kafada, kıyafet gövdede, sırt eşyası tek başına görünür.
import { THREE, G, at } from './kit.js';
import { Maskot, POSES } from '../../src/engine/maskot3d.js';
import { NAMES, code } from '../../src/engine/catwalk-rules.js';
const bot = wear => { const m = new Maskot(code(wear)); m.move(POSES.dur); m.face('sevinc'); return m; };
// Görünen parçalar kareyi doldurur: parts kutusu ortaya alınır, uzun kenarı size birim olur.
const fit = (o, parts, ry, size = 172, rx = .1, grow = 0) => { const g = G(at(o, 0, 0, 0, rx, ry)); g.updateMatrixWorld(true); const b = new THREE.Box3(); for (const p of parts) b.expandByObject(p); b.expandByScalar(grow); const c = b.getCenter(new THREE.Vector3()), v = b.getSize(new THREE.Vector3()), k = size / Math.max(v.x, v.y); g.position.set(-c.x * k, -c.y * k, -c.z * k); g.scale.setScalar(k); return G(g); };
const only = {
  bas: v => { const m = bot({ bas: v }), o = m.neck; o.removeFromParent(); return fit(o, [m.bot.visor, m.worn.bas], .32, 168, .1, .32); },
  kiyafet: v => { const m = bot({ kiyafet: v }), o = m.trunk; m.neck.removeFromParent(); m.pack.removeFromParent(); m.arms.forEach(a => a.sh.removeFromParent()); o.removeFromParent(); return fit(o, [o], .3); },
  sirt: v => { const o = bot({ sirt: v }).worn.sirt; o.removeFromParent(); return fit(o, [o], v === 'kuyruk' ? Math.PI - 1 : Math.PI - .35, 178); },
};
export const DF_ART = { ...Object.fromEntries(['bas', 'kiyafet', 'sirt'].flatMap(r => NAMES[r].map(v => [`${r[0]}-${v}`, () => only[r](v)]))), vitrin: () => { const m = bot({ bas: 'kahraman', kiyafet: 'kahraman', sirt: 'pelerin' }); m.move(POSES.sevin); return fit(m.root, [m.root], .3, 186, .04); } };
