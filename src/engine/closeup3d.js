// "Yakından bak" ekranının üç boyutlu görüntüsü. Modeller, oyun resimlerini üreten tools/art kodundan bu cihazda kurulur; ayrı model dosyası inmez.
// Yalnızca gezegenlerin boyanmış yüzeyleri dosyadan gelir (public/sprites/kure-*.webp), çünkü onları telefonda boyamak saniyeler sürer.
import { THREE, detail, ENV, G, RENDERER, SKINS, STUDIO } from '../../tools/art/kit.js';
import { PLANET_ART } from '../../tools/art/planets.js';
import { PROPS } from '../../tools/art/props.js';
import { spriteFile, spriteUrl } from './games.js';
const KEEP = 4, NAMES = new Map(Object.keys(PROPS).map(n => [spriteFile(n), n])); void STUDIO;
detail(.6);

export class Viewer {
  constructor(root) {
    this.root = root; this.made = new Map(); this.r = RENDERER; this.r.shadowMap.enabled = false; this.s = new THREE.Scene(); this.s.environment = ENV; this.s.environmentIntensity = .55;
    const key = new THREE.DirectionalLight('#fff3e0', 2.15), rim = new THREE.DirectionalLight('#bcd4ff', 1.2); key.position.set(-.45, .9, 1.3); rim.position.set(1, .3, -.5); this.s.add(key, rim);
    this.cam = new THREE.PerspectiveCamera(20, 1, 1, 100); this.hold = new THREE.Group(); this.s.add(this.hold);
  }
  has(name) { return NAMES.has(spriteFile(name)); }
  // Modeli kurar. Son birkaç model hazır tutulur, eskileri bellekten silinir.
  async load(name) {
    const old = this.made.get(name); if (old) { this.made.delete(name); this.made.set(name, old); return old; }
    const full = NAMES.get(spriteFile(name)); if (!full) return null; const k = full.slice(2);
    if (full.startsWith('g-') && PLANET_ART[k] && !SKINS.has(k)) { const i = new Image(); i.src = this.root + spriteUrl('kure-' + k); await i.decode(); SKINS.set(k, i); }
    if (this.made.has(name)) return this.made.get(name);
    const [make, opt = {}] = PROPS[full], g = G(make()), box = new THREE.Box3().setFromObject(g, true), mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()); g.position.copy(mid).negate();
    const it = { pivot: G(g), fit: 2 / Math.max(size.x, size.y, size.z * .8), tilt: opt.tilt || 0 }; this.made.set(name, it);
    for (const [n, m] of this.made) { if (this.made.size <= KEEP) break; if (m === it) continue; this.made.delete(n); m.pivot.removeFromParent(); m.pivot.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.bumpMap?.dispose(); }); }
    return it;
  }
  // Nesneyi tam kare bir tuvale çizer; x, y, r ekran pikselidir.
  render(it, W, H, { x, y, r }, { yaw, pitch, zoom }) {
    if (this.W !== W || this.H !== H) { this.W = W; this.H = H; const d = H * 2.8; this.r.setPixelRatio(1); this.r.setSize(W, H, false); Object.assign(this.cam, { fov: 2 * Math.atan(H / 2 / d) * 180 / Math.PI, aspect: W / H, near: d * .2, far: d * 2 }); this.cam.position.set(0, 0, d); this.cam.updateProjectionMatrix(); }
    if (this.hold.children[0] !== it.pivot) { this.hold.clear(); this.hold.add(it.pivot); }
    this.hold.position.set(x - W / 2, H / 2 - y, 0); this.hold.scale.setScalar(r * it.fit * zoom); this.hold.rotation.set(it.tilt + pitch, 0, 0); it.pivot.rotation.y = yaw; this.r.setClearColor(0, 0); this.r.render(this.s, this.cam); return this.r.domElement;
  }
}
