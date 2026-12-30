// Element avı: sorulan element, ilk on sekiz elementin tablosunda bulunur. Tablo, geçiş metalleri olmadan ana gruplardır:
// sekiz sütun, üç satır. İlk satırda yalnızca H ve He vardır; aradaki boşlukta soru durur.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { wrapText } from './facts.js';
import './more.js';   // oyundan çıkınca okumayı susturan stop() orada
import { hush, speak } from './speak.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const MARKS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar'.split(' '), HOLD = .85, ASKS = 10;
// Elementin tablodaki yeri: [sütun, satır]. Z: atom numarası.
export const place = Z => Z === 1 ? [0, 0] : Z === 2 ? [7, 0] : [(Z - 3) % 8, Z < 11 ? 1 : 2];
// Aileler: alkali metal, toprak alkali metal, metal, yarı metal, ametal, halojen, soy gaz.
const KIN = 'n g a t y n n n h g a t m y n n h g'.split(' '), COLOR = { a: '#ff8a7a', t: '#ffc46b', m: '#a9c4e8', y: '#8fdcc0', n: '#ffe873', h: '#9fd8ff', g: '#d3b0ff' };
export const HINTED = [1, 2, 3, 6, 7, 8, 9, 10, 13, 14, 16, 17];   // ipucu olan elementler, T.elementClues ile aynı sırada
// ad: adı sorulur. ipucu: nerede bulunduğu yazılır. yer: tablo boştur, yeri atom numarasından bulunur.
export const MODES = ['ad', 'ipucu', 'yer'];
GAMES.push({ id: 'periodic', icon: 'element', art: ['robot-dusun', 'robot-sevinc', 'robot-tamam'], behind: true, modes: MODES.map(id => ({ id, stars: [8, 13, 18] })) });
SPRITES.push('element');
const lang = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2);
export const elementName = Z => T.elements[Z - 1] || T.elementsMore[Z - 13];
export const newAsks = mode => (mode === 'ipucu' ? HINTED : MARKS.map((_, i) => i + 1)).map(z => [Math.random(), z]).sort((a, b) => a[0] - b[0]).slice(0, ASKS).map(p => p[1]);

