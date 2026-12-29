// Robot koşusunun yol nesneleri. Ölçüler props.js ile aynıdır: ortası (0, 0), yarıçapı 80. Yola basan yer y = 74'tedir; hepsi arkadan ve biraz yukarıdan görünür.
import { THREE, V, G, at, ball, bar, box, slab, mat, blob, egg, reseed, rand } from './kit.js';
const shiny = (c, o = {}) => mat(c, { roughness: .22, clearcoat: 1, ...o }), lit = c => mat(c, { emissive: c, emissiveIntensity: .55, roughness: .25 }), VIEW = .24;
const cyl = (r, h, m) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64), m);
const bolt = m => slab([[8, -34], [-20, 6], [-3, 6], [-9, 34], [20, -8], [3, -8]], 7, 2, m);
// Yüksekliği h olan eğik çizgili tahta.
const striped = (w, h, d, a, b) => G(box(w, h, d, 9, shiny(a)), ...Array.from({ length: Math.floor(w / 34) }, (_, i) => { const X = (i - (Math.floor(w / 34) - 1) / 2) * 34, k = h * .24; return at(slab([[-9 - k, h * .43], [5 - k, h * .43], [9 + k, -h * .43], [-5 + k, -h * .43]], 1.6, .4, shiny(b)), X, 0, d / 2 + 2.6); }));
export const RUNNER_ART = {
  // Toplanan pil.
  pil: () => at(G(cyl(41, 108, shiny('#1fbf55')), at(cyl(42.5, 22, shiny('#ffcb2e')), 0, -48, 0), at(cyl(42.5, 12, shiny('#12305a')), 0, 50, 0), at(cyl(17, 20, mat('#dfe6f5', { metalness: .7, roughness: .22 })), 0, -68, 0), at(bolt(lit('#fff27a')), 0, 5, 42)), 0, 6, 0, .16, 0, .14),
  // Üstünden zıplanan çit.
  'r-çit': () => at(G(at(striped(146, 36, 16, '#ff8a14', '#ffffff'), 0, 36, 0), ...[-58, 58].map(X => G(at(box(15, 66, 20, 6, shiny('#4a2f8a')), X, 44, 0), at(ball(10, lit('#ffe45c')), X, 6, 0), at(box(26, 9, 46, 4, shiny('#2a1f5a')), X, 74, 0)))), 0, 0, 0, VIEW),
  // Altından kayılan kemer: üst yarısı kapalı, altı açık.
  'r-kemer': () => at(G(...[-68, 68].map(X => G(at(box(16, 150, 20, 7, shiny('#0c94a6')), X, 0, 0), at(box(28, 9, 44, 4, shiny('#0a5f78')), X, 74, 0), at(ball(11, lit('#7df3ff')), X, -76, 0))), at(box(134, 62, 18, 12, shiny('#7a3cff')), 0, -36, 0), ...[-38, 0, 38].map(X => at(slab([[-13, -15], [0, -4], [13, -15], [13, 1], [0, 13], [-13, 1]], 4, 1.5, lit('#ffe45c')), X, -36, 12)), at(box(134, 9, 22, 4, shiny('#4a1fb0')), 0, -3, 0)), 0, 0, 0, VIEW),
  // Yanından geçilen kutu kulesi.
  'r-kule': () => { const crate = (s, a, b, m) => G(box(s, s, s, 10, shiny(a)), ...[-1, 1].flatMap(k => [at(box(s * .98, s * .15, 5, 3, shiny(b)), 0, k * s * .39, s / 2 + 1), at(box(s * .15, s * .98, 5, 3, shiny(b)), k * s * .39, 0, s / 2 + 1)]), at(m, 0, 0, s / 2 + 3)), ex = c => G(at(box(10, 44, 5, 5, lit(c)), 0, 0, 0, 0, 0, .78), at(box(10, 44, 5, 5, lit(c)), 0, 0, 0, 0, 0, -.78)); return at(G(at(crate(92, '#ff3d5a', '#b81a3c', ex('#fff3b0')), 0, 30, 0), at(crate(58, '#ffb81c', '#d97f00', at(ball(11, lit('#fff')), 0, 0, 0, 0, 0, 0, [1, 1, .4])), 4, -48, -4, 0, .3)), 0, 0, 0, VIEW, 0, 0); },
  // Yolun iki yanındaki uçan ada.
  'r-ada': () => { const grass = mat('#58c84a', { roughness: .7, clearcoat: 0 }), rock = mat('#a5764e', { roughness: .85, clearcoat: 0 }), leaf = mat('#2fae5a', { roughness: .65, clearcoat: .1 }); reseed(5);
    return at(G(blob([egg(V(0, 34, 0), 60, 24, 38), egg(V(-14, 52, 0), 36, 28, 26), egg(V(18, 58, 4), 24, 26, 20), egg(V(-4, 74, 0), 14, 18, 12)], 9, rock), at(ball(1, grass), 0, 22, 0, 0, 0, 0, [72, 15, 46]), bar(V(-16, 18), V(-14, -18), 7, mat('#8a5a34', { roughness: .8 })), blob([egg(V(-14, -40, 0), 34, 30, 28), egg(V(-36, -24, 6), 20, 18, 18), egg(V(10, -26, 6), 22, 18, 18)], 8, leaf), at(ball(1, leaf), 42, 8, 14, 0, 0, 0, [17, 13, 13]), ...Array.from({ length: 6 }, (_, i) => at(ball(4.2, mat(['#ff5a8a', '#ffe45c', '#ffffff'][i % 3])), rand(-52, 56), rand(14, 22), rand(26, 40)))), 0, 0, 0, .16); },
};
