// Oyuncunun robot yerine seçtiği insan ve hayvan karakterler. Liste ve renkler src/data/kostum.js içindedir, kuralları docs/oyuncu.md.
// Robotun gövdesi, kolları ve kafasının ölçüsü aynı kalır ki bütün başlıklar, kıyafetler ve oyunların duruşları hepsine otursun; kafası, yüzü ve malzemeleri değişir.
import { CapsuleGeometry, ConeGeometry, CylinderGeometry, Group, LatheGeometry, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, Vector3, Color } from 'three';
import { ANIMALS, BACK, BODY, EYES, HAIR, TEN, TRIM, WHO, read, valid } from '../data/kostum.js';
import { FACES } from '../../tools/maskot/robot.js';
import { Kit, bant, dome, shell, sleeves, taper } from './kostum3d.js';
const TAU = Math.PI * 2, V = (x, y, z = 0) => new Vector3(x, y, z), INK = '#2a1a22';
const mix = (a, b, t) => '#' + new Color(a).lerp(new Color(b), t).getHexString();

// Karakterin renkleri; robotta boş döner. Harfler kostum3d.js SKIN ile aynıdır: u üst kol, k ön kol, b uyluk, c baldır, e el, a ayak, s ayağın ucu.
export function natural(code) {
  if (!valid(code)) return {}; const l = read(code), id = WHO[l.karakter], fur = ANIMALS[id], trim = TRIM[l.renk]; if (!l.karakter) return {};
  if (!fur) { const ten = TEN[l.ten], pants = l.govde ? BODY[l.govde] : '#3c4f86'; return { id, ten, hair: HAIR[l.sac], trim, eye: EYES[l.isik], u: trim, k: ten, b: pants, c: ten, e: ten, a: '#ffffff', s: trim }; }
  const f = fur[l.ten % fur.length], dark = { panda: '#26222e', koala: f }[id] || f, soft = id === 'penguen' ? '#ffffff' : mix(f, '#ffffff', .72), leg = { penguen: '#ff9a1f', ordek: '#ff8a1c' }[id] || dark, sock = { tilki: '#3b2a2c', inek: '#5a4038' }[id];
  return { id, fur: f, dark, soft, trim, eye: l.isik ? EYES[l.isik] : '', u: dark, k: dark, b: dark, c: leg, e: sock || (id === 'penguen' ? f : dark), a: sock || leg, s: sock || (leg === dark ? mix(dark, '#ffffff', .45) : leg) };
}

