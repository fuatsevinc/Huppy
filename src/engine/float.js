// Yüzer mi, batar mı?: oyuncu eşyayı havuzun "Yüzer" ya da "Batar" yarısına bırakarak tahmin eder, doğrusunu su gösterir.
// Eşyalar carry.js ile taşınır. Kamerada havuzun bir yarısında beklemek yeter; dokunarak sürüklenir, tek eşya kaldıysa yarıya bir kez dokunmak da olur.
import './carry.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
import './shapes.js';
import './rooms.js';
import { wrapText } from './facts.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const STARS = [10, 17, 22], READ = 4.6;
// Yüzenlerde line, su çizgisinin resmin neresine geldiğidir (-1 tepe, 1 dip): karpuzun azı, topun çoğu suyun üstündedir. low resmin dibidir.
// Tatlı su ve bütün, kabuklu meyve esas alınır.
export const THINGS = {
  top: { floats: true, line: .72, low: 1 }, ordek: { floats: true, line: .5, low: 1.01 }, gemi: { floats: true, line: .7, low: 1.06 }, balon0: { floats: true, line: .86, low: 1.07 }, kutuk: { floats: true, line: .02, low: .43 }, elma: { floats: true, line: -.4, low: .97 },
  karpuz: { floats: true, line: -.62, low: .98 }, portakal: { floats: true, line: -.5, low: .96 }, limon: { floats: true, line: -.32, low: .77 }, buz: { floats: true, line: -.62, low: .84 }, mum: { floats: true, line: -.05, low: .41 }, tekne: { floats: true, line: .32, low: .85 },
  tas: { low: .8 }, anahtar: { low: .59 }, para: { low: .92 }, kasik: { low: .41 }, kilit: { low: 1.03 }, capa: { low: 1 }, bilye: { low: .7 },
  havuc: { low: .39 }, patates: { low: .57 }, uzum: { low: .95 }, yumurta: { low: .76 }, hamur: { low: .62 },
};
// Büyük ve küçük sürümünün eşyaları: çoğu turda aynı eşyanın iki boyu ya da büyük yüzenle küçük batan yan yana gelir. Ağır mı hafif mi olduğuna boyu değil, maddesi karar verir.
export const SIZES = { '+': 1.15, '-': .6 }, kindOf = s => s.replace(/[+-]$/, ''), sizeOf = s => SIZES[s.at(-1)] || 1;
const TWINS = [['kutuk', 'buz', 'elma', 'mum'], ['tas', 'hamur', 'anahtar', 'bilye']], BIGUP = ['karpuz', 'gemi', 'top', 'ordek'], LOWSMALL = ['para', 'kasik', 'uzum', 'yumurta'], BIGLOW = ['capa', 'kilit'], UPSMALL = ['limon', 'portakal'];
const EASY = ['top', 'ordek', 'gemi', 'balon0', 'kutuk', 'elma', 'tas', 'anahtar', 'para', 'kasik', 'kilit', 'capa'], ODD = ['karpuz', 'portakal', 'limon', 'buz', 'mum', 'tekne', 'elma', 'havuc', 'patates', 'uzum', 'yumurta', 'hamur', 'bilye', 'para'];
export const ROUNDS = 8;
GAMES.push({ id: 'float', icon: 'yuzer', art: [...Object.keys(THINGS), 'robot-merhaba', 'robot-sevinc', 'robot-dusun', 'robot-uyku', 'robot-tamam'], front: true, modes: ['kolay', 'boylar', 'sasirtan', 'uclu'].map(id => ({ id, stars: STARS })) });
SPRITES.push('yuzer');

