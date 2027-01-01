// Eşini bul'un üç boyutlu sahnesi: bahçe masasında ahşap kenarlı çuha, dönerek açılan cilalı taş kartlar ve yanda maskot.
// Masa ve ışık Mevsim Merdiveni'nden gelir (seasons3d.js). Kurallar ekran noktalarıyla pairs.js'te kalır; her kart kendi ekran karesine konur, dokunma yerleri değişmez.
import { Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Shape, ShapeGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pose } from '../../tools/maskot/robot.js';
import { Deck } from './seasons3d.js';
import { paint } from './snake3d.js';
import { hasSprite, sprite } from './games.js';
const CW = 2, TH = .34, IN = 1.74, PITCH = 1.14, FLAT = -Math.PI / 2, TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
const RIMS = { bos: '#f4ead4', bak: '#ffc933', tamam: '#2fc65a', biz: '#1e7bff', o: '#ff3d5a' }, SOFT = ['#ffd9e6', '#d6ecff', '#dcf5d3', '#ffeec2', '#e6dcff', '#ccf3ee', '#ffe0cc'], INKS = ['#1e5fd8', '#d8335f', '#1b9a4b', '#8a3fd1', '#d8701b'];
export async function open() { await document.fonts.load('800 40px Rubik').catch(() => {}); return new Memo(); }

