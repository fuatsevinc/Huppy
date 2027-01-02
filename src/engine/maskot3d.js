// Maskotun gerçek zamanlı üç boyutlu gövdesi: koşan, zıplayan, kayan robot. Takip kameralı oyunların hepsi bunu kullanabilir (ilk örnek runner3d.js).
// Parçalar tools/maskot/kukla.html ile aynıdır. Aynı eklemdeki parçalar malzemeye göre birleştirilir ki telefonda çizim çağrısı az olsun.
// Yüzü +z'ye bakar, birimi parçanınkidir: boyu yaklaşık 10,6. Kök noktası iki ayağın arasındaki yerdir.
import { BufferGeometry, CapsuleGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, SphereGeometry, SplineCurve, TorusGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Robot } from '../../tools/maskot/robot.js';
import { colors, dress, mine, shell, sleeves } from './kostum3d.js';
import { become, natural, tail } from './karakter3d.js';
const DEG = Math.PI / 180, G = () => new Group(), V2 = (x, y) => new Vector2(x, y), STAND = 4.02;
export const TALL = 10.6;
const B = { arm: [.42, .33, .29], fore: [.27, .35, .3], thigh: [.5, .45, .37], shin: [.34, .42, .45], body: [[.3, .3], [.12, .72], [-.15, 1.0], [-.75, 1.06], [-1.6, .98], [-2.35, .96], [-2.95, 1.04], [-3.45, .95], [-3.8, .55]], belt: [-2.62, .985], chest: [-1.05, .42], depth: .68 };
const put = (g, geo, m, x = 0, y = 0, z = 0, s) => { const o = new Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); g.add(o); return o; };
const turn = pts => new LatheGeometry([V2(.001, pts.at(-1)[0]), ...new SplineCurve([...pts].reverse().map(([y, q]) => V2(q, y))).getPoints(26), V2(.001, pts[0][0])], 32);
const hoop = (g, y, q, w, m) => { const o = put(g, new TorusGeometry(q, w, 10, 36), m, 0, y); o.rotation.x = Math.PI / 2; return o; };

