// Taşların Altındaki Resim'in üç boyutlu sahnesi: ahşap çerçevede resim, üstünde kat kat parlak taşlar, yanında maskot.
// Masa, çerçeve ve maskot Robot yapbozu'ndan gelir (jigsaw3d.js). Kurallar tiles.js'te kalır; see() taşın yerini ekrana çevirir.
import { Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Puzzle } from './jigsaw3d.js';
import { paint } from './snake3d.js';
import { crop } from './jigsaw.js';
import { sprite } from './games.js';
import { DEAL, GONE, MIX, TONES, free } from './tiles.js';
const TALL = .34, FLAT = -Math.PI / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
export async function open() { return new Stack(); }

class Stack extends Puzzle {
  men() {
    super.men(); this.stones = []; this.cuts = new Map(); this.pack = []; this.faces = new Map(); this.mark.visible = false;
    const shell = c => new MeshPhysicalMaterial({ color: c, roughness: .34, clearcoat: .8, clearcoatRoughness: .14, envMapIntensity: .5 }); this.bone = shell('#fff3dc'); this.bones = [this.bone, shell('#9a8f7c')]; this.tone = TONES.map(shell); this.glow = [shell('#c9ffd6'), shell('#ffeaa0')]; this.glow[0].emissive.set('#22c55e'); this.glow[1].emissive.set('#ffb800');
  }
  shape(P) { const k = P.L.a + (P.flip ? 'd' : 'y'); if (!this.cuts.has(k)) this.cuts.set(k, { a: P.a, b: P.b }); return this.cuts.get(k); }
  seat(P, W, H, cam, Q) { super.seat({ ...P, L: this.shape(P), tray: { x: W / 2, y: H * .5, w: 10, h: 10, g: 10 } }, W, H, cam, Q); this.dish.visible = this.felt.visible = false; this.flip = P.flip; }
  at(m) { const { a, b } = this.L, C = this.C, c = this.flip ? m.v : m.u, r = this.flip ? m.u : m.v; return { x: (c - (a - 1) / 2) * C, z: (r - (b - 1) / 2) * C, y: m.z * TALL * C + .02 }; }
  see(m) { const p = this.at(m), v = new Vector3(p.x, p.y + TALL * this.C, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  skin(name, dim) {
    const k = name + (dim ? '-' : ''), im = sprite(name); if (this.faces.has(k)) return this.faces.get(k); const map = paint(256, 256, x => { x.imageSmoothingQuality = 'high'; if (im) x.drawImage(im, 14, 14, 228, 228); }); map.anisotropy = 8;
    const m = new MeshStandardMaterial({ map, transparent: true, roughness: .45, envMapIntensity: .4, color: dim ? '#8d8576' : '#ffffff', polygonOffset: true, polygonOffsetFactor: -2 }); if (im) this.faces.set(k, m); return m;
  }
  picture(Q, im) {
    if (this.im !== im || this.cutFor !== this.L) {
      this.im = im; this.cutFor = this.L; const { a, b } = this.L, W = this.flip ? 1024 : 1536, H = W * b / a | 0, q = crop(im?.naturalWidth || im?.width || 720, im?.naturalHeight || im?.height || 480, a, b); this.bed.map?.dispose(); this.bed.map = paint(W, H, x => { x.imageSmoothingQuality = 'high'; if (im) x.drawImage(im, q.x, q.y, q.k * a, q.k * b, 0, 0, W, H); else { x.fillStyle = '#7cc4e8'; x.fillRect(0, 0, W, H); } }); this.bed.map.colorSpace = SRGBColorSpace; this.show.map = this.bed.map; this.show.needsUpdate = this.bed.needsUpdate = true;
    }
    if (this.Q === Q && this.size3 === this.C) return; this.Q = Q; const C = this.size3 = this.C, s = C * .955, h = C * TALL; for (const o of this.stones) this.s.remove(o); for (const g of this.pack) g.dispose();
    this.pack = [new RoundedBoxGeometry(s, h * .66, s, 3, h * .22).translate(0, h * .66, 0), new RoundedBoxGeometry(s, h * .55, s, 3, h * .18).translate(0, h * .275, 0), new PlaneGeometry(s * .82, s * .82).rotateX(FLAT).translate(0, h * .992, 0)];
    this.stones = Q.all.map(m => { const g = new Group(), [top, low, face] = this.pack; for (const [q, mat] of [[top, this.bone], [low, this.tone[m.z % 4]], [face, this.bone]]) { const o = new Mesh(q, mat); o.castShadow = q !== face; o.receiveShadow = true; g.add(o); } g.y3 = 0; g.visible = false; this.s.add(g); return g; });
  }
  render({ Q, P, im, held, up, lift, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); this.picture(Q, im); const C = this.C, beat = .5 + .5 * Math.sin(t * 7), son = Q.phase === 'son', f = 1 - Math.exp(-dt * 16), mixing = Q.phase === 'karis' ? clamp(Q.t / MIX, 0, 1) : 0;
    this.show.opacity += ((son && Q.t > .5 ? .9 : 0) - this.show.opacity) * (1 - Math.exp(-dt * 5)); for (const g of this.glow) g.emissiveIntensity = .12 + .35 * beat;
    Q.all.forEach((m, k) => {
      const o = this.stones[k], p = this.at(m), [top, low, face] = o.children; o.rotation.set(0, 0, 0); o.scale.setScalar(1);
      if (m.gone) {
        // İki eş havalanıp ortada buluşur ve küçülerek kaybolur.
        const u = m.at / GONE; o.visible = u < 1 && !!m.mate; if (!o.visible) return; const q = this.at(m.mate), e = ease(clamp(u, 0, 1)), mid = .5 * e * (1 - .30 / Math.max(.3, Math.hypot(q.x - p.x, q.z - p.z) / C)); o.position.set(p.x + (q.x - p.x) * mid, Math.max(p.y, q.y) + 1.6 * C * .5 * Math.sin(e * 1.9), p.z + (q.z - p.z) * mid); o.rotation.y = e * 2.4 * (m.i > m.mate.i ? 1 : -1); o.scale.setScalar(Math.max(.001, u < .55 ? 1 : (1 - u) / .45)); return;
      }
      const open = free(Q.all, m), on = m === held && up, tip = Q.tip?.includes(m); face.material = this.skin(Q.kinds[m.kind], !open && Q.phase === 'oyna'); top.material = m === held || m === Q.aim ? this.glow[0] : tip ? this.glow[1] : this.bones[open || Q.phase !== 'oyna' ? 0 : 1]; low.material = this.tone[m.z % 4];
      if (Q.phase === 'diz') { const u = clamp((Q.t - m.z * .3 - m.seed * .55) / .45, 0, 1); o.visible = u > 0; o.position.set(p.x, p.y + (1 - u * u) * 9, p.z); o.rotation.set((1 - u) * (m.seed - .5), 0, (1 - u) * (m.seed - .5)); return; }
      o.visible = true; if (mixing) { const w = Math.sin(mixing * Math.PI); o.position.set(p.x * (1 - w * .7), p.y + w * (1.5 + m.seed * 3), p.z * (1 - w * .7)); o.rotation.y = mixing * TAU2 * (m.seed > .5 ? 1 : -1); return; }
      const hop = m.open < .45 ? Math.sin(m.open / .45 * Math.PI) * .16 * C : 0, want = on ? .75 * C : m === held ? .28 * C : 0; o.y3 += (want - o.y3) * f; let x = p.x, z = p.z; if (on) { const q = this.ground({ x: m.x, y: m.y - lift }, p.y + o.y3 + TALL * C); x = q.x; z = q.z; } if (m.no < .4) x += Math.sin(m.no * 45) * C * .04; o.position.set(x, Math.max(p.y, on ? 1.5 * TALL * C : 0) + o.y3 + hop, z); if (on) o.rotation.z = clamp((m.hx - m.x) / this.W, -.5, .5) * .15;
    });
    this.mascot(Q, held, t, son); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
const TAU2 = Math.PI * 2;
