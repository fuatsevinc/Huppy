// Tüm vücutla oynanan oyunlar. this.body: { p: 33 nokta (x, y, v), prev: önceki kare }. Ölçü birimi this.S: burundan ayak bileğine boy.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import { T } from '../i18n/oyun.js';
import { KUKLA, drawKukla, drawLines } from './kukla.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const CLOSE = 2.5;   // ayakları görünmeyen oyuncu bu kadar bekledikten sonra elleriyle oynar
// Ayna görüntüsünde 11, 13, 15… ekranın sağında, 12, 14, 16… solundadır.
export const BODY_BONES = [[11, 12], [11, 13], [13, 15], [15, 19], [12, 14], [14, 16], [16, 20], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [27, 31], [24, 26], [26, 28], [28, 32]];

GAMES.unshift(
  { id: 'kick', icon: 'futbol', lives: 3, body: true, start: 'whistle', load: root => import('./juggle3d.js').then(m => m.open(root)), modes: [{ id: 'klasik', stars: [8, 25, 50] }, { id: 'kolay', def: { lives: 0, time: 60 }, stars: [8, 25, 50] }, { id: 'numara', how: 'juggleHow', stars: [10, 30, 60] }, { id: 'yolculuk', how: 'juggleTripHow', def: { calm: true }, stars: [150, 500, 1000] }] },   // kuralları juggle.js içinde
  { id: 'keeper', icon: 'eldiven', art: ['robot-merhaba', 'robot-tamam', 'robot-sevinc', 'eldiven'], lives: 3, body: true, half: true, start: 'whistle', modes: [{ id: 'klasik', stars: [8, 20, 40] }, { id: 'kolay', def: { lives: 0, time: 60, calm: true }, stars: [4, 8, 12] }, { id: 'penalti', def: { lives: 0, calm: true }, stars: [4, 7, 10] }] },   // kuralları keeper.js içinde
  { id: 'dodge', icon: 'engel', art: ['robot-sevinc'], lives: 3, body: true, modes: [{ id: 'klasik', stars: [10, 30, 60] }, { id: 'kolay', def: { lives: 0, time: 60, calm: true }, stars: [8, 18, 28] }, { id: 'parkur', def: { lives: 0, calm: true }, stars: [20, 40, 55] }] },   // kuralları dodge.js içinde
  { id: 'fight', icon: 'boks', time: 60, body: true, modes: [{ id: 'klasik', stars: [15, 40, 70] }, { id: 'kolay', def: { calm: true }, stars: [20, 50, 90] }, { id: 'kombo', how: 'fightComboHow', def: { calm: true }, stars: [15, 40, 75] }] },   // kuralları boxing.js içinde
  { id: 'pose', icon: 'poz', art: [KUKLA.buyuk], lives: 3, body: true, modes: [{ id: 'klasik', stars: [12, 30, 60] }, { id: 'kolay', def: { lives: 0, time: 60, calm: true }, stars: [8, 20, 35] }, { id: 'dans', how: 'poseDanceHow', def: { lives: 0, calm: true }, stars: [20, 40, 60] }] });   // kuralları posing.js içinde

