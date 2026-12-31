// Yasak Kelime: anlatan karttaki kelimeyi yasak kelimeleri söylemeden anlatır, takımı bilir. Tek telefonla, aynı odada, ailece.
// Resimli sürümde kelime ve yasak yoktur: okuyamayan çocuk resmi anlatır, sesini çıkarır ya da taklit eder. Yasak kelime puan götürmez, yalnızca kart gider.
import { GAMES, Game, SPRITES } from './games.js';
import { AMBER, BLUE, CARDS, FACES, GREEN, HUES, INK, PURPLE, RED, bansOf, draw, nameOf, openRoom, picture, preload } from './party.js';
import { word } from './iq-cizim.js';
import { fill, T } from '../i18n/oyun.js';

const TAU = Math.PI * 2;
export const NOSAY = { minik: { time: 90, bans: 0, pic: true }, kolay: { time: 75, bans: 2, pic: true }, klasik: { time: 60, bans: 4 } }, TURNS = 3, PASSES = 3;
export const LEADS = [4, 0, 2];   // takımların hayvanları (FACES sırası): tilki, kedi, tavşan
GAMES.push({ id: 'nosay', icon: 'yasak-kelime', art: [...FACES, 's-tac'], front: true, goal: false, load: openRoom, modes: [{ id: 'minik', stars: [6, 14, 24] }, { id: 'kolay', stars: [6, 14, 24] }, { id: 'klasik', stars: [5, 12, 21] }] });
SPRITES.push('yasak-kelime');

