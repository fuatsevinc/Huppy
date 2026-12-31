// Güneş sistemi: gezegenler parmakla taşınıp Güneş'e uzaklık sırasına göre yörüngelerine konur; büyük sürümlerde arada gezegen soruları gelir.
// Gerçek boylar sürümünde aynı boyda çizilmiş gezegenlerin en büyüğü ya da en küçüğü seçilir, sonra hepsi gerçek oranına döner.
import './carry.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .55, PEEK = 1.3, READ = 1, WAIT = 6;
// Güneş'e uzaklık sırası. Adlar dil dosyalarında bu sırayla durur. SIZES: gezegenin gövdesinin yarıçapı; gerçek oranlar ekrana sığmaz, yalnızca büyüklük sırası doğrudur.
export const PLANETS = ['merkur', 'venus', 'dunya', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'];
export const SIZES = { merkur: .5, venus: .6, dunya: .63, mars: .55, jupiter: 1.05, saturn: .82, uranus: .72, neptun: .69 };
// Gerçek yarıçaplar, kilometre (NASA).
export const KM = { merkur: 2440, venus: 6052, dunya: 6371, mars: 3390, jupiter: 69911, saturn: 58232, uranus: 25362, neptun: 24622 };
// Boyları birbirine çok yakın olan çiftler aynı soruda yan yana gelmez.
const ALIKE = [['venus', 'dunya'], ['uranus', 'neptun']];
// Halkalı iki gezegenin gövdesi resimde daha küçük durur; çizerken bu oranla büyütülür.
const RINGED = { saturn: 1.95, uranus: 1.31 };
// Soruların cevapları; soru yazıları (solarFacts) ve kısa bilgiler (solarWhy) dil dosyalarında aynı sıradadır.
export const FACTS = ['jupiter', 'merkur', 'venus', 'dunya', 'mars', 'saturn', 'uranus', 'neptun', 'jupiter', 'merkur', 'venus', 'mars', 'neptun', 'dunya'];
// maps: sayı, yerine konacak gezegen sayısıdır; 0 soru turudur. sizes: gerçek boylar turunda yan yana duran gezegen sayısı. ghost: boş yörüngede gezegenin soluk izi durur. named: gezegenlerin adı baştan yazar.
export const RULES = {
  kolay: { maps: [2, 3, 3, 4, 4, 5, 5, 6], ghost: true, named: true, facts: [] },
  boy: { sizes: [2, 2, 3, 3, 3, 4, 4, 4], named: true, facts: [] },
  zor: { maps: [3, 0, 4, 0, 5, 0, 6, 0], named: true, facts: [0, 1, 2, 3, 4, 5, 6, 7, 9] },
  usta: { maps: [5, 0, 6, 0, 8, 0, 8, 0], facts: FACTS.map((_, i) => i) },
};
GAMES.push({ id: 'solar', icon: 'gezegenler', load: root => import('./solar3d.js').then(m => m.open(root)), art: ['g-gunes', ...PLANETS.map(k => 'g-' + k), 'robot-dusun', 'robot-sevinc'], behind: true, modes: ['kolay', 'boy', 'zor', 'usta'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('gezegenler');
// Sekiz tur: { put: yerine konacaklar }, { ask: soru } ya da { row: yan yana duranlar, big: en büyüğü mü sorulur, right: cevap }. Bir oyunda aynı cevap iki kez sorulmaz.
export function newTrip(mode) {
  if (RULES[mode].sizes) return newRows(RULES[mode].sizes);
  const R = RULES[mode], asks = [], out = []; for (const f of mixed(R.facts)) if (!asks.some(a => FACTS[a] === FACTS[f])) asks.push(f); let last = '';
  for (const n of R.maps) { if (!n) { out.push({ ask: asks.pop() }); continue; } let put; do put = mixed(PLANETS).slice(0, n); while (n < 8 && [...put].sort().join() === last || n > 1 && put.every((k, i) => !i || PLANETS.indexOf(k) > PLANETS.indexOf(put[i - 1]))); last = [...put].sort().join(); out.push({ put }); }
  return out;
}
function newRows(sizes) {
  const out = [], big = mixed(sizes.map((_, i) => i % 2 === 0)); let last = '';
  sizes.forEach((n, i) => { let row, right, key; do { row = mixed(PLANETS).slice(0, n); right = [...row].sort((a, b) => big[i] ? KM[b] - KM[a] : KM[a] - KM[b])[0]; key = [...row].sort().join(); } while (ALIKE.some(p => p.every(k => row.includes(k))) || key === last || out.filter(o => o.right === right).length > 2); last = key; out.push({ row, big: big[i], right }); });
  return out;
}

Object.assign(Game.prototype, {
  solarPlace() {
    // Kamerada bileği ekrandan çıkmayan yakın bir elin parmağı alt kenara inemez: geniş ekranda tabla yörüngelerin üstüne geçer, dik ekranda her şey biraz yukarı kayar.
    const { U, W, H } = this, cam = !this.touch, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, wide = W > H, slim = H > W * 1.76, n = this.solar_?.list[this.solar_.k].put?.length || 0, cols = slim ? Math.min(4, Math.max(3, Math.ceil(n / 2))) : 8, big = U * (wide ? .086 : .08), k = slim ? clamp(H / U - 1.78, 0, .25) : 0, up = cam && !wide && !slim ? U * .07 : 0;
    const sunY = !wide ? slim ? U * (.85 + .3 * k) : U * .73 - up : H * (tiny ? cam ? .56 : .54 : cam ? .51 : .475), sun = { x: W * -.015, y: sunY, r: wide ? Math.min(W * .1, H * .15) : W * .13 }, dy = wide ? H * (tiny ? cam ? .055 : .07 : cam ? .07 : .085) : U * (slim ? .13 + .15 * k : .1), x0 = wide ? .17 : .195, step = wide ? .108 : .1005;
    const at = i => ({ x: W * (x0 + step * i), y: sun.y + (i % 2 ? dy : -dy) }), ty = wide ? H * (cam ? tiny ? .33 : .235 : tiny ? .85 : .765) : slim ? H - U * (.375 + .1 * k + (cam ? .04 : 0)) : H - U * (cam ? .4 : .33), r = U * (wide ? cam && tiny ? .055 : .062 : slim ? .055 + .05 * k : .05), rows = Math.ceil(n / cols), gap = slim ? W * .235 : wide && tiny ? W * (cam ? .076 : .105) : Math.min(W * .118, U * .2), rh = U * (.185 + .2 * k), mid = W * (wide && tiny ? cam ? .34 : .45 : .5);
    const tray = i => { const row = i / cols | 0, count = row < rows - 1 ? cols : n - cols * (rows - 1); return { x: mid + (i % cols - (count - 1) / 2) * gap, y: ty + (row - (rows - 1)) * rh }; };
    // Telefonun yan duruşunda sağ üst köşe düğmelerin ve sürüm adınındır; yazı onların soluna, iki satıra sığar.
    const text = !wide ? { x: W * .5, y: U * (slim ? .55 : .465) - up, z: U * .05, w: W * .9 } : tiny ? { x: W * .325, y: H * .205, z: H * .055, w: W * .34 } : cam ? { x: W * .46, y: H * .085, z: H * .05, w: W * .44 } : { x: W * .4, y: H * .2, z: H * .055, w: W * .5 };
    const stars = !wide ? { x: W * .5, y: U * (slim ? .45 : .36) - up, r: U * .034 } : { x: W * (tiny ? .325 : cam ? .17 : .4), y: H * .085, r: Math.min(H * .035, W * .022) };
    return { sun, at, tray, r, big, gap, ring: U * .056, card: wide ? { x: W / 2, y: H * (tiny ? .84 : .78), w: W * (tiny ? .68 : .74), h: H * .14, z: H * .048 } : { x: W / 2, y: slim ? H - U * (.45 + .1 * k) : H - U * .31, w: W * .92, h: U * (slim ? .28 : .135), z: U * (slim ? .058 : .05) }, text, stars, robot: wide && !tiny ? { x: W * .06, y: H * .9, z: H * .15 } : null };
  },
  // Gerçek boylar turu: gezegenler önce aynı boyda yan yana (e = 0), cevaptan sonra gerçek oranlarıyla (e = 1).
  solarRow(e = 0) {
    const { U, W, H } = this, { row } = this.solar_, wide = W > H, tiny = wide && !this.solarPlace().robot, y = wide ? H * (tiny ? .55 : .5) : Math.min(H * .5, H - U * .62), side = k => k === 'saturn' ? 2.15 : k === 'uranus' ? 1.3 : 1, sum = a => a.reduce((s, v) => s + v, 0), top = Math.max(...row.map(k => KM[k]));
    const gap = Math.min(W * .05, U * .12), same = Math.min(U * .115, (W * .92 - gap * row.length) / sum(row.map(k => side(k) * 2))), first = row.map(k => same * side(k) * 2 + gap);
    let q = U * (tiny ? .17 : wide ? .2 : .19), last; for (; ; q *= .95) { last = row.map(k => Math.max(W * .15, q * KM[k] / top * side(k) * 2 + W * .02)); if (sum(last) <= W * .94) break; }
    const mid = (a, b) => a + (b - a) * e, at = (slots, i) => W / 2 - sum(slots) / 2 + sum(slots.slice(0, i)) + slots[i] / 2;
    return row.map((id, i) => ({ id, y, x: mid(at(first, i), at(last, i)), r: mid(same, Math.max(U * .006, q * KM[id] / top)), hit: same * 1.08, low: y + mid(same, q) * 1.12, w: mid(first[i], last[i]) }));
  },
  // Parmağın üstünde olduğu yörünge yeri. all: dolu olanlar da sayılır (soru turu).
  solarOver(p, all = false) { const Q = this.solar_, P = this.solarPlace(), near = PLANETS.map((k, i) => [Math.hypot(P.at(i).x - p.x, P.at(i).y - p.y), i, k]).filter(([d, , k]) => d < P.big * 1.15 && (all || !Q.in.has(k))).sort((a, b) => a[0] - b[0])[0]; return near ? near[1] : -1; },
  solarSpots() { const Q = this.solar_; if (Q?.phase !== 'plan') return []; if (Q.row) return this.solarRow().map(s => ({ ...s, r: s.hit })); const P = this.solarPlace(), S = PLANETS.map((k, i) => ({ id: k, i, r: P.big, ...P.at(i) })); return Q.ask === undefined ? [...Q.things, ...S.filter(s => !Q.in.has(s.id))] : S; },
  // Yakından bakılabilecekler (closeup.js).
  solarCloseups() { const Q = this.solar_; if (Q?.phase !== 'plan') return []; const { named } = RULES[this.mode.id]; return Q.row ? Q.row.map(k => ({ name: 'g-' + k, label: T.planets[PLANETS.indexOf(k)] })) : [...Q.things.map(t => t.kind), ...PLANETS.filter(k => Q.in.has(k))].map(k => ({ name: 'g-' + k, label: named ? T.planets[PLANETS.indexOf(k)] : '' })); },
  // Yerindeki gezegene dokununca ya da parmak üstünde uzunca durunca gezegen yakından açılır. Taşırken ve soru turunda açılmaz.
  solarPeek(dt, hands) {
    const Q = this.solar_, P = this.solarPlace(); if (Q.ask !== undefined || this.chosen || Q.things.some(t => this.carried(t))) { Q.peek = null; return; }
    const at = h => PLANETS.find((k, i) => { const a = P.at(i); return Q.in.has(k) && Math.hypot(a.x - h.l[8].x, a.y - h.l[8].y) < Math.max(P.ring * .8, P.big * SIZES[k]); });
    if (this.touch) { const k = hands.filter(h => h.tap).map(at).find(Boolean); if (k) this.look = 'g-' + k; return; }
    const k = hands.map(at).find(Boolean); if (!k) { Q.peek = null; Q.seen = null; } else if (k !== Q.seen) { if (Q.peek?.k !== k) Q.peek = { k, t: 0 }; if ((Q.peek.t += dt) > PEEK) { Q.peek = null; Q.seen = k; this.look = 'g-' + k; } }
  },
  solarDeal() {
    const o = this.solar_, k = (o?.k ?? -1) + 1, list = o?.list || newTrip(this.mode.id), { put = [], ask, row, big, right = FACTS[ask] } = list[k]; this.grips?.clear(); this.chosen = null;
    this.solar_ = { k, list, ask, row, big, right, why: 0, fact: null, age: 9, named: new Set(), read: !this.touch, lost: 9, in: new Map(PLANETS.filter(p => !put.includes(p)).map(p => [p, -9])), things: put.map((kind, i) => ({ kind, i, r: 1, x: this.W / 2, y: this.H * 1.2, on: 0 })), wrong: 0, slips: {}, no: 9, bad: null, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, over: false }; this.solarHome();
  },
  solarHome() { const Q = this.solar_, P = this.solarPlace(); for (const t of Q.things) { const h = P.tray(t.i); t.r = P.r; t.hx = h.x; t.hy = h.y; } },
  // Çok gezegenli turda iki yanlış bir yıldız götürür.
  solarStars() { const Q = this.solar_, n = Q.list[Q.k].put?.length || 0; return Math.max(1, 3 - (n > 4 ? Q.wrong >> 1 : Q.wrong)); },
  solar(dt, hands) {
    this.stars = this.mode.stars; if (!this.solar_) this.solarDeal(); const Q = this.solar_; Q.t += dt; Q.no += dt; Q.age += dt; this.solarHome();
    if (Q.phase === 'won') { if (Q.t > (Q.right ? 5 : 4.2)) { if (Q.k >= Q.list.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.solarDeal(); } return; }
    Q.idle += dt; const seen = hands.filter(h => !h.lost);
    if (Q.right) {
      const over = (h, b, m = 1) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * 1.05 * m, spots = this.solarSpots(); Q.lost = hands.some(h => h.lost) ? Q.lost + dt : 0;
      // Önceki turdan kalan parmak soruyu okumadan cevap vermiş sayılmaz: altındaki gezegen, parmak çekilene kadar beklemez.
      if (Q.read) { if (Q.t < READ) return; Q.read = false; const s = spots.find(b => seen.some(h => over(h, b, 1.2))); if (s) Q.lock = { id: s.id, t: 0 }; }
      if (Q.lock && ((Q.lock.t += dt) > WAIT || seen.length && !seen.some(h => over(h, spots.find(b => b.id === Q.lock.id), 1.35)))) Q.lock = null;
      for (const b of spots) {
        const on = Q.lock?.id !== b.id && seen.some(h => over(h, b) && (!this.touch || h.tap));
        // El bir an kaybolunca biriken bekleme silinmez.
        if (!on) { if (Q.hold[b.id] && !(Q.lost > 0 && Q.lost < .5)) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; }
        Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = { id: b.id, t: 0 }; this.solarAnswer(b.id); return; }
      }
      return;
    }
    if (Q.t < .5) return; this.solarPeek(dt, seen); for (const { thing, x, y } of this.carry(dt, seen, Q.things, { magnet: true })) { const i = this.solarOver({ x, y }); if (i >= 0) this.solarPut(thing, i); if (Q.phase === 'won') return; }
    // Kamerada gezegen yörüngesinin üstünde kısa süre durunca yerleşir. Doğru ve yanlış yer aynı süreyi ister, yoksa gezdirerek bulunurdu.
    if (!this.touch) for (const t of [...Q.things]) { const i = this.carried(t) ? this.solarOver(t) : -1; t.on = i < 0 || i !== t.aim ? 0 : t.on + dt; t.aim = i; if (i >= 0 && t.on > HOLD) { this.solarPut(t, i); if (Q.phase === 'won') return; } }
  },
  solarPut(t, i) {
    const Q = this.solar_, P = this.solarPlace(), k = PLANETS.indexOf(t.kind), at = P.at(i); this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; Q.idle = 0;
    // why: 0 daha uzakta, 1 daha yakında
    if (k !== i) { Q.wrong++; Q.slips[t.kind] = (Q.slips[t.kind] || 0) + 1; Q.no = 0; Q.why = i < k ? 0 : 1; Q.bad = PLANETS[i]; Q.who = t.kind; this.series = 0; this.say('miss', .8); return; }
    Q.in.set(t.kind, this.clock); Q.fact = FACTS.map((f, j) => f === t.kind ? j : -1).filter(j => j >= 0)[Q.k % FACTS.filter(f => f === t.kind).length]; Q.age = 0; Q.things = Q.things.filter(o => o !== t); Q.no = 9; this.burst(at.x, at.y, '#ffd83d', 10); this.chime(i * 2, .6); if (!Q.things.length) this.solarWon(at);
  },
  solarAnswer(k) { const Q = this.solar_, at = this.solarSpots().find(s => s.id === k); Q.idle = 0; if (k !== Q.right) { Q.wrong++; Q.no = 0; Q.bad = k; Q.named.add(k); this.series = 0; this.say('miss', .8); return; } Q.no = 9; Q.fact = Q.ask ?? null; this.burst(at.x, at.y, '#ffd83d', 16); this.solarWon(at); },
  solarWon(at) { const Q = this.solar_, n = this.solarStars(); Q.phase = 'won'; Q.t = 0; this.gain(n, at.x, at.y - this.U * .08); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); },
  // İpucu: aynı gezegende iki yanlıştan sonra ya da uzun beklenince doğru yer parlar.
  solarHint() { const Q = this.solar_; if (Q.phase !== 'plan') return null; if (Q.right) return Q.wrong >= 2 || Q.idle > 20 ? Q.right : null; const t = Q.things.find(t => this.carried(t) || this.chosen === t); if (t) return Q.slips[t.kind] >= 2 ? t.kind : null; return Q.idle > 20 ? Q.things[0]?.kind : null; },
  // Doğru yere konan gezegenin ya da doğru cevabın ardından kısa bir bilgi yazar; sonraki soruların cevapları da böyle öğrenilir.
  solarWord() {
    const Q = this.solar_, w = T.solarWords, why = Q.fact === null ? null : T.solarWhy[Q.fact];
    if (Q.phase === 'won') return Q.row ? w[10] : Q.k >= Q.list.length - 1 && !Q.right || !why ? w[5] : why;
    if (Q.row) return Q.no < 2 ? w[Q.big ? 8 : 9] : w[Q.big ? 6 : 7]; if (Q.right) return Q.no < 2 ? w[4] : w[3];
    return Q.no < 2.4 ? w[1 + Q.why].replace('{x}', T.planets[PLANETS.indexOf(Q.who)]) : why && Q.age < 5 ? why : w[0];
  },

  // ---- çizim
  solarDraw(x) {
    const Q = this.solar_; if (!Q || this.over) return; const { U, W, H } = this, P = this.solarPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', R = RULES[this.mode.id], hint = this.solarHint(), S0 = P.sun, scene = this.view?.scene?.solar ? this.view.scene : null, balls = [], late = [], held = Q.things.find(o => this.carried(o)), aim = held ? this.solarOver(held) : -1;
    // Üç boyutlu sahnede gezegenler listeye yazılır ve hep birlikte çizilir; onların üstünde duran yazı ve halkalar (top) sonraya kalır.
    const top = f => { if (scene) late.push(f); else f(); };
    const label = (s, X, Y, z, w, c = '#fff') => top(() => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); });
    const planet = (k, X, Y, r, o) => { if (scene) { balls.push({ k, x: X, y: Y, r, ...o }); return; } const s = r * 2.55 * (RINGED[k] || 1); x.drawImage(sticker('g-' + k), X - s / 2, Y - s / 2, s, s); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? scene ? .66 : .55 : 1; if (scene) { scene.seat(W, H, U); scene.sky(x, t); x.globalAlpha = 1; } else { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a1a66'); g.addColorStop(1, '#0a0b2e'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    for (let i = 0; i < 70; i++) { x.globalAlpha = .35 + .35 * Math.sin(t * (1 + i % 3) + i); x.fillStyle = '#fff'; x.beginPath(); x.arc(W * ((i * .618 + .07) % 1), H * ((i * i * .137 + .03) % 1), U * (.0014 + i % 4 * .0008), 0, TAU); x.fill(); } x.globalAlpha = 1; }
    let star3 = null, belt = null;
    this.handsBehind?.(x);   // kamerada gerçek el gezegenlerin arkasında
    if (Q.row) { const e = won ? 1 - (1 - clamp((Q.t - .3) / 1.1, 0, 1)) ** 3 : 0, L = this.solarRow(e); for (const s of L) {
      const bad = Q.bad === s.id && Q.no < .7, lit = s.id === hint, dx = bad ? Math.sin(Q.no * 45) * U * .01 : 0, h = Q.hold[s.id] || 0; if (bad || lit) { x.beginPath(); x.arc(s.x + dx, s.y, s.hit * 1.08, 0, TAU); x.fillStyle = bad ? '#ff5a7080' : '#ffcb2e80'; x.fill(); } planet(s.id, s.x + dx, s.y, s.r);
      if (h > .03 && cam) top(() => { x.beginPath(); x.arc(s.x, s.y, s.hit * 1.1, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.stroke(); });
      label(T.planets[PLANETS.indexOf(s.id)], s.x, s.low + U * .035, U * .038, s.w * .92, won && s.id === Q.right ? '#ffcb2e' : '#fff');
    } } else if (won) ({ star: star3, belt } = this.solarParade(x, planet, scene)); else {
    const far = i => { const a = P.at(i); return Math.hypot(a.x - S0.x, a.y - S0.y); };
    PLANETS.forEach((k, i) => { const on = k === hint || i === aim; x.beginPath(); x.arc(S0.x, S0.y, far(i), 0, TAU); x.strokeStyle = on ? '#ffcb2ea0' : '#ffffff3c'; x.lineWidth = U * (on ? .006 : .0035); x.stroke(); });
    if (scene) { const a = (far(3) + far(4)) / 2; star3 = S0; belt = { x: S0.x, y: S0.y, a, b: a, w: (far(4) - far(3)) * .30 }; } else { const glow = x.createRadialGradient(S0.x, S0.y, S0.r * .6, S0.x, S0.y, S0.r * 1.8); glow.addColorStop(0, '#ffb30090'); glow.addColorStop(1, '#ffb30000'); x.fillStyle = glow; x.beginPath(); x.arc(S0.x, S0.y, S0.r * 1.8, 0, TAU); x.fill(); x.drawImage(sticker('g-gunes'), S0.x - S0.r * 1.28, S0.y - S0.r * 1.28, S0.r * 2.56, S0.r * 2.56); }
    PLANETS.forEach((k, i) => {
      const a = P.at(i), r = P.big * SIZES[k], placed = Q.in.get(k), bad = Q.bad === k && Q.no < .7, dx = bad ? Math.sin(Q.no * 45) * P.ring * .12 : 0, lit = k === hint;
      if (placed === undefined) {
        const s = Math.max(P.ring, scene && R.ghost ? r * 1.12 : 0) * (lit || i === aim ? 1.1 + .06 * Math.sin(t * 7) : 1); x.beginPath(); x.arc(a.x + dx, a.y, s, 0, TAU); x.fillStyle = bad ? '#ff5a7060' : lit || i === aim ? '#ffcb2e60' : scene ? '#2a2a7a70' : '#1a1450c0'; x.fill(); if (R.ghost) { x.globalAlpha = .38; planet(k, a.x + dx, a.y, r, { ghost: true }); x.globalAlpha = 1; } x.setLineDash([U * .016, U * .013]); x.strokeStyle = bad ? '#ff5a70' : lit || i === aim ? '#ffcb2e' : '#fff'; x.lineWidth = U * .006; x.stroke(); x.setLineDash([]); if (!R.ghost) label(i + 1, a.x + dx, a.y, P.ring * .95, P.ring * 1.6, '#ffffffc0');
        const o = Q.things.find(o => o.aim === i && o.on > .05); if (o) top(() => { x.beginPath(); x.arc(a.x, a.y, s * 1.18, -TAU / 4, -TAU / 4 + TAU * clamp(o.on / HOLD, 0, 1)); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.stroke(); }); return;
      }
      const pop = 1 + .35 * Math.max(0, 1 - (t - placed) / .35), h = Q.hold[k] || 0; if (lit || bad) { x.beginPath(); x.arc(a.x + dx, a.y, P.big * 1.12, 0, TAU); x.fillStyle = bad ? '#ff5a7080' : '#ffcb2e80'; x.fill(); } planet(k, a.x + dx, a.y + Math.sin(t * 1.4 + i) * U * .003, r * pop, { moon: true });
      if (Q.peek?.k === k && Q.peek.t > .35) top(() => { x.beginPath(); x.arc(a.x, a.y, P.big * 1.1, -TAU / 4, -TAU / 4 + TAU * clamp((Q.peek.t - .35) / (PEEK - .35), 0, 1)); x.strokeStyle = '#4fe3ff'; x.lineWidth = U * .012; x.stroke(); });
      if (h > .03 && cam) top(() => { x.beginPath(); x.arc(a.x, a.y, P.big * 1.1, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.stroke(); });
      if (R.named || Q.ask === undefined || Q.named.has(k)) label(T.planets[i], a.x, a.y + P.big * .98 + U * .016, U * .029, W > H ? W * .13 : W * .185);
    });
    }
    for (const o of Q.things) if (o !== held) { const on = this.chosen === o; if (on) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.3 + .05 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e90'; x.fill(); } planet(o.kind, o.x, o.y + Math.sin(t * 2 + o.i) * U * .003, o.r * (.45 + .55 * SIZES[o.kind])); if (R.named) label(T.planets[PLANETS.indexOf(o.kind)], o.x, o.y + o.r * 1.32, U * .031, P.gap * .94, '#ffe9a0'); }
    if (scene) {
      if (held) planet(held.kind, held.x, held.y, Math.max(P.big * SIZES[held.kind], P.r * .8) * 1.12, { z: 5 });
      x.drawImage(scene.render({ star: star3, balls, belt, robot: P.robot && { ...P.robot, joy: won }, t, dt: t - (this.solarSeen_ ?? t) }), 0, 0, W, H); this.solarSeen_ = t; for (const f of late.splice(0)) f();
    }
    if (Q.ask !== undefined && !won) { const c = P.card, words = T.solarFacts[Q.ask], lines = wrap(x, words, c.z, c.w * .92, Math.floor(c.h * .9 / (c.z * 1.2))); x.beginPath(); x.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.h * .2); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke(); x.font = `700 ${lines.z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; lines.forEach((s, i) => x.fillText(s, c.x, c.y + (i - (lines.length - 1) / 2) * lines.z * 1.2)); }
    const w = P.text, say = wrap(x, this.solarWord(), w.z, w.w, 2); say.forEach((s, i) => label(s, w.x, w.y + (i - (say.length - 1) / 2) * say.z * 1.22, say.z, w.w, Q.no < 2.4 && !won ? '#ffc0c8' : '#fff')); const n = this.solarStars(), S = P.stars; for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#ffffff40');
    for (const f of late.splice(0)) f();
    if (P.robot && !scene) { const { x: X, y: Y, z: s } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), X - s / 2, Y - s / 2 + Math.sin(t * 2) * s * .03, s, s); }
    if (held && !scene) planet(held.kind, held.x, held.y, Math.max(P.big * SIZES[held.kind], P.r * .8) * 1.12);
    x.restore();
  },
  // Tur bitince Güneş ortaya gelir, gezegenler çevresinde döner: yakın olan daha hızlı.
  solarParade(x, planet, scene) {
    const { U, W, H } = this, Q = this.solar_, P = this.solarPlace(), e = 1 - (1 - clamp(Q.t / .7, 0, 1)) ** 3, S = P.sun, mid = (a, b) => a + (b - a) * e, wide = W > H, C = { x: mid(S.x, W / 2), y: mid(S.y, wide ? H * .54 : (P.text.y + H - U * .25) / 2) }, RX = W * .45, RY = wide ? H * .25 : Math.min(H * .3, W * .55), r = mid(S.r, U * (wide ? .06 : .075));
    const list = PLANETS.map((k, i) => { const a = P.at(i), d = Math.hypot(a.x - S.x, a.y - S.y), q = (i + 2.4) / 9.4, rx = mid(d, RX * q), ry = mid(d, RY * q), th = Math.atan2(a.y - S.y, a.x - S.x) + i * .75 * e + Q.t * 2.6 * ((2.4 / (i + 2.4)) ** 1.2); x.beginPath(); x.ellipse(C.x, C.y, rx, ry, 0, 0, TAU); x.strokeStyle = '#ffffff50'; x.lineWidth = U * .0035; x.stroke(); return { k, rx, ry, y: Math.sin(th), X: C.x + Math.cos(th) * rx, Y: C.y + Math.sin(th) * ry }; }), show = p => planet(p.k, p.X, p.Y, P.big * SIZES[p.k] * mid(1, .72), { z: p.y * 4 * e, moon: true });
    if (scene) { list.forEach(show); const [m, j] = [list[3], list[4]]; return { star: { ...C, r }, belt: { x: C.x, y: C.y, a: (m.rx + j.rx) / 2, b: (m.ry + j.ry) / 2, w: (j.rx - m.rx) * .28 } }; }
    list.filter(p => p.y < 0).forEach(show); x.drawImage(sticker('g-gunes'), C.x - r * 1.28, C.y - r * 1.28, r * 2.56, r * 2.56); list.filter(p => p.y >= 0).forEach(show); return {};
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  solarFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands.filter(h => !h.lost)) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Yazıyı kutuya sığan en büyük boyla satırlara böler. Boşluksuz diller (Japonca) harften bölünür.
function wrap(x, s, z, w, most) { for (; ; z *= .92) { x.font = `700 ${z}px ${FONT}`; const parts = s.includes(' ') ? s.split(' ') : [...s], gap = s.includes(' ') ? ' ' : '', out = ['']; for (const p of parts) { const next = out.at(-1) + (out.at(-1) && gap) + p; if ((x.measureText(next).width || 0) > w && out.at(-1)) out.push(p); else out[out.length - 1] = next; } if (out.length <= Math.max(1, most) || z < 8) return Object.assign(out, { z }); } }
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
