// İçimde ne var?'ın üç boyutlu içi: atan kalp, nefes alan akciğerler, kıvrımlı beyin, mide, karaciğer ve bağırsaklar; arkada omurga ve kaburgalar.
// Bir birim alından çeneye boydur. Kamera eğilmez, z = 0 düzlemi düz alanla bire bir örtüşür: organ, kuralların bildiği yerde durur. Kan ve yara yoktur, organlar temiz ve parlaktır.
// Biçimler burada hesaplanır, dosya inmez. Işık ve yansıma Satranç'ın bahçesinden gelir (chess3d.js).
import { BackSide, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Shape, ShapeGeometry, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Garden } from './chess3d.js';
import { ORGANS } from './organs.js';
const TAU = Math.PI * 2, FOV = 20, EYE = -1, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => a + (b - a) * f, step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Çocuğun resmi sonradan gelir; inmezse çizilmiş çocuk kalır.
export async function open(root = '') { const s = new Inside(), i = new Image(); i.src = `${root}organlar/cocuk.webp?v=1`; i.decode().then(() => { s.child = i; }, () => {}); return s; }

// ---- Biçim araçları: uzaklık işlevleri (eksi değer içerisi demektir)
const join = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); }, cut = (a, b, k) => -join(-a, -b, k);
const egg = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], m = Math.hypot(x, y, z), g = Math.hypot(x / r[0], y / r[1], z / r[2]); return g < 1e-6 ? -Math.min(...r) : m * (m - 1) / g; };
const cone = (p, a, b, r, q) => { const d = [0, 1, 2].map(i => b[i] - a[i]), t = clamp(d.reduce((s, v, i) => s + v * (p[i] - a[i]), 0) / d.reduce((s, v) => s + v * v, 0), 0, 1); return Math.hypot(...d.map((v, i) => p[i] - a[i] - v * t)) - mix(r, q, t); };
// Ortadan her yöne bakıp yüzeyi bulur; ortası her yeri gören biçimler içindir.
function shell(f, c, color, nu = 88, nv = 60) {
  const g = new SphereGeometry(1, nu, nv), P = g.attributes.position, N = g.attributes.normal, col = new Float32Array(P.count * 3), k = new Color(), e = .004;
  for (let i = 0; i < P.count; i++) { const d = [P.getX(i), P.getY(i), P.getZ(i)], at = r => [c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r]; let r = .95; for (let n = 0; n < 60; n++) { const v = f(at(r)); if (v < .0008) break; r = Math.max(.001, r - v * .7); }
    const p = at(r), n = [0, 1, 2].map(j => { const a = [...p], b = [...p]; a[j] += e; b[j] -= e; return f(a) - f(b); }), m = Math.hypot(...n) || 1; P.setXYZ(i, ...p); N.setXYZ(i, n[0] / m, n[1] / m, n[2] / m); k.set('#fff'); color(p, k); col.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new BufferAttribute(col, 3)); g.deleteAttribute('uv'); return g;
}
// Kalınlığı yol boyunca değişen boru; iki ucu yuvarlak kapanır.
function pipe(points, radius, color, n = 90, m = 18) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p))), F = curve.computeFrenetFrames(n), pos = [], col = [], idx = [], k = new Color(), L = curve.getLength(), v = new Vector3(), rows = [];
  for (let i = 0; i <= n; i++) rows.push([i / n, 1, 0]); for (const s of [0, 1]) for (let j = 1; j <= 5; j++) { const a = j / 5 * TAU / 4; rows[s ? 'push' : 'unshift']([s, Math.max(.01, Math.cos(a)), (s ? 1 : -1) * Math.sin(a)]); }
  rows.forEach(([u, w, out]) => { const i = Math.round(u * n), c = curve.getPointAt(u), r = radius(u, u * L), t = F.tangents[i]; for (let j = 0; j < m; j++) { const a = j / m * TAU; v.copy(c).addScaledVector(F.normals[i], Math.cos(a) * r * w).addScaledVector(F.binormals[i], Math.sin(a) * r * w).addScaledVector(t, out * r); pos.push(v.x, v.y, v.z); k.set(typeof color === 'string' ? color : color(u, a)); col.push(k.r, k.g, k.b); } });
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const knots = (u, list) => { const f = u * (list.length - 1), i = Math.min(list.length - 2, f | 0); return mix(list[i], list[i + 1], step(0, 1, f - i)); };
// Yüzeyin üstünde giden ince damar: noktalar yüzeye oturtulur.
const onto = (f, c, list) => list.map(q => { const d = q.map((v, i) => v - c[i]), m = Math.hypot(...d); let r = .95; for (let n = 0; n < 60; n++) { const v = f(d.map((v, i) => c[i] + v / m * r)); if (v < .001) break; r -= v * .7; } return d.map((v, i) => c[i] + v / m * r); });

