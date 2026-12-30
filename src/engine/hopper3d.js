// Yaylı robotun üç boyutlu göğü: maskot yay ayaklarıyla buluttan buluta zıplar, kamera onunla yükselir. Işık, maskot, piller ve son renk runner3d.js, tozlar isles3d.js içindedir.
// Dünya: x sağa, y yukarı, robot z = 0 düzlemindedir. Bulutlar tools/yay/yap.py ile üretilir; ölçüleri SIZE içindedir (public/yay/olcu.json ile aynı).
import { BufferGeometry, CanvasTexture, Curve, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { image } from './runner3d.js';
import { Isles } from './isles3d.js';
import { POSES, TALL } from './maskot3d.js';
import { JUMP, spot } from './hopper.js';
const TAU = Math.PI * 2, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Resmin eni, boyu, ortasının ve basılan çizginin resimdeki yeri (soldan, üstten).
export const SIZE = { 'bulut-0': [2.477, 0.85, 0.486, 0.0679], 'bulut-1': [2.688, 0.808, 0.5036, 0.119], 'bulut-2': [2.819, 0.819, 0.513, 0.0892], firtina: [2.246, 1.158, 0.5291, 0.5847], ince: [2.519, 0.846, 0.4794, 0.1045] };
const MAN = 2.3, FOV = 32, REST = 4.3, WARM = [1.0, .86, .80], FARY = 84, FARX = 150;
export async function open(root) { const list = [['ufuk', 'ada/ufuk'], ...[0, 1, 2].map(i => ['uzak-' + i, 'ada/bulut-' + i]), ...Object.keys(SIZE).map(n => [n, 'yay/' + n])], pics = await Promise.all(list.map(([, f]) => image(`${root}${f}.webp?v=1`))); return new Hopper(Object.fromEntries(list.map(([n], i) => [n, pics[i]]))); }
class Coil extends Curve { constructor(n, r) { super(); this.n = n; this.r = r; } getPoint(t, o = new Vector3()) { const a = t * TAU * this.n; return o.set(Math.cos(a) * this.r, -t, Math.sin(a) * this.r); } }

export class Hopper extends Isles {
  catchNear = 1.6;
  build() {
    this.bend.value.set(0, 0); this.dummy = new Object3D(); this.s.fog.near = 30; this.s.fog.far = 330; this.sun.position.set(-20, 27, 26); this.sun.target.position.set(0, 0, 0); this.sun.castShadow = false; this.r.shadowMap.enabled = false; this.man.root.scale.setScalar(MAN / TALL); this.pool = {}; this.kind = new Map();
    this.fluff = Array.from({ length: 30 }, (_, i) => { const n = 'uzak-' + i % 3, p = this.pics[n], z = -26 - hash(i + 1) * 62, k = 6 + hash(i + 9) * 9 - z * .06, o = new Mesh(new PlaneGeometry(k, k * p.height / p.width), this.soft(n, { opacity: .72 })); o.renderOrder = -40 + z / 4; o.frustumCulled = false; this.s.add(o); return { o, z, x: hash(i + 30) * FARX, y: hash(i + 50) * FARY, v: .2 + hash(i + 70) * .4 }; });
    // Güneş: gökyüzünde parlak bir göz ve geniş bir hale.
    const b = document.createElement('canvas'); b.width = b.height = 256; const y = b.getContext('2d'), g = y.createRadialGradient(128, 128, 4, 128, 128, 127); [[0, 1], [.05, .95], [.09, .42], [.25, .16], [.55, .05], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,236,200,${a})`)); y.fillStyle = g; y.fillRect(0, 0, 256, 256); this.tex.gunes = new CanvasTexture(b); this.star = this.put(this.s, new PlaneGeometry(110, 110), new MeshBasicMaterial({ map: this.tex.gunes, transparent: true, depthWrite: false, fog: false, blending: 2 })); this.star.renderOrder = -4.5;
    this.legs(); this.parts();
  }
  put(p, g, m, x = 0, y = 0, z = 0, s) { const o = new Mesh(g, m); o.position.set(x, y, z); o.frustumCulled = false; if (s) o.scale.set(...s); p.add(o); return o; }
  // Bacakların yerine iki çelik yay: üst ucu kalçada, alt ucunda ayakkabı.
  legs() {
    const steel = this.steel = new MeshStandardMaterial({ color: '#aeb9cc', metalness: .85, roughness: .26 }), teal = new MeshPhysicalMaterial({ color: '#12b5b0', roughness: .3, clearcoat: .6 }), coil = new TubeGeometry(new Coil(3.6, .40), 150, .072, 8), cap = new CylinderGeometry(.50, .44, .26, 28); this.coils = this.man.legs.map((l, i) => { const s = i ? -1 : 1, g = new Group(); g.position.set(s * .62, .1, 0); l.foot.removeFromParent(); l.hip.visible = false; this.man.hips.add(g); this.put(g, cap, teal, 0, -.02, 0); const c = this.put(g, coil, steel), f = new Group(); f.add(l.foot); l.foot.position.set(0, 0, 0); l.foot.rotation.set(0, .12 * s, 0); l.foot.scale.setScalar(1.15); this.put(f, cap, teal, 0, .30, 0, [.86, .7, .86]); g.add(f); return { c, f }; });
  }
  parts() {
    const ball = new SphereGeometry(1, 36, 24), std = (color, roughness, o = {}) => new MeshPhysicalMaterial({ color, roughness, ...o });
    // Yaylı bulutun üstündeki zıplama yüzeyi.
    const rim = std('#ff9d1c', .3, { clearcoat: .7 }), top = std('#fff4de', .5), coil = new TubeGeometry(new Coil(3, .42), 90, .06, 8); this.pads = Array.from({ length: 3 }, () => { const g = new Group(), h = new Group(); g.add(h); this.put(h, new CylinderGeometry(.92, .92, .07, 44), top, 0, -.04, 0, [1, 1, .62]); const r = this.put(h, new TorusGeometry(.92, .085, 12, 52), rim, 0, -.04, 0, [1, .62, 1]); r.rotation.x = Math.PI / 2; const c = this.put(g, coil, this.steel, 0, -.08, 0); g.userData = { h, c }; g.visible = false; this.s.add(g); return g; });
    // Düşen robotu geri getiren balon.
    const V = (x, y) => new Vector2(x, y), B = this.loon = new Group(); this.put(B, new LatheGeometry([V(.001, -1.12), V(.07, -1.09), V(.10, -1.02), V(.32, -.86), V(.62, -.52), V(.80, -.10), V(.80, .24), V(.66, .60), V(.40, .82), V(.001, .92)], 44), std('#f0303c', .16, { clearcoat: 1, clearcoatRoughness: .06 }), 0, 0, 0, [1.05, 1.05, 1.05]); this.put(B, new CylinderGeometry(.018, .018, 1.3, 6), std('#f7f4ee', .8), 0, -1.75, 0); B.visible = false; this.s.add(B);
    // Şimşek: kırık bir çizgi, ışık saçar.
    const P = [[0, 0], [-.16, -.34], [.03, -.40], [-.13, -.78], [.05, -.84], [-.05, -1.25]], w = [.085, .085, .075, .06, .045, .005], v = [], id = []; P.forEach(([x, y], i) => { v.push(x - w[i], y, 0, x + w[i], y, 0); if (i) { const a = i * 2; id.push(a - 2, a, a - 1, a - 1, a, a + 1); } }); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3)); g.setIndex(id); this.boltLook = new MeshBasicMaterial({ color: '#fff', side: 2, fog: false }); this.boltLook.color.setRGB(3.2, 2.7, 1.2); this.bolts = Array.from({ length: 6 }, () => { const o = this.put(this.s, g, this.boltLook); o.visible = false; o.renderOrder = 3; return o; });
    const b = document.createElement('canvas'); b.width = b.height = 64; const y = b.getContext('2d'), q = y.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(52,72,120,.8)'); q.addColorStop(1, 'rgba(52,72,120,0)'); y.fillStyle = q; y.fillRect(0, 0, 64, 64); this.tex.golge = new CanvasTexture(b); this.under = this.put(this.s, new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: this.tex.golge, transparent: true, depthWrite: false, fog: false })); this.under.renderOrder = 4;
  }
  // Her bulut kendi resmini tutar; resim, basılan çizgisi y yüksekliğine gelecek biçimde konur.
  puffy(key, name) {
    let k = this.kind.get(key); if (!k) { const S = this.pool[name] ||= []; k = S.pop() || (() => { const [w, h, cx, cy] = SIZE[name], g = new PlaneGeometry(w, h); g.translate((.5 - cx) * w, (cy - .5) * h, 0); const o = new Mesh(g, this.soft(name)); o.frustumCulled = false; this.s.add(o); return { o, name }; })(); this.kind.set(key, k); } k.seen = this.frame; k.o.visible = true; return k.o;
  }
  render({ Q, V, W, H, t, dt, free }) {
    this.pace(dt); this.size(W, H); this.frame = (this.frame || 0) + 1; const h = Math.min(dt, .1), D = this.dummy, e = k => 1 - Math.exp(-h * k), cam = this.cam, view = H / V.s, wide = W / V.s; this.hour(Math.max(0, Q.cam) * 1.1);
    // Akşam göğü bu yükseklikte griye değil leylak rengine döner; arkadaki bulutlar mavimsi kalır ki basılacak olanlar seçilsin.
    const F = this.far.color, eve = clamp((F.r - .9) / .32, 0, 1); F.setRGB(F.r - .08 * eve, F.g - .10 * eve, F.b + .52 * eve); for (const f of this.fluff) { const q = f.o.material.color; q.setRGB(q.r * .80, q.g * .89, q.b * 1.02); }
    const C = this.eye ||= { x: 0 }; C.x += (Q.x * .10 - C.x) * e(4); cam.fov = FOV; cam.updateProjectionMatrix(); cam.position.set((W / 2 - V.x) / V.s + C.x, Q.cam + (V.base - H / 2) / V.s, view / 2 / Math.tan(FOV * Math.PI / 360)); cam.rotation.set(0, 0, Q.inv > .9 ? Math.sin(t * 40) * .008 : 0); cam.updateMatrixWorld(); const c = cam.position, see = y => Math.abs(y - c.y) < view / 2 + 2.2;
    this.fast.value += ((Q.soar > 0 ? .5 : 0) - this.fast.value) * e(6); this.mid.value.set(.5, .5);
    let m = 0; for (const o of Q.clouds) {
      if (!see(o.y)) continue; const thin = o.kind === 'ince', name = thin ? 'ince' : 'bulut-' + o.no % 3, g = this.puffy(o, name), gone = o.gone ? clamp(o.gone > 5 ? 6 - o.gone : o.gone * 1.3, 0, 1) : 0, dip = .30 * Math.sin((o.push || 0) * Math.PI) * (o.push || 0), k = (o.w * 2 + .25) / SIZE[name][0], x = spot(o, Q.t), low = o.kind === 'yay' ? .46 : 0;
      g.position.set(x, o.y - dip * (low ? .3 : 1) - low + .04 * Math.sin(t * 1.1 + o.no), .32); g.scale.set((o.no % 2 ? -k : k) * (1 + dip * .3 + gone * .3), Math.max(1.05, k * 1.12) * (1 - dip * .5), 1); g.renderOrder = 2; g.material.opacity = (thin ? .82 : 1 - .5 * (o === Q.last && !free ? clamp(((Q.stay || 0) - 5) / 6, 0, 1) : 0)) * (1 - gone); g.visible = gone < 1; g.material.color.multiplyScalar(1.14); if (o.kind === 'kayan') { const q = g.material.color; q.setRGB(q.r * WARM[0], q.g * WARM[1], q.b * WARM[2]); }
      if (o.kind === 'yay' && m < 3) { const p = this.pads[m++], q = clamp(1 - .75 * Math.sin((o.push || 0) * Math.PI * 2.5) * (o.push || 0), .3, 1.5); p.visible = true; p.position.set(x, o.y - .40, 0); p.userData.h.position.y = .40 * q; p.userData.c.position.y = .36 * q; p.userData.c.scale.y = .62 * q; p.rotation.x = .24; }
      if (thin && o.gone && o.gone < .1) this.puff(x, o.y - .1, .3, 5, .7, .28); }
    for (; m < 3; m++) this.pads[m].visible = false;
    let b = 0; for (const o of Q.storms) { if (!see(o.y)) continue; const g = this.puffy(o, 'firtina'), x = spot(o, Q.t), f = Math.sin(t * 9 + o.at * 5) + Math.sin(t * 23 + o.at), on = f > .1 || Q.t - (o.hit ?? -9) < .4; g.position.set(x, o.y + .05 * Math.sin(t * 2 + o.at), .1); g.scale.set(.95, .95, 1); g.renderOrder = 2; if (f > 1.1) g.material.color.multiplyScalar(1.9); for (const s of [-1, 1]) if (b < this.bolts.length) { const l = this.bolts[b++]; l.visible = on; l.position.set(x + s * .34, o.y - .28, .05); l.rotation.z = s * .12; l.scale.setScalar(.62 + .16 * hash(Math.floor(t * 12) + s)); } } for (; b < this.bolts.length; b++) this.bolts[b].visible = false;
    for (const [key, k] of this.kind) if (k.seen !== this.frame) { k.o.visible = false; this.kind.delete(key); this.pool[k.name].push(k); }
    let n = 0; for (const p of Q.cells) { if (!see(p.y) || n >= this.cellMax) continue; D.position.set(p.x, p.y - .4 + .08 * Math.sin(t * 3 + p.x), .1); D.scale.setScalar(1.7); D.rotation.set(.12, t * 2.4 + p.x, .2); D.updateMatrix(); for (const o of this.cells) o.setMatrixAt(n, D.matrix); n++; } for (const o of this.cells) { o.count = n; o.instanceMatrix.needsUpdate = true; }
    this.robot(Q, h, t, e);
    const near = Q.clouds.filter(o => !o.gone && o.y <= Q.y + .1 && Math.abs(Q.x - spot(o, Q.t)) < o.w + .3).sort((p, q) => q.y - p.y)[0], far = near ? Q.y - near.y : 9; this.under.visible = !!near && far < 4.5 && !(Q.lift > 0); if (near) { const k = 1.5 - far * .16; this.under.position.set(Q.x, near.y - .13, .34); this.under.scale.set(k, k * .22, 1); this.under.material.opacity = .75 - far * .13; }
    const wrap = (v, w) => ((v % w) + w) % w - w / 2; for (const f of this.fluff) f.o.position.set(c.x + wrap(f.x + t * f.v, FARX), c.y + wrap(f.y - c.y, FARY), f.z);
    this.air(h, t, c, wide, view); this.dome.position.copy(c); this.dome.position.y -= 42 + Math.min(110, Math.max(0, Q.cam) * .4); this.star.position.set(c.x - wide * 3.1, c.y + view * 3.6, c.z - 200); this.dome.rotation.y = Math.PI + .3 * Math.sin(Q.cam / 160); return this.shoot();
  }
  robot(Q, h, t, e) {
    const M = this.man, L = this.lean, up = Q.vy > 0, lift = Q.lift > 0, q = structuredClone(lift ? POSES.dur : up ? POSES.zipla : POSES.inis); if (lift) { q.w = [150, 150]; q.e = [20, 20]; } q.lean = clamp(Q.vy * .4, -4, 6); if (Q.soar > 0) { q.a = [0, 0]; q.w = [166, 166]; q.e = [6, 6]; } M.move(q, 1 - Math.exp(-h * 13));
    const long = this.long = (this.long ?? 1) + ((Q.squash > .3 ? .48 : up ? 1 + .22 * clamp(Q.vy / JUMP, 0, 1) : lift ? 1.12 : 1.02) - (this.long ?? 1)) * e(Q.squash > .3 ? 60 : 16), hip = REST * long; M.hips.position.y = hip; for (const { c, f } of this.coils) { const foot = hip + .1 - .62; c.position.y = -.12; c.scale.y = Math.max(.1, foot - .42); f.position.y = -foot; f.rotation.x = up && !Q.squash ? .5 * clamp(Q.vy / JUMP, 0, 1) : 0; }
    L.position.set(Q.x, Q.y - .07, 0); this.tilt = (this.tilt || 0) + (-clamp(Q.vx * .055, -.34, .34) - (this.tilt || 0)) * e(9); L.rotation.z = this.tilt; const turn = clamp(Q.vx * .14, -.85, .85) + (Q.soar > 0 ? (1.1 - Q.soar) / 1.1 * TAU : 0); this.turn = Q.soar > 0 ? turn : (this.turn || 0) % TAU + (turn - (this.turn || 0) % TAU) * e(8); if (Math.abs(this.turn - TAU) < 1.2 && !(Q.soar > 0)) this.turn -= TAU; M.root.rotation.y = this.turn; L.visible = !(Q.inv > 0 && t * 12 % 2 < .7);
    const f = Q.soar > 0 ? 'sevinc' : lift || Q.vy < -11 || Q.inv > .9 ? 'saskin' : 'bak'; if (f !== this.mood) { this.mood = f; M.face(f); } if (Q.squash > .8 && !this.hit) this.puff(Q.x, Q.y - .05, .4, 9, .8, .2); this.hit = Q.squash > .8;
    const B = this.loon, s = this.rise = clamp((this.rise || 0) + (lift ? h * 5 : -h * 4), 0, 1); B.visible = s > .02; B.scale.setScalar(s * .95); B.position.set(Q.x + .1 * Math.sin(t * 3) + (lift ? 0 : (1 - s) * .8), Q.y + 4.4 + (lift ? 0 : (1 - s) * 2.5), .05); B.rotation.z = .06 * Math.sin(t * 2.6);
  }
}
