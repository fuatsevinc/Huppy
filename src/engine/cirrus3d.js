// Bulut Destesi'nin üç boyutlu masası: gökyüzü desenli örtü, dönerek açılan parlak kartlar, karşıda oturan minik robotlar ve maskot.
// Masa, kart gövdesi ve kamera Mevsim Merdiveni'nden gelir (seasons3d.js). Kurallar ve ekran yerleri cirrus.js'te kalır.
import { CapsuleGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Deck } from './seasons3d.js';
import { paint } from './snake3d.js';
import { RATIO, coat, skyBack, skyFace } from './cirrus.js';
import { ally, code } from './cirrus-rules.js';
const CW = 2, PITCH = 1.3, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export async function open() { await document.fonts.load('800 40px Rubik').catch(() => {}); return new Sky(); }
const bare = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; }, melt = L => mergeGeometries(L.map(bare));

export class Sky extends Deck {
  board() {
    super.board(); this.cirrus = true; this.cards = false; this.cloth.map = paint(1024, 1024, x => { const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#2f7fd0'); g.addColorStop(1, '#6fc0ee'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 15; i++) { const X = i * 389 % 1024, Y = i * 211 % 1024, r = 46 + i * 53 % 60, b = x.createRadialGradient(X, Y, 0, X, Y, r * 2.2); x.fillStyle = '#ffffff'; x.globalAlpha = .10; for (const [a, c, q] of [[-.9, .2, .6], [-.3, -.2, .8], [.4, -.1, .75], [1, .22, .5]]) { x.beginPath(); x.arc(X + a * r, Y + c * r, q * r, 0, 7); x.fill(); } } x.globalAlpha = 1; for (let i = 0; i < 16000; i++) { const v = Math.sin(i * 91.7) * 43758.5, u = Math.sin(i * 47.3) * 9631.7; x.fillStyle = i % 2 ? '#ffffff12' : '#0000000d'; x.fillRect((v - Math.floor(v)) * 1024, (u - Math.floor(u)) * 1024, 2, 3); } });
  }
  men() {
    super.men(); for (const m of this.slots) m.visible = false; this.back.map = paint(256, 256 * RATIO | 0, x => skyBack(x, 256)); this.back.map.anisotropy = 8; this.glows = [this.ring, this.pick];
    // Minik robot: renkli gövde, beyaz baş, karanlık yüz, ışıyan gözler. Boyu yaklaşık 1,6.
    const lathe = p => new LatheGeometry(p.map(v => new Vector2(...v)).reverse(), 32), S = (r, X, y, z, a = 1, b = 1, c = 1) => new SphereGeometry(r, 24, 16).scale(a, b, c).translate(X, y, z), sheen = o => new MeshPhysicalMaterial({ roughness: .3, clearcoat: .9, clearcoatRoughness: .12, envMapIntensity: .6, ...o });
    const tone = melt([lathe([[.001, .68], [.18, .66], [.29, .54], [.33, .34], [.28, .12], [.001, .06]]), S(.08, 0, 1.56, 0), S(.105, -.45, .99, 0, .6, 1, 1), S(.105, .45, .99, 0, .6, 1, 1), new TorusGeometry(.2, .035, 10, 32).rotateX(Math.PI / 2).translate(0, .66, 0)]), pale = melt([new RoundedBoxGeometry(.88, .68, .64, 5, .25).translate(0, .99, 0), new CylinderGeometry(.022, .028, .2, 10).translate(0, 1.42, 0), ...[-1, 1].flatMap(k => [new CapsuleGeometry(.075, .2, 6, 14).rotateZ(k * .75).translate(k * .40, .42, .10), S(.095, k * .50, .33, .16)]), S(.12, 0, .40, .28, 1, 1, .5)]), dark = new RoundedBoxGeometry(.72, .46, .12, 5, .06).translate(0, .98, .295), eyes = melt([-1, 1].map(k => S(.075, k * .16, 1.01, .358, .85, 1.35, .3))), grin = melt([-1, 1].map(k => new TorusGeometry(.075, .026, 8, 18, Math.PI).translate(k * .16, .98, .362)));
    const white = sheen({ color: '#fbfdff' }), black = sheen({ color: '#10152c', roughness: .15 }), lamp = new MeshStandardMaterial({ color: '#4df0ff', emissive: '#22d8ff', emissiveIntensity: 1.3 }); this.pals = [0, 1, 2].map(() => { const g = new Group(), add = (q, m) => { const o = new Mesh(q, m); o.castShadow = true; g.add(o); return o; }, o = { g, tone: add(tone, sheen({})) }; add(pale, white); add(dark, black); o.eyes = add(eyes, lamp); o.grin = add(grin, lamp); this.s.add(g); return o; });
  }
  face(c) { const k = code(c); if (!this.faces.has(k)) { const m = this.gloss({ map: paint(320, 320 * RATIO | 0, x => skyFace(x, k, 320)) }); m.map.anisotropy = 8; m.emissive.set('#000'); this.faces.set(k, m); } return this.faces.get(k); }
  body(c) { this.cards ||= new Map(); return super.body(c); }
  // Kamera: masanın üstünde bir kart genişliği, düz çizimdeki kart enine eşittir.
  place(P, W, H) {
    const cam = P.cam, key = [W, H, P.w | 0, P.seats.length, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; this.wide = !P.high; const c = this.cam, f = H / 2 / Math.tan(c.fov * Math.PI / 360), d = f * CW / P.w; this.f = f; c.aspect = W / H; c.clearViewOffset(); c.near = Math.max(1, d * .4); c.far = d * 2.4; c.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); c.rotation.set(-PITCH, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.top.visible = !cam;
    const l = P.high ? W * .012 : P.hand.x - P.hand.w / 2 - P.w * .1, r = P.high ? W * .988 : Math.max(P.hand.x + P.hand.w / 2, P.seats.at(-1).x + P.k) + P.w * .1, y0 = P.seats[0].y + P.k * .30, y1 = P.hand.y + P.h * .60, a = this.ground({ x: l, y: y1 }, 0), b = this.ground({ x: r, y: y0 }, 0), k = this.ground({ x: r, y: y1 }, 0), X = (a.x + k.x) / 2, Z = (a.z + b.z) / 2, w = k.x - a.x, h = a.z - b.z;
    for (const [o, e, t, y] of [[this.tray, .4, .5, -.30], [this.mat, 0, .1, -.06]]) { o.geometry.dispose(); o.geometry = new RoundedBoxGeometry(w + e, t, h + e, 4, e ? .2 : .045); o.position.set(X, y, Z); } this.cloth.opacity = cam ? .5 : 1; this.rim.opacity = cam ? .75 : 1; for (const m of [this.cloth, this.rim]) { m.transparent = cam; m.needsUpdate = true; }
    const u = P.bot && this.ground(P.bot, 0); this.bot.root.visible = !!u && !cam; if (u) this.home = { ...u, s: P.bot.s / P.w * .72 };
    this.pals.forEach((o, i) => { const s = P.seats[i]; o.g.visible = !!s; if (!s) return; const p = this.ground({ x: s.x, y: s.y + s.k * .52 }, 0), q = this.ground({ x: s.x + s.k, y: s.y + s.k * .52 }, 0); o.k = (q.x - p.x) * .66; o.p = p; });
  }
  render({ Q, P, W, H, tip, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.place(P, W, H); this.size(W, H); const { S, L } = Q, beat = .5 + .5 * Math.sin(t * 7), f = 1 - Math.exp(-dt * 13), end = Q.phase === 'son'; this.P = P;
    if (this.Q !== Q) { this.Q = Q; this.live.clear(); if (this.cards) for (const o of this.cards.values()) o.visible = false; }
    for (const m of Q.all.values()) {
      const far = Math.hypot(m.x - m.hx, m.y - m.hy) / P.w, wait = Q.phase === 'dagit' && m.wait && Q.t < m.wait, show = !(m.deep > (m.at === 'deck' ? 9 : 5)) || far > .15; if (!show && !this.cards?.has(m.c)) continue; const o = this.body(m.c), was = this.live.get(m) || { a: Math.PI, y: 0, r: 0, k: 1 }; this.live.set(m, was); o.visible = show;
      const lit = m.can && (tip === m.c || Q.over === m.c), a = m.up && !wait ? 0 : Math.PI; was.a += (a - was.a) * f; was.y += ((lit ? .03 : 0) + Math.min(1.2, far * .7) - was.y) * f; was.r += (m.a - was.r) * f; was.k += (m.k * (lit ? 1.06 : 1) - was.k) * f; const turn = Math.abs(Math.sin(was.a)) * CW * .5 * was.k, z = m.at === 'deck' ? Math.min(m.z, 24) * .024 : m.at === 'pile' ? .02 * Math.min(m.z, 12) : .05 * m.z;
      this.lay(o, { x: m.x + (m.no < .4 ? Math.sin(m.no * 45) * P.w * .06 : 0), y: m.y }, .025 + z + was.y + turn); o.scale.x *= was.k; o.scale.z *= was.k; o.rotation.z = was.a; o.rotation.y = -was.r;
      // Sıra oyuncudayken oynanamayan kartlar koyulaşır.
      if (m.up && !(m.deep > 1)) { const c = o.children[0].material.color, v = m.at === 0 && Q.phase === 'oyna' && S.turn === 0 && !m.can ? .55 : 1; c.setScalar(c.r + (v - c.r) * f); }
    }
    // Oynanabilen seçili kartın ya da destenin çevresi.
    const R = this.ring, at = tip === 'deste' || Q.over === 'deste' ? { x: P.deck.x, y: P.deck.y } : typeof (Q.over ?? tip) === 'number' && Q.all.get(Q.over ?? tip)?.can ? Q.all.get(Q.over ?? tip) : null; this.pick.visible = false; R.visible = !!at && !end && Q.phase === 'oyna'; if (R.visible) { this.lay(R, at, 1.5); R.material.color.set('#ffe14d'); R.material.opacity = .5 + .5 * beat; }
    this.pals.forEach((o, i) => { if (!o.g.visible) return; const w = i + 1, on = S.turn === w && !end, win = end && S.won >= 0 && ally(L, w, S.won), few = S.hands[w].length === 1, hop = win ? Math.abs(Math.sin(t * 6 + i)) * .4 : on ? Math.abs(Math.sin(t * 4)) * .1 : 0; o.tone.material.color.set(coat(L, w)); o.g.position.set(o.p.x, .02 + hop * o.k, o.p.z); o.g.scale.setScalar(o.k); o.g.rotation.set(-.92, clamp(-o.p.x * .03, -.25, .25) + .1 * Math.sin(t * .8 + i * 2), win ? .12 * Math.sin(t * 7) : 0); o.grin.visible = win || few; o.eyes.visible = !o.grin.visible; o.eyes.scale.y = (t + i * .9) % 3.9 < .1 ? .97 : 1; });
    this.mascot(Q, null, t, end && Q.joy > 0); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