// ---- Organlar. Boyları kabaca eksi yarımdan artı yarıma; x kişinin kendi soluna doğru artar.
function heart() {
  const f = p => { const q = [p[0], p[1], p[2] * 1.12]; let d = cone(q, [.03, .02, 0], [.17, -.34, .04], .25, .085); d = join(d, cone(q, [-.15, .02, .08], [.10, -.28, .10], .17, .08), .05); d = join(d, egg(q, [-.24, .13, 0], [.14, .16, .15]), .045); return join(d, egg(q, [.19, .17, -.04], [.14, .12, .14]), .045); }, c = [.02, -.02, 0];
  const line = p => Math.abs(p[1] - .06 - .28 * (p[0] + .05)), body = shell(f, c, (p, k) => { k.set('#d2333f'); k.lerp(new Color('#e8606a'), step(.02, .2, p[1])); k.lerp(new Color('#f4c987'), .75 * (1 - step(.012, .05, line(p) + .012 * Math.sin(p[0] * 60)))); }, 110, 80), V = (l, r, col) => pipe(onto(f, c, l), u => r * (1 - .6 * u), col, 40, 8);
  const veins = [V([[-.02, .1, .4], [0, -.05, .4], [.06, -.2, .4], [.15, -.36, .3]], .017, '#a3101f'), V([[.0, -.05, .4], [.12, -.1, .35], [.2, -.2, .25]], .012, '#a3101f'), V([[-.3, .06, .3], [-.22, -.08, .35], [-.1, -.2, .35]], .013, '#a3101f'), V([[.03, .08, .4], [.04, -.06, .4], [.10, -.2, .4], [.17, -.33, .3]], .012, '#4a5fb8'), V([[.2, .06, .35], [.26, -.04, .25], [.25, -.16, .2]], .012, '#4a5fb8')];
  const red = '#e2474a', blue = '#5673d6', tubes = [pipe([[-.02, .08, .02], [-.06, .30, .04], [0, .45, .0], [.13, .46, -.08], [.2, .32, -.16], [.21, .1, -.22]], () => .072, red, 60), ...[[-.03, .46], [.05, .5], [.13, .48]].map(([x, y], i) => pipe([[x, y - .06, -.02 - i * .03], [x * 1.2 - .01, y + .11, -.03 - i * .03]], () => .026, red, 10, 12)), pipe([[.04, .06, .14], [.05, .22, .15], [.13, .33, .08], [.3, .35, .0], [.4, .32, -.04]], () => .064, blue, 50), pipe([[-.25, .1, 0], [-.23, .3, -.02], [-.22, .52, -.03]], () => .052, blue, 24)];
  return { flesh: [body, ...veins], wet: tubes, eyes: [.06, -.03, .06], vein: .1 };
}
function lungs() {
  const make = s => { const left = s > 0, w = left ? .20 : .22; return p => { const y = p[1], n = 1 - .24 * step(.0, .46, y), x = p[0] - s * (.285 - .03 * step(0, .45, y)); let d = egg([x / n, y, p[2] / mix(1, n, .7)], [0, -.03, 0], [w, .45, .25]) * .75; d = cut(d, -(y + .37 + .22 * Math.abs(x) - .5 * p[2] * .2), .05); d = cut(d, .075 - s * p[0], .05); if (left) d = cut(d, .20 - Math.hypot(p[0] - .02, (p[1] + .16) * .85, p[2] - .16), .05); const o = Math.abs(y + .12 - .55 * (x * s) + .3 * p[2]) / 1.15, h = left ? 1 : Math.abs(y - .08 + .1 * x); return d + .022 * (Math.exp(-((o / .014) ** 2)) + Math.exp(-((h / .014) ** 2))); }; };
  const skin = s => shell(make(s), [s * .29, -.03, 0], (p, k) => { k.set('#f6a3ab'); k.lerp(new Color('#e27f8e'), .5 * step(.1, -.35, p[1])); }, 110, 90), ring = l => u => .046 * (1 + .10 * Math.max(0, Math.sin(u * l * 190)));
  const air = [pipe([[0, .74, .02], [0, .5, .0], [0, .26, -.02]], ring(.48), '#ffe9d2', 90, 20), ...[-1, 1].map(s => pipe([[0, .28, -.02], [s * .06, .18, -.02], [s * .17, .08, -.01], [s * .24, .02, 0]], ring(.36), '#ffe9d2', 60, 16))];
  return { flesh: [skin(-1), skin(1)], wet: air, eyes: null, vein: .55 };
}
function brain() {
  const fold = (x, y, z) => { const a = 25 * x + 1.1 * Math.sin(9 * y + 2), b = 25 * y + 1.1 * Math.sin(8 * z + 1), c = 21 * z + 1.1 * Math.sin(9 * x); return Math.abs(Math.sin(a) * Math.cos(b) + Math.sin(b) * Math.cos(c) + Math.sin(c) * Math.cos(a)); };
  const half = s => p => { let d = egg(p, [s * .20, .05, 0], [.25, .33, .43]); d = join(d, egg(p, [s * .27, -.10, .06], [.16, .15, .28]), .05); d = cut(d, .006 - s * p[0], .025); return d + .026 * (1 - step(0, .62, fold(p[0] + s * .3, p[1], p[2]))); };
  const col = s => (p, k) => { k.set('#f7b3ae'); k.lerp(new Color('#c9606c'), .85 * (1 - step(0, .5, fold(p[0] + s * .3, p[1], p[2])))); };
  const small = p => egg(p, [0, -.24, -.12], [.27, .13, .2]) + .010 * (1 + Math.sin(p[1] * 130)), lobe = shell(small, [0, -.24, -.12], (p, k) => { k.set('#e08f8f'); k.lerp(new Color('#b8606a'), .5 + .5 * Math.sin(p[1] * 130)); });
  return { flesh: [shell(half(-1), [-.2, .03, 0], col(-1), 190, 140), shell(half(1), [.2, .03, 0], col(1), 190, 140), lobe], wet: [pipe([[0, -.18, .02], [0, -.34, -.04], [0, -.58, -.16]], u => mix(.075, .05, u), '#e9b3a0', 30)], eyes: [0, .02, .10], vein: .18 };
}
function stomach() {
  const R = [.05, .052, .13, .235, .235, .19, .15, .10, .062, .06], body = pipe([[-.05, .60, -.05], [-.04, .42, -.04], [.09, .28, -.02], [.21, .16, 0], [.24, -.02, .02], [.17, -.18, .04], [.02, -.26, .05], [-.16, -.26, .05], [-.32, -.20, .03], [-.42, -.24, 0]], u => knots(u, R), (u, a) => { const k = new Color('#f09a86'); k.lerp(new Color('#ffc0a4'), .45 + .45 * Math.sin(a * 7 + u * 5)); return u < .16 ? '#f0b3a0' : k; }, 150, 42);
  return { flesh: [body], wet: [], eyes: [.17, -.02, .06], vein: .5 };
}
function liver() {
  const f = p => { let d = egg(p, [-.16, .0, 0], [.33, .30, .24]) * .9; d = join(d, egg(p, [.2, .10, .02], [.32, .15, .15]), .12); d = cut(d, -(p[1] + .24 - .42 * (p[0] + .16) + .15 * p[2]), .06); return d + .014 * Math.exp(-(((p[0] - .09 - .12 * p[1]) / .014) ** 2)); };
  return { flesh: [shell(f, [-.08, .03, 0], (p, k) => { k.set('#a8443a'); k.lerp(new Color('#7d2c28'), .6 * step(.1, -.25, p[1])); k.lerp(new Color('#e7a999'), .8 * Math.exp(-(((p[0] - .09 - .12 * p[1]) / .014) ** 2))); }, 110, 80)], wet: [shell(p => join(egg(p, [.0, -.20, .13], [.065, .10, .07]), egg(p, [.03, -.10, .12], [.03, .06, .03]), .03), [.0, -.2, .13], (p, k) => k.set('#6fbf4d'), 40, 28)], eyes: [-.18, .04, .1], vein: .15 };
}
function guts() {
  const big = [[-.24, -.34, .0], [-.37, -.36, .02], [-.40, -.2, .02], [-.40, .0, .02], [-.39, .18, .03], [-.30, .31, .05], [-.14, .29, .09], [.02, .26, .11], [.16, .30, .09], [.31, .34, .05], [.40, .2, .02], [.40, .0, .02], [.39, -.2, .02], [.28, -.35, .03], [.12, -.36, .0], [.03, -.47, -.03]], small = [];
  for (let r = 0; r < 6; r++) for (let j = 0; j <= 4; j++) { const s = r % 2 ? 1 : -1, u = j / 4 * 2 - 1; small.push([-s * u * (.235 - .03 * (r === 5)) * -1, .16 - r * .096 + .03 * Math.sin(u * 4 + r * 1.9), .02 + .07 * Math.cos(u * 1.4) + .035 * Math.sin(r * 2.3 + j * 1.8)]); }
  return { flesh: [pipe(big, (u, l) => .078 * (1 + .20 * (Math.abs(Math.sin(l * 27)) ** .6 - .6)) * mix(1, .75, step(.85, 1, u)), (u, a) => Math.abs(Math.sin(a * .5 + .8)) > .985 ? '#f7cbb4' : '#dc8a7a', 320, 22), pipe(small, (u, l) => .058 * (1 + .05 * Math.sin(l * 60)), '#f7b0a2', 420, 16)], wet: [], eyes: null, vein: .4 };
}
const MAKE = { beyin: brain, kalp: heart, akciger: lungs, mide: stomach, karaciger: liver, bagirsak: guts }, DEEP = { beyin: 0, akciger: -.02, kalp: .16, karaciger: .10, mide: .02, bagirsak: .06 };

