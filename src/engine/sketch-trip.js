// Müzik çiz yolculuğu: otuz bölüm, üç yer (neon sahne, bulutların üstü, ay ışığı). Havada bir ezginin fenerleri asılıdır; oyuncu yol çizer, robot yolda ilerler, yolun geçtiği her fener çalar.
// Robot her sayfada önce ezgiyi dinletir, sonra dört vuruş sayıp yola çıkar. Yol eksikse bir pil harcar ve yeniden dener; pil biterse aynı bölüm biraz kolaylaşarak başlar, böylece her bölüm geçilebilir.
import { T, fill } from '../i18n/oyun.js';
import { Game } from './games.js';
import { COLORS, chordNotes, parse } from './music.js';
import { tourSong } from './tour-songs.js';
import { paintSide } from './fon.js';
import { PAGE, mapDraw, mapStep, star } from './trip-map.js';
import { pipeDraw } from './sketch.js';
const TAU = Math.PI * 2, KEY = 'muzik-ciz-yolculuk', TONES = ['#b01f9a', '#1c8fc8', '#5b4bd6'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hz = m => 440 * 2 ** ((m - 69) / 12), sum = a => a.reduce((p, q) => p + q, 0);
export const INKS = ['#a8ff2e', '#ff5ccf', '#35d6ff'];   // renkli bölümlerde yolların rengi
// Ayna bölümlerinin ezgileri bizimdir: baştan da sondan da aynı okunur.
const OWN = { ayna1: ['C4 E4 D4 G4 G4 D4 E4 C4', 'C G'], ayna2: ['G4 E4 C5 A4 A4 C5 E4 G4', 'C F'], ayna3: ['A4 C5 E5 D5 D5 E5 C5 A4', 'Am G'], ayna4: ['E5 D5 A4 C5 C5 A4 D5 E5', 'Am F'] };
for (const k in OWN) { const notes = parse(OWN[k][0]); OWN[k] = { bpm: 112, bar: 4, notes, end: 8, acc: OWN[k][1].split(' ') }; }
const songOf = id => OWN[id] || tourSong(id);
// pages: [ezgi, ilk vuruş, son vuruş, o sayfaya özel kural]. tempo: hız katı, pens: aynı anda kaç yol durur (yenisi en eskisini siler), cloud: uyuyan bulut, gem: altın yıldız, drift: bulutlar gezer.
// hold: uzun nota, low: ikinci ses, tones: kaç renk, sway: fenerler sallanır, hide: fenerler gizlenir, mirror ve twin: yolun kopyası, back: sağdan sola, melt: yol kaç saniyede erir, dark: karanlık.
const L = (hint, pages, more) => ({ hint, pages, tempo: 1, pens: 4, ...more });
export const SKETCH_TRIP = [
  L(1, [['kuzu', 0, 8]], { tempo: .9 }),
  L(2, [['yildiz', 0, 8], ['yildiz', 8, 16]], { tempo: .9 }),
  L(3, [['ay', 4, 12], ['kopru', 12, 20]], { pens: 1, cloud: 2 }),
  L(4, [['nese', 0, 8], ['nese', 8, 16]], { gem: 2, tempo: .9 }),
  L(5, [['jacques', 0, 8], ['jacques', 8, 16]], { twin: true, tempo: .9 }),
  L(6, [['ay', 4, 12], ['kopru', 0, 8]], { hold: true, pens: 2 }),
  L(7, [['ciftlik', 0, 8], ['ciftlik', 8, 16]], { low: true, pens: 2, tempo: .9 }),
  L(3, [['jingle', 36, 44], ['jingle', 12, 20]], { pens: 1, cloud: 1, gem: 1, tempo: .9 }),
  L(8, [['sapka', 0, 8], ['sapka', 8, 16]], { tones: 2, pens: 2, tempo: .7 }),
  L(4, [['ay', 20, 28, { cloud: 2, pens: 1 }], ['yildiz', 16, 24, { gem: 2 }], ['yildiz', 8, 16, { low: true }]], { pens: 2 }),
  L(9, [['kurek', 0, 6], ['kurek', 6, 12]], { sway: true, tempo: .75 }),
  L(10, [['kuzu', 8, 16], ['nese', 8, 16]], { hide: true, tempo: .9 }),
  L(11, [['ayna1', 0, 8], ['ayna2', 0, 8]], { mirror: true }),
  L(12, [['kopru', 16, 24], ['kus', 0, 8]], { back: true, tempo: .8 }),
  L(13, [['saints', 0, 8], ['saints', 16, 24]], { melt: 8, pens: 9, tempo: .75 }),
  L(5, [['jacques', 16, 24], ['jacques', 24, 32]], { twin: true, gem: 1, pens: 1, tempo: .8 }),
  L(6, [['ninni', 2, 8], ['ninni', 20, 26]], { hold: true, low: true, pens: 2, tempo: .9 }),
  L(8, [['kuzu', 16, 24], ['jingle', 32, 40]], { tones: 3, pens: 3, tempo: .75 }),
  L(10, [['elise', 2, 8], ['kral', 0, 8]], { hide: true, gem: 1, tempo: .7 }),
  L(3, [['sapka', 28, 36, { cloud: 2 }], ['cancan', 8, 16, { gem: 2 }], ['cancan', 16, 24, { sway: true }]], { pens: 1, tempo: .75 }),
  L(14, [['ninni', 2, 8], ['yesil', 2, 9]], { dark: true, tempo: .85 }),
  L(15, [['kugu', 0, 8], ['kugu', 16, 24]], { cloud: 2, drift: true, pens: 1, tempo: .85 }),
  L(11, [['ayna3', 0, 8], ['ayna4', 0, 8]], { mirror: true, gem: 2 }),
  L(13, [['kurek', 12, 18], ['kurek', 18, 24]], { melt: 9, back: true, pens: 9, tempo: .5 }),
  L(10, [['jacques', 8, 16], ['jacques', 0, 8], ['jacques', 24, 32]], { hide: true, twin: true, tempo: .85 }),
  L(9, [['ciftlik', 16, 24], ['ciftlik', 24, 32]], { sway: true, low: true, pens: 2, tempo: .75 }),
  L(14, [['elise', 6, 12], ['elise', 18, 24]], { dark: true, cloud: 1, pens: 1, tempo: .65 }),
  L(16, [['turk', 0, 4], ['turk', 4, 8]], { tempo: .42, pens: 2 }),
  L(8, [['mavi', 0, 8], ['mavi', 16, 24]], { tones: 2, sway: true, pens: 2, tempo: .7 }),
  L(17, [['jingle', 36, 44, { cloud: 2, pens: 1 }], ['bugi', 0, 4, { gem: 1 }], ['ayna2', 0, 8, { mirror: true }], ['saints', 16, 24, { low: true }], ['cancan', 16, 24, { hide: true }]], { pens: 2, tempo: .7 }),
];
export const sketchLoad = () => { try { const a = JSON.parse(localStorage.getItem(KEY)), n = a?.stars?.length; if (Array.isArray(a?.stars) && Array.isArray(a.pts) && a.pts.length === n && n <= SKETCH_TRIP.length && a.stars.every(s => s > 0 && s < 4) && a.pts.every(p => Number.isInteger(p) && p >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return { stars: [], pts: [] }; };
const keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* depo kapalı, yolculuk yine oynanır */ } };
const word = (n, v) => v ? fill(T.sketchWords[n], v) : T.sketchWords[n];

// Ezginin bir sayfası. Fenerin yeri 0..1: u soldan sağa vuruş, v yukarıdan aşağı ses. Aynı sayfa her oynayışta aynıdır.
export function sketchPage(R, n) {
  const [id, a, b, own] = R.pages[n], K = { ...R, ...own }, s = songOf(id), N = b - a, at = t => (t + .5) / N, list = s.notes.filter(q => q.m != null && q.at >= a - .01 && q.at < b - .01).map(q => ({ m: q.m, b: q.at - a, d: K.hold && q.d >= 2 ? Math.min(q.d, b - q.at) - .7 : 0 }));
  const acc = i => { const c = s.acc[i]; return !c || c === '-' ? null : chordNotes(c); };
  if (K.low) for (let t = Math.ceil(a / s.bar) * s.bar; t < b; t += s.bar) { const c = acc(t / s.bar); if (c) list.push({ m: c[0], b: t - a, d: 0, low: true }); }
  const ms = list.map(q => q.m), lo = Math.min(...ms), hi = Math.max(...ms), span = Math.max(7, hi - lo), mid = (hi + lo) / 2; list.sort((p, q) => p.b - q.b || q.m - p.m);
  const orbs = list.map((q, i) => ({ ...q, i, u: at(q.b), v: .5 - (q.m - mid) / span, tone: K.tones ? i % K.tones : 0, phase: i * 1.9 })); if (K.back) for (const o of orbs) o.u = 1 - o.u;
  // Bulut ve yıldız, aralığı en geniş komşu fenerlerin arasına konur.
  const top = orbs.filter(o => !o.low).sort((p, q) => p.u - q.u), gaps = top.slice(1).map((q, i) => ({ u: (top[i].u + top[i].d / N + q.u) / 2, v: (top[i].v + q.v) / 2, du: q.u - top[i].u - top[i].d / N, dv: Math.abs(q.v - top[i].v), i })).filter(g => !K.twin || g.u < .5).filter(g => !K.mirror || g.u < .46).sort((p, q) => q.du - p.du || p.dv - q.dv || p.i - q.i), clouds = gaps.splice(0, Math.min(K.cloud || 0, gaps.filter(g => g.du > .15).length)).map((g, i) => ({ u: g.u, v: g.v, du: g.du, phase: i * 2.4 })), gems = gaps.splice(0, K.gem || 0).map(g => ({ u: g.u, v: g.v + (g.v > .5 ? -.24 : .24) }));
  const band = []; for (let t = 0; t < N; t++) { const q = a + t, c = acc(Math.floor(q / s.bar)), k = q % s.bar; band.push({ b: t, drum: k === 0 ? 'kick' : 'hat', v: k === 0 ? .3 : .12 }); if (c && k === 0) band.push({ b: t, bass: c[0] - 12 }); if (c && k > 0 && (s.bar === 3 || k % 2 === 1)) band.push({ b: t, chord: [c[1], c[2], c[0] + 12] }); }
  return { K, N, orbs, clouds, gems, band, spb: 60 / s.bpm / R.tempo };
}
const RAIN = [...COLORS, '#ff4fb0'];   // do kırmızı, re turuncu ... si pembe
export const LEAD = 4;   // robot yola çıkmadan önce sayılan vuruş
// İkinci yerden sonra ezgi yalnızca ilk sayfada dinletilir; öbür sayfalarda oyuncu robotun önüne yetişir. Gizli ve karanlık sayfalar hep dinletilir.
export const heard = (K, k, place) => !k || !place || !!K.hide || !!K.dark;

Object.assign(Game.prototype, {
  skOn() { return this.id === 'sketch' && this.mode?.id === 'yolculuk'; },
  skStart() { const save = sketchLoad(), n = Math.min(save.stars.length, SKETCH_TRIP.length - 1), S = this.sketchState().trip = { save, page: n / PAGE | 0, pick: null, hold: 0, phase: 'harita', tries: {}, pts: 0 }; if (!save.stars.length) this.skDeal(0); else this.score = sum(save.pts); return S; },
  skDeal(n) {
    const S = this.sketch_.trip, R = SKETCH_TRIP[n], ease = S.tries[n] || 0, a = S.save.pts; Object.assign(S, { n, R: { ...R, tempo: R.tempo * .9 ** ease * (this.touch ? 1 : .85), melt: R.melt && R.melt * (1 + .3 * ease) }, ease, place: n / PAGE | 0, cells: 3 + R.pages.length * 2 + ease, used: 0, got: 0, lostGem: 0, pts: 0, base: sum(a) - (a[n] || 0), end: 0, at: 0 }); this.score = S.base; this.skPage(0);
  },
  skPage(k) { const S = this.sketch_.trip, P = sketchPage(S.R, k); this.sketch_.strokes = []; this.sketch_.ver++; for (const q of this.pens?.values() || []) q.s = null; Object.assign(S, { k, P, phase: heard(P.K, k, S.place) ? 'dinle' : 'git', b: heard(P.K, k, S.place) ? -1 : -LEAD - 1, band: 0, rides: 0, age: 0, say: null, bot: null, boom: null, fresh: 0 }); },
  // Oyun alanı: üstte kart ve düğmeler, altta kayıt düğmesi için yer kalır.
  skField() { const { U, W, H } = this, tall = H > W; return tall ? { x: W * .08, y: H * .36, w: W * .84, h: H * .44 } : { x: W * .1, y: H * .40, w: W * .74, h: H * .37 }; },
  skAt(u, v) { const F = this.skField(); return { x: F.x + u * F.w, y: F.y + v * F.h }; },
  skTol() { const S = this.sketch_.trip; return this.U * (this.touch ? .046 : .058) * (1 + .15 * S.ease); },
  // Fenerin şu anki yeri. Sallanan fener, robot vardığı anda hep aynı yerdedir; o yer halkayla gösterilir.
  skOrb(o, now = false) { const S = this.sketch_.trip, { K } = S.P; return this.skAt(o.u, o.v + (K.sway && now ? .2 * Math.sin((S.b - o.b) * TAU / 4) : 0)); },
  skCloud(c) { const S = this.sketch_.trip, F = this.skField(), p = this.skAt(c.u, c.v + (S.P.K.drift ? .2 * Math.sin(this.clock * .9 + c.phase) : 0)); return { ...p, r: Math.min(this.U * .05, c.du * F.w * .27) }; },
  // Yolun noktaları, kopyalarıyla birlikte piksel olarak. Eriyen noktalar atlanır.
  skPaths(s) { const { K } = this.sketch_.trip.P, F = this.skField(), { W, H } = this, T0 = this.sketch_.time, pts = s.path.filter(p => !K.melt || T0 - (p.t ?? T0) < K.melt).map(p => ({ x: p.x * W, y: p.y * H })), out = [pts]; if (K.twin) out.push(pts.filter(p => p.x < F.x + F.w / 2).map(p => ({ x: p.x + F.w / 2, y: p.y }))); if (K.mirror) out.push(pts.map(p => ({ x: F.x * 2 + F.w - p.x, y: p.y }))); return out; },
  skNear(pts, p, tol) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[i + 1] || a, dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l && l < (this.U * .15) ** 2 ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0, 1) : 0; if (Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y) < tol) return true; } return false; },
  // Hangi fenerlerden doğru bir yol geçiyor?
  skCover() {
    const S = this.sketch_.trip, { K, N, orbs, gems } = S.P, tol = this.skTol(), F = this.skField(), sets = this.sketch_.strokes.map(s => ({ s, all: this.skPaths(s) }));
    for (const { s, all } of sets) if (K.tones && s.tone == null) for (const o of orbs) if (this.skNear(all[0], this.skOrb(o), tol)) { s.tone = o.tone; this.sketch_.ver++; break; }
    const hit = (p, tone) => sets.some(({ s, all }) => (!K.tones || tone == null || s.tone === tone) && all.some(a => this.skNear(a, p, tol)));
    for (const o of orbs) { const p = this.skOrb(o); if (!o.d) o.on = hit(p, o.tone); else { let n = 0; for (let i = 0; i <= 4; i++) n += hit({ x: p.x + o.d / N * F.w * (K.back ? -1 : 1) * i / 4, y: p.y }, o.tone); o.on = n >= 4; } } for (const g of gems) g.on = hit(this.skAt(g.u, g.v));
  },
  // Robotun yerini veren nokta: o sütunda robota en yakın yol, yol yoksa sıradaki fenere doğru süzülür.
  skBot(dt) {
    const S = this.sketch_.trip, { K, N } = S.P, F = this.skField(), b = S.phase === 'dinle' || S.b < 0 ? 0 : clamp(S.b, 0, N), u = (b + .5) / (N), U1 = K.back ? 1 - u : u, x = F.x + clamp(S.phase === 'dinle' || S.b < 0 ? K.back ? 1.02 : -.02 : U1, -.02, 1.02) * F.w, was = S.bot || { x, y: F.y + F.h / 2, tilt: 0 }; let y = null, slope = 0;
    for (const s of this.sketch_.strokes) for (const pts of this.skPaths(s)) for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i]; if ((x < a.x) === (x < c.x) || Math.hypot(a.x - c.x, a.y - c.y) > this.U * .15) continue; const Y = a.y + (c.y - a.y) * (x - a.x) / (c.x - a.x); if (y === null || Math.abs(Y - was.y) < Math.abs(y - was.y)) { y = Y; slope = Math.atan2((c.y - a.y) * Math.sign(c.x - a.x), Math.abs(c.x - a.x)); } }
    const road = y !== null; if (!road) y = S.phase === 'dinle' || S.b < 0 ? F.y + F.h * .5 : was.y; const k = 1 - Math.exp(-dt * (road ? 22 : 5)); S.bot = { x, y: was.y + (y - was.y) * k, tilt: was.tilt + (clamp(slope, -.9, .9) - was.tilt) * (1 - Math.exp(-dt * 12)), road, back: !!K.back };
  },
  skSound(f) { try { f(this.sound); } catch (e) { console.warn(e); } },
  skRing(m, v = .5) { if (this.sound) this.skSound(s => { s.note(hz(m + 12), v, 1.2, 0, 'kutu'); s.wire('arp', m, v * .5); }); },

  // pts: haritada seçen parmaklar. Çizim sketch() içinde biter, bu adım ondan sonra çalışır.
  skStep(dt, pts) {
    const G = this.sketchState(), S = G.trip || this.skStart(); G.time += dt; S.age += dt;
    if (S.phase === 'harita') { const all = SKETCH_TRIP.length, n = mapStep(this, S, dt, pts, Math.min(all, S.save.stars.length + 1), all); if (n != null) { this.skDeal(n); S.fresh = .5; } return; }
    if (S.phase === 'son') { S.end += dt; if (S.end > 3.8 || S.end > 1.4 && pts.some(p => p.tap)) { if (!S.won) this.skDeal(S.n); else if (S.n + 1 >= SKETCH_TRIP.length) this.finish(); else this.skDeal(S.n + 1); S.fresh = .5; } return; }
    const { P } = S, { K, N, orbs, gems, band, spb } = P; S.fresh -= dt;
    // Çizilen yeni noktaların zamanı ve buluta değen yol.
    for (const s of G.strokes) { for (let i = s.path.length - 1; i >= 0 && s.path[i].t == null; i--) s.path[i].t = G.time; if (s.done || !s.path.length) continue; const q = s.tip || s.path.at(-1), e = { x: q.x * this.W, y: q.y * this.H }, c = P.clouds.map(c => this.skCloud(c)).find(c => this.skNear([s.was || e, e], c, c.r)); s.was = e; if (c) { G.strokes.splice(G.strokes.indexOf(s), 1); G.ver++; for (const h of this.pens.values()) if (h.s === s) { h.s = null; h.wait = true; } S.boom = { x: c.x, y: c.y, at: this.clock }; this.burst(c.x, c.y, '#cfe4ff', 16); this.say('bonk', .5); } }
    if (K.melt) for (const s of [...G.strokes]) if (s.done && s.path.every(p => G.time - p.t > K.melt)) G.strokes.splice(G.strokes.indexOf(s), 1);
    this.skCover(); for (const o of orbs) { if (o.on && !o.was && S.age > .3) { o.found = this.clock; this.say('tick', .5); } o.was = o.on; }
    const old = S.b; S.b += dt / spb; const passed = b => old < b && S.b >= b;
    if (S.phase === 'dinle') { for (const o of orbs) if (passed(o.b)) { o.rang = this.clock; o.shown = this.clock; this.skRing(o.m, .28); } if (S.b > N + .5) Object.assign(S, { phase: 'git', b: -LEAD, band: 0 }); this.skBot(dt); return; }
    if (S.b < 0) { for (let i = -LEAD; i < 0; i++) if (passed(i) || i === -LEAD && old === -LEAD) this.skSound(s => s?.drum('hat', .4)); }
    while (S.band < band.length && (band[S.band].b - S.b) * spb < .1) { const e = band[S.band++], w = Math.max(0, (e.b - S.b) * spb); if (this.sound) this.skSound(s => { if (e.drum) s.drum(e.drum, e.v, S.place === 1 ? 'dunya' : 'rock', w); else if (e.bass) s.wire('bas', e.bass, .26, w); else for (const m of e.chord) s.note(hz(m), .05, .5, w); }); }
    this.skBot(dt);
    for (const o of orbs) if (passed(o.b)) {
      const p = this.skOrb(o); o.shown = this.clock; if (o.on) { o.rang = this.clock; if (!o.got) S.pts += 2; o.got = true; o.hit = true; this.skRing(o.m); this.burst(p.x, p.y, this.skTone(o), 9, .7); } else { o.hit = false; o.sad = this.clock; this.skSound(s => s?.drum('tom2', .25)); } this.score = S.base + S.pts;
    }
    for (const g of gems) if (!g.got && g.on && Math.abs(S.bot.x - this.skAt(g.u, g.v).x) < this.U * .02) { const p = this.skAt(g.u, g.v); g.got = true; S.pts += 5; this.score = S.base + S.pts; this.burst(p.x, p.y, '#ffcb2e', 22); this.say('star', .6); }
    if (S.b < N + .4) return; S.used++; S.rides++; const all = orbs.every(o => o.hit);
    if (all) { if (S.rides === 1) S.pts += 10; this.score = S.base + S.pts; S.lostGem += gems.filter(g => !g.got).length; this.say('level', .7); if (S.k + 1 < S.R.pages.length) this.skPage(S.k + 1); else this.skEnd(true); return; }
    if (S.used >= S.cells) { this.skEnd(false); return; } Object.assign(S, { b: -LEAD, band: 0, say: { i: 18, at: this.clock } }); this.say('miss', .4);
  },
  skEnd(won) {
    const S = this.sketch_.trip, a = S.save, extra = S.used - S.R.pages.length; Object.assign(S, { phase: 'son', end: 0, won, stars: won ? Math.max(1, (extra < 1 ? 3 : extra < 3 ? 2 : 1) - (S.lostGem ? 1 : 0)) : 0 });
    if (!won) { S.tries[S.n] = Math.min(4, S.ease + 1); this.score = S.base + (a.pts[S.n] || 0); this.say('miss', .6); return; }
    a.stars[S.n] = Math.max(a.stars[S.n] || 0, S.stars); a.pts[S.n] = Math.max(a.pts[S.n] || 0, S.pts); keep(a); this.score = sum(a.pts); this.say('cheer'); this.confetti(); this.confetti();
  },

  // ---- görünüm
  skTone(o) { return this.sketch_.trip.P.K.tones ? INKS[o.tone] : RAIN[[0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][o.m % 12]]; },
  // Fener ne kadar görünür? Gizli bölümlerde çalınca, yol üstünden geçince ve kaçırılınca görünür.
  skSeen(o) { const S = this.sketch_.trip; if (!S.P.K.hide || o.on) return 1; const a = this.clock - (o.shown ?? -9); return clamp(1.6 - a, 0, 1); },
  skDraw(x, dt) {
    const G = this.sketchState(), S = G.trip, { U, W, H, clock } = this, tall = H > W; if (!S) return; const place = S.phase === 'harita' ? S.page : S.place; if (this.touch && place) paintSide(x, 'sketch', W, H, place - 1); if (this.over) return;
    if (S.phase === 'harita') { mapDraw(this, x, S, { open: Math.min(SKETCH_TRIP.length, S.save.stars.length + 1), stars: S.save.stars, tones: TONES, ask: word(19) }); return; }
    const { P } = S, { K, orbs, gems, clouds } = P, F = this.skField(), R = Math.max(5, U * .0135), v = this.view || {}; x.save(); x.lineCap = x.lineJoin = 'round';
    x.fillStyle = place === 1 ? '#0a164a66' : '#0a083044'; x.beginPath(); x.roundRect(F.x - U * .07, F.y - U * .10, F.w + U * .14, F.h + U * .2, U * .05); x.fill();
    // Vuruş çizgileri; gizli fenerlerin sütunu görünür kalır.
    for (const o of orbs) { const p = this.skOrb(o); x.strokeStyle = '#ffffff2c'; x.lineWidth = U * .002; x.setLineDash([U * .008, U * .012]); x.beginPath(); x.moveTo(p.x, F.y - U * .06); x.lineTo(p.x, F.y + F.h + U * .06); x.stroke(); } x.setLineDash([]);
    if (K.twin || K.mirror) { x.strokeStyle = '#ffffffa0'; x.lineWidth = U * .004; x.beginPath(); x.moveTo(F.x + F.w / 2, F.y - U * .08); x.lineTo(F.x + F.w / 2, F.y + F.h + U * .08); x.stroke(); }
    const roads = G.strokes.flatMap(s => this.skPaths(s).map((pts, i) => ({ s, pts, copy: i, c: K.tones ? s.tone == null ? '#f4f6ff' : INKS[s.tone] : INKS[0] })));
    for (const q of roads) { if (q.pts.length < 2) continue; for (const [w, a] of [[5.5, .10], [3.4, .16]]) { x.globalAlpha = a; x.strokeStyle = q.c; x.lineWidth = R * w; x.beginPath(); q.pts.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); } } x.globalAlpha = 1;
    if (K.sway) for (const o of orbs) { const p = this.skOrb(o); x.strokeStyle = '#ffffffb0'; x.lineWidth = U * .003; x.setLineDash([U * .01, U * .008]); x.beginPath(); x.arc(p.x, p.y, U * .036, 0, TAU); x.stroke(); } x.setLineDash([]);
    const scene = this.skScene(), show = { R, roads, F, N: P.N, back: K.back, orbs: orbs.map(o => ({ o, ...this.skOrb(o, true), r: this.skSize(), c: this.skTone(o), seen: this.skSeen(o), len: o.d / P.N * F.w * (K.back ? -1 : 1) })), gems: gems.map(g => ({ g, ...this.skAt(g.u, g.v), r: U * .03 })), clouds: clouds.map(c => this.skCloud(c)), bot: S.bot, joy: S.phase === 'son' && S.won, sad: S.phase === 'son' && !S.won, clock, W, H, U, listen: S.phase === 'dinle' };
    const pic = scene?.render(show, dt); if (pic) x.drawImage(pic, 0, 0, W, H); else this.skFlat(x, show);
    if (K.dark && S.phase !== 'son') this.skNight(x, show);
    for (const c of show.clouds) { x.font = `700 ${c.r * .5}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.fillStyle = '#fff'; for (let i = 0; i < 2; i++) { const a = (clock * .5 + i / 2) % 1; x.globalAlpha = Math.sin(a * Math.PI) * .9; x.fillText('z', c.x + c.r * (.5 + a * .5), c.y - c.r * (.6 + a * 1.1)); } } x.globalAlpha = 1;
    this.skPens(x, R); if (S.phase === 'son') this.skResult(x); else this.skCard(x, tall); x.restore();
  },
  skSize() { const S = this.sketch_.trip, F = this.skField(), us = S.P.orbs.map(o => o.u).sort((a, b) => a - b); let d = 1; for (let i = 1; i < us.length; i++) if (us[i] - us[i - 1] > .001) d = Math.min(d, us[i] - us[i - 1]); return clamp(d * F.w * .42, this.U * .018, this.U * .034); },
  // Üç boyutlu sahne yalnızca yolculukta iner; inmezse ya da kapanırsa düz çizim sürer.
  skScene() { if (!this.view || typeof document === 'undefined') return null; const B = Game.skBox ||= {}; if (!B.job) B.job = import('./sketch3d.js').then(m => { B.scene = m.open(); }).catch(e => { console.warn(e); }); return B.scene && !B.scene.dead ? B.scene : null; },
  skFlat(x, D) {
    const { U } = this; for (const q of D.roads) { if (q.pts.length > 1) pipeDraw(x, q.pts, D.R); }
    for (const q of D.orbs) { if (q.seen <= 0) continue; x.globalAlpha = q.seen; if (q.len) { x.strokeStyle = q.c + '90'; x.lineWidth = q.r * 1.6; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x + q.len, q.y); x.stroke(); } this.tourOrb(x, q.x, q.y, q.r * (q.o.on ? 1.15 : 1), q.o.on || !q.o.sad ? q.c : '#6a6f86'); } x.globalAlpha = 1;
    for (const g of D.gems) if (!g.g.got) star(x, g.x, g.y, g.r); for (const c of D.clouds) { x.fillStyle = '#c9d6ee'; for (const [a, b, r] of [[-.45, .15, .5], [.45, .15, .5], [0, -.2, .62], [0, .25, .5]]) { x.beginPath(); x.arc(c.x + a * c.r, c.y + b * c.r, r * c.r, 0, TAU); x.fill(); } }
    if (D.bot) this.tourOrb(x, D.bot.x, D.bot.y - U * .04, U * .035, '#16b8a8');
  },
  // Karanlık: robotun ve kalemin çevresi aydınlıktır, yol ve çalan fener ışır.
  skNight(x, D) {
    const { U, W, H } = this, q = 4, c = this.night_ ||= document.createElement('canvas'), w = Math.ceil(W / q), h = Math.ceil(H / q); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const k = c.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h); k.fillStyle = '#03041ef0'; k.beginPath(); k.roundRect((D.F.x - U * .07) / q, (D.F.y - U * .1) / q, (D.F.w + U * .14) / q, (D.F.h + U * .2) / q, U * .05 / q); k.fill(); k.globalCompositeOperation = 'destination-out';
    const hole = (X, Y, r, a = 1) => { const g = k.createRadialGradient(X / q, Y / q, 0, X / q, Y / q, r / q); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .8})`); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.beginPath(); k.arc(X / q, Y / q, r / q, 0, TAU); k.fill(); };
    if (D.bot) hole(D.bot.x, D.bot.y - U * .05, U * .2); for (const P of this.pens?.values() || []) if (P.at) hole(P.at.x, P.at.y, U * .2); for (const o of D.orbs) { const a = Math.max(o.o.on ? .9 : .16, clamp(1.3 - (this.clock - (o.o.shown ?? -9)), 0, 1)); hole(o.x, o.y, U * .075, a); }
    k.lineCap = 'round'; k.strokeStyle = 'rgba(0,0,0,.75)'; k.lineWidth = U * .035 / q; for (const r of D.roads) { k.beginPath(); r.pts.forEach((p, i) => i ? k.lineTo(p.x / q, p.y / q) : k.moveTo(p.x / q, p.y / q)); k.stroke(); } x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, W, H);
  },
  skPens(x, R) { const { U } = this; for (const P of this.pens?.values() || []) { if (!P.at) continue; if (P.on) { const g = x.createRadialGradient(P.at.x, P.at.y, 0, P.at.x, P.at.y, U * .05); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#fff6c0c0'); g.addColorStop(1, '#fff6c000'); x.fillStyle = g; x.beginPath(); x.arc(P.at.x, P.at.y, U * .05, 0, TAU); x.fill(); } if (this.touch) continue; const q = U * .014; x.lineWidth = Math.max(1.5, U * .003); for (const p of [P.a, P.b]) { x.strokeStyle = '#fffbe0'; x.fillStyle = '#c8ff3c'; if (P.on) x.fillRect(p.x - q / 2, p.y - q / 2, q, q); else x.strokeRect(p.x - q / 2, p.y - q / 2, q, q); } } },
  // Üstteki kart: pil, duran yol sayısı, yıldız ve sayfa. Altında o anki söz.
  skCard(x, tall) {
    const S = this.sketch_.trip, { U, W, H, clock } = this, { P } = S, text = (t, X, Y, z, c = '#fff', max = W * .92) => { x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const q = x.measureText(t).width; if (q > max) { z *= max / q; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    const left = S.cells - S.used, pens = P.K.pens < 4 ? P.K.pens : 0, used = this.sketch_.strokes.length, h = U * .062, s = U * .034, items = [...Array.from({ length: S.cells }, (_, i) => ['pil', i < left]), ...pens ? ['|', ...Array.from({ length: pens }, (_, i) => ['yol', i >= used])] : [], ...P.gems.length ? ['|', ...P.gems.map(g => ['yıldız', g.got])] : [], ...S.R.pages.length > 1 ? ['|', ...S.R.pages.map((_, i) => ['sayfa', i < S.k ? 1 : i === S.k ? .5 : 0])] : []];
    const w = items.reduce((a, i) => a + (i === '|' ? s * .55 : i[0] === 'yol' ? s * 1.25 : i[0] === 'sayfa' ? s * .72 : s), s * .9), max = tall ? W * .94 : W * .44, k = Math.min(1, max / w), X = tall ? W / 2 - w * k / 2 : U * .36, y = tall ? H * .215 : U * .085; x.save(); x.translate(X, y); x.scale(k, k); x.fillStyle = '#0d0a16c8'; x.beginPath(); x.roundRect(0, -h / 2, w, h, h / 2); x.fill(); let cx = s * .45;
    for (const i of items) {
      if (i === '|') { cx += s * .55; continue; } const [n, on] = i;
      if (n === 'pil') { x.fillStyle = on ? '#3fe08a' : '#4a4f70'; x.beginPath(); x.roundRect(cx + s * .2, -s * .38, s * .6, s * .84, s * .12); x.fill(); x.fillRect(cx + s * .36, -s * .52, s * .28, s * .16); if (on) { x.fillStyle = '#ffffff90'; x.fillRect(cx + s * .3, -s * .28, s * .12, s * .64); } cx += s; }
      else if (n === 'yol') { x.strokeStyle = on ? INKS[0] : '#4a4f70'; x.lineWidth = s * .24; x.beginPath(); x.moveTo(cx + s * .2, s * .22); x.bezierCurveTo(cx + s * .5, -s * .7, cx + s * .7, s * .7, cx + s * 1.05, -s * .22); x.stroke(); cx += s * 1.25; }
      else if (n === 'yıldız') { star(x, cx + s / 2, 0, s * .46, on); cx += s; } else { x.fillStyle = on === 1 ? '#ffcb2e' : on ? '#fff' : '#5a5f80'; x.beginPath(); x.arc(cx + s * .36, 0, s * (on === .5 ? .26 : .18), 0, TAU); x.fill(); cx += s * .72; }
    }
    x.restore(); const mid = tall ? W / 2 : W * .345, ty = y + U * .09, mx = tall ? W * .94 : W * .54, say = S.say && clock - S.say.at < 1.8;
    if (S.phase === 'git' && S.b < 0) text(String(Math.ceil(-S.b)), S.bot ? clamp(S.bot.x, U * .1, W - U * .1) : W / 2, (S.bot?.y || H / 2) - U * .24, U * .09 * (1 + .25 * (Math.ceil(-S.b) + S.b)), '#ffcb2e');
    const main = `${word(0, { n: S.n + 1 })}: ${word(S.R.pages[S.k][3] ? this.skRule(P.K) : S.R.hint)}`, line = say ? word(S.say.i) : S.phase === 'dinle' && S.age > 3.2 && S.k + S.rides === 0 ? word(20) : main; text(line, tall ? W / 2 : Math.max(mid, U * .05 + mx / 2), ty, U * .046, say ? '#ffb3c8' : '#fff', mx);
  },
  // Karışık bölümde o sayfanın kuralı.
  skRule(K) { return K.mirror ? 11 : K.hide ? 10 : K.sway ? 9 : K.cloud ? 3 : K.low ? 7 : K.gem ? 4 : 1; },
  skResult(x) {
    const S = this.sketch_.trip, { U, W, H } = this, k = Math.min(1, S.end * 3), tall = H > W, y = H * (tall ? .24 : .30); x.fillStyle = `rgba(13,10,22,${.5 * k})`; x.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) { const a = clamp(S.end * 2.2 - i * .55, 0, 1), on = i < S.stars, z = on ? 1 + .35 * Math.sin(a * Math.PI) : 1; star(x, W / 2 + (i - 1) * U * .2, y - (i === 1 ? U * .03 : 0), U * .085 * z * (on ? a : 1), on && a > 0, (i - 1) * .14); }
    const next = S.n + 1, t = word(!S.won ? 22 : next >= SKETCH_TRIP.length ? 25 : next === PAGE ? 23 : next === PAGE * 2 ? 24 : 21); let z = U * .085 * k; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const w = x.measureText(t).width; if (w > W * .88) { z *= W * .88 / w; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, W / 2, y + U * .17); x.fillStyle = S.won ? '#ffcb2e' : '#9fe8ff'; x.fillText(t, W / 2, y + U * .17);
  },
});