// Sekiz turun eşyaları. Tek tek oynanırken yarısı yüzer, yarısı batar; hamur topunun hemen ardından aynı hamurdan yapılmış tekne gelir.
export function newPool(mode) {
  const split = list => [mixed(list.filter(k => THINGS[k].floats)), mixed(list.filter(k => !THINGS[k].floats))];
  if (mode === 'uclu') {
    const out = []; let [up, down] = split([...new Set([...EASY, ...ODD])]);
    for (let k = 0; k < ROUNDS; k++) { const n = 1 + (k + (Math.random() < .5)) % 2; if (up.length < 2 || down.length < 2) { const last = out.at(-1), [a, b] = split(Object.keys(THINGS).filter(o => !last.includes(o) && !up.includes(o) && !down.includes(o))); up = [...up, ...a]; down = [...down, ...b]; } out.push(mixed([...up.splice(0, n), ...down.splice(0, 3 - n)])); }
    return out;
  }
  if (mode === 'boylar') { const [a, b, c, d, e, f] = [...TWINS, BIGUP, LOWSMALL, BIGLOW, UPSMALL].map(mixed), twin = k => [k + '+', k + '-']; return [twin(a[0]), twin(b[0]), ...mixed([twin(a[1]), twin(b[1]), [c[0] + '+', d[0] + '-'], [c[1] + '+', d[1] + '-'], [c[2] + '+', d[2] + '-'], [e[0] + '+', f[0] + '-']])].map(mixed); }
  if (mode === 'kolay') { const [up, down] = split(EASY); return mixed([...up.slice(0, 4), ...down.slice(0, 4)]).map(k => [k]); }
  const [up, down] = split(ODD.filter(k => k !== 'hamur' && k !== 'tekne')), list = mixed([...up.slice(0, 3), ...down.slice(0, 3), 'hamur']); list.splice(list.indexOf('hamur') + 1, 0, 'tekne'); return list.map(k => [k]);
}

