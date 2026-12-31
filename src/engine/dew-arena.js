// Büyüyen damla'nın çevrimiçi yaprağı: 40 ve daha çok damla aynı yaprakta. Kurallar net/pond.js içinde; bağlantı, adlar, sıralama, harita ve turbo düğmesi snake-arena.js ile ortaktır.
// Görüntü tek kişilik oyunundur: gelen bilgi her karede dew_ içine yazılır, dew3d.js ya da düz çizim onu gösterir.
import { Game } from './games.js';
import { boardText } from './checkers.js';
import { FOV, TILT } from './dew.js';
import { KITS } from './snake-arena.js';
import { BURR, BURRS, glide, HX, HY, size, WIDE } from '../net/pond.js';
import { D } from '../net/field.js';
import { T } from '../i18n/oyun.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TONES = ['#ff6f9c', '#ffab2e', '#a874ff', '#c6e02f', '#ff7a4a'];
KITS.dew = { keep: 'pondKeep', fix: 'pondFix', see: 'pondSee', at: 'pondAt', land: 'pondLand' };
Object.assign(Game.prototype, {
  pondKeep(A) { const M = A.me; return M ? { ...(M.state === 'yuru' && { x: M.x, y: M.y }), m: M.m, got: A.got || 0, falls: A.falls || 0 } : {}; },
  pondStart() { return { seed: 1, n: 0, t: 0, age: 0, level: 0, leaf: 1, lost: 0, win: 0, zoom: 0, wide: WIDE, me: null, drops: [], food: [], burrs: BURRS.map(b => ({ ...b, z: b.y, hit: 0 })), look: null, all: new Map() }; },
  // Kendi damlamız hemen kayar; sunucudaki yeri kısa süre önceki yerimizle karşılaştırılır, arası açıldıysa yavaşça oraya kaydırılır.
  pondFix(A, p) {
    const M = A.me, state = p.down ? 'yutuldu' : 'yuru'; if (!M || M.fix || M.state !== state) { A.me = { id: A.id, x: p.x, y: p.y, m: p.m, n: p.n, vx: 0, vy: 0, ang: p.ang, aim: M?.aim ?? null, rest: 0, dash: 0, soft: p.soft, state, path: [] }; return; }
    M.soft = p.soft; M.n = p.n; M.m += (p.m - M.m) * .5; if (p.down) return; const best = [M, ...M.path].reduce((b, q) => D(q, p) < D(b, p) ? q : b), e = { x: p.x - best.x, y: p.y - best.y }; if (Math.hypot(e.x, e.y) > 5) { M.x = p.x; M.y = p.y; M.vx = M.vy = 0; M.path = []; return; }
    for (const q of [M, ...M.path]) { q.x += e.x * .16; q.y += e.y * .16; }
  },
  pond(dt, hands) {
    this.stars = this.mode.stars; const A = this.arena_ || this.arenaOpen(), Q = this.dew_?.all ? this.dew_ : this.dew_ = this.pondStart(); A.t += dt; A.happy += dt; A.seen = performance.now(); Q.t += dt; Q.age += dt; if (!A.me) return;
    if (this.ending > 0 || this.caught_) { this.arenaRest = true; A.dir = null; } this.arenaAim(A, this.arenaTurbo(A, hands)); A.link.step(dt, A.dir ?? null, performance.now(), A.turbo); const M = A.me; M.aim = A.dir ?? null; M.turbo = A.turbo && M.m > 5;
    if (M.state === 'yuru') { M.leap = false; const h = Math.min(dt, .1); glide(M, h); if (M.leap) this.say('whoosh', .7); M.path.unshift({ x: M.x, y: M.y, t: Q.t }); while (M.path.length && Q.t - M.path.at(-1).t > .6) M.path.pop(); }
    this.pondShow(A, Q, Math.min(dt, .1));
    if (A.gain) { const at = this.pondSee(M), big = A.gain > 4; this.series += A.gain; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(A.gain, at.x, at.y); if (big) { this.burst(at.x, at.y, '#7fe7ff', 20); this.say('splash', .8); } else if (A.gain > 2) this.say('catch'); else if (Q.t - (Q.rang ?? -1) > .07) { Q.rang = Q.t; this.say('slice', .22); } A.gain = 0; }
    if (A.fell) { A.fell = false; A.hurt = 0; Q.lost++; this.shake = .28; const at = this.pondSee(M); this.burst(at.x, at.y, '#7fe7ff', 26); this.say('splash'); this.lose(1.3); } if (A.hurt != null && (A.hurt += dt) > 1.7) A.hurt = null;
    A.first = A.rank === 1 && M.m > 12; if (A.first && !A.crowned) { A.crowned = true; this.confetti(); this.say('star'); } else if (A.rank > 3) A.crowned = false;
  },
  // Gelen bilgiyi tek kişilik oyunun anladığı biçime çevirir. foe: öbür damlalar, want: baktığı yer.
  pondShow(A, Q, h) {
    const M = A.me, live = new Set(), soft = 1 - Math.exp(-h * 8), me = Q.me ||= { look: size(M.m), gone: 0 }; if (me.id !== A.id) { Q.all.clear(); me.id = A.id; } Object.assign(me, { x: M.x, z: M.y, vx: M.vx, vz: M.vy, m: M.m, gone: M.state === 'yuru' ? 0 : 1, inv: M.soft ? 1 : 0, dash: M.dash || 0 }); if (me.gone) me.look = .3; me.look += (size(M.m) - me.look) * soft;
    for (const p of this.arenaOthers(A)) { if (p.down) continue; live.add(p.id); let o = Q.all.get(p.id); if (!o) Q.all.set(p.id, o = { foe: p.id + 1, tone: p.id % 5, look: size(p.m), gone: 0, inv: 0, x: p.x, z: p.y, born: Q.t - .3 }); const k = Math.max(h, .001), vx = (p.x - o.x) / k, vz = (p.y - o.z) / k; o.vx = (o.vx || 0) + (clamp(vx, -20, 20) - (o.vx || 0)) * .2; o.vz = (o.vz || 0) + (clamp(vz, -20, 20) - (o.vz || 0)) * .2; Object.assign(o, { x: p.x, z: p.y, m: p.m, inv: p.soft ? 1 : 0, want: { x: p.x + Math.cos(p.ang) * 5, z: p.y + Math.sin(p.ang) * 5 } }); o.look += (size(p.m) - o.look) * soft; }
    for (const id of Q.all.keys()) if (!live.has(id)) Q.all.delete(id); Q.drops = [me, ...Q.all.values()]; Q.food = [...A.food.values()]; for (const f of Q.food) f.born ??= A.t < 1 ? -9 : Q.t;
    const wide = Q.look; if (!wide || Math.hypot(wide.x - M.x, wide.z - M.y) > 25) Q.look = { x: M.x, z: M.y }; const k = 1 - Math.exp(-h * 4.5); Q.look.x += (clamp(M.x, -HX + 5, HX - 5) - Q.look.x) * k; Q.look.z += (clamp(M.y, -HY + 4, HY - 4) - Q.look.z) * k; if (Q.zoom) Q.zoom += (this.dewSpan(Q) - Q.zoom) * (1 - Math.exp(-h * 2));
  },
  // Yaprakla ekran arası. up: adın yazılacağı yer, damlanın üst kenarıdır.
  pondSee(o, up = 0) { const M = this.arena_, r = up ? size(o.m || (o.id === M.id && M.me?.m) || 4) * 1.25 + .5 : 0; return this.dewPoint(o.x, o.y - r); },
  pondAt(p) { const C = this.dewCam(), f = this.H / 2 / Math.tan(FOV * Math.PI / 360), u = (p.x - this.W / 2) / f, v = (this.H / 2 - p.y) / f, s = Math.sin(TILT), c = Math.cos(TILT), dy = v * c - s, dz = -v * s - c, k = dy < -.05 ? C.y / -dy : C.y / .05; return { x: C.x + u * k, y: C.z + dz * k }; },
  pondLand() { return { w: HX * 2, h: HY * 2, ox: HX, oy: HY, dot: '#ffffffb0', color: '#1e5428d8', places: BURRS.map(b => ({ x: b.x, y: b.y, r: BURR, c: '#7a5231' })), tone: (id, me) => me ? '#7fe7ff' : TONES[id % 5] }; },
  // Çizimden önce: oyun daha başlamadan bağlantı kurulur ve ilk durum gösterilir. false: gösterecek bir şey yok.
  pondReady() {
    if (this.over && !this.arena_) return !!this.dew_?.me; const A = this.arena_ || this.arenaOpen(), Q = this.dew_?.all ? this.dew_ : this.dew_ = this.pondStart(); if (this.over) { this.arenaShut(A); this.arena_ = null; return !!Q.me; }
    const now = performance.now(); A.seen = now; if (!A.t && !A.link.field) A.link.step(0, null, now); if (!A.me) { return false; } if (!Q.me || !A.t) this.pondShow(A, Q, .02); return true;
  },
  pondOver(x) {
    const A = this.arena_, M = A.me; if (!M || this.caught_) return; const P = this.snakePlace(), others = this.arenaOthers(A); x.save(); this.arenaTags(x, M.state === 'yuru' ? [...others, M] : others, P); if (this.kol && A.dir != null && A.hurt == null) this.arenaArrow(x, A, P); this.arenaBoard(x, A, P); if (this.touch) this.arenaButton(x, A); const s = this.pondWord(); if (s) boardText(x, s, P.text, A.hurt != null ? '#ffd0d6' : '#fff'); x.restore();
  },
  pondWord() { const A = this.arena_, w = T.pond, a = T.arena; if (A.hurt != null) return this.lives > 0 ? w.hit : w.last; if (A.dir == null) return this.wait > 0 ? '' : this.kol ? a.goStick : this.touch ? a.goTouch : a.goHand; if (A.t < 9) return w.eat; if (A.t < 17) return w.care; if (A.t < 40 && !A.boosted && A.link.fast) return this.touch ? w.boost : w.fist; return A.first ? w.first : ''; },
});
