// Huppio'nun maskotu, üç boyutlu: model, duruşlar ve şapkalar. Yüzünü robotface.js çizer. Yalnızca maskotlu oyun açılınca iner.
// Model ilk kez tanıtım videosu için kuruldu (tools/maskot, HUP-124); burada telefona göre hafifletildi.
// Robotun yüzü +z yönüne bakar. R robotun sağ eli (izleyicinin solunda, x < 0), L sol elidir.
import * as THREE from 'three';
import { drawRobotFace, FACE_W as FW, FACE_H as FH } from './robotface.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t;
const CYAN = '#3df0ff', fxX = x => FW / 2 + x * 560, fxY = y => FH / 2 - (y + .1) * 560;
const RX = 1, RY = .83, RZ = .9;

// ---- malzemeler
const phys = o => new THREE.MeshPhysicalMaterial({ roughness: .28, clearcoat: 1, clearcoatRoughness: .06, ...o });
const mats = () => ({
  white: phys({ color: '#fffafc' }), teal: phys({ color: '#0cb8ae', roughness: .2 }), dark: phys({ color: '#23233a', roughness: .35, metalness: .3 }), metal: phys({ color: '#6d6f92', roughness: .25, metalness: .8 }),
  gold: phys({ color: '#ffb52b', roughness: .2, metalness: .75 }), glow: new THREE.MeshBasicMaterial({ color: '#5ff4ff', toneMapped: false }), orange: phys({ color: '#ff7a1f' }), red: phys({ color: '#e8203f' }), purple: phys({ color: '#7a2cf0' }), yellow: phys({ color: '#ffc91f' }), cloth: new THREE.MeshPhysicalMaterial({ color: '#d81f3c', roughness: .75, sheen: 1, sheenColor: new THREE.Color('#ff8a9a'), side: THREE.DoubleSide }), wood: phys({ color: '#d79a57', roughness: .5 }),
});

// ---- geometri yardımcıları
// Merkezden kenara doğru örülen yama: outline(θ) → [u, v], surf(u, v) → nokta
function patch(outline, surf, [cu, cv], n = 96, m = 24) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const [a, b] = outline(i / n * TAU), t = j / m, u = lerp(cu, a, t), v = lerp(cv, b, t), p = surf(u, v); pos.push(p.x, p.y, p.z); uv.push(u, v); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function edge(outline, surf, r, n = 120) { const pts = Array.from({ length: n }, (_, i) => surf(...outline(i / n * TAU))); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), n * 2, r, 10, true); }
const line = (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 10);
const front = off => (x, y) => V(x, y, RZ * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (y / RY) ** 2)) + off);
const top = off => (x, z) => V(x, RY * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (z / RZ) ** 2)) + off, z);
const lathe = (pts, n = 64) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(60), n);
const rounded = (r1, r2, h, b = .03) => new THREE.LatheGeometry([[0, h / 2], [r2 - b, h / 2], [r2 - b * .3, h / 2 - b * .3], [r2, h / 2 - b], [r1, -h / 2 + b], [r1 - b * .3, -h / 2 + b * .3], [r1 - b, -h / 2], [0, -h / 2]].map(p => new THREE.Vector2(...p)).reverse(), 48);
const visorLine = t => { const c = Math.cos(t), s = Math.sin(t), n = 2 / 2.7, x = .8 * Math.sign(c) * Math.abs(c) ** n; let y = .5 * Math.sign(s) * Math.abs(s) ** n; if (s > 0) y -= .085 * Math.exp(-((x / .3) ** 2)); return [x, y - .1]; };
const crownLine = t => { const c = Math.cos(t), s = Math.sin(t), z = .16 + .6 * s, w = .34 * (.72 + .28 * s); return [w * Math.sign(c) * Math.abs(c) ** .8, z]; };
const glowTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(.6, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return t = new THREE.CanvasTexture(c); }; })();
// Saydam zemine de çizilebilsin diye ışıma alfayı da biraz artırır.
function glow(size, color = CYAN, a = .6) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(size); return s; }

