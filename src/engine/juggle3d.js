// Ayakla top sektir'in üç boyutlu parçaları: dikişli toplar, altın halka, yıldız, balon ve dikenli balon. Kurallar juggle.js ve juggle-trip.js'te ekran noktalarıyla kalır; toplar ve izdüşüm Bounce'tandır.
import { Group, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, TorusGeometry } from 'three';
import { Bounce } from './bounce3d.js';
const TAU = Math.PI * 2, DEEP = 17, GAP = 2.1, SPIKE = 5, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), HUES = ['#ff3d5a', '#1e7bff', '#1fc24a', '#ff8a14', '#b14bff'];
export async function open() { return new Juggle(); }

export class Juggle extends Bounce {
  build() {
    super.build(); this.juggles = true; const gold = new MeshPhysicalMaterial({ color: '#ffb81c', metalness: .8, roughness: .2, clearcoat: 1, emissive: '#c96a00', emissiveIntensity: .45 }), lamp = new MeshBasicMaterial({ color: '#fff4c2', toneMapped: false });
    // Halka: yarıçapı 1, üstünde sırayla yanan lambalar
    this.rings = [0, 1].map(() => { const g = new Group(), t = new Group(); g.add(t); g.tilt = t; this.solid(new TorusGeometry(1, .075, 20, 96).rotateX(Math.PI / 2), gold, t, 0, 0, 0); g.lamps = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, o = this.solid(new SphereGeometry(.05, 12, 8), lamp, t, Math.cos(a) * 1.03, .05, Math.sin(a) * 1.03); o.castShadow = false; return o; }); g.visible = false; this.s.add(g); return g; });
    this.medals = [0, 1].map(() => { const g = new Group(); this.solid(this.star, this.gold, g, 0, 0, 0); g.visible = false; this.s.add(g); return g; }); for (let i = 0; i < SPIKE + 2; i++) this.balloon(i); this.fresh = true;
  }
  render(v) {
    this.props = v; if (this.fresh) { const all = [...this.rings, ...this.medals]; all.forEach(g => { g.visible = true; }); this.fresh = false; } return super.render(v);
  }
  // Maskotla birlikte, sahne çizilmeden hemen önce yerleşir.
  cheer(U, cam, joy, sad, t, dt) {
    super.cheer(U, cam, joy, sad, t, dt); const { goals = [], spikes = [], depth = 2 } = this.props, k = this.k, z = -depth * GAP, d = (DEEP - z) / DEEP; for (const g of [...this.rings, ...this.medals]) g.visible = false;
    const put = (g, o, size) => { const q = this.at(o.x, o.y), e = clamp(o.t * 4, .02, 1), R = o.r * size / k * d * (1 + .25 * Math.sin(e * Math.PI)) * e; g.visible = true; g.position.set(q.x * d, q.y * d, z); g.scale.setScalar(R); return q; };
    goals.forEach((o, i) => {
      if (o.k === 'halka') { const g = this.rings[i], q = put(g, o, 1); g.tilt.rotation.x = .27 + Math.atan2(q.y, DEEP); g.lamps.forEach((l, n) => l.scale.setScalar((n + (t * 8 | 0)) % 3 ? .8 : 1.7)); }
      else if (o.k === 'yıldız') { const g = this.medals[i]; put(g, o, 2.2); g.rotation.set(0, Math.sin(t * 2.4 + o.x0) * .7, Math.sin(t * 1.7) * .12); }
      else { const b = this.balloon(i), w = o.t * 2; put(b.g, o, 1); b.g.rotation.set(.06, Math.sin(w * .5) * .25, Math.sin(w) * .08); this.dress1(b, { type: '', col: HUES[o.c], fade: 1, mark: -1, left: 0, w }, t); b.rope.scale.y = .7; }
    });
    spikes.forEach((o, i) => { const b = this.balloon(SPIKE + i), w = o.t * 2; put(b.g, o, 1); b.g.rotation.set(.06, t * .5, Math.sin(w) * .08); this.dress1(b, { type: 'diken', col: '#3a2f55', fade: 1, mark: -1, left: 0, w }, t); b.rope.scale.y = .5; });
  }
}
