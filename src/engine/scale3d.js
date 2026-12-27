// Terazinin üç boyutlu sahnesi: ayak, kol, zincirli kefeler, ağırlıklar, tepsi ve oyuncak. Yalnızca bu oyun açılınca iner.
// Yerleri scale.js hesaplar, burada yalnızca çizilir. Ekran birimi pikseldir, y aşağı doğru eksidir. Oyuncaklar oyun resimlerini üreten tools/art kodundan kurulur.
import { THREE, detail, ENV, G, RENDERER, at, ball, cv, mat } from '../../tools/art/kit.js';
import { PROPS } from '../../tools/art/props.js';
const TAU = Math.PI * 2, COLORS = ['#ff3d5a', '#ff8a14', '#e0a800', '#1fa84a', '#1e7bff', '#8b3ff0'];
detail(.6);

const V = (x, y, z) => new THREE.Vector3(x, y, z), metal = (c, o = {}) => mat(c, { metalness: 1, roughness: .24, clearcoat: .4, envMapIntensity: 1.5, side: THREE.DoubleSide, ...o });
// Noktalar aşağıdan yukarı: [yarıçap, yükseklik].
const turned = (pts, m, seg = 48) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), m), ring = (R, r, m) => new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, 56).rotateX(Math.PI / 2), m);
const rod = (a, b, r, m) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
const picture = (w, h, f) => { const [c, x] = cv(w, h); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const shade = () => picture(128, 128, x => { const g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, '#0d0620b0'); g.addColorStop(.6, '#0d062060'); g.addColorStop(1, '#0d062000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
// Deniz topu: oyun resimlerindeki işlemeli top telefonda kurulurken oyunu duraklatırdı.
const beachBall = () => new THREE.Mesh(new THREE.SphereGeometry(76, 48, 32), mat('#fff', { roughness: .25, map: picture(512, 64, (x, w, h) => ['#ff3d5a', '#fff', '#ffcb2e', '#fff', '#1e7bff', '#fff', '#1fc24a', '#fff'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / 8, 0, w / 8 + 1, h); })) }));
const free = o => o.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); });

