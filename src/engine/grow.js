// Tohumdan çiçeğe: bir canlının büyüme resimleri parmakla taşınıp sıraya dizilir; sıra tamamlanınca canlı ekranda büyür.
import './carry.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .55, SHOW = 1.15;   // yerinde bekleme; büyüme gösterisinde her resmin süresi
// Büyüme adımları, ilkinden sonuncusuna. Resimler tools/art/growth.js ve tools/art/animals.js içinde; adlar dil dosyalarında aynı sıradadır.
export const LIVES = {
  aycicegi: ['y-aycekirdegi', 'y-filiz', 'y-aycicegi-fide', 'y-aycicegi-tomurcuk', 'y-aycicegi'],
  elma: ['y-elma-cekirdek', 'y-filiz', 'y-elma-fidan', 'y-elma-cicekli', 'y-elma-agac'],
  kabak: ['y-kabak-cekirdek', 'y-filiz', 'y-kabak-cicek', 'y-kabak-yesil', 'y-kabak'],
  domates: ['y-domates-cekirdek', 'y-filiz', 'y-domates-cicek', 'y-domates-yesil', 'y-domates'],
  kelebek: ['y-kelebek-yumurta', 'h-tirtil', 'y-koza', 'y-kelebek'],
  kurbaga: ['y-kurbaga-yumurta', 'y-iribas', 'y-iribas-bacakli', 'h-kurbaga'],
  tavuk: ['y-tavuk-yumurta', 'y-catlak-yumurta', 'y-civciv', 'h-tavuk'],
};
// Adı yazılan bütün resimler; dil dosyalarındaki growSteps aynı sıradadır.
export const STEPS = [...new Set(Object.values(LIVES).flat())];
export const KINDS = Object.keys(LIVES), PLANTS = ['aycicegi', 'elma', 'kabak', 'domates'];
// n: en çok resim sayısı. given: ilk resmi baştan yerinde duran tur sayısı.
// gap: bütün resimler yerindedir, biri eksiktir; tepsideki öbür iki resim başka canlılarındır.
export const RULES = { kolay: { n: 3, given: 3 }, eksik: { n: 5, given: 0, gap: true }, zor: { n: 4, given: 0 }, usta: { n: 5, given: 0 } };
GAMES.push({ id: 'grow', icon: 'saksi', art: [...new Set(Object.values(LIVES).flat()), 'robot-dusun', 'robot-sevinc'], behind: true, modes: ['kolay', 'eksik', 'zor', 'usta'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('saksi');
// Sekiz tur: { life, pics: doğru sıradaki resimler, given }. İlk ve son adım hep vardır, aradakiler seçilir. Aynı canlı art arda gelmez.
export function newGarden(mode) {
  const R = RULES[mode], order = mixed(KINDS); order.push(mixed(KINDS.slice().filter(k => k !== order.at(-1)))[0]);
  return order.map((life, i) => { const all = LIVES[life], n = Math.min(R.n, all.length), mid = mixed(all.map((_, j) => j).slice(1, -1)).slice(0, n - 2); if (R.gap) {
      // Bir yanlış resim aynı türden (bitki ya da hayvan), biri öbür türdendir. Aynı sıradaki benzer resim (başka bitkinin tohumu) ve ortak filiz konmaz.
      const miss = Math.random() * all.length | 0, plant = PLANTS.includes(life), other = same => mixed(KINDS.filter(k => k !== life && PLANTS.includes(k) === (plant === same)).flatMap(k => LIVES[k].filter((p, j) => j !== miss && p !== 'y-filiz')))[0];
      return { life, given: 0, pics: all, miss, extra: [other(true), other(false)] };
    }
    return { life, given: i < R.given ? 1 : 0, pics: all.filter((_, j) => !j || j === all.length - 1 || mid.includes(j)) }; });
}

Object.assign(Game.prototype, {
  growPlace() {
    const { U, W, H } = this, cam = !this.touch, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, wide = W > H, slim = H > W * 1.5, Q = this.grow_, n = Q ? Q.list[Q.k].pics.length : 3, cols = slim ? (n === 4 ? 2 : 3) : n, rows = Math.ceil(n / cols), tray = Q?.list[Q.k].extra ? 3 : n - (Q?.list[Q.k].given || 0), top = wide ? H * (tiny ? .375 : .285) : U * (slim ? .61 : .52), end = wide ? H * (cam ? tiny ? .78 : .745 : .875) : H - U * (slim ? .3 : .25);
    const rh = Math.min((end - top) / (rows * 2 + .35), U * .46), shift = (end - top - rh * (rows * 2 + .35)) / 2, r = Math.min(rh * .445, W * (slim ? .142 : wide ? .07 : n > 4 ? .08 : .108)), gap = Math.min(W * (wide ? .172 : slim ? .325 : .97 / n), r * 2.7);
    // Yan ekranda kamera varken iki sıra da yakın bir elin yetiştiği yükseklikte durur; yan tutulan telefonda düğmelerin ve sürüm yazısının altından başlar.
    // Taşınacak resimler ilk resmi verilmiş turda bir eksiktir, yine ortalanır.
    const spot = (i, m, y) => { const row = i / cols | 0, count = Math.min(cols, m - row * cols); return { x: W / 2 + (i % cols - (count - 1) / 2) * gap, y: y + rh * (row + .5) }; };
    return { slot: i => spot(i, n, top + shift), tray: i => spot(i, tray, top + shift + rh * (rows + .35)), r, cols, mid: { x: W / 2, y: (top + end) / 2, r: Math.min((end - top) * .46, W * .4) }, text: wide ? { x: W * (tiny ? .28 : .4), y: H * (tiny ? .23 : .2), z: H * (tiny ? .062 : .055), w: W * (tiny ? .36 : .42) } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, stars: wide ? { x: W * (tiny ? .28 : .4), y: H * .085, r: Math.min(H * .035, W * .022) } : { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 }, robot: wide ? { x: W * .06, y: H * .9, z: H * .15 } : null };
  },
  // Parmağın üstünde olduğu boş yer.
  growOver(p) { const Q = this.grow_, P = this.growPlace(), near = Q.list[Q.k].pics.map((_, i) => [Math.hypot(P.slot(i).x - p.x, P.slot(i).y - p.y), i]).filter(([d, i]) => d < P.r * 1.15 && !Q.in.has(i)).sort((a, b) => a[0] - b[0])[0]; return near ? near[1] : -1; },
  growSpots() { const Q = this.grow_; if (Q?.phase !== 'plan') return []; const P = this.growPlace(); return [...Q.things, ...Q.list[Q.k].pics.map((_, i) => ({ i, r: P.r, ...P.slot(i) })).filter(s => !Q.in.has(s.i))]; },
  // Yakından bakılabilecekler (closeup.js).
  growCloseups() { const Q = this.grow_; return Q?.phase !== 'plan' ? [] : [...Q.things.map(t => t.kind), ...[...Q.in.keys()].map(i => LIVES[Q.list[Q.k].life][i])].map(name => ({ name })); },
  growDeal() {
    const o = this.grow_, k = (o?.k ?? -1) + 1, list = o?.list || newGarden(this.mode.id), { pics, given } = list[k], { miss, extra } = list[k]; this.grips?.clear(); this.chosen = null;
    let order; const left = extra ? [miss, -1, -2] : pics.map((_, i) => i).slice(given); do order = mixed(left); while (order.every((v, i) => v === left[i]));   // tepside hazır sıra durmasın
    this.grow_ = { k, list, in: new Map(extra ? pics.map((_, i) => [i, -9]).filter(([i]) => i !== miss) : given ? [[0, -9]] : []), things: order.map((at, i) => ({ at, i, kind: at < 0 ? extra[-1 - at] : pics[at], r: 1, x: this.W / 2, y: this.H * 1.2, on: 0 })), wrong: 0, slips: {}, no: 9, why: 0, bad: -1, phase: 'plan', t: 0, idle: 0, over: false }; this.growHome();
  },
  growHome() { const Q = this.grow_, P = this.growPlace(); for (const t of Q.things) { const h = P.tray(t.i); t.r = P.r; t.hx = h.x; t.hy = h.y; } },
  growStars() { return Math.max(1, 3 - this.grow_.wrong); },
  grow(dt, hands) {
    this.stars = this.mode.stars; if (!this.grow_) this.growDeal(); const Q = this.grow_; Q.t += dt; Q.no += dt; this.growHome();
    if (Q.phase === 'won') { const n = Q.list[Q.k].pics.length; if (this.touch && Q.t > 1 && hands.some(h => h.tap)) { for (const h of hands) h.tap = false; Q.t = Q.t < n * SHOW ? n * SHOW : 99; } if (Q.t > n * SHOW + 1.7) { if (Q.k >= Q.list.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.growDeal(); } return; }
    Q.idle += dt; if (Q.t < .5) return;
    for (const { thing, x, y } of this.carry(dt, hands.filter(h => !h.lost), Q.things, { magnet: true })) { const i = this.growOver({ x, y }); if (i >= 0) this.growPut(thing, i); if (Q.phase === 'won') return; }
    // Kamerada resim yerin üstünde kısa süre durunca yerleşir. Doğru ve yanlış yer aynı süreyi ister, yoksa gezdirerek bulunurdu.
    if (!this.touch) for (const t of [...Q.things]) { const i = this.carried(t) ? this.growOver(t) : -1; t.on = i < 0 || i !== t.aim ? 0 : t.on + dt; t.aim = i; if (i >= 0 && t.on > HOLD) { this.growPut(t, i); if (Q.phase === 'won') return; } }
    // Yanlış resim ele gelirse başka bir resmin üstünde durunca o alınır; yoksa açık el elindekini yalnızca yanlış yere bırakarak değiştirebilirdi.
    if (!this.touch) for (const t of Q.things) { const o = this.carried(t) && t.aim < 0 && Q.things.find(o => o !== t && !this.carried(o) && Math.hypot(o.x - t.x, o.y - t.y) < t.r * .9); t.swap = o ? (t.swap || 0) + dt : 0; if (t.swap > HOLD) { t.swap = 0; this.grips.delete(t); } }
  },
  growPut(t, i) {
    const Q = this.grow_, at = this.growPlace().slot(i); this.grips?.delete(t); if (this.chosen === t) this.chosen = null; t.on = 0; Q.idle = 0;
    // why: 0 daha önce olur, 1 daha sonra olur, 3 başka canlının
    if (t.at !== i) { Q.wrong++; Q.slips[t.at] = (Q.slips[t.at] || 0) + 1; Q.no = 0; Q.why = t.at < 0 ? 3 : t.at < i ? 0 : 1; Q.bad = i; this.series = 0; this.say('miss', .8); return; }
    Q.in.set(i, this.clock); Q.things = Q.things.filter(o => o !== t); Q.no = 9; this.burst(at.x, at.y, '#ffd83d', 12); this.chime(i * 2, .6);
    if (!Q.things.some(o => o.at >= 0)) { const n = this.growStars(), m = this.growPlace().mid; Q.phase = 'won'; Q.t = 0; this.gain(n, m.x, m.y - m.r * .8); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); }
  },
  // İpucu: aynı resimde iki yanlıştan sonra ya da uzun beklenince resmin yeri parlar.
  growHint() { const Q = this.grow_; if (Q.phase !== 'plan') return -1; const t = Q.things.find(t => this.carried(t) || this.chosen === t); if (t && t.at >= 0 && !Q.list[Q.k].extra) return Q.slips[t.at] >= 2 || Q.idle > 12 ? t.at : -1; return Q.idle > 12 && !Q.list[Q.k].extra ? Math.min(...Q.things.map(t => t.at)) : -1; },
  // Eksik sürümünde yer zaten bellidir; iki yanlıştan ya da uzun beklemeden sonra doğru resmin kendisi parlar.
  growGlow(o) { const Q = this.grow_; return !!Q.list[Q.k].extra && o.at >= 0 && (Q.wrong >= 2 || Q.idle > 12); },
  growStep() { const Q = this.grow_, n = Q.list[Q.k].pics.length; return Math.min(n - 1, Q.t / SHOW | 0); },
  // Elde ya da seçili duran resmin, büyüme gösterisinde de o anki resmin adı yazar.
  growWord() {
    const Q = this.grow_, w = T.growWords, R = Q.list[Q.k], name = k => T.growSteps[STEPS.indexOf(k)];
    if (Q.phase === 'won') { const i = this.growStep(); return i === R.pics.length - 1 && Q.t > R.pics.length * SHOW ? w[3].replace('{x}', T.growNames[KINDS.indexOf(R.life)]) : name(R.pics[i]); }
    if (Q.no < 2.4) return w[1 + Q.why]; const t = Q.things.find(t => this.carried(t) || this.chosen === t); return t ? name(t.kind) : R.extra ? w[5] : w[0];
  },

  // ---- çizim
  growDraw(x) {
    const Q = this.grow_; if (!Q || this.over) return; const { U, W, H } = this, P = this.growPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', hint = this.growHint(), pics = Q.list[Q.k].pics, held = Q.things.find(o => this.carried(o)), aim = held ? this.growOver(held) : -1, r = P.r;
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    const card = (X, Y, q, fill, edge, w = .006) => { x.beginPath(); x.roundRect(X - q, Y - q, q * 2, q * 2, q * .36); x.fillStyle = fill; x.fill(); x.strokeStyle = edge; x.lineWidth = U * w; x.stroke(); }, pic = (k, X, Y, q) => { const s = q * 2.25; x.drawImage(sticker(k), X - s / 2, Y - s / 2, s, s); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fcbff'); g.addColorStop(.75, '#dff6ff'); if (!this.view?.fon) { x.fillStyle = g; x.fillRect(0, 0, W, H); }
    if (!this.view?.fon) for (const [c, y, a, k] of [['#9ade73', .7, .05, 1.1], ['#6cc653', .8, .035, 2.3]]) { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 24; i++) x.lineTo(W * i / 24, H * (y + a * Math.sin(i / 24 * TAU * k + k * 2))); x.lineTo(W, H); x.fillStyle = c; x.fill(); }
    x.globalAlpha = 1; this.handsBehind?.(x);   // kamerada gerçek el resimlerin arkasında
    if (won) this.growFilm(x, pic, P); else {
      pics.forEach((k, i) => {
        const a = P.slot(i), at = Q.in.get(i), bad = Q.bad === i && Q.no < .7, X = a.x + (bad ? Math.sin(Q.no * 45) * r * .08 : 0), lit = i === hint || i === aim;
        if ((i + 1) % P.cols && i < pics.length - 1) { const b = P.slot(i + 1), m = (a.x + b.x) / 2, q = Math.min((b.x - a.x - r * 2) * .36, r * .24); x.beginPath(); x.moveTo(m - q, a.y); x.lineTo(m + q, a.y); x.moveTo(m + q * .1, a.y - q * .85); x.lineTo(m + q, a.y); x.lineTo(m + q * .1, a.y + q * .85); for (const [c, w] of [[INK, .02], ['#fff', .011]]) { x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
        if (at === undefined) {
          x.setLineDash([U * .018, U * .014]); card(X, a.y, r * (lit ? 1.03 + .03 * Math.sin(t * 7) : 1), bad ? '#ff5a7080' : lit ? '#ffcb2eb0' : '#ffffff70', bad ? '#d92c48' : lit ? '#c98a00' : INK); x.setLineDash([]); label(i + 1, X, a.y, r * .95, r * 1.5, '#fff');
          const o = Q.things.find(o => o.aim === i && o.on > .05); if (o) { x.beginPath(); x.arc(a.x, a.y, r * .72, -TAU / 4, -TAU / 4 + TAU * clamp(o.on / HOLD, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .014; x.stroke(); }
        } else { const q = r * (1 + .22 * Math.max(0, 1 - (t - at) / .35)); card(X, a.y, q, '#fffdf4', '#2f9e3c', .009); pic(k, X, a.y, q); }
      });
      for (const o of Q.things) if (o !== held) { const on = this.chosen === o || this.growGlow(o), y = o.y + Math.sin(t * 2 + o.i) * U * .003; card(o.x, y, r * (on ? 1.05 + .03 * Math.sin(t * 8) : 1), on ? '#ffe27a' : '#fffdf4', INK, on ? .01 : .006); pic(o.kind, o.x, y, r); }
    }
    const w = P.text; label(this.growWord(), w.x, w.y, w.z, w.w, Q.no < 2.4 && !won ? '#ffd0d6' : '#fff'); const n = this.growStars(), S = P.stars; for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#ffffff60');
    if (P.robot) { const { x: X, y: Y, z: s } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), X - s / 2, Y - s / 2 + Math.sin(t * 2) * s * .03, s, s); }
    if (held) { card(held.x, held.y, r * 1.06, '#fffdf4', '#ff7a1a', .01); pic(held.kind, held.x, held.y, r * 1.06); }
    x.restore();
  },
  // Tur bitince resimler tek yerde arka arkaya belirir: canlı gözünün önünde büyür. Bitkiye yağmur yağar, sonunda güneş açar.
  growFilm(x, pic, P) {
    const { U } = this, Q = this.grow_, { life, pics } = Q.list[Q.k], { x: X, y: Y, r: R } = P.mid, i = this.growStep(), k = clamp((Q.t - i * SHOW) / .3, 0, 1), last = i === pics.length - 1;
    const glow = x.createRadialGradient(X, Y, R * .2, X, Y, R * 1.15); glow.addColorStop(0, '#fffbe0f0'); glow.addColorStop(.75, '#fff3b0a0'); glow.addColorStop(1, '#fff3b000'); x.fillStyle = glow; x.beginPath(); x.arc(X, Y, R * 1.15, 0, TAU); x.fill();
    if (last) for (let j = 0; j < 12; j++) { const a = j / 12 * TAU + Q.t * .5; x.beginPath(); x.moveTo(X + Math.cos(a - .09) * R * .8, Y + Math.sin(a - .09) * R * .8); x.lineTo(X + Math.cos(a) * R * 1.12, Y + Math.sin(a) * R * 1.12); x.lineTo(X + Math.cos(a + .09) * R * .8, Y + Math.sin(a + .09) * R * .8); x.closePath(); x.fillStyle = '#ffcb2ec0'; x.fill(); }
    const q = R * .78 * (.86 + .14 * i / (pics.length - 1)), pop = 1 + .16 * Math.sin(k * Math.PI), sway = last ? Math.sin(Q.t * 5) * .05 : 0;
    x.save(); x.translate(X, Y + q * .85); x.rotate(sway); x.scale(2 - pop, pop); pic(pics[i], 0, -q * .85, q); x.restore();
    if (!last && PLANTS.includes(life)) for (let j = 0; j < 14; j++) { const f = (Q.t * 1.3 + j * .37) % 1, a = X + (((j * .618) % 1) - .5) * R * 1.7, b = Y - R + f * R * 1.7; x.globalAlpha = Math.sin(f * Math.PI); x.beginPath(); x.moveTo(a, b - U * .022); x.quadraticCurveTo(a + U * .013, b, a, b + U * .008); x.quadraticCurveTo(a - U * .013, b, a, b - U * .022); x.fillStyle = '#1f8fff'; x.fill(); } x.globalAlpha = 1;
    pics.forEach((_, j) => { x.beginPath(); x.arc(X + (j - (pics.length - 1) / 2) * U * .045, Y + R * 1.02, U * (j === i ? .014 : .01), 0, TAU); x.fillStyle = j <= i ? '#2f9e3c' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .004; x.stroke(); });
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  growFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
