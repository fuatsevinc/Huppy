// Oyuncunun tasarladığı robotun üç boyutlu parçaları: başlıklar, kıyafetler, sırta takılanlar. Liste, fiyat ve kod biçimi src/data/kostum.js içindedir.
// Aynı parçalar iki gövdeye oturur: koşan maskot (maskot3d.js) ve havada süzülen robot (tools/maskot/robot.js).
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { BACK, BODY, HEAD, LIGHT, SUIT, TRIM, read, valid } from '../data/kostum.js';
import { players } from '../scripts/oyuncu.js';
import { PROPS, Robot, star } from '../../tools/maskot/robot.js';
const TAU = Math.PI * 2, V = (x, y, z = 0) => new Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t;

// Seçili karttaki tasarımın kodu; kart ya da tasarım yoksa boş yazı.
export const mine = () => valid(players.mine?.robot);
// Koddaki renkler, Robot ve Maskot'un beklediği biçimde.
export function colors(code) { if (!valid(code)) return {}; const l = read(code); return { white: BODY[l.govde], teal: TRIM[l.renk], light: l.isik ? LIGHT[l.isik] : '' }; }

// ---- yardımcılar
class Kit {
  constructor(bot) { this.bot = bot; this.M = bot.M; this.mats = {}; }
  mat(c, o = {}) { const k = c + JSON.stringify(o); return this.mats[k] ||= new MeshPhysicalMaterial({ color: c === 'renk' ? this.M.teal.color : c, roughness: .45, clearcoat: .5, clearcoatRoughness: .2, side: DoubleSide, ...o }); }
  cloth(c) { return this.mat(c, { roughness: .8, clearcoat: 0, sheen: .6 }); }
  metal(c) { const gold = c === '#ffcf3a'; return this.mat(c, { roughness: .22, metalness: gold ? .55 : .75, clearcoat: 1, ...(gold && { emissive: '#7a4a00', emissiveIntensity: .45 }) }); }   // sarı altın karanlıkta kahverengiye dönmesin
  add(g, geo, m, x = 0, y = 0, z = 0, r, s) { const o = new Mesh(geo, m); o.position.set(x, y, z); if (r) o.rotation.set(...r); if (s) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.castShadow = true; g.add(o); return o; }
}
// Gövdeyi saran kumaş: v0 boyundan, v1 kemere doğru; on(açı, v, pay) gövdenin yüzeyidir.
function shell(on, v0, v1, off, a0 = 0, a1 = TAU, flare = null) {
  const n = Math.max(8, Math.round(44 * (a1 - a0) / TAU)), m = Math.max(3, Math.round(18 * (v1 - v0))), pos = [], idx = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), t = j / m, p = on(a, lerp(v0, v1, t), off + (flare ? flare(t, a) : 0)); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const slab = (draw, depth, bevel = .03) => { const s = new Shape(); draw(s); return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -depth / 2); };
// Ucuna doğru incelen boru.
function taper(pts, r, end = .05, n = 36, k = 14) {
  const c = new CatmullRomCurve3(pts), g = new TubeGeometry(c, n, r, k), p = g.attributes.position; for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), s = lerp(1, end, (i / n) ** 1.2); for (let j = 0; j <= k; j++) { const q = i * (k + 1) + j; p.setXYZ(q, o.x + (p.getX(q) - o.x) * s, o.y + (p.getY(q) - o.y) * s, o.z + (p.getZ(q) - o.z) * s); } } g.computeVertexNormals(); return g;
}
const RX = 1, RY = .83, RZ = .9, dome = (off, th) => new SphereGeometry(1, 44, 18, 0, TAU, 0, th).scale(RX + off, RY + off, RZ + off);

