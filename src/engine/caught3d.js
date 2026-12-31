// Can bitince oynayan kısa yakalanma sahnesi: mor robot pervanesiyle gelir, ağını maskotun üstüne indirir ve onu alıp gider. Kansız ve şakacıdır.
// Mountain sınıfından türeyen her sahnede oyunun kendi dünyasında oynar; oyun yalnızca GAMES kaydına ownEnd: true yazar. Önünde bulut, araba gibi bir şey kalıyorsa sahnenin sınıfına catchNear (maskot boyu kadar yaklaşma), maskot bir araçta oturuyorsa catchFloor (yerin yüksekliği) konur. Süreyi games.js sayar.
import { CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, Quaternion, SphereGeometry, SRGBColorSpace, CanvasTexture, RepeatWrapping, TorusGeometry, Vector3 } from 'three';
import { Maskot } from './maskot3d.js';
export const CLIP = 4.2;
const DEG = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
function mesh() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 7; x.strokeRect(0, 0, 64, 64); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(14, 6); return t; }
// Birimler maskotun kendi birimidir (boyu 10,6); bütün takım maskotun boyuna göre küçültülür.
export class Catcher {
  constructor(scene) {
    this.scene = scene; const B = this.box = new Group(), k = this.foe = new Maskot(''), M = k.bot.M; M.teal.color.set('#8a3ff0'); k.root.traverse(o => { o.castShadow = false; });
    const grey = new MeshLambertMaterial({ color: '#4b4560' }), gold = new MeshLambertMaterial({ color: '#ffb51f' }), wing = new MeshLambertMaterial({ color: '#ffcb2e', side: DoubleSide });
    const mast = new Mesh(new CylinderGeometry(.13, .13, 1.5, 10), grey); mast.position.y = 11.2; this.fan = new Group(); this.fan.position.y = 11.9; for (const a of [0, 1, 2]) { const w = new Mesh(new CylinderGeometry(.42, .42, 3.4, 12), wing); w.scale.z = .12; w.rotation.set(Math.PI / 2 - .2, 0, a * Math.PI * 2 / 3, 'YXZ'); const g = new Group(); w.rotation.set(Math.PI / 2, 0, 0); w.scale.set(1, 1, .14); w.position.z = 1.7; g.add(w); g.rotation.y = a * Math.PI * 2 / 3; this.fan.add(g); } this.fan.add(new Mesh(new SphereGeometry(.36, 16, 12), gold)); k.root.add(mast, this.fan);
    this.rig = new Group(); this.rig.add(k.root); B.add(this.rig);
    // Ağ: yukarıdan inen kubbe, altın çember ve sap.
    const N = this.net = new Group(), dome = new SphereGeometry(5.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 2.15, 1); const cloth = new Mesh(dome, new MeshBasicMaterial({ map: mesh(), alphaTest: .5, side: DoubleSide, color: '#fff6dc' })); const rim = new Mesh(new TorusGeometry(5.6, .22, 10, 48), gold); rim.rotation.x = Math.PI / 2; const pole = new Mesh(new CylinderGeometry(.17, .17, 6, 10), gold); pole.position.y = 14.8; N.add(cloth, rim, pole); B.add(N);
    // Başın çevresinde dönen küçük yıldızlar.
    this.stars = new Group(); const spark = new MeshBasicMaterial({ color: '#ffd23a' }); for (let i = 0; i < 5; i++) { const s = new Mesh(new SphereGeometry(.3, 5, 3), spark), a = i / 5 * Math.PI * 2; s.position.set(Math.cos(a) * 2.9, .25 * Math.sin(a * 2), Math.sin(a) * 2.9); this.stars.add(s); } B.add(this.stars);
    B.visible = false; scene.s.add(B); this.p = new Vector3(); this.q = new Quaternion(); this.v = new Vector3(); this.d = new Vector3(); this.look = new Vector3(); this.on = false;
  }
  start() {
    const S = this.scene, r = S.man.root, B = this.box; this.on = true; r.updateWorldMatrix(true, false); r.getWorldPosition(this.p); if (S.catchFloor !== undefined) this.p.y = S.catchFloor; const k = this.k = r.getWorldScale(this.v).x; this.was = { up: r.parent, p: r.position.clone(), q: r.quaternion.clone(), s: r.scale.clone(), lean: S.lean.visible, seen: r.visible, legs: S.man.legs.map(l => l.hip.visible) };
    const high = 10.6 * k; this.d.copy(S.cam.position).sub(this.p); this.d.y -= high * .5; const flat = Math.hypot(this.d.x, this.d.z), up = Math.atan2(this.d.y, flat); this.yaw = Math.atan2(this.d.x, this.d.z); this.tip = clamp(up, 0, 1.4) * .62; this.d.normalize();
    B.position.copy(this.p); B.scale.setScalar(k); B.rotation.set(-this.tip, this.yaw, 0, 'YXZ'); B.visible = true; this.near = (S.catchNear || 0) * high; B.add(r); r.position.set(0, 0, 0); r.scale.setScalar(1); r.rotation.set(0, 0, 0); r.visible = true; for (const l of S.man.legs) l.hip.visible = true; this.mood = '';
  }
  stop() {
    if (!this.on) return; const S = this.scene, r = S.man.root, w = this.was; this.on = false; this.box.visible = false; w.up.add(r); r.position.copy(w.p); r.quaternion.copy(w.q); r.scale.copy(w.s); r.visible = w.seen; S.lean.visible = w.lean; S.man.legs.forEach((l, i) => { l.hip.visible = w.legs[i]; }); S.mood = null; S.sat = false; S.man.face('bak');
  }
  // u: sahnenin saniyesi. Kamerayı yalnızca bu kare için değiştirir; draw bitince eski yerine koyar.
  pose(u) {
    if (!this.on) this.start(); const S = this.scene, M = S.man, F = this.foe, r = M.root, c = S.cam, high = 10.6 * this.k, come = ease(u / .75), drop = ease((u - .75) / .38) ** 2, away = clamp((u - 3.15) / .95, 0, 1) ** 2, held = u > 1.1, i = Math.sin(u * 7); S.lean.visible = false; r.visible = true; if (r.parent !== this.box) this.box.add(r);
    this.box.position.copy(this.p).addScaledVector(this.d, this.near * come); const lift = away * 34, jig = held ? Math.abs(Math.sin((u - 1.1) * 9)) * .5 * (1 - ease((u - 1.1) / 1.4)) : 0;
    M.move(!held ? { t: [6, 6], k: [12, 12], a: [150 * come, 150 * come], w: [26, 26], e: [30, 30], lean: -8 * come, y: 3.95, sway: 6 * i } : u < 2 ? { t: [30 + 20 * i, 30 - 20 * i], k: [40, 40], a: [120 - 30 * i, 120 + 30 * i], w: [40, 40], e: [40, 40], lean: 6, y: 3.9, sway: 12 * i } : { t: [84, 84], k: [40, 40], a: [34, 34], w: [16, 16], e: [70, 70], lean: 14, y: 1.15, sway: 3 * i }, .3); r.position.set(0, lift + jig, 0); r.rotation.set(0, 0, 0); r.scale.setScalar(1);
    const f = u < 1.95 ? 'saskin' : 'uyku'; if (f !== this.mood) { this.mood = f; M.face(f); F.face(u < 1 ? 'kararli' : 'sevinc'); }
    if (u > 1.05 && !this.glad) { this.glad = true; F.face('sevinc'); } if (u < 1) this.glad = false;
    const x = mix(15, 7.4, come), y = mix(15, 3.4, come) + .5 * Math.sin(u * 5) + lift; this.rig.position.set(x, y, mix(-3, -.6, come)); this.rig.rotation.set(0, -.55 * (1 - .4 * Number(held)), (1 - come) * .5 - away * .15); F.move(held ? { t: [24 + 8 * i, 24 - 8 * i], k: [40, 40], a: [158, 40 + 60 * Math.abs(i)], w: [30, 40], e: [10, 60], lean: -6, y: 4, sway: 6 * i } : { t: [20, 30], k: [36, 50], a: [160 - 40 * drop, 150 - 50 * drop], w: [10, 10], e: [16, 16], lean: 8, y: 4, sway: 10 }, .25); this.fan.rotation.y = u * 34;
    this.net.position.set(mix(5, 0, come), mix(mix(22, 13.5, come), 0, drop) + lift, 0); this.net.rotation.z = -(1 - drop) * .3 * come; this.net.visible = u > .1; this.stars.visible = u > 1.9; this.stars.position.set(0, 9.4 + lift + .2 * i, .8); this.stars.rotation.y = u * 3.4;
    this.box.updateMatrixWorld(true); const near = ease(u / .9), tan = Math.tan(c.fov * DEG / 2), dist = Math.max(high * 1.0 / tan, high * 1.12 / (tan * c.aspect)), Q = this.save ||= { p: new Vector3(), q: new Quaternion() }; Q.p.copy(c.position); Q.q.copy(c.quaternion); this.look.set(2.6, 6.6, 0).applyMatrix4(this.box.matrixWorld); this.v.copy(this.look).addScaledVector(this.d, dist); c.position.lerp(this.v, near); c.lookAt(this.look); this.q.copy(c.quaternion); c.quaternion.copy(Q.q).slerp(this.q, near); c.updateMatrixWorld();
  }
  done() { const c = this.scene.cam; c.position.copy(this.save.p); c.quaternion.copy(this.save.q); }
}
