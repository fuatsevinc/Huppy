// Üç boyutlu davul takımı: lakeli gövdeler, krom çemberler, tornalanmış ziller, ahşap çubuklar. Turnedeki robotlar stage3d.js sahnesinden gelir.
// Birim ekran pikselidir. Her parça kendi yerinde durur: başının ortası drumSet() noktasına, eni rx'e oturur; böylece görünen davul ile vurulan alan aynıdır.
import { CanvasTexture, CapsuleGeometry, CircleGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, SRGBColorSpace, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Stage } from './stage3d.js';
const TAU = Math.PI * 2, CYM = new Set(['crash', 'ride', 'hat']), SHELL = { kick: '#d3122c', snare: '#1463e6', tom1: '#f5760a', tom2: '#12a33c', floor: '#6a28e0' }, EDGE = { crash: '#ffd000', ride: '#ff7ad1', hat: '#19cfe0' }, LONG = { kick: 1.1, snare: .5, tom1: .72, tom2: .8, floor: 1.25 }, TILT = Math.asin(.5), mix = (a, b, t) => a + (b - a) * t;
const mat = (color, o = {}) => new MeshPhysicalMaterial({ color, roughness: .24, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .9, ...o });
const paint = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
export const open = () => new Kit();

class Kit extends Stage {
  constructor() {
    super(2, 2); this.kit = true; this.made3 = {}; this.r.domElement.addEventListener('webglcontextlost', () => { this.dead = true; });
    this.chrome = mat('#eef1f6', { metalness: 1, roughness: .12, envMapIntensity: 1.3 }); this.dark = mat('#17181d', { roughness: .5, clearcoat: .4 }); this.gold = mat('#fff', { metalness: 1, roughness: .26, clearcoat: .5, envMapIntensity: 1.25, side: DoubleSide, map: this.brass() });
    this.skin = mat('#fff', { roughness: .62, clearcoat: .15, envMapIntensity: .55, map: this.head(false) }); this.hide = mat('#fff', { roughness: .8, clearcoat: 0, envMapIntensity: .5, map: this.head(true) }); this.wood = mat('#fff', { roughness: .42, clearcoat: .7, map: this.grain() });
    const stick = [0, .2, .24, .24, .16, .12, .2, .17, 0], along = [0, .1, .8, 5.5, 10.2, 11, 11.5, 12, 12.25]; this.stickGeo = new LatheGeometry(stick.map((r, i) => new Vector2(r, along[i])), 18); this.stickMat = mat('#e2b473', { roughness: .45, clearcoat: .5 });
    this.sticks = [0, 1].map(i => { const o = new Mesh(this.stickGeo, this.stickMat); o.frustumCulled = false; this.s.add(o); return Object.assign(o, { px: null, py: 0, hand: i }); });
  }
  // Zil: çekiç izleri ve iç içe torna halkaları.
  brass() { return paint(512, (x, n) => { x.fillStyle = '#e0a63a'; x.fillRect(0, 0, n, n); for (let i = 0; i < 190; i++) { x.fillStyle = `rgba(${i % 3 ? '255,226,140' : '120,70,10'},${.05 + .16 * Math.abs(Math.sin(i * 7.3))})`; x.fillRect(0, n * i / 190, n, n / 260); } for (let i = 0; i < 420; i++) { const a = Math.sin(i * 12.9) * 43758.5, b = Math.sin(i * 78.2) * 12543.1, X = (a - Math.floor(a)) * n, Y = (b - Math.floor(b)) * n; x.fillStyle = i % 2 ? '#fff0b02c' : '#5a33082c'; x.beginPath(); x.ellipse(X, Y, 11, 5, 0, 0, TAU); x.fill(); } }); }
  head(hide) { return paint(512, (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, hide ? '#f2dcb4' : '#f4f3ee'); g.addColorStop(.8, hide ? '#e6c795' : '#fbfaf6'); g.addColorStop(1, hide ? '#b98c52' : '#d9d7d0'); x.fillStyle = g; x.fillRect(0, 0, n, n); x.fillStyle = hide ? '#a5713a30' : '#8b8a8420'; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = n * .03 * Math.sqrt(i); x.beginPath(); x.ellipse(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, 15, 6, a, 0, TAU); x.fill(); } x.strokeStyle = hide ? '#8a5a2850' : '#9a99a050'; x.lineWidth = 3; x.beginPath(); x.arc(n / 2, n / 2, n * .41, 0, TAU); x.stroke(); }); }
  grain() { return paint(512, (x, n) => { x.fillStyle = '#9a5526'; x.fillRect(0, 0, n, n); for (let i = 0; i < 150; i++) { x.strokeStyle = i % 2 ? '#d08a4a38' : '#4a210a40'; x.lineWidth = 1 + i % 4; x.beginPath(); for (let k = 0; k <= 16; k++) x.lineTo(i / 150 * n + Math.sin(k * .7 + i) * 5, k / 16 * n); x.stroke(); } }); }
  // Büyük davulun önü: maskotun ekran yüzü.
  face(style) { return paint(512, (x, n) => { const g = x.createRadialGradient(n * .42, n * .36, 0, n / 2, n / 2, n * .52); g.addColorStop(0, style === 'elektronik' ? '#2a2f45' : '#ffffff'); g.addColorStop(1, style === 'elektronik' ? '#0c0e18' : '#d8dbe4'); x.fillStyle = g; x.fillRect(0, 0, n, n); x.strokeStyle = '#16b8a8'; x.lineWidth = 16; x.beginPath(); x.arc(n / 2, n / 2, n * .43, 0, TAU); x.stroke(); x.fillStyle = '#0d1122'; x.beginPath(); x.roundRect(n * .24, n * .33, n * .52, n * .36, n * .13); x.fill(); x.shadowColor = '#3ff0ff'; x.shadowBlur = 24; x.fillStyle = x.strokeStyle = '#6ff6ff'; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(n * (.5 + d * .12), n * .48, n * .042, n * .06, 0, 0, TAU); x.fill(); } x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.arc(n / 2, n * .55, n * .065, .35, Math.PI - .35); x.stroke(); }); }
  // Gövdenin lakesi: içinde ince ışıltılar.
  lacquer(c) { return mat('#fff', { roughness: .2, metalness: .3, envMapIntensity: .75, map: paint(256, (x, n) => { x.fillStyle = c; x.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { const a = Math.sin(i * 12.9) * 43758.5, b = Math.sin(i * 78.2) * 12543.1; x.fillStyle = i % 3 ? '#ffffff38' : '#00000030'; x.fillRect((a - Math.floor(a)) * n, (b - Math.floor(b)) * n, 2, 2); } }) }); }
  make(name, style) {
    const all = new Group(), body = new Group(), cym = CYM.has(name), pad = style === 'elektronik', world = style === 'dunya', add = (g, m, o = body) => { const q = new Mesh(g, m); q.frustumCulled = false; o.add(q); return q; }; all.add(body); const P = { all, body, name };
    if (cym && world) {   // def: ahşap kasnak, deri ve çıngıraklar
      add(new CylinderGeometry(1, 1, .3, 64, 1, true), Object.assign(this.wood.clone(), { side: DoubleSide })).position.y = -.15; add(at(new CircleGeometry(.98, 64), 0, 0, 0, -TAU / 4), this.hide); add(at(new TorusGeometry(1, .035, 12, 64), 0, 0, 0, TAU / 4), this.wood); add(mergeGeometries(Array.from({ length: 20 }, (_, i) => { const a = (i >> 1) / 10 * TAU; return at(new CylinderGeometry(.13, .13, .03, 18), Math.cos(a) * 1.02, -.12 - (i % 2) * .06, Math.sin(a) * 1.02); })), this.gold);
    } else if (cym && pad) { add(new CylinderGeometry(1, .96, .09, 64), this.dark); P.glow = add(at(new TorusGeometry(.97, .03, 10, 72), 0, .05, 0, TAU / 4), mat(EDGE[name], { emissive: EDGE[name], emissiveIntensity: .9 })); add(at(new SphereGeometry(.2, 24, 12), 0, .02, 0), this.dark); }
    else if (cym) {
      const dish = top => new LatheGeometry([[.03, .2], [.12, .2], [.2, .16], [.25, .09], [.32, .07], [.6, .035], [.85, .0], [1, -.045]].map(([r, y]) => new Vector2(r, y + top)), 72); add(dish(0), this.gold); if (name === 'hat') { const low = add(dish(0), this.gold); low.scale.y = -1; low.position.y = -.16; } add(at(new TorusGeometry(.998, .012, 8, 80), 0, -.045, 0, TAU / 4), this.gold);
      add(new CylinderGeometry(.1, .1, .09, 20).translate(0, .25, 0), mat(EDGE[name], { roughness: .7, clearcoat: .2 })); add(new SphereGeometry(.075, 18, 12).translate(0, .34, 0), this.chrome);
    } else if (world && name !== 'kick') {   // darbuka: bakır kadeh gövde
      const cup = [[.98, 0], [1, -.1], [.97, -.5], [.8, -.85], [.5, -1.15], [.42, -1.45], [.5, -1.8], [.68, -2.05]].map(([r, y]) => new Vector2(r, y)); add(new LatheGeometry(cup, 64), mat({ snare: '#c9742e', tom1: '#d9a441', tom2: '#b8632c', floor: '#a9552a' }[name], { metalness: .9, roughness: .3, side: DoubleSide, envMapIntensity: 1.2 })); add(at(new CircleGeometry(.93, 64), 0, .03, 0, -TAU / 4), this.hide); add(at(new TorusGeometry(.97, .055, 14, 64), 0, .01, 0, TAU / 4), this.chrome); add(mergeGeometries([-.2, -.62].map(y => at(new TorusGeometry(y > -.3 ? 1.0 : .935, .02, 8, 64), 0, y, 0, TAU / 4))), this.gold);
    } else {
      const long = pad ? .22 : LONG[name], kick = name === 'kick', n = kick ? 10 : 8, shell = add(new CylinderGeometry(.96, .96, long, 72, 1, true), pad ? this.dark : world ? this.wood : this.lacquer(SHELL[name])); shell.position.y = -long / 2; if (pad) add(new CircleGeometry(.96, 48).rotateX(TAU / 4).translate(0, -long, 0), this.dark);
      P.head = add(at(new CircleGeometry(.95, 64), 0, .02, 0, -TAU / 4), kick ? mat('#fff', { roughness: .4, clearcoat: .5, map: this.face(style) }) : pad ? mat('#23262f', { roughness: .9, clearcoat: 0 }) : world ? this.hide : this.skin);
      const hoop = (r, t, y) => at(new TorusGeometry(r, t, 14, 80), 0, y, 0, TAU / 4); if (kick && !pad) { add(new CylinderGeometry(1.02, 1.02, .13, 72, 1, true).translate(0, -.03, 0), world ? this.wood : this.lacquer('#1b1d26')); add(mergeGeometries([hoop(1.02, .026, .035), hoop(1.02, .026, -.1), hoop(1, .03, -long)]), this.chrome); } else add(mergeGeometries([hoop(.985, .034, .05), hoop(.985, .034, -.05), hoop(.975, .03, -long)]), pad ? this.dark : this.chrome);
      if (!pad) add(mergeGeometries(Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU, c = Math.cos(a), s = Math.sin(a); return [new CapsuleGeometry(.045, long * .34, 6, 12).translate(c * 1.01, -long * .5, s * 1.01), new CylinderGeometry(.018, .018, long * .9, 8).translate(c * 1.03, -long * .5, s * 1.03), new CylinderGeometry(.036, .036, .09, 10).translate(c * 1.03, .06, s * 1.03)]; }).flat()), this.chrome);
      if (pad) P.glow = add(hoop(.9, .028, .03), mat(SHELL[name], { emissive: SHELL[name], emissiveIntensity: 1 }));
    }
    // Ayak: aşağı uzayan boru ve yerde üç ayak.
    if (name !== 'kick' && (cym || !world)) { P.leg = new Group(); P.pole = add(new CylinderGeometry(.05, .05, 1, 14).translate(0, -.5, 0), this.chrome, P.leg); P.foot = add(mergeGeometries([0, 1, 2].map(i => { const a = i / 3 * TAU + .35; return new CapsuleGeometry(.036, .56, 4, 10).rotateZ(.98).translate(.25, .2, 0).rotateY(a); })), this.chrome, P.leg); this.s.add(P.leg); }
    this.s.add(all); return P;
  }
  dress(style) { if (this.style === style) return; for (const P of Object.values(this.made3[this.style] || {})) { P.all.visible = false; if (P.leg) P.leg.visible = false; } this.style = style; this.made3[style] ||= {}; for (const P of Object.values(this.made3[style])) { P.all.visible = true; if (P.leg) P.leg.visible = true; } }
  render(D) {
    const { W, H, U, clock, set } = D, deep = H * 2.8, floor = Math.min(H * .985, Math.max(...set.map(d => d.y + d.rx * (d.n === 'kick' ? .95 : .9)))); this.size(W, H); this.dress(D.style); if (this.crew && !this.tint) for (const k of this.crew) k.outer.visible = false;
    // Öndeki parça büyümesin diye derinlik, yer ve boyda geri alınır.
    const place = (o, x, y, z, s) => { const f = 1 - z / deep; o.position.set(W / 2 + (x - W / 2) * f, -H / 2 - (y - H / 2) * f, z); o.scale.setScalar(s * f); };
    for (const d of set) {
      const P = this.made3[D.style][d.n] ||= this.make(d.n, D.style), h = d.hit, cym = CYM.has(d.n), age = clock - (d.at ?? -9), z = d.n === 'kick' ? -U * .12 : (d.y / H - .5) * U * .3; place(P.all, d.x, d.y, z, d.rx); const swing = cym && D.style !== 'elektronik' ? Math.exp(-age * 2.6) * (d.v || .6) : 0;
      if (d.n === 'kick') { P.all.rotation.set(TAU / 4 + .24, 0, 0); P.body.scale.set(1 + h * .025, 1, 1 + h * .025); } else { P.all.rotation.set(TILT + (cym ? .06 : 0) + Math.sin(age * 17) * swing * .24, 0, (d.x < W / 2 ? -1 : 1) * (cym ? .1 : .04) + Math.cos(age * 14) * swing * .12); P.body.position.y = -h * (cym ? .02 : .045); P.body.scale.y = 1 - h * (cym ? 0 : .05); }
      if (P.glow) P.glow.material.emissiveIntensity = .9 + h * 2.4;
      if (P.leg) { const top = d.y + d.rx * (cym ? .05 : .3), len = Math.max(d.rx * .5, floor - top); place(P.leg, d.x, top, z - d.rx * .3, d.rx * .8); P.leg.scale.setScalar(d.rx * .7 * (1 - z / deep)); P.pole.scale.y = len / (d.rx * .7); P.foot.position.y = -P.pole.scale.y; P.leg.rotation.x = .2; }
    }
    this.hands(D, set, deep); this.r.render(this.s, this.cam); this.tint = false; return this.r.domElement;
  }
  // Dokunarak oynarken iki çubuk son vurulan davulların üstünde durur, vuruşta iner.
  hands(D, set, deep) {
    const { W, H, U, clock } = D, on = D.sticks && D.style !== 'dunya', hit = set.filter(d => d.at != null).sort((a, b) => b.at - a.at); this.sticks.forEach(o => { o.visible = on; }); if (!on) return;
    for (const d of hit) if (clock - d.at < .05 && d.seen !== d.at) { d.seen = d.at; const o = this.sticks.reduce((a, b) => { const c = q => Math.abs((q.px ?? W * (q.hand ? .7 : .3)) - d.x) + (q.busy && clock - q.busy < .16 ? W : 0); return c(a) <= c(b) ? a : b; }); o.to = d; o.busy = d.at; }
    for (const o of this.sticks) {
      const d = o.to || set.find(q => q.n === (o.hand ? 'tom2' : 'snare')), age = clock - (o.busy ?? -9), lift = Math.min(1, Math.max(0, age - .03) * 5), tx = d.x + (o.hand ? 1 : -1) * d.rx * .12, ty = d.y - lift * d.rx * .42, k = age < .06 ? 1 : .25; o.px = mix(o.px ?? tx, tx, k); o.py = mix(o.py || ty, ty, k);
      const z = U * .1 + (d.y / H - .5) * U * .3, f = 1 - z / deep, s = U * .034, a = (o.hand ? 1 : -1) * .5, b = 1.05 + lift * .18; o.scale.setScalar(s * f); o.rotation.set(0, 0, 0); o.rotation.order = 'ZXY'; o.rotation.set(-b, 0, a); o.updateMatrix(); const e = o.matrix.elements; o.position.set(W / 2 + (o.px - W / 2) * f - e[4] * 12.1, -H / 2 - (o.py - H / 2) * f - e[5] * 12.1, z - e[6] * 12.1);
    }
  }
}