// skip: kendi başına hareket eden alt gruplar; onlar kendi içinde birleştirilir.
function weld(root, skip = []) {
  root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), by = new Map(), gone = []; const walk = o => { if (skip.includes(o)) return; if (o.isMesh && !o.userData.own) { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(back.clone().multiply(o.matrixWorld)); for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); if (o.matrixWorld.determinant() * root.matrixWorld.determinant() < 0) { for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < 3; k++) { const v = a.array[i * 3 + 3 + k]; a.array[i * 3 + 3 + k] = a.array[i * 3 + 6 + k]; a.array[i * 3 + 6 + k] = v; } } if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); gone.push(o); } o.children.slice().forEach(walk); }; walk(root);
  for (const o of gone) { o.removeFromParent(); } for (const [m, list] of by) { const o = new Mesh(mergeGeometries(list), m); o.castShadow = true; root.add(o); } return root;
}
// own: insan ya da hayvan karakterin renkleri (karakter3d.js, natural). Verilirse robotun halkaları, ışığı ve yan panelleri çizilmez.
export function torso(M, navy, own = null) {
  const g = G(), k = G(); k.scale.z = B.depth; g.add(k); g.on = (a, v, off = 0) => { const y = .05 - v * 2.65, q = at(y) + off; return new Vector3(Math.sin(a) * q, y, Math.cos(a) * (at(y) * B.depth + off)); };   // kıyafetlerin oturduğu yüzey
  const cut = B.belt[0], c = new SplineCurve(B.body.map(([y, q]) => V2(q, y))).getPoints(60), at = y => c.reduce((m, p) => Math.abs(p.y - y) < Math.abs(m.y - y) ? p : m).x, part = (list, m, off = 0) => put(k, new LatheGeometry(list.map(p => V2(p.x + off, p.y)).reverse(), 40), m);
  if (own) { part(c.filter(p => p.y > cut - .1), own.shirt); part(c.filter(p => p.y <= cut), navy, .02); hoop(k, cut, B.belt[1] + .01, .06, navy); hoop(k, .14, at(.18) + .03, own.collar ? .15 : .1, own.neck2); put(g, new CylinderGeometry(.3, .36, .9, 24), own.neck, 0, .4); if (own.belly) put(g, shell(g.on, .02, .97, .025, -.8, .8), own.belly); return g; }
  part(c.filter(p => p.y > cut - .1), M.white); part(c.filter(p => p.y <= cut), navy, .02); hoop(k, cut, B.belt[1] + .01, .07, M.teal); hoop(k, .18, at(.18) + .02, .1, M.teal); put(g, new CylinderGeometry(.26, .3, .9, 24), M.dark, 0, .4);
  for (const s of [-1, 1]) { const y0 = cut + .25, y1 = B.chest[0] - .25, n = 20, pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 6; j++) { const y = y0 + (y1 - y0) * i / n, w = Math.sqrt(Math.max(0, 1 - (i / n * 2 - 1) ** 2)), a = s * (1.45 + (j / 6 - .5) * 1.1 * w), q = at(y) + .02; pos.push(Math.sin(a) * q, y, Math.cos(a) * q); } for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j; idx.push(...s > 0 ? [a, a + 1, a + 7, a + 1, a + 8, a + 7] : [a, a + 7, a + 1, a + 1, a + 7, a + 8]); } const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); put(k, geo, M.teal); }
  const [y, q] = B.chest, z = at(y) * B.depth, d = put(g, new CylinderGeometry(q, q * 1.05, .12, 32), M.teal, 0, y, z); d.rotation.x = Math.PI / 2; put(g, new CylinderGeometry(q * .72, q * .72, .05, 32), M.dark, 0, y, z + .06).rotation.x = Math.PI / 2; put(g, new TorusGeometry(q * .5, q * .13, 10, 32), M.glow, 0, y, z + .1); return g;
}
function limb(M, L, [a, b, c], { ring = 0, ball = 0, pad = 0 } = {}) {
  const g = G(); put(g, new SphereGeometry(ball || a, 28, 18), ball ? M.dark : M.white); const t = -ball * .75; put(g, turn(ball ? [[t + .05, a * .8], [t - .12, a], [-L * .5, b], [-L * .86, c], [-L + .1, c * .86]] : [[0, a], [-L * .3, a * .97], [-L * .62, b], [-L * .93, c], [-L + .02, c * .7]]), M.white);
  if (ring) hoop(g, ring, ring > -L * .5 ? a : c, .07, M.teal); if (pad) put(g, new SphereGeometry(1, 24, 16), M.teal, 0, -.02, a * .55, [a * .86, a * .95, a * .62]); return g;
}
// Kıyafetin kol ve bacaklardaki halkaları: tek renkse iki kalın halka, çok renkse hepsi sırayla.
function wrap(g, L, [a, b, c], mats) { const n = mats.length > 1 ? Math.max(3, mats.length) : 2; if (mats.length) for (let i = 0; i < n; i++) { const t = .3 + .5 * i / (n - 1), q = t < .5 ? a + (b - a) * t * 2 : b + (c - b) * (t - .5) * 2, o = put(g, new CylinderGeometry(q + .07, q + .07, L * .5 / n, 24), mats[i % mats.length], 0, -L * t); o.userData.ring = 1; } return g; }
function shoe(M, sole) {
  const g = G(); put(g, turn([[.32, .3], [.2, .36], [-.05, .36], [-.2, .3]]), M.dark); put(g, new SphereGeometry(1, 28, 18), M.white, 0, -.14, .16, [.4, .33, .62]); put(g, new SphereGeometry(1, 28, 18), M.teal, 0, -.17, .5, [.385, .27, .36]); put(g, new SphereGeometry(1, 28, 18), sole, 0, -.36, .22, [.46, .13, .74]); put(g, new SphereGeometry(1, 28, 18), M.teal, 0, -.42, .22, [.45, .1, .73]); g.scale.setScalar(1.12); return g;
}
// Duruşlar. t: uyluk, k: diz, a: omuz öne, w: kol yana, e: dirsek; hepsi derece, [sol, sağ]. lean öne eğilme, y kalçanın yerden yüksekliği.
export const POSES = {
  zipla: { t: [78, 18], k: [92, 62], a: [150, 128], w: [28, 34], e: [18, 26], lean: 8, y: STAND, sway: 0 }, inis: { t: [52, 34], k: [62, 78], a: [62, 48], w: [82, 86], e: [20, 24], lean: 4, y: STAND, sway: 0 },
  kay: { t: [92, 84], k: [6, 40], a: [-40, 40], w: [42, 62], e: [28, 22], lean: -48, y: 1.05, sway: 0 }, sendele: { t: [44, -28], k: [30, 52], a: [120, 70], w: [66, 82], e: [22, 30], lean: 24, y: STAND - .35, sway: 14 },
  dur: { t: [0, 0], k: [4, 4], a: [4, 4], w: [14, 14], e: [22, 22], lean: 0, y: STAND, sway: 0 }, sevin: { t: [2, 2], k: [6, 6], a: [0, 0], w: [152, 152], e: [14, 14], lean: 0, y: STAND, sway: 0 },
};
// u: adımın yeri, bir tam tur iki adımdır. big: hız arttıkça adım büyür.
export function stride(u, big = 1) { const leg = v => [48 * big * Math.sin(v) + 12, 22 + 78 * big * Math.max(0, Math.cos(v)) ** 1.4 + (Math.sin(v) > .5 ? 26 * (Math.sin(v) - .5) * 2 : 0)], [t1, k1] = leg(u), [t2, k2] = leg(u + Math.PI), s = Math.sin(u); return { t: [t1, t2], k: [k1, k2], a: [-46 * big * s + 4, 46 * big * s + 4], w: [16, 16], e: [88, 88], lean: 9 + 5 * big, y: STAND - .34 + .34 * Math.abs(s), sway: 6 * s }; }

