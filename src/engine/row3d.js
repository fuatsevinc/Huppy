// Üçlü sıra'nın üç boyutlu sahnesi: bahçe masasında ahşap tahta, üstünde lastik ördekler ve pelüş ayılar, yanda ayıları koyan maskot.
// Masa, çuha ve ışık Mevsim Merdiveni'nden gelir (seasons3d.js). Kurallar ve dokunma yerleri row.js'te ekran noktalarıyla kalır.
import { BufferAttribute, CanvasTexture, Color, ConeGeometry, Mesh, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose } from '../../tools/maskot/robot.js';
import { Deck } from './seasons3d.js';
import { wood } from './chess3d.js';
import { paint } from './snake3d.js';
const CW = 2, TH = .3, PITCH = 1.02, LEAN = -.42, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
export async function open() { return new Trio(); }

// Parçalar tek gövdede toplanır; renkleri köşelerde durur, böylece her oyuncak tek çizimdir.
const tint = (g, c) => { if (g.index) g = g.toNonIndexed(); const k = new Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new BufferAttribute(a, 3)); return g; };
const ball = (c, x, y, z, a, b = a, d = a, rz = 0, rx = 0, q = 24) => tint(new SphereGeometry(1, q, q * .7 | 0).scale(a, b, d).rotateZ(rz).rotateX(rx).translate(x, y, z), c);
const scarf = (c, y, r, z) => [tint(new TorusGeometry(r, .13, 10, 30).rotateX(Math.PI / 2).scale(1, .9, 1).translate(0, y, z), c), tint(new RoundedBoxGeometry(.22, .46, .1, 2, .045).rotateZ(.25).translate(.2, y - .24, z + r + .03), c)];
const eyes = (x, y, z, r) => [-1, 1].flatMap(k => [ball('#15101f', k * x, y, z, r, r * 1.15, r * .7, 0, 0, 12), ball('#ffffff', k * x + r * .3, y + r * .45, z + r * .6, r * .34, r * .34, r * .2, 0, 0, 8)]);
const duck = () => mergeGeometries([ball('#ffd21a', 0, .6, -.05, .76, .6, .86), tint(new ConeGeometry(.3, .6, 20).scale(1, 1, .6).rotateX(-.75).translate(0, .98, -.82), '#ffd21a'), ball('#ffdb3d', 0, 1.42, .2, .52), ball('#f7b500', -.72, .68, -.06, .15, .32, .5, -.15, .2), ball('#f7b500', .72, .68, -.06, .15, .32, .5, .15, .2), ball('#ff7a1a', 0, 1.33, .76, .27, .08, .24), ball('#ef5f0c', 0, 1.25, .7, .2, .06, .19), ball('#ffdb3d', .03, 1.94, .12, .07, .16, .07, -.3), ...eyes(.21, 1.54, .64, .085), ball('#ffb0a0', -.36, 1.36, .56, .09, .06, .05, 0, 0, 10), ball('#ffb0a0', .36, 1.36, .56, .09, .06, .05, 0, 0, 10), ...scarf('#1e7bff', 1.03, .44, .14)]);
const bear = () => { const F = '#9a5a2c', L = '#edc692'; return mergeGeometries([ball(F, 0, .66, 0, .64, .66, .56), ball(L, 0, .62, .3, .42, .46, .3), ball(F, 0, 1.52, .1, .58, .53, .52), ball(L, 0, 1.38, .5, .27, .21, .2), ball('#2a1712', 0, 1.47, .69, .1, .07, .06, 0, 0, 12), ...[-1, 1].flatMap(k => [ball(F, k * .44, 1.97, .04, .2, .2, .13), ball(L, k * .44, 1.97, .13, .12, .12, .08), ball(F, k * .43, .26, .5, .27, .27, .3), ball(L, k * .43, .28, .77, .17, .17, .06), ball(F, k * .64, .82, .2, .17, .36, .19, k * .55)]), ...eyes(.22, 1.62, .55, .075), ...scarf('#ff3d5a', 1.06, .46, .08)]); };
// Pelüşün tüyü: ince çizgilerden kabartma.
const fur = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const r = k => { const v = Math.sin(i * k) * 43758.5; return v - Math.floor(v); }, a = r(12.9) * 256, b = r(78.2) * 256, g = 60 + r(37.7) * 170 | 0; x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(a, b); x.lineTo(a + r(5.3) * 8 - 4, b + 5 + r(9.1) * 5); x.stroke(); } const t = new CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.repeat.set(3, 2); return t; };
const TILES = { bos: ['#fff3d8', 0], biz: ['#8fc4ff', .1], o: ['#ff9fae', .1], tut: ['#ffd23c', .35], iyi: ['#4fe07c', .45] };

