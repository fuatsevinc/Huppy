// Ayakla top sektir: top ayakla, dizle ve kafayla havada tutulur. Ölçüler body.js'teki gibi S (boy) birimindedir.
// Klasik: üç can, top gittikçe ağırlaşır, havadaki yıldızlar puan verir. Kolay: iri ve yavaş top, 60 saniye, can gitmez, eller de sayılır. Numara: istenen yerle (ayak, diz, kafa) vuran üç puan alır.
import { Game, drawBall, sprite } from './games.js';
import { bodyAt, drawBody } from './body.js';
import { T, fill } from '../i18n/oyun.js';
import './juggle-trip.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const FEET = [[27, 31], [28, 32], [29, 31], [30, 32]];
export const PARTS = ['ayak', 'diz', 'kafa'];
// g: ağırlık, grow ve top: puanla artışı ve sınırı, lift ve up: puan için ayağın kalkması ya da hızı.
export const RULES = {
  klasik: { r: .085, g: 1.35, grow: .02, top: 2.6, lift: .022, up: .25, star: [5, 9] },
  kolay: { r: .125, g: .72, grow: 0, top: 0, lift: .02, up: .12, hands: true, soft: true, art: 'top' },
  numara: { r: .09, g: 1.15, grow: .012, top: .7, lift: .022, up: .25, ask: true },
};