// code: oyuncunun robot tasarımı (src/data/kostum.js). Verilmezse seçili karttaki; rakip ve yardımcı robotlar '' ile bildiğimiz maskot kalır.
export class Maskot {
  constructor(code = mine()) {
    const bot = this.bot = new Robot(colors(code)), M = bot.M, S = sleeves(code, bot), navy = S.part('b') === M ? new MeshPhysicalMaterial({ color: '#2b2560', roughness: .5, clearcoat: .5 }) : S.part('b').white, sole = new MeshPhysicalMaterial({ color: '#fff', roughness: .6 }); this.root = G(); const hip = this.hips = G(), trunk = this.trunk = G(); this.root.add(hip); hip.add(trunk);
    if (S.being) become(code, bot); const body = torso(M, navy, S.being && bot.own); body.scale.set(1.08, .8, 1.08); body.position.y = 2.64; const pack = G(); pack.position.set(0, 1.55, -.98); put(pack, new CapsuleGeometry(.62, .72, 8, 28), M.teal, 0, 0, 0, [1.12, 1, .62]); put(pack, new CapsuleGeometry(.3, .3, 8, 24), M.gold, 0, .05, -.3, [1.2, 1, .5]); for (const q of [-1, 1]) put(pack, new CylinderGeometry(.17, .22, .3, 18), M.dark, q * .4, -1.02, 0); const chest = G(), back = G(); this.moving = []; this.worn = {}; back.position.set(0, 1.55, -.8); chest.add(body); trunk.add(this.pack = weld(pack));
    if (code) { const d = dress(code, bot, { head: bot.head, body, on: body.on, u: 1.06, back }); this.moving = d.moving; this.worn = { bas: d.cap, sirt: d.pack ? null : back }; this.pack.visible = d.pack; }
    if (S.being) tail(code, bot, body, [0, -2.35, -.62], 1);
    trunk.add(weld(chest)); if (this.worn.sirt) { const own = this.moving.map(m => m[0]); trunk.add(weld(back, own)); own.forEach(o => weld(o)); }
    const h0 = bot.arm.R.hand; h0.removeFromParent(); h0.curl(.8); h0.position.set(0, .06, 0); h0.quaternion.identity(); h0.rotation.z = Math.PI; h0.scale.setScalar(2.35); h0.traverse(o => { if (o.material === M.white || S.being && o.material) o.material = S.part('e').white; }); const fist = G(); fist.add(h0); weld(fist); this.legs = []; this.arms = [];
    for (const s of [1, -1]) {
      const thigh = G(), knee = G(), foot = weld((() => { const g = G(); g.add(shoe(S.part('a'), sole)); return g; })()); thigh.add(wrap(limb(S.part('b'), 1.75, B.thigh), 1.75, B.thigh, S.rings('b'))); weld(thigh); thigh.position.set(s * .6, .1, 0); const sh = limb(S.part('c'), 1.8, B.shin, { ball: B.shin[0] * .95, pad: 1 }); hoop(sh, -1.58, B.shin[2] * .98, .08, M.teal); wrap(sh, 1.8, B.shin, S.rings('c')); knee.add(sh); weld(knee); knee.position.y = -1.75; thigh.add(knee); foot.position.y = -1.8; foot.rotation.y = .12 * s; knee.add(foot); hip.add(thigh); this.legs.push({ hip: thigh, knee, foot });
      const up = G(), lo = G(), h = fist.clone(true); up.add(wrap(limb(S.part('u'), 1.3, B.arm, { ring: -.4 }), 1.3, B.arm, S.rings('u'))); weld(up); up.position.set(s * 1.24, 2.45, 0); lo.add(wrap(limb(S.part('k'), 1.2, B.fore, { ball: B.fore[0], ring: -1.02 }), 1.2, B.fore, S.rings('k'))); weld(lo); lo.position.y = -1.3; up.add(lo); h.position.y = -1.2; h.scale.x = s; lo.add(h); trunk.add(up); this.arms.push({ sh: up, el: lo });
    }
    // Baş: yüz ekranı ve ışıyan kareler ayrı kalır.
    const head = bot.head; head.removeFromParent(); head.position.set(0, .1, 0); head.scale.setScalar(1.95); const neck = this.neck = G(); neck.position.y = 4.35; trunk.add(neck); neck.add(head); bot.visor.userData.own = true; bot.ant.removeFromParent(); if (this.worn.bas) weld(this.worn.bas); weld(head, [this.worn.bas]); weld(bot.ant); head.add(bot.ant); this.pose = null; this.face('bak'); this.root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (o !== bot.visor && o.material !== M.glow) o.castShadow = true; } });
  }
  face(f, blink = 0) { this.bot.set({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, hy: 0, hp: 0, hr: 0, s: 1, R: [-1, -1, 0], L: [1, -1, 0], Rp: [1, 0, 0], Lp: [-1, 0, 0], Rc: 0, Lc: 0, Rb: [0, 0], Lb: [0, 0], look: [0, 0], face: f, swirl: 0 }, 0, { blink }); }
  // Oyunun kendi şapkası ya da sırt eşyası varsa oyuncununki çıkarılır: bare('bas'), bare('sirt').
  bare(part) { const o = this.worn[part]; if (o) o.visible = false; if (part === 'bas') this.bot.ant.visible = true; else this.pack.visible = true; }
  // q: istenen duruş. k: ona doğru ne kadar gidilecek (1: hemen). Duruşlar birbirine kayarak geçer.
  move(q, k = 1) {
    const p = this.pose ||= structuredClone(q), m = (a, b) => a + (b - a) * k; for (const n of ['t', 'k', 'a', 'w', 'e']) for (const i of [0, 1]) p[n][i] = m(p[n][i], q[n][i]); for (const n of ['lean', 'y', 'sway']) p[n] = m(p[n], q[n]);
    for (const [, f] of this.moving) f(performance.now() / 1000, p.lean * DEG); this.hips.position.y = p.y; this.trunk.rotation.set(p.lean * DEG, p.sway * DEG, 0); this.neck.rotation.set(-p.lean * DEG * .7, -p.sway * DEG * .8, 0); this.legs.forEach((l, j) => { l.hip.rotation.x = -p.t[j] * DEG; l.knee.rotation.x = p.k[j] * DEG; l.foot.rotation.x = (p.t[j] - p.k[j] + 6) * DEG * .45; }); this.arms.forEach((l, j) => { l.sh.rotation.set(-p.a[j] * DEG, 0, (j ? -1 : 1) * p.w[j] * DEG, 'ZXY'); l.el.rotation.x = -p.e[j] * DEG; });
  }
}
