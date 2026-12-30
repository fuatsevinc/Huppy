// Blok Bahçesi'nin üç boyutlu sahnesi: bahçedeki masada oluklu ahşap tahta, parlak bloklar, parça tepsisi ve maskot.
// Masa ve ışık Satranç'tan (chess3d.js), tahta ve tepsi Bahçe Sudokusu'ndan (sudoku3d.js) gelir.
import { Color, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Tiles } from './sudoku3d.js';
import { paint } from './snake3d.js';
import { sticker } from './games.js';
import { COLORS, drawMark } from './blocks.js';
const FLAT = -Math.PI / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TINT = COLORS.map(c => new Color(c)), WHITE = new Color('#ffffff'), MAX = 150;
export async function open() { await document.fonts.load('800 40px Rubik').catch(() => {}); return new Blocks(); }

class Blocks extends Tiles {
  men() { super.men(); this.coat = new MeshPhysicalMaterial({ color: '#fff', roughness: .24, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: .75 }); this.tone = new Color(); this.size3 = new Map(); }
  dress({ n }) {
    if (this.n === n) return; super.dress({ n, a: n, b: n }); const C = this.C; this.s.remove(this.kit); this.kit.geometry.dispose(); this.kit.dispose(); this.high = C * .52;
    const m = this.kit = new InstancedMesh(new RoundedBoxGeometry(C * .93, this.high, C * .93, 4, C * .09), this.coat, MAX); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(DynamicDrawUsage); this.s.add(m);
    // Parçanın konacağı yerler ve dolacak sıranın ışığı
    this.ghost?.removeFromParent(); this.ghost = new InstancedMesh(new PlaneGeometry(C * .9, C * .9).rotateX(FLAT), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), 64); this.ghost.frustumCulled = false; this.ghost.renderOrder = 1; this.s.add(this.ghost);
    this.masks();
  }
  // Blokların üstündeki işaretler; sonuncusu pildir.
  masks() {
    for (const f of this.faces) { this.s.remove(f); f.material.map.dispose(); f.material.dispose(); f.geometry.dispose(); f.dispose(); } const C = this.C * .86;
    this.faces = [...COLORS.keys(), 7].map(k => { const map = paint(192, 192, x => { x.clearRect(0, 0, 192, 192); x.translate(96, 96); if (k < 7) drawMark(x, 192, k); else { const p = () => { x.clearRect(-96, -96, 192, 192); x.fillStyle = '#fffbe8e8'; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.fill(); x.drawImage(sticker('pil'), -92, -92, 184, 184); }; p(); } }); map.anisotropy = 8; const m = new InstancedMesh(new PlaneGeometry(C, C).rotateX(FLAT), new MeshPhysicalMaterial({ map, transparent: true, depthWrite: false, roughness: .3, clearcoat: .8, clearcoatRoughness: .08, envMapIntensity: .4 }), MAX); m.frustumCulled = false; m.renderOrder = 2; this.s.add(m); return m; });
  }
  tray3(k) { return { x: this.mid.x + (k - 1) * this.gap, z: this.mid.z }; }
  render({ Q, held, up, lift, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    const { n, C, high, o, kit, tone } = this, beat = .5 + .5 * Math.sin(t * 7), done = Q.phase === 'bitti', count = Array(8).fill(0); let all = 0;
    const put = (c, pil, x, y, z, k = 1, glow = 0, rx = 0, ry = 0) => { if (all >= MAX) return; o.position.set(x, y + high * k / 2, z); o.rotation.set(rx, ry, 0); o.scale.setScalar(Math.max(.001, k)); o.updateMatrix(); kit.setMatrixAt(all, o.matrix); tone.copy(TINT[c]).lerp(WHITE, glow); kit.setColorAt(all++, tone); const f = pil ? 7 : c; o.translateY((high / 2 + .012) * k); o.updateMatrix(); this.faces[f].setMatrixAt(count[f]++, o.matrix); };
    Q.B.forEach((v, i) => {
      if (!v) return; const p = this.cell(i), age = Q.born[i], r = i / n | 0, c = i % n; let y = -.05, g = Q.will?.has(i) ? .35 + .25 * beat : 0; if (age < .35) y += Math.abs(Math.cos(age / .35 * Math.PI * 1.5)) * (1 - age / .35) * .9; if (Q.L.pils && Q.t < 1.3 && !Q.lines && !done && age > 5) { const u = clamp((Q.t - (r + c) * .045) / .35, 0, 1); if (!u) return; y += (1 - u) ** 2 * 7; } if (Q.phase === 'son') g = 0;
      if (done) y += Math.max(0, Math.sin((Q.t - (r + c) * .07) * 6)) * .5; put(v - 1, Q.pil.has(i), p.x, y, p.z, Q.phase === 'son' ? 1 - .04 * clamp(Q.t * 2, 0, 1) : 1, g);
    });
    // Dolan sıranın blokları zıplar, döner ve küçülerek kalkar; piller robota uçar.
    for (const f of Q.fly) { const p = this.cell(f.i), u = clamp(f.t / .8, 0, 1), e = u * u; if (f.t < 0) { put(f.c, f.pil, p.x, -.05, p.z, 1, .5); continue; } const b = this.home, go = f.pil && this.bot.root.visible; put(f.c, f.pil, go ? p.x + (b.x - p.x) * e : p.x, Math.sin(u * Math.PI * (go ? 1 : .62)) * (go ? 4 : 2.6), go ? p.z + (b.z - p.z) * e : p.z, go ? 1 - e * .6 : 1 - u ** 3, .45 * (1 - u), go ? 0 : u * 3, u * 2.4); }
    // Parçalar: tepside küçük durur, tutulunca büyür ve havaya kalkar.
    for (const m of Q.hand) {
      if (m.gone) { this.size3.delete(m); continue; } const on = m === held && up, h = this.tray3(m.slot), small = Math.min(this.gap * .92 / Math.max(3, m.w, m.h) / C, .8), s = this.size3.get(m) || { k: .01, y: 0 }, f = 1 - Math.exp(-dt * 15), tip = Q.tip?.m === m; s.k += ((on ? 1 : m === held ? small * 1.18 : small) - s.k) * f; s.y += ((on ? high * 1.5 : m === held ? 1 : 0) - s.y) * f; this.size3.set(m, s);
      const far = Math.hypot(m.x - m.hx, m.y - m.hy) > 2, p = far ? this.aim(m.x, m.y - (on ? lift : 0), high * .5 + s.y) : h, y = (far ? 0 : -.18) + s.y; for (const [r, c] of m.cells) put(m.c, false, p.x + (c - (m.w - 1) / 2) * C * s.k, y, p.z + (r - (m.h - 1) / 2) * C * s.k, s.k, tip ? .4 * beat : m === held && !on ? .12 + .3 * beat : 0);
    } for (const m of this.size3.keys()) if (!Q.hand.includes(m)) this.size3.delete(m);
    kit.count = all; kit.instanceMatrix.needsUpdate = true; if (kit.instanceColor) kit.instanceColor.needsUpdate = true; this.faces.forEach((f, i) => { f.count = count[i]; f.instanceMatrix.needsUpdate = true; });
    const G = this.ghost, at = !done && (Q.over_?.at || Q.tip?.at || Q.fits) || [], soft = !Q.over_ && !Q.tip; G.count = at.length; G.material.color.set(Q.tip && !Q.over_ ? '#ffe200' : '#4dff7c'); G.material.opacity = Q.over_ ? .85 : soft ? .28 + .22 * beat : .5 + .4 * beat; at.forEach((i, k) => { const p = this.cell(i); o.position.set(p.x, .01, p.z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); G.setMatrixAt(k, o.matrix); }); G.instanceMatrix.needsUpdate = true;
    this.spots.forEach(m => { m.visible = false; }); this.bob(Q, held, t, done); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Maskot parçaya bakar, sıra dolunca sevinir, yer açarken kollarını uzatır.
  bob(Q, held, t, done) {
    if (!this.bot.root.visible) return; const { x, z, s } = this.home, joy = done || Q.won < 1.3, help = Q.phase === 'yer', sad = Q.phase === 'son', d = this.wide ? -.5 : 0, jump = joy ? Math.abs(Math.sin(t * 6)) * .6 : 0;
    this.bot.set(pose({ x, y: 1.42 * s - .85 + Math.sin(t * 2.2) * .06 + jump, z, s, yaw: d, pitch: help ? -.12 : -.3, roll: 0, hy: Math.sin(t * .7) * .08 + d * .25, hp: .24, hr: held ? .10 : 0, face: joy ? 'sevinc' : sad ? 'uzgun' : help ? 'saskin' : held ? 'dusun' : 'mutlu', look: [this.wide ? -.5 : 0, -.5], R: joy ? [-.75, .55, .3] : help ? [-.45, -.1, .75] : [-.62, -.55, .42], L: joy ? [.75, .55, .3] : help ? [.45, -.1, .75] : held ? [.30, -.02, .62] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { super.sleep(); this.size3.clear(); }
}