// ---- el
function makeHand(M, side) {
  const g = new THREE.Group(), palm = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), M.dark); palm.scale.set(.135, .13, .085); palm.position.y = .1; g.add(palm); g.fingers = [];
  const back = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), M.white); back.scale.set(.115, .11, .06); back.position.set(0, .1, -.045); g.add(back);
  const finger = (x, y, z, r, l1, l2, tilt) => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(x, y, z); a.rotation.z = tilt; const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(r, l1, 8, 18), M.white), s2 = new THREE.Mesh(new THREE.CapsuleGeometry(r * .97, l2, 8, 18), M.white); s1.position.y = l1 / 2; b.position.y = l1 + r * .35; s2.position.y = l2 / 2; b.add(s2); a.add(s1, b); a.b = b; g.add(a); return a; };
  const t = -side;   // başparmak gövdeye bakar
  g.thumb = finger(t * .105, .06, .02, .052, .075, .06, -t * .95);
  for (let i = 0; i < 4; i++) { const u = (1.5 - i) / 1.5; g.fingers.push(finger(t * u * .096, .19 + (i === 0 || i === 3 ? -.012 : .008), 0, .047 - (i === 3 ? .005 : 0), .085, .07, -t * u * .2)); }
  g.curl = c => { const a = Array.isArray(c) ? c : [c, c, c, c, c]; g.fingers.forEach((f, i) => { f.rotation.x = a[i + 1] * 1.55; f.b.rotation.x = a[i + 1] * 1.6; f.rotation.z = -t * (1.5 - i) / 1.5 * .2 * (1 - a[i + 1]); }); g.thumb.rotation.x = a[0] * .9; g.thumb.rotation.z = -t * lerp(.95, .15, a[0]); g.thumb.b.rotation.x = a[0] * .9; };
  g.curl(.15); return g;
}

