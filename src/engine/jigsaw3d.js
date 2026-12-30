// Robot yapbozu'nun üç boyutlu sahnesi: bahçedeki masada ahşap çerçeve, birbirine geçen parlak karton parçalar, parça tepsisi ve maskot.
// Masa, ışık ve yaprak gölgeleri Satranç'ın bahçesinden gelir (chess3d.js). Kurallar jigsaw.js'te kalır; see() parçanın yerini ekrana, ground() ekranı masaya çevirir.
import { Color, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, SRGBColorSpace, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { FALL, LOOK, SPAN, crop, outline, trace } from './jigsaw.js';
const B = 16, FLAT = -Math.PI / 2, PITCH = 1.22, THICK = .15, EDGE = .7, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), GOLD = new Color('#ffc21a'), GREEN = new Color('#22c55e');
export async function open() { return new Puzzle(); }

export class Puzzle extends Garden {
  board() {
    this.frame3 = new Group(); this.s.add(this.frame3); const rim = this.rim = new MeshPhysicalMaterial({ map: paint(512, 64, x => wood(x, 0, 0, 512, 64, ['#6a3d20', '#2c1609', '#99683c'], 9)), roughness: .4, clearcoat: .6, clearcoatRoughness: .25 });
    const add = (g, m, y, to = this.s) => { const o = new Mesh(g, m); o.position.y = y; o.castShadow = o.receiveShadow = true; to.add(o); return o; };
    this.dish = add(new RoundedBoxGeometry(1, .5, 1, 4, .18), rim, -.66); this.felt = add(new RoundedBoxGeometry(1, .1, 1, 3, .05), new MeshStandardMaterial({ color: '#1f6a5c', roughness: .95, envMapIntensity: .3 }), -.42); this.felt.castShadow = false; this.add3 = add;
    this.bed = new MeshStandardMaterial({ roughness: .8, envMapIntensity: .4 }); this.show = new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 });
  }
  men() {
    const top = { roughness: .32, clearcoat: .7, clearcoatRoughness: .16, envMapIntensity: .5 }; this.face = new MeshPhysicalMaterial(top); this.side = new MeshStandardMaterial({ color: '#d9bf94', roughness: .85, envMapIntensity: .4 });
    // Seçilen ve ipucu verilen parçalar kendi renkleriyle parlar.
    this.lit = [new MeshPhysicalMaterial(top), new MeshStandardMaterial({ color: '#ffe9a8', roughness: .7 })]; this.tiles = []; this.live = new Map(); this.mark = new Mesh(new ShapeGeometry(new Shape()), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); this.mark.position.y = .012; this.mark.renderOrder = 3; this.s.add(this.mark);
  }
  spot(i) { const { a, b } = this.L, C = this.C; return { x: (i % a - (a - 1) / 2) * C, z: ((i / a | 0) - (b - 1) / 2) * C }; }
  // Çerçeve ve yatak: her zorlukta parça sayısı başka olduğu için boyu da başkadır.
  dress(L) {
    if (this.L === L) return; this.L = L; const { a, b } = L, C = this.C = B / a, h = this.deep = C * b, F = this.frame3; for (const o of [...F.children]) { F.remove(o); o.geometry.dispose(); }
    for (const [w, d, X, Z] of [[B + EDGE * 2, EDGE, 0, -(h + EDGE) / 2], [B + EDGE * 2, EDGE, 0, (h + EDGE) / 2], [EDGE, h, -(B + EDGE) / 2, 0], [EDGE, h, (B + EDGE) / 2, 0]]) this.add3(new RoundedBoxGeometry(w, .95, d, 4, .16), this.rim, -.34, F).position.set(X, -.34, Z);
    const base = this.add3(new PlaneGeometry(B, h).rotateX(FLAT), this.bed, 0, F), over = this.add3(new PlaneGeometry(B, h).rotateX(FLAT), this.show, .006, F); base.castShadow = over.castShadow = over.receiveShadow = false; over.renderOrder = 2;
  }
  // Yeni resim: dokular ve parçaların biçimi yeniden kurulur.
  picture(Q, im) {
    if (this.Q === Q && this.im === im) return; this.Q = Q; this.im = im; const { a, b, ghost, cut } = Q.L, C = this.C, W = 1536, H = W * b / a; for (const m of this.tiles) { this.s.remove(m); m.geometry.dispose(); } this.map?.dispose(); this.bed.map?.dispose(); this.live.clear();
    const w = im?.naturalWidth || im?.width || 720, h = im?.naturalHeight || im?.height || 480, q = crop(w, h, a, b), all = x => { x.imageSmoothingQuality = 'high'; if (im) x.drawImage(im, q.x, q.y, q.k * a, q.k * b, 0, 0, W, H); else { x.fillStyle = '#7cc4e8'; x.fillRect(0, 0, W, H); } };
    this.map = paint(W, H, all); this.map.anisotropy = 8; this.bed.map = paint(W, H, x => { x.fillStyle = '#efe1c4'; x.fillRect(0, 0, W, H); x.globalAlpha = ghost; all(x); x.globalAlpha = cut; x.strokeStyle = '#5b3413'; x.lineWidth = 5; const s = W / a; if (cut) for (let i = 0; i < a * b; i++) { trace(x, outline(Q.G, a, i), (i % a + .5) * s, ((i / a | 0) + .5) * s, s); x.stroke(); } x.globalAlpha = 1; }); this.bed.map.colorSpace = SRGBColorSpace;
    for (const m of [this.face, this.lit[0]]) { m.map = this.map; m.needsUpdate = true; } this.show.map = this.map; this.show.needsUpdate = this.bed.needsUpdate = true;
    this.tiles = Q.all.map(({ i }) => {
      const bevel = .035, g = new ExtrudeGeometry(new Shape(outline(Q.G, a, i).map(([u, v]) => new Vector2(u * C, -v * C))), { depth: THICK * C * .55, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel - .012, bevelSegments: 2 }), p = g.attributes.position, u = g.attributes.uv, c = i % a, r = i / a | 0; for (let k = 0; k < p.count; k++) u.setXY(k, (p.getX(k) / C + c + .5) / a, 1 - (-p.getY(k) / C + r + .5) / b); g.rotateX(FLAT);
      const m = new Mesh(g, [this.face, this.side]); m.castShadow = m.receiveShadow = true; m.visible = false; this.s.add(m); return m;
    });
    this.marked = null;
  }
  // Kamera: çerçevenin ön kenarı düz çizimdeki tahtanın alt kenarına, eni onun enine oturur.
  seat(P, W, H, cam, Q) {
    this.dress(P.L); const A = P.board, T = P.tray, key = [W, H, A.x | 0, A.y | 0, A.w | 0, P.L.a, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.wide = P.wide; const c = this.cam, half = B / 2 + EDGE, front = this.deep / 2 + EDGE; c.aspect = W / H; c.clearViewOffset(); let lo = 10, hi = 400;
    const go = d => { c.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); c.rotation.set(-PITCH, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, X = x => (new Vector3(x, 0, front).project(c).x * .5 + .5) * W; for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2; go(d); if (X(half) - X(-half) > A.w * 1.02) lo = d; else hi = d; }
    const y = (.5 - new Vector3(0, 0, front).project(c).y * .5) * H; c.near = Math.max(1, lo - 40); c.far = lo + 90; c.setViewOffset(W, H, W / 2 - (A.x + A.w / 2), y - (A.y + A.h), W, H); c.updateMatrixWorld(); this.top.visible = !cam;
    const p = this.ground(T, -.4), l = this.ground({ x: T.x - T.w / 2, y: T.y }, -.4).x, r = this.ground({ x: T.x + T.w / 2, y: T.y }, -.4).x, n = this.ground({ x: T.x, y: T.y - T.h / 2 }, -.4).z, f = this.ground({ x: T.x, y: T.y + T.h / 2 }, -.4).z; this.mid = p; for (const [o, e, h, q] of [[this.dish, .3, .5, .2], [this.felt, -.2, .1, .05]]) { o.position.x = (l + r) / 2; o.position.z = (n + f) / 2; o.geometry.dispose(); o.geometry = new RoundedBoxGeometry(r - l + e, h, f - n + e, 4, q); }
    const a = P.bot && (P.wide ? this.ground(P.bot, -.9) : { x: 0, z: -this.deep / 2 - 2.6 }); this.bot.root.visible = !!a && !(P.wide && H < 330); if (a) this.home = { ...a, s: P.wide ? 1.25 : 1.45 };
  }
  ground(p, y) { return super.aim(p.x, p.y, y); }
  see(i, y = .1) { const p = this.spot(i), v = new Vector3(p.x, y, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  render({ Q, P, im, held, up, lift, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); this.picture(Q, im); const { C, L } = this, beat = .5 + .5 * Math.sin(t * 7), small = Math.min(1, P.tray.g / SPAN / P.C), son = Q.phase === 'son', tip = Q.tip && !Q.tip.m.done ? Q.tip.m : null;
    this.show.opacity += ((Q.peek > 0 ? .95 : 0) - this.show.opacity) * (1 - Math.exp(-dt * 9)); this.lit[0].emissive.copy(tip && !held ? GOLD : GREEN); this.lit[0].emissiveIntensity = .15 + .4 * beat;
    Q.all.forEach((m, k) => {
      const o = this.tiles[k], p = this.spot(m.i); o.rotation.set(0, 0, 0); o.visible = true; let glow = false;
      if (Q.phase === 'bak') {
        // Resim önce bütündür, sonra parçalar havalanıp tepsiye dökülür.
        const u = ease(clamp((Q.t - LOOK - m.seed * FALL * .45) / (FALL * .55), 0, 1)); o.position.set(p.x + (this.mid.x - p.x) * u, .02 + Math.sin(u * Math.PI) * 3.4, p.z + (this.mid.z - p.z) * u); o.rotation.set(Math.sin(u * Math.PI) * (m.seed - .5) * 1.6, (m.seed - .5) * u * 3, 0); o.scale.setScalar(Math.max(.001, u < .75 ? 1 - u * .5 : .625 * (1 - u) * 4)); if (u >= 1) o.visible = false; return;
      }
      if (m.done) { const u = clamp(m.at / .28, 0, 1), w = son ? (Q.t - .3 - (m.i % L.a + (m.i / L.a | 0)) * .09) / .5 : -1, hop = w > 0 && w < 1 ? Math.sin(w * Math.PI) * .8 : 0; o.position.set(p.x, .02 + (1 - u) ** 2 * .9 + hop, p.z); o.scale.setScalar(1 + (1 - u) * .06); o.material = [this.face, this.side]; return; }
      if (!m.out) { o.visible = false; return; } const on = m === held && up, was = this.live.get(m) || { k: small, y: 0 }, f = 1 - Math.exp(-dt * 16); was.k += ((on ? 1 : m === held ? small * 1.08 : small) - was.k) * f; was.y += ((on ? 1.1 : m === held ? .35 : 0) - was.y) * f; this.live.set(m, was); glow = m === held && !on || m === tip;
      const q = this.ground({ x: m.x, y: m.y - (on ? lift : 0) }, on ? was.y : -.36 + was.y), b = clamp(m.born / .3, 0, 1); o.position.set(q.x, (on ? was.y : -.36 + was.y) + (1 - b) ** 2 * 1.5, q.z); o.rotation.set(0, on ? 0 : Math.sin(m.seed * 40) * .05, on ? clamp((m.hx - m.x) / this.W, -.5, .5) * .12 : 0); o.scale.setScalar(Math.max(.001, was.k * b * (b < 1 ? 1 + Math.sin(b * Math.PI) * .12 : 1))); o.material = glow ? this.lit : [this.face, this.side];
    });
    // Parçanın gideceği yer: ipucu sarı, tutulan parçanın altı yeşil yanar.
    const at = Q.phase !== 'oyna' ? null : tip ? tip.i : Q.aim, M = this.mark, key = at === null || at === undefined ? null : at + '.' + (tip ? 1 : 0); M.visible = key !== null; if (key !== null) { const n = tip ? tip.i : held.i; if (this.marked !== n + key) { this.marked = n + key; M.geometry.dispose(); const c = C * .94; M.geometry = (tip ? new ShapeGeometry(new Shape(outline(Q.G, L.a, tip.i).map(([u, v]) => new Vector2(u * C, -v * C)))) : new PlaneGeometry(c, c)).rotateX(FLAT); } const p = this.spot(at); M.position.set(p.x, .012, p.z); M.material.color.set(tip ? '#ffd400' : '#3ddc74'); M.material.opacity = tip ? .5 + .4 * beat : .38; }
    this.mascot(Q, held, t, son); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  mascot(Q, held, t, son) {
    if (!this.bot.root.visible) return; const { x, z, s } = this.home, joy = son || Q.joy > 0, sad = Q.sad > 0, d = this.wide ? -.3 : 0, jump = joy ? Math.abs(Math.sin(t * 6)) * .6 : 0;
    this.bot.set(pose({ x, y: 1.42 * s - .85 + Math.sin(t * 2.2) * .06 + jump, z, s, yaw: d, pitch: -.80, roll: 0, hy: Math.sin(t * .7) * .08 + d * .25, hp: .22, hr: held ? .10 : 0, face: joy ? 'sevinc' : sad ? 'saskin' : held ? 'dusun' : 'gulumse', look: [this.wide ? -.5 : 0, -.5], R: joy ? [-.75, .55, .3] : [-.62, -.55, .42], L: joy ? [.75, .55, .3] : held ? [.30, -.02, .62] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; this.live.clear(); }
}