// ---- başlıklar: birim robotun kafasıdır, merkezi (0, 0, 0), yüzü +z. Anteni açıkta kalanlar BARE içindedir.
const BARE = ['yok', 'kedi', 'kulaklik', 'cicek', 'cam', 'tac'];
const old = n => (k, g) => { const p = PROPS[n](k.bot); g.add(p.g); };
const HEADS = {
  sapka: old('sapka'), bere: old('bere'), parti: old('parti'), kulaklik: old('kulaklik'), tac: old('tac'),
  kedi(k, g) { for (const s of [-1, 1]) { const e = new Group(); e.position.set(s * .56, .72, -.02); e.rotation.set(0, s * .12, -s * .36); g.add(e); k.add(e, new ConeGeometry(.31, .56, 4, 1).rotateY(Math.PI / 4), k.mat('renk'), 0, .14, 0, null, [1, 1, .55]); k.add(e, new ConeGeometry(.2, .4, 4, 1).rotateY(Math.PI / 4), k.cloth('#ffb3cf'), 0, .1, .09, null, [1, 1, .55]); } },
  cicek(k, g) {
    const at = i => i / 11 * TAU, w = g; k.add(w, new TorusGeometry(1, .06, 10, 60).rotateX(Math.PI / 2), k.cloth('#2f9e4f'), 0, .47, -.02, null, [.86, 1, .78]);
    for (let i = 0; i < 11; i++) { const a = at(i), f = new Group(); f.position.set(Math.sin(a) * .87, .5, Math.cos(a) * .79 - .02); f.rotation.set(0, a, 0); w.add(f); const c = k.cloth(['#ff6fae', '#ffffff', '#ffc93a'][i % 3]), b = i % 2 ? .82 : 1; for (let j = 0; j < 5; j++) { const t = j / 5 * TAU; k.add(f, new SphereGeometry(.1 * b, 12, 8), c, Math.sin(t) * .115 * b, Math.cos(t) * .115 * b, .05, null, [1, 1, .5]); } k.add(f, new SphereGeometry(.07 * b, 12, 8), k.cloth(i % 3 === 2 ? '#ff8a1c' : '#ffc93a'), 0, 0, .09); }
  },
  kask(k, g) {
    const red = k.mat('#e3202f'), gold = k.metal('#ffc13a'); g.rotation.x = -.12; k.add(g, dome(.09, 1.16), red); k.add(g, new CylinderGeometry(1.2, 1.3, .07, 48), red, 0, .37, -.1, null, [1, 1, 1.06]); k.add(g, new TorusGeometry(1.01, .035, 10, 60).rotateX(Math.PI / 2), k.mat('#ffe14a'), 0, .45, 0, null, [1, 1, .92]);
    k.add(g, new TorusGeometry(.93, .075, 12, 40, Math.PI * .62).rotateZ(Math.PI * .19).rotateY(Math.PI / 2), red, 0, .02, 0); const b = k.add(g, slab(s => { s.moveTo(0, -.22); s.quadraticCurveTo(.24, -.08, .21, .2); s.quadraticCurveTo(.08, .16, 0, .24); s.quadraticCurveTo(-.08, .16, -.21, .2); s.quadraticCurveTo(-.24, -.08, 0, -.22); }, .04), gold, 0, .7, .78); b.rotation.x = -.42; k.add(g, star(.09, .03), red, 0, .72, .85, [-.42, 0, 0]);
  },
  korsan(k, g) {
    const dark = k.cloth('#25213a'), gold = k.metal('#ffc13a'), white = k.mat('#ffffff'); g.rotation.x = -.1; k.add(g, dome(.06, 1.12), dark); const edge = [V(-1.42, .44), V(-1.0, .78), V(-.5, 1.18), V(0, 1.36), V(.5, 1.18), V(1.0, .78), V(1.42, .44)];
    for (const [z, r] of [[.62, -.16], [-.66, .16]]) { const p = new Group(); p.position.z = z; p.rotation.x = r; g.add(p); k.add(p, slab(s => { s.moveTo(-1.42, .42); s.quadraticCurveTo(0, .28, 1.42, .42); s.splineThru([...edge].reverse().slice(1)); }, .09, .04), dark); k.add(p, new TubeGeometry(new CatmullRomCurve3(edge), 50, .05, 8), gold); }
    const f = new Group(); f.position.set(0, .78, .82); f.rotation.x = -.16; g.add(f); for (const s of [-1, 1]) k.add(f, new CapsuleGeometry(.032, .5, 6, 12), white, 0, -.04, 0, [0, 0, s * 1.05]); k.add(f, new SphereGeometry(.17, 20, 14), white, 0, .04, .02, null, [1, .95, .55]); k.add(f, new SphereGeometry(.09, 16, 10), white, 0, -.1, .03, null, [1.1, .8, .7]); for (const s of [-1, 1]) k.add(f, new SphereGeometry(.043, 12, 8), dark, s * .067, .03, .1);
  },
  buyucu(k, g) {
    const c = k.cloth('#5a2fd0'), gold = k.metal('#ffc13a'), cone = new ConeGeometry(.8, 1.75, 40, 12), p = cone.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.max(0, (p.getY(i) + .875) / 1.75); p.setX(i, p.getX(i) + .42 * h ** 2.4); p.setZ(i, p.getZ(i) - .3 * h ** 2.2); } cone.computeVertexNormals(); g.rotation.x = -.16;
    k.add(g, cone, c, 0, 1.25, -.02); k.add(g, new CylinderGeometry(1.28, 1.36, .07, 48), c, 0, .42, -.02); k.add(g, new TorusGeometry(.79, .075, 12, 50).rotateX(Math.PI / 2), gold, 0, .5, -.02); for (const [x, y, z, r, a] of [[-.22, .88, .62, .14, 0], [.26, 1.2, .44, .11, .2], [-.02, 1.52, .2, .09, 0], [.25, .88, -.68, .14, Math.PI], [-.2, 1.2, -.55, .11, Math.PI]]) k.add(g, star(r, .03), gold, x, y, z, [a ? .3 : -.4, a, .2]);
  },
  dino(k, g) {
    const c = k.cloth('#3fb950'), o = k.cloth('#ff9a2f'); g.rotation.x = -.14; k.add(g, dome(.06, 1.3), c); for (const s of [-1, 1]) { k.add(g, new SphereGeometry(.22, 20, 14), c, s * .44, .78, .3); k.add(g, new SphereGeometry(.16, 18, 12), k.mat('#ffffff'), s * .44, .82, .4); k.add(g, new SphereGeometry(.085, 14, 10), k.mat('#1b1830'), s * .43, .84, .52); k.add(g, new SphereGeometry(.04, 10, 8), k.mat('#22702f'), s * .1, .62, .73); }
    for (let i = 0; i < 6; i++) { const a = .1 + i * .36, q = i === 0 || i === 5 ? .7 : 1; k.add(g, new ConeGeometry(.17 * q, .4 * q, 4, 1), o, 0, Math.cos(a) * (RY + .2), -Math.sin(a) * (RZ + .2), [-a, 0, 0], [.55, 1, 1.15]); }
  },
  kahraman(k, g) {
    const c = k.mat('#e3202f'), gold = k.metal('#ffc13a'); g.rotation.x = -.14; k.add(g, dome(.05, 1.14), c); k.add(g, new TorusGeometry(.96, .045, 10, 60).rotateX(Math.PI / 2), gold, 0, .37, 0, null, [1, 1, .9]); k.add(g, star(.19, .05), gold, 0, .66, .74, [-.6, 0, 0]);
    const w = () => slab(s => { s.moveTo(0, -.1); s.quadraticCurveTo(-.36, .1, -.62, .62); s.quadraticCurveTo(-.3, .5, -.2, .46); s.quadraticCurveTo(-.3, .4, -.2, .28); s.quadraticCurveTo(.1, .3, .2, .06); s.quadraticCurveTo(.14, -.1, 0, -.1); }, .05, .025); for (const s of [-1, 1]) k.add(g, w().rotateY(Math.PI / 2), gold, s * 1.0, .4, -.02, [0, Math.PI, -s * -.14]);
  },
  cam(k, g) {
    const b = k.add(g, new SphereGeometry(1.4, 48, 30), k.mat('#e6f7ff', { transparent: true, opacity: .16, roughness: .03, clearcoat: 1, side: 0, depthWrite: false }), 0, .08, 0); b.castShadow = false; b.renderOrder = 4; const y = -.86;
    k.add(g, new TorusGeometry(.98, .1, 14, 60).rotateX(Math.PI / 2), k.mat('#ffffff'), 0, y, 0); k.add(g, new TorusGeometry(1.03, .045, 10, 60).rotateX(Math.PI / 2), k.mat('renk'), 0, y + .11, 0); k.add(g, new CylinderGeometry(.96, .8, .16, 40, 1, true), k.mat('#ffffff'), 0, y - .1, 0);
  },
  altin(k, g) { HEADS.migfer(k, g, '#ffcf3a', '#fff6d0'); },
  migfer(k, g, main = '#c3cbdc', edge = '#ffc13a', plume = '#e3202f') {
    const c = k.metal(main), gold = k.metal(edge); g.rotation.x = -.1; k.add(g, dome(.07, 1.2), c); k.add(g, new TorusGeometry(1.0, .055, 10, 60).rotateX(Math.PI / 2), gold, 0, .33, 0, null, [1, 1, .92]); const part = (a, b, t) => new SphereGeometry(1, 20, 14, a, b - a, 1.18, t - 1.18).scale(RX + .07, RY + .07, RZ + .07); k.add(g, part(-.95, .42, 2.25), c); k.add(g, part(Math.PI - .42, Math.PI + .95, 2.25), c); k.add(g, part(Math.PI + .9, TAU - .9, 2.25), c);
    k.add(g, taper([V(0, .86, .3), V(0, 1.34, .1), V(0, 1.42, -.45), V(0, 1.02, -1.02), V(0, .42, -1.32)], .24, .1), k.cloth(plume), 0, 0, 0, null, [.75, 1, 1]);
  },
};