export class Robot {
  constructor() {
    const M = this.M = mats(), root = this.root = new THREE.Group(), add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; }; this.add = add;
    // gövde
    const body = this.body = new THREE.Group(); root.add(body); body.scale.set(1.1, 1.06, 1);
    const prof = [[.001, -1.0], [.17, -.975], [.32, -.88], [.44, -.7], [.495, -.48], [.47, -.27], [.37, -.1], [.24, 0]], curve = new THREE.SplineCurve(prof.map(p => new THREE.Vector2(...p))), tab = curve.getPoints(200), R = y => { let i = tab.findIndex(p => p.y >= y); if (i < 1) i = 1; const a = tab[i - 1], b = tab[i]; return lerp(a.x, b.x, (y - a.y) / (b.y - a.y || 1)); };
    const on = off => (a, y) => V(Math.sin(a) * (R(y) + off), y, Math.cos(a) * (R(y) + off));
    add(body, lathe(prof, 80), M.white); add(body, new THREE.LatheGeometry(tab.filter(p => p.y < -.86).map(p => new THREE.Vector2(p.x + .012, p.y - .004)), 64), M.teal); add(body, new THREE.TorusGeometry(R(-.86) + .004, .014, 10, 64), M.dark, 0, -.86).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const o = t => { const c = Math.cos(t), n = Math.sin(t); return [s * (1.25 + .42 * Math.sign(c) * Math.abs(c) ** .75), -.62 + (.19 + .05 * c) * Math.sign(n) * Math.abs(n) ** .75]; }, m = add(body, patch(o, on(.014), [s * 1.25, -.62]), M.teal.clone()); m.material.side = THREE.DoubleSide; add(body, edge(o, on(.006), .011), M.dark); }
    add(body, line(Array.from({ length: 20 }, (_, i) => on(.001)(-.95 + i / 19 * 1.9, -.7 + Math.cos(i / 19 * TAU) * .03)), .006, 60), M.metal);
    add(body, new THREE.TorusGeometry(.3, .062, 18, 64), M.teal, 0, -.055).rotation.x = Math.PI / 2; add(body, new THREE.CylinderGeometry(.2, .24, .2, 40), M.dark, 0, .03);
    const chest = this.chest = new THREE.Group(); chest.position.set(0, -.4, R(-.4) + .005); chest.rotation.x = .02; body.add(chest); const dsk = add(chest, rounded(.18, .17, .05, .02), M.teal); dsk.rotation.x = Math.PI / 2; add(chest, new THREE.TorusGeometry(.108, .024, 14, 48), M.glow, 0, 0, .03); this.chestGlow = glow(.62, CYAN, .5); this.chestGlow.position.z = .09; chest.add(this.chestGlow);
    // girdap
    const sw = this.swirl = new THREE.Group(); sw.position.y = -1.1; const tilt = new THREE.Group(); tilt.rotation.x = .32; tilt.add(sw); body.add(tilt); sw.position.z = -.28; const arc = (r, w, y, a0, len, tilt) => { const n = 60, g = new THREE.TorusGeometry(r, w, 8, n, len), c = [], p = g.attributes.position; for (let j = 0; j <= 8; j++) for (let i = 0; i <= n; i++) { const k = Math.sin(i / n * Math.PI) ** .7; c.push(.16 * k, .78 * k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.rotateX(Math.PI / 2); g.rotateY(a0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); m.position.y = y; m.rotation.z = tilt; sw.add(m); };
    arc(.5, .03, .1, 0, 5, .04); arc(.4, .026, -.06, 3.4, 5, -.05); arc(.26, .022, -.2, 1.2, 5, .05); const sg = glow(1.25, '#1f8dff', .5); sg.position.y = .02; sw.add(sg);
    // kafa
    const neck = this.neck = new THREE.Group(); neck.position.y = .04; root.add(neck); const head = this.head = new THREE.Group(); head.position.y = .74; neck.add(head);
    const hs = add(head, new THREE.SphereGeometry(1, 96, 72), M.white); hs.scale.set(RX, RY, RZ);
    const c = this.fc = document.createElement('canvas'); c.width = FW / 2; c.height = FH / 2; this.fx = c.getContext('2d'); this.ftex = new THREE.CanvasTexture(c); this.ftex.colorSpace = THREE.SRGBColorSpace; this.ftex.generateMipmaps = false; this.ftex.minFilter = THREE.LinearFilter;
    const vg = patch(visorLine, front(.004), [0, -.1], 128, 40), uv = vg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, fxX(uv.getX(i)) / FW, 1 - fxY(uv.getY(i)) / FH);
    this.visor = add(head, vg, phys({ color: '#000', emissive: '#fff', emissiveMap: this.ftex, roughness: .12, clearcoatRoughness: .03, envMapIntensity: .75 })); add(head, edge(visorLine, front(.004), .036), M.white); add(head, edge(t => { const [x, y] = visorLine(t); return [x * .972, (y + .1) * .96 - .1]; }, front(.012), .013), M.dark);
    add(head, patch(crownLine, top(.016), [0, .16]), M.teal.clone()).material.side = THREE.DoubleSide; add(head, edge(crownLine, top(.008), .014), M.teal); 
    for (const s of [-1, 1]) add(head, line(Array.from({ length: 14 }, (_, i) => top(.002)(s * (.4 + Math.sin(i / 13 * Math.PI) * .05), -.2 + i / 13 * .42)), .022), M.dark);
    for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * .93, -.03, -.06); e.rotation.z = -s * Math.PI / 2; e.rotation.y = 0; head.add(e); add(e, rounded(.39, .37, .16, .04), M.metal); add(e, rounded(.36, .33, .16, .04), M.dark, 0, .06); add(e, rounded(.32, .29, .12, .04), M.white, 0, .12); add(e, rounded(.225, .21, .08, .03), M.teal, 0, .165); const t = add(e, new THREE.TorusGeometry(.245, .034, 14, 64), M.glow, 0, .18); t.rotation.x = Math.PI / 2; const g = glow(1.05, CYAN, .42); g.position.y = .24; e.add(g); }
    const ant = this.ant = new THREE.Group(); ant.position.set(0, RY - .02, -.12); head.add(ant); add(ant, rounded(.07, .05, .06, .015), M.metal, 0, .02); add(ant, new THREE.CylinderGeometry(.017, .024, .26, 16), M.metal, 0, .15); this.bulb = add(ant, new THREE.SphereGeometry(.092, 32, 24), phys({ color: '#39dff0', emissive: '#19c9e6', emissiveIntensity: .8 }), 0, .34); this.antGlow = glow(.75, CYAN, .6); this.antGlow.position.y = .34; ant.add(this.antGlow);
    // kollar
    this.arm = {}; for (const [k, s] of [['R', -1], ['L', 1]]) {
      const sh = V(s * .5, -.22, .02), up = new THREE.Group(), lo = new THREE.Group(), hand = makeHand(M, s); root.add(up, lo, hand); hand.scale.setScalar(1.32); const collar = add(root, new THREE.TorusGeometry(.135, .045, 14, 40), M.teal, s * .45, -.2, .02); collar.rotation.set(0, Math.PI / 2 - s * .15, 0);
      const um = add(up, new THREE.SphereGeometry(1, 32, 24), M.white, 0, .14); um.scale.set(.145, .19, .145); const j = add(up, new THREE.SphereGeometry(.105, 24, 18), M.dark, 0, .33); j.scale.y = 1.1;
      add(lo, lathe([[.001, -.02], [.1, 0], [.165, .09], [.195, .22], [.19, .33], [.16, .4]], 48), M.white); add(lo, new THREE.TorusGeometry(.158, .036, 14, 48), M.teal, 0, .4).rotation.x = Math.PI / 2; add(lo, new THREE.CylinderGeometry(.09, .13, .1, 32), M.dark, 0, .43);
      this.arm[k] = { s, sh, up, lo, hand, L1: .35, L2: .46 };
    }
    this.props = {}; this.key = '';
  }
  // p: duruş (mimic.js içindeki BASE), t: saniye. Elin yeri gövde uzayında verilir, dirsek kendiliğinden bükülür.
  set(p, t = 0, extra = {}) {
    const r = this.root; r.position.set(p.x, p.y, p.z); r.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ'); r.scale.setScalar(p.s); this.neck.rotation.set(p.hp, p.hy, p.hr, 'YXZ'); this.ant.rotation.z = Math.sin(t * 7) * .05 - p.roll * .5 - (extra.vx || 0); this.swirl.children.forEach((m, i) => { if (m.isMesh) m.rotation.y = t * (i % 2 ? -5 : 6) + i * 2; }); this.swirl.scale.setScalar(p.swirl * (1 + Math.sin(t * 9) * .03)); this.swirl.visible = p.swirl > .02;
    const pulse = .5 + .5 * Math.sin(t * 4), lit = extra.lit ?? 1; this.antGlow.material.opacity = (.4 + .3 * pulse) * lit; this.bulb.material.emissiveIntensity = .15 + .75 * lit; this.chestGlow.material.opacity = .5 * lit;
    for (const k of ['R', 'L']) {
      const a = this.arm[k], to = V(...p[k]), d = to.clone().sub(a.sh); let l = d.length(); const max = a.L1 + a.L2 - .01; d.normalize(); if (l > max) l = max; if (l < .2) l = .2; const w = a.sh.clone().addScaledVector(d, l);
      const cosA = (a.L1 ** 2 + l * l - a.L2 ** 2) / (2 * a.L1 * l), A = Math.acos(Math.min(1, Math.max(-1, cosA))), pole = V(a.s * .9, -.75, -.35), n = pole.addScaledVector(d, -pole.dot(d)).normalize(), el = a.sh.clone().addScaledVector(d, Math.cos(A) * a.L1).addScaledVector(n, Math.sin(A) * a.L1), y = V(0, 1, 0);
      a.up.position.copy(a.sh); a.up.quaternion.setFromUnitVectors(y, el.clone().sub(a.sh).normalize()); a.lo.position.copy(el); const f = w.clone().sub(el).normalize(); a.lo.quaternion.setFromUnitVectors(y, f);
      const pn = V(...p[k + 'p']), z = pn.addScaledVector(f, -pn.dot(f)).normalize(), x = new THREE.Vector3().crossVectors(f, z); a.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, f, z)); a.hand.position.copy(w); a.hand.rotateX(p[k + 'b'][0]); a.hand.rotateZ(p[k + 'b'][1]); a.hand.curl(p[k + 'c']);
    }
    drawRobotFace(this.fx, FW / 2, FH / 2, p.face); this.ftex.needsUpdate = true; this.visor.material.emissiveIntensity = lit;
  }
  // Aksesuar: ad → ilk kullanımda kurulur, sonra yalnızca gösterilir.
  wear(...names) { for (const n of names) if (!this.props[n]) { const { at, g } = PROPS[n](this); at.add(g); this.props[n] = g; } for (const n in this.props) this.props[n].visible = names.includes(n); }
}

