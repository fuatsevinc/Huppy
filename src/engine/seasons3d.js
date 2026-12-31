// Mevsim Merdiveni'nin üç boyutlu sahnesi: bahçe masasında ahşap kenarlı çuha, dönerek açılan parlak kartlar ve maskot.
// Masa, ışık ve maskot Robot yapbozu'ndan gelir (jigsaw3d.js). Kurallar seasons.js'te kalır; ground() kartın ekrandaki yerini masaya çevirir.
import { ExtrudeGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Path, PlaneGeometry, Shape, ShapeGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Puzzle } from './jigsaw3d.js';
import { wood } from './chess3d.js';
import { paint } from './snake3d.js';
import { RATIO, cardBack, cardFace, season } from './seasons.js';
const CW = 2, CH = CW * RATIO, THIN = .036, PITCH = 1.3, FLAT = -Math.PI / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export async function open() { await document.fonts.load('800 40px Rubik').catch(() => {}); return new Deck(); }
const card = (w, h, r, S = Shape) => { const s = new S(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
// Yüzün doku noktaları kartın köşelerine oturur.
const sheet = up => { const g = new ShapeGeometry(card(CW, CH, CW * .1), 6), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CH + .5); if (!up) g.rotateY(Math.PI); return g.rotateX(FLAT).translate(0, (up ? 1 : -1) * (THIN / 2 + .002), 0); };

export class Deck extends Puzzle {
  board() {
    const rim = this.rim = new MeshPhysicalMaterial({ map: paint(1024, 64, x => wood(x, 0, 0, 1024, 64, ['#6a3d20', '#2c1609', '#99683c'], 9)), roughness: .4, clearcoat: .6, clearcoatRoughness: .25, transparent: true });
    const map = paint(1024, 1024, x => { const g = x.createRadialGradient(512, 420, 80, 512, 512, 760); g.addColorStop(0, '#2c9c84'); g.addColorStop(1, '#135247'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 16000; i++) { const v = Math.sin(i * 91.7) * 43758.5, u = Math.sin(i * 47.3) * 9631.7; x.fillStyle = i % 2 ? '#ffffff0b' : '#0000000d'; x.fillRect((v - Math.floor(v)) * 1024, (u - Math.floor(u)) * 1024, 2, 3); } });
    this.cloth = new MeshStandardMaterial({ map, roughness: .95, envMapIntensity: .3, transparent: true }); const add = m => { const o = new Mesh(new PlaneGeometry(1, 1), m); o.castShadow = o.receiveShadow = true; this.s.add(o); return o; }; this.tray = add(rim); this.mat = add(this.cloth); this.mat.castShadow = false;
  }
  men() {
    this.live = new Map(); this.cards = new Map(); this.faces = new Map(); this.geo = { up: sheet(true), down: sheet(false), side: new ExtrudeGeometry(card(CW, CH, CW * .1), { depth: THIN, bevelEnabled: false, curveSegments: 6 }).rotateX(FLAT).translate(0, -THIN / 2, 0) };
    const gloss = o => new MeshPhysicalMaterial({ roughness: .55, clearcoat: .22, clearcoatRoughness: .35, envMapIntensity: .25, ...o }); this.gloss = gloss; this.back = gloss({ map: paint(256, 256 * RATIO | 0, x => cardBack(x, 256)) }); this.back.map.anisotropy = 8; this.edge = new MeshStandardMaterial({ color: '#f3ead6', roughness: .8 });
    const ring = card(CW * 1.12, CH * 1.09, CW * .15); ring.holes.push(card(CW * .98, CH * .985, CW * .09, Path)); this.ring = new Mesh(new ShapeGeometry(ring, 6).rotateX(FLAT), new MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); this.ring.renderOrder = 5; this.pick = new Mesh(this.ring.geometry, this.ring.material.clone()); this.pick.renderOrder = 6; this.s.add(this.ring, this.pick);
    this.slots = Array.from({ length: 14 }, (_, i) => { const m = new Mesh(this.geo.up, new MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(256, 256 * RATIO | 0, x => { const h = 256 * RATIO; x.fillStyle = 'rgba(4,34,28,.42)'; x.beginPath(); x.roundRect(4, 4, 248, h - 8, 26); x.fill(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 6; x.setLineDash([22, 14]); x.stroke(); if (i < 4) { x.setLineDash([]); x.globalAlpha = .8; season(x, i, 128, h / 2, 70); } }) })); m.renderOrder = 1; m.visible = false; this.s.add(m); return m; });
  }
  face(c, top) { const k = c + '.' + top; if (!this.faces.has(k)) { const m = this.gloss({ map: paint(256, 256 * RATIO | 0, x => cardFace(x, c, 256, top)) }); m.map.anisotropy = 8; m.emissive.set('#000'); this.faces.set(k, m); } return this.faces.get(k); }
  body(c, top) {
    let o = this.cards.get(c); if (!o) { o = new Mesh(this.geo.side, this.edge); o.castShadow = o.receiveShadow = true; o.add(new Mesh(this.geo.up, this.back), new Mesh(this.geo.down, this.back)); for (const q of o.children) q.receiveShadow = true; o.rotation.order = 'YXZ'; this.s.add(o); this.cards.set(c, o); } o.children[0].material = this.face(c, top); return o;
  }
  // Kamera: masanın üstünde bir kart genişliği, düz çizimdeki kart enine eşittir.
  seat(P, W, H, cam) {
    const key = [W, H, P.w | 0, P.cols.length, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; this.wide = P.wide; const c = this.cam, f = H / 2 / Math.tan(c.fov * Math.PI / 360), d = f * CW / P.w; this.f = f; c.aspect = W / H; c.clearViewOffset(); c.near = Math.max(1, d * .4); c.far = d * 2.4; c.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); c.rotation.set(-PITCH, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.top.visible = !cam;
    const xs = [...P.cols, ...P.home, ...(P.L.deck ? [P.deck, P.open] : [])].map(q => q.x), l = Math.min(...xs) - P.w * .68, r = Math.max(...xs) + P.w * .68, y0 = Math.min(P.cols[0].y, P.home[0].y) - P.h * .57, y1 = P.end + P.h * .06, a = this.ground({ x: l, y: y1 }, 0), b = this.ground({ x: r, y: y0 }, 0), k = this.ground({ x: r, y: y1 }, 0), X = (a.x + Math.max(b.x, k.x)) / 2, Z = (a.z + b.z) / 2, w = Math.max(b.x, k.x) - a.x, h = a.z - b.z;
    for (const [o, e, t, y] of [[this.tray, .5, .5, -.30], [this.mat, 0, .1, -.06]]) { o.geometry.dispose(); o.geometry = new RoundedBoxGeometry(w + e, t, h + e, 4, e ? .2 : .045); o.position.set(X, y, Z); } this.cloth.opacity = cam ? .55 : 1; this.rim.opacity = cam ? .75 : 1; for (const m of [this.cloth, this.rim]) { m.transparent = cam; m.needsUpdate = true; }
    const spots = [...P.home, ...P.cols, ...(P.L.deck ? [P.deck, P.open] : [])]; this.slots.forEach((m, i) => { m.visible = !!spots[i]; if (spots[i]) this.lay(m, spots[i], .004); }); const u = P.bot && this.ground(P.bot, 0); this.bot.root.visible = !!u; if (u) this.home = { ...u, s: P.bot.s / P.w * .8 };
  }
  // Nesneyi ekran noktasına, y yüksekliğinde koyar; uzak kart küçülmesin diye boyunu düzeltir.
  lay(o, q, y) { const p = this.ground(q, y), c = this.cam.position, far = (c.y - y) * Math.sin(PITCH) + (c.z - p.z) * Math.cos(PITCH), k = this.P.w / CW * far / this.f; o.position.set(p.x, y, p.z); o.scale.set(k, 1, k / Math.sin(PITCH)); }
  see(q, y = 0) { const p = this.ground(q, y), v = new Vector3(p.x, y, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  render({ Q, P, held, tail, up, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H); const top = Q.L.top, beat = .5 + .5 * Math.sin(t * 7), f = 1 - Math.exp(-dt * 15), son = Q.phase === 'son';
    if (this.Q !== Q) { this.Q = Q; this.live.clear(); for (const [c, o] of this.cards) o.visible = Q.all.has(c); }
    for (const m of Q.all.values()) {
      const o = this.body(m.c, top), dealt = Q.phase !== 'dagit' || Q.t > m.wait, was = this.live.get(m) || { a: Math.PI, y: 0 }, on = tail.has(m), far = Math.hypot(m.x - m.hx, m.y - m.hy) / P.w, a = m.up && dealt ? 0 : Math.PI; this.live.set(m, was);
      o.visible = m.pile !== 'home' || m.c % 13 + 3 > Q.S.home[m.c / 13 | 0] || far > .1; was.a += (a - was.a) * (1 - Math.exp(-dt * 11)); const want = on ? up ? .85 : .3 : Math.min(1.1, far * .9); was.y += (want - was.y) * f; const turn = Math.sin(was.a) * CW * .52, hop = son && m.pile === 'home' ? Math.max(0, Math.sin(Q.t * 6 - (m.c / 13 | 0) * .8)) * .7 : 0, y = .025 + m.z * (m.pile === 'deck' ? .024 : THIN + .008) + was.y + turn + hop;
      this.lay(o, { x: m.x + (m.no < .4 ? Math.sin(m.no * 45) * P.w * .05 : 0), y: m.y }, y); o.rotation.z = was.a; if (on && up) o.rotation.y = clamp((m.hx - m.x) / this.W, -.5, .5) * .1; else o.rotation.y = 0;
      const e = o.children[0].material, tip = Q.tip?.card === m.c; if (on) { e.emissive.set('#18c45a'); e.emissiveIntensity = .22 + .2 * beat; } else if (tip) { e.emissive.set('#ffb000'); e.emissiveIntensity = .15 + .45 * beat; } else e.emissiveIntensity = 0;
    }
    const q = this.owner?.seasonsTo(Q, P), R = this.ring; R.visible = !!q && Q.phase === 'oyna'; if (R.visible) { this.lay(R, q, .7); R.material.color.set(Q.aim ? '#3ddc74' : '#ffd400'); R.material.opacity = Q.aim ? .9 : .45 + .55 * beat; }
    // Seçilen ya da ipucu verilen kartın çevresi.
    const n = held || Q.all.get(Q.tip?.card), O = this.pick; O.visible = !!n && Q.phase === 'oyna'; if (O.visible) { this.lay(O, n, .75 + (held && up ? .4 : 0)); O.material.color.set(held ? '#3ddc74' : '#ffd400'); O.material.opacity = .55 + .45 * beat; }
    this.mascot(Q, held, t, son); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
