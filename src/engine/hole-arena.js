// Aç delik'in çevrimiçi kasabası: 40 ve daha çok delik aynı büyük kasabada. Kurallar net/burrow.js içinde; bağlantı, adlar, sıralama, harita ve turbo düğmesi snake-arena.js ile ortaktır.
// Görüntü tek kişilik oyunundur: gelen bilgi her karede hole_ içine yazılır, hole3d.js ya da düz çizim onu gösterir.
import { Game } from './games.js';
import { boardText } from './checkers.js';
import { FOV, TILT } from './hole.js';
import { KITS } from './snake-arena.js';
import { around, fits, HX, HY, KINDS, LEAST, part, ride, size, slide, town } from '../net/burrow.js';
import { D } from '../net/field.js';
import { T } from '../i18n/oyun.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TONES = ['#ff6f9c', '#ffab2e', '#a874ff', '#c6e02f', '#ff7a4a'], NEAR = 9;   // NEAR: hole3d.js en çok on delik açar
KITS.hole = { keep: 'burrowKeep', fix: 'burrowFix', hear: 'burrowHear', see: 'burrowSee', at: 'burrowAt', land: 'burrowLand' };
Object.assign(Game.prototype, {
  burrowKeep(A) { const M = A.me; return M ? { ...(M.state === 'yuru' && { x: M.x, y: M.y }), n: Math.round(M.food), got: A.got || 0, falls: A.falls || 0 } : {}; },
  burrowStart() { return { vast: [HX, HY], seed: 1, no: 'alan', t: 0, age: 0, level: 0, lost: 0, win: 0, zoom: 0, me: null, items: [], holes: [], look: null, all: new Map() }; },
  // Eşyaların durumu: kasaba tohumdan kurulur, sonra yalnızca yutulan ve dönenlerin numarası gelir.
  burrowHear(A, m) {
    const Q = this.hole_, now = Q?.t || 0; if (m.kind === 'hello') { const { list, blocks, cars } = town(m.seed), gone = new Set(m.away); A.town = { blocks: blocks.map(l => l.map(o => o.no)), cars, list: list.map(o => ({ no: o.no, k: o.k, x: o.x, z: o.y, a: o.a, tone: o.tone, y: 0, vy: 0, by: null, t: 0, shake: 0, off: gone.has(o.no) })), falling: new Set() }; return; }
    if (m.kind !== 'step' || !A.town) return; const { list, falling } = A.town;
    for (const { no, by } of m.gone) { const o = list[no], H = by === A.id ? Q?.me : Q?.all.get(by); if (!o) continue; o.guess = null; if (o.by && o.by === H) continue; if (!H || o.off) { o.off = true; o.by = null; falling.delete(o); } else this.burrowDrop(A, o, H); }
    for (const no of m.back) { const o = list[no]; if (!o) continue; falling.delete(o); Object.assign(o, { off: false, by: null, y: 0, vy: 0, t: 0, guess: null, born: now }); if (o.x0 != null) { o.x = o.x0; o.z = o.z0; } }
  },
  burrowDrop(A, o, H) { if (o.x0 == null) { o.x0 = o.x; o.z0 = o.z; } Object.assign(o, { by: H, ox: o.x - H.x, oz: o.z - H.z, t: 0, vy: 0 }); o.lean = Math.atan2(-o.ox, -o.oz); A.town.falling.add(o); },
  // Kendi deliğimiz hemen kayar; sunucudaki yeri kısa süre önceki yerimizle karşılaştırılır, arası açıldıysa yavaşça oraya kaydırılır.
  burrowFix(A, p) {
    const M = A.me, state = p.down ? 'yutuldu' : 'yuru'; if (!M || M.fix || M.state !== state) { A.me = { id: A.id, x: p.x, y: p.y, food: p.food, n: p.n, vx: 0, vy: 0, ang: p.ang, aim: M?.aim ?? null, rest: 0, dash: 0, soft: p.soft, state, path: [] }; return; }
    M.soft = p.soft; M.n = p.n; M.food += (p.food - M.food) * .5; if (p.down) return; const best = [M, ...M.path].reduce((b, q) => D(q, p) < D(b, p) ? q : b), e = { x: p.x - best.x, y: p.y - best.y }; if (Math.hypot(e.x, e.y) > 5) { M.x = p.x; M.y = p.y; M.vx = M.vy = 0; M.path = []; return; }
    for (const q of [M, ...M.path]) { q.x += e.x * .16; q.y += e.y * .16; }
  },
  burrow(dt, hands) {
    this.stars = this.mode.stars; const A = this.arena_ || this.arenaOpen(), Q = this.hole_?.vast ? this.hole_ : this.hole_ = this.burrowStart(); A.t += dt; A.happy += dt; A.seen = performance.now(); Q.t += dt; Q.age += dt; if (!A.me) return;
    if (this.ending > 0 || this.caught_) { this.arenaRest = true; A.dir = null; } this.arenaAim(A, this.arenaTurbo(A, hands)); A.link.step(dt, A.dir ?? null, performance.now(), A.turbo); const M = A.me; M.aim = A.dir ?? null; M.turbo = A.turbo && M.food > LEAST;
    if (M.state === 'yuru') { M.leap = false; const h = Math.min(dt, .1); slide(M, h); if (M.leap) this.say('whoosh', .7); M.path.unshift({ x: M.x, y: M.y, t: Q.t }); while (M.path.length && Q.t - M.path.at(-1).t > .6) M.path.pop(); }
    this.burrowShow(A, Q, Math.min(dt, .1));
    if (A.gain) { const at = this.burrowSee(M); this.series += A.gain; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(A.gain, at.x, at.y); if (A.gain > 7) { this.burst(at.x, at.y, '#5df2ff', 20); this.say('cheer', .6); } else if (A.gain > 4) this.say('boom', .5); else if (Q.t - (Q.rang ?? -1) > .07) { Q.rang = Q.t; this.say(A.gain > 1 ? 'pop' : 'catch', .6); } A.gain = 0; }
    if (A.fell) { A.fell = false; A.hurt = 0; Q.lost++; this.shake = .28; const at = this.burrowSee(M); this.burst(at.x, at.y, '#8a3ff0', 26); this.say('slice', .5); this.lose(1.3); } if (A.hurt != null && (A.hurt += dt) > 1.7) A.hurt = null;
    A.first = A.rank === 1 && M.food > 80; if (A.first && !A.crowned) { A.crowned = true; this.confetti(); this.say('star'); } else if (A.rank > 3) A.crowned = false;
  },
  // Gelen bilgiyi tek kişilik oyunun anladığı biçime çevirir.
  burrowShow(A, Q, h) {
    const M = A.me, live = new Set(), soft = 1 - Math.exp(-h * 7), R = size(M.food), me = Q.me ||= { wide: R, big: R, gone: 0 }; if (me.id !== A.id) { Q.all.clear(); me.id = A.id; } const gone = M.state !== 'yuru'; if (gone && !me.gone) me.goneAt = Q.t; if (!gone && me.gone) me.wide = .1;
    Object.assign(me, { x: M.x, z: M.y, vx: M.vx, vz: M.vy, gone: gone ? 1 : 0, inv: M.soft ? 1 : 0, part: part(M.food) }); if (!gone) me.wide += (R - me.wide) * soft; me.big += (R - me.big) * soft;
    for (const p of this.arenaOthers(A)) { const r = size(p.food); live.add(p.id); let o = Q.all.get(p.id); if (!o) Q.all.set(p.id, o = { rival: p.id + 1, wide: r, gone: 0, inv: 0 }); if (p.down && !o.gone) { o.gone = 1; o.goneAt = Q.t; } if (!p.down && o.gone) { o.gone = 0; o.wide = .1; } Object.assign(o, { x: p.x, z: p.y, inv: p.soft ? 1 : 0, big: r > R, food: p.food }); if (!p.down) o.wide += (r - o.wide) * soft; }
    for (const id of Q.all.keys()) if (!live.has(id)) Q.all.delete(id);
    const far = o => Math.hypot(o.x - M.x, o.z - M.y) - o.wide; Q.holes = [me, ...[...Q.all.values()].sort((a, b) => far(a) - far(b)).slice(0, NEAR)];
    const look = Q.look; if (!look || Math.hypot(look.x - M.x, look.z - M.y) > 25) Q.look = { x: M.x, z: M.y }; const k = 1 - Math.exp(-h * 4.5); Q.look.x += (clamp(M.x, -HX + 4, HX - 4) - Q.look.x) * k; Q.look.z += (clamp(M.y, -HY + 3, HY - 3) - Q.look.z) * k; if (Q.zoom) Q.zoom += (this.holeSpan(Q) - Q.zoom) * (1 - Math.exp(-h * 2));
    if (A.town) this.burrowToys(A, Q, h, R);
  },
  // Ekrandaki eşyalar. Kendi deliğimizin üstünden geçtiği eşya, sunucunun haberi beklenmeden düşer; haber gelmezse yerine döner.
  burrowToys(A, Q, h, R) {
    const { list, blocks, cars, falling } = A.town, M = A.me, ms = A.ms + (performance.now() / 1000 - (A.lead ?? 0) - (A.base ?? 0)) * 1000, view = this.holeCam().view, wide = Math.max(9, view * this.W / this.H * .75) + 3, out = Q.items = [], seen = o => { const p = this.holePoint(o.x, o.z), m = p.s * (KINDS[o.k].r + 1.6); return p.x > -m && p.x < this.W + m && p.y > -m && p.y < this.H + m + p.s * KINDS[o.k].h; };
    for (const c of cars) { const o = list[c.no]; if (o.by || o.off) continue; ride(c, ms); o.x = c.x; o.z = c.y; o.a = c.a; if (seen(o)) out.push(o); }
    for (const b of around(Q.look.x, Q.look.z, wide, view + 2)) for (const no of blocks[b]) { const o = list[no]; if (!o.off && !o.by && seen(o)) out.push(o); }
    if (M.state === 'yuru' && !this.arenaRest) for (const o of out) { o.shake = Math.max(0, o.shake - h * 4); const K = KINDS[o.k], d = Math.hypot(o.x - M.x, o.z - M.y); if (d > R - K.r * .3) continue; if (!fits(o.k, R)) { o.shake = 1; continue; } if (o.guess > Q.t) continue; o.guess = Q.t + .8; this.burrowDrop(A, o, Q.me); }
    for (const o of falling) {
      if (o.guess && Q.t > o.guess) { falling.delete(o); Object.assign(o, { by: null, y: 0, vy: 0, t: 0, x: o.x0, z: o.z0, guess: Q.t + 1 }); continue; }
      const H = o.by, K = KINDS[o.k], e = Math.exp(-h * 3.4), most = Math.max(0, H.wide - K.r * .8); o.t += h; o.vy -= 24 * h; o.y += o.vy * h; o.ox *= e; o.oz *= e; const d = Math.hypot(o.ox, o.oz); if (d > most) { o.ox *= most / d; o.oz *= most / d; } o.x = H.x + o.ox; o.z = H.z + o.oz; if (o.y < -7) { o.off = true; if (!o.guess) { falling.delete(o); o.by = null; } } else out.push(o);
    }
  },
  burrowSee(o, up = 0) { const mine = o.id === this.arena_.id, r = size(o.food ?? 0); return this.holePoint(o.x, o.y - (up ? r + .25 : 0), up && mine ? 1.2 + r * .8 : 0); },
  burrowAt(p) { const C = this.holeCam(), f = this.H / 2 / Math.tan(FOV * Math.PI / 360), u = (p.x - this.W / 2) / f, v = (this.H / 2 - p.y) / f, s = Math.sin(TILT), c = Math.cos(TILT), dy = v * c - s, dz = -v * s - c, k = dy < -.05 ? C.y / -dy : C.y / .05; return { x: C.x + u * k, y: C.z + dz * k }; },
  burrowLand() { return this.arena_.land_ ||= { w: HX * 2, h: HY * 2, ox: HX, oy: HY, dot: '#ffffffc0', color: '#4f8f3ad8', places: (this.arena_.town?.list || []).filter(o => o.k === 'kale').map(o => ({ x: o.x, y: o.z, r: 2.4, c: '#ffc63a' })), draw: (x, X, Y, w, h) => { x.fillStyle = '#5b6274a0'; for (let i = 1; i < 14; i++) x.fillRect(X + w * i / 14 - w * .006, Y, w * .012, h); for (let j = 1; j < 10; j++) x.fillRect(X, Y + h * j / 10 - w * .006, w, w * .012); }, tone: (id, me) => me ? '#19d3ee' : TONES[id % 5] }; },
  // Çizimden önce: oyun daha başlamadan bağlantı kurulur ve ilk durum gösterilir. false: gösterecek bir şey yok.
  burrowReady() {
    if (this.over && !this.arena_) return !!this.hole_?.me; const A = this.arena_ || this.arenaOpen(), Q = this.hole_?.vast ? this.hole_ : this.hole_ = this.burrowStart(); if (this.over) { this.arenaShut(A); this.arena_ = null; return !!Q.me; }
    const now = performance.now(); A.seen = now; if (!A.t && !A.link.field) A.link.step(0, null, now); if (!A.me) return false; if (!Q.me || !A.t) this.burrowShow(A, Q, .02); return true;
  },
  burrowOver(x) {
    const A = this.arena_, M = A.me; if (!M || this.caught_) return; const P = this.snakePlace(), others = this.arenaOthers(A).filter(p => !p.down); x.save(); this.arenaTags(x, M.state === 'yuru' ? [...others, M] : others, P); if (this.kol && A.dir != null && A.hurt == null) this.arenaArrow(x, A, P); this.arenaBoard(x, A, P); if (this.touch) this.arenaButton(x, A); const s = this.burrowWord(); if (s) boardText(x, s, P.text, A.hurt != null ? '#ffd0d6' : '#fff'); x.restore();
  },
  burrowWord() { const A = this.arena_, w = T.burrow, a = T.arena; if (A.hurt != null) return this.lives > 0 ? w.hit : w.last; if (A.dir == null) return this.wait > 0 ? '' : this.kol ? a.goStick : this.touch ? a.goTouch : a.goHand; if (A.t < 9) return w.eat; if (A.t < 17) return w.care; if (A.t < 40 && !A.boosted && A.link.fast) return this.touch ? w.boost : w.fist; return A.first ? w.first : ''; },
});
