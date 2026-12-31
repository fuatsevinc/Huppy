// Gündüz Gece Taşları'nın üç boyutlu sahnesi: bahçe masasında sırlı taş bir tahta, bir yüzü güneş bir yüzü ay olan parlak taşlar.
// Masa, yaprak gölgeleri, kamera ve maskot chess3d.js'ten gelir. Güneş taşları çoğaldıkça gün açılır, ay taşları çoğaldıkça gece olur.
import { CircleGeometry, Color, ExtrudeGeometry, HemisphereLight, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, RingGeometry, Shape, SphereGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden, RIM, wood } from './chess3d.js';
import { paint } from './snake3d.js';
const TAU = Math.PI * 2, B = 16, FLAT = -Math.PI / 2, HALF = .25, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, hash = n => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); };
export async function open() { return new Stones(); }

const plain = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; }, join = l => mergeGeometries(l.map(plain));
// Taşın üst yarısı: yuvarlatılmış kenar ve ortasında resmin oturduğu çukur.
const bowl = () => new LatheGeometry([[.001, .17], [.58, .17], [.61, .19], [.63, .245], [.68, .25], [.74, .225], [.785, .15], [.80, .06], [.80, 0]].reverse().map(q => new Vector2(...q)), 44);
const relief = (s, y = .16) => new ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .03, bevelSize: .02, bevelSegments: 2, curveSegments: 18 }).rotateX(FLAT).translate(0, y, 0);
function sunMark() { const out = [new SphereGeometry(.27, 28, 10, 0, TAU, 0, Math.PI / 2).scale(1, .42, 1).translate(0, .17, 0)]; for (let i = 0; i < 10; i++) { const a = i * TAU / 10, c = Math.cos(a), d = Math.sin(a), s = new Shape(); s.setFromPoints([[.33, -.085], [i % 2 ? .50 : .55, 0], [.33, .085]].map(([r, w]) => new Vector2(c * r - d * w, d * r + c * w))); s.closePath(); out.push(relief(s)); } return join(out); }
function moonMark() {
  const s = new Shape(); s.absarc(-.06, 0, .45, .94, TAU - .94, false); s.absarc(.15, 0, .36, TAU - 1.40, 1.40, true); s.closePath(); const out = [relief(s)]; for (const [X, Y, r] of [[.24, .02, .15], [.44, .20, .08]]) { const q = new Shape(); for (let i = 0; i < 10; i++) { const k = i % 2 ? r * .42 : r, t = i * TAU / 10 + TAU / 4; q[i ? 'lineTo' : 'moveTo'](X + Math.cos(t) * k, Y + Math.sin(t) * k); } q.closePath(); out.push(relief(q)); } return join(out);
}

