// Zıpzıp Atölyesi'nin simgeleri: oyunun üç boyutlu sahnesindeki modellerin aynısı.
import { THREE, G, at } from './kit.js';
import { jar, machine, rubber } from '../../src/engine/boing3d.js';
import { TINTS, pile } from '../../src/engine/boing.js';
const show = (m, y, s, ry = -.35, rx = .2) => G(at(G(at(m, 0, y, 0)), 0, 0, 0, rx, ry, 0, s));
const ball = (c, r = 1) => { const m = rubber(); m.color.set(c); return new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); };
const heap = () => { const g = new THREE.Group(), L = pile(45); g.add(jar()); L.balls.slice(0, 40).forEach(b => { const o = ball(TINTS[b.c], L.r * .97); o.position.set(b.x, b.y, b.z); o.rotation.set(b.x * 9, b.z * 9, 0); g.add(o); }); return g; };
export const ZZ_ART = { mini: () => show(machine('mini'), .8, 100, .3, .15), cark: () => show(machine('cark'), .76, 108), topcu: () => show(machine('topcu'), .68, 112, -.25, .15), yay: () => show(machine('yay'), .7, 116, -.3, .3), gokkusagi: () => show(machine('gokkusagi'), .7, 118, -.25, .15), top: () => show(ball('#2f8fff'), 0, 84, .4, .3), kavanoz: () => show(heap(), .92, 88, .2, .14) };
