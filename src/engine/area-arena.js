// Boya bölgesi'nin çevrimiçi tuvali: 40 ve daha çok robot aynı dev tuvalde. Kurallar net/mural.js içinde; bağlantı, adlar, sıralama, harita ve turbo düğmesi snake-arena.js ile ortaktır.
// Görüntü tek kişilik oyunundur. Tuvalin tamamı bellektedir; area_ içine yalnızca oyuncunun çevresindeki pencere (tek kişilik tuval kadar) yazılır, area3d.js ya da düz çizim onu gösterir.
import { Game } from './games.js';
import { boardText } from './checkers.js';
import { CELL, FOV, LX, LZ, NX, NZ, PAINT, TILT } from './area.js';
import { KITS } from './snake-arena.js';
import './dew-arena.js';
import * as M_ from '../net/mural.js';
import { D } from '../net/field.js';
import { T } from '../i18n/oyun.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), { HX, HY, N, run } = M_, SLOTS = 8, STEP = 5, ROW = M_.NX;   // STEP: pencere kaç karede bir kayar
const tint = (id, me) => id === me ? 1 : 2 + id % 8;
KITS.area = { keep: 'muralKeep', fix: 'pondFix', see: 'muralSee', at: 'muralAt', land: 'muralLand', hear: 'muralHear', worn: true };
Object.assign(Game.prototype, {
  muralKeep(A) { const M = A.me; return M ? { ...(M.state === 'yuru' && { x: M.x, y: M.y }), got: A.got || 0, falls: A.falls || 0 } : {}; },
  muralStart() { const N = NX * NZ; return { seed: 1, n: 0, t: 0, level: 0, lost: 0, win: 0, zoom: 0, no: 0, share: 0, vast: { x: HX, z: HY }, ox: 1e9, oz: 0, own: new Uint8Array(N), line: new Uint8Array(N), when: new Float32Array(N).fill(-9), me: null, men: [], slots: Array(SLOTS).fill(null), cells: [], look: null, all: new Map() }; },
  // Değişen kareler. rise: yeni boyanın yüzeye çıktığı an; çizgiyi kapatan robottan uzağa doğru yayılır.
  muralHear(A, m) {
    if (!m.runs) return; if (m.kind === 'hello' || !A.own) { A.own = new Uint8Array(N); A.line = new Uint8Array(N); A.rise = new Float32Array(N).fill(-9); } const Q = this.area_, t = Q?.all ? Q.t : 0, pos = new Map((m.near || []).map(p => [p.id + 1, p]));
    for (const r of m.runs) for (let c = r.c; c < r.c + r.n && c < N; c++) { if (A.own[c] !== r.a) { const p = pos.get(r.a); A.rise[c] = m.kind === 'hello' ? -9 : t + (p ? Math.min(.8, D(M_.midOf(c), p) * .035) : 0); } A.own[c] = r.a; A.line[c] = r.b; }
  },
  mural(dt, hands) {
    this.stars = this.mode.stars; const A = this.arena_ || this.arenaOpen(), Q = this.area_?.all ? this.area_ : this.area_ = this.muralStart(); A.t += dt; A.happy += dt; A.seen = performance.now(); Q.t += dt; if (!A.me) return;
    if (this.ending > 0 || this.caught_) { this.arenaRest = true; A.dir = null; } this.arenaAim(A, this.arenaTurbo(A, hands)); A.link.step(dt, A.dir ?? null, performance.now(), A.turbo); const M = A.me; M.aim = A.dir ?? null; M.turbo = A.turbo;
    if (M.state === 'yuru') { M.leap = false; run(M, Math.min(dt, .1)); if (M.leap) this.say('whoosh', .6); M.path.unshift({ x: M.x, y: M.y, t: Q.t }); while (M.path.length && Q.t - M.path.at(-1).t > .6) M.path.pop(); }
    this.muralShow(A, Q, Math.min(dt, .1));
    if (A.gain) { const at = this.muralSee(M), n = A.gain; if (n === 3) M.fast = 3; this.series += n; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(n, at.x, at.y - this.U * .1); this.burst(at.x, at.y, PAINT[1], Math.min(36, 8 + n)); if (n === 3) this.say('catch'); else this.say('splash', Math.min(1, .35 + n / 40)); if (n > 9) this.say('star', .7); A.gain = 0; }
    if (A.fell) { A.fell = false; A.hurt = 0; Q.lost++; this.shake = .28; this.series = 0; const at = this.muralSee(M); this.burst(at.x, at.y, '#ff4d5e', 26); this.say('slice', .6); this.lose(1.3); } if (A.hurt != null && (A.hurt += dt) > 1.7) A.hurt = null;
    A.first = A.rank === 1 && M.n > 40; if (A.first && !A.crowned) { A.crowned = true; this.confetti(); this.say('cheer'); } else if (A.rank > 3) A.crowned = false;
  },
  // Gelen bilgiyi tek kişilik oyunun anladığı biçime çevirir.
  muralShow(A, Q, h) {
    const M = A.me, live = new Set(), me = Q.me ||= { id: 1, tone: 1, face: 0, step: 0 }; Object.assign(me, { x: M.x, z: M.y, vx: M.vx || 0, vz: M.vy || 0, gone: M.state === 'yuru' ? 0 : 1, inv: M.soft ? 1 : 0, fast: M.dash > 0 || M.fast > 0 ? 1 : 0 }); me.step += Math.hypot(me.vx, me.vz) * h;
    const seen = this.arenaOthers(A).filter(p => !p.down).sort((a, b) => D(a, M) - D(b, M)).slice(0, SLOTS); for (const p of seen) live.add(p.id); for (let i = 0; i < SLOTS; i++) if (Q.slots[i] && !live.has(Q.slots[i].no)) Q.slots[i] = null;
    for (const p of seen) { let o = Q.slots.find(o => o?.no === p.id); if (!o) { const i = Q.slots.indexOf(null); o = Q.slots[i] = { no: p.id, id: p.id + 2, slot: i + 1, tone: tint(p.id, A.id), x: p.x, z: p.y, vx: 0, vz: 0, face: Math.PI / 2 - p.ang, step: 0, gone: 0 }; } const k = Math.max(h, .001); o.vx += (clamp((p.x - o.x) / k, -12, 12) - o.vx) * .25; o.vz += (clamp((p.y - o.z) / k, -12, 12) - o.vz) * .25; o.look = p.look; o.x = p.x; o.z = p.y; o.inv = p.soft ? 1 : 0; o.step += Math.hypot(o.vx, o.vz) * h; }
    Q.men = [me, ...Q.slots.filter(Boolean)]; Q.cells = [...A.food.values()].filter(f => Math.abs(f.x - M.x) < LX && Math.abs(f.y - M.y) < LZ).slice(0, 10).map(f => ({ x: f.x, z: f.y, born: f.born ??= Q.t - 1 }));
    if (!Q.look || Math.hypot(Q.look.x - M.x, Q.look.z - M.y) > 20) Q.look = { x: M.x, z: M.y }; const k = 1 - Math.exp(-h * 4.5); Q.look.x += (clamp(M.x, 5 - HX, HX - 5) - Q.look.x) * k; Q.look.z += (clamp(M.y, 4 - HY, HY - 4) - Q.look.z) * k;
    // Pencere kamerayla kayar; yukarısı uzağı gösterdiği için biraz yukarıdadır.
    const i0 = clamp(Math.round((Q.look.x + HX) / CELL / STEP) * STEP - NX / 2, 0, M_.NX - NX), j0 = clamp(Math.round((Q.look.z - 2 + HY) / CELL / STEP) * STEP - Math.round(NZ / 2 / STEP) * STEP, 0, M_.NZ - NZ), ox = i0 * CELL + LX - HX, oz = j0 * CELL + LZ - HY; if (ox !== Q.ox || oz !== Q.oz) { Q.ox = ox; Q.oz = oz; Q.no++; }
    if (A.own) for (let j = 0, c = 0; j < NZ; j++) for (let i = 0, g = (j + j0) * ROW + i0; i < NX; i++, c++, g++) { const a = A.own[g], b = A.line[g]; Q.own[c] = a && (a - 1 === A.id ? 1 : 2 + (a - 1) % 8); Q.line[c] = b && (b - 1 === A.id ? 1 : 2 + (b - 1) % 8); Q.when[c] = A.rise[g]; }
  },
  muralSee(o, up = 0) { return this.areaPoint(o.x, o.y, up ? 3.3 : 0); },
  muralAt(p) { const C = this.areaCam(), f = this.H / 2 / Math.tan(FOV * Math.PI / 360), u = (p.x - this.W / 2) / f, v = (this.H / 2 - p.y) / f, s = Math.sin(TILT), c = Math.cos(TILT), dy = v * c - s, dz = -v * s - c, k = C.y / Math.max(.05, -dy); return { x: C.x + u * k, y: C.z + dz * k }; },
  // Küçük haritada herkesin boyası da görünür; saniyede iki kez yenilenir.
  muralLand() {
    const A = this.arena_, W = 80, H = 60, draw = (x, X, Y, w, h) => { if (!A.own || !globalThis.document?.createElement) return; if (!A.pic || A.t - A.pic.t > .5 || A.t < A.pic.t) { const c = A.pic?.c || Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'), d = g.createImageData(W, H), L = this.dyes ||= PAINT.map(c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }); for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) { const o = A.own[(j * 3 + 1) * ROW + i * 3 + 1]; if (o) d.data.set([...L[tint(o - 1, A.id)], 235], k); } g.putImageData(d, 0, 0); A.pic = { c, t: A.t }; } x.drawImage(A.pic.c, X, Y, w, h); };
    return { dot: '#1c1430a0', w: HX * 2, h: HY * 2, ox: HX, oy: HY, color: '#f7f1e3d0', places: [], draw, tone: id => PAINT[tint(id, A.id)] };
  },
  muralReady() {
    if (this.over && !this.arena_) return !!this.area_?.me; const A = this.arena_ || this.arenaOpen(), Q = this.area_?.all ? this.area_ : this.area_ = this.muralStart(); if (this.over) { this.arenaShut(A); this.arena_ = null; return !!Q.me; }
    const now = performance.now(); A.seen = now; if (!A.t && !A.link.field) A.link.step(0, null, now); if (!A.me) return false; if (!Q.me || !A.t) this.muralShow(A, Q, .02); return true;
  },
  muralOver(x) {
    const A = this.arena_, M = A.me; if (!M || this.caught_) return; const P = this.snakePlace(), others = this.arenaOthers(A).filter(p => this.area_.slots.some(o => o?.no === p.id)); this.arenaTags(x, M.state === 'yuru' ? [...others, M] : others, P); if (this.kol && A.dir != null && A.hurt == null) this.arenaArrow(x, A, P); this.arenaBoard(x, A, P); if (this.touch) this.arenaButton(x, A); const s = this.muralWord(); if (s) boardText(x, s, P.text, A.hurt != null ? '#ffd0d6' : '#fff');
  },
  muralWord() { const A = this.arena_, w = T.mural, a = T.arena; if (A.hurt != null) return this.lives > 0 ? w.hit : w.last; if (A.dir == null) return this.wait > 0 ? '' : this.kol ? a.goStick : this.touch ? a.goTouch : a.goHand; if (A.t < 9) return w.draw; if (A.t < 17) return w.cut; if (A.t < 36 && !A.boosted && A.link.fast) return this.touch ? w.boost : w.fist; return A.first ? w.first : ''; },
});
