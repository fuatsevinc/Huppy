// Renkleri ayır'ın üç boyutlu sahnesi: ahşap raflarda cam tüpler, içlerinde eğilince yatay kalan gerçek gibi sıvı, yanında maskot.
// Işık ve gök yansıması Satranç'ın bahçesinden gelir (chess3d.js). Arkadaki resmi oyun ekranı çizer (fon.js), kamerada oyuncunun kendisi görünür.
// Kamera eğilmez, yalnızca merceği kayar: z = 0 düzlemi düz alanla bire bir örtüşür, dokunulan yer hep doğrudur.
import { AdditiveBlending, BackSide, CanvasTexture, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { FLOOR, INKS, R, layer } from './pour.js';
const TAU = Math.PI * 2, FOV = 22, LOOK = 3.4, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PINE = ['#a56a38', '#5a3013', '#d9a566'], HIDDEN = '#4b4570';   // LOOK: kameranın orta satırdan yüksekliği, sıvının üstü görünsün diye
export async function open() { return new Bar(); }
const soft = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new CanvasTexture(c); };
// Dibi yuvarlak tüpün kesiti.
const bowl = (r, h, y0) => { const p = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU / 4; p.push(new Vector2(Math.max(.001, Math.sin(a) * r), y0 + r * .62 * (1 - Math.cos(a)))); } p.push(new Vector2(r, h)); return p; };