Object.assign(Game.prototype, {
  kickRules() { return RULES[this.mode?.id] || RULES.klasik; },
  kickStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('kick', null, null, this.touch)));
    return { still: null, moved: 0, weak: 0, run: 0, want: 'ayak', wantAt: 0, star: null, starIn: 5, gone: [] };
  },
  // Topa değen yer. lift: ayaktaki duruşa göre ne kadar kalktığı.
  kickTouch(b, f, dt, R) {
    const { S, base } = this, at = i => { const j = this.joint(i); return { x: j.px + (j.x - j.px) * f, y: j.py + (j.y - j.py) * f }; }, up = i => { const j = this.joint(i); return (j.py - j.y) / dt; }, near = b.r + S * .055;
    for (const [q, w] of FEET) if (seg(b, at(q), at(w)) < near) return { part: 'ayak', x: at(w).x, mid: (at(q).x + at(w).x) / 2, up: up(w), lift: base.foot - at(w).y };
    // Düz duran bacağın dizi topu durdurmaz, top önünden geçip ayağa iner; yalnızca kalkan diz vurur.
    // Ayağını kaldıranın dizi de biraz yükselir: ayak istenirken ya da dokunan ayağı seçmişken top dize takılmaz.
    const foot = this.touch ? this.limb === 'ayak' : R.want === 'ayak'; for (const i of [25, 26]) { const lift = base.hip + S * .27 - at(i).y; if (lift > S * (foot ? this.touch ? 9 : .16 : .05) && Math.hypot(b.x - at(i).x, b.y - at(i).y) < near + S * .02) return { part: 'diz', x: at(i).x, up: up(i), lift }; }
    if (Math.hypot(b.x - at(0).x, b.y - at(0).y) < b.r + S * .085) return { part: 'kafa', x: at(0).x, up: 0, lift: this.clock - this.kick_.moved < 1.5 ? S : 0 };
    // Yanda sarkan el sayılmaz, yoksa top hiç ayağa inmez. Kamerasız oyuncunun elleri hep sarkıktır.
    if (R.hands && !this.touch) for (const i of [19, 20]) if ((at(i).y < base.hip - S * .06 || up(i) > S * R.up) && Math.hypot(b.x - at(i).x, b.y - at(i).y) < near + S * .03) return { part: 'el', x: at(i).x, up: up(i), lift: 0 };
    return null;
  },
  // Kımıldamadan duranın kafasına düşen top puan vermez: el, ayak, diz ya da baş yakında yer değiştirmiş olmalı.
  kickMoved(p, Q) {
    const at = [0, 15, 16, 25, 26, 27, 28].map(i => p[i]); if (Q.still && !at.some((a, i) => Math.hypot(a.x - Q.still[i].x, a.y - Q.still[i].y) > this.S * .05)) return;
    Q.moved = Q.still ? this.clock : -9; Q.still = at.map(a => ({ x: a.x, y: a.y }));
  },
  kick(dt) {
    if (this.mode?.id === 'yolculuk') { this.kickTrip(dt); return; }
    const { S, W, body: { p } } = this, R = this.kickRules(), Q = this.kick_ ||= this.kickStart(), hip = mid(p[23], p[24]), G = S * (R.g + Math.min(R.top, this.score * R.grow)); this.stars = this.mode?.stars; let b = this.items[0];
    for (const o of Q.gone) { o.t += dt; o.vy += S * 2 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.vx / o.r * dt; if (o.y > this.floor - o.r && o.vy > 0) { o.y = this.floor - o.r; o.vy *= -.55; } } Q.gone = Q.gone.filter(o => o.t < 1);
    this.kickMoved(p, Q); if (!b) { this.next -= dt; if (this.next > 0) return; b = { kind: R.art || 'futbol', r: S * R.r, x: clamp(hip.x + (Math.random() < .5 ? -1 : 1) * S * .17, S * .1, W - S * .1), y: this.base.nose - S * .1, vx: 0, vy: 0, a: 0, cool: 0 }; this.items.push(b); this.next = 1; }
    if (R.star) this.kickStar(dt, b, hip, Q, R);
    const n = Math.ceil(dt / .012), d = dt / n; b.cool -= dt;
    for (let k = 0; k < n; k++) {
      b.vy += G * d; b.x += b.vx * d; b.y += b.vy * d; b.a += b.vx / b.r * d * .6; if (b.x < b.r && b.vx < 0 || b.x > W - b.r && b.vx > 0) b.vx *= -.8;
      if (b.cool > 0 || b.vy < -S * .1) continue; const hit = this.kickTouch(b, (k + 1) / n, dt, R); if (!hit) continue;
      // Kaldırılan ayak ve diz topu baş hizasına yollar; duran ayak ancak zayıf sektirir ve puan vermez.
      // Havada kıpırdamadan bekleyen ayak da vurmuş sayılmaz. Üst üste üç zayıf sekmeden sonra top yere iner; dar ekranda duranın üstünde sonsuza dek sekiyordu.
      const real = hit.up > S * R.up || hit.lift > S * R.lift && this.clock - Q.moved < 1.5; if (!real && Q.weak >= 3) continue; Q.weak = real ? 0 : Q.weak + 1; if (real) this.kickScore(hit.part, b, Q, R);
      const high = R.ask && Q.want === 'kafa', peak = high ? this.base.nose - S * .3 : R.soft ? this.base.nose + S * .06 : this.base.nose - S * rnd(-.12, .1), rise = Math.max(S * .2, b.y - (real || R.soft ? peak : b.y - S * .28));
      b.vy = -Math.sqrt(2 * G * rise); b.vx = high ? (hip.x - b.x) / (-b.vy / G * 1.6) : clamp((b.x - hit.x) * 1.6 + (hip.x - b.x) * .35 + rnd(-.1, .1) * S, -S * .45, S * .45); if (R.soft) b.vx *= .6;
      b.cool = .25; b.hitAt = this.clock; b.hitN = Math.PI / 2; this.burst(b.x, b.y + b.r, '#ffcb2e', real ? 12 : 4, .6); this.say('kick', 1 + Math.min(10, Q.run) * .03);
    }
    if (b.y > this.floor + b.r) {
      b.dead = true; Q.run = Q.weak = 0; Q.gone.push({ kind: b.kind, r: b.r, x: b.x, y: this.floor - b.r, vx: b.vx, vy: -S * .5, a: b.a, t: 0 });
      if (R.soft) { this.next = .7; this.say('bounce'); } else { this.next = 1.1; this.lose(); }
    }
  },
  kickScore(part, b, Q, R) {
    const { S } = this, asked = R.ask && part === Q.want, x = b.x, y = b.y - b.r * 1.5; Q.run++; this.series = Q.run; this.bestSeries = Math.max(this.bestSeries, Q.run);
    this.gain(asked ? 3 : !R.ask && part === 'kafa' ? 2 : 1, x, y);
    if (asked) { Q.want = PARTS[(PARTS.indexOf(Q.want) + 1 + (Math.random() * 2 | 0)) % 3]; Q.wantAt = this.clock; this.burst(x, b.y, '#7dff9b', 22, 1.1); this.say('star'); }
    // Yere düşürmeden her beşinci vuruş 3 puan ekler.
    if (Q.run % 5 === 0) { this.score += 3; this.pops.push({ t: fill(T.series, { n: Q.run }) + ' +3', x, y: y - S * .12, age: 0, c: '#7dff9b' }); this.say('level'); if (Q.run % 10 === 0) this.confetti(); }
  },
  // Topun geçtiği yüksekliklerde bir yıldız belirir; top değerse puandır.
  kickStar(dt, b, hip, Q, R) {
    const { S, W } = this, s = Q.star; if (!s) { if ((Q.starIn -= dt) <= 0) Q.star = { x: clamp(hip.x + rnd(-.28, .28) * S, S * .12, W - S * .12), y: this.base.nose + rnd(.05, .3) * S, t: 0 }; return; }
    s.t += dt; if (Math.hypot(b.x - s.x, b.y - s.y) < b.r + S * .06) { this.gain(3, s.x, s.y); this.burst(s.x, s.y, '#ffcb2e', 26, 1.2); this.say('star', 1.2); } else if (s.t < 8) return; Q.star = null; Q.starIn = rnd(...R.star);
  },
  // Topun altındaki gölge yükseklikle küçülür; topun nereye ineceğini de gösterir.
  kickDraw(x) {
    for (const b of this.items) b.own = true;   // topları bu oyun kendi çizer
    const trip = !!this.kick_?.save; if (!trip || this.touch && !this.view?.fon && this.kick_.n < 10) this.ground(x); const { S, clock } = this, Q = this.kick_; if (!this.base || !Q) return; const scene = !this.demo && this.view?.scene?.juggles ? this.view.scene : null;
    if (Q.phase !== 'harita') for (const b of this.items) { const h = clamp((this.floor - b.y) / S, 0, 1), r = b.r * (1.35 - h * .6); x.fillStyle = '#0d0a16'; x.globalAlpha = .5 - h * .3; x.beginPath(); x.ellipse(b.x, this.floor, r, r * .24, 0, 0, TAU); x.fill(); x.globalAlpha = 1; }
    if (scene && !this.over && Q.phase !== 'harita') this.kickScene(x, scene, Q, trip);
    for (const o of Q.gone) { x.globalAlpha = 1 - o.t; drawBall(x, o.kind, o.x, o.y, o.r, o.a); } x.globalAlpha = 1;
    if (!scene && Q.phase !== 'harita') for (const b of this.items) drawBall(x, b.kind, b.x, b.y, b.r, b.a, b, clock);
    if (trip) { this.kickTripDraw(x, scene); return; }
    if (Q.star && !scene) { const s = Q.star, z = S * .16 * Math.min(1, s.t * 4, (8 - s.t) * 2) * (1 + .08 * Math.sin(clock * 6)); if (z > 0) { x.save(); x.translate(s.x, s.y); x.rotate(Math.sin(clock * 2) * .2); x.drawImage(sprite('yıldız'), -z / 2, -z / 2, z, z); x.restore(); } }
    if (this.kickRules().ask && !this.over && this.t > 0) this.kickWant(x, Q);
  },
  // Üç boyutlu toplar ve hedefler (juggle3d.js)
  kickScene(x, scene, Q, trip) {
    const { U, W, H, S, clock } = this, dt = clamp(clock - (Q.seen ?? clock), 0, .1); Q.seen = clock; if (this.lives < (Q.had ?? 0)) Q.sad = clock + 1.4; Q.had = this.lives; if (!trip && this.score > (Q.pts ?? 0)) Q.joy = clock + .9; Q.pts = this.score;
    const items = this.items.filter(b => !b.dead).map(b => { const t = clock - (b.hitAt ?? -9); return { kind: b.kind, x: b.x, y: b.y, r: b.r, a: b.a, w: 0, n: b.n ??= Q.no = (Q.no ?? -1) + 1, hit: t < .5 ? Math.exp(-t * 8) * Math.cos(t * 24) : 0, to: b.hitN ?? 0 }; });
    const more = trip ? this.kickTripView() : { goals: Q.star ? [{ k: 'yıldız', x: Q.star.x, x0: Q.star.x, y: Q.star.y, t: Math.min(Q.star.t, 8 - Q.star.t), r: S * .07 }] : [], spikes: [] };
    x.drawImage(scene.render({ items, hoops: [], ...more, depth: items[0]?.kind === 'top' ? 0 : items[0]?.kind === 'yıldıztop' ? 1 : 2, W, H, U, cam: !this.touch, joy: clock < Q.joy || !!Q.end, sad: clock < Q.sad, t: clock, dt }), 0, 0, W, H);
  },
  // İstenen vuruş: küçük figürde o yer yanar, altında adı yazar.
  kickWant(x, Q) {
    const { U, W, H, clock } = this, w = U * .25, h = U * .3, X = U * .045, Y = U * (H > W ? .24 : .215), cx = X + w / 2, s = U * .175, age = clock - Q.wantAt, k = age < .5 ? 1 + .15 * Math.sin(age * TAU) : 1, name = T.juggle[Q.want];
    x.save(); x.translate(cx, Y + h / 2); x.scale(k, k); x.translate(-cx, -Y - h / 2); x.fillStyle = '#0d0a16b8'; x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.beginPath(); x.roundRect(X, Y, w, h, U * .035); x.fill(); x.stroke();
    const p = bodyAt(Q.want === 'ayak' ? { ar: 50, al: 50, tr: 30, sr: 40 } : Q.want === 'diz' ? { ar: 50, al: 50, tr: 85, sr: 5 } : { ar: 40, al: 40 }, cx, Y + h * .41, s); drawBody(x, p, s, { bones: false });
    const o = Q.want === 'ayak' ? p[31] : Q.want === 'diz' ? p[25] : p[0]; x.fillStyle = '#ffcb2e'; x.strokeStyle = INK; x.lineWidth = U * .004; x.beginPath(); x.arc(o.x, o.y, U * (.02 + .004 * Math.sin(clock * 7)), 0, TAU); x.fill(); x.stroke();
    const z = Math.min(U * .046, w / name.length * 1.5); x.font = `700 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(name, cx, Y + h * .88); x.restore();
  },
});