export class Trio extends Deck {
  men() {
    this.trio = true; this.cloth.color.set('#9cc0ff'); const grain = paint(512, 512, x => wood(x, 0, 0, 512, 512, ['#efe0c2', '#c9ab7c', '#fffaf0'], 14)), body = new RoundedBoxGeometry(CW, TH, CW, 5, .13), add = (g, m) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; o.visible = false; this.s.add(o); return o; };
    this.skin = Object.fromEntries(Object.entries(TILES).map(([k, [c, e]]) => [k, new MeshPhysicalMaterial({ map: grain, color: c, emissive: c, emissiveIntensity: e, roughness: .36, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .5 })])); this.tiles = Array.from({ length: 9 }, () => { const o = add(body, this.skin.bos); o.visible = true; return o; });
    const rub = o => new MeshPhysicalMaterial({ vertexColors: true, roughness: .26, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .7, ...o }), plush = o => new MeshPhysicalMaterial({ vertexColors: true, roughness: 1, bumpMap: this.fur ??= fur(), bumpScale: 2.2, sheen: .7, sheenRoughness: .5, sheenColor: new Color('#ffcf9a'), envMapIntensity: .45, ...o }), dim = { transparent: true, opacity: .5 };
    this.coat = [[rub({}), rub(dim)], [plush({}), plush(dim)]]; this.toys = [duck(), bear()].map((g, v) => Array.from({ length: 5 }, () => add(g, this.coat[v][0])));
  }
  // Kamera: masanın üstünde bir karenin eni, row.js'teki kare enine eşittir.
  seat(P, W, H, cam) {
    const key = [W, H, P.s, P.bot.x, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, f = this.f = H / 2 / Math.tan(c.fov * Math.PI / 360), w = this.w = P.s * .92, d = f * CW / w; c.aspect = W / H; c.clearViewOffset(); c.near = Math.max(1, d * .3); c.far = d * 3.4; c.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); c.rotation.set(-PITCH, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.top.visible = !cam;
    const m = P.s * .1, a = this.ground({ x: P.x - m, y: P.y + P.S + m }, 0), b = this.ground({ x: P.x - m, y: P.y - m }, 0), ww = 2 * Math.max(-a.x, -b.x), hh = a.z - b.z;
    for (const [o, u, t, y] of [[this.tray, .55, .62, -.34], [this.mat, 0, .1, -.06]]) { o.geometry.dispose(); o.geometry = new RoundedBoxGeometry(ww + u, t, hh + u, 4, u ? .22 : .045); o.position.set(0, y, (a.z + b.z) / 2); } this.cloth.opacity = cam ? .55 : 1; this.rim.opacity = cam ? .75 : 1; for (const q of [this.cloth, this.rim]) { q.transparent = cam; q.needsUpdate = true; }
    this.tiles.forEach((o, i) => { this.lay(o, P.at[i], TH / 2); o.scale.z /= Math.sin(PITCH); }); const g = this.ground(P.bot, -.9); this.home = { ...g, s: P.bot.s / w * .8 * this.far(g, -.9) };
  }
  far(p, y) { const c = this.cam.position; return ((c.y - y) * Math.sin(PITCH) + (c.z - p.z) * Math.cos(PITCH)) * this.w / CW / this.f; }
  lay(o, q, y) { const p = this.ground(q, y), k = this.far(p, y); o.position.set(p.x, y, p.z); o.scale.setScalar(k); return k; }
  see(q, y = 0) { const p = this.ground(q, y), v = new Vector3(p.x, y, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  render({ Q, old, bot, duo, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    const n = [0, 0], out = Q.end > 0 && !Q.last ? clamp(Q.end / .3, 0, 1) : 1; for (const o of this.toys.flat()) o.visible = false;
    Q.B.forEach((v, i) => {
      const line = Q.line ? Q.line.indexOf(i) : -1; this.tiles[i].material = this.skin[line >= 0 ? 'iyi' : Q.hold[i] > .04 ? 'tut' : v === null ? 'bos' : v ? 'o' : 'biz']; if (v === null) return;
      // Oyuncak yukarıdan iner, değince yassılıp toparlanır; kazanan üçlü sırayla zıplar.
      const o = this.toys[v][n[v]++], a = Q.age[i], p = clamp(a / .24, 0, 1), sq = a > .24 ? Math.exp(-(a - .24) * 9) * Math.cos((a - .24) * 24) * .24 : 0, hop = line >= 0 ? Math.max(0, Math.sin((2 - Q.end) * 8 - line * .7)) * .75 : 0, k = this.lay(o, { x: this.P.at[i].x, y: this.P.at[i].y + this.P.s * .2 }, TH + (1 - p * p) * 4 + hop) * .9 * Math.max(.001, ease(out));
      o.visible = true; o.scale.set(k * (1 + sq * .5), k * (1 - sq), k * (1 + sq * .5)); o.material = this.coat[v][i === old ? 1 : 0]; o.rotation.set(LEAN, (v ? -.16 : .42) + Math.sin(t * 1.3 + i * 1.7) * .07 + (line >= 0 ? Math.sin(t * 9) * .15 : 0), i === old ? Math.sin(t * 16) * .07 : 0);
    });
    this.mascot(Q, bot, duo, t); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Robota karşı oynarken sırası gelince kolunu tahtaya uzatır; öbür sürümlerde izler.
  mascot(Q, bot, duo, t) {
    const { x, z, s } = this.home, end = Q.end > 0, who = end && Q.line ? Q.B[Q.line[0]] : -1, mine = bot && Q.turn === 1 && !end, joy = who >= 0 && (duo || !bot || who === 1), sad = bot && who === 0, jump = joy ? Math.abs(Math.sin(t * 6)) * .5 * s : 0, reach = .5 + .25 * Math.sin(t * 5);
    this.bot.set(pose({ x, y: 1.42 * s - .9 + Math.sin(t * 2.2) * .06 * s + jump, z, s, yaw: .32, pitch: -.5, roll: 0, hy: Math.sin(t * .7) * .12 + .2, hp: .16, hr: mine ? .12 : 0, face: joy ? 'sevinc' : sad ? 'saskin' : mine ? 'dusun' : 'gulumse', look: [.5, -.4], R: joy ? [-.75, .55, .3] : [-.62, -.55, .42], L: joy ? [.75, .55, .3] : mine ? [.62, -.05, reach] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
}
