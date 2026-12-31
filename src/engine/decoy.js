// Gizli Robot: telefon elden ele geçer, biri dışında herkes gizli kelimeyi görür. Sırayla konuşulur, sonra kelimeyi bilmeyen bulunur.
// Resimli sürümde kimse rol yapmaz: bir oyuncunun resmi ötekilerden farklıdır ve bunu o da bilmez. Kart yalnızca parmak üstündeyken açıktır.
import { GAMES, Game, SPRITES } from './games.js';
import { BLUE, CARDS, FACES, GREEN, HUES, INK, PURPLE, draw, mix, nameOf, openRoom, picture, preload } from './party.js';
import { word } from './iq-cizim.js';
import { fill, T } from '../i18n/oyun.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const DECOY = { minik: { twin: true, laps: 1 }, klasik: { hint: true, laps: 1 }, usta: { plain: true, laps: 2 } }, ROUNDS = 5, FEWEST = 3, MOST = FACES.length, CATCH = 10, SUSPENSE = 1.6;
GAMES.push({ id: 'decoy', icon: 'gizli-robot', art: [...FACES, 's-tac', 'robot-merhaba', 'robot-sevinc'], front: true, goal: false, load: openRoom, modes: Object.keys(DECOY).map(id => ({ id, stars: [10, 30, 50] })) });
SPRITES.push('gizli-robot');

