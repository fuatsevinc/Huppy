// Huppio IQ Test'in odası: güneş alan çocuk odasının duvarında ahşap çerçeveli tahta, raflara dizili kalın kartlar, masada oyuncaklar ve maskot.
// Kamera duvara tam karşıdan bakar; tahtanın ve kartların yüzü z = 0 düzlemindedir ve ekrandaki yerlerine bire bir oturur. Sorular iq.js'te üstüne çizilir.
import { BoxGeometry, Color, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SphereGeometry, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { paint } from './snake3d.js';
const HIGH = 20, FOV = 24, WALL = -1.1, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const BIRCH = ['#d9b27c', '#a87a45', '#f3d9ab'];
export async function open() { return new Playroom(); }

export class Playroom extends Garden {
  light() {
    super.light(); this.leaves.visible = false; this.s.environmentIntensity = .50; const k = this.sun, q = k.shadow.camera; k.color.set('#ffe9c8'); k.intensity = 2.5; k.position.set(-15, 17, 27); k.target.position.set(0, -1, 0); k.shadow.radius = 5; q.left = -24; q.right = 24; q.bottom = -16; q.top = 16; q.far = 90;
    // Pencere: görünmez, yalnızca duvara düşen gölgesi vardır. Güneş çıtaların arasından girer.
    const no = new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), f = this.frame = new Group(), bar = (x, y, w, h) => { const m = new Mesh(new BoxGeometry(w, h, .4), no); m.position.set(x, y, 0); m.castShadow = true; f.add(m); }; for (const x of [-9, 0, 9]) bar(x, 0, .55, 22); for (const y of [-4.6, 4.6]) bar(0, y, 22, .55); for (let i = 0; i < 26; i++) { const m = new Mesh(new SphereGeometry(1, 7, 5), no); m.scale.set(.75 + hash(i) * .6, .38, .2); m.rotation.z = hash(i + 9) * 3; m.position.set(6 + hash(i + 3) * 9, 3 + hash(i + 5) * 8, 1); m.castShadow = true; f.add(m); } f.position.set(-9, 11, 15); f.lookAt(-15, 17, 27); this.s.add(f);
  }
  table() {
    const map = paint(1024, 256, x => { for (let i = 0; i < 2; i++) { wood(x, 0, i * 128, 1024, 128, BIRCH, i * 23 + 4); x.fillStyle = 'rgba(70,35,5,.45)'; x.fillRect(0, i * 128, 1024, 3); } }); map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(3, 2);
    this.top = new Mesh(new PlaneGeometry(90, 26).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ map, roughness: .42, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .7 })); this.top.receiveShadow = true; this.s.add(this.top);
  }
  board() {
    // Duvar: hafif pürüzlü su yeşili boya, altta beyaz ahşap kaplama.
    const map = paint(512, 512, x => { x.fillStyle = '#86c7c0'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { x.fillStyle = i % 2 ? '#ffffff0c' : '#0a40400a'; x.beginPath(); x.ellipse(hash(i) * 512, hash(i + 7e3) * 512, 2 + hash(i + 3e3) * 12, 1 + hash(i + 5e3) * 4, hash(i + 2) * 3, 0, 7); x.fill(); } }); map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(7, 3);
    this.wall = new Mesh(new PlaneGeometry(90, 40), new MeshStandardMaterial({ map, bumpMap: map, bumpScale: .6, roughness: .95 })); this.wall.position.z = WALL; this.wall.receiveShadow = true; this.s.add(this.wall);
    const white = new MeshPhysicalMaterial({ color: '#f6f1e6', roughness: .5, clearcoat: .3 }), g = this.skirt = new Group(), rail = new Mesh(new RoundedBoxGeometry(90, .34, .34, 2, .1), white); rail.position.y = 1.9; g.add(rail); for (let i = -30; i <= 30; i++) { const m = new Mesh(new RoundedBoxGeometry(1.42, 4.4, .16, 2, .06), white); m.position.set(i * 1.47, -.4, 0); g.add(m); } for (const m of g.children) m.castShadow = m.receiveShadow = true; this.s.add(g);
    const grain = paint(512, 128, x => wood(x, 0, 0, 512, 128, BIRCH, 9)); this.timber = new MeshPhysicalMaterial({ map: grain, roughness: .42, clearcoat: .5, clearcoatRoughness: .25 }); this.sheetMat = new MeshStandardMaterial({ color: '#fffaf0', roughness: .8, envMapIntensity: .6 });
    this.panel = new Group(); this.s.add(this.panel); this.cards = []; this.shelves = new Group(); this.s.add(this.shelves);
  }
  men() {
    // Masadaki oyuncaklar: tahta küpler, halkalı kule, top, kalemlik ve küçük bir bitki.
    const gloss = c => new MeshPhysicalMaterial({ color: c, roughness: .25, clearcoat: .8, clearcoatRoughness: .1 }), add = (G, g, m, x, y, z, r = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.rotation.y = r; o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    const left = this.left = new Group(), right = this.right = new Group(), cube = new RoundedBoxGeometry(1, 1, 1, 4, .12); ['#ff5a6e', '#ffc021', '#1c86e0'].forEach((c, i) => add(left, cube, gloss(c), [0, 1.12, .5][i], [.5, .5, 1.5][i], 0, [.2, -.15, .4][i])); add(left, new SphereGeometry(.62, 32, 24), gloss('#7a4be0'), 2.45, .62, .5);
    ['#dc2b62', '#ff8a14', '#ffc021', '#35b36b', '#1c86e0'].forEach((c, i) => { const t = add(right, new TorusGeometry(.62 - i * .09, .19, 16, 40), gloss(c), 0, .2 + i * .34, 0); t.rotation.x = Math.PI / 2; }); add(right, new SphereGeometry(.2, 20, 14), gloss('#dc2b62'), 0, 1.98, 0);
    const pot = new MeshStandardMaterial({ color: '#c96a3f', roughness: .8 }), leaf = new MeshStandardMaterial({ color: '#3f9a4c', roughness: .6 }); add(left, new CylinderGeometry(.55, .42, .85, 28), pot, -1.75, .43, -.2); for (let i = 0; i < 15; i++) { const o = add(left, new SphereGeometry(.42, 12, 8), leaf, -1.75 + Math.cos(i * 2.4) * .12 * (i % 5), 1.1 + i * .055, -.2 + Math.sin(i * 2.4) * .3); o.scale.set(.42, 1.5, .16); o.rotation.set(Math.sin(i * 2.4) * .8, i, Math.cos(i * 2.4) * -.8); }
    this.s.add(left, right);
  }
  // Yerler değişince tahta, raflar ve kartlar o ölçüde yeniden kurulur.
  seat(P, W, H) {
    const c = this.cam, k = this.k = HIGH / H, key = [W, H, P.cam].join(); this.W = W; this.H = H; const at = this.at = (x, y) => [(x - W / 2) * k, (H / 2 - y) * k];
    if (key !== this.key) { this.key = key; c.fov = FOV; c.aspect = W / H; c.position.set(0, 0, HIGH / 2 / Math.tan(FOV / 2 * Math.PI / 180)); c.rotation.set(0, 0, 0); c.near = 5; c.far = 90; c.clearViewOffset(); c.updateProjectionMatrix(); this.floor = at(0, P.desk)[1]; this.top.position.set(0, this.floor, WALL + 13); this.skirt.position.set(0, this.floor + 1.4, WALL + .08); this.wall.visible = this.top.visible = this.skirt.visible = this.left.visible = this.right.visible = !P.cam; const half = HIGH * W / H / 2, wide = W > H; this.left.position.set(wide ? -half + 2.7 : -half + 2.0, this.floor, 1.6); this.right.position.set(half * .58, this.floor, 1.4); this.left.scale.setScalar(wide ? .72 : .62); this.right.visible &&= wide; this.right.scale.setScalar(.72); this.laid = null; }
    const laid = [P.board && [P.board.x, P.board.y, P.board.w, P.board.h], ...P.cards.map(c => [c.x, c.y, c.w, c.h])].flat().map(Math.round).join(); if (laid === this.laid) return; this.laid = laid;
    for (const G of [this.panel, this.shelves]) { for (const m of G.children) m.geometry.dispose(); G.clear(); } const solid = (G, g, m, x, y, z) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    if (P.board) { const [x, y] = at(P.board.x, P.board.y), w = P.board.w * k, h = P.board.h * k, e = Math.min(.42, h * .09); solid(this.panel, new RoundedBoxGeometry(w, h, .3, 3, .08), this.sheetMat, x, y, -.15); for (const s of [-1, 1]) { solid(this.panel, new RoundedBoxGeometry(w + e * 2, e, .62, 3, .12), this.timber, x, y + s * (h + e) / 2, 0); solid(this.panel, new RoundedBoxGeometry(e, h + .02, .62, 3, .12), this.timber, x + s * (w + e) / 2, y, 0); } }
    for (const m of this.cards) { this.s.remove(m); m.geometry.dispose(); } const tone = new Color('#fffdf8'); this.face ??= new MeshPhysicalMaterial({ color: tone, roughness: .35, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .7 }); this.cards = P.cards.map(c => { const m = new Mesh(new RoundedBoxGeometry(c.w * k, c.h * k, .44, 5, Math.min(.2, c.h * k * .12)), this.face); m.castShadow = m.receiveShadow = true; this.s.add(m); return m; });
    // Her kart sırasının altında bir raf.
    for (const y of new Set(P.cards.map(c => Math.round(c.y)))) { const R = P.cards.filter(c => Math.round(c.y) === y), a = Math.min(...R.map(c => c.x - c.w / 2)), b = Math.max(...R.map(c => c.x + c.w / 2)), [x, Y] = at((a + b) / 2, y + R[0].h / 2); solid(this.shelves, new RoundedBoxGeometry((b - a) * k + .5, .2, 1.3, 3, .07), this.timber, x, Y - .11, -.40); }
  }
  render({ Q, P, show, W, H, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.seat(P, W, H); this.size(W, H);
    show.forEach((c, i) => { const m = this.cards[i], [x, y] = this.at(c.x, c.y), s = Math.max(.001, c.k); m.position.set(x, y, -.22 * s); m.scale.setScalar(s); }); this.frame.rotation.z += Math.sin(t * .5) * .00002; this.mascot(Q, P, t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  mascot(Q, P, t) {
    const b = P.bot; this.bot.root.visible = !!b && !P.cam; if (!b || P.cam) return; const h = b.h * this.k, s = h / 3.35, z = 1.8, near = 1 - z / this.cam.position.z, [x] = this.at(b.x, 0), joy = Q.joy > 0, sad = Q.sad > 0, look = Q.phase === 'bak', turn = P.wide ? -.38 : 0, jump = joy ? Math.abs(Math.sin(Q.joy * 6)) * .35 * s : 0;
    this.bot.set(pose({ x: x * near, y: this.floor + 1.52 * s + Math.sin(t * 2.2) * .06 * s + jump, z, s, yaw: turn, pitch: 0, roll: 0, hy: turn * .6 + Math.sin(t * .7) * .10, hp: P.wide ? -.02 : -.18, hr: sad ? .12 : Math.sin(t * .9) * .03, face: joy ? 'sevinc' : sad ? 'saskin' : look ? 'bak' : Q.age > 9 ? 'dusun' : 'gulumse', look: [P.wide ? -.5 : 0, .3], R: joy ? [-.75, .55, .3] : [-.78, P.wide ? .05 : -.45, .45], L: joy ? [.75, .55, .3] : Q.age > 9 ? [.30, -.02, .62] : [.70, -.50, .40] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; }
}