// ---- aksesuarlar
const star = (r, d) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: r * .14, bevelThickness: r * .14, bevelSegments: 6 }).center(); };
const mk = f => r => { const g = new THREE.Group(); return { g, at: f(r, g, (geo, mat, x, y, z) => r.add(g, geo, mat, x, y, z)) }; };
const PROPS = {
  kulaklik: mk((r, g, a) => { a(new THREE.TorusGeometry(1.03, .06, 16, 80, Math.PI), r.M.purple, 0, -.02, -.06).scale.y = .93; a(new THREE.TorusGeometry(1.03, .035, 12, 80, Math.PI * .5), r.M.yellow, 0, .03, -.06).rotation.z = Math.PI / 4; for (const s of [-1, 1]) { const c = a(rounded(.36, .3, .16, .06), r.M.purple, s * 1.13, -.03, -.06); c.rotation.z = -s * Math.PI / 2; const d = a(new THREE.TorusGeometry(.17, .035, 12, 48), r.M.yellow, s * 1.215, -.03, -.06); d.rotation.y = Math.PI / 2; } return r.head; }),
  sapka: mk((r, g, a) => { const c = a(new THREE.SphereGeometry(.88, 56, 28, 0, TAU, 0, Math.PI / 2), r.M.orange, 0, .4, -.04); c.scale.set(1.04, .6, 1); const b = a(patch(t => [.62 * Math.cos(t), .36 + (Math.sin(t) > 0 ? .5 : .3) * Math.sin(t)], (x, z) => V(x, -.3 * (x / .62) ** 2 - .12 * z, z), [0, .36]), new THREE.MeshStandardMaterial({ color: '#f0640f', roughness: .85, envMapIntensity: .5, side: THREE.DoubleSide }), 0, .56, .56); b.rotation.x = .3; b.scale.set(1.12, 1, 1.15); const st = a(star(.15, .03), r.M.yellow, 0, .72, .74); st.rotation.x = -.62; g.rotation.x = -.1; return r.head; }),
  bere: mk((r, g, a) => { const k = new THREE.MeshPhysicalMaterial({ color: '#7a2cf0', roughness: .8, sheen: 1, sheenColor: new THREE.Color('#c9a4ff') }), w = new THREE.MeshPhysicalMaterial({ color: '#fff4fa', roughness: .85, sheen: 1 }); const c = a(new THREE.SphereGeometry(.8, 48, 24, 0, TAU, 0, Math.PI / 2), k, 0, .4, -.06); c.scale.set(1.08, .8, 1.02); for (let i = 0; i < 26; i++) { const t = i / 26 * TAU, q = a(new THREE.SphereGeometry(.125, 14, 10), w, Math.cos(t) * .83, .42, Math.sin(t) * .78 - .06); q.scale.set(.95, 1.15, .95); } for (let i = 0; i < 40; i++) { const y = 1 - 2 * (i + .5) / 40, q = Math.sqrt(1 - y * y), t = i * 2.4; a(new THREE.SphereGeometry(.075, 10, 8), w, Math.cos(t) * q * .13, 1.12 + y * .13, Math.sin(t) * q * .13 - .06); } g.rotation.x = -.1; return r.head; }),
  parti: mk((r, g, a) => { a(new THREE.ConeGeometry(.36, .78, 48), r.M.purple, 0, 1.1, -.05); for (let i = 0; i < 16; i++) { const t = i * 2.4, h = .06 + i / 16 * .6, q = (1 - h / .78) * .36 + .004; a(new THREE.SphereGeometry(.036, 14, 10), [r.M.yellow, r.M.orange, r.M.teal, r.M.red][i % 4], Math.cos(t) * q, .71 + h, Math.sin(t) * q - .05); } a(star(.15, .05), r.M.yellow, 0, 1.55, -.05); g.rotation.z = -.16; return r.head; }),
  tac: mk((r, g, a) => { const s = [], n = 160; for (let i = 0; i <= n; i++) { const t = i / n * TAU, h = .16 + .2 * Math.abs(((i / n * 8) % 1) * 2 - 1); s.push([t, h]); } const pos = [], idx = []; for (const [t, h] of s) for (const [q, y] of [[.5, 0], [.56, h], [.52, h], [.46, 0]]) pos.push(Math.cos(t) * q, y, Math.sin(t) * q); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const p = i * 4 + j, q = i * 4 + (j + 1) % 4; idx.push(p, q, q + 4, p, q + 4, p + 4); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = r.M.gold.clone(); m.metalness = .35; m.side = THREE.DoubleSide; a(geo, m, 0, .66, -.05); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; a(new THREE.SphereGeometry(.045, 16, 12), [r.M.red, r.M.teal][i % 2], Math.cos(t) * .56, 1.05, Math.sin(t) * .56 - .05); } return r.head; }),
};

