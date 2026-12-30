// Küçük kasiyer: hayvan müşteriler bir oyuncak seçer, oyuncu istenen parayı tablaya koyup yeşil düğmeyle verir.
// Kolay sürümde tablaya fiyat kadar para konur, topla sürümünde iki oyuncağın fiyatı toplanır. Zor ve iki kişilik sürümde müşteri fazla verir, para üstü hazırlanır.
// Paralar hiçbir ülkenin parası değildir: üstlerinde yalnızca sayı ve yıldız vardır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', TEAM = ['#1e7bff', '#ff3d5a'], TOY = ['ordek', 'ayi'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0], mix = a => [...a].sort(() => Math.random() - .5);
export const HOLD = .6, AGAIN = 1, FULL = 8;
const SHOPPERS = ['h-ayi', 'h-tavsan', 'h-kopek', 'h-kurbaga', 'h-penguen', 'h-inek'], GOODS = ['araba', 'roket', 'ordek', 'kup', 'tekne', 'futbol', 'karpuz', 'havuc'];
// rounds: [verilen para, en düşük fiyat, en yüksek fiyat]. Verilen 0 ise müşteri tam fiyatı öder.
export const RULES = {
  kolay: { money: [1, 2, 5, 10], rounds: [[0, 2, 4], [0, 3, 6], [0, 6, 9], [0, 7, 12], [0, 11, 15], [0, 13, 19]] },
  topla: { money: [1, 2, 5, 10], items: 2, rounds: [[0, 1, 4], [0, 2, 5], [0, 3, 7], [0, 4, 9], [0, 5, 12], [0, 6, 14]] },
  zor: { money: [1, 2, 5, 10, 20], rounds: [[10, 3, 8], [10, 2, 9], [20, 7, 17], [20, 3, 14], [50, 21, 43], [50, 11, 38]] },
  iki: { money: [1, 2, 5, 10], rounds: [[10, 2, 9], [10, 2, 9], [20, 6, 17], [20, 6, 17], [20, 3, 16], [20, 3, 16]] },
};
GAMES.push({ id: 'cashier', icon: 'kasa', art: [...SHOPPERS, ...GOODS, 'ayi'], behind: true, modes: [{ id: 'kolay', stars: [10, 16, 22] }, { id: 'topla', stars: [10, 16, 22] }, { id: 'zor', stars: [9, 15, 21] }, { id: 'iki', stars: [4, 8, 12] }] });
SPRITES.push('kasa');

// Tutarı veren en az sayıdaki para, büyükten küçüğe. Bu para takımında hep en büyüğünü almak en azı verir.
export function fewest(sum, money) { const out = []; for (const v of [...money].sort((a, b) => b - a)) while (sum >= v) { out.push(v); sum -= v; } return out; }
const total = a => a.reduce((n, v) => n + v, 0), between = (a, b) => a + Math.random() * (b - a + 1) | 0;

