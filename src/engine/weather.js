// Hava nasıl?: ekrana yağmur, kar ya da güneş gelir; oyuncu havaya uygun giysiye uzanır, giysi kameradaki kendi üstüne oturur.
// Kamerasız oynarken ve yüz görünmezken maskot giydirilir. Yüzün yalnızca yeri kullanılır, görüntü cihazdan çıkmaz.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
import { readFace } from './face.js';
import { wrapText } from './facts.js';
import { hush, speak } from './speak.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; }, mix = (a, b, f) => a + (b - a) * f;
export const HOLD = .55;
// yes: o havada giyilenler. no: o havada kesin yanlış olanlar; tartışmalı olanlar (karda güneş gözlüğü, yağmurda mont) hiç sorulmaz.
export const SKIES = {
  yagmur: { yes: ['yagmurluk', 'yagmur-sapkasi', 'semsiye'], no: ['hasir-sapka', 'gunes-gozlugu', 'tisort', 'simit'] },
  kar: { yes: ['mont', 'bere', 'atki', 'eldiven'], no: ['hasir-sapka', 'tisort', 'simit'] },
  gunes: { yes: ['tisort', 'hasir-sapka', 'gunes-gozlugu'], no: ['mont', 'bere', 'atki', 'eldiven', 'yagmurluk'] },
};
export const SKY_KEYS = Object.keys(SKIES);
// steps: her adımda kaç doğru ve kaç yanlış giysi durur.
export const RULES = { kolay: { steps: [[1, 1], [1, 1]] }, zor: { steps: [[2, 2]] }, degisen: { steps: [[1, 1], [2, 2]] }, usta: { steps: [[3, 3]] } };
// degisen sürümünde giyindikten sonra hava değişir. Yalnızca eski giysinin yeni havada kesin yanlış olduğu geçişler vardır.
export const SHIFTS = [['yagmur', 'gunes'], ['gunes', 'yagmur'], ['kar', 'gunes'], ['gunes', 'kar']];
// Giyilme sırası: önce gövde, en üstte şemsiye ve eldiven.
const LAYER = ['yagmurluk', 'mont', 'tisort', 'atki', 'bere', 'yagmur-sapkasi', 'hasir-sapka', 'gunes-gozlugu', 'semsiye', 'eldiven'];
// Yüze göre yer: [boy, nokta, sağa, aşağı, eğim]; birim yüzün alından çeneye boyu. Maskotta birim resmin boyu, nokta ortası.
const ON_FACE = { yagmurluk: [3.95, 'chin', 0, 1.28], mont: [3.9, 'chin', 0, 1.24], tisort: [3.9, 'chin', 0, 1.3], atki: [1.6, 'chin', 0, .4], bere: [1.62, 'top', 0, -.2], 'yagmur-sapkasi': [1.95, 'top', 0, -.14], 'hasir-sapka': [2.05, 'top', 0, -.1], 'gunes-gozlugu': [1.18, 'c', 0, .02], semsiye: [2.5, 'top', 1.05, -.1, .22] };
const ON_BOT = { yagmurluk: [.72, 0, .27], mont: [.7, 0, .26], tisort: [.7, 0, .28], atki: [.5, 0, .17], bere: [.68, 0, -.4], 'yagmur-sapkasi': [.76, 0, -.36], 'hasir-sapka': [.82, 0, -.34], 'gunes-gozlugu': [.64, 0, -.18] };
// Maskotun duruşları: resim, ters mi, ellerin yeri, gövdenin sağa payı ve kalkan kollar (sol, sağ). Kol kalkınca giysinin kolu da kalkar.
const POSES = { uzgun: { hands: [[-.18, .35], [.15, .35]], body: 0, up: [0, 0] }, merhaba: { flip: true, hands: [[-.27, .32], [.28, -.02]], body: -.04, up: [0, 1] }, sevinc: { hands: [[-.32, -.09], [.32, -.09]], body: -.01, up: [1, 1] } };
// Kolu olan giysiler: omuz, kolun ucu ve kolu gövdeden ayıran çizgi; sağ kol için, resmin boyuna göre.
const SLEEVES = { yagmurluk: { from: [.68, .27], to: [.84, .74], cut: [[.655, .05], [.71, .5], [.742, .83]] }, mont: { from: [.69, .3], to: [.85, .68], cut: [[.7, .05], [.735, .42], [.76, .77]] }, tisort: { from: [.68, .26], to: [.92, .48], cut: [[.62, .02], [.715, .42], [.735, .61]] } };
GAMES.push({ id: 'weather', icon: 'havalar', art: [...new Set(Object.values(SKIES).flatMap(s => [...s.yes, ...s.no]))].map(k => 'c-' + k).concat('c-eldiven-tek', 'robot-uzgun', 'robot-merhaba', 'robot-sevinc'), family: true, behind: true, modes: ['kolay', 'zor', 'degisen', 'usta'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('havalar');
// Sekiz tur: { sky, steps: [[{ kind, ok }]] }; hava değişiyorsa skies her adımın havasıdır. Aynı hava art arda gelmez, her hava en az iki kez gelir.
export function newForecast(mode) {
  const deal = (list, ok) => list.map(kind => ({ kind, ok }));
  if (mode === 'degisen') {
    let order; do order = mixed([...SHIFTS, ...SHIFTS]); while (order.some((p, i) => i && p === order[i - 1]));
    // İlk adımda giyilen, ikincide yanlış seçenek olarak geri gelir.
    return order.map(skies => { const [A, B] = skies.map(k => SKIES[k]), old = mixed(A.yes.filter(k => B.no.includes(k)))[0], no = mixed(A.no.filter(k => !B.yes.includes(k)))[0]; return { sky: skies[0], skies, steps: [mixed([...deal([old], true), ...deal([no], false)]), mixed([...deal(mixed(B.yes).slice(0, 2), true), ...deal([old, mixed(B.no.filter(k => k !== old))[0]], false)])] }; });
  }
  const order = []; while (order.length < 9) { const b = mixed(SKY_KEYS); if (b[0] !== order.at(-1)) order.push(...b); }
  return order.slice(0, 8).map(sky => { const S = SKIES[sky], yes = mixed(S.yes), no = mixed(S.no); return { sky, steps: RULES[mode].steps.map(([a, b]) => mixed([...yes.splice(0, a).map(kind => ({ kind, ok: true })), ...no.splice(0, b).map(kind => ({ kind, ok: false }))])) }; });
}

const { stop } = Game.prototype, lang = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2);
Object.assign(Game.prototype, {
  stop(...a) { if (this.weather_) hush(); return stop.apply(this, a); },
  weatherPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, cam = !this.touch, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, n = this.weather_?.opts.length || 4, rows = n / 2;
    if (wide) {
      // Kamerada yakındaki el ekranın altına yetişemez, seçenekler yukarıda toplanır. Yer darken ortadaki seçenek içeri kayar.
      const tight = cam || tiny, r = Math.min(H * .087, W * .058), first = cam ? H * .405 : tiny ? H * .4 + r * .75 : H * .31 + r, last = cam ? H * .6 : tiny ? H * .77 : H * .885 - r, gap = Math.min((last - first) / Math.max(1, rows - 1), r * 2.9), mid = cam ? rows > 1 ? (first + last) / 2 : H * .5 : (first + last) / 2, edge = tiny ? cam ? W * .16 : W * .18 : cam && rows > 2 ? W * .08 : W * .12;
      return { r, at: i => { const row = i / 2 | 0, u = edge + (tight && rows > 2 && row === 1 ? r * 2 : 0); return { x: i % 2 ? W - u : u, y: mid + (row - (rows - 1) / 2) * gap }; }, bot: { x: W / 2, y: H * (tiny ? .63 : .6), z: H * (tiny ? .58 : .64) }, text: tiny ? { x: W * .27, y: H * .195, z: H * .055, w: W * .37, h: H * .14 } : { x: W * .4, y: H * .2, z: H * .055, w: W * .42, h: H * .07 }, stars: { x: W * (tiny ? .27 : .4), y: H * (tiny ? .07 : .085), r: Math.min(H * .035, W * .022) }, sun: tiny ? { x: W * .052, y: H * .38 } : { x: W * .675, y: H * .2 } };
    }
    const top = U * (slim ? .62 : .52), end = H - U * (slim ? .3 : cam ? .33 : .25), r = Math.min((end - top) / 6.6, W * .115), gap = Math.min((end - top - r * 2) / Math.max(1, rows - 1), r * 2.9), mid = (top + end) / 2;
    return { r, at: i => ({ x: i % 2 ? W - r * 1.2 : r * 1.2, y: mid + ((i / 2 | 0) - (rows - 1) / 2) * gap }), bot: { x: W / 2, y: mid, z: Math.min(W * .62, (end - top) * .95) }, text: { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .94, h: U * (slim ? .1 : .07) }, stars: { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 }, sun: { x: W * .13, y: U * .29 } };
  },
  // Yakından bakılabilecekler (closeup.js).
  weatherCloseups() { return this.weatherSpots().map(b => ({ name: 'c-' + b.kind })); },
  weatherSpots() { const Q = this.weather_; if (Q?.phase !== 'plan') return []; const P = this.weatherPlace(); return Q.opts.map((o, i) => ({ ...o, id: i, o, r: P.r, ...P.at(i) })).filter(b => !b.o.used); },
  weatherDeal() { const o = this.weather_, k = (o?.k ?? -1) + 1, list = o?.list || newForecast(this.mode.id); this.weather_ = { k, list, sky: list[k].sky, step: 0, opts: list[k].steps[0].map(q => ({ ...q })), worn: [], wrong: 0, miss: 0, no: 9, bad: -1, phase: 'plan', t: 0, st: 0, idle: 0, hold: {}, lock: null, face: o?.face, said: null, saidAt: 9, over: false }; this.weatherSay(null, T.weatherWords?.[SKY_KEYS.indexOf(list[k].sky)]); },
  // show: yazının yerine kısa süre duran cümle. Cihazda o dilin sesi varsa cümleler okunur.
  weatherSay(show, ...words) { const Q = this.weather_; Q.said = show; Q.saidAt = 0; if (words[0]) speak(words, lang()); },
  weatherStars() { return Math.max(1, 3 - this.weather_.wrong); },
  weather(dt, hands) {
    this.stars = this.mode.stars; if (!this.weather_) this.weatherDeal(); const Q = this.weather_; Q.t += dt; Q.st += dt; Q.no += dt; Q.saidAt += dt; this.weatherFace(dt); Q.hands = hands.filter(h => !h.lost);
    if (Q.phase === 'won') { if (Q.t > 3.6) { if (Q.k >= Q.list.length - 1) { if (!Q.over) { Q.over = true; hush(); this.finish(); } } else this.weatherDeal(); } return; }
    if (Q.phase === 'next') { const skies = Q.list[Q.k].skies; if (Q.st > (skies ? 2 : .7)) { Q.step++; if (skies) { Q.sky = skies[Q.step]; Q.worn = []; this.weatherSay(T.weatherShift, T.weatherShift, T.weatherWords?.[SKY_KEYS.indexOf(Q.sky)]); } Object.assign(Q, { phase: 'plan', st: 0, idle: 0, miss: 0, bad: -1, hold: {}, opts: Q.list[Q.k].steps[Q.step].map(q => ({ ...q })) }); } return; }
    Q.idle += dt; if (Q.st < .4) return; const over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * 1.12; if (Q.lock && !Q.hands.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of this.weatherSpots()) { const on = !(Q.lock && Math.hypot(Q.lock.x - b.x, Q.lock.y - b.y) < b.r) && Q.hands.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; this.weatherPick(b.id); return; } }
  },
  // Kameradaki en büyük yüz yumuşatılarak izlenir; kaybolursa kısa süre yerinde kalır, sonra maskot gelir.
  weatherFace(dt) {
    const Q = this.weather_; if (this.touch) return; const f = (this.faces || []).map(f => readFace(f.p)).sort((a, b) => b.h - a.h)[0]; if (!f) { if (Q.face && (Q.face.gone += dt) > 1) Q.face = null; return; }
    const n = { h: f.h, a: Math.atan2(f.right.y, f.right.x), top: { ...f.top }, chin: { ...f.chin }, c: { ...f.c } }, o = Q.face, e = o ? 1 - Math.exp(-dt * 18) : 1; Q.face = o ? { h: mix(o.h, n.h, e), a: mix(o.a, n.a, e), gone: 0, ...Object.fromEntries(['top', 'chin', 'c'].map(k => [k, { x: mix(o[k].x, n[k].x, e), y: mix(o[k].y, n[k].y, e) }])) } : { ...n, gone: 0 };
  },
  weatherPick(i) {
    const Q = this.weather_, o = Q.opts[i], at = this.weatherPlace().at(i); Q.idle = 0;
    if (!o.ok) { Q.wrong++; Q.miss++; Q.no = 0; Q.bad = i; this.series = 0; this.say('miss', .8); this.weatherSay(null, T.weatherWords?.[3 + SKY_KEYS.indexOf(Q.sky)]); return; }
    o.used = true; Q.no = 9; Q.worn.push({ kind: o.kind, at: this.clock, from: at }); this.burst(at.x, at.y, '#ffd83d', 12); this.chime(Q.worn.length * 3, .6); const why = T.weatherWhy?.[o.kind], last = !Q.opts.some(o => o.ok && !o.used), done = last && Q.step === Q.list[Q.k].steps.length - 1; this.weatherSay(why, why, ...(done ? [T.weatherWords?.[6]] : [])); if (!last) return;
    if (!done) { Q.phase = 'next'; Q.st = 0; return; }
    const n = this.weatherStars(); Q.phase = 'won'; Q.t = 0; this.gain(n, this.W / 2, this.H * .4); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star');
  },
  // İpucu: aynı adımda iki yanlıştan sonra ya da uzun beklenince doğru giysi parlar.
  weatherHint() { const Q = this.weather_; return Q.phase === 'plan' && (Q.miss >= 2 || Q.idle > 10) ? Q.opts.findIndex(o => o.ok && !o.used) : -1; },
  weatherWord() { const Q = this.weather_, w = T.weatherWords, i = SKY_KEYS.indexOf(Q.sky); return Q.said && Q.saidAt < (Q.phase === 'won' ? 1.8 : 2.4) ? Q.said : Q.phase === 'won' ? w[6] : Q.no < 2.2 ? w[3 + i] : w[i]; },
  weatherPose() { const Q = this.weather_; return Q.phase === 'won' ? 'sevinc' : Q.worn.length ? 'merhaba' : 'uzgun'; },
  // Giysinin oyuncudaki yerleri: { x, y, s, a }. Eldiven iki elde ayrı durur.
  weatherOn(kind) {
    const Q = this.weather_, F = Q.face, turn = (o, dx, dy, a) => ({ x: o.x + dx * Math.cos(a) - dy * Math.sin(a), y: o.y + dx * Math.sin(a) + dy * Math.cos(a) });
    if (F) {
      if (kind === 'eldiven') return Q.hands.slice(0, 2).map(h => { const w = h.l[0], m = h.l[9], a = Math.atan2(m.y - w.y, m.x - w.x) + TAU / 4, side = (h.l[4].x - w.x) * Math.cos(a) + (h.l[4].y - w.y) * Math.sin(a); return { x: h.c.x, y: h.c.y, s: h.hs * 2.7, a, flip: side < 0 }; });
      // Eli görünen oyuncu şemsiyeyi sapından tutar.
      if (kind === 'semsiye' && Q.hands.length) { const h = Q.hands.reduce((a, b) => b.c.x > a.c.x ? b : a), s = 2.5 * F.h; return [{ ...turn(h.c, 0, -.3 * s, .12), s, a: .12 }]; }
      const [s, o, dx, dy, a = 0] = ON_FACE[kind], tilt = o === 'chin' ? F.a * .35 : F.a, p = turn(F[o], dx * F.h, dy * F.h, tilt); return [{ ...p, y: kind === 'semsiye' ? Math.max(p.y, s * F.h * .42) : p.y, s: s * F.h, a: tilt + a }];
    }
    const { x, y, z } = this.weatherBot(), { hands: at, body, up } = POSES[this.weatherPose()]; if (kind === 'eldiven') return at.map(([dx, dy], i) => ({ x: x + dx * z, y: y + dy * z, s: z * .24, a: up[i] ? i ? .4 : -.4 : Math.PI, flip: up[i] ? !!i : !i }));
    if (kind === 'semsiye') { const [dx, dy] = at[1], s = .66 * z; return [{ ...turn({ x: x + dx * z, y: y + dy * z }, 0, -.3 * s, .25), s, a: .25 }]; }
    const [s, dx, dy, a = 0] = ON_BOT[kind]; return [{ x: x + (dx + (SLEEVES[kind] || kind === 'atki' ? body : 0)) * z, y: y + dy * z, s: s * z, a, up: SLEEVES[kind] && up }];
  },
  weatherBot() { const { x, y, z } = this.weatherPlace().bot, won = this.weather_.phase === 'won'; return { x, y: y + (won ? -Math.abs(Math.sin(this.clock * 5)) * z * .04 : Math.sin(this.clock * 1.8) * z * .012), z }; },

  // ---- çizim
  weatherDraw(x) {
    const Q = this.weather_; if (!Q || this.over) return; const { U, W, H } = this, P = this.weatherPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', hint = this.weatherHint();
    const pic = (k, X, Y, s, a = 0, flip = false) => { x.save(); x.translate(X, Y); x.rotate(a); if (flip) x.scale(-1, 1); x.drawImage(sticker(k), -s / 2, -s / 2, s, s); x.restore(); };
    x.save(); x.lineCap = x.lineJoin = 'round'; this.weatherSky(x, cam);
    const wear = w => { const e = 1 - (1 - clamp((t - w.at) / .45, 0, 1)) ** 3; for (const p of this.weatherOn(w.kind)) { const X = mix(w.from.x, p.x, e), Y = mix(w.from.y, p.y, e) - Math.sin(e * Math.PI) * U * .06, s = mix(P.r * 2, p.s, e); const up = p.up?.some(Boolean) && raised(w.kind, p.up); if (up) x.drawImage(up, X - s, Y - s, s * 2, s * 2); else pic(w.kind === 'eldiven' ? 'c-eldiven-tek' : 'c-' + w.kind, X, Y, s, p.a * e, p.flip); } }, worn = [...Q.worn].sort((a, b) => LAYER.indexOf(a.kind) - LAYER.indexOf(b.kind));
    // Maskotun şemsiyesi başının arkasında kalır, sapı elindedir.
    if (!Q.face) { const b = this.weatherBot(), pose = this.weatherPose(); worn.filter(w => w.kind === 'semsiye').forEach(wear); pic('robot-' + pose, b.x, b.y, b.z, 0, POSES[pose].flip); }
    worn.filter(w => w.kind !== 'eldiven' && (Q.face || w.kind !== 'semsiye')).forEach(wear); this.handsBehind?.(x); worn.filter(w => w.kind === 'eldiven').forEach(wear);   // gerçek el giysilerin önünde, seçeneklerin arkasında
    this.weatherFall(x);
    if (Q.phase === 'plan') for (const b of this.weatherSpots()) {
      const i = b.id, bad = Q.bad === i && Q.no < .7, X = b.x + (bad ? Math.sin(Q.no * 45) * b.r * .08 : 0), grow = Math.min(1, Q.st * 4), lit = i === hint, r = b.r * grow * (lit ? 1.04 + .04 * Math.sin(t * 7) : 1), h = Q.hold[i] || 0; x.beginPath(); x.arc(X, b.y, r, 0, TAU); x.fillStyle = bad ? '#ffc2cb' : lit ? '#ffe27a' : '#fffdf4'; x.fill(); x.strokeStyle = bad ? '#d92c48' : lit ? '#ff9d00' : INK; x.lineWidth = U * (lit || bad ? .01 : .006); x.stroke(); pic('c-' + b.kind, X, b.y, r * 1.78, Math.sin(t * 1.7 + i * 2) * .05);
      if (h > .03 && cam) { x.beginPath(); x.arc(X, b.y, r * 1.06, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .016; x.stroke(); }
    }
    const w = P.text; { const F = wrapText(x, this.weatherWord(), w.w, w.h, w.z); x.font = `800 ${F.z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = F.z * .24; x.fillStyle = Q.no < 2.2 && !won ? '#ffd0d6' : Q.said && Q.saidAt < 1.8 ? '#ffe14d' : '#fff'; F.lines.forEach((l, i) => { const y = w.y + (i - (F.lines.length - 1) / 2) * F.z * 1.15; x.strokeText(l, w.x, y); x.fillText(l, w.x, y); }); } const n = this.weatherStars(), S = P.stars; for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#ffffff60');
    x.restore();
  },
  // Gökyüzü: kamerada oyuncu görünsün diye soluk bir renk ve üstte bulut, kamerasız tam sahne.
  weatherSky(x, cam) {
    const { U, W, H } = this, sky = this.weather_.sky, t = this.clock, fon = !!this.view?.fon, [a, b, hill, far] = { yagmur: ['#5d7fa6', '#b9d2e2', '#5fa35a', '#7db873'], kar: ['#7fa8dc', '#eaf4ff', '#ffffff', '#e3effb'], gunes: ['#3fb4ff', '#d8f5ff', '#6cc653', '#9ade73'] }[sky], g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.globalAlpha = cam ? .3 : fon ? { yagmur: .5, kar: .55, gunes: 0 }[sky] : 1; x.fillStyle = g;   // manzarada yağmur ve kar göğü örter
    x.fillRect(0, 0, W, H);
    if (!cam && !fon) for (const [c, y, d, k] of [[far, .74, .04, 1.1], [hill, .84, .03, 2.3]]) { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 24; i++) x.lineTo(W * i / 24, H * (y + d * Math.sin(i / 24 * TAU * k + k * 2))); x.lineTo(W, H); x.fillStyle = c; x.fill(); }
    x.globalAlpha = cam ? .85 : 1;
    if (sky === 'gunes') { const { x: X, y: Y } = this.weatherPlace().sun, r = U * .055; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + t * .3; x.beginPath(); x.moveTo(X + Math.cos(q) * r * 1.25, Y + Math.sin(q) * r * 1.25); x.lineTo(X + Math.cos(q) * r * 1.65, Y + Math.sin(q) * r * 1.65); x.strokeStyle = '#ffcb2e'; x.lineWidth = r * .2; x.stroke(); } x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#ffd83d'; x.fill(); x.strokeStyle = '#ff9d00'; x.lineWidth = r * .09; x.stroke(); }
    else for (let i = 0; i < 5; i++) { const X = ((i * .23 + t * .008) % 1.2 - .1) * W, Y = U * (.02 + (i % 2) * .035), r = U * .075; x.fillStyle = sky === 'kar' ? '#f4f8ff' : i % 2 ? '#8b9ab0' : '#a5b2c4'; x.beginPath(); for (const [dx, dy, k] of [[-1.3, .2, .75], [-.45, -.2, 1.05], [.55, -.1, .95], [1.35, .25, .7]]) { x.moveTo(X + dx * r + k * r, Y + dy * r); x.arc(X + dx * r, Y + dy * r, k * r, 0, TAU); } x.fill(); }
    x.globalAlpha = 1;
  },
  // Yağan şeyler oyuncunun önünden geçer. Yağmurda şemsiye açıldıysa damlalar seyrelir.
  weatherFall(x) {
    const { U, W, H } = this, Q = this.weather_, t = this.clock, sky = Q.sky; if (sky === 'gunes') return; const n = sky === 'kar' ? 46 : Q.worn.some(w => w.kind === 'semsiye') ? 26 : 52; x.strokeStyle = '#d8efff'; x.fillStyle = '#fff'; x.globalAlpha = .8; x.lineWidth = U * .004;
    for (let i = 0; i < n; i++) { const u = (i * .618) % 1, f = (t * (sky === 'kar' ? .11 + i % 5 * .015 : .95 + i % 5 * .07) + i * .37) % 1; if (sky === 'kar') { x.beginPath(); x.arc(W * u + Math.sin(t * 1.3 + i) * U * .03, H * f, U * (.005 + i % 4 * .002), 0, TAU); x.fill(); } else { const X = W * (u * 1.1 - f * .04), Y = H * f; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - U * .006, Y + U * .04); x.stroke(); } } x.globalAlpha = 1;
  },
  // El seçeneklerin arkasında kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  weatherFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
// Kolları kalkmış giysi: kol, gövdeden ayrılıp omuzdan maskotun eline doğru çevrilir. Beyaz kenar ve gölge, parçalar birleşince eklenir (sticker gibi).
// Bir kez çizilip saklanır; kare, giysinin iki katı boydadır. Resim inmediyse null döner.
const made = {};
function raised(kind, up) {
  const key = kind + up, img = sprite('c-' + kind), N = 384, M = N * 5 / 6, { from: [u, v], to, cut } = SLEEVES[kind]; if (made[key]) return made[key]; if (!img.naturalWidth) return null;
  const blank = () => { const c = document.createElement('canvas'); c.width = c.height = N * 2; return [c, c.getContext('2d')]; }, [body, x] = blank(), [white, w] = blank(), [out, o] = blank(), at = (a, b) => [(a - .5) * M, (b - .5) * M], low = cut.at(-1)[1], own = Math.atan2(to[1] - v, to[0] - u), fit = .36 / Math.hypot(to[0] - u, to[1] - v);
  const clip = pts => { x.beginPath(); for (const p of pts) x.lineTo(...at(...p)); x.closePath(); x.clip(); }, draw = side => { x.scale(side, 1); x.drawImage(img, -M / 2, -M / 2, M, M); }; x.translate(N, N);
  for (const i of [0, 1]) if (up[i]) { const side = i ? 1 : -1; x.save(); x.scale(side, 1); x.translate(...at(u + .06, v + .05)); x.rotate(-.8); x.scale(fit, 1); x.rotate(-own); x.translate(...at(u, v).map(q => -q)); clip([...cut, [1.2, low], [1.2, cut[0][1]]]); draw(side); x.restore(); }
  for (const i of [0, 1]) { const side = i ? 1 : -1, edge = up[i] ? [[cut[0][0], -.2], ...cut, [1.2, low]] : [[1.2, -.2]]; x.save(); x.scale(side, 1); clip([[.497, -.2], ...edge, [1.2, 1.2], [.497, 1.2]]); draw(side); x.restore(); }
  for (let i = 0; i < 24; i++) w.drawImage(body, Math.cos(i / 24 * TAU) * 8, Math.sin(i / 24 * TAU) * 8); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#fff'; w.fillRect(0, 0, N * 2, N * 2);
  o.shadowColor = '#0d0a16a0'; o.shadowBlur = 16; o.shadowOffsetY = 9; o.drawImage(white, 0, 0); o.shadowColor = 'transparent'; o.drawImage(body, 0, 0); return made[key] = out;
}