// ---- duruştan nokta üretme: hedef figür, kapak resimleri ve testler. Açılar derece: 0 aşağı, 90 yana, 180 yukarı.
export function bodyAt({ ar = 12, fr = 8, al = 12, fl = 8, tr = 4, sr = 2, tl = 4, sl = 2 } = {}, x, hipY, S) {
  const p = Array.from({ length: 33 }, () => ({ x, y: hipY - S * .45, v: 1 })), at = (o, d, len, side) => ({ x: o.x + Math.sin(d * Math.PI / 180) * len * S * side, y: o.y + Math.cos(d * Math.PI / 180) * len * S, v: 1 });
  for (const [side, o, a, f, t, s] of [[1, 0, ar, fr, tr, sr], [-1, 1, al, fl, tl, sl]]) {
    p[7 + o] = { x: x + side * S * .045, y: hipY - S * .46, v: 1 }; p[11 + o] = { x: x + side * S * .11, y: hipY - S * .33, v: 1 }; p[23 + o] = { x: x + side * S * .065, y: hipY, v: 1 };
    p[13 + o] = at(p[11 + o], a, .18, side); p[15 + o] = at(p[13 + o], f, .17, side); p[17 + o] = p[19 + o] = p[21 + o] = at(p[15 + o], f, .06, side);
    p[25 + o] = at(p[23 + o], t, .27, side); p[27 + o] = at(p[25 + o], s, .28, side); p[29 + o] = { x: p[27 + o].x - side * S * .01, y: p[27 + o].y + S * .025, v: 1 }; p[31 + o] = { x: p[27 + o].x + side * S * .06, y: p[27 + o].y + S * .035, v: 1 };
  }
  return p;
}
export function drawBody(x, p, S, { fill = '#fff', edge = INK, bones = true, good = null } = {}) {
  const limb = (w, c, set) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; for (const [a, b] of set) { x.beginPath(); x.moveTo(p[a].x, p[a].y); x.lineTo(p[b].x, p[b].y); x.stroke(); } };
  const parts = BODY_BONES.filter(b => ![[11, 12], [11, 23], [12, 24], [23, 24]].some(q => q[0] === b[0] && q[1] === b[1])), head = p[0];
  for (const [extra, c] of [[S * .03, edge], [0, fill]]) {
    if (!c) continue; limb(S * .075 + extra, c, parts); x.fillStyle = x.strokeStyle = c; x.lineWidth = S * .08 + extra; x.beginPath(); [11, 23, 24, 12].forEach((i, k) => k ? x.lineTo(p[i].x, p[i].y) : x.moveTo(p[i].x, p[i].y)); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.arc(head.x, head.y, S * .075 + extra / 2, 0, TAU); x.fill();
  }
  if (good) for (const [bs, ok] of good) limb(S * .075, ok ? '#1fc24a' : fill, bs);
  if (bones) skeleton(x, p, S * .013);
}
export function skeleton(x, p, w) {
  const c = mid(p[11], p[12]); x.lineCap = 'round'; x.strokeStyle = '#28d23c'; x.lineWidth = w; x.beginPath(); x.moveTo(p[0].x, p[0].y); x.lineTo(c.x, c.y); for (const [a, b] of BODY_BONES) { x.moveTo(p[a].x, p[a].y); x.lineTo(p[b].x, p[b].y); } x.stroke();
  x.fillStyle = '#ff3d5a'; for (const i of [0, ...new Set(BODY_BONES.flat())]) { x.beginPath(); x.arc(p[i].x, p[i].y, w * 1.3, 0, TAU); x.fill(); }
}

// [açı adı, bacak mı, başlangıç, bitiş, taraf]
export const LIMBS = [['ar', 0, 11, 13, 1], ['fr', 0, 13, 15, 1], ['al', 0, 12, 14, -1], ['fl', 0, 14, 16, -1], ['tr', 1, 23, 25, 1], ['sr', 1, 25, 27, 1], ['tl', 1, 24, 26, -1], ['sl', 1, 26, 28, -1]];

