// Bilgi düellosu: aynı soruyu iki taraf görür. Doğru karta önce dokunanın roketi bir adım ilerler, gezegene ilk varan yarışı alır.
// Yanlış karta dokunan o soruda bekler. Cevaplar yalnızca resim ya da sayıdır; soruların yazısı dil dosyalarında, FACTS ile aynı sıradadır.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { PLANETS } from './solar.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', TEAM = ['#1e7bff', '#ff3d5a'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .5, LIMIT = 16, WIN = 5;
// Her satırda ilk cevap doğrudur. Harfle başlayan cevap resim adıdır. İlk EASY soru kolay, kalanı zordur.
export const EASY = 20, FACTS = [
  ['8', '6', '10'], ['6', '8', '4'], ['8', '5', '12'], ['366', '365', '360'], ['8', '9', '7'], ['6', '5', '8'], ['100 °C', '50 °C', '200 °C'], ['0 °C', '20 °C', '50 °C'], ['g-saturn', 'g-mars', 'g-venus'], ['g-gunes', 'g-dunya', 'g-jupiter'],
  ['h-orka', 'h-balik', 'h-karides'], ['h-penguen', 'h-kartal', 'h-kus'], ['h-kurbaga', 'h-balik', 'h-yilan'], ['y-kelebek', 'h-ari', 'h-cekirge'], ['h-ari', 'h-karinca', 'y-kelebek'], ['pusula', 'saat', 'buyutec'], ['90°', '45°', '180°'], ['keman', 'trompet', 'davul'], ['patates', 'y-domates', 'elma'], ['11', '9', '13'],
  ['g-venus', 'g-merkur', 'g-mars'], ['g-merkur', 'g-venus', 'g-dunya'], ['g-uranus', 'g-mars', 'g-jupiter'], ['206', '106', '306'], ['4', '2', '3'], ['180°', '90°', '360°'], ['2', '1', '3'], ['3', '1', '8'], ['144', '124', '122'], ['7', '1', '14'],
  ['6', '12', '8'], ['8', '1', '60'], ['1969', '1959', '1979'], ['40', '60', '90'], ['6', '5', '7'], ['4', '6', '5'], ['h-orumcek', 'h-ari', 'h-karinca'], ['h-yilan', 'h-kurbaga', 'h-fare'], ['88', '66', '99'], ['d-trex', 'd-uc', 'd-uzun'],
];
// steps: gezegene kaç adım var. bot: robotun saniye olarak en kısa ve en uzun düşünme süresi, slip: yanılma payı.
export const RULES = { kolay: { from: 0, to: EASY, steps: 5, races: 2, bot: [7.5, 12], slip: .3 }, zor: { from: EASY, to: FACTS.length, steps: 5, races: 2, bot: [6, 10], slip: .16 }, iki: { from: 0, to: FACTS.length, steps: 7, races: 1, duo: true } };
const GOAL = ['g-mars', 'g-saturn'], isPic = v => /^[a-z]/.test(v), planet = v => v.startsWith('g-') ? PLANETS.indexOf(v.slice(2)) : -1;
GAMES.push({ id: 'facts', icon: 'ampul', art: [...new Set(['ordek', 'ayi', 'robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'roket', ...FACTS.flat().filter(isPic)])], behind: true, modes: [{ id: 'kolay', stars: [4, 10, 20] }, { id: 'zor', stars: [4, 10, 20] }, { id: 'iki', stars: [3, 5, 7] }] });
SPRITES.push('ampul');
// Yazıyı kutuya sığdırır: en büyük harf boyunu ve satırları verir.
export function wrapText(x, str, w, h, big) { for (let z = big; ; z *= .93) { x.font = `700 ${z}px ${FONT}`; const out = ['']; for (const p of str.split(' ')) { const k = out.length - 1, j = out[k] ? out[k] + ' ' + p : p; if (out[k] && (x.measureText(j).width || 0) > w) out.push(p); else out[k] = j; } if (z < 8 || out.length * z * 1.12 <= h && out.every(o => (x.measureText(o).width || 0) <= w)) return { z, lines: out }; } }

Object.assign(Game.prototype, {
  factsPlace() {
    const { U, W, H } = this, duo = this.mode.id === 'iki', grid = (x, y, w, h, cols, rows) => Array.from({ length: cols * rows }, (_, i) => ({ x: x + (i % cols + .5) * w / cols, y: y + ((i / cols | 0) + .5) * h / rows, w: w / cols * .92, h: h / rows * .9 }));
    if (W > H) return { ask: { x: W * .385, y: H * .125, w: W * .46, h: H * .2 }, race: { x: W * .05, y: H * .3, w: W * .9, h: H * .27 }, cards: duo ? [...grid(W * .01, H * .6, W * .435, H * .28, 3, 1), ...grid(W * .48, H * .6, W * .435, H * .28, 3, 1)] : grid(W * .14, H * .6, W * .72, H * .28, 3, 1) };
    const slim = H > W * 1.5, top = U * (slim ? .42 : .33), end = H - U * (slim ? .3 : .25), room = end - top, y = top + room * .49, h = room * .51;
    return { ask: { x: W / 2, y: top + room * .1, w: W * .94, h: room * .2 }, race: { x: W * .03, y: top + room * .22, w: W * .94, h: room * .25 }, cards: duo ? [...grid(W * .02, y, W * .46, h, 1, 3), ...grid(W * .52, y, W * .46, h, 1, 3)] : grid(W * .02, y + h * .08, W * .96, Math.min(h * .84, W * .46), 3, 1) };
  },
  // Basılabilen kartlar: solda ilk oyuncunun, sağda ikincinin.
  factsSpots() { const Q = this.facts_; if (Q?.phase !== 'ask') return []; return this.factsPlace().cards.map((c, i) => ({ id: i, side: i / 3 | 0, v: Q.cards[i / 3 | 0][i % 3], ...c })).filter(c => !Q.out[c.side]); },
  factsAsk() {
    const Q = this.facts_, R = RULES[this.mode.id]; if (!Q.deck.length) Q.deck = mix(Array.from({ length: R.to - R.from }, (_, i) => i + R.from)).filter(i => i !== Q.n);
    Q.n = Q.deck.shift(); Q.cards = (R.duo ? [0, 1] : [0]).map(() => mix(FACTS[Q.n])); Q.out = [false, false]; Q.bad = []; Q.hold = {}; Q.rest = null; Q.phase = 'ask'; Q.t = 0; Q.won = -1;
    // Robot geride kalınca biraz hızlanır, öndeyken yavaşlar; böylece yarış kopmaz.
    if (!R.duo) { const [a, b] = R.bot; Q.bot = (a + Math.random() * (b - a)) * (1 - .06 * (Q.at[0] - Q.at[1])); Q.slip = Math.random() < R.slip; }
  },
  facts(dt, hands) {
    this.stars = this.mode.stars; const R = RULES[this.mode.id]; if (!this.facts_) { this.facts_ = { race: 0, at: [0, 0], see: [0, 0], wins: [0, 0], deck: [], n: -1, over: false, oops: -9 }; this.factsAsk(); }
    const Q = this.facts_; Q.t += dt; Q.see = Q.see.map((v, i) => v + clamp(Q.at[i] - v, -dt * 1.6, dt * 1.6));
    if (Q.phase === 'show') { if (Q.t > 2) { const w = Q.at.findIndex(v => v >= R.steps); if (w < 0) this.factsAsk(); else this.factsEnd(w); } return; }
    if (Q.phase === 'end') { if (Q.t > 2.6) { if (Q.race >= R.races - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else { Q.race++; Q.at = [0, 0]; Q.see = [0, 0]; this.factsAsk(); } } return; }
    if (!R.duo && !Q.out[1] && (Q.bot -= dt) <= 0) { if (Q.slip) { Q.out[1] = true; Q.oops = this.clock; this.say('miss', .4); if (Q.out[0]) this.factsShow(-1); } else this.factsShow(1); return; }
    if (Q.t > LIMIT) { this.factsShow(-1); return; }
    // Yeni soru gelirken kartın üstünde duran parmak, oradan ayrılmadan cevap vermiş sayılmaz.
    const seen = hands.filter(h => !h.lost), over = c => seen.some(h => Math.abs(h.l[8].x - c.x) < c.w / 2 && Math.abs(h.l[8].y - c.y) < c.h / 2 && (!this.touch || h.tap)), S = this.factsSpots(); if (!Q.rest) Q.rest = new Set(this.touch ? [] : S.filter(over).map(c => c.id));
    for (const c of S) { if (!over(c)) { Q.rest.delete(c.id); if (Q.hold[c.id]) Q.hold[c.id] = Math.max(0, Q.hold[c.id] - dt * 3); continue; } if (Q.rest.has(c.id)) continue; Q.hold[c.id] = this.touch ? 1 : (Q.hold[c.id] || 0) + dt / HOLD; if (Q.hold[c.id] >= 1) { this.factsPick(c); if (Q.phase !== 'ask') return; } }
  },
  factsPick(c) {
    const Q = this.facts_, duo = RULES[this.mode.id].duo; if (Q.out[c.side]) return; if (c.v === FACTS[Q.n][0]) { this.factsShow(c.side, c); return; } Q.out[c.side] = true; Q.bad.push(c.id); this.series = 0; this.say('miss', .7); for (const k in Q.hold) if ((k / 3 | 0) === c.side) Q.hold[k] = 0;
    if (Q.out[0] && Q.out[1]) this.factsShow(-1); else if (!duo) Q.bot = Math.min(Q.bot, 1.2);
  },
  // Cevap açılır. side: bilen taraf, -1 ise kimse bilemedi.
  factsShow(side, c) {
    const Q = this.facts_, duo = RULES[this.mode.id].duo; Q.won = side; Q.phase = 'show'; Q.t = 0; Q.hold = {}; if (side >= 0) Q.at[side]++; if (side && !duo || side < 0) Q.deck.push(Q.n);
    if (duo) this.score = Math.max(...Q.at); else if (!side) { this.gain(1, c.x, c.y - c.h * .5); this.bestSeries = Math.max(this.bestSeries, ++this.series); } else this.series = 0; if (c) { this.burst(c.x, c.y, duo ? TEAM[side] : '#ffcb2e', 14, .8); this.say('star'); this.say('launch', .4); } else this.say('miss', .4);
  },
  factsEnd(w) { const Q = this.facts_, duo = RULES[this.mode.id].duo, r = this.factsPlace().race; Q.wins[w]++; Q.phase = 'end'; Q.t = 0; Q.won = w; if (duo || !w) { this.confetti(); this.say('go', .8); if (!duo) this.gain(WIN, r.x + r.w * .8, r.y + r.h * .4); } else this.say('miss', .6); },

  // ---- çizim
  factsDraw(x) {
    const Q = this.facts_; if (!Q || this.over) return; const { U, W, H } = this, P = this.factsPlace(), R = RULES[this.mode.id], t = this.clock, cam = !this.touch, duo = !!R.duo, pic = (img, X, Y, z, a = 0) => { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(img, -z / 2, -z / 2, z, z); x.restore(); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1650'); g.addColorStop(1, '#4b2f8f'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { x.globalAlpha = (.35 + .35 * Math.sin(t * 2 + i * 1.7)) * (cam ? .7 : 1); x.beginPath(); x.arc(W * (i * .618 % 1), H * (i * .377 % 1), U * (.002 + .002 * (i % 3)), 0, TAU); x.fill(); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el, roketlerin ve kartların arkasında
    // Yarış: iki yol, adımlar ve sonda gezegen.
    const r = P.race, goal = Math.min(r.h * .95, r.w * .2), x0 = r.x + r.h * .42, x1 = r.x + r.w - goal * 1.05, step = (x1 - x0) / R.steps, end = Q.phase === 'end', z = Math.min(r.h * .62, r.w * .17); pic(sprite(GOAL[Q.race % 2]), r.x + r.w - goal / 2, r.y + r.h / 2, goal);
    for (const i of [0, 1]) {
      const Y = r.y + r.h * (i ? .75 : .25), who = i ? duo ? 'ayi' : end ? Q.won ? 'robot-sevinc' : 'robot-uzgun' : 'robot-merhaba' : 'ordek', moving = Q.at[i] - Q.see[i] > .01, X = x0 + step * Q.see[i];
      for (let k = 0; k <= R.steps; k++) { x.beginPath(); x.arc(x0 + step * k, Y, U * .008, 0, TAU); x.fillStyle = k <= Q.see[i] ? TEAM[i] : '#ffffff66'; x.fill(); } x.strokeStyle = TEAM[i]; x.lineWidth = U * .008; x.beginPath(); x.moveTo(x0, Y); x.lineTo(X, Y); x.stroke();
      if (moving) for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(X - z * (.45 + k * .16), Y + Math.sin(t * 30 + k) * z * .05, z * (.14 - k * .035), 0, TAU); x.fillStyle = ['#ffe14d', '#ff9d2e', '#ff5a3d'][k]; x.fill(); }
      const bob = Math.sin(t * 3 + i * 2) * z * .04 - (end && Q.won === i ? Math.abs(Math.sin(t * 7)) * z * .15 : 0); pic(sticker('roket'), X, Y + bob, z, ROLL); pic(sticker(who), X - z * .62, Y + bob - z * .04, z * .72); if (i && !duo && Q.phase === 'ask' && Q.out[1]) { x.font = `800 ${z * .5}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe14d'; x.fillText('?', X + z * .7, Y); }
    }
    // Soru ya da yarışın sonucu. Bilen tarafın rengine döner.
    const a = P.ask, w = T.factsWords, str = end ? w[(duo ? 2 : 0) + Q.won] : T.factsAsk[Q.n], c = Q.phase === 'ask' ? '#fff' : Q.won < 0 ? '#6b5f8f' : duo ? TEAM[Q.won] : Q.won ? end ? TEAM[1] : '#6b5f8f' : '#1a9a43'; x.beginPath(); x.roundRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, U * .035); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke();
    const key = str + a.w; if (Q.key !== key) { Q.key = key; Q.text = wrapText(x, str, a.w * .93, a.h * .86, U * .062); } const { z: q, lines } = Q.text; x.font = `700 ${q}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = Q.phase === 'ask' ? INK : '#fff'; lines.forEach((l, i) => x.fillText(l, a.x, a.y + (i - (lines.length - 1) / 2) * q * 1.12 + q * .04));
    // Kartlar.
    if (!end) P.cards.forEach((k, i) => {
      const side = i / 3 | 0, v = Q.cards[side][i % 3], bad = Q.bad.includes(i), right = Q.phase === 'show' && v === FACTS[Q.n][0], dim = bad || Q.out[side] && !right || Q.phase === 'show' && !right, u = Q.phase === 'ask' ? .75 + .25 * clamp(Q.t * 5 - (i % 3) * .4, 0, 1) : right ? 1 + .04 * Math.sin(t * 9) : 1, cw = k.w * u, ch = k.h * u, h = Q.hold[i] || 0; x.globalAlpha = dim ? .5 : 1; x.beginPath(); x.roundRect(k.x - cw / 2, k.y - ch / 2, cw, ch, U * .035); x.fillStyle = right ? '#c9f7cf' : bad ? '#ff9aa6' : '#fff'; x.fill();
      if (h > .03) { x.save(); x.clip(); x.fillStyle = '#ffcb2e90'; x.fillRect(k.x - cw / 2, k.y + ch / 2 - ch * h, cw, ch * h); x.restore(); } x.strokeStyle = right ? '#1a9a43' : duo ? TEAM[side] : INK; x.lineWidth = U * (right || duo ? .012 : .008); x.stroke();
      const no = planet(v); if (no >= 0) { const f = Math.min(ch * .17, cw * .15); pic(sprite(v), k.x, k.y - f * .5, Math.min(cw * .8, ch - f * 1.5)); x.font = `700 ${f}px ${FONT}`; x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T.planets[no], k.x, k.y + ch * .5 - f * .85, cw * .9); } else if (isPic(v)) pic(sprite(v), k.x, k.y, Math.min(cw * .9, ch * .92)); else { const f = Math.min(ch * .6, cw / v.length * 1.2); x.font = `800 ${f}px ${FONT}`; x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, k.x, k.y + f * .05); } x.globalAlpha = 1;
    });
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  factsFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
const ROLL = Math.PI / 2;
