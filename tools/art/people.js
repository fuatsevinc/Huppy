// Eller ve karakterler. Duruşlar oyunların kendi nokta düzeninden gelir.
import { THREE, V, G, at, ball, blob, cap, egg, mat, tube, lerp, TAU, bar } from './kit.js';
import { handAt } from '/src/engine/hand.js';
import { bodyAt } from '/src/engine/body.js';
export const SKIN = ['#ffc9a3', '#c98352', '#8a5233', '#f2b184'];
const skin = c => mat(c, { roughness: .52, clearcoat: .25, clearcoatRoughness: .4, sheen: .3, sheenColor: '#ff9a7a', sheenRoughness: .5 });
const cloth = c => mat(c, { roughness: .62, clearcoat: .1, sheen: .25, sheenColor: c, sheenRoughness: .5 });

const CURLED = { point: [9, 13, 17], scissors: [13, 17], three: [17] };
export function hand(pose, x, y, s, turn = 0, flip = false, { tone = SKIN[0], sleeve = '#1e7bff', cuff = '#fff', z = 60 } = {}) {
  const l = handAt(pose, x, y, s, turn, flip), Z = Array(21).fill(0); Z[2] = .05; Z[3] = .1; Z[4] = .13; for (const b of CURLED[pose] || []) { Z[b + 1] = .13; Z[b + 2] = .22; Z[b + 3] = .16; } if (CURLED[pose]) { Z[3] = .2; Z[4] = .29; }
  const p = l.map((q, i) => V(q.x, q.y, z + Z[i] * s)), r = s * .083, F = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]], palm = [];
  for (const i of [5, 9, 13, 17]) palm.push(cap(p[0].clone().lerp(p[i], .2), p[i], s * .125, s * .095)); palm.push(cap(p[0], p[1], s * .12, s * .115), cap(p[1], p[2], s * .115, s * .095));
  const down = V(Math.sin(turn) * -s, Math.cos(turn) * s).setZ(0), wrist = p[0].clone().addScaledVector(down, .42); palm.push(cap(p[0], wrist, s * .125, s * .12));
  // Parmaklar avuçla yumuşak birleşir, ama birbirine yapışmaz.
  const fingers = F.map((f, k) => blob(f.slice(1).map((j, i) => cap(p[f[i]], p[j], r * (k ? 1 : 1.12) * (1.04 - i * .04), r * (k ? 1 : 1.12) * (1 - i * .04))), s * .03, skin(tone), 60));
  const arm = p[0].clone().addScaledVector(down, 1.9), c0 = p[0].clone().addScaledVector(down, .36), c1 = p[0].clone().addScaledVector(down, .47);
  return G(blob(palm, s * .1, skin(tone), 80), fingers, blob([cap(c1, arm, s * .175, s * .21)], 1, cloth(sleeve), 60), blob([cap(c0, c1, s * .178, s * .182)], 1, cloth(cuff), 60));
}