// ---- kıyafetler: on gövdenin yüzeyi, u gövdenin yarı genişliği, g gövdenin grubu.
const SUITS = {
  atki(k, g, on, u) { const c = k.cloth('#ff7a1f'), q = on(0, .02, 0), w = on(Math.PI / 2, .02, 0).x; k.add(g, new TorusGeometry(1, .24, 14, 48).rotateX(Math.PI / 2), c, 0, q.y + .1 * u, 0, null, [w * .92, u * .9, q.z * .98]); k.add(g, shell(on, 0, .56, .13 * u, .16, .6), c); k.add(g, shell(on, .4, .46, .15 * u, .15, .61), k.cloth('#ffd84a')); k.add(g, shell(on, .5, .56, .15 * u, .15, .61), k.cloth('#ffd84a')); },
  forma(k, g, on, u) {
    k.add(g, shell(on, -.04, 1, .04 * u), k.mat('renk')); const w = k.cloth('#ffffff'); for (const s of [-1, 1]) k.add(g, shell(on, .06, 1, .055 * u, s * 1.35 - .11, s * 1.35 + .11), w); k.add(g, shell(on, .93, 1, .06 * u), w); k.add(g, shell(on, -.05, .02, .06 * u), w);
    // Önde ve arkada 7 numara.
    for (const a of [0, Math.PI]) { const p = on(a, a ? .5 : .68, .07 * u), n = new Group(); n.position.copy(p); n.rotation.y = a; n.scale.setScalar(u * (a ? 1.5 : .8)); g.add(n); k.add(n, slab(s => { s.moveTo(-.24, .32); s.lineTo(.24, .32); s.lineTo(.24, .19); s.lineTo(.02, -.32); s.lineTo(-.13, -.32); s.lineTo(.08, .18); s.lineTo(-.24, .18); s.lineTo(-.24, .32); }, .03, .015), w); }
  },
  cizgili(k, g, on, u) { const n = 9; for (let i = 0; i < n; i++) k.add(g, shell(on, lerp(-.04, 1, i / n), lerp(-.04, 1, (i + 1) / n), (.04 + i * .0004) * u), k.cloth(i % 2 ? '#ffffff' : '#e3303f')); k.add(g, shell(on, .9, 1.02, .08 * u), k.mat('#4a2c1a')); const p = on(0, .96, .11 * u); k.add(g, new TorusGeometry(.13 * u, .035 * u, 8, 4), k.metal('#ffc13a'), p.x, p.y, p.z, [0, 0, Math.PI / 4]); },
  tutu(k, g, on, u) {
    const pink = k.cloth('#ff7fb6'), soft = k.cloth('#ffc4de'); k.add(g, shell(on, .12, 1, .04 * u), pink); for (const [v, l, r, c, q] of [[.78, .2, .72, soft, 0], [.84, .2, .84, pink, .3]]) k.add(g, shell(on, v, v + l, .05 * u, 0, TAU, (t, a) => u * (r * t ** .7 + .07 * t * Math.sin(a * 14 + q))), c); k.add(g, shell(on, .74, .8, .07 * u), k.metal('#ffc13a')); const p = on(0, .12, .08 * u); for (const s of [-1, 1]) k.add(g, new SphereGeometry(.13 * u, 14, 10), soft, s * .12 * u, p.y, p.z, [0, 0, s * .4], [1.1, .7, .5]);
  },
  mont(k, g, on, u) {
    k.add(g, shell(on, -.04, 1.03, .05 * u, .07, TAU - .07), k.cloth('#e8a324')); for (const v of [.36, .8]) { k.add(g, shell(on, v, v + .13, .065 * u, .07, TAU - .07), k.cloth('#e6ff3a')); k.add(g, shell(on, v + .04, v + .09, .075 * u, .07, TAU - .07), k.metal('#dfe6ee')); } k.add(g, shell(on, -.1, .05, .1 * u, .1, TAU - .1), k.cloth('#5a3b1c')); for (const v of [.2, .56, .72, .94]) { const p = on(.13, v, .09 * u); k.add(g, new SphereGeometry(.05 * u, 10, 8), k.metal('#ffc13a'), p.x, p.y, p.z); }
  },
  karin(k, g, on, u) { k.add(g, shell(on, -.04, 1.02, .04 * u), k.cloth('#3fb950')); for (let i = 0; i < 5; i++) { const v = .1 + i * .18, w = .62 + .12 * Math.sin((i + .6) / 5 * Math.PI); k.add(g, shell(on, v, v + .165, .06 * u, -w, w), k.cloth(i % 2 ? '#ffe07a' : '#fff0b0')); } },
  yildizli(k, g, on, u) {
    k.add(g, shell(on, -.04, 1.16, .05 * u, 0, TAU, (t, a) => u * (.3 * t ** 3 + .03 * t * Math.sin(a * 9))), k.cloth('#5a2fd0')); k.add(g, shell(on, .72, .8, .19 * u), k.metal('#ffc13a')); const l = [[-.55, .25], [.6, .3], [.35, .58], [-.4, .6], [1.6, .4], [-1.6, .5], [2.5, .3], [3.3, .55], [-2.6, .58], [2.9, .12], [-.3, .98], [.5, 1.02], [3, .98], [-2.3, 1.0]]; for (const [a, v] of l) { const p = on(a, v, (v > .8 ? .24 : .1) * u); k.add(g, star(.085 * u, .02 * u), k.metal('#ffc13a'), p.x, p.y, p.z, [0, a, a]); }
  },
  kahraman(k, g, on, u) {
    k.add(g, shell(on, -.04, 1, .04 * u), k.mat('#1f55d8')); k.add(g, shell(on, .84, .96, .075 * u), k.metal('#ffc13a')); const p = on(0, .4, .15 * u); k.add(g, star(.34 * u, .06 * u), k.metal('#ffc13a'), p.x, p.y, p.z); for (const s of [-1, 1]) k.add(g, shell(on, .02, .84, .055 * u, s * 1.5 - .3, s * 1.5 + .3), k.mat('#e3202f')); k.add(g, shell(on, -.06, .04, .07 * u), k.mat('#e3202f'));
  },
  uzay(k, g, on, u) {
    const w = k.cloth('#f4f6fb'), o = k.mat('#ff7a1f'); k.add(g, shell(on, -.05, 1.02, .07 * u, 0, TAU, t => .035 * u * Math.abs(Math.sin(t * 5 * Math.PI))), w); k.add(g, shell(on, .9, 1.02, .12 * u), o); k.add(g, shell(on, -.08, 0, .13 * u), k.metal('#b9c2d6')); const p = on(0, .42, .14 * u), b = new Group(); b.position.copy(p); b.scale.setScalar(u); g.add(b);
    k.add(b, slab(s => { s.moveTo(-.38, -.24); s.lineTo(.38, -.24); s.lineTo(.38, .24); s.lineTo(-.38, .24); s.lineTo(-.38, -.24); }, .16, .04), k.mat('#dfe4ee')); [['#e3202f', -.22], ['#ffc91f', 0], ['#35b44a', .22]].forEach(([c, x]) => k.add(b, new CylinderGeometry(.075, .075, .06, 18).rotateX(Math.PI / 2), k.mat(c), x, .09, .13)); k.add(b, new CapsuleGeometry(.05, .4, 6, 12).rotateZ(Math.PI / 2), k.mat('#23233a'), 0, -.11, .11);
  },
  altin(k, g, on, u) { SUITS.zirh(k, g, on, u, '#ffcf3a', '#fff6d0'); },
  zirh(k, g, on, u, main = '#c3cbdc', edge = '#ffc13a') {
    const c = k.metal(main), gold = k.metal(edge); k.add(g, shell(on, -.05, .8, .06 * u), c); for (let i = 0; i < 3; i++) k.add(g, shell(on, .74 + i * .11, .88 + i * .11, (.1 - i * .012) * u, 0, TAU, t => .05 * u * t), c); k.add(g, shell(on, .7, .76, .11 * u), gold); k.add(g, shell(on, -.08, 0, .1 * u), gold); const p = on(0, .38, .12 * u), b = new Group(); b.position.copy(p); b.scale.setScalar(u); g.add(b);
    k.add(b, slab(s => { s.moveTo(-.32, .32); s.lineTo(.32, .32); s.quadraticCurveTo(.34, -.14, 0, -.4); s.quadraticCurveTo(-.34, -.14, -.32, .32); }, .05), k.mat('renk')); k.add(b, star(.17, .03), gold, 0, .03, .06);
  },
};