Object.assign(Game.prototype, {
  // Oyun ancak bütün vücut görününce başlar; oyuncu kaybolursa durur. Döndürdüğü false "oyunu ilerletme" demektir.
  fit(dt) {
    const b = this.body?.p; if (this.over) { this.ask = ''; return true; }
    const seen = b && b[11].v > .5 && b[12].v > .5 && b[23].v > .5 && b[24].v > .5; const standing = seen && [27, 28].some(i => b[i].v > .4 && b[i].y < this.H * 1.02);
    if (this.half) return this.fitHalf(b, dt);
    // Oyun sürerken en az bir ayak görünmeli; yoksa puan ve can tahminle değişirdi.
    // Yalnızca ellerle de oynanan oyunda ayak bir an kadrajdan çıkınca oyun takılmaz: omuzlar göründükçe CLOSE kadar sürer, sonra ellerle oynamaya geçer ya da durur.
    const near = this.def.half && !this.touch && b && [11, 12].every(i => b[i].v > .5), fine = standing || near && this.base && (this.feetless || 0) <= CLOSE; this.feetless = standing ? 0 : (this.feetless || 0) + dt; this.lost = fine ? 0 : (this.lost || 0) + dt;
    // Süre, ayak bileği kadrajın kenarında bir görünüp bir kaybolurken sıfırlanmaz, yavaşça geri gider.
    if (near) { const S = (this.base ? standing : this.held > 0) ? 0 : this.halfSize(b); this.close = S ? (this.close || 0) + dt : Math.max(0, (this.close || 0) - dt / 2); if (this.close > CLOSE) { this.startHalf(b, S); return false; } }
    if (this.base) { const was = this.ask; this.ask = this.lost > .7 ? seen ? T.bodyFeet : T.bodyLost : ''; if (was && !this.ask) this.hold(1); if (standing && this.wait > 0) this.measure(b, .1); return !!fine; }
    if (this.touch) { this.measure(b, 1); return true; } const { W, H } = this, head = seen && b[0].y > H * .03, feet = seen && b[27].v > .4 && b[28].v > .4 && Math.max(b[27].y, b[28].y) < H * .985, x = seen ? mid(b[23], b[24]).x : near ? mid(b[11], b[12]).x : 0;
    this.ask = !seen && !near ? T.bodyFront : !seen && x < W * .25 ? T.bodyRight : !seen && x > W * .75 ? T.bodyLeft : !feet ? T.bodyFeet : !head ? T.bodyHead : x < W * .25 ? T.bodyRight : x > W * .75 ? T.bodyLeft : Math.max(b[27].y, b[28].y) - b[0].y < H * .3 ? T.bodyNear : T.bodyGood;
    this.held = this.ask === T.bodyGood ? (this.held || 0) + dt : 0; if (this.held > .8) { this.measure(b, 1); this.ask = ''; } return false;
  },
  // Yan duran telefon az yükseklik görür: dar odada ayaklar hiç sığmaz. def.half yazan oyun, baş ve omuzlar görünüyorsa biraz bekleyip yalnızca ellerle başlar.
  // Döndürdüğü boydur; baş ya da omuzlar görünmüyorsa, oyuncu ortada değilse ya da ekrana yapışıksa 0.
  halfSize(b) {
    const { W, H, U } = this; if (!b || [11, 12].some(i => b[i].v <= .5) || b[0].y < H * .03 || b[0].y > H - U * .4) return 0; const x = mid(b[11], b[12]).x, hips = [23, 24].every(i => b[i].v > .5 && b[i].y < H);
    const S = hips ? (mid(b[23], b[24]).y - b[0].y) / .45 : Math.hypot(b[11].x - b[12].x, b[11].y - b[12].y) / .22; return x < W * .25 || x > W * .75 || S < U * .6 || S > H * 2.4 ? 0 : Math.min(S, H * 1.2);
  },
  startHalf(b, S) { const nose = b[0].y; this.half = true; this.base = { nose, hip: nose + S * .45, foot: nose + S, S }; this.S = S; this.floor = Math.min(this.H * .99, nose + S * 1.05); this.ask = ''; this.lost = this.close = 0; this.shots = []; this.nets = []; this.hold(1); },
  fitHalf(b, dt) {
    const seen = !!b && [11, 12].every(i => b[i].v > .5), was = this.ask; this.lost = seen ? 0 : this.lost + dt; this.ask = this.lost > .7 ? T.bodyLost : ''; if (was && !this.ask) this.hold(1);
    // Telefonu bırakıp geri çekilen ya da iyice yaklaşan oyuncu yeniden ölçülür; yoksa kale ve top eski yerine göre kalırdı.
    const S = this.halfSize(b); this.drift = S && Math.abs(S / this.S - 1) > .3 ? (this.drift || 0) + dt : 0; if (this.drift > CLOSE) { this.drift = 0; this.startHalf(b, S); return false; } return seen;
  },
  // Ayakta duruşun ölçüsü: boy, bel ve baş yüksekliği, zemin.
  measure(b, k) {
    const foot = Math.max(b[27].y, b[28].y), n = { hip: mid(b[23], b[24]).y, nose: b[0].y, foot, S: foot - b[0].y }; this.base ||= n;
    for (const q in n) this.base[q] += (n[q] - this.base[q]) * k; this.S = this.base.S; this.floor = Math.min(this.H * .99, this.base.foot + this.S * .05);
  },
  joint(i) { const p = this.body.p[i], q = this.body.prev?.[i] || p; return { x: p.x, y: p.y, px: q.x, py: q.y }; },

  // Gerçekçi sahada çizgi resmin içindedir.
  ground(x) { if (!this.base || this.id === 'kick' && this.view?.fon) return; const { W, S } = this; x.strokeStyle = '#ffffffb0'; x.lineWidth = S * .012; x.setLineDash([S * .05, S * .05]); x.beginPath(); x.moveTo(0, this.floor); x.lineTo(W, this.floor); x.stroke(); x.setLineDash([]); },

  bodyAsk(x) { if (!this.ask) return; const { W, H, U } = this, ok = this.ask === T.bodyGood; if (!this.base) { const s = H * .78, p = bodyAt({ ar: 20, fr: 16, al: 20, fl: 16, tr: 5, tl: 5 }, W / 2, H * .1 + s * .45, s); const c = this.ghost ||= document.createElement('canvas'), y = c.getContext('2d'); if (c.width !== W) { c.width = W; c.height = H; } y.clearRect(0, 0, W, H); const m = drawKukla(y, p, s); if (m) drawLines(y, p, s, { good: ok ? LIMBS.map(l => [[[l[2], l[3]]], true]) : null }); else drawBody(y, p, s, { fill: ok ? '#1fc24a' : '#fff', edge: null, bones: false }); x.globalAlpha = m ? .5 : .32; x.drawImage(c, 0, 0); x.globalAlpha = 1; } this.label(x, this.ask, W / 2, H * .5, Math.min(U * .085, W / this.ask.length * 1.6), ok ? '#7dff9b' : '#ffcb2e'); },
});

SPRITES.push('futbol', 'yıldıztop', 'eldiven', 'engel', 'boks', 'poz', 'hedef0', 'hedef1');
