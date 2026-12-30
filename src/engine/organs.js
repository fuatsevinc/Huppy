// İçimde ne var?: mercek gövdenin üstünde gezer, içinde çizilmiş organlar görünür. İstenen organın üstünde beklenir.
// Kamerada organlar oyuncunun yüzüne göre yerleşir; yüz görünmezse ya da gövde sığmazsa çizilmiş çocuk gelir. Organlar resimdir, tıbbi görüntü değildir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { drawPerson, faceAt, readFace } from './face.js';
import { wrapText } from './facts.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => a + (b - a) * f, mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
// Yerler çenenin altından ölçülür, birim alından çeneye boydur. x kişinin kendi soluna doğru artar. at: merceğin tutacağı noktalar, s: resmin boyu.
// Adlar, ipuçları ve bilgiler dil dosyalarında bu sırayla durur.
export const ORGANS = [
  { id: 'beyin', at: [[0, -.98]], s: .72 }, { id: 'kalp', at: [[.1, 1.2]], s: .5 }, { id: 'akciger', at: [[-.4, .92], [.42, .88]], c: [0, .98], s: 1.12 },
  { id: 'mide', at: [[.31, 1.86]], s: .58 }, { id: 'karaciger', at: [[-.27, 1.72]], s: .66 }, { id: 'bagirsak', at: [[0, 2.45]], s: .84 },
];
// tag: mercekteki organın adı hemen yazılır mı. clue: ad yerine görevi sorulur.
export const RULES = { kolay: { tag: true, clue: false }, orta: { tag: false, clue: false }, zor: { tag: false, clue: true } };
export const ROUNDS = ORGANS.length, HOLD = 1.1, ZOOM = 1.25;   // ZOOM: üç boyutlu mercek ortasına göre büyütür, ortadaki organ yerinde kalır
const ORDER = ['akciger', 'karaciger', 'bagirsak', 'mide', 'kalp', 'beyin'], TOP = 1.5, LOW = 2.9, LOOK = { skin: '#e9b083', hair: '#4a2a1a', shirt: '#2f9be0' };
GAMES.push({ id: 'organs', icon: 'organ', load: root => import('./organs3d.js').then(m => m.open(root)), art: ['robot-dusun', 'robot-sevinc'], family: true, behind: true, modes: Object.keys(RULES).map(id => ({ id, stars: [8, 12, 16] })) });
SPRITES.push('organ');

