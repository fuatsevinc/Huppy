// Koordinat hazinesi: ipucundaki nokta kumdaki ızgarada bulunur ve kazılır. İlk sayı sağa sola, ikinci sayı yukarı aşağıdır.
// Son ipuçlarında noktadan sonra oklarla kaç adım gidileceği de yazar.
// "Yerini söyle" sürümünde hazine görünür, çocuk onun iki sayısını eksenlerden seçer: önce kırmızı, sonra mavi.
// İki kişilik sürümde hazinenin yeri gizlidir: her kazı hazineye kaç adım kaldığını söyler, sıra öbür oyuncuya geçer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { arrow } from './route.js';
const TAU = Math.PI * 2, INK = '#1c1430', RED = '#e3264a', BLUE = '#1766e0', TEAM = ['#1e7bff', '#ff3d5a'], TOY = ['ordek', 'ayi'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0], sign = n => n < 0 ? '−' + -n : '' + n;
export const HOLD = .8, BLIND = .5, WAIT = 2.5;
const LOOT = ['s-sandik', 's-tac', 's-kupa', 's-yuzuk', 's-amfora', 's-istiridye', 'anahtar', 'para'];
// x ve y ızgaranın uçları; points tek noktalı, paths oklu ipucu sayısı.
export const RULES = { kolay: { x: [0, 5], y: [0, 5], points: 5, paths: 3 }, zor: { x: [-4, 4], y: [-3, 3], points: 5, paths: 3 }, oku: { x: [0, 5], y: [0, 5], points: 8, paths: 0, read: true }, iki: { x: [0, 5], y: [0, 5], hidden: 5 } };
GAMES.push({ id: 'treasure', icon: 'harita', art: [...LOOT, 'robot-dusun', 'robot-sevinc', 'robot-uzgun', 'ordek', 'ayi'], behind: true, modes: [{ id: 'kolay', stars: [10, 16, 22] }, { id: 'zor', stars: [9, 15, 21] }, { id: 'oku', stars: [10, 16, 22] }, { id: 'iki', stars: [6, 9, 12] }] });
SPRITES.push('harita');

export const steps = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export function points({ x, y }) { const out = []; for (let j = y[1]; j >= y[0]; j--) for (let i = x[0]; i <= x[1]; i++) out.push({ x: i, y: j }); return out; }
// Bütün oyunun ipuçları. Tek noktalarda iki sayı farklıdır, yoksa sırayı karıştıran da bulurdu. Aynı hazine yeri iki kez gelmez.
export function newClues(R) {
  const all = points(R), four = R.x[0] < 0, used = new Set(), out = [], key = p => p.x + ',' + p.y, take = p => { used.add(key(p)); return p; };
  if (R.hidden) return Array.from({ length: R.hidden }, () => { const p = take(pickOne(all.filter(p => !used.has(key(p))))); return { at: p }; });
  // Dört bölgeli ızgarada ilk dört ipucu dört ayrı bölgededir.
  const zones = [[1, 1], [-1, 1], [-1, -1], [1, -1]].sort(() => Math.random() - .5);
  for (let i = 0; i < R.points; i++) { const z = four && zones[i]; out.push({ at: take(pickOne(all.filter(p => !used.has(key(p)) && p.x !== p.y && (four ? p.x && p.y : p.x + p.y > 1) && (!z || Math.sign(p.x) === z[0] && Math.sign(p.y) === z[1])))) }); }
  for (let i = 0; i < R.paths; i++) for (;;) { const from = pickOne(all), at = pickOne(all), dx = at.x - from.x, dy = at.y - from.y; if (!dx || !dy || Math.abs(dx) > 3 || Math.abs(dy) > 3 || from.x === from.y || used.has(key(at))) continue; out.push({ at: take(at), from, dx, dy }); break; }
  return out;
}