// Canlı doku: hafif benekli, ince damarlı, kenarı ışık geçirir gibi parlak.
const NOISE = `float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
function tissue(vein, o) {
  const m = new MeshPhysicalMaterial({ vertexColors: true, roughness: .40, clearcoat: .75, clearcoatRoughness: .22, envMapIntensity: .75, side: DoubleSide, ...o });
  m.onBeforeCompile = s => { s.uniforms.vein = { value: vein }; s.vertexShader = 'varying vec3 lp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlp=position;');
    s.fragmentShader = 'varying vec3 lp; uniform float vein;\n' + NOISE + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float big=n3(lp*7.+3.), fine=n3(lp*46.); vec3 w=lp*9.+vec3(n3(lp*11.),n3(lp*11.+9.),n3(lp*11.+20.))*1.6; float line=1.-abs(2.*n3(w)-1.), thin=1.-abs(2.*n3(w*2.1+5.)-1.); float v=smoothstep(.93,.995,line)+.6*smoothstep(.94,.995,thin);
        diffuseColor.rgb*=.84+.26*big+.10*fine; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.30,.36),clamp(v*vein,0.,.8));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float hb=.0045*n3(lp*24.)+.0015*fine; vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1); vec3 gr=sign(det)*(dFdx(hb)*r1+dFdy(hb)*r2); normal=normalize(abs(det)*normal-gr); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float nv=abs(dot(normal,normalize(vViewPosition))); totalEmissiveRadiance+=diffuseColor.rgb*(.13+.34*pow(1.-nv,2.2)); }'); };
  m.customProgramCacheKey = () => 'doku'; return m;
}

export class Inside extends Garden {
  board() {
    this.leaves.visible = false; this.top.visible = false; const c = this.sun.shadow.camera; Object.assign(c, { left: -2.4, right: 2.4, top: 2.6, bottom: -3.6, near: 1, far: 40 }); c.updateProjectionMatrix(); this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.bias = -.002; this.sun.shadow.normalBias = .012; this.sun.position.set(-7, 9, 14); this.sun.intensity = 2.5; this.s.environmentIntensity = .6;
    // Gövdenin içi: pembe arka duvar, omurga, kaburgalar, leğen kemiği, kafatasının arkası.
    const wall = new Shape(); wall.moveTo(-.17, .12); wall.bezierCurveTo(-.17, -.12, -.24, -.16, -.5, -.24); wall.bezierCurveTo(-.8, -.32, -.78, -.6, -.72, -1.1); wall.bezierCurveTo(-.66, -1.7, -.62, -2.2, -.68, -3.6); wall.lineTo(.68, -3.6); wall.bezierCurveTo(.62, -2.2, .66, -1.7, .72, -1.1); wall.bezierCurveTo(.78, -.6, .8, -.32, .5, -.24); wall.bezierCurveTo(.24, -.16, .17, -.12, .17, .12); wall.closePath();
    const meat = new MeshStandardMaterial({ color: '#d9817c', roughness: .75, emissive: '#6d1f2a', emissiveIntensity: .35, side: DoubleSide }), add = (g, m, to) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; to.add(o); return o; }; this.trunk = new Group(); this.head = new Group(); this.s.add(this.trunk, this.head);
    add(new ShapeGeometry(wall, 20).translate(0, 0, -.5), meat, this.trunk); const bone = new MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .3, clearcoatRoughness: .4, envMapIntensity: .6 }), ivory = '#f6ead2', B = [];
    for (let i = 0; i < 17; i++) { const y = -.02 - i * .178, w = .075 + i * .0035; B.push(shell(p => { let d = egg(p, [0, y, -.36], [w * 1.25, .078, .1]); return join(d, egg(p, [0, y - .02, -.36], [w * 2.3, .03, .05]), .03); }, [0, y, -.36], (p, k) => k.set(ivory), 26, 16)); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = -.36 - i * .165, w = .50 + .17 * Math.sin(Math.min(1, (i + 1.2) / 6) * TAU / 4), d = i > 6 ? .55 : 1; B.push(pipe([[s * .08, y, -.36], [s * w * .55, y + .035, -.40], [s * w * .92, y - .06, -.24], [s * w, y - .17, -.02], [s * w * mix(.93, 1, 1 - d), y - .25 * d - .02, .12 * d]], u => .031 * (1 - .25 * u), ivory, 34, 10)); }
    for (const s of [-1, 1]) { B.push(pipe([[s * .08, -.26, -.05], [s * .3, -.22, .02], [s * .6, -.27, -.1]], () => .032, ivory, 24, 10), pipe([[s * .12, -2.62, -.34], [s * .34, -2.42, -.34], [s * .56, -2.46, -.26], [s * .58, -2.68, -.18], [s * .42, -2.92, -.15], [s * .2, -3.05, -.05], [s * .03, -3.06, 0]], u => mix(.07, .05, u), ivory, 50, 12)); }
    add(mergeGeometries(B.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; })), bone, this.trunk);
    const skull = p => egg(p, [0, .82, -.03], [.50, .50, .52]), inner = shell(skull, [0, .82, -.03], (p, k) => k.set('#d99a90'), 60, 40); add(inner, new MeshStandardMaterial({ vertexColors: true, roughness: .6, side: BackSide, emissive: '#8a4a44', emissiveIntensity: .3 }), this.head); add(new ShapeGeometry(new Shape().absellipse(0, .36, .40, .42, 0, TAU), 20).translate(0, 0, -.62), meat, this.head);
  }
  men() {
    const eye = new SphereGeometry(1, 24, 16), white = new MeshPhysicalMaterial({ color: '#fff', roughness: .1, clearcoat: 1 }), black = new MeshPhysicalMaterial({ color: '#1c1430', roughness: .08, clearcoat: 1 }), smile = new TubeGeometry(new CatmullRomCurve3([[-.5, .1, 0], [-.28, -.16, .05], [0, -.26, .07], [.28, -.16, .05], [.5, .1, 0]].map(p => new Vector3(...p))), 24, .085, 8);
    this.parts = ORGANS.map(o => {
      const D = MAKE[o.id](), g = new Group(), put = (q, m) => { const e = new Mesh(q, m); e.castShadow = e.receiveShadow = true; g.add(e); return e; }, flesh = tissue(D.vein), wet = tissue(.0, { roughness: .3 }); D.flesh.forEach(q => put(q, flesh)); D.wet.forEach(q => put(q, wet));
      const face = new Group(); if (D.eyes) { const [x, y, z] = D.eyes; for (const s of [-1, 1]) { const w = new Mesh(eye, white), b = new Mesh(eye, black), c = new Mesh(eye, white); w.position.set(s * .085, .05, 0); w.scale.set(.062, .072, .04); b.position.set(s * .08, .05, .028); b.scale.set(.034, .042, .02); c.position.set(s * .08 + .012, .066, .046); c.scale.setScalar(.011); face.add(w, b, c); } const l = new Mesh(smile, black); l.scale.setScalar(.16); l.position.set(0, -.055, .01); face.add(l); face.position.set(x, y, z + .17); g.add(face); }
      this.s.add(g); return { id: o.id, s: o.s, g, face, room: D.eyes?.[2] };
    }); for (const p of this.parts) if (p.face.children.length) this.seat(p);
  }
  // Yüz organın önüne oturur: bulunan organ gülümser.
  seat(p) { let z = -1; const { x, y } = p.face.position; p.g.traverse(o => { if (!o.isMesh || p.face.children.includes(o)) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) if (Math.hypot(a.getX(i) - x, a.getY(i) - y) < .13) z = Math.max(z, a.getZ(i)); }); p.face.position.z = z - .012; }
  place(B, W, H) {
    const c = this.cam, D = H / B.h / 2 / Math.tan(FOV * Math.PI / 360); this.W = W; this.H = H; c.fov = FOV; c.aspect = W / H; c.near = Math.max(.1, D - 8); c.far = D + 8; c.position.set(0, EYE, D); c.rotation.set(0, 0, 0); c.setViewOffset(W, H, W / 2 - B.x, H / 2 - (B.y - EYE * B.h), W, H); c.updateMatrixWorld();
  }
  // at: organın düz alandaki yeri. only verilirse yalnızca o organ, büyük ve dönerek çizilir. box: çizilecek kare, gerisi boş kalır.
  render({ B, at, only = -1, W, H, t, dt, box }) {
    if (dt > .036 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - 2); if (this.slow > 45 && this.scale > .6) { this.scale -= .14; this.slow = 0; } this.size(W, H); this.place(B, W, H); const one = only >= 0, X = p => ({ x: (p.x - B.x) / B.h, y: (B.y - p.y) / B.h }); this.bot.root.visible = false; this.trunk.visible = this.head.visible = !one; this.trunk.scale.y = B.k;
    this.parts.forEach((o, i) => {
      o.g.visible = !one || i === only; if (!o.g.visible) return; const q = X(at(i)), z = one ? 1.2 : DEEP[o.id], near = 1 - z / this.cam.position.z, s = o.s * (one ? 1.15 / o.s : 1) * near, m = B.side; o.g.position.set(q.x * near, EYE + (q.y - EYE) * near, z); let a = 1, b = 1, tilt = 0; o.face.visible = one;
      if (o.id === 'kalp') a = b = 1 + .08 * Math.max(0, Math.sin(t * 7)) ** 6 + .045 * Math.max(0, Math.sin(t * 7 - 1.1)) ** 6; else if (o.id === 'akciger') { a = 1 + .035 * Math.sin(t * 1.9); b = 1 + .02 * Math.sin(t * 1.9); } else if (o.id === 'mide') { a = 1 + .02 * Math.sin(t * 5); b = 1 - .02 * Math.sin(t * 5); tilt = Math.sin(t * 2.5) * .03; } else if (o.id === 'bagirsak') { a = 1 + .012 * Math.sin(t * 2.3); b = 1 + .012 * Math.sin(t * 2.9 + 1); }
      o.g.scale.set(s * a * m, s * b, s * a); o.g.rotation.set(one ? .06 * Math.sin(t * 1.7) : 0, one ? .5 * Math.sin(t * 1.5) : 0, tilt);
    });
    const r = this.r, k = r.domElement.width / W; if (box) { const x = Math.floor(clamp(box.x, 0, W) * k), y = Math.floor(clamp(box.y, 0, H) * k), w = Math.ceil(clamp(box.x + box.w, 0, W) * k) - x, h = Math.ceil(clamp(box.y + box.h, 0, H) * k) - y; r.setScissorTest(false); r.clear(); r.setScissorTest(true); r.setScissor(x, r.domElement.height - y - h, Math.max(1, w), Math.max(1, h)); }
    r.render(this.s, this.cam); r.setScissorTest(false); return r.domElement;
  }
  sleep() {}
}