Object.assign(Game.prototype, {
  decoyRule() { return DECOY[this.mode?.id] || DECOY.klasik; },
  decoyDeal(rnd = Math.random) {
    const Q = this.decoy_, R = this.decoyRule(), at = FACES.slice(0, Q.n), L = CARDS.filter(c => !at.includes(c.id) && (R.plain || c.pic)), card = draw(L, rnd), kin = L.filter(c => c !== card && c.kind === card.kind);
    Object.assign(Q, { card, robot: rnd() * Q.n | 0, twin: R.twin ? kin[rnd() * kin.length | 0] : null, who: 0, first: rnd() * Q.n | 0, said: 0, seen: 0, pick: null, caught: null, knew: null, options: mix([card, ...mix(kin, rnd).slice(0, 3)], rnd) }); preload([card, Q.twin, ...Q.options]); this.partyGo('ver');
  },
  decoySpeaker() { const Q = this.decoy_; return (Q.first + Q.said) % Q.n; },
  decoyPlace() {
    const Q = this.decoy_, t = T.party; switch (Q.phase) {
      case 'kur': return this.partyLay([[{ id: 'az', label: '−', color: BLUE, off: Q.n <= FEWEST }, { id: 'cok', label: '+', color: BLUE, off: Q.n >= MOST }], [{ id: 'basla', label: t.start, color: GREEN }]], { share: .34 });
      case 'ver': return { ...this.partyLay([[{ id: 'gordum', label: t.seen, color: GREEN, mark: 'evet', off: Q.seen < .5 }]], { share: .18 }), peek: true };
      case 'anlat': return this.partyLay([[{ id: 'sirada', label: t.next, color: BLUE, mark: 'pas' }]], { share: .18 });
      case 'karar': return this.partyLay([[{ id: 'tur', label: t.again, color: BLUE }], [{ id: 'oy', label: t.vote, color: GREEN }]], { share: .34 });
      case 'oy': { const P = this.partyLay([], { board: false }), G = this.partyGrid(Q.n, { x: (P.x0 + P.x1) / 2, y: (P.y0 + P.y1) / 2, w: P.x1 - P.x0, h: P.y1 - P.y0 }); return { ...P, buttons: G.map((g, i) => { const s = Math.min(g.s * .93, this.U * .45); return { id: 'o' + i, x: g.x, y: g.y, w: s, h: s, card: true, pic: FACES[i], label: nameOf(FACES[i]) }; }) }; }
      case 'tahmin': { const L = Q.options.map((c, i) => ({ id: 't' + i, card: true, pic: c.pic, label: nameOf(c.id) })); return this.partyLay([L.slice(0, 2), L.slice(2)], { board: false }); }
      case 'son': { const last = Q.round + 1 >= ROUNDS; const L = [...last ? [] : [{ id: 'yeni', label: t.more, color: GREEN }], { id: 'bitir', label: t.result, color: last ? GREEN : PURPLE }]; return this.partyLay(this.W > this.H ? L.map(b => [b]) : [L], { share: .18 }); }
      default: return this.partyLay([], { share: .18 });
    }
  },
  decoy(dt, hands) {
    this.stars = this.mode?.stars; if (this.partyWait(dt)) return; const Q = this.decoy_ ||= { phase: 'kur', t: 0, age: 0, joy: 0, sad: 0, over: null, dwell: 0, press: true, pad: null, n: 4, round: 0, pts: [] }, go = this.partyStep(dt, hands);
    if (Q.phase === 'ver' && Q.peek) { if (!Q.seen) this.say('whoosh', 1.2); Q.seen += dt; }
    if (Q.phase === 'ac' && Q.t > SUSPENSE) { if (Q.caught && !this.decoyRule().twin) this.partyGo('tahmin'); else this.decoyEnd(); return; } if (go) this.decoyDo(go);
  },
  decoyDo(id) {
    const Q = this.decoy_, n = +id.slice(1); if (id === 'az' || id === 'cok') { Q.n = clamp(Q.n + (id === 'az' ? -1 : 1), FEWEST, MOST); return; }
    if (id === 'basla') { Q.pts = Array(Q.n).fill(0); this.decoyDeal(); } else if (id === 'gordum') { Q.seen = 0; if (++Q.who >= Q.n) { this.partyGo('anlat'); this.say('go'); } else this.partyGo('ver'); }
    else if (id === 'sirada') { Q.said++; this.partyGo(Q.said % (Q.n * this.decoyRule().laps) ? 'anlat' : 'karar'); } else if (id === 'tur') { const laps = Q.n * this.decoyRule().laps; Q.said = Math.ceil(Q.said / laps) * laps; this.partyGo('anlat'); } else if (id === 'oy') this.partyGo('oy');
    else if (id === 'yeni') { Q.round++; this.decoyDeal(); } else if (id === 'bitir') this.finish(); else if (Q.phase === 'oy') { Q.pick = n; Q.caught = n === Q.robot; this.partyGo('ac'); this.say('tick', .7); } else if (Q.phase === 'tahmin') { Q.knew = Q.options[n] === Q.card; this.decoyEnd(); }
  },
  // Bulan herkes 1 puan alır; kaçan robot 2, bulunduğu hâlde kelimeyi bilen robot 1 alır. Ailenin ortak puanı bulunan robotlardır.
  decoyEnd() {
    const Q = this.decoy_; if (Q.caught) { Q.pts = Q.pts.map((p, i) => p + (i !== Q.robot || Q.knew ? 1 : 0)); Q.joy = 3; } else { Q.pts[Q.robot] += 2; Q.sad = 1.5; } this.partyGo('son'); const B = this.decoyPlace().board; if (Q.caught) { this.gain(CATCH, B.x, B.y); this.burst(B.x, B.y, HUES[Q.robot], 24); this.say('star'); this.bestSeries = Math.max(this.bestSeries, ++this.series); } else { this.series = 0; this.say('miss', .8); }
  },

  // ---- çizim
  decoyDraw(x, dt = .016) {
    const Q = this.decoy_; if (!Q || this.over) return; const { U } = this, t = T.party, P = this.decoyPlace(), B = P.board, R = this.decoyRule(), at = this.clock; x.save(); this.partyBack(x, P, dt);
    if (B) { x.save(); x.beginPath(); x.rect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h); x.clip(); const s = Math.min(B.w, B.h);
      if (Q.phase === 'kur') { word(x, String(Q.n), B.x, B.y - B.h * .37, Math.min(B.h * .22, U * .15), INK); this.partyGrid(Q.n, { x: B.x, y: B.y + B.h * .12, w: B.w * .96, h: B.h * .70 }).forEach((g, i) => this.partyFace(x, i, g.x, g.y, Math.min(g.s, U * .26), true)); }
      if (Q.phase === 'ver') Q.peek ? this.decoySecret(x, B, Q, R) : this.decoyShut(x, B, Q);
      if (Q.phase === 'anlat') { const i = this.decoySpeaker(), laps = Q.n * R.laps, S = s * .72; this.partyFace(x, i, B.x, B.y - B.h * .10 + Math.sin(at * 4) * U * .006, S, true); const d = Math.min(B.w * .9 / laps, U * .05); for (let k = 0; k < laps; k++) { x.beginPath(); x.arc(B.x + (k - (laps - 1) / 2) * d, B.y + B.h * .43, d * .3, 0, TAU); x.fillStyle = k < Q.said % laps ? '#cfd4ee' : HUES[(Q.first + k) % Q.n]; x.fill(); } }
      if (Q.phase === 'karar') this.partyGrid(Q.n, { x: B.x, y: B.y, w: B.w * .96, h: B.h * .92 }).forEach((g, i) => this.partyFace(x, i, g.x, g.y + Math.sin(at * 3 + i) * U * .006, Math.min(g.s, U * .3), true));
      if (Q.phase === 'ac') { const k = 1 + .06 * Math.sin(Q.t * (8 + Q.t * 8)); this.partyFace(x, Q.pick, B.x, B.y, s * .8 * k, true); }
      if (Q.phase === 'son') this.decoyShow(x, B, Q, R); x.restore(); }
    for (const b of P.buttons) this.partyButton(x, b, P); if (Q.phase === 'ver' && P.cam && Q.over === 'kart' && !Q.peek && Q.dwell > .05) this.hogsArc(x, { x: B.x, y: B.y + B.h * .32 }, U * .09, Q.dwell, U * .12); this.partyText(x, this.decoyWord(), P); x.restore();
  },
  decoyWord() {
    const Q = this.decoy_, t = T.party, twin = this.decoyRule().twin; switch (Q.phase) { case 'kur': return t.count; case 'ver': return Q.peek ? t.secret : t.give; case 'anlat': return twin ? t.sayPic : t.say; case 'karar': return t.ready; case 'oy': return twin ? t.whoPic : t.who; case 'ac': return '...'; case 'tahmin': return t.guess; default: return Q.caught ? Q.knew ? t.knew : twin ? t.foundPic : t.found : twin ? t.lostPic : t.lost; }
  },
  // Kapalı kart: sıradaki oyuncunun hayvanı ve parmağın duracağı yer.
  decoyShut(x, B, Q) { const { U } = this, s = Math.min(B.w * .8, B.h * .58), r = Math.min(B.h * .11, U * .10), y = B.y + B.h * .30; this.partyFace(x, Q.who, B.x, B.y - B.h * .18, s, true); const k = 1 + .05 * Math.sin(this.clock * 4); x.fillStyle = PURPLE; x.beginPath(); x.arc(B.x, y, r * k, 0, TAU); x.fill(); picture(x, 'el', B.x, y, r * 1.35); word(x, T.party.hold, B.x, B.y + B.h * .455, Math.min(B.h * .055, U * .048), INK, B.w * .92); },
  // Açık kart. Parmağın altında kalmasın diye her şey kartın üst yarısındadır.
  decoySecret(x, B, Q, R) {
    const { U } = this, t = T.party, robot = Q.who === Q.robot, y = B.y - B.h * .5, z = Math.min(B.h * .11, U * .095); if (robot && !R.twin) { x.fillStyle = '#dff3f1'; x.fillRect(B.x - B.w / 2, y, B.w, B.h); picture(x, 'robot-merhaba', B.x, y + B.h * .21, Math.min(B.w * .6, B.h * .36)); word(x, t.you, B.x, y + B.h * .46, z * .82, '#0b6b62', B.w * .92); word(x, t.blend, B.x, y + B.h * .56, z * .52, INK, B.w * .92); if (R.hint) word(x, fill(t.hint, { c: t.kinds[Q.card.kind] }), B.x, y + B.h * .66, z * .62, PURPLE, B.w * .92); return; }
    const c = robot ? Q.twin : Q.card; if (c.pic) picture(x, c.pic, B.x, y + B.h * .27, Math.min(B.w * .7, B.h * .44)); word(x, nameOf(c.id), B.x, y + B.h * (c.pic ? .58 : .34), c.pic ? z : z * 1.2, INK, B.w * .9);
  },
  // Tur sonu: gizli robot kimdi, kelime neydi, puanlar.
  decoyShow(x, B, Q, R) {
    const { U } = this, s = Math.min(B.w * .46, B.h * .56), y = B.y - B.h * .17, X = B.w * .23, c = Q.card; this.partyFace(x, Q.robot, B.x - X, y, s, true); picture(x, R.twin ? Q.twin.pic : 'robot-sevinc', B.x - X + s * .34, y - s * .36 + Math.sin(this.clock * 3) * U * .006, s * .42); if (c.pic) picture(x, c.pic, B.x + X, y - s * .06, s * .74); word(x, nameOf(c.id), B.x + X, c.pic ? y + s * .42 : y, c.pic ? s * .15 : s * .22, INK, B.w * .44);
    const n = Q.n, two = n > 5, G = this.partyGrid(n, { x: B.x, y: B.y + B.h * .32, w: B.w * .94, h: B.h * .32 }); G.forEach((g, i) => { const k = Math.min(g.s * .8, U * (two ? .13 : .17)); this.partyFace(x, i, g.x - k * .22, g.y, k * .9); word(x, String(Q.pts[i]), g.x + k * .38, g.y, k * .42, HUES[i]); });
  },
  decoyResult(x) { const Q = this.decoy_, t = T.party, rows = Q.pts.map((n, i) => ({ i, n })).sort((a, b) => b.n - a.n), tie = rows[1].n === rows[0].n; this.partyResult(x, tie ? t.tie : fill(t.win, { a: nameOf(FACES[rows[0].i]) }), rows); },
});