export class Bar extends Garden {
  board() {
    this.leaves.visible = false; this.top.visible = false; this.sun.position.set(-14, 26, 26); this.sun.intensity = 2.6; Object.assign(this.sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 80 }); this.sun.shadow.camera.updateProjectionMatrix(); this.s.environmentIntensity = .85;
    const map = paint(1024, 256, x => wood(x, 0, 0, 1024, 256, PINE, 21)), post = paint(1024, 256, x => wood(x, 0, 0, 1024, 256, PINE, 8)); this.wood = new MeshPhysicalMaterial({ map, roughness: .42, clearcoat: .6, clearcoatRoughness: .25 }); this.pole = new MeshPhysicalMaterial({ map: post, roughness: .42, clearcoat: .6, clearcoatRoughness: .25 }); this.brass = new MeshPhysicalMaterial({ color: '#e8b04a', metalness: .85, roughness: .24 });
    const add = (g, m) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; this.s.add(o); return o; }; this.boards = [0, 1, 2].map(() => add(new RoundedBoxGeometry(1, .17, 1.35, 3, .06), this.wood)); this.lips = [0, 1, 2].map(() => add(new RoundedBoxGeometry(1, .07, .08, 2, .03), this.brass)); this.posts = [0, 1].map(() => add(new RoundedBoxGeometry(1, .24, .34, 3, .07).rotateZ(Math.PI / 2), this.pole)); this.knobs = [0, 1].map(() => add(new SphereGeometry(.19, 24, 16), this.brass)); this.sets = {}; this.glow = soft();
  }
  men() { this.jars = []; this.streams = []; }
  // Sıvı: gövdenin her noktası, eğik tüpte bile dünyanın yatayına göre hangi katta olduğunu bulur. Üstü açık kalan yerden görünen arka yüz, sıvının yüzeyi gibi boyanır.
  ink() {
    const u = { base: { value: 0 }, lean: { value: 1 }, tops: { value: [0, 0, 0, 0, 0] }, inks: { value: Array.from({ length: 5 }, () => new Color()) }, wave: { value: new Vector2() }, mid: { value: new Vector2() } }, m = new MeshPhysicalMaterial({ roughness: .16, clearcoat: .8, clearcoatRoughness: .08, side: DoubleSide, envMapIntensity: .8, emissive: '#fff', emissiveIntensity: .30 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 at;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nat=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = 'varying vec3 at; uniform float base, lean; uniform float tops[5]; uniform vec3 inks[5]; uniform vec2 wave, mid;\n' + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          float top=tops[4], a=(at.y-base)/lean; a+=wave.x*(.5*sin((at.x-mid.x)*7.+wave.y)+.3*sin((at.z-mid.y)*9.+wave.y*1.3)); if(a>top) discard;
          vec3 c=inks[4]; float e=0.; for(int i=3;i>=0;i--){ if(a<tops[i]) c=inks[i]; e=max(e,1.-smoothstep(0.,.022,abs(a-tops[i]))*1.); } bool lid=!gl_FrontFacing; if(lid) c=mix(inks[4],vec3(1.),.24); else { c=mix(c,c*.66+vec3(.04),e*.55*step(a,top-.03)); c=mix(c,mix(c,vec3(1.),.55),smoothstep(.05,.0,top-a)*.7); } diffuseColor.rgb=c;`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(lid) normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb;');
    }; m.customProgramCacheKey = () => 'sivi'; return [m, u];
  }
  // Tüp ölçüsü sürüme göre değişir; kesitler bir kez kurulur.
  shape(h) { return this.sets[h] ||= { glass: new LatheGeometry(bowl(R, h, 0), 40), ink: new LatheGeometry(bowl(R - .045, h - .03, .04), 40), lip: new TorusGeometry(R + .01, .035, 12, 44).rotateX(Math.PI / 2).translate(0, h, 0), shine: new PlaneGeometry(.055, h * .72).translate(-R * .58, h * .54, R * .80), glint: new PlaneGeometry(.025, h * .5).translate(R * .66, h * .5, R * .72) }; }
  jar(i, h) {
    const J = this.jars[i]; if (J?.h === h) return J; if (J) this.s.remove(J.g);
    const S = this.shape(h), g = new Group(), put = (q, m, n) => { const o = new Mesh(q, m); o.renderOrder = n; g.add(o); return o; }, rim = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'float rim=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2); diffuseColor.a=mix(diffuseColor.a*.5,.70,rim); outgoingLight=mix(outgoingLight,vec3(.88,.97,1.),rim*.5);\n#include <opaque_fragment>'); }; this.look ||= [{ side: BackSide, opacity: .20 }, { opacity: .10 }].map(o => { const m = new MeshPhysicalMaterial({ color: '#e4f4ff', transparent: true, depthWrite: false, roughness: .04, envMapIntensity: 1.4, ...o }); m.onBeforeCompile = rim; m.customProgramCacheKey = () => 'tupcam'; return m; }); this.white ||= new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55, depthWrite: false });
    const [ink, u] = this.ink(), body = put(S.ink, ink, 1); put(S.glass, this.look[0], 0); put(S.glass, this.look[1], 3); put(S.lip, this.ring ||= new MeshPhysicalMaterial({ color: '#f3fbff', transparent: true, opacity: .8, roughness: .05, clearcoat: 1 }), 3); put(S.shine, this.white, 4); put(S.glint, this.white, 4); body.castShadow = true;
    const cork = put(new CylinderGeometry(R * .92, R * .80, .30, 32), this.cork ||= new MeshStandardMaterial({ map: paint(256, 128, x => { x.fillStyle = '#d6a060'; x.fillRect(0, 0, 256, 128); for (let k = 0; k < 420; k++) { x.fillStyle = k % 3 ? '#8a5a2a55' : '#f3cf9a66'; x.beginPath(); x.ellipse(Math.abs(Math.sin(k * 12.9) * 43758) % 256, Math.abs(Math.sin(k * 78.2) * 23421) % 128, 1 + k % 5, 1 + k % 3, k, 0, TAU); x.fill(); } }), roughness: .9 }), 2); cork.castShadow = true; const halo = put(new PlaneGeometry(2.0, h + 1.1).translate(0, h / 2, -.42), new MeshBasicMaterial({ map: this.glow, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), -1);
    this.s.add(g); return this.jars[i] = { g, u, h, body, cork, halo };
  }
  stream(i) { return this.streams[i] ||= (() => { const o = new Mesh(new CylinderGeometry(.075, .055, 1, 18, 1, true).translate(0, -.5, 0), new MeshPhysicalMaterial({ roughness: .1, clearcoat: 1, emissive: '#fff', emissiveIntensity: .35 })), d = new Mesh(new SphereGeometry(.10, 18, 12), o.material); o.renderOrder = 2; d.renderOrder = 2; this.s.add(o, d); return { o, d }; })(); }
  place(P, W, H, cam) {
    const key = [W, H, P.s, P.base, P.rows, P.at.length, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; const c = this.cam, y = -(P.rows - 1) * P.pitch / 2 + LOOK, D = H / P.s / 2 / Math.tan(FOV * Math.PI / 360); this.P = P; c.fov = FOV; c.aspect = W / H; c.near = 1; c.far = D + 60; c.position.set(0, y, D); c.rotation.set(0, 0, 0); c.setViewOffset(W, H, W / 2 - P.x, H / 2 - (P.base - y * P.s), W, H); c.updateMatrixWorld();
    // Dünya: x = 0 rafların ortası, y = 0 en üst rafın tahtası.
    const wide = Math.max(...P.at.map(a => Math.abs(a.x - P.x))) / P.s * 2 + 1.05, low = -(H - P.base) / P.s - 2, high = P.h + .55; this.sun.target.position.set(0, -(P.rows - 1) * P.pitch / 2, 0); this.sun.position.set(-14, 26 + this.sun.target.position.y, 26); this.sun.target.updateMatrixWorld(); this.boards.forEach((o, i) => { const L = this.lips[i]; o.visible = L.visible = i < P.rows; o.scale.x = wide + .4; o.position.set(0, -.09 - i * P.pitch, -.05); L.scale.x = wide + .36; L.position.set(0, -.09 - i * P.pitch, .64); });
    this.posts.forEach((o, i) => { const s = i ? 1 : -1; o.visible = this.knobs[i].visible = !cam || P.rows > 1; const bottom = cam ? -(P.rows - 1) * P.pitch - .2 : low; o.scale.y = high - bottom; o.position.set(s * (wide / 2 + .22), (high + bottom) / 2, -.45); this.knobs[i].position.set(s * (wide / 2 + .22), high + .12, -.45); });
    const b = P.bot; this.bot.root.visible = !!b && !cam; if (b) this.home = { x: (b.x - P.x) / P.s, y: (P.base - b.y) / P.s, s: b.k / P.s / 2.95 };
  }
  render({ P, Q, W, H, cam, t, dt, glow }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(P, W, H, cam); this.size(W, H); const LH = layer(Q.cap), X = x => (x - P.x) / P.s, Y = y => (P.base - y) / P.s, beat = .5 + .5 * Math.sin(t * 6);
    Q.tubes.forEach((q, i) => {
      const J = this.jar(i, P.h), { g, u } = J, in_ = clamp(q.age / .3, 0, 1), dx = q.shake > 0 ? Math.sin(q.shake * 60) * .05 : 0, tip = q.tilt; g.visible = q.age > 0; if (!g.visible) return; g.position.set(X(q.x) + dx, Y(q.y), Math.min(.95, Math.abs(tip) * 2 + q.up * .4)); g.rotation.z = -tip; g.scale.setScalar(in_ < 1 ? .6 + .4 * in_ + .12 * Math.sin(in_ * Math.PI) : 1); let v = 0; const n = q.L.length; J.body.visible = n > 0;
      for (let k = 0; k < 5; k++) { const l = q.L[k - (5 - n)]; if (l) v += l.v; u.tops.value[k] = l ? FLOOR + v * LH : 0; if (l) u.inks.value[k].set(l.c < 0 ? HIDDEN : INKS[l.c]); } if (n) for (let k = 0; k < 5 - n; k++) u.tops.value[k] = -9;
      u.base.value = g.position.y; u.lean.value = Math.max(.1, Math.cos(tip)); u.mid.value.set(g.position.x, g.position.z); u.wave.value.set(.012 + .11 * Math.min(1, q.wave), t * 9 + i * 2);
      const c = J.cork; c.visible = q.cork > .03; c.position.y = P.h + .02 + (1 - q.cork) * 1.1; const w = glow(i), end = Q.phase === 'son' || q.cork > .5 && Q.joy > 0; J.halo.visible = !!w || Q.pick === i || end; J.halo.material.color.set(w === 2 ? '#ffd23a' : Q.pick === i ? '#ffffff' : end ? '#fff1a0' : '#9dff9d'); J.halo.material.opacity = w === 2 ? .55 + .45 * beat : Q.pick === i ? .8 : w ? .40 + .2 * beat : .5;
    });
    for (let i = Q.tubes.length; i < this.jars.length; i++) this.jars[i].g.visible = false;
    for (let i = 0; i < Math.max(this.streams.length, Q.runs.length); i++) { const m = Q.runs[i], S = this.stream(i); S.o.visible = S.d.visible = !!m?.on; if (!m?.on) continue; const b = Q.tubes[m.b], y1 = Y(P.at[m.b].y) + FLOOR + b.L.reduce((s, l) => s + l.v, 0) * LH, x = X(m.lip.x), y0 = Y(m.lip.y); S.o.material.color.set(INKS[m.color]); S.o.material.emissive.set(INKS[m.color]); const k = 1 + .12 * Math.sin(t * 40); S.o.position.set(x, y0, 0); S.o.scale.set(k, Math.max(.05, y0 - y1), k); S.d.position.set(x, y0, 0); S.d.scale.setScalar(.85 * k); }
    if (this.bot.root.visible) this.mascot(Q, t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Maskot akan sıvıya bakar, tüp dolunca sevinir, çıkmaza girince düşünür.
  mascot(Q, t) {
    const { x, y, s } = this.home, joy = Q.joy > 0, think = Q.stuck, m = Q.runs[0], jump = joy ? Math.abs(Math.sin(t * 5)) * .5 * s : 0, side = m?.lip ? clamp((m.lip.x - this.P.x) / this.P.s - x, -6, 6) * .07 : 0, wide = this.P.wide;
    this.bot.set(pose({ x, y: y + 1.42 * s + Math.sin(t * 2.2) * .05 + jump, z: .4, s, yaw: wide ? .35 : .22, pitch: .02, hy: .15 + side + Math.sin(t * .7) * .08, hp: think ? .10 : m ? -.16 : 0, hr: think ? .14 : 0, face: joy ? 'sevinc' : think ? 'dusun' : 'mutlu', look: [.5, m ? .5 : .15], R: joy ? [-.75, .55, .3] : [-.80, -.5, .3], L: joy ? [.75, .55, .3] : think ? [.42, .05, .55] : [.80, -.45 + .06 * Math.sin(t * 2), .3] }), t, { blink: t % 4.1 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; }
}