Object.assign(Game.prototype, {
  floatPlace() {
    const { U, W, H } = this, three = ['uclu', 'boylar'].includes(this.mode?.id), tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500;
    // Yan tutulan telefonda düğmeler ve sürüm yazısı üstte sağ yarıyı, kayıt düğmesi sağ alt köşeyi kaplar: raf sola kayar, ipucu solda kalır. Kamerada da ipucu elin yetişeceği yüksekliktedir.
    if (W > H) { const sx = tiny ? W * .285 : W / 2, l = W * .2, w = W * .6, r = three ? Math.min(U * .088, w / 13) : Math.min(U * .105, w / 7), sw = W * .165, sh = Math.min(H * .27, sw * 1.15); return { r, gap: r * (tiny ? 2.3 : 2.5), sx, shelf: H * .235, card: tiny ? { x: W * .29, y: H * .225, w: W * .36, h: H * .25 } : { x: W / 2, y: H * .225, w: W * .54, h: H * .22 }, tank: { l, r: l + w, mid: W / 2, dead: W * .035, rim: H * .405, top: H * .475, floor: H * .83 }, signs: { up: { x: W * .1, y: H * .5, w: sw, h: sh }, down: { x: W * .9, y: H * .5, w: sw, h: sh } }, chips: { x: tiny ? sx : W * .44, y: H * .055 }, bot: { x: W * .1, y: H * .815, s: Math.min(U * .27, W * .15) }, hint: { x: W * .06, y: H * .29, r: U * .055 } }; }
    const long = H > W * 1.5, chips = U * (long ? .44 : .37), low = H - U * (long ? .14 : .11), bs = U * (long ? .24 : .17), l = W * .035, w = W * .93, r = three ? Math.min(U * (long ? .1 : .08), w / 13) : U * (long ? .125 : .085), sh = U * (long ? .17 : .1), shelf = chips + U * .05 + r * (this.mode?.id === 'boylar' ? 1.6 : 1.35), sy = shelf + r * 1.35 + U * .025 + sh / 2, rim = sy + sh / 2 + U * .025;
    return { r, gap: r * 2.7, sx: W / 2, shelf, card: { x: W / 2, y: shelf, w: W * .93, h: r * (three ? 2.6 : 2.4) }, tank: { l, r: l + w, mid: W / 2, dead: W * .04, rim, top: rim + U * (long ? .09 : .055), floor: low - bs * .62 - U * .02 }, signs: { up: { x: l + w * .24, y: sy, w: w * .44, h: sh }, down: { x: l + w * .76, y: sy, w: w * .44, h: sh } }, chips: { x: W * .42, y: chips }, bot: { x: W * .14, y: low, s: bs }, hint: { x: W * .11, y: chips - U * .01, r: U * .06 } };
  },
  // Noktanın gösterdiği tahmin: havuzun yarısı ya da o yarının tabelası. Ortadaki şamandıra çizgisi kararsız yerdir.
  floatSide(p) {
    const { tank: K, signs } = this.floatPlace(); for (const [k, s] of Object.entries(signs)) if (Math.abs(p.x - s.x) < s.w / 2 && Math.abs(p.y - s.y) < s.h / 2) return k;
    return p.y > K.rim - this.U * .03 && p.y < K.floor + this.U * .05 && p.x > K.l && p.x < K.r && Math.abs(p.x - K.mid) > K.dead ? p.x < K.mid ? 'up' : 'down' : undefined;
  },
  // Yakından bakılabilecekler (closeup.js).
  floatCloseups() { const S = this.float_; return !S || S.won ? [] : S.things.map(t => ({ name: t.kind })); },
  floatSpots() { const S = this.float_; if (!S) return []; const { tank: K, hint } = this.floatPlace(), y = (K.top + K.floor) / 2; return [...S.things.filter(t => !t.side), { x: (K.l + K.mid) / 2, y }, { x: (K.r + K.mid) / 2, y }, hint]; },
  floatDeal(k) {
    const old = this.float_, list = old?.list || newPool(this.mode.id); this.grips?.clear(); this.chosen = null;
    this.float_ = { list, k, t: 0, idle: 0, wrong: 0, hints: 0, look: null, no: 9, won: 0, over: 0, wave: 0, truth: null, shown: 9, bubbles: [], things: list[k].map((s, i) => ({ kind: kindOf(s), size: sizeOf(s), i, ...THINGS[kindOf(s)], r: 0, x: this.W / 2, y: -this.H * .2, vy: 0, on: 0, tilt: 0 })) }; this.floatHome();
  },
  floatHome() { const S = this.float_, P = this.floatPlace(), n = S.things.length; for (const t of S.things) { t.r = P.r * t.size; t.hx = P.sx + (t.i - (n - 1) / 2) * P.gap; t.hy = P.shelf + P.r - t.r * t.low; } },
  floatDrop(t, side, x = null) {
    const S = this.float_, { tank: K } = this.floatPlace(), r = t.r, half = (K.r - K.l) / 2 - K.dead; this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.side = side; t.fixed = true; t.on = 0; t.vy = 0; t.age = 0; t.wet = false; S.idle = 0; if (S.look?.t === t) S.look = null;
    // u havuzdaki yerdir, ekran dönünce de geçerlidir. Üçlü sürümde her yarıda üç yer vardır.
    const from = side === 'up' ? K.l : K.mid + K.dead, at = x === null || x < from || x > from + half ? from + half / 2 : clamp(x, from + r * 1.1, from + half - r * 1.1); let u = (at - K.l) / (K.r - K.l);
    if (S.things.length > 1) { const n = S.things.length, seats = [...Array(n).keys()].map(i => (from + half * (i + .5) / n - K.l) / (K.r - K.l)).filter(v => !S.things.some(o => o !== t && o.side && Math.abs(o.u - v) < .02)); u = seats.sort((a, b) => Math.abs(a - u) - Math.abs(b - u))[0]; } t.u = u; t.y = Math.min(t.y, K.rim - r * .3); this.say('tick');
  },
  floatHint() { const S = this.float_, t = this.carriedOf(S) || S.things.find(t => !t.side); if (S.look || !t || S.won) return; S.hints++; S.idle = 0; S.look = { t, age: 0 }; this.say('pop', .6); },
  carriedOf(S) { return S.things.find(t => this.carried(t)); },
  // Su cevabı verdi: doğru tabela zıplar.
  floatShow(t) {
    const S = this.float_, good = t.floats ? t.side === 'up' : t.side === 'down'; t.done = true; S.truth = t.floats ? 'up' : 'down'; S.shown = 0; t.good = good; if (good) { this.chime(t.floats ? 12 : 5); this.burst(t.x, t.y - t.r, '#ffcb2e', 12); } else { S.wrong++; S.no = 0; this.chime(-7, .3); }
    if (S.things.some(o => !o.done)) return;
    // Neden: önce yanılınan eşyanın, yoksa sonuncunun açıklaması yazar. Aynı eşyanın iki boyunda ortak açıklama gelir.
    const o = S.things.find(o => !o.good) || t, twin = S.things.length === 2 && S.things[0].kind === S.things[1].kind; S.why = { kind: o.kind, floats: !!o.floats, size: 1, text: twin ? T.floatSame[o.floats ? 0 : 1] : T.floatWhy[Object.keys(THINGS).indexOf(o.kind)] };
    // Doğru tahmin üç, ipucuyla iki, yanılınca bir puan: yanılmak da öğretir.
    const n = S.things.length > 1 ? Math.max(1, 3 - S.wrong - S.hints) : S.wrong ? 1 : S.hints ? 2 : 3; S.won = .001; this.gain(n, t.x, t.y - t.r * 1.5); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series);
  },
  floatWater(dt, t, K) {
    const { U } = this, S = this.float_, x = K.l + t.u * (K.r - K.l); t.age += dt; t.x += (x - t.x) * (1 - Math.exp(-dt * 7)); const depth = t.y + t.low * t.r - K.top;
    if (depth <= 0 && !t.wet) { t.vy += U * 2.6 * dt; t.y += t.vy * dt; return; }
    if (!t.wet) { t.wet = true; t.hit = 0; S.wave = 1; S.waveX = t.x; this.burst(t.x, K.top, '#d6f6ff', 18); this.say('splash', t.floats ? 1.2 : .8); t.vy = Math.min(t.vy, U * (t.floats ? .75 : .55)); }
    t.hit += dt;
    if (t.floats) { const y = K.top - t.line * t.r; t.vy += ((y - t.y) * 60 - t.vy * 5.5) * dt; t.y = Math.min(t.y + t.vy * dt, K.floor - t.low * t.r); t.tilt = Math.sin(t.hit * 5) * .22 * Math.exp(-t.hit * 1.1) + Math.sin(this.clock * 1.6 + t.i) * .03; if (!t.done && t.hit > 1.25) this.floatShow(t); }
    else {
      const y = K.floor - t.low * t.r; t.vy += (U * .3 - t.vy) * (1 - Math.exp(-dt * 5)); if (t.y < y) { t.y = Math.min(y, t.y + t.vy * dt); t.tilt = Math.sin(t.hit * 4.5) * .14; if (Math.random() < dt * 22) S.bubbles.push({ x: t.x + (Math.random() - .5) * t.r, y: t.y - t.r * .4, r: U * (.005 + Math.random() * .009), a: Math.random() * 6 }); } else { t.y = y; t.tilt *= Math.exp(-dt * 8); if (!t.done) { this.burst(t.x, K.floor, '#ffe9b0', 8); this.floatShow(t); } }
    }
  },
  float(dt, hands) {
    this.stars = this.mode.stars; if (!this.float_) this.floatDeal(0); const S = this.float_, P = this.floatPlace(), K = P.tank; S.t += dt; S.idle += dt; S.no += dt; S.shown += dt; S.wave *= Math.exp(-dt * 1.3); if (S.look && (S.look.age += dt) > 6) S.look = null; this.floatHome();
    for (const b of S.bubbles) { b.y -= this.U * .28 * dt; b.x += Math.sin(this.clock * 6 + b.a) * this.U * .03 * dt; } S.bubbles = S.bubbles.filter(b => b.y > K.top); for (const t of S.things) if (t.side) this.floatWater(dt, t, K);
    const wait = S.things.filter(t => !t.side);
    if (S.won) { S.won += dt; if (S.won > .25 && !S.cheer) { S.cheer = true; if (!S.wrong) this.say('star'); } this.carry(dt, [], wait); if (this.touch && S.won > 1.6 && hands.some(h => h.tap)) { for (const h of hands) h.tap = false; S.won = 99; } if (S.won > READ) { if (S.k + 1 >= ROUNDS) this.finish(); else this.floatDeal(S.k + 1); } return; }
    const near = p => Math.hypot(p.x - P.hint.x, p.y - P.hint.y) < P.hint.r * 1.2;
    if (this.touch) { for (const h of hands) if (h.tap && near(h.l[8])) { h.tap = false; this.floatHint(); } }
    else { const on = hands.some(h => !h.lost && near(h.l[8]) && ![...(this.grips?.values() || [])].some(g => g.id === h.id)); S.over = on ? S.over + dt : 0; if (S.over > 1) { S.over = -9; this.floatHint(); } }
    if (S.t < .6) hands = [];
    // Tek eşya kaldıysa yarıya ya da tabelaya dokunmak da tahmindir.
    if (this.touch && wait.length === 1 && !this.carried(wait[0])) for (const h of hands) if (h.tap) { const s = this.floatSide(h.l[8]); if (s) { h.tap = false; this.floatDrop(wait[0], s, h.l[8].x); return; } }
    for (const { thing, x, y } of this.carry(dt, hands, wait, { magnet: true })) { const s = this.floatSide({ x, y }); if (s) this.floatDrop(thing, s, x); }
    // Kamerada eşya bir yarının üstünde bekleyince suya düşer; tabela o sırada dolar.
    if (!this.touch) for (const t of wait) if (!t.side) { const s = this.carried(t) ? this.floatSide(t) : undefined; t.on = s && s === t.aim ? t.on + dt : 0; t.aim = s; if (t.on > .75) this.floatDrop(t, s, t.x); }
    else t.aim = undefined;
  },

  // ---- çizim
  floatThing(x, t, X, Y, r, tilt = 0) { const img = sticker(t.kind), s = r * 3; x.save(); x.translate(X, Y); x.rotate(tilt); x.drawImage(img, -s / 2, -s / 2, s, s); x.restore(); },
  floatSign(x, k, s) {
    const S = this.float_, { U } = this, up = k === 'up', t = this.clock, held = S.things.find(o => !o.side && this.carried(o)), aim = held && this.floatSide(held) === k, true_ = S.truth === k && S.shown < 1.6, glow = true_ || S.look && (S.look.t.floats ? 'up' : 'down') === k, hop = true_ ? Math.abs(Math.sin(S.shown * 8)) * Math.max(0, 1 - S.shown / 1.6) * U * .035 : 0, wide = s.w > s.h * 1.7, L = U * .008;
    x.save(); x.translate(s.x, s.y - hop); x.beginPath(); x.roundRect(-s.w / 2, -s.h / 2, s.w, s.h, U * .028); x.fillStyle = up ? '#1677e0' : '#5a35c8'; x.fill();
    if (held && held.on > 0 && aim) { x.save(); x.clip(); x.fillStyle = '#ffffff55'; const h = s.h * clamp(held.on / .75, 0, 1); x.fillRect(-s.w / 2, s.h / 2 - h, s.w, h); x.restore(); } x.strokeStyle = glow || aim ? '#ffcb2e' : '#fff'; x.lineWidth = L * (glow || aim ? 1.8 : 1); x.stroke();
    // Resim: su çizgisi, üstünde ya da dibinde bir top ve ok. Okuma bilmeyen de anlar.
    const q = wide ? s.h * .31 : Math.min(s.w, s.h) * .27, cx = wide ? -s.w / 2 + s.h * .52 : 0, cy = wide ? 0 : -s.h * .15; x.lineCap = x.lineJoin = 'round'; x.lineWidth = q * .17; x.strokeStyle = '#8fe6ff'; x.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20; x.lineTo(cx + (u - .5) * q * 2.5, cy + (up ? q * .35 : -q * .55) + Math.sin(u * TAU * 2 + t * 3) * q * .1); } x.stroke();
    x.beginPath(); x.arc(cx - q * .35, cy + (up ? -q * .18 : q * .5), q * .4, 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); const a = up ? -1 : 1, ax = cx + q * .65, ay = cy + (up ? -q * .3 : q * .4), b = Math.sin(t * 4) * q * .07; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(ax, ay - a * q * .38 + b); x.lineTo(ax, ay + a * q * .38 + b); x.moveTo(ax - q * .25, ay + a * q * .12 + b); x.lineTo(ax, ay + a * q * .4 + b); x.lineTo(ax + q * .25, ay + a * q * .12 + b); x.stroke();
    const word = up ? T.floats : T.sinks, room = wide ? s.w - s.h * 1.15 : s.w * .88; let f = wide ? s.h * .42 : s.h * .24; x.font = `800 ${f}px Rubik,system-ui,sans-serif`; const m = x.measureText(word).width; if (m > room) { f *= room / m; x.font = `800 ${f}px Rubik,system-ui,sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(word, wide ? s.h * .47 : 0, wide ? f * .06 : s.h * .3); x.restore();
  },
  floatDraw(x) {
    const S = this.float_; if (!S || this.over) return; const { U, W } = this, P = this.floatPlace(), K = P.tank, t = this.clock, L = U * .008, ok = !!S.won, cam = !this.touch, w = K.r - K.l, base = K.floor + U * .035;
    const fin = (f, lw = L, s = INK) => { x.fillStyle = f; x.fill(); x.strokeStyle = s; x.lineWidth = lw; x.stroke(); }, level = X => K.top + Math.sin(X / U * 14 + t * 2.2) * U * .005 + (S.wave > .01 ? Math.sin((Math.abs(X - S.waveX) / U) * 26 - t * 13) * U * .02 * S.wave * Math.exp(-Math.abs(X - S.waveX) / U * 2.5) : 0), surface = () => { x.beginPath(); for (let i = 0; i <= 60; i++) { const X = K.l + w * i / 60; x.lineTo(X, level(X)); } }, body = () => { surface(); x.lineTo(K.r, base - U * .03); x.arcTo(K.r, base, K.r - U * .03, base, U * .03); x.lineTo(K.l + U * .03, base); x.arcTo(K.l, base, K.l, base - U * .03, U * .03); x.closePath(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    for (const k of ['up', 'down']) this.floatSign(x, k, P.signs[k]);
    // Raf: sıradaki eşyalar burada bekler.
    const n = S.things.length, sw = P.gap * (n - 1) + P.r * 3.2; x.globalAlpha = cam ? .75 : 1; x.beginPath(); x.roundRect(P.sx - sw / 2, P.shelf + P.r * 1.02, sw, U * .026, U * .012); fin('#ffb45c'); x.globalAlpha = 1;
    // Su, kum ve otlar; kamerada yarı saydam.
    x.globalAlpha = cam ? .5 : .92; const g = x.createLinearGradient(0, K.top, 0, base); g.addColorStop(0, '#7fe0ff'); g.addColorStop(1, '#1b7fd6'); body(); x.fillStyle = g; x.fill(); x.globalAlpha = cam ? .75 : 1;
    x.save(); body(); x.clip(); x.beginPath(); x.moveTo(K.l, base); for (let i = 0; i <= 30; i++) x.lineTo(K.l + w * i / 30, K.floor - U * .006 + Math.sin(i * 1.3) * U * .006); x.lineTo(K.r, base); x.closePath(); x.fillStyle = '#ffdf9a'; x.fill(); for (const [u, h, c] of [[.025, .15, '#23924a'], [.05, .1, '#3ab865'], [.975, .16, '#23924a'], [.948, .09, '#3ab865']]) { const X = K.l + w * u, y = K.floor; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + Math.sin(t * 1.4 + u * 9) * U * .03, y - U * h * .5, X + Math.sin(t * 1.4 + u * 9 + 1) * U * .02, y - U * h); x.strokeStyle = c; x.lineWidth = U * .016; x.stroke(); } x.restore(); x.globalAlpha = 1;
    // Tahmin edilen yarı aydınlanır; ortadaki şamandıralı ip iki yarıyı ayırır.
    const held = this.carriedOf(S), aim = held && this.floatSide(held); if (aim) { x.save(); body(); x.clip(); x.fillStyle = '#ffffff40'; x.fillRect(aim === 'up' ? K.l : K.mid, K.rim, w / 2, base - K.rim); x.restore(); }
    x.setLineDash([U * .004, U * .03]); x.beginPath(); x.moveTo(K.mid, level(K.mid)); x.lineTo(K.mid, K.floor - U * .01); x.strokeStyle = '#ffffffc0'; x.lineWidth = U * .01; x.stroke(); x.setLineDash([]); const by = level(K.mid); x.beginPath(); x.arc(K.mid, by, U * .024, 0, TAU); fin('#fff', L * .7); x.beginPath(); x.arc(K.mid, by, U * .024, Math.PI, TAU); x.closePath(); fin('#e5203a', L * .7);
    for (const o of S.things) if (o.side) this.floatThing(x, o, o.x, o.y, o.r, o.tilt);
    // Suyun altında kalan kısım mavileşir.
    x.globalAlpha = cam ? .18 : .22; body(); x.fillStyle = '#2f9be8'; x.fill(); x.globalAlpha = 1; for (const b of S.bubbles) { x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fillStyle = '#ffffff70'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .003; x.stroke(); }
    surface(); x.strokeStyle = '#e8fbff'; x.lineWidth = L * 1.1; x.stroke(); x.beginPath(); x.moveTo(K.l, K.rim); x.lineTo(K.l, base - U * .03); x.arcTo(K.l, base, K.l + U * .03, base, U * .03); x.lineTo(K.r - U * .03, base); x.arcTo(K.r, base, K.r, base - U * .03, U * .03); x.lineTo(K.r, K.rim); x.strokeStyle = INK; x.lineWidth = L * 2; x.stroke(); x.strokeStyle = '#ffffffd0'; x.lineWidth = L * .9; x.stroke();
    // İpucu: aynı büyüklükte su topuyla terazi. Sudan hafif olan yüzer.
    if (S.look) { const o = S.look.t, e = clamp(S.look.age / .8, 0, 1), a = (o.floats ? 1 : -1) * .28 * e * (1 + .08 * Math.sin(t * 5)), r = Math.min(P.r * .75, U * .075), arm = r * 1.9, cy = (K.top + K.floor) / 2 + r * .5, end = s => ({ x: K.mid + Math.cos(a) * arm * s, y: cy + Math.sin(a) * arm * s }); x.beginPath(); x.roundRect(K.mid - arm - r * 1.5, cy - r * 2.7, arm * 2 + r * 3, r * 4.4, r * .5); x.fillStyle = '#fffffff0'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = L; x.stroke(); x.beginPath(); x.moveTo(K.mid, cy); x.lineTo(K.mid - r * .5, cy + r * 1.3); x.lineTo(K.mid + r * .5, cy + r * 1.3); x.closePath(); fin('#ffcb2e', L * .7); const p = end(-1), q = end(1); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.strokeStyle = INK; x.lineWidth = r * .26; x.stroke(); this.floatThing(x, o, p.x, p.y - r * 1.05, r * .92, a); x.beginPath(); x.arc(q.x, q.y - r * 1.05, r * .88, 0, TAU); fin('#4db8ff', L * .7, '#0f5fae'); x.beginPath(); x.ellipse(q.x - r * .3, q.y - r * 1.4, r * .26, r * .15, -.6, 0, TAU); x.fillStyle = '#ffffffb0'; x.fill(); }
    for (const o of S.things) if (!o.side && !this.carried(o)) { if (S.look?.t === o || this.chosen === o) { x.beginPath(); x.arc(o.x, o.y, o.r * (1.22 + .05 * Math.sin(t * 8)), 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); } this.floatThing(x, o, o.x, o.y + Math.sin(t * 2 + o.i) * U * .004, o.r); }
    if (S.why && S.won > .5) this.floatWhyCard(x, S.why, P.card, clamp((S.won - .5) / .2, 0, 1));
    for (let i = 0; i < ROUNDS; i++) { x.beginPath(); x.arc(P.chips.x + (i - (ROUNDS - 1) / 2) * U * .045, P.chips.y, U * .014, 0, TAU); fin(i < S.k || i === S.k && ok ? '#3ed35c' : i === S.k ? '#ffcb2e' : '#ffffff70', U * .005); }
    const b = P.bot, happy = ok && !S.wrong, mood = S.no < 2 ? 'robot-dusun' : happy ? 'robot-sevinc' : S.idle > 25 ? 'robot-uyku' : S.k === 0 && S.t < 2 ? 'robot-merhaba' : 'robot-tamam'; this.roomsBot(x, mood, b.x, b.y, b.s, { t, seed: 1, jump: happy ? Math.abs(Math.sin(t * 8)) * .1 : 0 });
    if (!ok) { const h = P.hint, r = h.r * (S.idle > 12 ? 1 + .08 * Math.sin(t * 6) : 1); x.beginPath(); x.arc(h.x, h.y, r, 0, TAU); fin('#fff'); x.font = `800 ${r * 1.25}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4b2fb8'; x.fillText('?', h.x, h.y + r * .08); if (S.over > .05) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(h.x, h.y, r * 1.15, -TAU / 4, -TAU / 4 + TAU * clamp(S.over, 0, 1)); x.stroke(); } }
    if (this.touch) this.floatFront(x); x.restore();
  },
  // Cevabın nedeni, boşalan rafın yerinde.
  floatWhyCard(x, why, a, grow) {
    const { U } = this, pad = U * .02, pic = Math.min(a.h * .8, a.w * .2), tx = a.w - pic - pad * 3; x.save(); x.translate(a.x, a.y); x.scale(grow, grow); x.beginPath(); x.roundRect(-a.w / 2, -a.h / 2, a.w, a.h, U * .035); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = why.floats ? '#1677e0' : '#5a35c8'; x.lineWidth = U * .012; x.stroke();
    this.floatThing(x, why, -a.w / 2 + pad + pic / 2, 0, pic * .42); const key = why.text + tx; if (why.key !== key) { why.key = key; why.fit = wrapText(x, why.text, tx, a.h * .82, U * .055); } const { z, lines } = why.fit; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; lines.forEach((l, i) => x.fillText(l, a.w / 2 - pad - tx / 2, (i - (lines.length - 1) / 2) * z * 1.12 + z * .04)); x.restore();
  },
  // Taşınan eşya kamerada elin de önündedir.
  floatFront(x) { const S = this.float_; if (S && !this.over) for (const o of S.things) if (this.carried(o)) this.floatThing(x, o, o.x, o.y, o.r * 1.06); },
});