class Scale {
  constructor() {
    this.r = RENDERER; this.r.shadowMap.enabled = false; this.s = new THREE.Scene(); this.s.environment = ENV; this.s.environmentIntensity = .6; this.cam = new THREE.PerspectiveCamera(20, 1, 1, 100);
    const key = new THREE.DirectionalLight('#fff3e0', 2.1), rim = new THREE.DirectionalLight('#bcd4ff', 1.2); key.position.set(-.45, .9, 1.2); rim.position.set(1, .4, -.5); this.s.add(key, rim);
    this.dark = shade(); this.numbers = new Map(); this.toys = new Map(); this.pool = []; this.gold = metal('#ffc53d'); this.steel = metal('#e8e9f5'); this.wood = mat('#b9743a', { roughness: .5, clearcoat: .8 });
    // Ağırlığın bütün parçaları ortaktır, yalnızca rengi ve sayısı değişir. Birim yarıçaptır, taban -1'de, tutma yeri 1'dedir.
    const g = (pts, seg) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg);
    this.shape = { body: g([[0, -1], [.84, -1], [.93, -.97], [.97, -.9], [.96, -.82], [.72, .22], [.68, .31], [.58, .36], [0, .38]], 48), knob: g([[0, .3], [.3, .36], [.2, .44], [.19, .52], [.3, .6], [.37, .72], [.35, .86], [.22, .97], [0, 1]], 32), foot: new THREE.TorusGeometry(.955, .045, 10, 48), label: new THREE.CylinderGeometry(.765, .98, .92, 24, 1, true, -.82, 1.64), halo: new THREE.TorusGeometry(1.16, .1, 12, 48), blot: new THREE.PlaneGeometry(2.9, 2.9) };
  }
  size(W, H) {
    const c = this.r.domElement; if (this.was == null) this.was = [c.width, c.height]; if (c.width === W && c.height === H && this.W === W && this.H === H) return;
    this.W = W; this.H = H; const D = H * 2.8; this.r.setPixelRatio(1); this.r.setSize(W, H, false); Object.assign(this.cam, { fov: 2 * Math.atan(H / 2 / D) * 180 / Math.PI, aspect: W / H, near: D * .3, far: D * 1.8 }); this.cam.position.set(W / 2, -H / 2, D); this.cam.updateProjectionMatrix();
  }
  // Çizim tuvali "yakından bak" ekranıyla ortaktır; çıkarken eski boyuna döner.
  sleep() { if (this.was) this.r.setSize(...this.was, false); this.was = null; }

  build(P, U) {
    const id = [P.x, P.top, P.arm, P.pw, P.drop, P.r, U].join(); if (this.id === id) return; this.id = id; if (this.stage) { this.s.remove(this.stage); this.stage.traverse(o => o.geometry?.dispose()); }
    const { gold, steel, wood } = this, low = -(P.drop + U * .075), u = U * .01, post = turned([[0, low], [5 * u, low], [2.6 * u, low + 3.4 * u], [1.7 * u, low + 6 * u], [2.3 * u, low + 7.6 * u], [1.6 * u, low + 9.4 * u], [1.25 * u, low * .5], [1.45 * u, -7 * u], [2.2 * u, -5.6 * u], [1.4 * u, -4 * u], [1.4 * u, 0]], gold), base = turned([[0, low - 2.4 * u], [11.4 * u, low - 2.4 * u], [12 * u, low - 1.8 * u], [12 * u, low - .4 * u], [11.2 * u, low + .3 * u], [0, low + .4 * u]], wood, 64);
    this.beam = G(); for (const s of [-1, 1]) this.beam.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.05 * u, 1.9 * u, P.arm, 20), gold), s * P.arm / 2, 0, 0, 0, 0, -s * Math.PI / 2), at(ball(1.9 * u, steel, 24), s * P.arm, 0));
    this.badge = mat('#ffffff', { roughness: .3 }); const disc = at(new THREE.Mesh(new THREE.CylinderGeometry(5.6 * u, 5.6 * u, 3.4 * u, 48), this.badge), 0, 0, 2.2 * u, Math.PI / 2), hoop = new THREE.Mesh(new THREE.TorusGeometry(5.7 * u, .8 * u, 14, 56), gold); hoop.position.z = 3.6 * u;
    this.pans = ['#ff6f91', '#4b97ff'].map(c => {
      const w = P.pw, m = metal(c, { metalness: .55, roughness: .28 }), g = G(turned([[0, -.24 * w], [.3 * w, -.225 * w], [.66 * w, -.15 * w], [.9 * w, -.05 * w], [1.03 * w, .035 * w], [.99 * w, .045 * w], [.86 * w, -.005 * w], [.6 * w, -.02 * w], [0, -.02 * w]], m, 64), at(ring(1.01 * w, .035 * w, gold), 0, -.035 * w));
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, e = V(Math.cos(a) * w * .99, .04 * w, Math.sin(a) * w * .99); g.add(rod(e, V(0, P.drop - 1.6 * u, 0), .28 * u, steel), at(ball(.75 * u, gold, 16), e.x, -e.y, e.z)); } g.add(at(ring(1.5 * u, .45 * u, steel), 0, -P.drop, 0)); g.userData.m = m; m.userData.c = new THREE.Color(c); return g;
    });
    this.mast = G(post, base, this.beam, disc, hoop, ...this.pans); this.mast.position.set(P.x, -P.top, 0); this.tray = G(); this.stage = G(this.mast, this.tray); this.s.add(this.stage);
  }
  // Tepsinin boyu ağırlık sayısına göredir.
  layTray(P, n, gap, pitch) {
    const id = [this.id, n, gap].join(); if (this.trayId !== id) { this.trayId = id; this.tray.traverse(o => o.geometry?.dispose()); this.tray.clear(); const w = gap * n + P.r * .7, d = P.r * 2.7, h = P.r * .34, s = new THREE.Shape(), q = P.r * .5; s.absarc(w / 2 - q, d / 2 - q, q, 0, TAU / 4).absarc(q - w / 2, d / 2 - q, q, TAU / 4, TAU / 2).absarc(q - w / 2, q - d / 2, q, TAU / 2, TAU * .75).absarc(w / 2 - q, q - d / 2, q, TAU * .75, TAU); const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: h * .2, bevelSize: h * .2, bevelSegments: 4, curveSegments: 12 }); geo.rotateX(Math.PI / 2); this.tray.add(at(new THREE.Mesh(geo, this.wood), 0, P.r * 1.08)); for (let i = 0; i < n; i++) this.tray.add(at(ring(P.r * 1.02, P.r * .06, this.gold), (i - (n - 1) / 2) * gap, P.r)); }
    this.tray.position.set(P.tray.x, -P.tray.y, 0); this.tray.rotation.x = pitch;
  }
  number(v) { let t = this.numbers.get(v); if (!t) this.numbers.set(v, t = picture(256, 150, (x, w, h) => { x.font = '800 138px Rubik,system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 24; x.strokeStyle = '#1c1430'; x.strokeText(v, w / 2, h * .54); x.fillStyle = '#fff'; x.fillText(v, w / 2, h * .54); })); return t; }
  weight(i) {
    if (this.pool[i]) return this.pool[i]; const { shape: q } = this, M = (g, m) => new THREE.Mesh(g, m), body = mat('#fff', { roughness: .22, clearcoat: 1, clearcoatRoughness: .08 }), steel = this.steel.clone(), label = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }), halo = new THREE.MeshBasicMaterial({ color: '#ffd93b', transparent: true, toneMapped: false }), blot = new THREE.MeshBasicMaterial({ map: this.dark, transparent: true, depthWrite: false });
    const l = M(q.label, label), f = M(q.foot, steel), h = M(q.halo, halo), b = M(q.blot, blot); l.position.y = -.33; f.rotation.x = h.rotation.x = Math.PI / 2; f.position.y = -.9; h.position.y = -.96; b.rotation.x = -Math.PI / 2; b.position.y = -.985; l.renderOrder = 2;
    const g = G(b, M(q.body, body), M(q.knob, steel), f, l, h); g.rotation.order = 'XZY'; Object.assign(g.userData, { body, steel, label, halo: h, blot: b }); this.s.add(g); return this.pool[i] = g;
  }
  // Oyuncak ilk geldiğinde kurulur, sonra saklanır.
  toy(name) {
    let g = this.toys.get(name); if (g) return g; const m = name === 'top' ? G(beachBall()) : G(PROPS[name][0]()), b = new THREE.Box3().setFromObject(m, true), c = b.getCenter(V(0, 0, 0)), s = b.getSize(V(0, 0, 0)); m.position.set(-c.x, -b.min.y, -c.z); g = G(m); g.userData.fit = 1 / Math.max(s.x, s.y); this.toys.set(name, g);
    for (const [k, o] of this.toys) { if (this.toys.size <= 3) break; if (o !== g) { this.toys.delete(k); o.removeFromParent(); free(o); } } return g;
  }
  put(g, o, x, y, z, P, turn, { glow = 0, alpha = 1, t = 0, held = false }) {
    const { W, H } = this, D = H * 2.8, k = (D - z) / D, d = g.userData; g.visible = true; g.position.set(W / 2 + (x - W / 2) * k, -(H / 2 + (y - H / 2) * k), z); g.scale.setScalar(P.r); g.rotation.set(turn.x, turn.y, turn.z);
    d.body.color.set(COLORS[o.i % COLORS.length]); d.body.emissive.set(COLORS[o.i % COLORS.length]); d.body.emissiveIntensity = glow * .25; const map = this.number(o.v); if (d.label.map !== map) { d.label.map = map; d.label.needsUpdate = true; } d.halo.visible = glow > .05; d.halo.material.opacity = glow; d.halo.scale.setScalar(1 + .04 * Math.sin(t * 8)); d.blot.visible = !held && alpha === 1;
    for (const m of [d.body, d.steel, d.label]) { m.opacity = alpha; const see = alpha < 1 || m === d.label; if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } }
  }
  // front: yalnızca elin önünde duran ağırlıklar çizilir, sahnenin geri kalanı çizilmez.
  render({ W, H, U, P, S, pitch, lit, t, ok, glow, front, shown, ghost }) {
    this.size(W, H); this.build(P, U); const n = S.things.length; this.stage.visible = !front;
    if (!front) {
      this.layTray(P, n, Math.min(P.r * 2.7, W * .9 / n), pitch); this.mast.rotation.set(pitch, S.yaw, 0); this.beam.rotation.z = -S.a; this.badge.color.set(ok ? '#1fc24a' : '#ffffff');
      this.pans.forEach((g, k) => { const s = k ? 1 : -1, m = g.userData.m; g.position.set(s * Math.cos(S.a) * P.arm, -s * Math.sin(S.a) * P.arm - P.drop, 0); m.color.copy(m.userData.c); if (lit[k] === 2) m.color.set('#3ed35c'); m.emissive.set(lit[k] === 2 ? '#1fc24a' : '#ffe14d'); m.emissiveIntensity = lit[k] ? Math.min(1, lit[k]) * (.34 + .12 * Math.sin(t * 7)) : 0; });
      const toy = this.toy(S.toy), pan = this.pans[0]; if (toy.parent !== pan || this.sat !== toy) { this.sat?.removeFromParent(); pan.add(toy); this.sat = toy; } toy.scale.setScalar(toy.userData.fit * U * .165); toy.position.set(0, (ok ? Math.abs(Math.sin(t * 8)) * U * .02 : 0) - P.pw * .02, -P.pw * .22); toy.rotation.y = Math.sin(t * .8) * .22 + (ok ? Math.sin(t * 6) * .3 : 0);
    }
    for (const g of this.pool) if (g) g.visible = false;
    for (const o of S.things) if (shown(o)) this.put(this.weight(o.i), o, o.x, o.y, o.z || 0, P, V(pitch * .8 + (o.rx || 0), o.side === null ? 0 : S.yaw * .7, o.rz || 0), { glow: glow(o), t, held: front });
    if (ghost) this.put(this.weight(n), ghost.o, ghost.x, ghost.y, P.r, P, V(pitch, 0, 0), { alpha: ghost.a });
    this.r.setClearColor(0, 0); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
export const open = () => document.fonts.load('800 40px Rubik').catch(() => {}).then(() => new Scale());
