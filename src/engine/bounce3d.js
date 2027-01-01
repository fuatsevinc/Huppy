// Top sektir'in üç boyutlu kumsalı: dikişli, kabarık toplar, pervanesiyle havada duran fileli pota, parlak balonlar ve kenarda sevinen maskot.
// Kurallar bouncing.js'te ekran noktalarıyla kalır; izdüşüm Grove'dan, balonlar Sky'dandır. Çok top sürümünde toplar iç içe girmesin diye her biri kendi derinliğinde uçar.
import { CircleGeometry, CylinderGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion, ShadowMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Sky } from './balloon3d.js';
import { Maskot, POSES, TALL } from './maskot3d.js';
const TAU = Math.PI * 2, DEEP = 17, GAP = 2.1, KNOT = 12, ROWS = 5, DROP = .95, SLOPE = .27, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const gloss = (color, o) => new MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .8, clearcoatRoughness: .16, ...o }), LAYER = { top: 0, 'yıldıztop': 1, futbol: 2 };
export async function open() { return new Bounce(); }

// Toplar: renk ve kabartma yüzeydeki yöne göre hesaplanır, resim kullanılmaz. c renk, h yüzeyin yüksekliği.
const SKINS = {
  // Plaj topu: altı dilim, iki uçta beyaz kapak ve şişirme ağzı
  top: [`float a = atan(n.z, n.x) / 6.2831853 * 6. + 6., s = floor(a), rim = length(n.xz), e = (.5 - abs(fract(a) - .5)) * 1.047 * rim, cap = rim - .30;
    c = mod(s, 2.) < .5 ? vec3(.97) : mod(s, 6.) < 2. ? vec3(.02, .16, .86) : mod(s, 6.) < 4. ? vec3(.90, .02, .07) : vec3(1., .56, .01);
    c = mix(vec3(.97), c, smoothstep(-.006, .006, cap)); float d = min(max(e, -cap), abs(cap)); if (cap > 0.) d = min(e, cap); h = .035 * smoothstep(0., .07, d) + (rim < .07 ? .05 : 0.); c *= mix(.72, 1., smoothstep(0., .022, d));`, { roughness: .2, clearcoat: 1, clearcoatRoughness: .06 }],
  // Yıldızlı top: altı yüzünde büyük yıldız, sekiz köşesinde altın yıldız
  'yıldıztop': [`vec3 m = abs(n), q = m.x > m.y && m.x > m.z ? n.yzx : m.y > m.z ? n.zxy : n; float far = max(min(m.x, m.y), min(max(m.x, m.y), m.z)), e = (abs(q.z) - far) * .7; vec2 p = q.xy / abs(q.z);
    float big = star(p * .86, .60, .46); vec3 k = sign(n) * .57735, o = n / dot(n, k) - k, u = normalize(cross(k, vec3(0., 1., 0.))); float small = star(vec2(dot(o, u), dot(o, cross(u, k))), .25, .48);
    c = vec3(.93, .94, .99); c = mix(c * .55, c, smoothstep(0., .02, e)); h = .03 * smoothstep(0., .07, e);
    vec3 tint = m.y > m.x && m.y > m.z ? vec3(.20, .03, .80) : m.x > m.z ? vec3(.95, .02, .30) : vec3(.0, .50, .62);
    c = mix(c, tint, smoothstep(.008, -.008, big)); h += .022 * smoothstep(.02, -.03, big); c = mix(c, vec3(1., .50, .01), smoothstep(.008, -.008, small)); h = mix(h, .05, smoothstep(.02, -.03, small));`, { roughness: .24, clearcoat: .9 }],
  // Futbol topu: on iki siyah beşgen, yirmi beyaz altıgen; en yakın iki yüz arasındaki fark dikiştir
  futbol: [`vec3 m = abs(n); float pent = max(dot(m, vec3(0., .525731, .850651)), max(dot(m, vec3(.525731, .850651, 0.)), dot(m, vec3(.850651, 0., .525731)))) * .974, one = 0., two = 0.;
    vec3 L[7]; L[0] = vec3(.57735); L[1] = vec3(.934172, .356822, 0.); L[2] = L[1].zxy; L[3] = L[1].yzx; L[4] = L[1] * vec3(1., -1., 1.); L[5] = L[4].zxy; L[6] = L[4].yzx;
    for (int i = 0; i < 7; i++) { float v = dot(m, L[i]); if (v > one) { two = one; one = v; } else if (v > two) two = v; }
    bool dark = pent > one; float e = (dark ? pent - one : one - max(two, pent)) * 1.3; c = dark ? vec3(.018, .019, .026) : vec3(.93); h = .045 * smoothstep(0., .10, e); c = mix(vec3(.10), c, smoothstep(.0, .018, e));`, { roughness: .34, clearcoat: .6, clearcoatRoughness: .2 }],
};
function hide(kind) {
  const [code, look] = SKINS[kind], m = new MeshPhysicalMaterial({ color: '#ffffff', ...look });
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vDir;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDir = position;');
    s.fragmentShader = `varying vec3 vDir; float lift;
      float star(vec2 p, float r, float f) { const vec2 a = vec2(.809017, -.587785), b = vec2(-.809017, -.587785); p.x = abs(p.x); p -= 2. * max(dot(a, p), 0.) * a; p -= 2. * max(dot(b, p), 0.) * b; p.x = abs(p.x); p.y -= r; vec2 q = f * vec2(-a.y, a.x) - vec2(0., 1.); float t = clamp(dot(p, q) / dot(q, q), 0., r); return length(p - q * t) * sign(p.y * q.x - p.x * q.y); }
      void skin(vec3 n, out vec3 c, out float h) { ${code} }
      ` + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n vec3 tone; skin(normalize(vDir), tone, lift); diffuseColor.rgb *= tone;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 gx = dFdx(-vViewPosition), gy = dFdy(-vViewPosition), ra = cross(gy, normal), rb = cross(normal, gx); float dt3 = dot(gx, ra); normal = normalize(abs(dt3) * normal - sign(dt3) * 1.5 * (dFdx(lift) * ra + dFdy(lift) * rb));`)
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(.13, .16, .22);\n #include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'top-' + kind; return m;
}

export class Bounce extends Sky {
  build() {
    const s = this.s; this.bounces = true; this.sky = this.grove = false; this.floor = new Mesh(new PlaneGeometry(70, 40).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: .30, color: '#5a3212' })); this.floor.receiveShadow = true; s.add(this.floor); this.fall = new Object3D();
    this.goods = new Group(); s.add(this.goods); this.latex(); for (let i = 0; i < 2; i++) this.balloon(i); this.globe = new SphereGeometry(1, 56, 40); this.round = {}; this.q = new Quaternion(); this.z3 = new Vector3(0, 0, 1); this.x3 = new Vector3(1, 0, 0); this.up = new Vector3(0, 1, 0); this.v = new Vector3(); this.o = new Object3D();
    for (const k in SKINS) { const g = new Group(), m = new Mesh(this.globe, hide(k)); m.castShadow = m.receiveShadow = true; m.rotation.set(.75, .35, .25); g.add(m); g.ball = m; s.add(g); this.round[k] = g; }
    this.rigs = [this.rig(), this.rig()];
    const M = this.man = new Maskot(); this.rider = new Group(); this.rider.add(M.root); s.add(this.rider); M.root.scale.setScalar(1 / TALL); M.move(POSES.dur); this.ready = false;
  }
  // Pota: çemberin yarıçapı 1, ortası (0, 0, 0). Tahtası arkadadır, iki pervane onu havada tutar.
  rig() {
    const L = this.look ||= { red: gloss('#ff4a12', { emissive: '#ff2a00', emissiveIntensity: .18 }), white: gloss('#fbfcff', { roughness: .22, emissive: '#dfeaff', emissiveIntensity: .22 }), navy: gloss('#173a8f'), dark: gloss('#2a3044', { roughness: .4 }), teal: gloss('#12b9bd'), blur: new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .28, depthWrite: false }), cord: new MeshStandardMaterial({ color: '#ffffff', roughness: .8, emissive: '#ffffff', emissiveIntensity: .12 }) };
    const g = new Group(), add = (geo, m, x = 0, y = 0, z = 0, p = g) => this.solid(geo, m, p, x, y, z), box = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 3, r), B = new Group(); g.add(B); g.board = B; B.position.set(0, .95, -1.42);
    for (const q of [-1, 1]) { add(box(2.5, .09, .14, .04), L.navy, 0, q * .765, 0, B); add(box(.09, 1.62, .14, .04), L.navy, q * 1.205, 0, 0, B); } add(box(2.32, 1.44, .12, .04), L.white, 0, 0, .025, B); for (const y of [-.44, .14]) add(box(.92, .07, .05, .015), L.red, 0, y, .075, B); for (const x of [-.425, .425]) add(box(.07, .65, .05, .015), L.red, x, -.15, .075, B);
    g.fans = [-1, 1].map(q => { add(box(.12, .34, .12), L.dark, q * .86, .92, -.05, B); add(new CylinderGeometry(.13, .16, .2, 20), L.teal, q * .86, 1.14, -.05, B); const f = new Group(); f.position.set(q * .86, 1.27, -.05); B.add(f); add(box(1.0, .025, .1, .01), L.dark, 0, 0, 0, f); const d = add(new CircleGeometry(.52, 36).rotateX(-Math.PI / 2), L.blur, 0, .01, 0, f); d.castShadow = false; add(new SphereGeometry(.07, 14, 10), L.teal, 0, .03, 0, f); return f; });
    const ring = new Group(); g.add(ring); g.ring = ring; add(new TorusGeometry(1, .062, 16, 72).rotateX(Math.PI / 2), L.red, 0, 0, 0, ring); add(box(.5, .09, .44), L.red, 0, 0, -1.18, ring);
    const at = []; for (let r = 0; r < ROWS - 1; r++) for (let i = 0; i < KNOT; i++) for (const s of [0, 1]) at.push([r * KNOT + i, (r + 1) * KNOT + (i + (r % 2 ? s : s - 1) + KNOT) % KNOT]); g.links = at; g.knots = Array.from({ length: KNOT * ROWS }, () => new Vector3()); g.net = new InstancedMesh(new CylinderGeometry(.017, .017, 1, 6), L.cord, at.length); g.net.frustumCulled = false; g.net.castShadow = true; g.add(g.net); g.visible = false; this.s.add(g); return g;
  }
  // b: topun pota ölçüsüyle yeri (ya da null), since: geçişten beri saniye
  net(g, b, since, t) {
    const q = Math.max(0, 1 - since / .9), kick = q * q * Math.sin(since * 16) * .2, c = Math.cos(g.ring.rotation.x), s = Math.sin(g.ring.rotation.x);
    for (let r = 0; r < ROWS; r++) { const v = r / (ROWS - 1); let R = mix(.97, .58, Math.sqrt(v)); const low = -v * DROP, e = b ? Math.exp(-(((b.y - low) / (b.r * .8)) ** 2)) : 0; if (e > .02) R = Math.max(R, mix(R, b.r * 1.1, e)); R *= 1 + kick * v; for (let i = 0; i < KNOT; i++) { const a = (i + (r % 2) * .5) / KNOT * TAU, z = Math.sin(a) * R; g.knots[r * KNOT + i].set(Math.cos(a) * R + v * .04 * Math.sin(t * 1.8) + (b ? e * b.x * .5 : 0), low - s * z * (1 - v * .5) + kick * v * .5, z * mix(c, 1, v)); } }
    const o = this.o; g.links.forEach(([a, d], i) => { const A = g.knots[a], C = g.knots[d]; this.v.subVectors(C, A); const l = this.v.length() || 1; o.position.addVectors(A, C).multiplyScalar(.5); o.quaternion.setFromUnitVectors(this.up, this.v.divideScalar(l)); o.scale.set(1, l, 1); o.updateMatrix(); g.net.setMatrixAt(i, o.matrix); }); g.net.instanceMatrix.needsUpdate = true;
  }
  // items: { kind, x, y, r, a, w, n, hit, to }; hoops: { x, y, rx, k, since } ekran noktalarıyla
  render({ items, hoops, W, H, U, cam, joy, sad, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(W, H, U, null, cam); this.size(W, H); const k = this.k; this.sun.color.set('#fff1d6');
    for (const b of this.balls) b.g.visible = false; for (const g of Object.values(this.round)) g.visible = false; let n = 0, ball = null;
    for (const i of items) {
      const q = this.at(i.x, i.y), air = i.kind.startsWith('balon'), z = -(air ? i.n % 4 : LAYER[i.kind] ?? 0) * GAP, d = (DEEP - z) / DEEP, R = i.r / k * d;
      if (air) { const b = this.balloon(n++), e = 1 + .13 * i.hit; b.g.visible = true; b.g.position.set(q.x * d, q.y * d, z); b.g.scale.set(R * e, R * (2 - e), R * e); b.g.rotation.set(.06, Math.sin(i.w * .5) * .25, -i.a); this.dress1(b, { type: '', col: HUES[+i.kind[5] % 5], fade: 1, mark: -1, left: 0, w: i.w }, t); b.rope.scale.y = .8; continue; }
      const g = this.round[i.kind] || this.round.top, m = g.ball; g.visible = true; g.position.set(q.x * d, q.y * d, z); ball ||= { ...q, r: R };
      // Top yana giderken yuvarlanır, yükselip alçalırken öne arkaya döner.
      if (g.n === i.n) { m.quaternion.premultiply(this.q.setFromAxisAngle(this.z3, g.a - i.a)).premultiply(this.q.setFromAxisAngle(this.x3, clamp((i.y - g.y) / i.r, -.5, .5) * .45)).normalize(); } g.n = i.n; g.a = i.a; g.y = i.y;
      // Ezilme vuruş yönündedir: dıştaki grup o yöne döner, içteki top kendi dönüşünü korur.
      const e = .17 * i.hit; g.matrixAutoUpdate = false; const o = this.o; o.position.copy(g.position); o.quaternion.setFromAxisAngle(this.z3, -i.to); o.scale.set(R * (1 - e), R * (1 + e * .7), R * (1 + e * .7)); o.updateMatrix(); g.matrix.copy(o.matrix); g.matrix.multiply(o.matrix.makeRotationZ(i.to)); g.matrixWorldNeedsUpdate = true;
    }
    // Kamerada tahta camdandır: oyuncunun eli ve yüzü arkasından seçilir.
    const w = this.look.white; if (w.transparent !== !!cam) { w.transparent = !!cam; w.opacity = cam ? .5 : 1; w.needsUpdate = true; }
    hoops.forEach((h, j) => {
      const g = this.rigs[j]; g.visible = !!h && h.k > .02; if (!g.visible) return; const q = this.at(h.x, h.y), R = h.rx / k, e = h.k * (2 - h.k), up = h.since < 2 ? (1 - h.k) * 2 : 0; g.position.set(q.x, q.y + up, 0); g.scale.setScalar(R * Math.max(.02, e));
      g.ring.rotation.x = SLOPE + Math.atan2(q.y, DEEP); g.board.rotation.set(.05, 0, Math.sin(t * 1.7 + j) * .018); g.fans.forEach((f, i) => { f.rotation.y = t * (i ? -31 : 31); });
      const near = ball && Math.abs(ball.x - q.x) < R * .9; this.net(g, near ? { x: clamp((ball.x - q.x) / R, -.4, .4), y: (ball.y - q.y) / R, r: ball.r / R } : null, h.since, t);
    });
    this.cheer(U, cam, joy, sad, t, dt);
    if (!this.ready) { const all = [...Object.values(this.round), ...this.rigs, this.balls[0].g], was = all.map(g => g.visible); all.forEach(g => { g.visible = true; }); this.r.compile(this.s, this.cam); all.forEach((g, i) => { g.visible = was[i]; }); this.ready = true; }
    this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Maskot sol altta, topların arkasında durur; puan gelince zıplar.
  cheer(U, cam, joy, sad, t, dt) {
    const h = U * .27 / this.k, z = -4 * GAP, d = (DEEP - z) / DEEP, a = this.at(U * .15, this.foot), p = structuredClone(joy ? POSES.sevin : POSES.dur); this.floor.visible = !cam; if (!joy) { p.y += .05 * Math.sin(t * 2.4); if (sad) { p.w = [10, 10]; p.lean = 12; } else { p.w = [20, 130 + 14 * Math.sin(t * 6)]; p.e = [24, 24]; } }
    this.man.move(p, 1 - Math.exp(-dt * 11)); this.rider.scale.setScalar(h * d); this.rider.position.set(a.x * d, a.y * d + (joy ? Math.abs(Math.sin(t * 9)) * .09 * h * d : 0), z); this.rider.rotation.y = .35; this.floor.position.y = a.y * d; const look = joy ? 'sevinc' : sad ? 'saskin' : 'gulumse', blink = t % 4.1 < .12 ? 1 : 0; if (look + blink !== this.mood) { this.mood = look + blink; this.man.face(look, blink); }
  }
  sleep() { this.key = null; for (const g of Object.values(this.round)) g.n = null; }
}
const HUES = ['#ff3d5a', '#1e7bff', '#1fc24a', '#ff8a14', '#b14bff'];