const plate = up => { const a = IN / 2, r = .2, s = new Shape(); s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); const g = new ShapeGeometry(s, 6), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / IN + .5, p.getY(i) / IN + .5); if (!up) g.rotateY(Math.PI); return g.rotateX(FLAT).translate(0, (up ? 1 : -1) * (TH / 2 + .004), 0); };
const star = (x, X, Y, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -TAU / 4 + i * TAU / 10, r = i % 2 ? R * .5 : R; x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.closePath(); };
function back(x) {
  const g = x.createRadialGradient(200, 150, 30, 256, 256, 380); g.addColorStop(0, '#9a63ff'); g.addColorStop(1, '#4a1fb8'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#ffffff1c'; x.lineWidth = 5; for (let i = -512; i < 1024; i += 46) for (const k of [1, -1]) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + k * 512, 512); x.stroke(); }
  const gold = x.createLinearGradient(0, 0, 512, 512); gold.addColorStop(0, '#fff0a8'); gold.addColorStop(.5, '#f2b21c'); gold.addColorStop(1, '#ffe07a'); x.strokeStyle = gold; x.lineWidth = 12; x.beginPath(); x.roundRect(34, 34, 444, 444, 46); x.stroke(); x.lineWidth = 4; x.beginPath(); x.roundRect(54, 54, 404, 404, 34); x.stroke();
  x.fillStyle = '#3b1697'; x.beginPath(); x.arc(256, 256, 138, 0, TAU); x.fill(); x.lineWidth = 9; x.stroke(); x.fillStyle = gold; x.lineJoin = 'round'; star(x, 256, 262, 104); x.fill(); x.lineWidth = 22; x.stroke(); for (const [a, b] of [[100, 100], [412, 100], [100, 412], [412, 412]]) { star(x, a, b, 15); x.fill(); }
}
function face(x, { k, form }) {
  const n = typeof k === 'number' ? k : [...k].reduce((s, c) => s * 31 + c.charCodeAt(0) >>> 0, 7), g = x.createRadialGradient(256, 230, 40, 256, 256, 330); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#f6ead0'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.fillStyle = SOFT[n % SOFT.length]; x.beginPath(); x.roundRect(28, 28, 456, 456, 60); x.fill();
  // Resmin kendi gölgesi kartın üstünde duruyormuş gibi gösterir.
  const put = (name, X, Y, s) => { x.save(); x.shadowColor = '#3a230a80'; x.shadowBlur = s * .07; x.shadowOffsetX = s * .025; x.shadowOffsetY = s * .05; x.drawImage(sprite(name), X - s / 2, Y - s / 2, s, s); x.restore(); };
  if (form === 'rakam') { x.font = '800 360px Rubik,system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#0002'; x.fillText(k, 262, 290); x.fillStyle = INKS[n % INKS.length]; x.fillText(k, 256, 280); }
  else if (form === 'nesne') { const w = k < 2 ? 1 : k < 5 ? 2 : 3, h = Math.ceil(k / w), q = 440 / Math.max(w, h, 1.5); for (let i = 0; i < k; i++) { const r = i / w | 0, m = Math.min(w, k - r * w); put('elma', 256 + (i % w - (m - 1) / 2) * q, 256 + (r - (h - 1) / 2) * q, q * .98); } }
  else put(k, 256, 252, 430);
}

export class Memo extends Deck {
  men() {
    this.memo = true; this.geo = { body: new RoundedBoxGeometry(CW, TH, CW, 5, .13), up: plate(true), down: plate(false) }; const gloss = o => new MeshPhysicalMaterial({ roughness: .3, clearcoat: .8, clearcoatRoughness: .14, envMapIntensity: .55, ...o }); this.gloss = gloss;
    this.rims = Object.fromEntries(Object.entries(RIMS).map(([k, c]) => [k, gloss({ color: c, emissive: c, emissiveIntensity: k === 'bos' ? 0 : .25 })])); this.back = gloss({ map: paint(512, 512, back) }); this.back.map.anisotropy = 8; this.wait = new MeshStandardMaterial({ color: '#f6ead0', roughness: .8 }); this.faces = new Map();
    this.tiles = Array.from({ length: 24 }, () => { const o = new Mesh(this.geo.body, this.rims.bos); o.castShadow = o.receiveShadow = true; o.add(new Mesh(this.geo.up, this.wait), new Mesh(this.geo.down, this.back)); for (const q of o.children) q.receiveShadow = true; o.visible = false; this.s.add(o); return o; }); this.live = [];
  }
  // Resim inmeden yüz boyanmaz; inince bir kez boyanır.
  face(c) { const key = c.k + '.' + (c.form || ''), need = c.form === 'rakam' ? null : c.form ? 'elma' : c.k; if (need && !hasSprite(need)) { sprite(need); return this.wait; } if (!this.faces.has(key)) { const m = this.gloss({ map: paint(512, 512, x => face(x, c)) }); m.map.anisotropy = 8; this.faces.set(key, m); } return this.faces.get(key); }
  // Kamera: çuhanın üstünde bir kart eni, pairs.js'teki kart enine eşittir.
  seat(P, W, H, cam) {
    const key = [W, H, P.s, P.at.length, cam].join(); if (key === this.key) return; this.key = key; this.W = W; this.H = H; this.P = P; const c = this.cam, f = this.f = H / 2 / Math.tan(c.fov * Math.PI / 360), w = this.w = P.s * .9, d = f * CW / w; c.aspect = W / H; c.clearViewOffset(); c.near = Math.max(1, d * .3); c.far = d * 3.4; c.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); c.rotation.set(-PITCH, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.top.visible = !cam;
    const X = P.at.map(q => q.x), Y = P.at.map(q => q.y), m = P.s * .58, l = Math.min(...X) - m, r = Math.max(...X) + m, a = this.ground({ x: l, y: Math.max(...Y) + m }, 0), k = this.ground({ x: r, y: Math.max(...Y) + m }, 0), b = this.ground({ x: r, y: Math.min(...Y) - m }, 0), e = this.ground({ x: l, y: Math.min(...Y) - m }, 0), x0 = Math.min(a.x, e.x), x1 = Math.max(k.x, b.x), ww = x1 - x0, hh = a.z - b.z;
    for (const [o, u, t, y] of [[this.tray, .5, .6, -.34], [this.mat, 0, .1, -.06]]) { o.geometry.dispose(); o.geometry = new RoundedBoxGeometry(ww + u, t, hh + u, 4, u ? .22 : .045); o.position.set((x0 + x1) / 2, y, (a.z + b.z) / 2); } this.cloth.opacity = cam ? .55 : 1; this.rim.opacity = cam ? .75 : 1; for (const q of [this.cloth, this.rim]) { q.transparent = cam; q.needsUpdate = true; }
    const g = this.ground(P.bot, -.9); this.home = { ...g, s: P.bot.s / w * .8 * this.far(g, -.9) };
  }
  far(p, y) { const c = this.cam.position; return ((c.y - y) * Math.sin(PITCH) + (c.z - p.z) * Math.cos(PITCH)) * this.w / CW / this.f; }
  lay(o, q, y) { const p = this.ground(q, y), k = this.far(p, y); o.position.set(p.x, y, p.z); o.scale.setScalar(k); }
  see(q, y = 0) { const p = this.ground(q, y), v = new Vector3(p.x, y, p.z).project(this.cam); return { x: (v.x * .5 + .5) * this.W, y: (.5 - v.y * .5) * this.H }; }
  render({ Q, duel, bot, t, dt }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(this.W, this.H);
    if (this.Q !== Q) { this.Q = Q; this.born = t; this.live = Q.cards.map(c => ({ y: 0, won: c.won ? 9 : 0 })); this.sad = 0; this.joy = 0; this.was = { miss: Q.miss, found: Q.found }; }
    if (Q.miss > this.was.miss) this.sad = 1; if (Q.found > this.was.found) this.joy = 1.3; this.was = { miss: Q.miss, found: Q.found }; this.sad = Math.max(0, this.sad - dt); this.joy = Math.max(0, this.joy - dt);
    const n = Q.cards.length, age = t - this.born, f = 1 - Math.exp(-dt * 14); this.tiles.forEach((o, i) => {
      const c = Q.cards[i]; o.visible = !!c; if (!c) return; const L = this.live[i], b = clamp((age - i / n * .5) / .4, 0, 1); if (c.won) L.won += dt; L.y += ((c.hold > .02 ? .32 : 0) - L.y) * f;
      // Açılan kart kenarından döner; eşini bulan iki kart havalanıp bir tur atar; masa bitince kartlar dalga gibi zıplar.
      const u = clamp(L.won / .7, 0, 1), a = (1 - ease(clamp(c.up, 0, 1))) * Math.PI + (c.won && u < 1 ? ease(u) * TAU : 0), fly = c.won && u < 1 ? Math.sin(u * Math.PI) * 1.1 : 0, wave = Q.end > 0 ? Math.max(0, Math.sin((1.8 - Q.end) * 8 - i * .45)) * .5 : 0;
      this.lay(o, this.P.at[i], TH / 2 + Math.abs(Math.sin(a)) * CW * .46 + L.y + fly + wave + (1 - b) ** 2 * 7); o.scale.multiplyScalar(b > 0 ? 1 : .001); o.rotation.z = a; o.children[0].material = this.face(c); o.material = this.rims[c.won ? duel ? c.won > 1 ? 'o' : 'biz' : 'tamam' : c.open || c.hold > .02 ? 'bak' : 'bos'];
    });
    this.mascot(Q, duel, bot, t); this.sway(t); this.r.render(this.s, this.cam); return this.r.domElement;
  }
  // Robota karşı oynarken sırası gelince kolunu masaya uzatır; öbür sürümlerde izler.
  mascot(Q, duel, bot, t) {
    const { x, z, s } = this.home, mine = bot && Q.turn === 1 && !Q.end, last = bot && Q.end > 0 && Q.wins[1] > Q.wins[0], joy = Q.end > 0 && !(bot && !last) || this.joy > 0 && (!bot || Q.turn === 1), sad = this.sad > 0 && !joy, jump = joy ? Math.abs(Math.sin(t * 6)) * .5 * s : 0, wide = this.W > this.H, reach = Q.open.length ? .75 : .5 + .2 * Math.sin(t * 5);
    this.bot.set(pose({ x, y: 1.42 * s - .9 + Math.sin(t * 2.2) * .06 * s + jump, z, s, yaw: wide ? .35 : .15, pitch: -.62, roll: 0, hy: Math.sin(t * .7) * .12 + (wide ? .2 : 0), hp: .2, hr: Q.open.length === 1 ? .12 : 0, face: joy ? 'sevinc' : sad ? 'saskin' : mine || Q.open.length === 1 ? 'dusun' : 'gulumse', look: [wide ? .5 : .2, -.5], R: joy ? [-.75, .55, .3] : [-.62, -.55, .42], L: joy ? [.75, .55, .3] : mine ? [.62, -.05, reach] : [.62, -.55, .42] }), t, { blink: t % 4.3 < .13 ? 1 : 0 });
  }
  sleep() { this.key = null; this.Q = null; }
}
