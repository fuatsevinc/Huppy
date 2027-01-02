// Piyano'nun üç boyutlu sahnesi: parlak siyah gövde, basınca arkasından dönerek inen tuşlar, tuştan yükselen ışık ve notalar, piyanonun arkasında müziğe uyan maskot.
// Kurallar piano.js'te ekran noktalarıyla kalır. Klavye öyle eğilir ki her tuş düz çizimdeki yerine oturur; loc() ekran noktasını klavyenin üstüne çevirir.
import { AdditiveBlending, BackSide, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden } from './chess3d.js';
import { paint } from './snake3d.js';
import { TINT } from './piano-tour.js';
const LEAN = Math.PI / 3, S = Math.sin(LEAN), C = Math.cos(LEAN), NOTES = 40, BARS = 90, TINTS = Object.fromEntries(Object.entries(TINT).map(([k, c]) => [k, new Color(c)])), DARK = new Color('#123c8c'), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// Her sesin kendi rengi: Do'dan Si'ye gökkuşağı.
export const hue = m => new Color().setHSL(((m % 12) / 12 + .56) % 1, .95, .62);
export async function open() { return new Concert(); }

export class Concert extends Garden {
  light() {
    // Parlak lakede görünen salon: karanlık, tepede sıcak ışıklar, iki yanda mavi perde.
    const e = new Scene(); e.add(new Mesh(new SphereGeometry(50, 32, 20), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=mix(vec3(.10,.05,.04),vec3(.05,.07,.20),smoothstep(-.3,.3,d.y)); c+=vec3(.12,.25,.95)*smoothstep(.55,.95,abs(d.x))*.8; float a=atan(d.x,d.z); vec2 g=vec2(fract(a*2.2)-.5,(d.y-.62)*5.); c+=vec3(1.,.86,.62)*smoothstep(.34,.18,length(g))*13.; c+=vec3(.85,.92,1.)*smoothstep(.16,.10,abs(d.y-.30))*smoothstep(.75,.6,abs(d.x))*step(0.,d.z)*2.2; gl_FragColor=vec4(c,1.); }` })));
    const p = new PMREMGenerator(this.r); this.s.environment = p.fromScene(e, .015).texture; this.s.environmentIntensity = .75; p.dispose();
    const k = this.sun = new DirectionalLight('#fff0d6', 2.3), q = k.shadow.camera; k.position.set(-13, 17, 9); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0004; k.shadow.normalBias = .02; k.shadow.radius = 3; q.left = q.bottom = -11; q.right = q.top = 11; q.near = 1; q.far = 60; this.s.add(k, k.target, new HemisphereLight('#dfe6ff', '#6f6a7c', .95));
  }
  table() {
    this.concert = true; this.deck = new Group(); this.deck.rotation.x = LEAN; this.s.add(this.deck); this.black = new MeshPhysicalMaterial({ color: '#08080b', roughness: .16, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.2 });
    // Lakedeki uzun ışık izi: düz yüzde yansıma kendiliğinden seçilmez.
    const streak = (w, h, draw) => paint(w, h, x => { x.fillStyle = '#0b0b10'; x.fillRect(0, 0, w, h); draw(x); }); this.gloss = streak(64, 256, x => { const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(.10, '#ffffff00'); g.addColorStop(.24, '#aab8dc70'); g.addColorStop(.40, '#8090b030'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); const v = x.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#0b0b10'); v.addColorStop(.4, '#0b0b1000'); x.fillStyle = v; x.fillRect(0, 0, 64, 256); });
    this.sheen = new MeshPhysicalMaterial({ map: streak(1024, 128, x => { for (const [X, r, c] of [[170, 210, '#5a78c0'], [512, 260, '#38415f'], [860, 210, '#a0763e']]) { const g = x.createRadialGradient(X, 0, 0, X, 0, r); g.addColorStop(0, c + 'a0'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 1024, 128); } }), roughness: .16, clearcoat: 1, clearcoatRoughness: .04 });
    this.brass = new MeshPhysicalMaterial({ color: '#e5b04a', roughness: .24, metalness: .85, clearcoat: .5 }); this.felt = new MeshStandardMaterial({ color: '#9c1f30', roughness: 1 }); this.knob = new MeshPhysicalMaterial({ color: '#23242b', roughness: .3, metalness: .5, clearcoat: .8 });
  }
  board() { this.keys = []; }
  men() {
    this.stand = new Group(); this.s.add(this.stand); this.lamp = new PointLight('#7fb2ff', 0, 7, 1.4); this.s.add(this.lamp);
    const beam = paint(64, 256, x => { const g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#ffffff78'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); x.globalCompositeOperation = 'destination-in'; const h = x.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, '#fff0'); h.addColorStop(.5, '#fff'); h.addColorStop(1, '#fff0'); x.fillStyle = h; x.fillRect(0, 0, 64, 256); });
    this.beamMap = beam; const glow = o => new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false, side: DoubleSide, ...o });
    this.beams = new InstancedMesh(new PlaneGeometry(1, 1).translate(0, .5, 0), glow({ map: beam, opacity: .85 }), 44); this.beams.frustumCulled = false; this.beams.count = 0; this.s.add(this.beams);
    // Sekizlik nota: yatık baş, sap ve bayrak.
    const note = mergeGeometries([new SphereGeometry(.26, 18, 12).scale(1.2, .82, .6).rotateZ(.35), new CylinderGeometry(.045, .045, 1.05, 8).translate(.26, .54, 0), new TorusGeometry(.30, .06, 8, 14, 1.5).scale(1, 1.25, 1).rotateZ(.15).translate(.28, .68, 0)]);
    this.notes = new InstancedMesh(note, new MeshPhysicalMaterial({ roughness: .2, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: .12 }), NOTES); this.notes.frustumCulled = false; this.notes.count = 0; this.s.add(this.notes); this.fly = [];
    // Düşen notaların cam çubukları. Boy, köşeler uzamasın diye gölgelendiricide açılır: aLen uzama, aSee görünürlük.
    const bar = new RoundedBoxGeometry(1, 1, .42, 4, .17); this.barLen = new InstancedBufferAttribute(new Float32Array(BARS), 1); this.barSee = new InstancedBufferAttribute(new Float32Array(BARS), 1); bar.setAttribute('aLen', this.barLen); bar.setAttribute('aSee', this.barSee);
    const glassy = new MeshPhysicalMaterial({ roughness: .14, clearcoat: 1, clearcoatRoughness: .05, transparent: true, emissive: '#ffffff', emissiveIntensity: .0, envMapIntensity: 1.3 }); glassy.onBeforeCompile = s => { s.vertexShader = 'attribute float aLen, aSee; varying float vSee; varying vec2 vAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAt = position.xy; transformed.y += sign(position.y) * aLen; vSee = aSee;'); s.fragmentShader = 'varying float vSee; varying vec2 vAt;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rim = smoothstep(.28, .5, max(abs(vAt.x), abs(vAt.y))); totalEmissiveRadiance += diffuseColor.rgb * (.16 + .55 * rim);').replace('#include <opaque_fragment>', 'diffuseColor.a *= vSee;\n#include <opaque_fragment>'); };
    this.bars = new InstancedMesh(bar, glassy, BARS); this.bars.frustumCulled = false; this.bars.count = 0; this.s.add(this.bars);
    const cone = paint(128, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffffc0'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.beginPath(); x.moveTo(56, 0); x.lineTo(72, 0); x.lineTo(128, 256); x.lineTo(0, 256); x.fill(); });
    this.cones = [['#8fb8ff', -1], ['#ffd59a', 1]].map(([color, d]) => { const m = new Mesh(new PlaneGeometry(1, 1).translate(0, -.5, 0), glow({ map: cone, color, opacity: .20 })); m.userData.d = d; this.s.add(m); return m; });
    this.halo = new Mesh(new CircleGeometry(1, 40), glow({ map: paint(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#6fa8ff'); g.addColorStop(1, '#6fa8ff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), opacity: .4 })); this.s.add(this.halo);
  }
  // Ekran noktası (X, Y), klavye düzleminin y kadar üstünde nereye düşer.
  loc(X, Y, y = 0) { const { f, W, D, near } = this, a = new Vector3((X - W / 2) * f, (near - Y) * f, -D), n = S * a.z + C * a.y, t = (y - S * D) / n; return { x: a.x * t, z: C * D + t * (C * a.z - S * a.y) }; }
  // Dünya noktası: ekranın (X, Y) yerinde, z derinliğinde.
  spot(X, Y, z = 0) { const { f, W, D, near } = this, k = (D - z) / D; return new Vector3((X - W / 2) * f * k, (near - Y) * f * k, z); }
  // Klavyeyi kurar. B: gövde ölçüleri, K: tuşlar (piano.js), panel: ekranın yeri.
  seat(g, B, K, P) {
    const { W, H, U } = g, key = [W, H, U, K.length, K[0].m, B.top, g.touch].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.U = U; const f = this.f = 10 / U, h = B.h * f, L = h / (S * .955), D = this.D = L * C / .0471, near = this.near = B.y + B.h, c = this.cam;
    // Klavyenin ön kenarı z = 0'dadır.
    c.fov = 2 * Math.atan(H * f / 2 / D) * 180 / Math.PI; c.aspect = W / H; c.near = D * .4; c.far = D * 2; c.position.set(0, 0, D); c.rotation.set(0, 0, 0); c.setViewOffset(W, H, 0, H / 2 - near, W, H); c.updateMatrixWorld();
    this.deck.traverse(o => o.geometry?.dispose()); this.deck.clear(); const add = (geo, mat, x, y, z) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; this.deck.add(m); return m; };
    const w = K[0].kw * f, thick = w * .55, x0 = -B.half * f, x1 = -x0, back = this.loc(W / 2, B.y).z; this.w = w;
    this.keys = K.map(k => {
      const bw = k.kw * f, high = k.black ? w * .30 : 0, a = this.loc(W / 2, k.y, high).z, b = this.loc(W / 2, k.y + k.h, high).z, len = b - a, mat = k.black ? new MeshPhysicalMaterial({ map: this.gloss, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, emissive: '#2f7bff', emissiveIntensity: 0 }) : new MeshPhysicalMaterial({ color: '#fbf8f1', roughness: .24, clearcoat: .9, clearcoatRoughness: .08, envMapIntensity: .55, emissive: '#2f7bff', emissiveIntensity: 0 });
      const tall = k.black ? high + thick * .6 : thick, geo = new RoundedBoxGeometry(bw * (k.black ? .94 : .965), tall, len, 3, Math.min(bw * .10, tall * .3)).translate(0, high - tall / 2, len / 2); if (k.black) { const v = geo.attributes.position; for (let i = 0; i < v.count; i++) { const u = clamp(v.getY(i) / high, 0, 1); v.setX(i, v.getX(i) * (1 - .20 * u)); if (v.getZ(i) > len * .6) v.setZ(i, v.getZ(i) - u * high * .45); } geo.computeVertexNormals(); }
      const m = add(geo, mat, (k.u + k.kw / 2) * f, 0, a); m.userData = { len, black: k.black, base: mat.color.clone(), down: 0 }; return m;
    });
    // Gövde: alt tabla, iki yanak, ön çıta, tuşların arkasındaki keçe, düğmeli panel.
    const bx = B.body * f, end = this.loc(W / 2, near + B.lip * 2.4).z, top = this.loc(W / 2, B.top, w * .3).z, cheek = bx - x1, box = (a, b, c, r = .06) => new RoundedBoxGeometry(a, b, c, 4, Math.min(r, a / 2.1, b / 2.1, c / 2.1));
    add(box(bx * 2, thick, end - top, .12), this.black, 0, -thick * 1.45, (end + top) / 2); for (const s of [-1, 1]) add(box(cheek * .92, thick * 1.7, end - back + .1, .1), this.black, s * (x1 + cheek * .52), -thick * .55, (end + back) / 2);
    add(box(bx * 2, thick * .9, (end - .02) - w * .06, .08), this.black, 0, -thick * 1.02, (end + w * .06) / 2); add(box(x1 * 2, w * .10, w * .10, .03), this.felt, 0, w * .02, back - w * .02);
    const pz = back - w * .08, deep = pz - top; add(box(bx * 2, thick * 1.5, deep, .14), this.sheen, 0, w * .3 - thick * .75, (pz + top) / 2); add(box(bx * 1.94, .035, .05, .015), this.brass, 0, w * .31, pz - deep * .05);
    // Ekran, düğmeler ve küçük ışıklar.
    const at = (X, Y) => this.loc(X, Y, w * .3), q = at(P.x + P.w / 2, P.y + P.h / 2), q0 = at(P.x, P.y), q1 = at(P.x + P.w, P.y + P.h); add(box(P.w * f * 1.10, .10, (q1.z - q0.z) * 1.12, .04), this.brass, q.x, w * .3 - .02, q.z).receiveShadow = false; const glass = add(box(P.w * f * 1.06, .10, (q1.z - q0.z) * 1.02, .04), new MeshPhysicalMaterial({ color: '#050a14', roughness: .08, clearcoat: 1, envMapIntensity: .5, emissive: '#0c2a66', emissiveIntensity: .7 }), q.x, w * .3 + .01, q.z); glass.castShadow = false;
    const gap = U * .040, side = P.x - (W / 2 - B.half), n = clamp(side * .62 / gap | 0, 2, 7), r = U * .0125 * f, ledOn = new MeshBasicMaterial({ color: '#8fd0ff', toneMapped: false }), led = new MeshBasicMaterial({ color: '#2b4a7c' }); this.leds = [];
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const p = at(W / 2 + s * (P.w / 2 + U * .055 + i * gap + (i / 3 | 0) * gap * .5), P.y + P.h * .66), e = at(W / 2, P.y + P.h * .18); add(new CylinderGeometry(r * .82, r, r * 1.3, 24), this.knob, p.x, w * .3 + r * .6, p.z); const m = add(new SphereGeometry(r * .34, 10, 8), led, p.x, w * .3, e.z); m.castShadow = false; this.leds.push(m); } this.ledOn = ledOn; this.led = led;
    this.rear = top * C - .2; this.stageAt(g, B);
  }
  // Maskot, ışık konileri ve hale gövdenin arkasında durur. Kamerada yüzü kapatmasın diye köşede ve küçüktür.
  stageAt(g, B) {
    const { W, H, U } = g, cam = !g.touch || g.recitalOn(), wide = W > H, room = B.top - (wide ? H * .02 : U * .32), tall = cam ? U * (g.touch ? .2 : .17) : Math.min(room / 1.27, U * (wide ? .36 : .47)), z = this.rear - tall * this.f * .35, k = (this.D - z) / this.D;
    this.home = { X: cam ? W / 2 + B.body * (g.touch && wide ? -.9 : .84) : W / 2, Y: B.top - tall * .34, z, s: tall * this.f * k / 2.3 }; const p = this.spot(this.home.X, this.home.Y, z - 1); this.halo.position.copy(p); this.halo.scale.setScalar(tall * this.f * .95); this.halo.visible = !cam;
    for (const m of this.cones) { m.visible = !cam; m.position.copy(this.spot(W / 2 + m.userData.d * Math.min(W * .34, U * .6), 0, z - .6)); m.scale.set(tall * this.f * 1.5, (B.top + U * .02) * this.f * 1.35, 1); }
  }
  key3(m, on, next, soon, pulse, dt) {
    const u = m.userData, k = 1 - Math.exp(-dt * (on > u.down ? 45 : 18)); u.down += (on - u.down) * k; m.rotation.x = u.down * Math.min(.075, this.w * .34 / u.len); const M = m.material, a = clamp(on, 0, 1);
    if (a > .05) { M.color.copy(u.base).lerp(SKY, u.black ? 0 : a); M.emissive.copy(BLUE); M.emissiveIntensity = (u.black ? .85 : .42) * a; } else if (next || soon) { M.color.copy(u.base).lerp(GOLD, next ? .8 + .2 * pulse : .25); M.emissive.copy(GOLD); M.emissiveIntensity = next ? .22 + .28 * pulse : .03; } else { M.color.copy(u.base); M.emissiveIntensity = 0; }
  }
  // hits: bu karede yeni basılan tuşlar. mood: maskotun hali.
  draw(x, { K, hits, next, soon, pulse, mood, bars = null, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } const { W, H, U, f, o, beams, notes } = this; this.size(W, H);
    let n = 0, sum = 0, mid = 0; K.forEach((k, i) => { this.key3(this.keys[i], k.on ? 1 : k.hit * .9, k === next, k === soon, pulse, dt); if (k.hit < .03) return; const p = this.spot(k.x + k.w / 2, k.y + this.w * .1 / f, .6), q = k.hit; sum += q; mid += p.x * q; o.position.copy(p); o.rotation.set(0, 0, -p.x * .012); o.scale.set(this.w * (k.black ? 1.2 : 1.5), U * f * (.20 + .24 * q), 1); o.updateMatrix(); beams.setMatrixAt(n, o.matrix); beams.setColorAt(n++, hue(k.m).multiplyScalar(q)); });
    beams.count = n; beams.instanceMatrix.needsUpdate = true; if (beams.instanceColor) beams.instanceColor.needsUpdate = true; this.lamp.intensity = Math.min(1.4, sum) * 9; if (sum) this.lamp.position.set(mid / sum, this.spot(0, this.near - this.w / f * 2).y, 2.2);
    for (const k of hits) { const p = this.spot(k.x + k.w / 2, k.y, 1); this.fly.push({ x: p.x, y: p.y, z: p.z, c: hue(k.m), a: 0, s: hash(k.m + t), d: Math.sign(p.x || 1) }); this.hop = 1; } if (this.fly.length > NOTES) this.fly.splice(0, this.fly.length - NOTES);
    this.fly = this.fly.filter(q => (q.a += dt / 2.4) < 1); this.fly.forEach((q, i) => { const a = q.a; o.position.set(q.x + q.d * a * (.4 + q.s) + Math.sin(a * 9 + q.s * 6) * .18, q.y + a * U * f * .42, q.z - a * 1.5); o.rotation.set(0, Math.sin(a * 7 + q.s * 5) * .6, Math.sin(a * 6 + q.s * 9) * .25); o.scale.setScalar((.42 + q.s * .16) * Math.min(1, a * 9) * Math.min(1, (1 - a) * 3)); o.updateMatrix(); notes.setMatrixAt(i, o.matrix); notes.setColorAt(i, q.c); }); notes.count = this.fly.length; notes.instanceMatrix.needsUpdate = true; if (notes.instanceColor) notes.instanceColor.needsUpdate = true;
    this.fall(bars || []);
    this.leds.forEach((m, i) => { m.material = sum && (i * 5 + (t * 9 | 0)) % 4 === 0 || !sum && i === 1 ? this.ledOn : this.led; }); this.halo.material.opacity = (.28 + .25 * Math.min(1, sum)) * clamp((t - 3.4) / .9, 0, 1); this.cones.forEach((m, i) => { m.rotation.z = m.userData.d * -.34 + Math.sin(t * .7 + i * 2) * .10; });
    this.dance(mood, t, dt, mid / (sum || 1), sum); this.r.render(this.s, this.cam); x.drawImage(this.r.domElement, 0, 0, W, H);
  }
  // bars: piano-tour.js'teki ekran ölçülü çubuklar. Gövdeye gölge düşürmez, tuşların önünde durur.
  fall(list) {
    const { o, bars, f } = this, z = 1.2, k = (this.D - z) / this.D; list.slice(0, BARS).forEach((b, i) => { const s = b.w * f * k, p = this.spot(b.x, (b.y0 + b.y1) / 2, z); o.position.copy(p); o.rotation.set(0, 0, 0); o.scale.setScalar(s); o.updateMatrix(); bars.setMatrixAt(i, o.matrix); bars.setColorAt(i, b.black && b.kind === 'nota' ? DARK : TINTS[b.kind]); this.barLen.setX(i, ((b.y1 - b.y0) / b.w - 1) / 2); this.barSee.setX(i, b.see); });
    bars.count = Math.min(BARS, list.length); bars.instanceMatrix.needsUpdate = this.barLen.needsUpdate = this.barSee.needsUpdate = true; if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
  }
  // Açılış yazısı silinince maskot piyanonun arkasından yükselir. Basılan tuşa bakar, her notada hafifçe zıplar, ezgi bitince kollarını kaldırır.
  dance(mood, t, dt, mid, sum) {
    const { home: h } = this, joy = mood === 'joy'; this.hop = Math.max(0, (this.hop || 0) - dt * 3.2); this.look = (this.look || 0) + ((sum ? clamp(mid / 8, -1, 1) : Math.sin(t * .6) * .25) - (this.look || 0)) * (1 - Math.exp(-dt * 7)); this.busy = clamp((this.busy || 0) + (sum ? dt * 3 : -dt * .8), 0, 1);
    if (this.bot.root.parent !== this.stand) this.stand.add(this.bot.root); const r = clamp((t - 3.4) / .9, 0, 1), rise = r * r * (3 - 2 * r), u = Math.sin(this.hop * Math.PI), sway = Math.sin(t * 3.4) * this.busy; this.stand.position.copy(this.spot(h.X, h.Y, h.z)); this.stand.position.y -= h.s * 3.2 * (1 - rise); this.stand.visible = rise > .01; this.stand.position.y += h.s * (joy ? Math.abs(Math.sin(t * 6)) * .35 : u * .16); this.stand.scale.setScalar(h.s);
    const arm = s => joy ? [s * .75, .60, .3] : [s * .66, -.92 + .12 * this.busy + .24 * Math.max(0, s * sway) + u * .12, .55];
    this.bot.set(pose({ x: 0, y: Math.sin(t * 2.2) * .03, z: 0, s: 1, yaw: this.look * .45, pitch: .10, roll: sway * .09, hy: this.look * .35, hp: sum ? .10 : 0, hr: sway * .10, face: joy ? 'sevinc' : this.busy > .4 ? 'mutlu' : 'gulumse', look: [this.look * .8, sum ? -.6 : -.1], R: arm(-1), L: arm(1) }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; this.fly = []; }
}
const SKY = new Color('#5b9dff'), BLUE = new Color('#2f7bff'), GOLD = new Color('#ffc21f');