// ---- sırt: kök noktası sırtın ortası, -z dışarısı, birim gövdenin yarı genişliği. Döner: kıpırdayan parçalar [grup, (t, eğim) => ...].
const BACKS = {
  pelerin(k, g) {
    const f = new Group(), n = 18, m = 18, pos = [], idx = []; f.position.set(0, 1.12, .2); g.add(f); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1, v = j / m; pos.push(a * (.86 + v * .74), -v * 3.05 - a * a * .1, -.3 - v * .75 + a * a * (.42 - v * .1) + Math.sin(a * 7.5) * .1 * v); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); k.add(f, geo, k.cloth('renk')); k.add(f, star(.36, .05), k.metal('#ffc13a'), 0, -1.35, -.78, [.22, Math.PI, 0]); for (const s of [-1, 1]) k.add(f, new SphereGeometry(.15, 14, 10), k.metal('#ffc13a'), s * .82, .02, .1); return [[f, (t, l) => { f.rotation.x = .1 + Math.max(0, l) * .5 + .07 * Math.sin(t * 5); f.rotation.z = .03 * Math.sin(t * 3.3); }]];
  },
  kalkan(k, g) { const o = -.42; k.add(g, new CylinderGeometry(1.12, 1.12, .14, 44).rotateX(Math.PI / 2), k.mat('renk'), 0, .02, o); k.add(g, new TorusGeometry(1.1, .1, 12, 54), k.metal('#ffc13a'), 0, .02, o); k.add(g, new TorusGeometry(.66, .04, 10, 44), k.metal('#ffc13a'), 0, .02, o - .08); k.add(g, star(.46, .06), k.metal('#ffc13a'), 0, .02, o - .12, [0, Math.PI, 0]); return []; },
  kuyruk(k, g) {
    const f = new Group(), pts = [V(0, 0, .3), V(0, -.35, -.55), V(0, -.75, -1.35), V(0, -.7, -2.1), V(0, -.3, -2.65)], c = new CatmullRomCurve3(pts); f.position.set(0, -1.05, .1); g.add(f); k.add(f, taper(pts, .52, .06), k.cloth('#3fb950')); const o = k.cloth('#ff9a2f'); for (let i = 1; i < 6; i++) { const t = i / 6.2, p = c.getPointAt(t), d = c.getTangentAt(t), r = .52 * lerp(1, .06, t ** 1.2), q = .42 * (1 - t * .55); k.add(f, new ConeGeometry(q * .5, q * 1.25, 4, 1), o, 0, p.y - d.z * (r + q * .4), p.z + d.y * (r + q * .4), [Math.atan2(d.y, -d.z), 0, 0], [.55, 1, 1.1]); }
    for (let i = 0; i < 4; i++) { const q = i === 0 ? .8 : 1; k.add(g, new ConeGeometry(.24 * q, .56 * q, 4, 1), o, 0, 1.0 - i * .58, -.42 + (i === 3 ? .02 : 0), [-Math.PI / 2, 0, 0], [.55, 1, 1.1]); } return [[f, t => { f.rotation.y = .22 * Math.sin(t * 3.4); f.rotation.x = .05 * Math.sin(t * 2.1); }]];
  },
  kelebek(k, g) {
    const up = r => slab(s => { s.moveTo(0, 0); s.bezierCurveTo(.3 * r, 1.0 * r, 1.0 * r, 1.75 * r, 1.75 * r, 1.5 * r); s.bezierCurveTo(2.15 * r, 1.2 * r, 1.7 * r, .25 * r, 0, 0); }, .05, .03), low = r => slab(s => { s.moveTo(0, 0); s.bezierCurveTo(.9 * r, .1 * r, 1.6 * r, -.25 * r, 1.35 * r, -.95 * r); s.bezierCurveTo(1.0 * r, -1.5 * r, .35 * r, -.9 * r, 0, 0); }, .05, .03), out = [];
    for (const s of [-1, 1]) { const f = new Group(); f.position.set(s * .12, .1, -.34); f.userData.s = s; g.add(f); const w = new Group(); if (s < 0) w.rotation.y = Math.PI; f.add(w); const a = k.mat('#a45bff'), b = k.mat('#ff8fd0'), c = k.mat('#ffe27a'); k.add(w, up(1), a); k.add(w, up(.68), b, .16, .16, 0, null, [1, 1, 1.9]); k.add(w, low(1), b); k.add(w, low(.62), c, .16, -.1, 0, null, [1, 1, 1.9]); for (const [x, y] of [[1.55, 1.25], [1.2, 1.38]]) k.add(w, new SphereGeometry(.1, 12, 8), c, x, y, 0, null, [1, 1, .9]); out.push([f, t => { f.rotation.y = s * (.3 + .32 * (.5 + .5 * Math.sin(t * 7))); }]); }
    return out;
  },
  ejderha(k, g) {
    const out = [], skin = k.mat('#c22a3a'), bone = k.metal('#ffbe2e'), tips = [[1.05, 1.7], [2.25, 1.35], [2.5, .3], [1.9, -.55], [.95, -.85]]; for (const s of [-1, 1]) {
      const f = new Group(), w = new Group(); f.position.set(s * .15, .25, -.36); g.add(f); if (s < 0) w.rotation.y = Math.PI; f.add(w); k.add(w, slab(q => { q.moveTo(0, .1); q.quadraticCurveTo(.45, 1.0, ...tips[0]); q.quadraticCurveTo(1.6, 1.35, ...tips[1]); q.quadraticCurveTo(2.05, .8, ...tips[2]); q.quadraticCurveTo(1.85, -.05, ...tips[3]); q.quadraticCurveTo(1.35, -.4, ...tips[4]); q.quadraticCurveTo(.4, -.3, 0, -.15); q.lineTo(0, .1); }, .03, .015), skin);
      k.add(w, taper([V(0, 0), V(.45, .85), V(1.05, 1.72)], .09, .6, 20, 10), bone); for (const [x, y] of tips.slice(1)) k.add(w, taper([V(1.0, 1.62), V((1.0 + x) / 2 + .1, (1.62 + y) / 2 + .12), V(x, y)], .065, .3, 18, 8), bone); k.add(w, new ConeGeometry(.1, .32, 10), bone, 1.08, 1.86, 0); out.push([f, t => { f.rotation.y = s * (.3 + .28 * (.5 + .5 * Math.sin(t * 4.5))); }]);
    } return out;
  },
  roket(k, g) {
    for (const s of [-1, 1]) { const x = s * .5, z = -.42; k.add(g, new CylinderGeometry(.36, .36, 1.35, 28), k.mat('#f4f6fb'), x, 0, z); k.add(g, new ConeGeometry(.36, .55, 28), k.mat('#e3202f'), x, .95, z); k.add(g, new CylinderGeometry(.375, .375, .16, 28), k.mat('renk'), x, .42, z); k.add(g, new CylinderGeometry(.2, .32, .26, 24), k.metal('#6d6f92'), x, -.8, z); k.add(g, slab(q => { q.moveTo(0, .35); q.lineTo(.42, -.35); q.lineTo(0, -.2); q.lineTo(0, .35); }, .05), k.mat('#e3202f'), x + s * .32, -.42, z, [0, s < 0 ? Math.PI : 0, 0]); }
    k.add(g, new CylinderGeometry(.1, .1, .5, 14).rotateZ(Math.PI / 2), k.metal('#6d6f92'), 0, .1, -.42); const f = new Group(); f.position.set(0, -.92, -.42); g.add(f); const h = new MeshBasicMaterial({ color: '#ffb12e' }), y = new MeshBasicMaterial({ color: '#fff0a0' }); for (const s of [-1, 1]) { k.add(f, new ConeGeometry(.21, .7, 18).rotateX(Math.PI), h, s * .5, -.33, 0).castShadow = false; k.add(f, new ConeGeometry(.12, .42, 14).rotateX(Math.PI), y, s * .5, -.2, 0, null, [1.1, 1, 1.9]).castShadow = false; } return [[f, t => { f.scale.y = .8 + .25 * Math.sin(t * 31) + .1 * Math.sin(t * 47); }]];
  },
};

