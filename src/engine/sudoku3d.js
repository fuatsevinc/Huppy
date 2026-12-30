// Bahçe Sudokusu'nun üç boyutlu sahnesi: bahçedeki masada oluklu ahşap tahta, sırlı seramik taşlar, taş tepsisi ve maskot.
// Masa, ışık ve yaprak gölgeleri Satranç'ın sahnesinden gelir (chess3d.js).
import { DynamicDrawUsage, InstancedMesh, Color, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Garden, wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { drawFace } from './sudoku.js';
const B = 16, FLAT = -Math.PI / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), LIGHT = ['#e3c08a', '#b98d55', '#f7e0b4'], DARK = ['#a9713d', '#6d4325', '#c98f55'], FRAME = ['#54301a', '#200f05', '#83522c'];
const GIVEN = new Color('#fff3dc'), MINE = new Color('#a9ece6'), RED = new Color('#ff8a94'), GLOW = new Color('#ffe98a'), WHITE = new Color('#ffffff');
export async function open() { await document.fonts.load('800 40px Rubik').catch(() => {}); return new Tiles(); }

export class Tiles extends Garden {
  board() {
    const side = new MeshPhysicalMaterial({ map: paint(512, 64, x => wood(x, 0, 0, 512, 64, FRAME, 9)), roughness: .4, clearcoat: .6, clearcoatRoughness: .25 }), add = (g, m, y) => { const o = new Mesh(g, m); o.position.y = y; o.castShadow = o.receiveShadow = true; this.s.add(o); return o; };
    add(new RoundedBoxGeometry(B + 1.3, .9, B + 1.3, 4, .2), side, -.5); this.faceMat = new MeshPhysicalMaterial({ roughness: .5, clearcoat: .4, clearcoatRoughness: .3, envMapIntensity: .7 }); const f = add(new PlaneGeometry(B + .9, B + .9).rotateX(FLAT), this.faceMat, -.04); f.castShadow = false;
    this.dish = add(new RoundedBoxGeometry(1, .7, 1, 4, .2), side, -.6); this.felt = add(new RoundedBoxGeometry(1, .1, 1, 3, .05), new MeshStandardMaterial({ color: '#1f6a5c', roughness: .95, envMapIntensity: .3 }), -.24); this.felt.castShadow = false;
    // Işıklı yer: seçilen, taşın bırakılacağı ve ipucu verilen boş yer.
    this.spots = [0, 1, 2].map(() => { const o = new Mesh(new PlaneGeometry(1, 1).rotateX(FLAT), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); o.position.y = .0; o.visible = false; this.s.add(o); return o; });
  }
  men() { this.coat = new MeshPhysicalMaterial({ color: '#fff', roughness: .16, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8 }); this.kit = null; this.faces = []; this.up = new Map(); }
  // Tahtanın yüzü: her yer oyuk, odalar iki ayrı ahşaptan, aralarında pirinç çizgi.
  dress({ n, a, b }) {
    if (this.n === n) return; this.n = n; this.C = B / n; const N = 2048, w = N * B / (B + .9), e = (N - w) / 2, u = w / n; this.faceMat.map?.dispose();
    this.faceMat.map = paint(N, N, x => {
      wood(x, 0, 0, N, N, FRAME, 3); for (let r = 0; r < n / b; r++) for (let c = 0; c < n / a; c++) wood(x, e + c * a * u, e + r * b * u, a * u, b * u, (r + c) % 2 ? DARK : LIGHT, r * 7 + c * 13 + 2, (r + c) % 2 > 0);
      for (let i = 0; i < n * n; i++) { const X = e + (i % n + .5) * u, Y = e + ((i / n | 0) + .5) * u, k = u * .43; x.save(); x.beginPath(); x.roundRect(X - k, Y - k, k * 2, k * 2, u * .14); x.fillStyle = 'rgba(40,18,4,.42)'; x.fill(); x.clip(); x.shadowColor = 'rgba(15,5,0,.85)'; x.shadowBlur = u * .12; x.shadowOffsetX = u * .04; x.shadowOffsetY = u * .06; x.strokeStyle = 'rgba(25,10,0,.9)'; x.lineWidth = u * .05; x.beginPath(); x.roundRect(X - k - u * .02, Y - k - u * .02, k * 2 + u * .04, k * 2 + u * .04, u * .15); x.stroke(); x.restore(); x.strokeStyle = 'rgba(255,232,185,.5)'; x.lineWidth = u * .015; x.beginPath(); x.roundRect(X - k, Y - k, k * 2, k * 2, u * .14); x.stroke(); }
      for (const [c, l] of [['#3a1c08', 20], ['#e8b95c', 11]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); for (let i = 0; i <= n; i += a) { x.moveTo(e + i * u, e); x.lineTo(e + i * u, e + w); } for (let i = 0; i <= n; i += b) { x.moveTo(e, e + i * u); x.lineTo(e + w, e + i * u); } x.stroke(); }
    }); this.faceMat.map.anisotropy = 8; this.faceMat.needsUpdate = true;
    if (this.kit) { this.s.remove(this.kit); this.kit.geometry.dispose(); this.kit.dispose(); } const C = this.C, max = n * n + n; this.high = Math.min(.8, C * .26); const m = this.kit = new InstancedMesh(new RoundedBoxGeometry(C * .84, this.high, C * .84, 5, Math.min(C * .10, this.high * .45)), this.coat, max); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(DynamicDrawUsage); this.s.add(m); this.spots.forEach(o => o.scale.set(C * .86, 1, C * .86)); this.look = null;
  }
  // Taşların yüzleri: her resim ya da sayı için tek doku.
  masks(pics) {
    const key = this.n + (pics || []).join(); if (key === this.look) return; this.look = key; for (const f of this.faces) { this.s.remove(f); f.material.map.dispose(); f.material.dispose(); f.geometry.dispose(); f.dispose(); } const C = this.C * .80;
    this.faces = Array.from({ length: this.n }, (_, k) => { const map = paint(256, 256, x => { x.clearRect(0, 0, 256, 256); x.translate(128, 128); drawFace(x, 256, k + 1, pics?.[k]); }); map.anisotropy = 8; const m = new InstancedMesh(new PlaneGeometry(C, C).rotateX(FLAT), new MeshPhysicalMaterial({ map, transparent: true, depthWrite: false, roughness: .3, clearcoat: .8, clearcoatRoughness: .08, envMapIntensity: .5 }), this.n + 1); m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 2; this.s.add(m); return m; });
  }
  seat(P, W, H, cam, Q) {
    this.dress(Q.L); const key = [W, H, P.x | 0, P.y | 0, P.w | 0, P.n, cam].join(); if (key === this.seated) return; this.seated = key; this.key = null; const s = P.w / 8; this.build({ ...P, s, chips: P.bot || { x: W / 2, y: 0, h: 1 } }, W, H, cam); if (!P.bot) this.bot.root.visible = false;
    const { x, y, cols, rows, g } = P.tray, m = this.aim(x, y, -.2), k = this.aim(x + g, y, -.2).x - m.x; Object.assign(this, { mid: m, gap: k, cols, rows }); this.big = Math.min(2.2, k * .94 / (this.C * .84)); this.dish.position.x = this.felt.position.x = m.x; this.dish.position.z = this.felt.position.z = m.z; this.dish.scale.set(k * cols + .7, 1, k * rows + .7); this.felt.scale.set(k * cols + .2, 1, k * rows + .2);
  }
  cell(i) { const { n, C } = this; return { x: (i % n - (n - 1) / 2) * C, z: ((i / n | 0) - (n - 1) / 2) * C }; }
  tray3(k) { const { cols, rows, n, gap, mid } = this, r = k / cols | 0, left = r === rows - 1 ? n - r * cols : cols; return { x: mid.x + (k % cols - (left - 1) / 2) * gap, z: mid.z + (r - (rows - 1) / 2) * gap }; }
  home3(k) { const p = this.tray3(k), v = new Vector3(p.x, this.high * .5, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  render({ Q, held, up, t, dt, left }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); this.masks(Q.pics);
    const { n, C, high, o, kit } = this, beat = .5 + .5 * Math.sin(t * 7), done = Q.phase !== 'oyna', count = Array(n).fill(0); let all = 0;
    const put = (v, x, y, z, c, k = 1, rx = 0, rz = 0) => { o.position.set(x, y + high * k / 2, z); o.rotation.set(rx, 0, rz); o.scale.setScalar(k); o.updateMatrix(); kit.setMatrixAt(all, o.matrix); kit.setColorAt(all++, c); const f = this.faces[v - 1]; if (count[v - 1] > n) return; o.translateY((high / 2 + .012) * k); o.updateMatrix(); f.setMatrixAt(count[v - 1]++, o.matrix); };
    Q.B.forEach((v, i) => {
      if (!v) return; const p = this.cell(i), age = Q.born[i], wrong = Q.no < 2.6 && Q.bad.twin === i, same = held && held.v === v, lit = Q.shine?.cells.includes(i); let y = -.05, rx = 0, k = 1; const r = i / n | 0, c = i % n;
      if (Q.round >= 0 && Q.t < 1.4 && !done && Q.given[i]) { const u = clamp((Q.t - (r + c) * .045) / .35, 0, 1); y += (1 - u) * (1 - u) * 7; if (!u) return; } if (age < .4) y += Math.abs(Math.cos(age / .4 * Math.PI * 1.5)) * (1 - age / .4) * 1.6;
      if (done) { const u = Q.t - .3 - (r + c) * .07; if (u > 0 && u < .7) { y += Math.sin(u / .7 * Math.PI) * 2; rx = u / .7 * Math.PI * 2; } } if (wrong) k = 1.06 + .05 * beat;
      put(v, p.x, y, p.z, wrong ? RED : same || lit ? GLOW : Q.given[i] ? GIVEN : MINE, k, rx);
    });
    // Yanlış taş bir an yerinde görünür, sallanır ve tepsiye döner; tepside aynısı zaten durur.
    Q.things.forEach((m, k) => { if (!left(m.v)) return; const h = this.tray3(k), on = m === held && up, was = this.up.get(k) || 0, want = on ? 1.5 : m === held ? .5 : 0, y = was + (want - was) * (1 - Math.exp(-dt * 16)); this.up.set(k, y); const far = Math.hypot(m.x - m.hx, m.y - m.hy) > 2, p = far ? this.aim(m.x, m.y, high * .5 + y) : h; put(m.v, p.x, (far ? 0 : -.18) + y, p.z, Q.tip?.v === m.v && beat > .4 ? GLOW : MINE, on ? 1 + (this.big - 1) * .5 : this.big, 0, m === held && !on ? Math.sin(t * 5) * .05 : 0); if (on) put(m.v, h.x, -.18, h.z, WHITE, this.big * .96); });
    kit.count = all; kit.instanceMatrix.needsUpdate = true; if (kit.instanceColor) kit.instanceColor.needsUpdate = true; this.faces.forEach((f, i) => { f.count = count[i]; f.instanceMatrix.needsUpdate = true; });
    const marks = [Q.pick >= 0 && [Q.pick, '#4dff7c', .75], Q.over_ >= 0 && [Q.over_, '#4dff7c', .75], Q.no < 2.6 && !Q.B[Q.bad.at] ? [Q.bad.at, '#ff3d58', .5 + .3 * beat] : Q.tip && [Q.tip.at, '#ffe200', .6 + .38 * beat]]; this.spots.forEach((m, i) => { const q = !done && marks[i]; m.visible = !!q; if (!q) return; const p = this.cell(q[0]); m.position.x = p.x; m.position.z = p.z; m.material.color.set(q[1]); m.material.opacity = q[2]; });
    this.mascot(Q, held, t, done); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  mascot(Q, held, t, joy) {
    if (!this.bot.root.visible) return; const { x, z, s } = this.home, sad = Q.no < 1.6, d = this.wide ? -.5 : 0, jump = joy ? Math.abs(Math.sin(t * 5)) * .7 : 0;
    this.bot.set(pose({ x, y: 1.42 * s - .85 + Math.sin(t * 2.2) * .06 + jump, z, s, yaw: d, pitch: -.3, roll: 0, hy: Math.sin(t * .7) * .08 + d * .25, hp: .24, hr: held ? .10 : 0, face: joy ? 'sevinc' : sad ? 'saskin' : held ? 'dusun' : 'mutlu', look: [this.wide ? -.5 : 0, -.5], R: joy ? [-.75, .55, .3] : [-.62, -.55, .42], L: joy ? [.75, .55, .3] : held ? [.30, -.02, .62] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = this.seated = null; this.up.clear(); }
}
