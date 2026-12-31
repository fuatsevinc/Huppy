// Kelime Yumağı'nın üç boyutlu sahnesi: bahçedeki masada ahşap harf düğmeleri, kelimeleri saran burgulu yün ip, yumaklar ve maskot.
// Masa, ışık ve yaprak gölgeleri Satranç'ın bahçesinden gelir (chess3d.js). Kurallar yarn.js'te kalır; see() kareyi ekrana, aim() ekranı tahtaya çevirir. Harfler net kalsın diye yarn.js'te üstüne yazılır.
import { BufferGeometry, Color, Curve, Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { COLORS } from './yarn.js';
const TAU = Math.PI * 2, B = 16, FLAT = -Math.PI / 2, MAX = 100, PITCH = 1.22, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const PLAIN = new Color('#ffffff'), LIVE = new Color('#b9a2ff'), TIP = new Color('#ffd94a'), BAD = new Color('#ff7a86');
export async function open() { return new Pegs(); }

// İki düğmenin çevresini dolanan ilmek.
class Loop extends Curve {
  constructor(a, b, r, y) { super(); Object.assign(this, { a, b, r, y, w: Math.atan2(b.z - a.z, b.x - a.x), d: Math.hypot(b.x - a.x, b.z - a.z) }); this.all = this.d * 2 + TAU * r; }
  getPoint(t, out = new Vector3()) { const { a, b, r, d, w } = this, h = Math.PI * r, s = (t % 1) * this.all, at = (p, k, g) => out.set(p.x + Math.cos(w) * k + Math.cos(w + g) * r, this.y, p.z + Math.sin(w) * k + Math.sin(w + g) * r); if (s < d) return at(a, s, -TAU / 4); if (s < d + h) return at(b, 0, -TAU / 4 + (s - d) / r); if (s < d * 2 + h) return at(b, -(s - d - h), TAU / 4); return at(a, 0, TAU / 4 + (s - d * 2 - h) / r); }
}
// Yün dokusu: iki telin burgusu, ince tüyler.
const wool = c => { const k = new Color(c), a = k.clone().lerp(new Color('#fff'), .38).getStyle(), d = k.clone().multiplyScalar(.45).getStyle(), m = paint(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); for (let i = -4; i < 8; i++) { x.lineWidth = 9; x.strokeStyle = d; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 64, 128); x.stroke(); x.lineWidth = 7; x.strokeStyle = a; x.beginPath(); x.moveTo(i * 32 + 16, 0); x.lineTo(i * 32 + 80, 128); x.stroke(); } x.lineWidth = 1; for (let i = 0; i < 260; i++) { const X = hash(i) * 128, Y = hash(i + 300) * 128; x.strokeStyle = i % 2 ? '#ffffff50' : '#00000030'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 5 + hash(i + 9) * 8, Y + 12); x.stroke(); } }); m.wrapS = m.wrapT = RepeatWrapping; return m; };