Object.assign(Game.prototype, {
  cashierPlace() {
    const { U, W, H } = this, money = RULES[this.mode?.id || 'kolay'].money, n = money.length, buttons = [], put = (id, x, y, r) => buttons.push({ id, x, y, r }); let scene, tray, chips, under = false;
    // under: kamerada paralar üstte, tabla altta durur; bileği görüntüden çıkmayan yakındaki el de paralara ve düğmelere yetişir.
    if (H > W) {
      const slim = H > W * 1.5, duo = this.mode?.id === 'iki', top = U * (duo ? slim ? .5 : .47 : .4), end = H - U * (slim ? .275 : .24), rows = slim ? U * .43 : U * .16, y1 = end - rows, th = U * (slim ? .23 : .155), tw = Math.min(W * .94, th * 4.1); tray = { x: W / 2 - tw / 2, y: y1 - th, w: tw, h: th }; scene = { x: W * .03, y: top, w: W * .94, h: y1 - th - top - U * .025 }; chips = { x: W / 2, y: U * (slim ? .43 : .4) };
      if (slim) { const p = Math.min(W * .95 / n, U * .225); money.forEach((v, i) => put(v, W / 2 + (i - (n - 1) / 2) * p, y1 + U * .12, p * .43)); put('sil', W * .3, y1 + U * .33, U * .08); put('git', W * .64, y1 + U * .33, U * .1); } else { under = !this.touch; const all = [...money, 'sil', 'git'], p = W * .95 / all.length, y = under ? tray.y + U * .075 : y1 + U * .09; if (under) tray.y += rows; all.forEach((v, i) => put(v, W / 2 + (i - (all.length - 1) / 2) * p, y, p * .44)); }
    } else {
      // Yan tutulan telefonda sağ üstü düğmeler ve sürüm adı (114 piksel), sağ altı kayıt düğmesi kaplar.
      const px = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500 ? W / globalThis.innerWidth : 0, top = 118 * px, th = px ? Math.min(H * .17, W * .09) : Math.min(H * .21, W * .115), tw = th * 4, p = Math.min(W * .48 / n, H * .18), q = Math.min(p * .435, px ? H * .08 : H); under = !this.touch;
      const line = px ? under ? [top + q, top + q * 2 + H * .09, top + q * 2 + H * .185] : [top + H * .05 + th + q + H * .015, H * .895, top + H * .05] : under ? [H * .285, H * .48, H * .62] : [H * .61, H * .8, H * .295], mid = px && under ? Math.min(W * .745, W - 74 * px - tw / 2) : W * .745; scene = { x: W * .02, y: H * .2, w: W * .47, h: H * .66 }; chips = { x: W * .28, y: H * .11 }; tray = { x: mid - tw / 2, y: line[2], w: tw, h: th };
      money.forEach((v, i) => put(v, W * .745 + (i - (n - 1) / 2) * p, line[0], q)); put('sil', W * .66, line[1], Math.min(H * .075, W * .05)); put('git', W * .8, line[1], Math.min(H * (px ? .08 : .086), W * .06));
    }
    // Müşteri solda, fiş sağda durur; ikisi de sahnenin ortasındadır.
    const z = Math.min(scene.h, scene.w * .5), cy = scene.y + scene.h / 2, k = Math.min(scene.h, scene.w * .46 * 1.15), mid = scene.x + scene.w / 2, gap = Math.min(scene.w * .25, z * .56);
    return { scene, tray, under, buttons, chips, buyer: { x: mid - gap, y: cy, z }, bill: { x: mid + gap - k / 2.3, y: cy - k / 2, w: k / 1.15, h: k }, shelf: [0, 1, 2].map(i => { const r = Math.min(scene.w / 6.4, scene.h * .3); return { x: mid + (i - 1) * r * 2.1, y: cy, r }; }) };
  },
  // Dört paraya kadar tek sıra ve iri, daha çoğunda iki sıra.
  cashierWide() { const Q = this.cashier_; return Q.tray.length <= 4 && !(Q.phase === 'plan' && Q.tries >= 2 && Q.tray.length + this.cashierRest().length > 4); },
  cashierCoin(k) { const { x, y, w, h } = this.cashierPlace().tray, c = w / 4, r = this.cashierWide() ? h : h / 2; return { x: x + (k % 4 + .5) * c, y: y + ((k / 4 | 0) + .5) * r, r: Math.min(c, r) * (r === h ? .43 : .46) }; },
  // İpucunda eksik kalan paralar; tablada fazlası varsa boş.
  cashierRest() { const Q = this.cashier_, rest = fewest(this.cashierNeed(), RULES[this.mode.id].money); for (const v of Q.tray) { const i = rest.indexOf(v); if (i < 0) return []; rest.splice(i, 1); } return rest; },
  // Şu anda basılabilen yerler: önce paralar, sonra silme ve verme düğmeleri, en son tabladaki paralar.
  cashierSpots() {
    const Q = this.cashier_; if (!Q) return []; const P = this.cashierPlace(); if (Q.phase === 'pick') return P.shelf.map((s, i) => ({ id: 'raf' + i, ...s })); if (Q.phase !== 'plan') return [];
    return [...P.buttons.filter(b => typeof b.id === 'number' ? Q.tray.length < FULL : Q.tray.length), ...Q.tray.map((v, k) => ({ id: 'para' + k, ...this.cashierCoin(k) }))];
  },
  cashierDeal() {
    const o = this.cashier_, R = RULES[this.mode.id], round = (o?.round ?? -1) + 1, [given, low, high] = R.rounds[round], duo = this.mode.id === 'iki', line = o?.line || mix(SHOPPERS), prices = []; while (prices.length < (duo ? 3 : R.items || 1)) { const p = between(low, high); if (!prices.includes(p) && p !== o?.price) prices.push(p); }
    const goods = mix(GOODS.filter(g => g !== o?.item)).slice(0, prices.length); this.cashier_ = { round, line, buyer: line[round % line.length], given, goods, prices, item: goods[0], price: R.items ? total(prices) : prices[0], tray: [], phase: 'come', t: 0, tries: 0, off: 0, thrift: false, who: round % 2, pts: o?.pts || [0, 0], hold: {}, lock: null, press: null, over: false }; this.say('go', .4);
  },
  cashierNeed() { const Q = this.cashier_; return Q.given ? Q.given - Q.price : Q.price; },
  cashier(dt, hands) {
    this.stars = this.mode.stars; if (!this.cashier_) this.cashierDeal(); const Q = this.cashier_; Q.t += dt; if (Q.press && (Q.press.t += dt) > .3) Q.press = null;
    if (Q.phase === 'come') { if (Q.t > .9) { Q.phase = this.mode.id === 'iki' ? 'pick' : 'plan'; Q.t = 0; } return; }
    if (Q.phase === 'bad') { if (Q.t > 1.1) { Q.phase = 'plan'; Q.t = 0; } return; }
    if (Q.phase === 'won') { if (Q.t > 1.7) { if (Q.round >= RULES[this.mode.id].rounds.length - 1) { if (!Q.over) { Q.over = true; if (this.mode.id === 'iki') this.score = Math.max(...Q.pts); this.finish(); } } else this.cashierDeal(); } return; }
    const list = this.cashierSpots(), seen = hands.filter(h => !h.lost), over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * (this.touch ? 1.1 : .95); if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of list) {
      const on = seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } if (this.touch) { this.cashierPress(b.id); return; }
      // Kamerada aynı para, el çekilmeden biraz daha beklenerek bir kez daha konur. Öteki yerler elin çekilmesini bekler.
      if (Q.lock && (Q.lock.id !== b.id || typeof b.id !== 'number')) continue; Q.hold[b.id] = (Q.hold[b.id] || 0) + dt / (Q.lock ? AGAIN : HOLD); if (Q.hold[b.id] >= 1) { Q.hold = {}; Q.lock = { id: b.id, x: b.x, y: b.y, r: b.r }; this.cashierPress(b.id); return; }
    }
  },
  cashierPress(id) {
    const Q = this.cashier_; Q.press = { id, t: 0 }; if (typeof id === 'number') { Q.tray.push(id); this.chime({ 1: 0, 2: 2, 5: 4, 10: 7, 20: 9 }[id], .4); return; }
    if (id.startsWith('raf')) { const i = +id.slice(3); Q.item = Q.goods[i]; Q.price = Q.prices[i]; Q.phase = 'plan'; Q.t = 0; this.chime(7, .4); return; } if (id === 'sil') { Q.tray.pop(); this.say('tick', .4); return; } if (id.startsWith('para')) { Q.tray.splice(+id.slice(4), 1); this.say('tick', .4); return; }
    Q.off = Math.sign(total(Q.tray) - this.cashierNeed()); if (Q.off) { Q.phase = 'bad'; Q.t = 0; Q.tries++; this.series = 0; this.say('miss', .7); return; } this.cashierWon();
  },
  // Tek seferde doğru tutar üç puandır. En az sayıda parayla verilirse bir puan daha gelir.
  cashierWon() {
    const Q = this.cashier_, c = this.cashierPlace().buyer, duo = this.mode.id === 'iki'; Q.thrift = Q.tray.length === fewest(this.cashierNeed(), RULES[this.mode.id].money).length; const n = Math.max(1, 3 - Q.tries) + (Q.thrift ? 1 : 0); Q.phase = 'won'; Q.t = 0; if (duo) { Q.pts[Q.who] += n; this.score = Math.max(...Q.pts); this.pops.push({ t: '+' + n, x: c.x, y: c.y - c.z * .35, age: 0, c: '#ffcb2e' }); } else this.gain(n, c.x, c.y - c.z * .35); if (!Q.tries) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); this.burst(c.x, c.y, '#ffcb2e', 22, 1);
  },

  // ---- çizim
  cashierDraw(x) {
    const Q = this.cashier_; if (!Q || this.over) return; const { U, W, H } = this, P = this.cashierPlace(), t = this.clock, cam = !this.touch, duo = this.mode.id === 'iki', two = !!RULES[this.mode.id].items, need = this.cashierNeed(), sum = total(Q.tray), pic = (k, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }, box = (X, Y, w, h, q, c, line = INK, lw = U * .006) => { x.beginPath(); x.roundRect(X, Y, w, h, q); if (c) { x.fillStyle = c; x.fill(); } if (line) { x.strokeStyle = line; x.lineWidth = lw; x.stroke(); } }, word = (s, X, Y, z, c = INK, align = 'center') => { x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y + z * .05); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!this.view?.fon) { x.globalAlpha = cam ? .35 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b8f8a'); g.addColorStop(1, '#53d3b4'); x.fillStyle = g; x.fillRect(0, 0, W, H); const sw = Math.max(W / 12, U * .1), sy = H > W ? U * .2 : 0; if (!cam) for (let i = 0; i * sw < W; i++) { x.beginPath(); x.moveTo(i * sw, sy); x.lineTo((i + 1) * sw, sy); x.lineTo((i + 1) * sw, sy + U * .06); x.arc((i + .5) * sw, sy + U * .06, sw / 2, 0, Math.PI); x.closePath(); x.fillStyle = i % 2 ? '#ffffff' : '#ff6b5e'; x.globalAlpha = .5; x.fill(); } x.globalAlpha = 1; }
    this.handsBehind?.(x);   // kamerada gerçek el, müşterinin ve paraların arkasında
    // Müşteri yürüyerek gelir, olunca zıplar ve gider.
    const b = P.buyer, inn = Q.phase === 'come' ? 1 - Math.pow(1 - clamp(Q.t / .8, 0, 1), 3) : 1, out = Q.phase === 'won' ? clamp((Q.t - 1.15) / .5, 0, 1) : 0, X = b.x - (1 - inn) * (b.x + b.z) - out * out * (b.x + b.z), hop = Q.phase === 'come' ? Math.abs(Math.sin(Q.t * 12)) * b.z * .05 * (1 - inn * .8) : Q.phase === 'won' ? Math.abs(Math.sin(Q.t * 8)) * b.z * .1 : Math.sin(t * 2.2) * b.z * .01;
    if (Q.phase === 'pick') { P.shelf.forEach((s, i) => { const q = 1 + .03 * Math.sin(t * 5 + i); box(s.x - s.r * .96, s.y - s.r * 1.2, s.r * 1.92, s.r * 2.4, s.r * .25, '#fff', TEAM[1 - Q.who], s.r * .09); pic(Q.goods[i], s.x, s.y - s.r * .3, s.r * 1.6 * q); word(Q.prices[i], s.x, s.y + s.r * .78, s.r * .66); const h = Q.hold['raf' + i]; if (h > .05) ring(x, s.x, s.y, s.r, h, U); }); }
    else {
      pic(Q.buyer, X, b.y - hop, b.z * 1.12, Q.phase === 'bad' ? Math.sin(Q.t * 22) * .09 * Math.max(0, 1 - Q.t) : 0); if (Q.phase === 'won') { pic(Q.item, X + b.z * .3, b.y + b.z * .2 - hop, b.z * .42); if (two) pic(Q.goods[1], X - b.z * .3, b.y + b.z * .2 - hop, b.z * .42); }
      // Fiş: üstte oyuncak ve fiyatı, altta müşterinin verdiği para.
      const f = P.bill, s = f.h; x.globalAlpha = inn * (1 - out); box(f.x, f.y, f.w, f.h, s * .09, '#fffdf4', INK, U * .007); const row = Q.given ? s * .27 : s * .4;
      if (two) { Q.goods.forEach((k, i) => { const y = f.y + s * (i ? .58 : .23); if (Q.phase !== 'won') pic(k, f.x + f.w * .36, y, s * .34); word(Q.prices[i], f.x + f.w * .76, y, s * .25); }); word('+', f.x + f.w * .12, f.y + s * .41, s * .24, '#1b8f43'); }
      else { if (Q.phase !== 'won') pic(Q.item, f.x + f.w * .3, f.y + row, s * (Q.given ? .42 : .48)); word(Q.price, f.x + f.w * .72, f.y + row, s * (Q.given ? .26 : .32)); }
      if (Q.given) { x.setLineDash([s * .03, s * .03]); x.strokeStyle = '#1c143055'; x.lineWidth = s * .012; x.beginPath(); x.moveTo(f.x + f.w * .08, f.y + s * .52); x.lineTo(f.x + f.w * .92, f.y + s * .52); x.stroke(); x.setLineDash([]); pic(Q.buyer, f.x + f.w * .2, f.y + s * .75, s * .34); coin(x, f.x + f.w * .64, f.y + s * .74, s * .17, Q.given); }
      // Dolan çubuk toplamı fiyatla karşılaştırır; toplama sürümünde cevabı ele vermesin diye ilk yanlıştan sonra çıkar.
      else if (!two || Q.tries) { const v = s * (two ? .87 : .8), w = f.w * .8; box(f.x + f.w * .1, f.y + v - s * .05, w, s * .1, s * .05, '#1c143018', null); const q = clamp(sum / need, 0, 1); if (q) box(f.x + f.w * .1, f.y + v - s * .05, Math.max(s * .1, w * q), s * .1, s * .05, sum > need ? '#ff3d5a' : '#1fc24a', null); } x.globalAlpha = 1;
    }
    // Tabla ve üstündeki paralar. Toplam, zor sürümde ilk yanlıştan sonra görünür. Para üstünde fiyattan yukarı sayılır: 7 + 3 = 10.
    const T = P.tray, zor = this.mode.id === 'zor'; x.globalAlpha = cam ? .8 : 1; box(T.x - U * .012, T.y - U * .012, T.w + U * .024, T.h + U * .024, U * .035, '#5b3416', INK, U * .007); box(T.x, T.y, T.w, T.h, U * .026, Q.phase === 'bad' ? '#c23048' : Q.phase === 'won' ? '#1fa84a' : '#8a5526', null); x.globalAlpha = 1;
    for (let k = 0; k < (this.cashierWide() ? 4 : FULL); k++) { const c = this.cashierCoin(k); x.beginPath(); x.arc(c.x, c.y, c.r * .8, 0, TAU); x.fillStyle = '#00000022'; x.fill(); }
    if (Q.phase !== 'pick' && Q.phase !== 'come') Q.tray.forEach((v, k) => { const c = this.cashierCoin(k), u = Q.phase === 'won' ? clamp((Q.t - .35 - k * .05) / .5, 0, 1) : 0, e = u * u * (3 - 2 * u); if (e < 1) coin(x, c.x + (b.x - c.x) * e, c.y + (b.y - c.y) * e - Math.sin(e * Math.PI) * U * .12, c.r * (1 - e * .4), v); const h = Q.hold['para' + k]; if (h > .05) ring(x, c.x, c.y, c.r, h, U); });
    const tip = (s, c) => { const z = U * .062, w = z * (1 + String(s).length * .54), X0 = Math.max(U * .01, T.x - U * .035), Y0 = P.under ? T.y + T.h - z * .3 : T.y - z * 1.05; box(X0, Y0, w, z * 1.35, z * .5, c, '#fff', U * .006); word(s, X0 + w / 2, Y0 + z * .68, z, '#fff'); }; if (Q.tray.length && (Q.phase === 'plan' || Q.phase === 'won' || Q.phase === 'bad') && (!zor || Q.tries || Q.phase === 'won')) tip(Q.given && (Q.tries || Q.phase === 'won') ? `${Q.price} + ${sum} = ${Q.price + sum}` : sum, '#1a1147');
    // Yanlışta büyük ok: yukarı daha çok, aşağı daha az para ister. İki yanlıştan sonra ipucu gelir: eksik paralar soluk, fazla paralar kırmızı halkalı.
    if (Q.phase === 'bad') { const r = T.h * .42, Y = T.y + T.h / 2 + Q.off * Math.sin(t * 9) * r * .15, d = Q.off; x.beginPath(); x.arc(T.x + T.w / 2, Y, r * 1.1, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#ff3d5a'; x.lineWidth = r * .26; x.beginPath(); x.moveTo(T.x + T.w / 2, Y - d * r * .55); x.lineTo(T.x + T.w / 2, Y + d * r * .5); x.moveTo(T.x + T.w / 2 - r * .42, Y + d * r * .1); x.lineTo(T.x + T.w / 2, Y + d * r * .55); x.lineTo(T.x + T.w / 2 + r * .42, Y + d * r * .1); x.stroke(); }
    if (Q.phase === 'plan' && Q.tries >= 2) { this.cashierHint(x); for (const k of this.cashierExtra()) { const c = this.cashierCoin(k); x.beginPath(); x.arc(c.x, c.y, c.r * (1.04 + .06 * Math.sin(t * 7)), 0, TAU); x.strokeStyle = '#ff3d5a'; x.lineWidth = U * .012; x.stroke(); } }
    const live = new Set(this.cashierSpots().map(o => o.id)); if (Q.phase !== 'pick') for (const o of P.buttons) {
      const on = live.has(o.id), q = Q.press?.id === o.id ? .9 : 1, r = o.r * q; x.globalAlpha = on ? 1 : .4; if (typeof o.id === 'number') coin(x, o.x, o.y, r, o.id); else { x.beginPath(); x.arc(o.x, o.y, r, 0, TAU); x.fillStyle = o.id === 'git' ? '#1fc24a' : '#4d5a78'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.stroke(); x.lineWidth = r * .2; x.beginPath(); if (o.id === 'git') { x.moveTo(o.x - r * .42, o.y + r * .04); x.lineTo(o.x - r * .1, o.y + r * .36); x.lineTo(o.x + r * .46, o.y - r * .34); } else { x.moveTo(o.x + r * .45, o.y); x.lineTo(o.x - r * .4, o.y); x.moveTo(o.x - r * .05, o.y - r * .36); x.lineTo(o.x - r * .42, o.y); x.lineTo(o.x - r * .05, o.y + r * .36); } x.stroke(); } x.globalAlpha = 1; const h = Q.hold[o.id]; if (h > .05) ring(x, o.x, o.y, o.r * 1.06, h, U);
    }
    if (Q.phase === 'won' && Q.thrift) { const r = U * .05 * Math.min(1, Q.t * 5), c = { x: T.x + T.w - r * .3, y: T.y }; x.save(); x.translate(c.x, c.y); x.rotate(Math.sin(t * 6) * .15); x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(Math.sin(i * TAU / 10) * q, -Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = '#ffcb2e'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); x.restore(); }
    if (duo) for (const i of [0, 1]) { const on = Q.phase === 'pick' ? i !== Q.who : i === Q.who, w = U * .25, h = U * .1 * (on ? 1.1 + .03 * Math.sin(t * 6) : .9), cx = P.chips.x + (i ? 1 : -1) * U * .14, Y = P.chips.y; x.globalAlpha = on ? 1 : .6; box(cx - w / 2, Y - h / 2, w, h, h / 2, TEAM[i], on ? '#fff' : INK, U * .008); pic(TOY[i], cx - w * .27, Y, h * 1.25); word(Q.pts[i], cx + w * .2, Y, h * .62, '#fff'); x.globalAlpha = 1; }
    x.restore();
  },
  // İpucu: konacak paralar tablanın boş yerlerinde soluk görünür.
  cashierHint(x) { const Q = this.cashier_; x.globalAlpha = .38 + .1 * Math.sin(this.clock * 5); this.cashierRest().forEach((v, i) => { const k = Q.tray.length + i; if (k < FULL) { const c = this.cashierCoin(k); coin(x, c.x, c.y, c.r, v); } }); x.globalAlpha = 1; },
  // Tutarda yeri olmayan, geri alınması gereken paralar.
  cashierExtra() { const Q = this.cashier_, rest = fewest(this.cashierNeed(), RULES[this.mode.id].money), out = []; if (total(Q.tray) > total(rest)) { let over = total(Q.tray) - total(rest); [...Q.tray.keys()].sort((a, b) => Q.tray[b] - Q.tray[a]).forEach(k => { if (Q.tray[k] <= over) { out.push(k); over -= Q.tray[k]; } }); if (over) return [Q.tray.lastIndexOf(Math.max(...Q.tray))]; } return out; },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  cashierFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function ring(x, X, Y, r, q, U) { for (const [c, w] of [[INK, .022], ['#ffcb2e', .013]]) { x.beginPath(); x.arc(X, Y, r, -TAU / 4, -TAU / 4 + TAU * clamp(q, 0, 1)); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } }
// Oyunun kendi parası. 20 ve 50 kâğıt, ötekiler madenidir; büyük değer büyük görünür.
const LOOK = { 1: ['#d98a4e', '#a85a28', .8], 2: ['#dfe3ee', '#8d95ad', .88], 5: ['#ffd23f', '#c98a00', .95], 10: ['#8fd3ff', '#1e7bff', 1], 20: ['#a7ecb4', '#1b8f43'], 50: ['#e3c2ff', '#8a3fd1'] };
export function coin(x, X, Y, r, v) {
  const [c, d, k = 1] = LOOK[v]; x.save(); x.translate(X, Y); x.lineJoin = 'round'; const star = (sx, sy, q) => { x.beginPath(); for (let i = 0; i < 10; i++) { const z = i % 2 ? q * .5 : q; x.lineTo(sx + Math.sin(i * TAU / 10) * z, sy - Math.cos(i * TAU / 10) * z); } x.closePath(); x.fillStyle = d; x.fill(); };
  if (v >= 20) { const w = r * 1.95, h = r * 1.2; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, r * .16); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .08; x.stroke(); x.beginPath(); x.roundRect(-w * .43, -h * .38, w * .86, h * .76, r * .1); x.strokeStyle = d; x.lineWidth = r * .06; x.stroke(); star(-w * .31, 0, r * .17); star(w * .31, 0, r * .17); }
  else { r *= k; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = d; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .08; x.stroke(); x.beginPath(); x.arc(0, 0, r * .8, 0, TAU); x.fillStyle = c; x.fill(); x.beginPath(); x.arc(0, 0, r * .9, -2.7, -1.2); x.strokeStyle = '#ffffffb0'; x.lineWidth = r * .1; x.stroke(); star(0, r * .54, r * .17); }
  x.fillStyle = INK; x.font = `800 ${r * (v >= 20 ? .72 : v >= 10 ? .86 : 1)}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, 0, v >= 20 ? r * .04 : -r * .08); x.restore();
}
