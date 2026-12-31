// Tek telefonla, aynı odada ailece oynanan sözlü oyunların ortak parçaları: kelime kartları, düğmeler, ekran düzeni ve sonuç.
// Yasak Kelime nosay.js, Gizli Robot decoy.js içindedir. Oda ve masa Huppio IQ Test'in sahnesidir (iq3d.js).
// Oyuncuların adı sorulmaz: her oyuncu ya da takım bir hayvandır. Oyun mikrofonu açmaz, söylenenleri dinlemez; kimin bildiğine aile karar verir.
import { Game, hasSprite, sprite } from './games.js';
import './more.js';
import './hogs.js';
import './iq.js';   // iqSheet: sonuç kutusunun yeri
import { boardText } from './checkers.js';
import { word } from './iq-cizim.js';
import { pixel } from './shield.js';
import { T } from '../i18n/oyun.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), BAR = 305;
export const INK = '#33247a', GREEN = '#17803a', RED = '#c9283f', BLUE = '#1c63e0', AMBER = '#c26a00', PURPLE = '#5b3bb8';
export const HOLD = .9;   // kamerada parmağın düğmede beklediği süre
// Kartlar: src/i18n/kelimeler/<dil>.js satırlarıyla aynı sırada. Sonu resimsiz kartlardır, yalnızca okuyanların sürümlerinde çıkar.
const KINDS = {
  hayvan: 'h-ari h-ayi h-balik h-fare h-inek h-karinca h-kartal h-kedi h-kopek h-kurbaga h-orumcek h-penguen h-salyangoz h-tavsan h-tavuk h-tilki h-yilan yaban-aslan yaban-fil yaban-kaplumbaga yaban-yunus ordek timsah y-kelebek y-civciv d-trex',
  yiyecek: 'karpuz limon elma a-muz uzum havuc portakal a-yogurt dilim yumurta', tasit: 'araba roket gemi tren bisiklet', muzik: 'davul gitar piyano trompet keman', doga: 'g-gunes g-dunya y-aycicegi y-elma-agac yildiz',
  esya: 'anahtar saat miknatis buyutec ampul fener c-semsiye c-gunes-gozlugu c-eldiven c-bere a-firca makas yapboz kilit s-tac pusula harita top balon1 a-sampuan a-gazete satranc s-sandik',
};
const PLAIN = 'yagmur kar plaj okul dogum-gunu dis-hekimi ruya oyun-parki dondurma kutuphane gokkusagi buyukanne futbol televizyon telefon itfaiyeci ucak yatak kis market'.split(' ');
export const CARDS = [...Object.entries(KINDS).flatMap(([kind, s]) => s.split(' ').map(id => ({ id, kind, pic: id }))), ...PLAIN.map(id => ({ id, kind: 'baska', pic: null }))];
// Oyuncuların ve takımların hayvanları.
export const FACES = ['h-kedi', 'h-kopek', 'h-tavsan', 'h-ayi', 'h-tilki', 'h-penguen', 'h-kurbaga', 'h-fare', 'h-inek', 'ordek'];
export const HUES = ['#7a4be0', '#e08a00', '#dc2b62', '#17977f', '#e2571e', '#1c63e0', '#3f9a2c', '#8a5a9e', '#4a5568', '#c79a00'];

let words = null, asked = null; const page = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2);
export const setWords = s => { const L = s.trim().split('\n').map(r => r.split('|')); words = Object.fromEntries(CARDS.map((c, i) => [c.id, { name: L[i][0], bans: L[i].slice(1) }])); };
// Kelimeler yalnızca bu oyunlar açılınca iner. İnmezse oyun açılır ve birkaç saniyede bir yeniden dener.
export const fetchWords = () => words ? Promise.resolve() : asked ??= import(`../i18n/kelimeler/${page()}.js`).then(m => setWords(m.default)).finally(() => { asked = null; });
export const openRoom = async root => { await fetchWords().catch(e => console.warn(e)); return (await import('./iq3d.js')).open(root); };
export const nameOf = id => words[id].name, bansOf = id => words[id].bans;

const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Sayfa açıkken görülen kart, ötekiler bitmeden yeniden gelmez.
const seen = new Set(); export const fresh = () => seen.clear();
export function draw(list, rnd = Math.random) { let L = list.filter(c => !seen.has(c.id)); if (!L.length) { for (const c of list) seen.delete(c.id); L = list; } const c = L[Math.min(L.length - 1, rnd() * L.length | 0)]; seen.add(c.id); return c; }
export const mix = shuffle;
export const preload = cards => { if (globalThis.document) for (const c of cards) if (c?.pic) sprite(c.pic); };
export function picture(x, name, X, Y, s) { if (!hasSprite(name)) { if (globalThis.document) sprite(name); return; } const i = sprite(name), w = i.naturalWidth || 1, h = i.naturalHeight || 1, k = s / Math.max(w, h); x.drawImage(i, X - w * k / 2, Y - h * k / 2, w * k, h * k); }

