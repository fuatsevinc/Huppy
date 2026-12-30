// Misket Dörtlüsü'nün üç boyutlu sahnesi: bahçedeki masada ahşap ayaklı cam tüpler, içlerinde parlak misketler, yanında maskot.
// Işık, gök yansıması ve ahşap Satranç'ın masasından gelir (chess3d.js). Arkadaki bahçe resmini oyun ekranı çizer (fon.js).
import { BackSide, CylinderGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { SIDES } from './four.js';
const TAU = Math.PI * 2, C = 2, FOOT = 1.7, R = .88, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PINE = ['#8d5a30', '#472409', '#c08a52'];
export async function open() { return new Rack(); }

export class Rack extends Garden {
  board() {
    this.leaves.visible = false; this.sun.position.set(-20, 30, 24); this.top.position.set(0, 0, 38); this.s.environmentIntensity = .8;
    const map = paint(1024, 256, x => wood(x, 0, 0, 1024, 256, PINE, 21)), w = this.wood = new MeshPhysicalMaterial({ map, roughness: .38, clearcoat: .7, clearcoatRoughness: .2 }), brass = this.brass = new MeshPhysicalMaterial({ color: '#e8b04a', metalness: .85, roughness: .24 }), add = (g, m, shade = true) => { const o = new Mesh(g, m); o.castShadow = shade; o.receiveShadow = shade; this.s.add(o); return o; };
    this.foot = add(new RoundedBoxGeometry(1, FOOT, 3.6, 4, .22), w); this.rails = [1.12, -1.12].map(z => { const o = add(new RoundedBoxGeometry(1, .42, .26, 3, .1), w); o.position.z = z; return o; }); this.posts = [0, 1].map(() => add(new RoundedBoxGeometry(.42, 1, 2.5, 3, .14), w));
    // Cam: arkası, önü, ışık çizgileri, tepede pirinç halka.
    const rim = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'float rim=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2); diffuseColor.a=mix(diffuseColor.a*.5,.62,rim); outgoingLight=mix(outgoingLight,vec3(.86,.96,1.),rim*.45);\n#include <opaque_fragment>'); };
    const tube = new CylinderGeometry(.97, .97, 1, 36, 1, true), glass = o => new MeshPhysicalMaterial({ color: '#dff2ff', transparent: true, depthWrite: false, roughness: .04, envMapIntensity: 1.5, ...o, onBeforeCompile: rim }), back = glass({ side: BackSide, opacity: .16 }), front = glass({ opacity: .13 }), shine = new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .34, depthWrite: false });
    this.tubes = Array.from({ length: 7 }, () => { const a = add(tube, back, false), b = add(tube, front, false), l = add(new PlaneGeometry(.10, 1), shine, false), k = add(new PlaneGeometry(.04, 1), shine, false), ring = add(new TorusGeometry(.97, .075, 12, 40).rotateX(Math.PI / 2), brass), g = add(new PlaneGeometry(1.9, 1), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), false); a.renderOrder = 0; g.renderOrder = 1; b.renderOrder = 3; l.renderOrder = k.renderOrder = 4; return { a, b, l, k, ring, g }; });
  }
  men() {
    const skin = ([a, b, l]) => paint(512, 256, x => { x.fillStyle = a; x.fillRect(0, 0, 512, 256); x.lineCap = 'round'; for (const [c, w, y] of [[b, 34, 60], [l, 22, 100], ['#ffffff', 9, 128], [b, 26, 170], [l, 14, 210]]) { x.beginPath(); for (let i = -1; i <= 33; i++) { const u = i * 16; x.lineTo(u, y + Math.sin(u / 512 * TAU * 2 + y) * 30); } x.strokeStyle = c; x.lineWidth = w; x.stroke(); } }), g = new SphereGeometry(R, 36, 26);
    this.skins = SIDES.map(s => { const map = skin(s), o = { map, roughness: .06, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.1 }; return [new MeshPhysicalMaterial(o), new MeshPhysicalMaterial({ ...o, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .55 })]; });
    this.pool = Array.from({ length: 43 }, (_, i) => { const m = new Mesh(g, this.skins[0][0]); m.castShadow = m.receiveShadow = true; m.visible = false; m.renderOrder = 2; m.rotation.set(i * 1.9, i * 2.7, i); this.s.add(m); return m; });
  }
  X(c) { return (c - (this.n - 1) / 2) * C; }
  // Kamera: tüplerin önü, düz çizimdeki tahtanın üstüne oturur; dokunma hesabı düz alanda kalır.
  place(P, W, H, cam) {
    const key = [W, H, P.x | 0, P.y | 0, P.s | 0, P.n, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.n = P.n; const { n, m } = P, c = this.cam, p = .13, tall = m * C, mid = new Vector3(0, FOOT + tall / 2, 0); c.aspect = W / H; c.clearViewOffset(); let lo = 10, hi = 280;
    for (let i = 0; i < 40; i++) { const D = (lo + hi) / 2; c.position.set(0, mid.y + Math.sin(p) * D, Math.cos(p) * D); c.rotation.set(-p, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); const px = v => (new Vector3(v, mid.y, 0).project(c).x * .5 + .5) * W; if (px(n) - px(-n) > P.w) lo = D; else hi = D; } c.setViewOffset(W, H, W / 2 - (P.x + P.w / 2), H / 2 - (P.y + P.h / 2), W, H); c.updateMatrixWorld();
    this.top.visible = !cam; const wide = n * C + 1.3; this.foot.scale.x = wide; this.foot.position.y = FOOT / 2; this.rails.forEach(r => { r.scale.x = wide - .3; r.position.y = FOOT + tall + .1; }); this.posts.forEach((o, i) => { o.scale.y = tall + .5; o.position.set((i ? 1 : -1) * (n + .32), FOOT + tall / 2, 0); });
    this.tubes.forEach((q, i) => { const on = i < n, x = this.X(i), y = FOOT + (tall + .5) / 2; for (const o of Object.values(q)) o.visible = on; for (const o of [q.a, q.b, q.l, q.k]) { o.scale.y = tall + .5; o.position.set(x, y, 0); } q.l.position.set(x - .56, y, .80); q.k.position.set(x + .66, y, .72); q.ring.position.set(x, FOOT + tall + .5, 0); q.g.scale.y = tall + .3; q.g.position.set(x, y, -1.02); });
    const b = P.bot; this.bot.root.visible = !!b && !cam; if (b) { const at = this.aim(b.x, b.y, 0); this.home = { ...at, s: b.k / (P.s / 2) / 2.95 }; }
  }
  render({ P, Q, W, H, cam, duo, mine, glow, t, dt }) {
    this.place(P, W, H, cam); if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(W, H); const end = Q.phase === 'son', out = end ? Q.t - 2.1 : -1, beat = .5 + .5 * Math.sin(t * 7);
    this.tubes.forEach((q, i) => { const pick = mine && Q.col === i, lit = glow.includes(i); q.g.visible = i < P.n && (pick || lit); q.g.material.color.set(pick ? SIDES[Q.turn > 0 ? 0 : 1][0] : '#fff27a'); q.g.material.opacity = pick ? .55 : .25 + .35 * beat; });
    const k = 1 - Math.exp(-dt * 16); this.ghost = this.ghost == null ? Q.aim : this.ghost + (Q.aim - this.ghost) * k;
    this.pool.forEach((o, i) => {
      const b = Q.balls[i]; if (i === 42) { o.visible = mine; if (mine) { o.material = this.skins[Q.turn > 0 ? 0 : 1][0]; o.scale.setScalar(1); o.position.set(this.X(this.ghost), FOOT + (P.m + .72) * C + Math.sin(t * 4) * .10, 0); o.rotation.set(t * .6, t * .9, 0); } return; } o.visible = !!b; if (!b) return;
      const hot = end && Q.line?.includes(b.c + b.r * P.n) && Q.t > .45; o.material = this.skins[b.who > 0 ? 0 : 1][hot && beat > .35 ? 1 : 0]; o.scale.setScalar(hot ? 1 + .07 * beat : 1); let y = FOOT + (b.y + .5) * C, z = 0;
      // El bitince tüplerin altı açılır, misketler masaya yuvarlanır.
      if (out > 0) { const u = Math.max(0, out - b.r * .05), fall = 42 * u * u, over = Math.max(0, fall - (y - R)); y = Math.max(R, y - fall); if (over > 0) { const g = Math.min(1, over / 6); z = 2.2 * g + over * .55; o.rotation.x = i + z / R; } } else { o.rotation.x = i * 1.9 + b.y * 1.2; } o.position.set(this.X(b.c), y, z); if (z > 40) o.visible = false;
    });
    if (this.bot.root.visible) this.mascot(Q, duo, t, end); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  mascot(Q, duo, t, end) {
    const { x, z, s } = this.home, think = !duo && !end && Q.turn < 0, joy = end && (duo || Q.who < 0), sad = end && !duo && Q.who > 0, jump = joy ? Math.abs(Math.sin(t * 5)) * .8 : 0, toss = !end && Q.balls.length && Q.balls.at(-1).who < 0 && Q.balls.at(-1).age < .6 ? Math.sin(Q.balls.at(-1).age / .6 * Math.PI) : 0, yaw = x < -2 ? .42 : 0;
    this.bot.set(pose({ x, y: 1.42 * s + Math.sin(t * 2.2) * .08 + jump, z, s, yaw, pitch: .02 + toss * .12, hy: Math.sin(t * .7) * .1 + yaw * .4, hp: think ? -.14 + .05 * Math.sin(t * 2) : 0, hr: think ? .12 : 0, face: joy ? 'sevinc' : sad ? 'uzgun' : think ? 'dusun' : 'mutlu', look: [yaw ? .6 : 0, .25], R: joy ? [-.75, .55, .3] : [-.80, -.5, .3], L: joy ? [.75, .55, .3] : think ? [.42, .05, .55] : [.80, -.5 + toss * 1.1, .35 + toss * .3] }), t, { blink: t % 4.1 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; this.ghost = null; }
}