Object.assign(Game.prototype, {
  periodicPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5, top = tall ? U * (slim ? .5 : .4) : H * .3, end = tall ? H - U * (slim ? .32 : .26) : H * .885, w = Math.min(W * (tall ? .98 : .82) / 8, (end - top) * .8), h = Math.min((end - top) / 3.02, w * (tall ? 2.4 : 1.4)), y = (top + end) / 2 - h * 1.5;
    return { w, h, x: W / 2 - w * 4, y, ask: { x: W / 2, y: y + h * .47, w: w * 5.86, h: h * .84 }, dots: tall ? { x: W * .5, y: U * (slim ? .43 : .34) } : { x: W * .38, y: H * .085 } };
  },
  periodicAt(Z, P = this.periodicPlace()) { const [c, r] = place(Z); return { x: P.x + (c + .5) * P.w, y: P.y + (r + .5) * P.h }; },
  periodicSpots() { return this.periodic_?.phase === 'ask' ? MARKS.map((_, i) => ({ id: i + 1, ...this.periodicAt(i + 1) })) : []; },
  periodicDeal() { const o = this.periodic_, list = o?.list || newAsks(this.mode.id), k = (o?.k ?? -1) + 1; this.periodic_ = { k, list, z: list[k], phase: 'ask', t: 0, wrong: [], aim: null, hold: 0, done: o?.done || [], known: o?.known || [], used: o?.used || 0, said: false }; },
  periodicPick(Z) {
    const Q = this.periodic_; if (Q.wrong.includes(Z)) return; Q.used++; Q.aim = null; Q.hold = 0;
    if (Z !== Q.z) { Q.wrong.push(Z); Q.bad = { z: Z, t: 0 }; this.series = 0; this.say('miss', .6); speak([elementName(Z)], lang()); if (Q.wrong.length > 1) this.periodicShow(0); return; }
    this.periodicShow(2 - Q.wrong.length);
  },
  periodicShow(n) {
    const Q = this.periodic_, p = this.periodicAt(Q.z); Object.assign(Q, { phase: 'show', t: 0, n }); Q.done[Q.k] = n; Q.known.push(Q.z); if (!n) return; this.gain(n, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 8 * n); this.say('star'); if (n === 2) this.bestSeries = Math.max(this.bestSeries, ++this.series); speak([elementName(Q.z)], lang());
  },
  periodic(dt, hands) {
    this.stars = this.mode.stars; if (!this.periodic_) this.periodicDeal(); const Q = this.periodic_; Q.t += dt; if (Q.bad && (Q.bad.t += dt) > 1.6) Q.bad = null;
    if (Q.phase === 'show') { if (Q.t > (Q.n ? 1.7 : 3)) { if (Q.k >= ASKS - 1) { hush(); this.finish(); } else this.periodicDeal(); } return; }
    if (!Q.said && this.mode.id !== 'ipucu') { Q.said = true; speak([elementName(Q.z)], lang()); } if (Q.t < .35) return;
    const P = this.periodicPlace(), at = ({ x, y }) => MARKS.findIndex((_, i) => { const c = this.periodicAt(i + 1, P); return Math.abs(c.x - x) < P.w / 2 && Math.abs(c.y - y) < P.h / 2; }) + 1;
    if (this.touch) { for (const h of hands) if (h.tap) { const z = at(h.l[8]); if (z) { this.periodicPick(z); return; } } return; }
    // Bekleyen parmak seçer. Kutunun kenarında titreyen parmak saymayı baştan başlatmaz, yalnızca geri sarar.
    const z = hands.filter(h => !h.lost).map(h => at(h.l[8])).find(z => z && !Q.wrong.includes(z)) || 0; if (z !== Q.aim) { Q.hold -= dt * 3; if (Q.hold > 0) return; Q.aim = z || null; Q.hold = 0; } if (!z) return; Q.hold += dt / HOLD; if (Q.hold >= 1) this.periodicPick(z);
  },
  periodicWord() { const Q = this.periodic_, w = T.elementWords; if (Q.phase === 'show') return w[Q.n === 2 ? 4 : Q.n ? 5 : 7]; if (Q.wrong.length) return w[6]; if (!Q.used && Q.t > 5) return w[this.touch ? 2 : 1]; return w[{ ad: 0, ipucu: 3, yer: 8 }[this.mode.id]]; },

  // ---- çizim
  periodicDraw(x) {
    const Q = this.periodic_; if (!Q || this.over) return; const { U, W, H } = this, P = this.periodicPlace(), { w, h } = P, t = this.clock, cam = !this.touch, blank = this.mode.id === 'yer', show = Q.phase === 'show';
    const txt = (s, X, Y, z, c, max = 0, line = 0) => { x.font = `800 ${z}px ${FONT}`; if (max) { const m = x.measureText(s).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f8f9c'); g.addColorStop(1, '#123a6e'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    this.handsBehind?.(x);   // gerçek el tablonun arkasında kalır
    MARKS.forEach((mark, i) => {
      const Z = i + 1, a = this.periodicAt(Z, P), known = Q.known.includes(Z), hit = show && Z === Q.z, bad = Q.bad?.z === Z, open = !blank || known || bad || Q.wrong.includes(Z), e = w * .035, s = Math.min(w, h * .8), sx = bad && Q.bad.t < .4 ? Math.sin(Q.bad.t * 50) * w * .04 : 0; x.save(); x.translate(a.x + sx, a.y); if (hit) { const k = 1.08 + .05 * Math.sin(t * 8); x.scale(k, k); }
      x.beginPath(); x.roundRect(-w / 2 + e, -h / 2 + e, w - e * 2, h - e * 2, w * .13); x.globalAlpha = cam ? hit || bad ? .95 : .72 : 1; x.fillStyle = hit ? '#5ee08a' : bad ? '#ff8f9b' : open ? COLOR[KIN[i]] : '#e8ecf8'; x.fill(); x.globalAlpha = Q.wrong.includes(Z) && !bad ? .45 : 1; x.strokeStyle = hit ? '#fff' : INK; x.lineWidth = w * (hit ? .06 : .03); x.stroke();
      const tag = known || bad || hit || Q.wrong.includes(Z); if (open) { txt(String(Z), 0, -h * .33, s * .2, '#4a3f73'); txt(mark, 0, tag ? -h * .04 : h * .06, s * .5, INK); if (tag) txt(elementName(Z), 0, h * .3, s * .19, INK, w * .86); } else txt('?', 0, 0, s * .36, '#b3bad3');
      if (Q.aim === Z && Q.hold > .05 && !show) { x.beginPath(); x.roundRect(-w / 2 + e, -h / 2 + e, w - e * 2, h - e * 2, w * .13); x.save(); x.clip(); x.fillStyle = '#ffcb2ea0'; x.fillRect(-w / 2, h / 2 - h * clamp(Q.hold, 0, 1), w, h); x.restore(); x.strokeStyle = '#ffcb2e'; x.lineWidth = w * .06; x.stroke(); } x.restore();
    });
    // Soru, tablonun ilk satırındaki boşluktadır. Solda robot, sağda yazı.
    const A = P.ask, z = Math.min(A.h * .92, A.w * .26), X = A.x - A.w / 2, tw = A.w - z - A.w * .06, tx = X + z + tw / 2 + A.w * .02; x.beginPath(); x.roundRect(X, A.y - A.h / 2, A.w, A.h, A.h * .16); x.fillStyle = cam ? '#1c1430c8' : '#1c1430a0'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.stroke();
    x.drawImage(sticker(show ? Q.n ? 'robot-sevinc' : 'robot-tamam' : 'robot-dusun'), X + A.w * .01, A.y - z / 2 + Math.sin(t * 3) * z * .02, z, z); const hintZ = Math.min(A.h * .22, U * .05); txt(this.periodicWord(), tx, A.y - A.h * .31, hintZ, Q.wrong.length && !show ? '#ffc2ca' : '#ffe873', tw);
    if (show) { txt(`${MARKS[Q.z - 1]} = ${elementName(Q.z)}`, tx, A.y + A.h * .12, Math.min(A.h * .36, U * .1), '#fff', tw); } else if (this.mode.id === 'ipucu') { const s = T.elementClues[HINTED.indexOf(Q.z)], key = s + tw + A.h; if (Q.key !== key) { Q.key = key; Q.text = wrapText(x, s, tw * .97, A.h * .58, Math.min(A.h * .27, U * .062)); } const { z: q, lines } = Q.text; lines.forEach((l, i) => txt(l, tx, A.y + A.h * .14 + (i - (lines.length - 1) / 2) * q * 1.14, q, '#fff', tw)); }
    else txt(blank ? `${Q.z} · ${elementName(Q.z)}` : elementName(Q.z), tx, A.y + A.h * .12, Math.min(A.h * .4, U * .11), '#fff', tw);
    const o = P.dots; for (let i = 0; i < ASKS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ASKS - 1) / 2) * U * .05, o.y, U * (i === Q.k ? .017 : .014), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['#8f8aa8', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    x.restore();
  },
  periodicFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Tek bir element kutusu. Kart ve kapak da bunu çizer.
export function elementTile(x, X, Y, s, Z, lit = 0) { x.save(); x.translate(X, Y); x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, s * .14); x.fillStyle = lit ? '#5ee08a' : COLOR[KIN[Z - 1]]; x.fill(); x.strokeStyle = lit ? '#fff' : INK; x.lineWidth = s * (lit ? .08 : .045); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = `800 ${s * .52}px ${FONT}`; x.fillText(MARKS[Z - 1], 0, s * .1); x.font = `700 ${s * .2}px ${FONT}`; x.fillText(String(Z), 0, -s * .31); x.restore(); }