export class Stones extends Garden {
  get stones() { return true; }
  board() {
    const skin = new MeshPhysicalMaterial({ map: paint(512, 64, x => wood(x, 0, 0, 512, 64, RIM, 9)), roughness: .4, clearcoat: .6, clearcoatRoughness: .25 }), body = new Mesh(new RoundedBoxGeometry(18, .86, 18, 4, .16), skin); body.position.y = -.45; body.castShadow = body.receiveShadow = true;
    this.faceMat = new MeshPhysicalMaterial({ roughness: .38, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .7 }); const face = new Mesh(new PlaneGeometry(17.7, 17.7).rotateX(FLAT), this.faceMat); face.receiveShadow = true; this.s.add(body, face);
    const pool = (g, n, y) => Array.from({ length: n }, () => { const m = new Mesh(g, new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.position.y = y; m.visible = false; this.s.add(m); return m; }), flat = g => g.rotateX(FLAT);
    this.tiles = pool(flat(new PlaneGeometry(1.96, 1.96)), 2, .012); this.dots = pool(flat(new CircleGeometry(.62, 40)), 32, .02); this.edge = pool(flat(new RingGeometry(.62, .70, 48)), 32, .024); this.rings = pool(flat(new RingGeometry(.84, .985, 56)), 32, .03);
  }
  // Tahtanın yüzü sürüme göre boyanır: kolayda 6, öbürlerinde 8 kare. Her kare ayrı bir sırlı taştır.
  dress(n) {
    if (this.n === n) return; this.n = n; this.k = 8 / n; const N = 2048, w = N * B / 17.7, e = (N - w) / 2, u = w / n; this.faceMat.map?.dispose();
    this.faceMat.map = paint(N, N, x => {
      wood(x, 0, 0, N, N, RIM, 3); x.fillStyle = '#d9c08a'; x.fillRect(e - 9, e - 9, w + 18, w + 18);
      for (let i = 0; i < n * n; i++) { const X = e + i % n * u + 5, Y = e + (i / n | 0) * u + 5, s = u - 10, q = hash(i), g = x.createLinearGradient(X, Y, X + s, Y + s); x.save(); x.beginPath(); x.roundRect(X, Y, s, s, u * .07); x.clip(); g.addColorStop(0, `hsl(${168 + q * 10},46%,${43 + q * 5}%)`); g.addColorStop(1, `hsl(${174 + q * 8},50%,${34 + q * 4}%)`); x.fillStyle = g; x.fillRect(X, Y, s, s); for (let k = 0; k < 46; k++) { const a = hash(i * 7 + k * 3.1), b = hash(i * 5 + k * 1.7), r = u * (.04 + .16 * hash(k + i)); x.fillStyle = k % 2 ? '#c8fff008' : '#003a3a0c'; x.beginPath(); x.ellipse(X + a * s, Y + b * s, r, r * .7, a * 6, 0, TAU); x.fill(); } x.strokeStyle = '#ffffff30'; x.lineWidth = 7; x.beginPath(); x.moveTo(X + 6, Y + s); x.lineTo(X + 6, Y + 6); x.lineTo(X + s, Y + 6); x.stroke(); x.strokeStyle = '#00282838'; x.beginPath(); x.moveTo(X + s - 4, Y); x.lineTo(X + s - 4, Y + s - 4); x.lineTo(X, Y + s - 4); x.stroke(); x.restore(); }
    }); this.faceMat.map.anisotropy = 8; this.faceMat.needsUpdate = true; this.tiles.forEach(o => o.scale.setScalar(this.k));
  }
  men() {
    const gloss = (c, o) => new MeshPhysicalMaterial({ color: c, roughness: .24, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .9, ...o }), top = bowl(), low = bowl().rotateX(Math.PI), add = (g, m) => { const o = new InstancedMesh(g, m, 64); o.receiveShadow = true; o.castShadow = g === top || g === low; o.frustumCulled = false; o.count = 0; this.s.add(o); return o; };
    this.glow = [gloss('#fff2b0', { emissive: '#ffb020', emissiveIntensity: .35 }), gloss('#eef2ff', { emissive: '#9fb4ff', emissiveIntensity: .3 })];
    this.parts = [add(top, gloss('#ff9d0a')), add(sunMark(), this.glow[0]), add(low, gloss('#2c2292')), add(moonMark().rotateX(Math.PI), this.glow[1])];
    // Gece olunca her yeri saran mavi ışık.
    this.night = new HemisphereLight('#6f86ff', '#1a1450', 0); this.s.add(this.night); this.warm = [new Color('#ffe2b4'), new Color('#7f93e8'), new Color(), new Color('#ffffff')];
  }
  seat(P, W, H, cam) { this.dress(P.n); this.build(P, W, H, cam); if (this.wide) this.home.s = Math.min(this.home.s, 1.7); }
  cell(i) { const { n } = this, C = B / n; return { x: (i % n - (n - 1) / 2) * C, z: ((i / n | 0) - (n - 1) / 2) * C }; }
  render({ Q, moves, aim, hint, on, duo, t, flip, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    const { k, o } = this, beat = .5 + .5 * Math.sin(t * 7), over = Q.phase === 'bitti', put = (m, i) => { const p = this.cell(i); m.position.x = p.x; m.position.z = p.z; }, d = Q.day;
    // Gündüzden geceye: güneşin rengi ve gücü, çevre ışığı ve ay ışığı.
    this.sun.color.copy(this.warm[1]).lerp(this.warm[0], d); this.sun.intensity = .45 + 3.35 * d; this.s.environmentIntensity = .15 + .55 * d; this.night.intensity = 1.9 * (1 - d); this.top.material.color.copy(this.warm[2].set('#7a86d8')).lerp(this.warm[3], d); this.glow[0].emissiveIntensity = .30 + .25 * (1 - d); this.glow[1].emissiveIntensity = .20 + .5 * (1 - d);
    const paints = [Q.last >= 0 && [Q.last, '#ffe14d', .34], on !== null && !aim && [on, '#ffffff', .3]]; this.tiles.forEach((m, i) => { const q = paints[i]; m.visible = !!q; if (!q) return; put(m, q[0]); m.material.color.set(q[1]); m.material.opacity = q[2]; });
    this.dots.forEach((m, i) => { const q = moves[i], e = this.edge[i]; m.visible = e.visible = !!q; if (!q) return; const sel = q === aim, tip = hint === q.i; for (const a of [m, e]) { put(a, q.i); a.scale.setScalar(k * (sel ? 1.18 : 1 + (tip ? .12 * beat : .03 * Math.sin(t * 4)))); a.material.color.set(sel || tip ? '#ffe14d' : '#ffffff'); } m.material.opacity = sel ? .5 : tip ? .3 + .3 * beat : .28; e.material.opacity = sel || tip ? 1 : .95; });
    const turn = aim ? aim.take : []; this.rings.forEach((m, i) => { const q = turn[i]; m.visible = !!q; if (!q) return; put(m, q.at); m.scale.setScalar(k * (1 + .05 * beat)); m.material.color.set('#ffe14d'); m.material.opacity = .95; });
    // Taşlar: konan taş yukarıdan iner, dönen taş havada takla atar, sonunda kazanan yüzler zıplar.
    let sun = 0, moon = 0; const [top, sunny, low, moony] = this.parts; Q.men.forEach((m, i) => {
      const p = this.cell(m.i), u = clamp(m.t / flip, 0, 1), roll = m.was !== m.v, a = roll ? ease(u) : 0, up = m.fresh ? 3 * (1 - ease(m.t / .26)) : roll ? Math.sin(u * Math.PI) * 1.7 : 0, joy = over && m.v === Q.won ? Math.abs(Math.sin(t * 5 + m.i)) * .5 : 0; o.position.set(p.x, HALF * k + up + joy + .01, p.z); o.scale.setScalar(k); o.rotation.set(0, 0, (m.was > 0 ? 0 : Math.PI) + (roll ? a * Math.PI : 0)); if (!roll && m.v < 0) o.rotation.z = Math.PI; o.updateMatrix(); top.setMatrixAt(i, o.matrix); low.setMatrixAt(i, o.matrix); const both = roll && u < 1; if (m.v > 0 || both) sunny.setMatrixAt(sun++, o.matrix); if (m.v < 0 || both) moony.setMatrixAt(moon++, o.matrix);
    }); top.count = low.count = Q.men.length; sunny.count = sun; moony.count = moon; for (const q of this.parts) q.instanceMatrix.needsUpdate = true;
    this.robot({ S: { turn: Q.turn }, last: Q.last >= 0, busy: Q.busy, won: Q.won > 0 ? 0 : Q.won < 0 ? 1 : -1, check: false }, duo, t, over); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