// ---- yüz: saydam tuvale çizilir, kafanın üstüne oturur. İfadeler robotunkilerle aynıdır (FACES).
const X = x => 512 + x * 560, Y = y => 384 - (y + .1) * 560;
function painter(C) {
  const man = !C.fur, [ex, ey] = C.fur ? [.37, .04] : [.33, -.03], beak = ['ordek', 'penguen'].includes(C.id), line = C.fur && new Color(C.fur).getHSL({}).l < .3 ? '#f3ece6' : INK;
  return (x, name, { look = [0, 0], blink = 0, talk = 0 } = {}) => {
    const { e: eyes, m } = FACES[name]; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1024, 768); x.lineCap = x.lineJoin = 'round'; const oval = (u, v, a, b, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(u, v, a, b, r, 0, TAU); x.fill(); };
    if (C.id === 'panda') for (const s of [-1, 1]) oval(X(s * .38), Y(.0), 104, 132, '#26222e', s * .45);
    if (C.id === 'maymun') { for (const s of [-1, 1]) oval(X(s * .24), Y(.06), 175, 170, C.soft); oval(X(0), Y(-.3), 262, 158, C.soft); } else if (C.id === 'penguen') { for (const s of [-1, 1]) oval(X(s * .3), Y(0), 190, 190, C.soft); oval(X(0), Y(-.3), 300, 160, C.soft); } else if (C.id === 'tilki' || C.id === 'kaplan' && C.fur !== '#f7f5f2') { for (const s of [-1, 1]) oval(X(s * .36), Y(-.3), 190, 125, '#fff6ee', -s * .3); } else if (C.fur && !beak && C.id !== 'fil') oval(X(0), Y(-.31), C.id === 'inek' ? 235 : 188, 132, C.id === 'inek' ? '#ffc6c9' : C.soft);
    if (C.id === 'inek') oval(X(.42), Y(.05), 140, 165, C.fur === '#ffffff' ? '#4a3a3a' : '#ffffff', .3);
    if (C.id === 'kaplan') { x.fillStyle = D; for (const [u, h] of [[-.2, .2], [0, .27], [.2, .2]]) { x.beginPath(); x.moveTo(X(u - .06), Y(.36)); x.lineTo(X(u + .06), Y(.36)); x.lineTo(X(u * .8), Y(.36 - h)); x.fill(); } for (const s of [-1, 1]) for (const v of [-.12, -.27]) { x.beginPath(); x.moveTo(X(s * .84), Y(v + .05)); x.lineTo(X(s * .84), Y(v - .04)); x.lineTo(X(s * .6), Y(v - .02)); x.fill(); } }
    for (const s of [-1, 1]) { x.globalAlpha = .38; oval(X(s * .57), Y(-.25), 62, 40, '#ff6f8f'); x.globalAlpha = 1; }
    if (C.id === 'kedi' || C.id === 'kaplan' || C.id === 'aslan') { x.strokeStyle = line; x.globalAlpha = .55; x.lineWidth = 7; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { x.beginPath(); x.moveTo(X(s * .3), Y(-.3 + k * .05)); x.lineTo(X(s * .62), Y(-.3 + k * .11)); x.stroke(); } x.globalAlpha = 1; }
    for (const s of [-1, 1]) {
      let e = eyes; if (e === 'wink') e = s > 0 ? 'arc' : 'oval'; x.save(); x.translate(X(s * ex + look[0] * .03), Y(ey + look[1] * .02)); const ink = C.id === 'panda' || C.id === 'inek' && s > 0 && C.fur === '#ffffff' ? '#ffffff' : line;
      if (e === 'arc' || e === 'closed') { x.strokeStyle = ink; x.lineWidth = 22; x.beginPath(); if (e === 'arc') x.arc(0, 34, 58, Math.PI * 1.1, Math.PI * 1.9); else x.arc(0, -30, 58, Math.PI * .14, Math.PI * .86); x.stroke(); }
      else if (e === 'star') { x.fillStyle = '#ffc21f'; x.strokeStyle = '#c67600'; x.lineWidth = 8; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 36 : 78; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke(); }
      else if (e === 'heart') { x.fillStyle = '#ff3d7f'; x.beginPath(); x.moveTo(0, 66); x.bezierCurveTo(-108, -8, -62, -84, 0, -32); x.bezierCurveTo(62, -84, 108, -8, 0, 66); x.fill(); }
      else {
        const r = e === 'big' ? 1.16 : 1, sq = Math.max(.07, 1 - blink * .93); x.scale(r, r * sq); const gx = look[0] * 16, gy = -look[1] * 16;
        if (man) { oval(0, 0, 58, 70, '#ffffff'); oval(gx, 4 + gy, 42, 50, C.eye); oval(gx, 4 + gy, 22, 28, '#150d12'); } else { if (C.id === 'panda' || C.id === 'inek' || line !== INK) oval(0, 0, 60, 72, '#ffffff'); oval(gx * .4, gy * .4, 51, 64, '#17101a'); if (C.eye) { x.strokeStyle = C.eye; x.lineWidth = 13; x.beginPath(); x.ellipse(gx * .4, gy * .4, 40, 52, 0, 0, TAU); x.stroke(); } }
        oval(gx - 15, gy - 20, 15, 19, '#ffffff'); oval(gx + 16, gy + 20, 7, 9, '#ffffffc0'); if (man) { x.strokeStyle = INK; x.lineWidth = 13; x.beginPath(); x.ellipse(0, 0, 58, 70, 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
      }
      x.restore(); if (man || e === 'brave' || e === 'sad') { const t = e === 'brave' ? .32 : e === 'sad' ? -.34 : -.06, up = e === 'big' ? .05 : 0; x.save(); x.translate(X(s * (ex + .01)), Y(ey + .2 + up)); x.rotate(s * -t); x.strokeStyle = man ? mix(C.hair, '#000000', .15) : line; x.lineWidth = 19; x.beginPath(); x.moveTo(-50, 5); x.quadraticCurveTo(0, -17, 50, 5); x.stroke(); x.restore(); }
    }
    if (beak) return; const open = 1 + talk * .4, top = man ? -.33 : C.id === 'fil' ? -.36 : -.3, mouth = C.id === 'maymun' || C.id === 'penguen' || !C.fur || C.soft ? INK : line; x.save(); x.translate(X(look[0] * .02), Y(top)); x.strokeStyle = mouth; x.lineWidth = 13;
    if (m === 'smile' && !man && !talk) { x.beginPath(); x.moveTo(-62, 6); x.quadraticCurveTo(-34, 50, 0, 14); x.quadraticCurveTo(34, 50, 62, 6); x.stroke(); }
    else if (m === 'smile' || m === 'big') { const w = m === 'big' ? 86 : 66, h = (m === 'big' ? 92 : 60) * open; x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(0, 18, w, 0); x.bezierCurveTo(w, h * .75, w * .45, h, 0, h); x.bezierCurveTo(-w * .45, h, -w, h * .75, -w, 0); x.closePath(); x.fillStyle = '#7d1f35'; x.fill(); x.save(); x.clip(); oval(0, h, w * .6, h * .4, '#ff7f97'); if (man) { x.fillStyle = '#ffffff'; x.fillRect(-w, -4, w * 2, 22); } x.restore(); x.lineWidth = 9; x.stroke(); }
    else if (m === 'o' || m === 'tiny') oval(0, 26, m === 'o' ? 28 : 15, (m === 'o' ? 36 : 13) * open, '#7d1f35'); else if (m === 'frown') { x.beginPath(); x.arc(0, 62, 46, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); } else { x.beginPath(); if (m === 'side') { x.moveTo(-30, 22); x.quadraticCurveTo(10, 28, 42, 6); } else x.arc(0, -36, 62, Math.PI * .22, Math.PI * .78); x.stroke(); }
    x.restore();
  };
}
const D = '#1d1a2b';

// ---- kafalar: g sabit parçalar, t başlık takılınca gizlenenler (kulak, kabarık saç). Birim robotun kafasıdır, yüzü +z.
const pairs = f => { for (const s of [-1, 1]) f(s); };
const ear = (k, t, c, inner, { x = .62, y = .74, r = .32, tall = 1, z = -.04, lean = .3 } = {}) => pairs(s => { const e = new Group(); e.position.set(s * x, y, z); e.rotation.z = -s * lean; t.add(e); k.add(e, new SphereGeometry(r, 26, 18), c, 0, r * tall * .5, 0, null, [1, tall, .5]); k.add(e, new SphereGeometry(r * .62, 22, 14), inner, 0, r * tall * .5, r * .3, null, [1, tall, .5]); });
const point = (k, t, c, inner, h = .62) => pairs(s => { const e = new Group(); e.position.set(s * .6, .66, -.04); e.rotation.set(-.08, s * .12, -s * .34); t.add(e); k.add(e, new ConeGeometry(.34, h, 28), c, 0, h * .36, 0, null, [1, 1, .55]); k.add(e, new ConeGeometry(.2, h * .7, 24), inner, 0, h * .3, .1, null, [1, 1, .5]); });
const nose = (k, g, c, w = .1, y = -.16) => k.add(g, new SphereGeometry(w, 20, 14), k.mat(c), 0, y, .9, null, [1.25, .85, .7]);
const beakOf = (k, g, c, w) => { const m = k.mat(c); k.add(g, new SphereGeometry(.3, 26, 16), m, 0, -.2, .94, [.12, 0, 0], [w, .34, 1]); k.add(g, new SphereGeometry(.25, 24, 14), k.mat(mix(c, '#7a3a00', .22)), 0, -.3, .88, [.3, 0, 0], [w * .85, .3, .9]); };
const BEASTS = {
  kedi(k, g, t, f, C) { point(k, t, f, k.cloth('#ffb3c4')); nose(k, g, '#ff7f9c', .075); },
  kopek(k, g, t, f, C) { const c = k.cloth(mix(C.fur, '#2a1408', .42)); pairs(s => k.add(t, new SphereGeometry(.34, 24, 18), c, s * .96, .1, .02, [0, 0, s * .2], [.5, 1.5, .8])); nose(k, g, '#241a20', .12); },
  tavsan(k, g, t, f, C) { const i = k.cloth('#ffb3c4'); pairs(s => { const e = new Group(); e.position.set(s * .34, .72, -.06); e.rotation.set(-.1, 0, -s * .16); t.add(e); k.add(e, new CapsuleGeometry(.21, .9, 10, 20), f, 0, .58, 0, null, [1, 1, .55]); k.add(e, new CapsuleGeometry(.11, .76, 8, 16), i, 0, .58, .085, null, [1, 1, .5]); }); nose(k, g, '#ff7f9c', .075); },
  ayi(k, g, t, f, C) { ear(k, t, f, k.cloth(C.soft)); nose(k, g, '#241a20', .125); },
  panda(k, g, t, f, C) { const d = k.cloth(C.dark); ear(k, t, d, d); nose(k, g, '#241a20', .1); },
  tilki(k, g, t, f, C) { point(k, t, f, k.cloth('#3b2a2c'), .8); nose(k, g, '#241a20', .1); },
  aslan(k, g, t, f, C) { const m = k.cloth(mix(C.fur, '#7a2c08', .62)); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; k.add(t, new SphereGeometry(.31, 16, 12), m, Math.cos(a) * 1.02, Math.sin(a) * .88 + .03, -.12 - (i % 2) * .12, [0, 0, a], [1.15, .8, .8]); } k.add(t, bant(.14, .3, 2.3, Math.PI, TAU), m); ear(k, t, f, k.cloth(C.soft), { x: .6, y: .7, r: .22, z: .16 }); nose(k, g, '#6b2f20', .11); },
  kaplan(k, g, t, f, C) { ear(k, t, f, k.cloth('#fff3e6'), { r: .28 }); const d = k.cloth(D); for (const [v, a] of [[.45, .5], [.85, .5], [1.25, .9], [1.65, .8]]) k.add(g, bant(.012, v, v + .16, Math.PI * 1.5 - a, Math.PI * 1.5 + a), d); nose(k, g, '#ff7f9c', .09); },
  maymun(k, g, t, f, C) { ear(k, g, f, k.cloth(C.soft), { x: .98, y: -.16, r: .31, lean: 0 }); k.add(t, taper([V(0, .78, .1), V(.04, 1.02, .16), V(.2, 1.08, .3)], .12, .2, 14, 10), f); pairs(s => k.add(g, new SphereGeometry(.035, 10, 8), k.cloth('#4a2c20'), s * .07, -.17, .93)); },
  fil(k, g, t, f, C) { const i = k.cloth('#ffc1cf'); pairs(s => { k.add(g, new SphereGeometry(.62, 30, 20), f, s * 1.2, .04, -.14, [0, s * .35, 0], [.9, 1.1, .18]); k.add(g, new SphereGeometry(.46, 26, 16), i, s * 1.2, .02, -.06, [0, s * .35, 0], [.88, 1.1, .16]); }); k.add(g, taper([V(0, -.12, .82), V(0, -.28, 1.1), V(0, -.62, 1.2), V(0, -.84, 1.36), V(0, -.74, 1.56)], .17, .62, 30, 16), f); },
  koala(k, g, t, f, C) { ear(k, t, f, k.cloth('#fff4f4'), { x: .88, y: .34, r: .42, lean: .5 }); k.add(g, new SphereGeometry(.15, 22, 16), k.mat('#2b2530'), 0, -.13, .9, null, [.95, 1.35, .7]); },
  penguen(k, g, t, f, C) { beakOf(k, g, '#ff9a1f', .8); k.add(t, taper([V(0, .8, .05), V(0, 1.0, -.05), V(0, 1.06, -.26)], .09, .2, 12, 8), f); },
  inek(k, g, t, f, C) { const h = k.mat('#f0dfb8'); pairs(s => { k.add(g, new SphereGeometry(.28, 22, 14), f, s * 1.08, .2, -.04, [0, 0, s * .25], [1.15, .62, .5]); k.add(t, taper([V(s * .46, .66, .02), V(s * .62, .96, .04), V(s * .5, 1.2, .08)], .13, .2, 16, 10), h); k.add(g, new SphereGeometry(.045, 12, 8), k.cloth('#a8565f'), s * .14, -.2, .89); }); },
  ordek(k, g, t, f, C) { beakOf(k, g, '#ff8a1c', 1.15); for (const [x, r] of [[-.08, .5], [.02, .15], [.1, -.25]]) k.add(t, taper([V(x, .78, .05), V(x - r * .1, 1.0, 0), V(x - r * .5, 1.12, -.08)], .07, .25, 12, 8), f); },
};
// Saç: alnın üstünden enseye inen ince tabaka hep durur, kabarık parça başlık takılınca gizlenir.
const scalp = (k, g, h) => { const c = new Group(); c.rotation.x = -.42; g.add(c); k.add(c, dome(.045, 1.3), h); k.add(c, bant(.045, 1.28, 1.95, Math.PI - .12, TAU + .12), h); };
const fringe = (k, g, h, list) => { for (const [x, y, rx, ry, a] of list) k.add(g, new SphereGeometry(1, 22, 14), h, x, y, Math.sqrt(Math.max(0, 1 - x * x - (y / .83) ** 2)) * .9 - .02, [-.45, x * .9, a], [rx, ry, .13]); };
const SWEEP = [[-.46, .5, .3, .17, .5], [-.14, .58, .32, .17, .25], [.2, .58, .32, .17, -.2], [.5, .48, .28, .17, -.55]];
const ball = (k, g, h, x, y, z, r, s) => k.add(g, new SphereGeometry(r, 22, 16), h, x, y, z, null, s);
const STYLES = {
  kisa(k, g, t, h) { scalp(k, g, h); fringe(k, g, h, SWEEP); ball(k, t, h, .1, .74, .1, .5, [1.25, .36, 1.1]); },
  dik(k, g, t, h) { scalp(k, g, h); fringe(k, g, h, SWEEP); for (let i = 0; i < 19; i++) { const r = i < 1 ? 0 : i < 7 ? .42 : .78, a = i < 7 ? i / 6 * TAU : (i - 7) / 12 * TAU + .2, x = Math.cos(a) * r, z = Math.sin(a) * r * .9 - .08, y = .83 * Math.sqrt(Math.max(.1, 1 - r * r)); if (z > .5) continue; k.add(t, new ConeGeometry(.19, .6, 10), h, x * 1.08, y + .16, z * 1.08, [z * 1.1 - .12, 0, -x * 1.1]); } },
  kivircik(k, g, t, h) { scalp(k, g, h); fringe(k, g, h, SWEEP); for (let i = 0; i < 54; i++) { const y = 1 - i / 54 * 1.45, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .5 && y < .72 || z > .1 && y < .1) continue; ball(k, t, h, x * 1.12, y * .96 + .06, z * 1.02 - .05, .27); } },
  uzun(k, g, t, h) { scalp(k, g, h); fringe(k, g, h, SWEEP); k.add(g, new SphereGeometry(1, 30, 20), h, 0, -.4, -.46, null, [.99, .98, .5]); pairs(s => k.add(g, new CapsuleGeometry(.17, .85, 8, 16), h, s * .95, -.36, .02, [0, 0, s * .05], [.8, 1, 1.15])); ball(k, t, h, 0, .72, 0, .5, [1.3, .34, 1.2]); },
  atkuyruk(k, g, t, h, C) { scalp(k, g, h); fringe(k, g, h, SWEEP); k.add(g, new TorusGeometry(.17, .07, 10, 24), k.cloth(C.trim), 0, .36, -1.0, [-.5, 0, 0]); k.add(g, taper([V(0, .36, -.9), V(0, .52, -1.3), V(0, .1, -1.62), V(0, -.55, -1.5)], .25, .2, 30, 16), h); },
  orgu(k, g, t, h, C) { scalp(k, g, h); fringe(k, g, h, SWEEP); pairs(s => { for (let i = 0; i < 5; i++) ball(k, g, h, s * (1.0 + i * .035), -.24 - i * .22, -.1 + i * .03, .19 - i * .014, [1, .85, 1]); k.add(g, new TorusGeometry(.1, .05, 8, 20).rotateX(Math.PI / 2), k.cloth(C.trim), s * 1.16, -1.26, .04); ball(k, g, h, s * 1.17, -1.38, .04, .11, [1, 1.3, 1]); }); },
  topuz(k, g, t, h, C) { scalp(k, g, h); fringe(k, g, h, SWEEP); pairs(s => { ball(k, t, h, s * .62, .86, -.1, .36); k.add(t, new TorusGeometry(.2, .06, 10, 24), k.cloth(C.trim), s * .5, .66, -.08, [Math.PI / 2, s * .6, 0]); }); },
  basortu(k, g, t, h, C) { const c = k.cloth(C.trim), d = k.cloth(mix(C.trim, '#ffffff', .25)), w = new Group(); w.rotation.x = -.3; g.add(w); k.add(w, dome(.09, 1.25), c); k.add(w, bant(.09, 1.22, 2.6, Math.PI - .55, TAU + .55), c); k.add(g, new TorusGeometry(.83, .11, 12, 50), c, 0, -.08, .34, [-.06, 0, 0], [1.04, .9, 1.1]); k.add(g, new SphereGeometry(.7, 28, 18), c, 0, -.86, -.02, null, [1, .36, .86]); k.add(g, new SphereGeometry(.3, 20, 14), d, .3, -.84, .5, [0, 0, .5], [1, .5, .5]); },
  gozluk(k, g, t, h, C) { scalp(k, g, h); fringe(k, g, h, [[-.5, .48, .28, .17, .6], [-.3, .58, .32, .18, .4], [.06, .6, .36, .18, .1], [.42, .55, .34, .17, -.35]]); ball(k, t, h, -.14, .74, .06, .5, [1.2, .34, 1.15]); const m = k.mat(C.trim); pairs(s => { k.add(g, new TorusGeometry(.235, .032, 10, 40), m, s * .33, -.03, .93, [0, s * .28, 0]); k.add(g, taper([V(s * .55, 0, .86), V(s * .9, .01, .56), V(s * 1.04, -.02, 0)], .024, 1, 14, 8), m); }); k.add(g, new CylinderGeometry(.026, .026, .2, 8).rotateZ(Math.PI / 2), m, 0, .0, .97); },
  sakal(k, g, t, h) { scalp(k, g, h); fringe(k, g, h, SWEEP); ball(k, t, h, 0, .74, .04, .5, [1.25, .32, 1.15]); for (let i = 0; i < 13; i++) { const a = -1.45 + i / 12 * 2.9, d = Math.cos(a); ball(k, g, h, Math.sin(a) * .9, -.34 - .36 * d, Math.cos(a) * .72 - .02, .2 + .05 * d, [1, 1.1, .8]); } pairs(s => k.add(g, new SphereGeometry(.15, 18, 12), h, s * .14, -.235, .87, [0, 0, s * -.35], [1.2, .42, .5])); },
};