export class Pegs extends Garden {
  board() {
    const add = (g, m, y) => { const o = new Mesh(g, m); o.position.y = y; o.castShadow = o.receiveShadow = true; this.s.add(o); return o; };
    add(new RoundedBoxGeometry(B + 1.5, .9, B + 1.5, 4, .24), new MeshPhysicalMaterial({ map: paint(512, 64, x => wood(x, 0, 0, 512, 64, ['#6a3d20', '#2c1609', '#99683c'], 9)), roughness: .4, clearcoat: .6, clearcoatRoughness: .25 }), -.52);
    const face = add(new PlaneGeometry(B + .7, B + .7).rotateX(FLAT), new MeshPhysicalMaterial({ map: paint(1024, 1024, x => { for (let i = 0; i < 5; i++) { wood(x, 0, i * 205, 1024, 205, ['#7a4a26', '#3b1d0b', '#a9713d'], i * 23 + 4); x.fillStyle = 'rgba(15,5,0,.5)'; x.fillRect(0, i * 205, 1024, 3); } x.strokeStyle = '#e0b56b'; x.lineWidth = 5; x.strokeRect(10, 10, 1004, 1004); }), roughness: .5, clearcoat: .4, clearcoatRoughness: .3, envMapIntensity: .7 }), -.06); face.castShadow = false;
  }
  men() {
    // Düğme: kenarı yuvarlak, ortası hafif çukur ahşap disk. Boyu 1 birim, yarıçapı .42.
    const p = [[.001, .20], [.30, .20], [.335, .235], [.375, .245], [.41, .215], [.42, .16], [.42, .05], [.39, 0], [.001, 0]].reverse().map(q => new Vector2(...q)), g = new LatheGeometry(p, 40), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) * 1.1 + .5, P.getZ(i) * 1.1 + .5); g.computeVertexNormals();
    this.pegs = new InstancedMesh(g, new MeshPhysicalMaterial({ map: paint(256, 256, x => wood(x, 0, 0, 256, 256, ['#f3d9a8', '#c99a5e', '#fff0cd'], 6)), roughness: .36, clearcoat: .7, clearcoatRoughness: .16, envMapIntensity: .85 }), MAX); this.pegs.castShadow = this.pegs.receiveShadow = true; this.pegs.frustumCulled = false; this.s.add(this.pegs);
    this.tone = new Color(); this.wools = new Map(); this.cords = [];
    // Yumak: ipi her yöne sarılmış top.
    const parts = []; for (let i = 0; i < 26; i++) parts.push(new TorusGeometry(.90 + hash(i + 70) * .06, .085, 7, 40).rotateX(hash(i) * TAU).rotateY(hash(i + 20) * TAU).rotateZ(hash(i + 40) * TAU)); for (const o of parts) { const u = o.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 14, u.getY(i)); } const ball = mergeGeometries(parts), core = new SphereGeometry(.88, 24, 16);
    this.balls = COLORS.map(c => { const b = new Group(), m = this.wool(c); for (const g of [ball, core]) { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; b.add(o); } b.size = 1; this.s.add(b); return b; });
  }
  wool(c) { if (!this.wools.has(c)) { const map = wool(c); this.wools.set(c, new MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.5, roughness: .85, envMapIntensity: .5, emissive: c, emissiveIntensity: .10 })); } return this.wools.get(c); }
  spot(i) { const n = this.n; return { x: ((i % n + .5) / n - .5) * B, z: (((i / n | 0) + .5) / n - .5) * B }; }
  // Kamera: tahtanın ön kenarı düz çizimdeki tahtanın alt kenarına, eni onun enine oturur.
  seat(P, W, H, cam) {
    const D = P.board, key = [W, H, D.x | 0, D.y | 0, D.w | 0, P.n, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.n = P.n; this.wide = P.wide; const c = this.cam, half = B / 2 + .75, p = PITCH; c.aspect = W / H; c.clearViewOffset(); let lo = 10, hi = 400;
    const go = d => { c.position.set(0, Math.sin(p) * d, Math.cos(p) * d); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, X = x => (new Vector3(x, 0, half).project(c).x * .5 + .5) * W; for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2; go(d); if (X(half) - X(-half) > D.w * 1.02) lo = d; else hi = d; }
    const y = (.5 - new Vector3(0, 0, half).project(c).y * .5) * H; c.near = Math.max(1, lo - 34); c.far = lo + 90; c.setViewOffset(W, H, W / 2 - (D.x + D.w / 2), y - (D.y + D.h), W, H); c.updateMatrixWorld(); this.top.visible = !cam;
    const a = P.bot && (P.wide ? this.ground(P.bot, -.9) : { x: 0, z: -B / 2 - 2.5 }); this.bot.root.visible = !!a && !(P.wide && H < 330); if (a) this.home = { ...a, s: P.wide ? 1.5 : 1.45 };
    // Yumaklar maskotun iki yanında, masada durur.
    this.rest = COLORS.map((_, i) => { if (!a) return null; const s = this.home.s, k = i % 2 ? 1 : -1, j = (i + 1) >> 1; return P.wide ? { x: a.x + (i - 3) * 1.5, z: a.z + 1.55 - Math.abs(i - 3) * .28, r: .66 } : { x: i ? k * (1.6 * s + (j - .5) * 1.5) : 0, z: a.z + (i ? .55 : 1.25), r: i ? .66 : .001 }; });
  }
  ground(p, y) { return super.aim(p.x, p.y, y); }
  see(i, up = 0) { const p = this.spot(i), C = B / this.n, v = new Vector3(p.x, C * (.24 + up * .75), p.z).project(this.cam), w = new Vector3(p.x + C * .42, C * (.24 + up * .75), p.z).project(this.cam), x = (v.x * .5 + .5) * this.W; return { x, y: (.5 - v.y * .5) * this.H, r: (w.x * .5 + .5) * this.W - x }; }
  aim(p) { const q = this.ground(p, B / this.n * .2); return { u: q.x / B + .5, v: q.z / B + .5 }; }
  // İlmekler ancak değişince yeniden örülür.
  cord(i, l, C) {
    const o = this.cords[i] ||= (() => { const m = new Mesh(new BufferGeometry()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.s.add(m); return m; })(), key = [l.a, l.b, this.n, l.live ? 1 : 0].join(); o.visible = true; o.material = this.wool(l.c); if (o.key !== key) { o.key = key; o.geometry.dispose(); const v = new Loop(this.spot(l.a), this.spot(l.b), C * .445, C * .24), g = o.geometry = new TubeGeometry(v, Math.round(40 + v.d / C * 10), C * .058, 9, true), u = g.attributes.uv, k = Math.round(v.all / C * 3); for (let j = 0; j < u.count; j++) u.setX(j, u.getX(j) * k); } o.position.x = (l.shake || 0) * C * .06; o.position.y = l.live ? C * .10 : 0;
  }
  render({ Q, lift, tint, live, bad, tips, loops, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); const { o, pegs, tone } = this, C = B / this.n, beat = .5 + .5 * Math.sin(t * 7), age = Q.stage || Q.t < 1.4 ? Q.t : 9;
    Q.G.forEach((_, i) => { const p = this.spot(i), on = live.includes(i), u = clamp((age - (i % Q.n + (i / Q.n | 0)) * .035) / .35, 0, 1); o.position.set(p.x, -.05 + lift[i] * C * .75 + (on ? C * .08 : 0) + (1 - u) ** 2 * 3, p.z); o.rotation.set(0, hash(i) * TAU, 0); o.scale.setScalar(Math.max(.001, C * (on ? 1.05 : 1) * Math.min(1, u * 1.5))); o.updateMatrix(); pegs.setMatrixAt(i, o.matrix); if (bad.includes(i)) tone.copy(BAD); else if (on) tone.copy(LIVE); else if (tint[i]) tone.set(tint[i]).lerp(PLAIN, .12); else if (tips.includes(i)) tone.copy(PLAIN).lerp(TIP, .5 + .5 * beat); else tone.copy(PLAIN).multiplyScalar(.93 + hash(i + 5) * .07); pegs.setColorAt(i, tone); });
    pegs.count = Q.G.length; pegs.instanceMatrix.needsUpdate = true; if (pegs.instanceColor) pegs.instanceColor.needsUpdate = true; loops.forEach((l, i) => this.cord(i, l, C)); this.cords.forEach((m, i) => { if (i >= loops.length) m.visible = false; });
    // Kullanılan yumak küçülür, yenisi zıplar.
    this.balls.forEach((b, i) => { const w = Q.words[i], r = this.rest[i]; b.visible = !!(w && r && this.bot.root.visible && r.r > .01); if (!b.visible) return; b.size += ((w.at === null ? 1 : .55) - b.size) * (1 - Math.exp(-dt * 5)); const hop = w.at !== null && w.at < .8 ? Math.sin(w.at / .8 * Math.PI) * 1.8 : 0, k = r.r * b.size; b.scale.setScalar(k); b.position.set(r.x, -.9 + k * .98 + hop, r.z); b.rotation.set(i + (w.at !== null ? Math.min(w.at, .8) * 5 : 0), i * 2, 0); });
    this.mascot(Q, t); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  mascot(Q, t) {
    if (!this.bot.root.visible) return; const { x, z, s } = this.home, joy = Q.phase === 'son' || Q.joy > 0, sad = Q.sad > 0, busy = Q.from !== null, d = this.wide ? -.3 : 0, jump = joy ? Math.abs(Math.sin(t * 6)) * .6 : 0;
    this.bot.set(pose({ x, y: 1.42 * s - .85 + Math.sin(t * 2.2) * .06 + jump, z, s, yaw: d, pitch: -.80, roll: 0, hy: Math.sin(t * .7) * .08 + d * .25, hp: .22, hr: busy ? .10 : 0, face: joy ? 'sevinc' : sad ? 'saskin' : busy ? 'dusun' : 'gulumse', look: [this.wide ? -.5 : 0, -.5], R: joy ? [-.75, .55, .3] : [-.62, -.55, .42], L: joy ? [.75, .55, .3] : busy ? [.30, -.02, .62] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; for (const m of this.cords) { m.visible = false; m.key = ''; } }
}