const HAIR = {
  kisa: (c, r) => [egg(c.clone().add(V(0, -r * .28, -r * .2)), r * 1.05, r * .86, r * .98), egg(c.clone().add(V(-r * .4, -r * .78, r * .36)), r * .46, r * .3, r * .42), egg(c.clone().add(V(r * .15, -r * .86, r * .4)), r * .56, r * .3, r * .4)],
  topuz: (c, r) => [egg(c.clone().add(V(0, -r * .24, -r * .22)), r * 1.06, r * .9, r), egg(c.clone().add(V(0, -r * 1.22, -r * .1)), r * .42, r * .4, r * .4), egg(c.clone().add(V(-r * .3, -r * .74, r * .4)), r * .56, r * .28, r * .36), egg(c.clone().add(V(r * .45, -r * .68, r * .36)), r * .44, r * .26, r * .36)],
  kivircik: (c, r) => Array.from({ length: 34 }, (_, i) => { const u = (i + .5) / 34, a = i * 2.4, y = 1 - u * 1.25, q = Math.sqrt(Math.max(0, 1 - y * y)), zz = Math.sin(a) * q; return zz > .45 && y < .55 ? null : egg(c.clone().add(V(Math.cos(a) * q * r * .98, -y * r * .98, zz * r * .95 - r * .08)), r * .33, r * .33, r * .33); }).filter(Boolean),
  uzun: (c, r) => [egg(c.clone().add(V(0, -r * .22, -r * .24)), r * 1.08, r * .92, r), cap(c.clone().add(V(-r * .86, 0, -r * .2)), c.clone().add(V(-r * 1.0, r * 1.05, -r * .2)), r * .3, r * .22), cap(c.clone().add(V(r * .86, 0, -r * .2)), c.clone().add(V(r * 1.0, r * 1.05, -r * .2)), r * .3, r * .22), egg(c.clone().add(V(-r * .36, -r * .76, r * .4)), r * .54, r * .27, r * .36), egg(c.clone().add(V(r * .4, -r * .74, r * .4)), r * .5, r * .27, r * .36)],
};
// look: { tone, hair, hairColor, shirt, shorts, shoes, band, gloves, face: 'gul' | 'ac' }
export function person(q, x, y, S, look = {}, depth = {}) {
  const { tone = SKIN[0], hair = 'kisa', hairColor = '#3a2218', shirt = '#ffcb2e', shorts = '#1e2a5a', shoes = '#ff3d5a', band, gloves, face = 'gul', lean = 0 } = look;
  const b = bodyAt(q, x, y, S), dz = { 13: .03, 14: .03, 15: .07, 16: .07, 25: .03, 26: .03, 27: 0, 28: 0, ...depth }, p = b.map((o, i) => V(o.x, o.y, (dz[i] || 0) * S)), r = S * .135, neck = p[11].clone().lerp(p[12], .5), hd = neck.clone().add(V(lean * S, -S * .165, S * .03)), sk = skin(tone), g = G();
  for (const [s, e, w] of [[11, 13, 15], [12, 14, 16]]) {
    g.add(blob([cap(p[s], p[e], S * .044, S * .038), cap(p[e], p[w], S * .038, S * .034)], S * .02, sk, 60)); const d = p[w].clone().sub(p[e]).normalize(), c = p[w].clone().addScaledVector(d, S * .035), n = new THREE.Vector3(-d.y, d.x, 0).multiplyScalar(s === 11 ? 1 : -1), gl = gloves ? 1.45 : 1;
    g.add(blob([egg(c, S * .05 * gl, S * .05 * gl, S * .042 * gl), cap(c, c.clone().addScaledVector(d, S * .03 * gl), S * .04 * gl, S * .036 * gl), cap(c, c.clone().addScaledVector(n, S * .05 * gl).addScaledVector(d, S * .015), S * .02 * gl, S * .017 * gl)], S * .025, gloves ? mat(gloves) : sk, 50));
    if (gloves) g.add(bar(p[w].clone().addScaledVector(d, -S * .035), p[w].clone().addScaledVector(d, -S * .012), S * .05, mat('#fff')));
    g.add(blob([cap(p[s], p[s].clone().lerp(p[e], .62), S * .062, S * .06)], 1, cloth(shirt), 40));
  }
  const hip = p[23].clone().lerp(p[24], .5), waist = hip.clone().add(V(0, -S * .07));
  for (const [h, k, a, t] of [[23, 25, 27, 31], [24, 26, 28, 32]]) {
    g.add(blob([cap(p[h], p[k], S * .058, S * .05), cap(p[k], p[a], S * .048, S * .038)], S * .02, sk, 60)); g.add(blob([cap(p[h], p[h].clone().lerp(p[k], .62), S * .082, S * .078)], 1, cloth(shorts), 50));
    const d = p[a].clone().sub(p[k]).normalize(), out = h === 23 ? 1 : -1; g.add(bar(p[a].clone().addScaledVector(d, -S * .05), p[a].clone().addScaledVector(d, -S * .005), S * .043, cloth('#fff')));
    const f = p[a].clone().addScaledVector(d, S * .03), toe = f.clone().add(V(out * S * .055, S * .012, S * .075)); g.add(blob([egg(f, S * .052, S * .046, S * .056), cap(f, toe, S * .047, S * .044)], S * .03, mat(shoes), 50)); g.add(blob([cap(f.clone().add(V(-out * S * .012, S * .037, -S * .01)), toe.clone().add(V(out * S * .004, S * .03, S * .008)), S * .036, S * .036)], 1, mat('#fff'), 40));
  }
  g.add(blob([cap(p[23], p[24], S * .085, S * .085), cap(p[23].clone().add(V(0, -S * .03)), p[24].clone().add(V(0, -S * .03)), S * .08)], S * .03, cloth(shorts), 50));
  g.add(blob([cap(p[11].clone().lerp(neck, .22), p[12].clone().lerp(neck, .22), S * .074), cap(p[11].clone().lerp(neck, .45).add(V(0, S * .03)), p[23].clone().add(V(S * .005, -S * .055)), S * .09, S * .084), cap(p[12].clone().lerp(neck, .45).add(V(0, S * .03)), p[24].clone().add(V(-S * .005, -S * .055)), S * .09, S * .084)], S * .05, cloth(shirt), 80)); g.add(bar(neck.clone().add(V(0, -S * .02)), hd, S * .042, sk));
  // yüz
  const skull = blob([egg(hd, r, r * .98, r * .94), egg(hd.clone().add(V(0, r * .3, r * .1)), r * .86, r * .66, r * .8), egg(hd.clone().add(V(-r, r * .1)), r * .17, r * .22, r * .12), egg(hd.clone().add(V(r, r * .1)), r * .17, r * .22, r * .12)], r * .12, sk, 80); g.add(skull, blob(HAIR[hair](hd, r), r * .14, mat(hairColor, { roughness: .5, clearcoat: .4 }), 90));
  // Yüz parçaları kafanın yüzeyine, izleyiciye bakan ışının değdiği noktaya konur.
  const ray = new THREE.Raycaster(), on = (X, Y, k = 1) => { const o = hd.clone().add(new THREE.Vector3(X * r, -Y * r, r * 4)); ray.set(o, new THREE.Vector3(0, 0, -1)); const h = ray.intersectObject(skull)[0]; o.z = (h ? h.point.z : hd.z + r * .5) + (k - .97) * r; return o; }, dark = mat('#231432', { roughness: .15, clearcoat: 1 });
  for (const s of [-1, 1]) { const e = ball(r * .13, dark, 32); e.position.copy(on(s * .35, .1, .97)); e.scale.set(1, 1.3, .5); const h = ball(r * .045, new THREE.MeshBasicMaterial({ color: '#fff' }), 16); h.position.copy(on(s * .35 - .04, .03, 1.05)); h.userData.noShadow = true; const c = ball(r * .15, mat('#ff7f86', { transparent: true, opacity: .55, clearcoat: 0 }), 24); c.position.copy(on(s * .56, .36, .93)); c.scale.set(1, .7, .4); c.userData.noShadow = true; const br = tube([on(s * .22, -.2, 1.0), on(s * .36, -.27, 1.0), on(s * .5, -.2, 1.0)], r * .035, mat(hairColor)); g.add(e, h, c, br); }
  if (face === 'ac') { const m = ball(r * .2, mat('#7a1630', { roughness: .4 }), 32); m.position.copy(on(0, .47, .93)); m.scale.set(1.15, .95, .4); const t = ball(r * .12, mat('#ff6f8b'), 24); t.position.copy(on(0, .56, .96)); t.scale.set(1.1, .6, .4); g.add(m, t); } else g.add(tube([on(-.24, .4), on(-.12, .5), on(0, .53), on(.12, .5), on(.24, .4)], r * .04, mat('#7a1630')));
  g.add(at(ball(r * .1, sk, 24), 0, 0)); g.children.at(-1).position.copy(on(0, .27, 1.0));
  if (band) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 1.03, r * .12, 20, 90), cloth(band)); t.position.copy(hd).add(V(0, -r * .36, -r * .02)); t.rotation.x = Math.PI / 2 - .12; t.scale.set(.97, .95, 1.5); g.add(t); }
  return g;
}