// ---- ışık ve ortam: mor oda, yumuşak beyaz pencereler, sıcak lamba
function light(renderer, scene) {
  const e = new THREE.Scene(), b = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float t=p.y*.5+.5;vec3 c=mix(vec3(.12,.06,.22),vec3(.72,.66,.88),smoothstep(.1,.95,t));gl_FragColor=vec4(c,1.);}' })));
  b('#ffffff', 9, 4, 3, -5, 6, 6); b('#ffffff', 5, 1.6, 3, -3, 3.4, 8); b('#ffe9d8', 5, 3, 4, 7, 3, 4); b('#ff9be0', 3, 5, 3, 8, 0, -5); b('#6fd8ff', 3, 5, 3, -8, 0, -4); b('#c08bff', 1.6, 9, 4, 0, -7, 3);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, .02).texture; scene.environmentIntensity = .6;
  const k = new THREE.DirectionalLight('#fff6ee', 2.5); k.position.set(-3, 7, 5); scene.add(k); const rim = new THREE.DirectionalLight('#ff7ad9', 1.5); rim.position.set(5, 2, -4); scene.add(rim); const rim2 = new THREE.DirectionalLight('#55c8ff', 1.1); rim2.position.set(-5, 0, -4); scene.add(rim2); scene.add(new THREE.HemisphereLight('#f4e6ff', '#7a58c0', .8)); return k;
}

