// Robotlar Eve Dönüyor'un simgeleri: oyunun üç boyutlu sahnesindeki modellerin aynısı.
import { THREE, G, at } from './kit.js';
import { house, mini, part } from '../../src/engine/homeward3d.js';
const show = (m, y, s, ry = -.45, rx = .22) => G(at(G(at(m, 0, y, 0)), 0, 0, 0, rx, ry, 0, s));
const bot = () => { const g = new THREE.Group(); mini().forEach(([b, m], i) => { for (const x of i === 4 ? [-.18, .18] : [0]) { const o = new THREE.Mesh(b, i ? m : m.clone()); if (!i) o.material.color.set('#ff7a3d'); o.position.x = x; g.add(o); } }); return g; };
export const EVE_ART = { tahta: () => show(part('tahta'), .9, 128, -.5, .45), yay: () => show(part('yay'), .24, 178, -.4, .4), don: () => show(part('don'), .46, 158, -.3, .1), 'şemsiye': () => show(part('semsiye'), .46, 142, -.3, .12), 'kürek': () => show(part('kurek'), .44, 150, -.35, .1), robot: () => show(bot(), .8, 92, .5, .1), 'kulübe': () => show(house(), .66, 110, -.4, .12) };
