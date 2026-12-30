// Dama'nın üç boyutlu sahnesi: satrancın bahçe masasında ahşap tahta, vernikli yuvarlak taşlar ve maskot.
// Masa, ışık, yaprak gölgeleri ve maskot chess3d.js'ten gelir; burada yalnızca tahta ile taşlar değişir.
import { CircleGeometry, ExtrudeGeometry, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, RingGeometry, Shape, SphereGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden, MAPLE, RIM, WALNUT, wood } from './chess3d.js';
import { paint } from './snake3d.js';
const TAU = Math.PI * 2, B = 16, FLAT = -Math.PI / 2, HIGH = .46, MID = .3, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), side = v => v > 0 ? 0 : 1;
export async function open() { return new Disks(); }

// Taş: tırtıklı kenar, üstte iki oluk. Mavinin üstünde kakma halka, kırmızınınkinde yıldız vardır; dama iki katlıdır ve taç takar.
const plain = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
function disk(y) {
  const g = new LatheGeometry([[.001, 0], [.70, 0], [.76, .05], [.78, .10], [.78, .34], [.75, .42], [.69, HIGH], [.62, HIGH], [.59, HIGH - .06], [.55, HIGH - .06], [.52, HIGH - .01], [.001, HIGH - .01]].map(q => new Vector2(...q)), 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = p.getY(i), r = Math.hypot(p.getX(i), p.getZ(i)); if (r > .77 && h > .08 && h < .36) { const k = Math.round(Math.atan2(p.getZ(i), p.getX(i)) / TAU * 72) % 2 ? .965 : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
  g.computeVertexNormals(); return g.translate(0, y, 0);
}
const inlay = (shape, y) => new ExtrudeGeometry(shape, { depth: .03, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 2, curveSegments: 40 }).rotateX(FLAT).translate(0, y + HIGH - .02, 0);
function mark(w) { const s = new Shape(); if (w) { for (let i = 0; i < 10; i++) { const r = i % 2 ? .16 : .37, a = i * TAU / 10 + TAU / 4; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); } else { s.absarc(0, 0, .34, 0, TAU); const h = new Shape(); h.absarc(0, 0, .20, 0, TAU, true); s.holes.push(h); } return s; }
// Damanın tacı üstte yatar: yukarıdan bakınca ve küçük telefonda da seçilir.
function crown(y) {
  const s = new Shape(); s.moveTo(-.40, -.32); for (const p of [[-.50, .24], [-.22, .02], [0, .42], [.22, .02], [.50, .24], [.40, -.32]]) s.lineTo(...p); s.closePath();
  const top = new ExtrudeGeometry(s, { depth: .09, bevelEnabled: true, bevelThickness: .03, bevelSize: .035, bevelSegments: 3 }).rotateX(FLAT).translate(0, y - .02, 0), balls = [[-.50, .24], [0, .42], [.50, .24]].map(([a, b]) => new SphereGeometry(.085, 16, 12).translate(a, y + .09, -b)); return [top, ...balls, new LatheGeometry([[.60, 0], [.68, 0], [.68, .05], [.60, .05], [.60, 0]].map(q => new Vector2(...q)), 56).translate(0, y, 0)];
}
function shapes(w) { const make = (body, top) => mergeGeometries([mergeGeometries(body.map(plain)), mergeGeometries(top.map(plain))], true); return { 1: make([disk(0)], [inlay(mark(w), 0)]), 2: make([disk(0), disk(HIGH + .01)], crown(HIGH * 2)) }; }

export class Disks extends Garden {
  board() {
    const skin = new MeshPhysicalMaterial({ map: paint(512, 64, x => wood(x, 0, 0, 512, 64, RIM, 9)), roughness: .4, clearcoat: .6, clearcoatRoughness: .25 }), body = new Mesh(new RoundedBoxGeometry(18, .86, 18, 4, .16), skin); body.position.y = -.45; body.castShadow = body.receiveShadow = true;
    this.faceMat = new MeshPhysicalMaterial({ roughness: .42, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .75 }); const face = new Mesh(new PlaneGeometry(17.7, 17.7).rotateX(FLAT), this.faceMat); face.receiveShadow = true; this.s.add(body, face);
    const pool = (g, n, y) => Array.from({ length: n }, () => { const m = new Mesh(g, new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.position.y = y; m.visible = false; this.s.add(m); return m; }), flat = g => g.rotateX(FLAT);
    this.tiles = pool(flat(new PlaneGeometry(2, 2)), 3, .012); this.dots = pool(flat(new CircleGeometry(.36, 32)), 8, .03); this.dark = pool(flat(new RingGeometry(.34, .44, 32)), 8, .028); this.rings = pool(flat(new RingGeometry(.80, .97, 56)), 14, .03);
  }
  // Tahtanın yüzü sürüme göre boyanır: kolayda 6, öbürlerinde 8 kare.
  dress(n) {
    if (this.n === n) return; this.n = n; this.k = 8 / n; const N = 2048, w = N * B / 17.7, e = (N - w) / 2, u = w / n; this.faceMat.map?.dispose();
    this.faceMat.map = paint(N, N, x => { wood(x, 0, 0, N, N, RIM, 3); for (let i = 0; i < n * n; i++) { const c = i % n, r = i / n | 0; wood(x, e + c * u, e + r * u, u, u, (r + c) % 2 ? WALNUT : MAPLE, i * 17 + 2, (r + c) % 2 === 0); } x.strokeStyle = '#e0b56b'; x.lineWidth = 8; x.strokeRect(e - 5, e - 5, w + 10, w + 10); }); this.faceMat.map.anisotropy = 8; this.faceMat.needsUpdate = true;
    for (const o of [...this.tiles, ...this.rings]) o.scale.setScalar(this.k);
  }
  men() {
    this.kinds = [shapes(0), shapes(1)]; const coat = (c, seed) => new MeshPhysicalMaterial({ map: paint(256, 256, x => wood(x, 0, 0, 256, 256, c, seed, true)), roughness: .28, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .9 }), pale = c => new MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .8 }), gold = new MeshPhysicalMaterial({ color: '#ffb52a', metalness: .75, roughness: .22, clearcoat: .6, emissive: '#a85a00', emissiveIntensity: .35 });
    this.coats = [[coat(['#1f6fe6', '#0d3f9c', '#5aa2ff'], 4), pale('#cfe6ff')], [coat(['#dc2f42', '#8c1024', '#ff7a80'], 6), pale('#ffd9d2')]].map(([a, b]) => ({ 1: [a, b], 2: [a, gold] }));
    const pool = n => Array.from({ length: n }, () => { const m = new Mesh(this.kinds[0][1], this.coats[0][1]); m.castShadow = m.receiveShadow = true; m.visible = false; this.s.add(m); return m; }); this.pool = pool(28); this.fallen = pool(24);
  }
  seat(P, W, H, cam) { this.dress(P.n); this.build(P, W, H, cam); if (this.wide) this.home.s = Math.min(this.home.s, 1.7); }
  cell(i) { const { n } = this, C = B / n; return { x: (i % n - (n - 1) / 2) * C, z: ((i / n | 0) - (n - 1) / 2) * C }; }
  see(i, man = false) { return super.see(i, man ? MID * this.k : 0); }
  render({ Q, held, mine, moves, must, hint, duo, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    const { k } = this, beat = .5 + .5 * Math.sin(t * 7), over = Q.phase === 'bitti', pulse = 1 + .09 * Math.sin(t * 6), put = (m, i) => { const p = this.cell(i); m.position.x = p.x; m.position.z = p.z; };
    const paints = [Q.last && [Q.last.from, '#ffd23c', .30], Q.last && [Q.last.to, '#ffd23c', .42], held && [held.at, '#2fe06c', .5]]; this.tiles.forEach((m, i) => { const q = paints[i]; m.visible = !!q; if (!q) return; put(m, q[0]); m.material.color.set(q[1]); m.material.opacity = q[2]; });
    const go = held ? moves.filter(m => m.from === held.at) : []; this.dots.forEach((m, i) => { const q = go[i], e = this.dark[i]; m.visible = e.visible = !!q; if (!q) return; for (const o of [m, e]) { put(o, q.to); o.scale.setScalar(k * pulse); } m.material.color.set('#ffe14d'); e.material.color.set('#1c1430'); });
    // Oynayabilen taşların çevresi parlar; almak zorunluysa ya da ipucuysa halka sarıdır.
    const can = mine ? Q.men.filter(m => !m.fixed && m !== held) : []; this.rings.forEach((m, i) => { const q = can[i]; m.visible = !!q; if (!q) return; put(m, q.at); const tip = hint === q.at; m.material.color.set(tip || must ? '#ffe14d' : '#ffffff'); m.material.opacity = tip ? .5 + .5 * beat : must ? .95 : .72; m.scale.setScalar(k * (tip ? 1 + .07 * beat : 1)); });
    // Taşlar: tutulan havaya kalkar, giden ve atlayan taş yay çizer, alınan taş takla atarak çıkar.
    const all = [...Q.men.map(m => ({ m })), ...Q.gone.map(e => ({ e }))]; for (const m of this.lift.keys()) if (!Q.men.includes(m)) this.lift.delete(m);
    this.pool.forEach((o, i) => {
      const it = all[i]; o.visible = !!it; if (!it) return; const v = (it.m || it.e).v, w = side(v), kind = Math.abs(v); o.geometry = this.kinds[w][kind]; o.material = this.coats[w][kind]; o.scale.setScalar(k); o.rotation.set(0, 0, 0);
      if (it.e) { const u = it.e.t / .5, p = this.aim(it.e.x, it.e.y, MID * k); o.position.set(p.x - u * 1.6, Math.sin(u * Math.PI * .6) * 3, p.z); o.rotation.z = u * 3; o.scale.setScalar(Math.max(.01, k * (1 - u * u))); return; }
      const m = it.m, far = Math.hypot(m.x - m.hx, m.y - m.hy) / this.P.s, want = m === held ? 1.3 : Math.min(1.7, far * 1.5), was = this.lift.get(m) || 0, up = was + (want - was) * (1 - Math.exp(-dt * (want > was ? 18 : 12))); this.lift.set(m, up); const p = this.aim(m.x, m.y, MID * k + up), won = over && Q.won === w; o.position.set(p.x, up + (won ? Math.abs(Math.sin(t * 5 + m.at)) * .7 : 0), p.z); if (up > .05) o.rotation.z = clamp((m.hx - m.x) / this.P.s, -1, 1) * .14; if (kind === 2) o.rotation.y = Math.sin(t * .8) * .25;
    });
    // Alınan taşlar geniş ekranda tahtanın yanında dörder dörder üst üste durur.
    const men = this.n === 6 ? 6 : 12, left = this.wide ? [0, 1].flatMap(w => Array.from({ length: Math.max(0, men - Q.men.filter(m => side(m.v) === w).length - Q.gone.filter(e => side(e.v) === w).length) }, (_, n) => ({ w, n }))) : [];
    this.fallen.forEach((o, i) => { const q = left[i]; o.visible = !!q; if (!q) return; o.geometry = this.kinds[q.w][1]; o.material = this.coats[q.w][1]; const s = q.n >> 2, z = 7.4 - s * 1.75; o.position.set(-10.25 + Math.sin(q.n * 2.3) * .06, -.88 + (q.n % 4) * HIGH * .95, q.w ? z : -z); o.scale.setScalar(.95); o.rotation.set(0, q.n * 1.7, 0); });
    this.robot({ S: { turn: Q.turn ? -1 : 1 }, last: Q.last, busy: Q.busy, won: Q.won, check: !duo && Q.turn === 0 && Q.again < 1 }, duo, t, over); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