Object.assign(Game.prototype, {
  // Ekranın oyuna ayrılan yeri: üstte yazı, ortada kart ve düğmeler, yer kalırsa robot. Sayfanın düğmeleri dışarıda kalır.
  partyRoom() {
    const { U, W, H } = this, cam = !this.touch, wide = W > H, px = pixel(W, H);
    if (wide) { const from = W * .175, to = Math.max(W * .42, Math.min(W * .70, W - BAR * px)), slim = px > 1.4; return { cam, wide, x0: W * .03, x1: cam ? W * .97 : W * .80, pill: Math.min(118 * px, H * .32), y0: clamp(94 * px, H * .20, H * .27), y1: cam ? H - clamp(100 * px, H * .15, H * .27) : H * .92, text: { x: (from + to) / 2, y: H * (slim ? .09 : .085), z: H * (slim ? .050 : .055), w: to - from, lines: 2 }, bot: cam ? null : { x: W * .90, h: Math.min(H * .50, W * .20) }, desk: H * .945 }; }
    const top = U * (H > W * 1.4 ? .29 : .23), tall = H > W * 1.65 && !cam; return { cam, wide, x0: W * .04, x1: W * .96, y0: top + U * .20, y1: H - (cam ? U * .31 : tall ? U * .34 : Math.max(U * .12, 72 * px)), text: { x: W / 2, y: top + U * .08, z: U * .058, w: W * .90, lines: 2 }, bot: tall ? { x: W * .5, h: U * .29 } : null, desk: H - (tall ? U * .06 : U * .02) };
  },
  // Kart üstte (yanda), düğmeler altta (sağda). pill: sağ üstteki sürüm düğmesinin altı, yandaki düğmeler oradan başlar. rows: her satırdaki düğmeler; share: düğmelere kalan pay.
  partyLay(rows, { share = .3, board = true } = {}) {
    const R = this.partyRoom(); if (R.wide && !board) R.y0 = Math.max(R.y0, R.pill); const g = this.U * .025, w = R.x1 - R.x0, h = R.y1 - R.y0, side = R.wide && board; if (R.cam && !side) share *= 1.3; const bw = side ? w * Math.max(.30, share) : w, bh = side ? h : board ? h * share : h, x0 = side ? R.x1 - bw : R.x0, y0 = side ? Math.max(R.y0, R.pill) : R.y1 - bh, rh = ((side ? R.y1 - y0 : bh) - g * (rows.length - 1)) / rows.length, buttons = [];
    rows.forEach((L, r) => { const cw = (bw - g * (L.length - 1)) / L.length; L.forEach((b, i) => { if (b) buttons.push({ ...b, x: x0 + (i + .5) * cw + i * g, y: y0 + (r + .5) * rh + r * g, w: cw, h: Math.min(rh, side || !board ? this.U * .5 : rh) }); }); });
    const e = this.U * .03, B = !board ? null : side ? { x: R.x0 + (w - bw - g * 2) / 2, y: (R.y0 + R.y1) / 2, w: w - bw - g * 2 - e * 2, h: h - e * 2 } : { x: this.W / 2, y: R.y0 + (h - bh - g) / 2, w: w - e * 2, h: h - bh - g - e * 2 }; return { ...R, board: B, buttons };
  },
  // Dizilmiş oyuncular: en büyük kare hücreleri seçer.
  partyGrid(n, B) { let best; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min(B.w / c, B.h / r); if (!best || s > best.s * 1.001) best = { c, r, s }; } const { c, r, s } = best, sx = B.w / c, sy = B.h / r; return Array.from({ length: n }, (_, i) => { const row = i / c | 0, k = row === r - 1 ? n - row * c : c; return { x: B.x + (i % c - (k - 1) / 2) * Math.min(sx, s * 1.3), y: B.y + (row - (r - 1) / 2) * Math.min(sy, s * 1.25), s }; }); },

  partyState() { return this[this.id + '_']; },
  partyPlace() { return this[this.id + 'Place'](); },
  partySpots() { const Q = this.partyState(); return Q && Q.t > .25 ? this.partyPlace().buttons.map(b => ({ x: b.x, y: b.y, r: Math.min(b.w, b.h) / 2, id: b.id })) : []; },
  partyGo(phase) { const Q = this.partyState(); Q.phase = phase; Q.t = 0; Q.age = 0; Q.over = null; Q.dwell = 0; Q.pad = null; Q.peek = false; Q.keyPeek = false; Q.press = true; },
  // Ortak akış. Döndürdüğü: basılan düğmenin kimliği ya da null. Kartı açık tutmak Q.peek'tir: parmak kartta kaldıkça açıktır.
  partyStep(dt, hands) {
    const Q = this.partyState(); Q.t += dt; Q.age += dt; Q.joy = Math.max(0, Q.joy - dt); Q.sad = Math.max(0, Q.sad - dt); const P = this.partyPlace(), h = hands.find(h => !h.lost), p = h?.l[8], hit = p && P.buttons.find(b => Math.abs(p.x - b.x) < b.w / 2 && Math.abs(p.y - b.y) < b.h / 2), B = P.board, on = p && P.peek && B && Math.abs(p.x - B.x) < B.w / 2 && Math.abs(p.y - B.y) < B.h / 2, at = hit ? hit.id : on ? 'kart' : null; let go = null;
    for (const k of this.partyPad?.splice(0) || []) {
      const L = [...P.peek ? [{ id: 'kart', ...B }] : [], ...P.buttons]; if (!L.length) break; const a = L.find(b => b.id === Q.pad); if (!a) { Q.pad = L[0].id; if (k.go) break; continue; } if (k.go) { if (a.id === 'kart') Q.keyPeek = !Q.keyPeek; else go = a.id; break; }
      const [dx, dy] = k.move, to = L.filter(c => c !== a && (c.x - a.x) * dx + (c.y - a.y) * dy > 1).sort((b, c) => Math.hypot(b.x - a.x, b.y - a.y) - Math.hypot(c.x - a.x, c.y - a.y))[0]; if (to) { Q.pad = to.id; Q.keyPeek = false; this.say('tick', 1.1); }
    }
    // Yeni ekran açılırken eski basış sayılmaz: iki kez dokunan, sıradakinin kartını atlamaz.
    if (this.touch) { if (!p) Q.press = null; else if (!Q.press && Q.t > .25) { Q.press = at || 'bos'; Q.pad = null; if (hit) go = at; } Q.peek = Q.keyPeek || Q.press === 'kart' && at === 'kart'; }
    else { if (Q.press && !at) Q.press = null; if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (at && !Q.press) Q.dwell = Math.min(1, Q.dwell + dt / HOLD); else Q.dwell = 0; if (hit && Q.dwell >= 1) { go = at; Q.dwell = 0; Q.press = true; } Q.peek = Q.keyPeek || at === 'kart' && Q.dwell >= 1; }
    if (go && P.buttons.find(b => b.id === go)?.off) go = null; if (go) this.say('tick', 1.3); return go;
  },

  // ---- çizim
  partyBack(x, P, dt, color = PURPLE) {
    const Q = this.partyState(), { W, H, U } = this, S = this.view?.scene?.panel ? this.view.scene : null, B = P.board; if (S) { const art = S.render({ Q, P: { ...P, cards: [] }, show: [], W, H, t: this.clock, dt, color }); x.globalAlpha = P.cam ? .95 : 1; x.drawImage(art, 0, 0, W, H); x.globalAlpha = 1; return; }
    if (!P.cam) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd6d2'); g.addColorStop(1, '#4b8f92'); x.fillStyle = g; x.fillRect(0, 0, W, H); } if (B) { x.beginPath(); x.roundRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h, U * .03); x.fillStyle = '#fffdf6'; x.fill(); x.lineWidth = U * .02; x.strokeStyle = '#d9b27c'; x.stroke(); }
  },
  partyButton(x, b, P) {
    const Q = this.partyState(), { U } = this, k = Math.min(b.h, b.w) * .22, lift = U * .012, lit = Q.pad === b.id || Q.over === b.id; x.save(); x.globalAlpha = b.off ? .4 : 1; x.translate(b.x, b.y); const L = -b.w / 2, t = -b.h / 2, c = b.color || PURPLE, card = !!b.card;
    x.beginPath(); x.roundRect(L, t + lift, b.w, b.h - lift, k); x.fillStyle = card ? '#b98a55' : c; x.fill(); if (!card) { x.fillStyle = '#00000048'; x.fill(); } x.beginPath(); x.roundRect(L, t, b.w, b.h - lift, k); x.fillStyle = card ? '#fffdf6' : c; x.fill(); if (!card) { x.fillStyle = '#ffffff22'; x.beginPath(); x.roundRect(L + k * .3, t + k * .2, b.w - k * .6, b.h * .34, k * .7); x.fill(); } if (lit) { x.lineWidth = U * .012; x.strokeStyle = '#ffcb2e'; x.beginPath(); x.roundRect(L, t, b.w, b.h - lift, k); x.stroke(); }
    const ink = card ? b.ink || INK : '#fff', Y = -lift / 2; if (b.pic && b.label) { const low = b.w > b.h * 1.5, s = low ? b.h * .8 : Math.min(b.h * .68, b.w * .84); if (low) { picture(x, b.pic, L + b.h * .55, Y, s); word(x, b.label, b.h * .45, Y, b.h * .3, ink, b.w - b.h * 1.25); } else { picture(x, b.pic, 0, Y - b.h * .10, s); word(x, b.label, 0, Y + b.h * .36, Math.min(b.h * .17, U * .05), ink, b.w * .9); } } else if (b.pic) picture(x, b.pic, 0, Y, Math.min(b.w, b.h) * .8);
    else if (b.mark && b.h > b.w * .75) { const r = Math.min(b.h, b.w) * .20; this.partyMark(x, b.mark, 0, Y - b.h * .13, r); word(x, b.label, 0, Y + b.h * .24, Math.min(b.h * .2, U * .08), ink, b.w * .86); }
    else if (b.mark) { const r = Math.min(b.h * .24, b.w * .14); this.partyMark(x, b.mark, -b.w / 2 + r * 2.1, Y, r); word(x, b.label, r * 1.1, Y, Math.min(b.h * .36, U * .07), ink, b.w - r * 4.6); } else word(x, b.label, 0, Y, Math.min(b.h * (b.label.length < 3 ? .6 : .38), U * .09), ink, b.w * .86); x.restore();
    if (P.cam && Q.over === b.id && Q.dwell > .05) this.hogsArc(x, b, Math.min(b.h, b.w) * .3, Q.dwell, U * .12);
  },
  // Okuyamayan çocuk için düğmelerin işaretleri.
  partyMark(x, m, X, Y, r) { x.save(); x.translate(X, Y); x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = r * .42; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (m === 'evet') { x.moveTo(-r * .8, 0); x.lineTo(-r * .2, r * .6); x.lineTo(r * .85, -r * .65); x.stroke(); } else if (m === 'yasak') { x.arc(0, 0, r * .85, 0, TAU); x.moveTo(-r * .55, -r * .55); x.lineTo(r * .55, r * .55); x.stroke(); } else { for (const d of [-.7, .15]) { x.moveTo(r * d, -r * .65); x.lineTo(r * (d + .6), 0); x.lineTo(r * d, r * .65); } x.stroke(); } x.restore(); },
  partyFace(x, i, X, Y, s, name = false, dim = false) { x.save(); x.globalAlpha *= dim ? .35 : 1; x.beginPath(); x.arc(X, Y - (name ? s * .1 : 0), s * .40, 0, TAU); x.fillStyle = HUES[i] + '30'; x.fill(); x.lineWidth = s * .035; x.strokeStyle = HUES[i]; x.stroke(); picture(x, FACES[i], X, Y - (name ? s * .1 : 0), s * .58); if (name) word(x, nameOf(FACES[i]), X, Y + s * .41, s * .15, INK, s * .98); x.restore(); },
  partyText(x, str, P) { boardText(x, str, P.text, '#fff'); },
  partyWait(dt) { if (words) return false; this.wordsAt = (this.wordsAt || 0) - dt; if (this.wordsAt <= 0) { this.wordsAt = 4; fetchWords().catch(() => {}); } return true; },

  // Sonuç: takımların ya da oyuncuların sırası. rows: [{ i, n }], head: üstteki söz.
  partyResult(x, head, rows) {
    const B = this.iqSheet(), e = this.clock - this.endAt, n = rows.length, h = B.y1 - B.y0, u = Math.min(h / (n * 1.25 + 2.4), B.w / 11), tall = u * (n * 1.25 + 2.4), top = B.y0 + (h - tall) / 2, w = Math.min(B.w, u * 13), l = B.x - w / 2, most = Math.max(1, ...rows.map(r => r.n)); x.save(); x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(l, top, w, tall, u * .6); x.fill(); word(x, head, B.x, top + u * 1.1, u * .95, INK, w * .92);
    rows.forEach((r, k) => { const y = top + u * (2.55 + k * 1.25), a = l + u * 2.1, len = w - u * 4.4, f = clamp((e - .3 - k * .12) * 2.5, 0, 1); x.fillStyle = '#e4e6f4'; x.beginPath(); x.roundRect(a, y - u * .3, len, u * .6, u * .3); x.fill(); if (r.n * f > 0) { x.fillStyle = HUES[r.i]; x.beginPath(); x.roundRect(a, y - u * .3, Math.max(u * .6, len * r.n / most * f), u * .6, u * .3); x.fill(); } picture(x, FACES[r.i], l + u * 1.15, y, u * 1.15); word(x, String(r.n), l + w - u * 1.15, y, u * .8, INK); if (r.n === rows[0].n && r.n > 0) picture(x, 's-tac', l + u * 1.15, y - u * .55, u * .7); }); x.restore();
  },
});
const { result } = Game.prototype;
Game.prototype.result = function (x, text) { return this.partyState?.() && this[this.id + 'Result'] ? this[this.id + 'Result'](x) : result.call(this, x, text); };
export const party = () => T.party;
