// Benekli Kanatlar'nun üç boyutlu masası: çimen örtü, fildişi taşların üstünde kabarık, parlak uğur böcekleri, karşıda minik robotlar.
// Masa, robotlar ve kamera Bulut Destesi'nden gelir (cirrus3d.js). Kurallar ve ekran yerleri ladybug.js'te kalır.
import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Sky } from './cirrus3d.js';
import { paint } from './snake3d.js';
import { coat, drawLeaf, shell } from './ladybug.js';
import { ends } from './ladybug-rules.js';
const FLAT = -Math.PI / 2, THICK = .26, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), frac = v => v - Math.floor(v), noise = i => frac(Math.sin(i * 91.7 + 3.1) * 43758.5);
export async function open() { await document.fonts.load('800 40px Rubik').catch(() => {}); return new Lawn(); }
const bare = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; }, melt = L => mergeGeometries(L.map(bare));

export class Lawn extends Sky {
  board() {
    super.board(); this.cirrus = false; this.ladybug = true; this.cloth.map = paint(1024, 1024, x => {
      const g = x.createRadialGradient(512, 460, 60, 512, 512, 760); g.addColorStop(0, '#5fae45'); g.addColorStop(1, '#2c7433'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); x.lineCap = 'round';
      for (let i = 0; i < 15000; i++) { const X = noise(i) * 1024, Y = noise(i + .37) * 1024, a = -1.57 + (noise(i + .71) - .5) * 1.5, l = 9 + noise(i + .13) * 15; x.strokeStyle = ['#7ccb55', '#3f9438', '#2f7f35', '#94da68', '#58ab42'][i % 5]; x.globalAlpha = .55; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
      x.globalAlpha = .85; for (let i = 0; i < 20; i++) { const X = noise(i + 900) * 1024, Y = noise(i + 950) * 1024, r = 7 + noise(i + 990) * 5; x.fillStyle = '#fff'; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; x.beginPath(); x.ellipse(X + Math.cos(a) * r, Y + Math.sin(a) * r, r * .62, r * .28, a, 0, 7); x.fill(); } x.fillStyle = '#ffc928'; x.beginPath(); x.arc(X, Y, r * .46, 0, 7); x.fill(); } x.globalAlpha = 1;
    });
  }
  men() {
    super.men(); this.tiles = new Map(); const gloss = o => new MeshPhysicalMaterial({ roughness: .28, clearcoat: .9, clearcoatRoughness: .12, envMapIntensity: .55, ...o }), ball = (r, X, y, z, a = 1, b = 1, c = 1) => new SphereGeometry(r, 16, 10).scale(a, b, c).translate(X, y, z);
    this.slab = new RoundedBoxGeometry(1.94, THICK, .94, 4, .09); this.ivory = gloss({ color: '#fff3d8', roughness: .4 }); this.leafy = gloss({ roughness: .5, clearcoat: .5, map: paint(512, 256, x => { x.fillStyle = '#4fae45'; x.fillRect(0, 0, 512, 256); drawLeaf(x, 256, 128, 190); }) }); this.under = new PlaneGeometry(1.8, .8).rotateX(-FLAT).translate(0, -THICK / 2 - .003, 0); this.seam = new PlaneGeometry(.045, .66).rotateX(FLAT).translate(0, THICK / 2 + .004, 0);
    // Kabuk: yarım küre, deseni yukarıdan düşer; başı +x yönündedir.
    const dome = new SphereGeometry(.31, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .78, 1), p = dome.attributes.position, u = dome.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / .62 + .5, .5 - p.getZ(i) / .62); this.domes = [-1, 1].map(s => { const g = dome.clone(); if (s < 0) g.rotateY(Math.PI); return g.translate(s * .47, THICK / 2, 0); });
    this.coats = Array.from({ length: 7 }, (_, n) => { const m = gloss({ map: paint(256, 256, x => { x.translate(128, 128); x.scale(1.03, 1.03); shell(x, n, 127); }), roughness: .18 }); m.map.anisotropy = 8; return m; });
    const bug = [ball(.15, .29, .07, 0, .9, .95, 1.05), ...[-1, 1].flatMap(s => [...[-.16, .01, .17].map(q => new CylinderGeometry(.018, .018, .16, 6).rotateX(Math.PI / 2 - .25 * s).translate(q, .035, s * .345)), new CylinderGeometry(.011, .011, .13, 6).rotateZ(-.9).rotateY(-s * .5).translate(.43, .15, s * .08), ball(.024, .485, .19, s * .11)])], gaze = [-1, 1].map(s => ball(.052, .375, .125, s * .075)), both = L => melt(L.flatMap(g => [g.clone().translate(.47, THICK / 2, 0), g.clone().translate(.47, 0, 0).rotateY(Math.PI).translate(0, THICK / 2, 0)]));
    this.dark = both(bug); this.white = both(gaze); this.ink = gloss({ color: '#17121f', roughness: .22 }); this.snow = gloss({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .2 }); this.line = new MeshStandardMaterial({ color: '#c9ad78', roughness: .8 });
    const aura = paint(256, 160, x => { x.shadowColor = '#fff'; x.shadowBlur = 16; x.strokeStyle = '#fff'; x.lineWidth = 11; for (let i = 0; i < 2; i++) { x.beginPath(); x.roundRect(22, 22, 212, 116, 24); x.stroke(); } }); this.auras = Array.from({ length: 16 }, () => { const m = new Mesh(new PlaneGeometry(2.36, 1.42).rotateX(FLAT), new MeshBasicMaterial({ map: aura, transparent: true, depthWrite: false, toneMapped: false })); m.visible = false; m.renderOrder = 2; this.s.add(m); return m; });
    this.ghosts = [0, 1].map(() => { const m = new Mesh(this.slab, new MeshStandardMaterial({ color: '#ffe14d', emissive: '#ffb800', emissiveIntensity: .5, transparent: true, opacity: .5, depthWrite: false })); m.visible = false; this.s.add(m); return m; });
  }
  tile(t) {
    let o = this.tiles.get(t); if (o) return o; o = new Group(); const [a, b] = ends(t), add = (g, m, to = o) => { const q = new Mesh(g, m); q.castShadow = q.receiveShadow = true; to.add(q); return q; }; o.base = add(this.slab, this.ivory.clone()); add(this.under, this.leafy).castShadow = false; o.bugs = new Group(); o.add(o.bugs); add(this.seam, this.line, o.bugs).castShadow = false; add(this.domes[0], this.coats[a], o.bugs); add(this.domes[1], this.coats[b], o.bugs); add(this.dark, this.ink, o.bugs); add(this.white, this.snow, o.bugs).castShadow = false; o.rotation.order = 'YXZ'; this.s.add(o); this.tiles.set(t, o); return o;
  }
  render({ Q, P, W, H, tip, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; }
    const A = P.area, l = Math.min(A.x, P.hand.x - P.hand.w / 2), r = Math.max(A.x + A.w, P.hand.x + P.hand.w / 2); this.place(P.high ? P : { ...P, hand: { ...P.hand, x: (l + r) / 2, w: r - l } }, W, H); this.size(W, H); this.P = P; const { S } = Q, beat = .5 + .5 * Math.sin(t * 7), f = 1 - Math.exp(-dt * 13), end = Q.phase === 'son'; let n = 0;
    if (this.Q !== Q) { this.Q = Q; this.live.clear(); for (const o of this.tiles.values()) o.visible = false; }
    const put = (o, q, y, u) => { this.lay(o, q, y); const k = o.scale.x * u / P.hu; o.scale.setScalar(k); return k; }, order = new Map(S.chain.map((c, i) => [c.t, i]));
    for (const m of Q.all.values()) {
      const far = Math.hypot(m.x - m.hx, m.y - m.hy) / P.w, wait = Q.phase === 'dagit' && m.wait && Q.t < m.wait, show = !(m.deep > 7) || far > .15; if (!show && !this.tiles.has(m.t)) continue; const o = this.tile(m.t), was = this.live.get(m) || { a: Math.PI, y: 0 }; this.live.set(m, was); o.visible = show; if (!show) continue;
      const on = Q.held === m.t, lit = on || m.can && Q.over === m.t || tip === m.t, goal = m.up && !wait ? 0 : Math.PI; was.a += (goal - was.a) * f; was.y += ((lit ? .12 : 0) + Math.min(1.2, far * .8) - was.y) * f; const at = order.get(m.t), hop = end && at !== undefined ? Math.max(0, Math.sin(Q.end * 7 - at * .5)) * .45 * +(Q.end * 7 > at * .5) : 0, u = m.u / P.hu;
      put(o, { x: m.x + (m.no < .4 ? Math.sin(m.no * 45) * m.u * .1 : 0), y: m.y }, (THICK / 2 + .01 + (m.at === 'stock' ? Math.max(0, 7 - m.deep) * THICK * .9 : 0)) * u + was.y + hop + Math.abs(Math.sin(was.a)) * .5 * u, m.u); o.rotation.y = -m.a; o.rotation.x = was.a; o.bugs.visible = was.a < 1.7;
      const c = o.base.material.color, v = m.at === 0 && Q.phase === 'oyna' && !S.turn && !m.can ? .5 : 1; c.setRGB(c.r + (v - c.r) * f, c.g + (v * .9 - c.g) * f, c.b + (v * .69 - c.b) * f);
      if ((lit || m.can) && !end && n < this.auras.length) { const q = this.auras[n++]; q.visible = true; put(q, m, .02, m.u); q.rotation.y = -m.a; q.material.color.set(lit ? '#ffe14d' : '#4dff8e'); q.material.opacity = lit ? .7 + .3 * beat : .75; }
    }
    for (; n < this.auras.length; n++) this.auras[n].visible = false;
    this.ghosts.forEach((o, i) => { const g = Q.ghost?.[i]; o.visible = !!g; if (!g) return; const on = Q.over === g.i || Q.pad === g.i; put(o, g, .16 + .08 * beat, g.u); o.rotation.y = -g.a; o.material.opacity = on ? .8 : .42 + .15 * beat; });
    this.ring.visible = this.pick.visible = false;
    this.pals.forEach((o, i) => { if (!o.g.visible) return; const w = i + 1, on = S.turn === w && !end, win = end && S.won === w, few = S.hands[w].length === 1, hop = win ? Math.abs(Math.sin(t * 6 + i)) * .4 : on ? Math.abs(Math.sin(t * 4)) * .1 : 0; o.tone.material.color.set(coat(w)); o.g.position.set(o.p.x, .02 + hop * o.k, o.p.z); o.g.scale.setScalar(o.k); o.g.rotation.set(-.92, clamp(-o.p.x * .03, -.25, .25) + .1 * Math.sin(t * .8 + i * 2), win ? .12 * Math.sin(t * 7) : 0); o.grin.visible = win || few; o.eyes.visible = !o.grin.visible; });
    this.mascot(Q, null, t, end && Q.joy > 0); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