Object.assign(Game.prototype, {
  treasurePlace() {
    const { U, W, H } = this, R = RULES[this.mode?.id || 'kolay'], nx = R.x[1] - R.x[0], ny = R.y[1] - R.y[0], duo = !!R.hidden, four = R.x[0] < 0, L = four ? .55 : .95, cam = !this.touch, phone = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500; let area, clue, chips = null, robot = null;   // L: eksen yazıları için solda ve altta kalan yer, kare cinsinden
    if (H > W) {
      const slim = H > W * 1.5, high = cam && !slim && !phone, top = U * (duo ? slim ? .5 : high ? .31 : .47 : slim ? .4 : high ? .18 : .33), h = U * (slim ? .17 : .13); chips = { x: W / 2, y: U * (slim ? .43 : high ? .24 : .4) }; clue = { x: W * .06, y: top, w: W * .88, h: duo ? 0 : h }; const y = top + (duo ? U * .02 : h + U * .02); area = { x: W * .02, y, w: W * .96, h: Math.min(H - U * (slim ? .3 : .25) - y, cam ? (H - U * .4 - y) * 1.08 : H) };
    } else {
      // Yan ekranda ızgara puanın sağında, üstten başlar: noktalar büyür. Kamerada bilek kadrajdan çıkmaz, onun için ızgara yukarıda biter.
      // Yan tutulan telefonda sağ üst düğmelerin ve sürüm yazısının, sağ alt kayıt düğmesinindir; ipucu araya girer.
      const narrow = !phone && W < H * 1.5; area = { x: W * (narrow ? .095 : .1), y: H * .03, w: W * (phone ? .455 : narrow ? .545 : .53), h: H * (cam ? .615 : .84) };
      clue = phone ? { x: W * .595, y: H * .375, w: W * .39, h: H * .15 } : { x: W * .65, y: H * .3, w: W * .335, h: H * .17 }; robot = phone ? { x: W * .76, y: H * .725, z: H * .21 } : { x: W * .815, y: H * .67, z: Math.min(H * .34, W * .22) }; chips = { x: W * (phone ? .785 : .82), y: H * (phone ? .45 : .27), k: narrow ? .74 : 1 };
    }
    const s = Math.min(area.w / (nx + L + .55), area.h / (ny + L + .55)), w = s * (nx + L + .55), h = s * (ny + L + .55), x = area.x + (area.w - w) / 2, y = area.y + (area.h - h) / 2; return { s, x, y, w, h, ox: x + L * s - R.x[0] * s, oy: y + .55 * s + R.y[1] * s, clue, chips, robot };
  },
  treasureAt(p) { const { s, ox, oy } = this.treasurePlace(); return { x: ox + p.x * s, y: oy - p.y * s, r: s / 2 }; },
  // Kazılabilen noktalar: bu turda kazılmış olanlar çıkar.
  treasureSpots() {
    const Q = this.treasure_; if (Q?.phase !== 'plan') return [];
    if (RULES[this.mode.id].read) {
      const list = [1, 2, 3, 4, 5, 0], red = list.map(v => ({ id: 'x' + v, axis: 'x', v, ...this.treasureNum('x', v) })), blue = list.map(v => ({ id: 'y' + v, axis: 'y', v, ...this.treasureNum('y', v) }));
      return Q.px === null ? red : [...blue.filter(b => !Q.holes.some(h => h.x === Q.px && h.y === b.v)), ...red.filter(b => b.v !== Q.px)];
    }
    return points(RULES[this.mode.id]).filter(p => !Q.holes.some(h => h.x === p.x && h.y === p.y)).map(p => ({ id: p.x + ',' + p.y, p, ...this.treasureAt(p) }));
  },
  // Eksendeki sayının yeri.
  treasureNum(axis, v) { const { s } = this.treasurePlace(), c = this.treasureAt(axis === 'x' ? { x: v, y: 0 } : { x: 0, y: v }); return axis === 'x' ? { x: c.x, y: c.y + s * .42, r: s / 2 } : { x: c.x - s * .48, y: c.y, r: s / 2 }; },
  treasureDeal() { const o = this.treasure_, round = (o?.round ?? -1) + 1, clues = o?.clues || newClues(RULES[this.mode.id]), loot = o?.loot || [...LOOT].sort(() => Math.random() - .5); this.treasure_ = { clues, loot, round, clue: clues[round], holes: [], tries: 0, phase: 'plan', t: 0, dig: null, aim: null, ring: null, px: null, hold: 0, on: null, blind: 0, lock: o?.lock || null, who: this.mode.id === 'iki' ? round % 2 : 0, pts: o?.pts || [0, 0], over: false }; },
  treasure(dt, hands) {
    this.stars = this.mode.stars; if (!this.treasure_) this.treasureDeal(); const Q = this.treasure_; Q.t += dt;
    if (Q.phase === 'dig') { if (Q.t > .7) this.treasureOpen(); return; }
    if (Q.phase === 'miss') { if (Q.t > 1.3) { Q.phase = 'plan'; Q.t = 0; } return; }
    if (Q.phase === 'won') { if (Q.t > 1.6) { if (Q.round >= Q.clues.length - 1) { if (!Q.over) { Q.over = true; if (this.mode.id === 'iki') this.score = Math.max(...Q.pts); this.finish(); } } else this.treasureDeal(); } return; }
    const list = this.treasureSpots(), seen = hands.filter(h => !h.lost), over = (h, b, k = 1) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * k; if (Q.lock && (Q.t > WAIT || !hands.some(h => over(h, Q.lock)))) Q.lock = null;
    if (this.touch) { const h = seen.find(h => h.tap), b = h && list.filter(b => over(h, b, 1.3)).sort((a, b) => Math.hypot(h.l[8].x - a.x, h.l[8].y - a.y) - Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y))[0]; if (b) this.treasureTake(b); return; }
    // Kamerada parmak noktanın üstünde bekler. Kazılan yerde duran parmak yeni kazıyı hemen başlatmaz: önce ipucu okunsun.
    const b = Q.lock ? null : list.find(b => seen.some(h => over(h, b, Q.on === b.id ? .98 : .8))); if (!b) {
      // El bir an görünmez olunca bekleme silinmez.
      if (Q.hold && hands.some(h => h.lost) && (Q.blind += dt) < BLIND) return; Q.hold = Math.max(0, Q.hold - dt * 3); if (!Q.hold) Q.on = Q.aim = Q.ring = null; return;
    }
    Q.blind = 0; if (Q.on !== b.id) { Q.on = b.id; Q.hold = 0; } Q.aim = b.p || null; Q.ring = b; Q.hold += dt / HOLD; if (Q.hold >= 1) { Q.lock = { x: b.x, y: b.y, r: b.r }; this.treasureTake(b); }
  },
  // Kumdaki nokta kazılır; eksendeki kırmızı sayı bekler, mavi sayı gelince kesiştikleri yer kazılır.
  treasureTake(b) { const Q = this.treasure_; if (b.p) this.treasureDig(b.p); else if (b.axis === 'x') { Q.px = b.v; Q.hold = 0; Q.on = Q.ring = null; this.say('go', .4); } else this.treasureDig({ x: Q.px, y: b.v }); },
  treasureDig(p) { const Q = this.treasure_; Q.dig = p; Q.phase = 'dig'; Q.t = 0; Q.hold = 0; Q.on = Q.aim = Q.ring = null; this.say('go', .5); },
  treasureOpen() {
    const Q = this.treasure_, p = Q.dig, at = Q.clue.at, c = this.treasureAt(p), duo = this.mode.id === 'iki', d = steps(p, at); Q.t = 0;
    if (!d) { const n = duo ? 3 : Math.max(1, 3 - Q.tries); Q.phase = 'won'; if (duo) { Q.pts[Q.who] += n; this.score = Math.max(...Q.pts); this.pops.push({ t: '+' + n, x: c.x, y: c.y, age: 0, c: '#ffcb2e' }); } else { this.gain(n, c.x, c.y); if (!Q.tries) this.bestSeries = Math.max(this.bestSeries, ++this.series); } this.say('star'); this.burst(c.x, c.y, '#ffcb2e', 24, 1); return; }
    Q.holes.push({ ...p, d }); Q.px = null; Q.phase = 'miss'; if (duo) { Q.who = 1 - Q.who; this.chime(Math.max(0, 9 - d), .5); } else { Q.tries++; this.series = 0; this.say('miss', .7); }
  },

  // ---- çizim
  treasureDraw(x) {
    const Q = this.treasure_; if (!Q || this.over) return; const { U, W, H } = this, P = this.treasurePlace(), R = RULES[this.mode.id], { s } = P, t = this.clock, cam = !this.touch, duo = this.mode.id === 'iki', read = !!R.read, plan = Q.phase === 'plan', four = R.x[0] < 0, pic = (k, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }, box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); if (c) { x.fillStyle = c; x.fill(); } if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } }, word = (v, X, Y, z, c = INK, edge = null) => { x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (edge) { x.strokeStyle = edge; x.lineWidth = z * .22; x.strokeText(v, X, Y + z * .05); } x.fillStyle = c; x.fillText(v, X, Y + z * .05); }, seg = (a, b, c, w, dash) => { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash || []); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.setLineDash([]); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!this.view?.fon) { x.globalAlpha = cam ? .35 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#18a7d8'); g.addColorStop(1, '#0b6fb0'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffff45'; x.lineWidth = U * .006; for (let i = 0; i < 14; i++) { const X = W * (i * .381 % 1), Y = H * (i * .617 % 1) + Math.sin(t + i) * U * .008; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + U * .025, Y - U * .02, X + U * .05, Y); x.quadraticCurveTo(X + U * .075, Y - U * .02, X + U * .1, Y); x.stroke(); } x.globalAlpha = 1; }
    this.handsBehind?.(x);   // kamerada gerçek el, kumun ve hazinelerin arkasında
    x.globalAlpha = cam ? .68 : 1; box(P.x, P.y, P.w, P.h, s * .4, '#f6d48a', '#b9772a', U * .009); x.globalAlpha = 1;
    // Izgara ve eksenler: yatay eksen kırmızı, dikey eksen mavi; ipucundaki sayılar da aynı renktedir.
    const at = (i, j) => this.treasureAt({ x: i, y: j }); for (let i = R.x[0]; i <= R.x[1]; i++) seg(at(i, R.y[0]), at(i, R.y[1]), '#b9772a80', s * .035); for (let j = R.y[0]; j <= R.y[1]; j++) seg(at(R.x[0], j), at(R.x[1], j), '#b9772a80', s * .035); const E = .4, a0 = at(R.x[0] - (four ? E * .6 : 0), 0), a1 = at(R.x[1] + E, 0), b0 = at(0, R.y[0] - (four ? E * .6 : 0)), b1 = at(0, R.y[1] + E); seg(a0, a1, RED, s * .08); seg(b0, b1, BLUE, s * .08); for (const [p, c, d] of [[a1, RED, 1], [b1, BLUE, 0]]) { x.strokeStyle = c; x.lineWidth = s * .08; x.beginPath(); if (d) { x.moveTo(p.x - s * .13, p.y - s * .13); x.lineTo(p.x, p.y); x.lineTo(p.x - s * .13, p.y + s * .13); } else { x.moveTo(p.x - s * .13, p.y + s * .13); x.lineTo(p.x, p.y); x.lineTo(p.x + s * .13, p.y + s * .13); } x.stroke(); }
    for (const p of points(R)) { const c = this.treasureAt(p); x.beginPath(); x.arc(c.x, c.y, s * .07, 0, TAU); x.fillStyle = '#8a5526'; x.fill(); }
    // İki yanlıştan sonra doğru noktanın eksenlerdeki sayıları büyür ve kesik çizgiler oraya götürür.
    const hint = !duo && Q.tries >= 2 && Q.phase === 'plan' ? Q.clue.at : null, z = s * (four ? .32 : .4), dn = four ? .3 : .42; for (let i = R.x[0]; i <= R.x[1]; i++) if (!four || i) { const c = at(i, 0), k = hint?.x === i ? 1.45 + .1 * Math.sin(t * 6) : read && plan ? Q.px === i ? 1.5 : Q.px === null ? 1.12 + .08 * Math.sin(t * 5) : 1 : 1; word(sign(i), c.x + (four ? s * .2 : 0), c.y + s * dn, z * k, RED, '#fff3d4'); } for (let j = R.y[0]; j <= R.y[1]; j++) if (!four || j) { const c = at(0, j), k = hint?.y === j ? 1.45 + .1 * Math.sin(t * 6) : read && plan && Q.px !== null ? 1.12 + .08 * Math.sin(t * 5) : 1; word(sign(j), c.x - s * (four ? .24 : .48), c.y + (four ? s * .22 : 0), z * k, BLUE, '#fff3d4'); }
    const cross = (p, w) => { const c = this.treasureAt(p); seg(c, at(p.x, 0), RED, w, [w, w * 2.4]); seg(c, at(0, p.y), BLUE, w, [w, w * 2.4]); }; if (hint) cross(hint, s * .07); const last = Q.phase === 'miss' && Q.holes.at(-1); if (last && !duo) cross(last, s * .06); if (Q.phase === 'won' && !duo) cross(Q.clue.at, s * .06);
    if (read && Q.px !== null && plan) seg(at(Q.px, 0), at(Q.px, R.y[1]), RED, s * .08, [s * .08, s * .19]); if (Q.clue.from && (Q.phase === 'won' || Q.tries >= 1) || !duo && !read && plan && Q.tries >= 1) { const f = this.treasureAt(Q.clue.from || { x: 0, y: 0 }); x.beginPath(); x.arc(f.x, f.y, s * .2, 0, TAU); x.strokeStyle = '#fff'; x.lineWidth = s * .1; x.stroke(); if (Q.phase === 'won' && Q.clue.from) { const c = Q.clue, m = at(c.at.x, c.from.y), e = this.treasureAt(c.at); seg(f, m, '#fff', s * .1); seg(m, e, '#fff', s * .1); } }
    // Kazılan çukurlar: yanlış noktanın sayıları, iki kişide hazineye kalan adım yazar.
    const hole = (c, r) => { x.beginPath(); x.ellipse(c.x, c.y, r, r * .8, 0, 0, TAU); x.fillStyle = '#7a4a1c'; x.fill(); x.strokeStyle = '#d9a24e'; x.lineWidth = r * .22; x.stroke(); }; for (const h of Q.holes) { const c = this.treasureAt(h); if (duo) { const q = clamp((h.d - 1) / 6, 0, 1), k = h === last ? 1 + .35 * Math.max(0, 1 - Q.t * 2.5) : 1; x.beginPath(); x.arc(c.x, c.y, s * .38 * k, 0, TAU); x.fillStyle = `hsl(${q * 215} 85% ${46 + q * 4}%)`; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = s * .05; x.stroke(); word(h.d, c.x, c.y, s * .46 * k, '#fff'); } else hole(c, s * .24); }
    if (read && Q.phase !== 'won') { const c = this.treasureAt(Q.clue.at); hole(c, s * .3); pic(Q.loot[Q.round], c.x, c.y - s * .12, s * (.95 + .05 * Math.sin(t * 4))); }
    const label = (p, bad) => { const c = this.treasureAt(p), h = s * .56, w = s * 1.7, X = clamp(c.x - w / 2, U * .01, W - w - U * .01), Y = c.y - s * 1.05 < P.y - s * .2 ? c.y + s * .4 : c.y - s * 1; box(X, Y, w, h, h * .4, '#fff', bad ? RED : '#1fa84a', s * .06); this.treasureText(x, [['(', INK], [sign(p.x), RED], [', ', INK], [sign(p.y), BLUE], [')', INK]], X + w / 2, Y + h / 2, h * .74, w * .9); }; if (last && !duo) label(last, true);
    if (Q.phase === 'dig') { const c = this.treasureAt(Q.dig), u = Q.t / .7; hole(c, s * .28 * u); for (let i = 0; i < 10; i++) { const a = i * 2.4, v = (u * 2 + i * .1) % 1; x.beginPath(); x.arc(c.x + Math.cos(a) * s * .6 * v, c.y - Math.sin(v * Math.PI) * s * .55 + Math.sin(a) * s * .12, s * .06, 0, TAU); x.fillStyle = '#e0ab55'; x.fill(); } }
    if (Q.phase === 'won') { const c = this.treasureAt(Q.clue.at), u = Math.min(1, Q.t * 3), e = 1 - Math.pow(1 - u, 3); hole(c, s * .3); pic(Q.loot[Q.round], c.x, c.y - s * .4 * e - Math.abs(Math.sin(Q.t * 6)) * s * .1, s * (.5 + .9 * e)); if (duo) label(Q.clue.at); }
    if (Q.ring && Q.hold > .02) { const c = Q.ring; if (Q.aim && !four) cross(Q.aim, s * .045); for (const [col, w] of [[INK, .16], ['#ffcb2e', .09]]) { x.beginPath(); x.arc(c.x, c.y, s * .36, -TAU / 4, -TAU / 4 + TAU * clamp(Q.hold, 0, 1)); x.strokeStyle = col; x.lineWidth = s * w; x.stroke(); } }
    // İpucu yazısı.
    if (!duo) { const c = P.clue, k = 1 + .06 * Math.max(0, 1 - Q.t * 3) * (Q.phase === 'plan' ? 1 : 0), C = Q.clue, p = C.from || C.at, know = !read || Q.phase === 'won', list = [['(', INK], [know ? sign(p.x) : Q.phase === 'dig' ? sign(Q.dig.x) : Q.px ?? '?', RED], [', ', INK], [know ? sign(p.y) : Q.phase === 'dig' ? sign(Q.dig.y) : '?', BLUE], [')', INK]];
      // İlk yanlıştan sonra tek noktanın yolu da sıfırdan başlayan oklarla yazar: önce yana, sonra yukarı ya da aşağı.
      const far = C.from ? { x: C.dx, y: C.dy } : !read && Q.tries >= 1 ? p : null; if (far?.x) list.push(['  ', INK], [{ d: far.x > 0 ? 1 : 3 }, RED], [Math.abs(far.x), RED]); if (far?.y) list.push(['  ', INK], [{ d: far.y > 0 ? 0 : 2 }, BLUE], [Math.abs(far.y), BLUE]); const w = c.w * (far ? 1 : .72); box(c.x + c.w / 2 - w * k / 2, c.y + c.h / 2 - c.h * k / 2, w * k, c.h * k, c.h * .3, '#fff8e3', INK, U * .008); this.treasureText(x, list, c.x + c.w / 2, c.y + c.h / 2, c.h * .66 * k, w * .9); }
    if (P.robot) { const r = P.robot, won = Q.phase === 'won', sad = Q.phase === 'miss' && !duo; pic(won ? 'robot-sevinc' : sad ? 'robot-uzgun' : 'robot-dusun', r.x, r.y + Math.sin(t * 2) * r.z * .02 - (won ? Math.abs(Math.sin(Q.t * 7)) * r.z * .08 : 0), r.z); }
    // Bulunan hazineler.
    if (P.robot && !duo) { const n = Q.clues.length, got = Q.round + (Q.phase === 'won' ? 1 : 0), w = Math.min(W * .33 / n, U * .075), Y = P.clue.y > H * .35 ? P.clue.y + P.clue.h + U * .045 : P.clue.y - U * .055; for (let i = 0; i < n; i++) { const X = P.clue.x + P.clue.w / 2 + (i - (n - 1) / 2) * w; if (i < got) pic(Q.loot[i], X, Y, w * 1.05); else { x.beginPath(); x.arc(X, Y, w * .16, 0, TAU); x.fillStyle = '#ffffff80'; x.fill(); } } }
    if (duo) for (const i of [0, 1]) { const on = i === Q.who, k = P.chips.k || 1, w = U * .25 * k, h = U * .1 * k * (on ? 1.1 + .03 * Math.sin(t * 6) : .9), cx = P.chips.x + (i ? 1 : -1) * U * .14 * k, Y = P.chips.y; x.globalAlpha = on ? 1 : .6; box(cx - w / 2, Y - h / 2, w, h, h / 2, TEAM[i], on ? '#fff' : INK, U * .008); pic(TOY[i], cx - w * .27, Y, h * 1.25); word(Q.pts[i], cx + w * .2, Y, h * .62, '#fff'); x.globalAlpha = 1; }
    x.restore();
  },
  // Renkli parçalardan oluşan yazı, verilen genişliğe sığacak kadar küçülür. { d } bir oktur.
  treasureText(x, list, X, Y, z, max) {
    const size = q => { x.font = `800 ${q}px Rubik,system-ui,sans-serif`; return list.map(([v]) => v.d === undefined ? x.measureText(v).width : q * .95); }; let w = size(z), sum = w.reduce((a, b) => a + b, 0); if (sum > max) { z *= max / sum; w = size(z); sum = w.reduce((a, b) => a + b, 0); } let c = X - sum / 2; x.textAlign = 'left'; x.textBaseline = 'middle'; list.forEach(([v, col], i) => { if (v.d === undefined) { x.fillStyle = col; x.fillText(v, c, Y + z * .05); } else arrow(x, c + w[i] / 2, Y, z * .85, v.d, col); c += w[i]; });
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  treasureFront(x, hands) { const { U } = this; x.save(); for (const { l, lost } of hands) if (!lost) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