// Tasarımdaki parçaları gövdeye takar. at: { head, body, on, u, back } gruplar; döner: kıpırdayan parçalar ve sırt çantası kalsın mı.
export function dress(code, bot, { head, body, on, u, back }) {
  const l = read(code), k = new Kit(bot), h = HEAD[l.bas][0], s = SUIT[l.kiyafet][0], b = BACK[l.sirt][0]; let moving = [], cap = null;
  if (HEADS[h]) { const g = cap = new Group(); head.add(g); HEADS[h](k, g); if (!BARE.includes(h)) bot.ant.visible = false; } if (SUITS[s]) SUITS[s](k, body, on, u); if (BACKS[b]) moving = BACKS[b](k, back); return { moving, cap, pack: b === 'canta' };
}
// Havada süzülen robotun giyinik hali. Kıpırdayan parçalar için her karede bot.sway(t) çağrılabilir.
export function dressed(code = mine()) {
  const bot = new Robot(colors(code)); bot.sway = () => {}; if (!valid(code)) return bot; const back = new Group(); back.position.set(0, -.42, -.4); back.scale.setScalar(.45); bot.root.add(back); const { moving } = dress(code, bot, { head: bot.head, body: bot.body, on: bot.on, u: .47, back }); bot.sway = (t, lean = 0) => { for (const [, f] of moving) f(t, lean); }; bot.sway(0); return bot;
}