Object.assign(Game.prototype, {
  organsPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5;
    if (!tall) { const h = H * .585 / (TOP + LOW); return { slim, low: H * .885, body: { x: W * .56, y: H * .3 + h * TOP, h }, card: { x: W * .045, y: H * .3, w: W * .29, h: H * .56 }, text: { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, dots: { x: W * .4, y: H * .085 } }; }
    const top = U * (slim ? .61 : .5), ch = U * .2, y0 = slim ? top + ch + U * .02 : top, low = H - U * .24, h = Math.min((low - y0) / (TOP + LOW), W * .3), side = slim ? 0 : W * .27;
    return { slim, low, body: { x: side + (W - side) / 2, y: y0 + h * TOP, h }, card: slim ? { x: W * .04, y: top, w: W * .92, h: ch } : { x: W * .025, y: top + U * .02, w: side, h: U * .5 }, text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .048, w: W * .92 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) } };
  },
  // Gövdenin yeri: x, y çenenin altı; h birim; k aşağıya doğru sıkışma; side kişinin solu ekranda hangi yanda.
  organsBody() { const Q = this.organs_; return Q?.face && Q.own ? { ...Q.face, side: -1, own: true } : { ...this.organsPlace().body, k: 1, side: 1, own: false }; },
  organsAt([u, v]) { const b = this.organsBody(); return { x: b.x + u * b.side * b.h, y: b.y + v * b.h * (v > 0 ? b.k : 1) }; },
  organsLens() { return clamp(this.organsBody().h * .92, this.U * .125, this.U * .23); },
  organsFace(dt) {
    const Q = this.organs_; if (this.touch) return; const f = (this.faces || []).map(f => readFace(f.p)).sort((a, b) => b.h - a.h)[0]; if (!f) { if (Q.face && (Q.face.gone += dt) > 1) { Q.face = null; Q.own = false; } return; }
    const k = Math.min(1, (this.organsPlace().low - f.chin.y) / (LOW * f.h)), e = Q.face ? 1 - Math.exp(-dt * 14) : 1, o = Q.face || {}; Q.face = { x: mix(o.x ?? f.chin.x, f.chin.x, e), y: mix(o.y ?? f.chin.y, f.chin.y, e), h: mix(o.h ?? f.h, f.h, e), k: mix(o.k ?? k, k, e), gone: 0 };
    // Çok yakındaysa gövde ekrana sığmaz: çizilmiş çocuk gelir. İki ayrı sınır, arada gidip gelmesin diye.
    const sure = Q.face.k > (Q.own ? .5 : .6) && Q.face.h > this.U * .09 && Q.face.y - Q.face.h > 0; if (sure !== Q.own) { Q.own = sure; Q.held = 0; Q.on = -1; }
  },
  organsDeal() { const o = this.organs_, k = (o?.k ?? -1) + 1, list = o?.list || mixed(ORGANS.map((_, i) => i)); this.organs_ = { k, list, goal: list[k], face: o?.face, own: o?.own || false, lens: o?.lens || null, on: -1, held: 0, lock: -1, wrong: 0, missed: [], no: 9, tag: -1, idle: 0, phase: 'plan', t: 0, done: o?.done || [], met: o?.met || [] }; },
  // Merceğin ortasına en yakın organ; uzaktaysa -1.
  organsUnder(p) { const h = this.organsBody().h, near = ORGANS.flatMap((o, i) => o.at.map(a => { const q = this.organsAt(a); return [Math.hypot(q.x - p.x, q.y - p.y), i]; })).sort((a, b) => a[0] - b[0])[0]; return near[0] < h * .42 ? near[1] : -1; },
  organsStars() { return Math.max(1, 3 - this.organs_.wrong); },
  organs(dt, hands) {
    this.stars = this.mode.stars; if (!this.organs_) this.organsDeal(); const Q = this.organs_; Q.t += dt; Q.no += dt; this.organsFace(dt); const h = hands.filter(h => !h.lost)[0]; Q.lens = h ? { x: h.l[8].x, y: h.l[8].y } : null;
    if (Q.phase === 'won') { if (Q.t > 3.8) { if (Q.k >= ROUNDS - 1) this.finish(); else this.organsDeal(); } return; }
    Q.idle += dt; if (Q.t < .4) return; const on = Q.lens ? this.organsUnder(Q.lens) : -1; if (on !== Q.lock) Q.lock = -1; if (on !== Q.on) { Q.on = on; Q.held = 0; } if (on < 0 || on === Q.lock) return; Q.held += dt; if (Q.held < HOLD) return;
    const p = this.organsAt(ORGANS[on].at[0]); Q.held = 0; Q.lock = on; Q.tag = on; if (!Q.met.includes(on)) Q.met.push(on);
    if (on !== Q.goal) { if (!Q.missed.includes(on)) { Q.missed.push(on); Q.wrong++; } Q.no = 0; this.series = 0; this.say('miss', .6); return; }
    const n = this.organsStars(); Object.assign(Q, { phase: 'won', t: 0, n }); Q.done[Q.k] = n; if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.gain(n, p.x, p.y); this.burst(p.x, p.y, '#ff7aa8', 8 * n); if (n === 3) this.confetti(); this.say('star');
  },
  organsHint() { const Q = this.organs_; return Q.phase === 'plan' && (Q.wrong >= 2 || Q.idle > 16); },
  organsWord() { const Q = this.organs_, w = T.organsWords; return Q.phase === 'won' ? w[Q.n === 3 ? 1 : 2] : Q.no < 2.2 ? w[3] : Q.face && !Q.own && Q.t % 6 > 3 ? w[4] : w[0]; },

  // ---- çizim
  organsDraw(x, dt = 0) {
    const Q = this.organs_; if (!Q || this.over) return; const { U, W, H } = this, P = this.organsPlace(), r = RULES[this.mode.id], t = this.clock, cam = !this.touch, B = this.organsBody(), won = Q.phase === 'won', S = this.view?.scene?.parts ? this.view.scene : null, spot = i => this.organsAt(ORGANS[i].c || ORGANS[i].at[0]), deep = o => S.render({ B, at: spot, W, H, t, dt, ...o });
    const txt = (str, X, Y, z, c, max = 0, line = 0) => { x.font = `800 ${z}px ${FONT}`; if (max) { const m = x.measureText(str).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(str, X, Y); } x.fillStyle = c; x.fillText(str, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8e6bff'); g.addColorStop(1, '#3a2391'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    this.handsBehind?.(x);   // gerçek el merceğin arkasında kalır
    if (!B.own && S?.child?.naturalWidth) photoChild(x, S.child, B, H, t); else if (!B.own) drawChild(x, B, readFace(faceAt(B.x, B.y - B.h * .5, B.h, { open: won ? .12 : 0, shut: t % 4 > 3.85 })), H);
    const one = (i, big = 1) => { const o = ORGANS[i], p = this.organsAt(o.c || o.at[0]); drawOrgan(x, o.id, p.x, p.y, o.s * B.h * big, t, B.side); };
    // Bulunan organ gövdenin önünde büyüyüp durur. İpucu: yeri sarı yanıp söner.
    if (won && S) { const p = spot(Q.goal), z = B.h * .95, g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, z); g.addColorStop(0, '#fff6d8e8'); g.addColorStop(.45, '#ffe9a890'); g.addColorStop(1, '#ffe9a800'); x.fillStyle = g; x.fillRect(p.x - z, p.y - z, z * 2, z * 2); x.drawImage(deep({ only: Q.goal }), 0, 0, W, H); } else if (won) one(Q.goal, 1.5 + .07 * Math.sin(t * 5)); else if (this.organsHint()) for (const a of ORGANS[Q.goal].at) { const p = this.organsAt(a); x.beginPath(); x.arc(p.x, p.y, B.h * (.2 + .04 * Math.sin(t * 7)), 0, TAU); x.strokeStyle = INK; x.lineWidth = U * .014; x.stroke(); x.strokeStyle = '#ffe14d'; x.lineWidth = U * .008; x.stroke(); }
    if (Q.lens && !won) {
      const l = Q.lens, R = this.organsLens(); x.save(); x.beginPath(); x.arc(l.x, l.y, R, 0, TAU); x.fillStyle = S ? '#24324f' : '#fff0e2'; x.fill(); x.clip(); if (S) { const m = ZOOM, far = p => ({ x: l.x + (p.x - l.x) * m, y: l.y + (p.y - l.y) * m }); x.drawImage(deep({ B: { ...B, ...far(B), h: B.h * m }, at: i => far(spot(i)), box: { x: l.x - R, y: l.y - R, w: R * 2, h: R * 2 } }), 0, 0, W, H); } else { inside(x, B); for (const id of ORDER) one(ORGANS.findIndex(o => o.id === id)); } x.restore(); if (S) glass(x, l, R);
      if (S) frame(x, l, R); else { x.beginPath(); x.moveTo(l.x + R * .74, l.y + R * .74); x.lineTo(l.x + R * 1.35, l.y + R * 1.35); for (const [c, w] of [[INK, .24], ['#3a7bff', .15]]) { x.strokeStyle = c; x.lineWidth = R * w; x.stroke(); } for (const [c, w] of [[INK, .15], ['#e8f0ff', .08]]) { x.beginPath(); x.arc(l.x, l.y, R, 0, TAU); x.strokeStyle = c; x.lineWidth = R * w; x.stroke(); } }
      if (Q.held > .12) { x.beginPath(); x.arc(l.x, l.y, R, -TAU / 4, -TAU / 4 + TAU * clamp(Q.held / HOLD, 0, 1)); x.strokeStyle = '#ffcb2e'; x.lineWidth = R * .11; x.stroke(); }
      const tag = r.tag ? Q.on : Q.no < 1.8 ? Q.tag : -1; if (tag >= 0) txt(T.organsNames[tag], clamp(l.x, U * .2, W - U * .2), l.y - R * 1.28 < P.text.y + U * .05 ? l.y + R * 1.3 : l.y - R * 1.28, U * .05, Q.no < 1.8 && tag === Q.tag ? '#ffc2cb' : '#fff', U * .5, .24);
    }
    this.organsCard(x, P, r, cam, t); const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    txt(this.organsWord(), P.text.x, P.text.y, P.text.z, Q.no < 2.2 && !won ? '#ffd0d6' : '#fff', P.text.w, .22); x.restore();
  },
  // Soru kartı. Bulununca organın adını ve kısa bir bilgi yazar.
  organsCard(x, P, r, cam, t) {
    const Q = this.organs_, { U } = this, c = P.card, won = Q.phase === 'won'; x.beginPath(); x.roundRect(c.x, c.y, c.w, c.h, U * .03); x.fillStyle = won ? '#1f7a43ee' : cam ? '#1c1430c8' : '#1c1430c0'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.stroke();
    const z = P.slim ? c.h * .9 : Math.min(c.w * .7, c.h * .4), wide = P.slim; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), wide ? c.x + c.h * .04 : c.x + c.w / 2 - z / 2, c.y + c.h * .03 + Math.sin(t * 2.5) * z * .02, z, z); const A = wide ? { x: c.x + c.h * 1.02, y: c.y + c.h * .06, w: c.w - c.h * 1.1, h: c.h * .88 } : { x: c.x + c.w * .06, y: c.y + z + c.h * .05, w: c.w * .88, h: c.h - z - c.h * .09 };
    const box = (s, y, h, big, col) => { const f = wrapText(x, s, A.w, h, big); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${f.z}px ${FONT}`; x.fillStyle = col; f.lines.forEach((l, i) => x.fillText(l, A.x + A.w / 2, y + h / 2 + (i - (f.lines.length - 1) / 2) * f.z * 1.2)); };
    if (won) { box(T.organsNames[Q.goal], A.y, A.h * .32, U * .055, '#ffe14d'); box(T.organsFacts[Q.goal], A.y + A.h * .34, A.h * .66, U * .042, '#fff'); } else box((r.clue ? T.organsClues : T.organsFinds)[Q.goal], A.y, A.h, U * (r.clue ? .046 : .058), '#ffe14d');
  },
});
// Merceğin camı: kenarda koyuluk, üstte parlama.
function glass(x, l, R) { const g = x.createRadialGradient(l.x, l.y, R * .7, l.x, l.y, R); g.addColorStop(0, '#0000'); g.addColorStop(1, '#10183a80'); x.fillStyle = g; x.beginPath(); x.arc(l.x, l.y, R, 0, TAU); x.fill(); x.strokeStyle = '#ffffff70'; x.lineWidth = R * .05; x.beginPath(); x.arc(l.x, l.y, R * .84, -2.6, -1.75); x.stroke(); }
// Altın çerçeve ve ahşap sap.
function frame(x, l, R) {
  x.save(); x.translate(l.x, l.y); x.save(); x.rotate(TAU / 8); x.shadowColor = '#0008'; x.shadowBlur = R * .12; x.shadowOffsetY = R * .05; const metal = (y0, y1) => { const g = x.createLinearGradient(0, y0, 0, y1); for (const [k, c] of [[0, '#fff0b8'], [.3, '#e8b04a'], [.65, '#a86a18'], [1, '#f2c768']]) g.addColorStop(k, c); return g; }, w = x.createLinearGradient(0, -R * .12, 0, R * .12);
  for (const [k, c] of [[0, '#c98a4c'], [.35, '#9a5a28'], [1, '#4f2810']]) w.addColorStop(k, c); x.fillStyle = metal(-R * .07, R * .07); x.fillRect(R * 1.0, -R * .07, R * .3, R * .14); x.fillStyle = w; x.beginPath(); x.roundRect(R * 1.24, -R * .12, R * .78, R * .24, R * .11); x.fill(); x.fillStyle = metal(-R * .125, R * .125); x.fillRect(R * 1.24, -R * .125, R * .08, R * .25); x.restore();
  x.shadowColor = '#0008'; x.shadowBlur = R * .12; x.shadowOffsetY = R * .05; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.strokeStyle = metal(-R, R); x.lineWidth = R * .13; x.stroke(); x.shadowColor = 'transparent'; for (const [r, c] of [[1.065, '#5a3508'], [.935, '#5a3508'], [1.02, '#fff3c8']]) { x.beginPath(); x.arc(0, 0, R * r, 0, TAU); x.strokeStyle = c; x.globalAlpha = c === '#fff3c8' ? .45 : .8; x.lineWidth = R * .014; x.stroke(); } x.restore();
}
// Çizilmiş çocuk: kollar gövdenin yanında, tişörtün altında şort.
function drawChild(x, B, f, H) {
  const { h, x: X, y: Y } = B, L = h * .025; for (const s of [-1, 1]) { const arm = () => { x.beginPath(); x.moveTo(X + s * h * .56, Y + h * .36); x.quadraticCurveTo(X + s * h * .92, Y + h * .9, X + s * h * .9, Y + h * 1.95); }; for (const [c, w] of [[INK, .27], [LOOK.skin, .22]]) { arm(); x.strokeStyle = c; x.lineWidth = h * w; x.stroke(); } x.save(); x.beginPath(); x.rect(X - h * 2, Y, h * 4, h * 1.05); x.clip(); for (const [c, w] of [[INK, .36], [LOOK.shirt, .31]]) { arm(); x.strokeStyle = c; x.lineWidth = h * w; x.stroke(); } x.restore(); x.beginPath(); x.arc(X + s * h * .9, Y + h * 2.05, h * .15, 0, TAU); x.fillStyle = LOOK.skin; x.fill(); x.strokeStyle = INK; x.lineWidth = L; x.stroke(); }
  drawPerson(x, f, [], LOOK, H); x.beginPath(); x.rect(X - h * .62, Y + h * 2.95, h * 1.24, H); x.fillStyle = '#2b3c8f'; x.fill(); x.strokeStyle = INK; x.lineWidth = L; x.stroke();
}
// Resimdeki çocuk (public/organlar/cocuk.webp): çenesi ve boyu organların yerine oturur. Dik ve kısa ekranda bacaklar alt kenara kadar uzar.
const PHOTO = { x: 500, chin: 406, unit: 264, hem: 1122 };
function photoChild(x, img, B, H, t) {
  const s = B.h / PHOTO.unit, w = img.naturalWidth, h = img.naturalHeight, X = B.x - PHOTO.x * s, cut = B.y + (PHOTO.hem - PHOTO.chin) * s, b = 1 + .006 * Math.sin(t * 1.6);
  x.save(); x.translate(B.x, 0); x.scale(b, 1); x.translate(-B.x, 0); x.drawImage(img, 0, PHOTO.hem, w, h - PHOTO.hem, X, cut - 1, w * s, Math.max((h - PHOTO.hem) * s, H - cut) + 2); x.drawImage(img, 0, 0, w, PHOTO.hem, X, B.y - PHOTO.chin * s, w * s, PHOTO.hem * s); x.restore();
}
// Merceğin içindeki gövde: pembe zemin, omurga ve kaburgalar.
function inside(x, B) {
  const { h, k } = B, y = v => B.y + v * h * (v > 0 ? k : 1); x.fillStyle = '#ffc4bd'; x.beginPath(); x.ellipse(B.x, y(-.62), h * .5, h * .72, 0, 0, TAU); x.fill(); x.beginPath(); x.roundRect(B.x - h * .16, y(-.1), h * .32, h * .6, h * .1); x.roundRect(B.x - h * .72, y(.2), h * 1.44, y(3.6) - y(.2), h * .3); x.fill();
  x.strokeStyle = '#fff3ea'; x.lineCap = 'round'; x.lineWidth = h * .1; x.setLineDash([h * .06, h * .15]); x.beginPath(); x.moveTo(B.x, y(.1)); x.lineTo(B.x, y(3)); x.stroke(); x.setLineDash([]); x.lineWidth = h * .055; for (const v of [.5, .74, .98, 1.22, 1.46]) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(B.x, y(v)); x.quadraticCurveTo(B.x + s * h * .72, y(v - .08), B.x + s * h * .62, y(v + .2)); x.stroke(); }
}
// Organ resimleri, s boyunda; kart ve kapak da bunları çizer. side -1 aynada görünen sol yanı çizer.
export function drawOrgan(x, id, X, Y, s, t, side = 1) {
  x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round'; x.scale(s * side, s); const S = .035;
  const P = (d, c) => { x.beginPath(); d(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = S; x.stroke(); }, N = (d, c, w) => { x.beginPath(); d(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }, smile = (a, b, r) => { x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(a + k * r, b, r * .32, 0, TAU); x.fill(); } N(() => x.arc(a, b + r * .25, r * .55, .15 * Math.PI, .85 * Math.PI), INK, r * .24); };
  if (id === 'kalp') {
    const b = 1 + .13 * Math.max(0, Math.sin(t * 7)) ** 6 + .07 * Math.max(0, Math.sin(t * 7 - 1.1)) ** 6; x.scale(b, b); N(() => { x.moveTo(-.06, -.2); x.quadraticCurveTo(-.05, -.5, .16, -.44); }, INK, .19); N(() => { x.moveTo(-.06, -.2); x.quadraticCurveTo(-.05, -.5, .16, -.44); }, '#ff8a7a', .13); N(() => { x.moveTo(-.24, -.18); x.lineTo(-.26, -.46); }, INK, .16); N(() => { x.moveTo(-.24, -.18); x.lineTo(-.26, -.46); }, '#5c8dff', .1);
    P(() => { x.moveTo(.12, .48); x.bezierCurveTo(-.3, .3, -.48, .02, -.36, -.2); x.bezierCurveTo(-.24, -.38, -.04, -.32, .02, -.18); x.bezierCurveTo(.12, -.34, .4, -.32, .44, -.06); x.bezierCurveTo(.46, .16, .3, .38, .12, .48); }, '#f0374f'); N(() => { x.moveTo(-.25, -.1); x.quadraticCurveTo(-.3, .02, -.2, .13); }, '#ff9aa6', .06); smile(.08, .04, .11);
  } else if (id === 'akciger') {
    const b = 1 + .05 * Math.sin(t * 1.9); N(() => { x.moveTo(0, -.6); x.lineTo(0, -.3); x.lineTo(-.14, -.14); x.moveTo(0, -.3); x.lineTo(.14, -.14); }, INK, .11); N(() => { x.moveTo(0, -.6); x.lineTo(0, -.3); x.lineTo(-.14, -.14); x.moveTo(0, -.3); x.lineTo(.14, -.14); }, '#ffe1d0', .07);
    for (const k of [-1, 1]) { x.save(); x.scale(k * b, b); P(() => { x.moveTo(.09, -.22); x.bezierCurveTo(.14, -.5, .36, -.44, .46, -.1); x.bezierCurveTo(.56, .2, .54, .4, .42, .42); if (k > 0) { x.bezierCurveTo(.3, .42, .22, .28, .2, .12); x.bezierCurveTo(.18, .02, .1, 0, .09, -.06); } else x.bezierCurveTo(.26, .42, .1, .34, .09, .14); x.closePath(); }, '#ff8fb0'); N(() => { x.moveTo(.24, -.12); x.lineTo(.36, .1); x.moveTo(.3, 0); x.lineTo(.4, -.04); x.moveTo(.33, .06); x.lineTo(.34, .24); }, '#d9557f', .03); x.restore(); }
  } else if (id === 'beyin') {
    P(() => { x.moveTo(-.42, .12); x.bezierCurveTo(-.56, -.02, -.48, -.24, -.33, -.25); x.bezierCurveTo(-.28, -.42, -.06, -.45, .02, -.35); x.bezierCurveTo(.14, -.45, .32, -.38, .35, -.24); x.bezierCurveTo(.5, -.22, .54, 0, .43, .1); x.bezierCurveTo(.44, .26, .28, .33, .17, .27); x.bezierCurveTo(.08, .35, -.08, .35, -.16, .27); x.bezierCurveTo(-.3, .34, -.44, .26, -.42, .12); }, '#ffa3c4');
    N(() => { x.moveTo(.01, -.34); x.quadraticCurveTo(.06, -.22, 0, -.12); x.moveTo(-.32, -.24); x.quadraticCurveTo(-.2, -.22, -.18, -.1); x.moveTo(-.44, .04); x.quadraticCurveTo(-.32, -.04, -.26, .04); x.moveTo(.34, -.24); x.quadraticCurveTo(.2, -.24, .19, -.12); x.moveTo(.44, .04); x.quadraticCurveTo(.34, -.06, .27, .03); }, '#d9557f', .035); smile(0, .07, .12);
    for (let i = 0; i < 3; i++) { const a = -2.4 + i * .8, q = .5 + .5 * Math.sin(t * 6 + i * 2); N(() => { x.moveTo(Math.cos(a) * .54, Math.sin(a) * .5); x.lineTo(Math.cos(a) * (.56 + .1 * q), Math.sin(a) * (.52 + .1 * q)); }, '#ffd83d', .045); }
  } else if (id === 'mide') {
    x.rotate(Math.sin(t * 4) * .05); x.scale(1 + .04 * Math.sin(t * 8), 1 - .04 * Math.sin(t * 8)); N(() => { x.moveTo(-.02, -.56); x.quadraticCurveTo(-.02, -.36, .06, -.26); }, INK, .19); N(() => { x.moveTo(-.02, -.56); x.quadraticCurveTo(-.02, -.36, .06, -.26); }, '#ffb27a', .13);
    P(() => { x.moveTo(-.02, -.3); x.bezierCurveTo(.1, -.46, .44, -.42, .45, -.06); x.bezierCurveTo(.46, .3, .14, .46, -.14, .38); x.bezierCurveTo(-.36, .32, -.46, .32, -.46, .18); x.bezierCurveTo(-.46, .08, -.34, .06, -.24, .1); x.bezierCurveTo(-.06, .14, .04, .02, -.02, -.3); }, '#ffb27a'); smile(.2, .02, .11); for (let i = 0; i < 2; i++) { const q = (t * .7 + i * .5) % 1; x.beginPath(); x.arc(.05 + i * .2, .3 - q * .16, .035 * (1 - q), 0, TAU); x.fillStyle = '#fff3c0'; x.fill(); }
  } else if (id === 'karaciger') {
    P(() => { x.moveTo(-.46, -.06); x.bezierCurveTo(-.46, -.34, -.16, -.38, .1, -.3); x.bezierCurveTo(.34, -.24, .5, -.2, .48, -.08); x.bezierCurveTo(.4, .06, .14, .1, -.02, .24); x.bezierCurveTo(-.18, .38, -.44, .34, -.46, -.06); }, '#b5493b'); N(() => { x.moveTo(.12, -.28); x.quadraticCurveTo(.06, -.08, .1, .1); }, '#8a3128', .03); P(() => x.ellipse(-.02, .24, .07, .1, .5, 0, TAU), '#5fbf4a'); smile(-.2, -.02, .11);
  } else {
    // Kalın bağırsak boğum boğum bir çerçeve, ince bağırsak ortada kıvrılıp durur.
    const c = [[-.36, .36], [-.38, .22], [-.38, .08], [-.38, -.06], [-.37, -.2], [-.28, -.31], [-.14, -.34], [0, -.32], [.14, -.34], [.28, -.31], [.37, -.2], [.38, -.06], [.38, .08], [.37, .22], [.3, .34], [.18, .4]]; for (const [col, r] of [[INK, .115], ['#e88a6a', .085]]) { x.fillStyle = col; for (const [a, b] of c) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } }
    const coil = () => { const w = i => .015 * Math.sin(t * 3 + i * 1.7); x.moveTo(-.17, -.17 + w(0)); for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1, y = -.17 + i * .135; x.lineTo(s * .15, y + w(i)); if (i < 3) x.quadraticCurveTo(s * .29, y + .0675, s * .15, y + .135 + w(i + 1)); } }; for (const [col, z] of [[INK, .145], ['#ffb8a0', .09]]) N(coil, col, z); smile(0, -.34, .05);
  }
  x.restore();
}