// Robotu karaktere çevirir. bot.own: gövdenin malzemeleri (maskot3d.js torso).
export function become(code, bot) {
  const C = natural(code); if (!C.id || bot.own) return bot; const k = new Kit(bot), S = sleeves(code, bot), coat = C.fur ? k.cloth(C.fur) : k.mat(C.ten, { roughness: .55, clearcoat: .15 }), head = bot.head, visor = bot.visor;
  for (const o of [...head.children]) if (o !== visor) o.removeFromParent(); k.add(head, new SphereGeometry(1, 64, 44), coat, 0, 0, 0, null, [1, .83, .9]); const ant = bot.ant = new Group(); head.add(ant); bot.paint = painter(C); bot.key = '';
  visor.material.dispose(); visor.material = new MeshPhysicalMaterial({ map: bot.ftex, transparent: true, depthWrite: false, roughness: .5, clearcoat: .3 }); visor.scale.setScalar(1.008); visor.renderOrder = 1; visor.castShadow = false;
  if (C.fur) BEASTS[C.id](k, head, ant, coat, C); else { STYLES[C.id](k, head, ant, k.mat(C.hair, { roughness: .6, clearcoat: .25 }), C); k.add(head, new SphereGeometry(.085, 18, 12), k.mat(mix(C.ten, '#c0503a', .14), { roughness: .55 }), 0, -.17, .88, null, [1, .85, .8]); if (C.id !== 'basortu') pairs(s => k.add(head, new SphereGeometry(.17, 20, 14), coat, s * 1.0, -.1, -.02, null, [.5, 1.1, .8])); }
  bot.own = { shirt: C.fur ? coat : k.cloth(C.trim), neck: coat, neck2: k.cloth(C.trim), collar: !!C.fur, belly: C.fur ? k.cloth(C.soft) : null };
  // Havada süzülen hali: ışıklı girdap yerine kısa bacakları vardır.
  const body = bot.body, B = bot.own; for (const o of [...body.children]) o.removeFromParent(); for (const o of [...bot.root.children]) if (o.isMesh) o.removeFromParent(); const low = S.part('b').white, shin = S.part('c').white, foot = S.part('a');
  const ring = [-1, -.975, -.88, -.7, -.48, -.27, -.1, 0], wide = [.001, .17, .32, .44, .495, .47, .37, .24]; k.add(body, new LatheGeometry(wide.map((r, i) => ({ x: r, y: ring[i] })), 48), B.shirt); k.add(body, shell(bot.on, .74, 1, .012), low); k.add(body, new SphereGeometry(.4, 28, 18), low, 0, -.84, 0, null, [1, .55, 1]); k.add(body, new CylinderGeometry(.17, .2, .24, 24), B.neck, 0, .02, 0); k.add(body, new TorusGeometry(.27, B.collar ? .07 : .05, 12, 40).rotateX(Math.PI / 2), B.neck2, 0, -.05, 0); if (B.belly) k.add(body, shell(bot.on, .05, .98, .016, -.75, .75), B.belly);
  pairs(s => { k.add(body, new CapsuleGeometry(.155, .1, 8, 18), low, s * .2, -1.05, 0); k.add(body, new CapsuleGeometry(.125, .16, 8, 18), shin, s * .2, -1.22, 0); k.add(body, new SphereGeometry(.17, 22, 14), foot.white, s * .2, -1.4, .05, null, [1, .72, 1.4]); k.add(body, new SphereGeometry(.13, 20, 12), foot.teal, s * .2, -1.41, .2, null, [1.05, .7, .9]); });
  tail(code, bot, body, [0, -.78, -.36], .42); return bot;
}
// Kuyruk gövdenin arkasında durur; sırtında başka bir kuyruk ya da yüzgeç varsa çizilmez.
const TAILS = ['kuyruk', 'tavsan', 'kaplan', 'kopekbaligi', 'tekboynuz'];
export function tail(code, bot, body, [x, y, z], u) {
  const C = natural(code); if (!C.fur || TAILS.includes(BACK[read(code).sirt][0])) return; const k = new Kit(bot), f = k.cloth(C.fur), g = new Group(), long = (c, r, end, tip) => { const pts = [V(0, 0, .1), V(.1, -.25, -.7), V(.35, .25, -1.25), V(.5, 1.0, -1.3)]; k.add(g, taper(pts, r, end, 30, 12), c); if (tip) k.add(g, new SphereGeometry(tip[1], 18, 12), tip[0], .5, 1.02, -1.3); }; g.position.set(x, y, z); g.scale.setScalar(u); body.add(g);
  ({ kedi: () => long(f, .17, .8, [f, .135]), maymun: () => long(f, .13, .8, [f, .11]), aslan: () => long(f, .12, .8, [k.cloth(mix(C.fur, '#7a2c08', .62)), .27]), inek: () => long(f, .1, .8, [k.cloth('#5a4038'), .22]), fil: () => k.add(g, taper([V(0, 0, .1), V(0, -.4, -.45), V(0, -.95, -.5)], .11, .5, 18, 10), f), kopek: () => k.add(g, taper([V(0, 0, .1), V(0, .25, -.6), V(0, .85, -.85)], .19, .3, 20, 12), f),
    kaplan: () => { long(f, .17, .85, [k.cloth(D), .17]); }, tilki: () => { k.add(g, new SphereGeometry(.44, 24, 18), f, .1, .25, -.95, [.9, 0, 0], [.85, .9, 1.7]); k.add(g, new SphereGeometry(.3, 20, 14), k.cloth('#fff6ee'), .1, .82, -1.42, [.9, 0, 0], [.95, .95, 1.3]); }, tavsan: () => k.add(g, new SphereGeometry(.4, 22, 16), k.cloth('#ffffff'), 0, .05, -.3) })[C.id]?.() ?? (['ayi', 'panda', 'koala'].includes(C.id) ? k.add(g, new SphereGeometry(.26, 18, 12), f, 0, .05, -.2) : ['ordek', 'penguen'].includes(C.id) && k.add(g, new ConeGeometry(.32, .7, 18).rotateX(-Math.PI / 2), f, 0, .05, -.4, [.5, 0, 0], [1, .5, 1]));
}