Object.assign(Game.prototype, {
  nosayRule() { return NOSAY[this.mode?.id] || NOSAY.klasik; },
  nosayDraw1(rnd = Math.random) { const R = this.nosayRule(), Q = this.nosay_, L = R.pic ? CARDS.filter(c => c.pic) : CARDS; while (Q.next.length < 3) Q.next.push(draw(L, rnd)); preload(Q.next); return Q.next.shift(); },
  nosayPlace() {
    const Q = this.nosay_, t = T.party, R = this.nosayRule(); if (Q.phase === 'kur') return this.partyLay([[0, 1, 2].map(i => ({ id: 'takim' + (i + 1), label: t.teams[i], pic: FACES[LEADS[i]], card: true }))].flatMap(L => this.W > this.H ? [L] : L.map(b => [b])), { board: false });
    if (Q.phase === 'hazir') return this.partyLay([[{ id: 'basla', label: t.start, color: GREEN }]], { share: .2 });
    if (Q.phase === 'anlat') { const yes = { id: 'bildi', label: t.yes, color: GREEN, mark: 'evet' }, no = R.bans && { id: 'yasak', label: t.oops, color: RED, mark: 'yasak' }, pass = { id: 'pas', label: `${t.pass} ${Q.passes}`, color: AMBER, mark: 'pas', off: !Q.passes }; return this.partyLay(this.W > this.H ? [[yes], ...no ? [[no]] : [], [pass]] : [[yes], no ? [no, pass] : [pass]], { share: .30 }); }
    return this.partyLay([[{ id: 'sirada', label: Q.turn + 1 >= Q.teams * TURNS ? t.result : t.next, color: BLUE }]], { share: .2 });
  },
  nosay(dt, hands) {
    this.stars = this.mode?.stars; if (this.partyWait(dt)) return; const Q = this.nosay_ ||= { phase: 'kur', t: 0, age: 0, joy: 0, sad: 0, over: null, dwell: 0, press: true, pad: null, teams: 1, turn: 0, pts: [0], next: [], card: null, got: [], left: 0, passes: 0, mark: null }; if (Q.mark && (Q.mark.t += dt) > .7) Q.mark = null;
    if (Q.phase === 'anlat') { const was = Math.ceil(Q.left); Q.left -= dt; if (Q.left <= 0) { Q.left = 0; this.say('end'); this.partyGo('ozet'); return; } if (Q.left < 5 && Math.ceil(Q.left) < was) this.say('tick'); }
    const go = this.partyStep(dt, hands); if (go) this.nosayDo(go);
  },
  nosayDo(id) {
    const Q = this.nosay_, n = Q.turn % Q.teams; if (id.startsWith('takim')) { Q.teams = +id.at(-1); Q.pts = Array(Q.teams).fill(0); this.partyGo('hazir'); return; }
    if (id === 'basla') { Q.left = this.nosayRule().time; Q.passes = PASSES; Q.got = []; Q.card = this.nosayDraw1(); this.partyGo('anlat'); this.say('go'); return; }
    if (id === 'sirada') { if (++Q.turn >= Q.teams * TURNS) { this.finish(); return; } this.partyGo('hazir'); return; }
    if (id === 'bildi') { Q.got.push(Q.card.id); Q.pts[n]++; Q.joy = 1; const B = this.nosayPlace().board; this.gain(1, B.x, B.y); this.burst(B.x, B.y, HUES[LEADS[n]], 14); this.say('star', 1 + Math.min(8, Q.got.length) * .04); this.bestSeries = Math.max(this.bestSeries, ++this.series); } else if (id === 'yasak') { Q.sad = 1; this.series = 0; this.say('miss'); } else Q.passes--;
    Q.mark = { id, t: 0 }; Q.card = this.nosayDraw1(); Q.t = 0; Q.press = true;
  },

  // ---- çizim
  nosayDraw(x, dt = .016) {
    const Q = this.nosay_; if (!Q || this.over) return; const { U } = this, t = T.party, P = this.nosayPlace(), B = P.board, R = this.nosayRule(), face = LEADS[Q.turn % Q.teams]; x.save(); this.partyBack(x, P, dt); if (B) { x.save(); x.beginPath(); x.rect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h); x.clip();
      if (Q.phase === 'hazir') { const s = Math.min(B.w * .8, B.h * .72); this.partyFace(x, face, B.x, B.y - B.h * .08 + Math.sin(this.clock * 3) * U * .008, s, true); if (Q.teams > 1) word(x, Q.pts.join(' : '), B.x, B.y + B.h * .40, Math.min(B.h * .12, U * .09), HUES[face], B.w * .9); else word(x, `${(Q.turn / Q.teams | 0) + 1} / ${TURNS}`, B.x, B.y + B.h * .40, Math.min(B.h * .1, U * .07), INK, B.w * .9); }
      if (Q.phase === 'anlat') this.nosayCard(x, B, Q, R);
      if (Q.phase === 'ozet') this.nosayGot(x, B, Q, face); x.restore(); }
    if (Q.mark && B) { x.globalAlpha = 1 - Q.mark.t / .7; const c = { bildi: '#1fae54', yasak: '#e5263c', pas: '#ffb02e' }[Q.mark.id]; x.lineWidth = U * .03; x.strokeStyle = c; x.beginPath(); x.roundRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h, U * .03); x.stroke(); x.globalAlpha = 1; }
    for (const b of P.buttons) this.partyButton(x, b, P); this.partyText(x, { kur: t.how, hazir: t.take, anlat: R.bans ? t.tell : t.act, ozet: fill(t.got, { n: Q.got.length }) }[Q.phase], P); x.restore();
  },
  nosayCard(x, B, Q, R) {
    const { U } = this, c = Q.card, L = B.x - B.w / 2, top = B.y - B.h / 2, f = Q.left / R.time, h = Math.min(B.h * .055, U * .035), side = B.w > B.h * 1.25 && c.pic && R.bans; x.fillStyle = '#e4e6f4'; x.fillRect(L, top, B.w, h); x.fillStyle = Q.left < 10 ? '#e5263c' : PURPLE; x.fillRect(L, top, B.w * f, h); word(x, String(Math.ceil(Q.left)), L + B.w - U * .055, top + h + U * .05, U * .06, Q.left < 10 ? '#e5263c' : INK);
    const y0 = top + h, H = B.h - h, bans = R.bans ? bansOf(c.id).slice(0, R.bans) : [];
    if (!bans.length) { const s = Math.min(B.w * .8, H * .70); picture(x, c.pic, B.x, y0 + H * .42, s); word(x, nameOf(c.id), B.x, y0 + H * .89, Math.min(H * .1, U * .06), '#8b86a8', B.w * .9); return; }
    // Resim solda ya da üstte, kelime, altında üstü çizili yasaklar.
    const bx = side ? L + B.w * .66 : B.x, bw = side ? B.w * .62 : B.w, pic = c.pic ? side ? Math.min(B.w * .32, H * .7) : Math.min(B.w * .5, H * .34) : 0; if (c.pic) picture(x, c.pic, side ? L + B.w * .18 : B.x, side ? y0 + H * .5 : y0 + H * .20, pic);
    const nameY = c.pic && !side ? y0 + H * .455 : y0 + H * .20, z = Math.min(H * .13, U * .105); word(x, nameOf(c.id), bx, nameY, z, INK, bw * .88 - (side || !c.pic ? U * .1 : 0)); const from = nameY + z * .85, two = !side && B.w > B.h * 1.1 && bans.length > 2, rows = two ? 2 : bans.length, rh = Math.min((top + B.h - from) / rows, U * .13), cw = two ? bw * .48 : bw * .88;
    bans.forEach((b, i) => { const X = two ? bx + (i % 2 - .5) * bw * .49 : bx, Y = from + (top + B.h - from - rh * rows) / 2 + rh * ((two ? i >> 1 : i) + .5), k = rh * .82; x.fillStyle = '#ffe1e4'; x.beginPath(); x.roundRect(X - cw / 2, Y - k / 2, cw, k, k * .3); x.fill(); const r = k * .24, X0 = X - cw / 2 + r * 2; x.strokeStyle = RED; x.lineWidth = r * .42; x.beginPath(); x.arc(X0, Y, r, 0, TAU); x.moveTo(X0 - r * .68, Y - r * .68); x.lineTo(X0 + r * .68, Y + r * .68); x.stroke(); word(x, b, X + r * 1.5, Y, k * .56, '#9b1c30', cw - r * 6); });
  },
  nosayGot(x, B, Q, face) {
    const n = Q.got.length; if (!n) { this.partyFace(x, face, B.x, B.y, Math.min(B.w, B.h) * .8); return; } const G = this.partyGrid(n, { x: B.x, y: B.y, w: B.w * .94, h: B.h * .94 }); Q.got.forEach((id, i) => { const g = G[i], s = Math.min(g.s, this.U * .3), c = CARDS.find(c => c.id === id); if (c.pic) picture(x, c.pic, g.x, g.y - s * .1, s * .66); word(x, nameOf(id), g.x, g.y + (c.pic ? s * .36 : 0), s * .15, INK, s * .94); });
  },
  nosayResult(x) { const Q = this.nosay_, t = T.party, rows = Q.pts.map((n, i) => ({ i: LEADS[i], n })).sort((a, b) => b.n - a.n), tie = rows[1]?.n === rows[0].n; this.partyResult(x, Q.teams < 2 ? fill(t.together, { n: Q.pts[0] }) : tie ? t.tie : fill(t.win, { a: nameOf(FACES[rows[0].i]) }), rows); },
});