export const HATS = ['', ...Object.keys(PROPS)];
// Maskot saydam bir tuvale çizilir, oyun onu istediği yere koyar. Aynı model her oyuncu için yeniden pozlanır, bellekte tek robot durur.
export class BotStage {
  constructor() {
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); this.r.toneMapping = THREE.NeutralToneMapping; this.r.setClearColor(0, 0);
    this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(24, 1, .1, 60); this.cam.position.set(0, .4, 10.2); this.cam.lookAt(0, .36, 0); light(this.r, this.s); this.bot = new Robot(); this.s.add(this.bot.root);
  }
  // Döndürdüğü tuval hemen kopyalanmalıdır. head ve mouth, başın ve ağzın tuvaldeki yeridir (0..1).
  draw(px, pose, t, hat) {
    const n = Math.min(900, Math.max(160, Math.ceil(px / 40) * 40)); if (n !== this.n) this.r.setSize(this.n = n, n, false);
    this.bot.wear(...(hat ? [hat] : [])); this.bot.set(pose, t, { lit: pose.lit }); this.r.render(this.s, this.cam);
    const at = (x, y, z) => { const v = this.bot.head.localToWorld(V(x, y, z)).project(this.cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; }; return { image: this.r.domElement, head: at(0, .95, 0), mouth: at(0, -.36, .85), ears: [at(-1.15, 0, 0), at(1.15, 0, 0)] };
  }
}
