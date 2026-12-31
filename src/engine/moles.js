// Köstebek: altı delikten çıkanlara vurulur. Köstebeğin canı yanmaz, yalnızca başı döner ve yuvasına iner.
// Klasik: 45 saniye, kirpi puan götürür. Sakin: küçükler için yavaş, kirpi yok. Usta: kask, saat ve köstebek şöleni. Sayı: tabelalara küçükten büyüğe vurulur.
import { T } from '../i18n/oyun.js';
import { Game, sprite } from './games.js';
const TAU = Math.PI * 2, INK = '#1c1430', TIPS = [4, 8, 12, 16, 20], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
// wait: yeni köstebeğin arası, life: dışarıda kalma süresi, hard: kaç saniyede bir kat hızlanır, least: en kısa süre. clocks ve party: saatlerin ve şölenin zamanı.
export const RULES = {
  klasik: { wait: [.5, .9], life: [1.1, 1.6], hard: 35, least: .75, bad: .2, gold: .1 },
  usta: { wait: [.45, .8], life: [1.2, 1.7], hard: 40, least: .8, bad: .18, gold: .1, helmet: .25, clocks: [9, 21, 33], party: [15, 36, 52] },
  sakin: { wait: [.8, 1.2], life: [2.8, 3.6], hard: Infinity, least: 2, bad: 0, gold: .15 },
  sayi: { numbers: true },
};
export const PARTY = 4, BONUS = 5;   // şölenin süresi ve saatin eklediği süre, saniye
// Turlar uzar, sonra sayılar büyür: önce 1'den başlar, sonra ardışık, en sonda aralıklı.
export function numbersFor(round) {
  const n = Math.min(6, 3 + (round >> 1)); if (round < 4) return Array.from({ length: n }, (_, i) => i + 1);
  if (round < 7) { const from = 2 + (Math.random() * 9 | 0); return Array.from({ length: n }, (_, i) => from + i); }
  const s = new Set(); while (s.size < n) s.add(1 + (Math.random() * (round < 10 ? 20 : 50) | 0)); return [...s].sort((a, b) => a - b);
}

Object.assign(Game.prototype, {
  moleRules() { return RULES[this.mode?.id] || RULES.klasik; },
  moleStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('mole', null, null, this.touch)));
    return { holes: Array.from({ length: 6 }, (_, i) => ({ i, up: 0, life: 0, stun: 0 })), hidden: new Set(), clocks: 0, party: 0, until: 0, round: 0, list: null, idle: 0, hats: [], seen: new Map() };
  },
  // Yerler her karede ekrana göre bulunur: telefon dönünce köstebekler kaybolmaz.
  holes() {
    const { U, W, H } = this, wide = W > H, c = wide ? 3 : 2, S = this.mole_ ||= this.moleStart();
    S.holes.forEach((a, i) => { a.x = W * (wide ? [.2, .5, .8] : [.27, .73])[i % c]; a.y = H * (wide ? [.5, .8] : [.36, .55, .74])[i / c | 0]; a.r = U * .12; }); return S.holes;
  },
  moleRise(a, kind, life) { Object.assign(a, { kind, bad: kind === 'kirpi', gold: kind === 'altin', helmet: kind === 'kask', n: null, life, born: this.clock, stun: 0 }); },
  moleSpawn(R, hard) {
    const S = this.mole_, party = this.t < S.until, free = S.holes.filter(a => !a.life && !a.stun && a.up < .05); if (!free.length) return; const a = free[Math.random() * free.length | 0], q = Math.random();
    let kind = q < R.bad ? 'kirpi' : q < R.bad + .8 * R.gold ? 'altin' : R.helmet && q > 1 - R.helmet ? 'kask' : 'kostebek'; if (party && kind === 'kirpi') kind = 'kostebek';
    if (R.clocks && this.t > R.clocks[S.clocks]) { S.clocks++; kind = 'saat'; }
    this.moleRise(a, kind, party ? 1.1 : Math.max(R.least, rnd(...R.life) / hard) + (kind === 'saat' ? .8 : 0));
  },
  moleDeal() {
    const S = this.mole_, v = numbersFor(S.round), at = mixed([0, 1, 2, 3, 4, 5]); S.list = v; S.at = 0; S.idle = 0; S.wait = null;
    v.forEach((n, k) => { this.moleRise(S.holes[at[k]], 'kostebek', Infinity); S.holes[at[k]].n = n; }); this.say('pop');
  },
  // Köstebek alanı başın ortasındadır: parmak başın tepesine de değse vuruş sayılır.
  moleSpot(a) { return { x: a.x, y: a.y - a.r * .75, r: a.r * (this.touch ? 1.15 : 1) }; },
  moleHits(dt, hands, A) {
    const S = this.mole_, hits = [], calm = this.mode?.id === 'sakin', v = dt * this.U;
    for (const h of hands) {
      // Kaybolup geri gelen elin atladığı yol vuruş değildir.
      const back = S.hidden.has(h.id); if (h.lost) S.hidden.add(h.id); else S.hidden.delete(h.id); if (h.lost || back) continue;
      if (this.touch) { if (!h.tap) continue; const q = h.l[8], a = A.map(a => [Math.hypot(q.x - this.moleSpot(a).x, q.y - this.moleSpot(a).y), a]).sort((p, q) => p[0] - q[0])[0]; if (a[0] < this.moleSpot(a[1]).r) hits.push(a[1]); continue; }
      for (const a of A) {
        const c = this.moleSpot(a), key = h.id + '/' + a.i, was = S.seen.get(key), near = was && this.clock - was.last < .12 + dt; let on = false, cross = false, down = false, struck = false;
        TIPS.forEach(k => { const p = h.p[k], q = h.l[k], vy = (q.y - p.y) / v, vx = Math.abs(q.x - p.x) / v, isIn = Math.hypot(q.x - c.x, q.y - c.y) < c.r; on ||= isIn; cross ||= segD(c, p, q) < c.r; down ||= isIn && vy > .9; struck ||= k === 8 && isIn && vy > .5 && vy > vx; });
        const from = near ? was.from : this.clock, again = down && near && !was.down; if (on) S.seen.set(key, { from, last: this.clock, down }); if (h.fresh) continue;
        // Kirpiye ve tabelalara yalnızca yukarıdan inen işaret parmağı vurur; yandan geçen el saymaz. Sayının üstünde beklemek de seçer.
        const careful = a.bad || a.n != null, rest = on && this.clock - Math.max(from, a.born ?? 0) > (calm ? .12 : .4);
        if (careful ? struck && (!near || again) || a.n != null && rest && from > a.born : cross && !near || again || calm && rest) hits.push(a);
      }
    }
    return hits;
  },
  moleBonk(a, n, c = '#c98a52') { const y = a.y - a.r * .9; a.life = 0; a.stun = .4; this.gain(n, a.x, y - a.r * .6); this.burst(a.x, y, c, 18); },
  mole(dt, hands) {
    const A = this.holes(), S = this.mole_, R = this.moleRules(), hard = 1 + this.t / R.hard, { U, W, H } = this; this.stars = this.mode?.stars || this.stars; this.next -= dt;
    if (R.numbers) {
      if (!S.list || S.wait != null && (S.wait -= dt) <= 0 && A.every(a => a.up < .05)) this.moleDeal(); S.idle += dt;
    } else {
      if (R.party && this.t > R.party[S.party]) { S.party++; S.until = this.t + PARTY; this.next = 0; this.banner = { t: T.moleParty, at: this.clock }; this.say('cheer'); }
      if (this.next <= 0) { this.next = this.t < S.until ? .2 : rnd(...R.wait) / hard; this.moleSpawn(R, hard); }
    }
    for (const a of A) { a.stun = Math.max(0, a.stun - dt); if (a.life > 0) a.life = Math.max(0, a.life - dt); a.up += ((a.life > 0 || a.stun > .12 ? 1 : 0) - a.up) * (1 - Math.exp(-dt * 14)); a.no = Math.max(0, (a.no || 0) - dt); a.cool = Math.max(0, (a.cool || 0) - dt); }
    for (const p of S.hats) { p.age += dt; p.vy += U * 2.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt; } S.hats = S.hats.filter(p => p.y < H + U * .2);
    for (const a of this.moleHits(dt, hands, A)) {
      if (!(a.life > 0) || a.up < .35 || a.cool) continue; const y = a.y - a.r * .9;
      if (a.n != null) {
        if (a.n !== S.list[S.at]) { if (a.no) continue; a.no = .6; S.idle = 0; this.series = 0; this.gain(-1, a.x, y - a.r * .6); this.say('miss'); continue; }
        S.at++; S.idle = 0; this.moleBonk(a, 1); this.streak(a.x, y); this.say('bonk'); if (S.at < S.list.length) continue;
        S.round++; S.wait = .7; this.gain(3, W / 2, H * .3); this.confetti(); this.say('level'); continue;
      }
      if (a.bad) { a.life = 0; this.gain(-3, a.x, y); this.series = 0; this.flash = 1; this.shake = .3; this.say('miss'); continue; }
      if (a.kind === 'saat') { a.life = 0; const more = Math.min(BONUS, this.def.time - this.left); this.left += more; this.pops.push({ t: '+' + Math.round(more) + ' s', x: a.x, y, age: -.3, c: '#7dffea' }); this.burst(a.x, y, '#7dffea', 26, 1.2); this.say('star'); continue; }
      if (a.helmet) { a.helmet = false; a.cool = .22; a.life = Math.max(a.life, 1.1); S.hats.push({ x: a.x, y: y - a.r * .6, vx: rnd(-.5, .5) * U, vy: -U * .9, a: 0, spin: rnd(-9, 9), r: a.r, age: 0 }); this.gain(1, a.x, y - a.r * .6); this.say('bonk', 1.4); continue; }
      this.moleBonk(a, a.gold ? 5 : a.kind === 'kask' ? 2 : 1, a.gold ? '#ffcb2e' : '#c98a52'); this.streak(a.x, y); this.say(a.gold ? 'star' : 'bonk');
    }
  },
  moleHat(x, X, Y, r, a = 0) {
    x.save(); x.translate(X, Y); x.rotate(a); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = r * .06; x.fillStyle = '#ffcb2e'; x.beginPath(); x.moveTo(-r * .7, 0); x.bezierCurveTo(-r * .72, -r * .82, r * .72, -r * .82, r * .7, 0); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#fff3b8'; x.beginPath(); x.ellipse(-r * .32, -r * .34, r * .1, r * .17, .5, 0, TAU); x.fill(); x.fillStyle = '#ff8a14'; x.beginPath(); x.roundRect(-r * .11, -r * .68, r * .22, r * .66, r * .08); x.fill(); x.stroke(); x.fillStyle = '#ffb21a'; x.beginPath(); x.roundRect(-r * .84, -r * .07, r * 1.68, r * .18, r * .09); x.fill(); x.stroke(); x.restore();
  },
  // Üç boyutlu bahçe (mole3d.js); açılmazsa aşağıdaki düz çizim sürer.
  moleScene(x, scene, A, S, hint) {
    const { W, H, U, clock } = this, dt = clock - (S.drawn ?? clock); S.drawn = clock; scene.seat(A, W, H, U, !this.touch);
    const mood = this.flash > .1 ? 'oops' : this.t < S.until || A.some(a => a.stun > 0) || S.wait > 0 ? 'joy' : ''; x.drawImage(scene.render({ holes: A, hats: S.hats, hint, mood, t: clock, dt }), 0, 0, W, H);
  },
  moleDraw(x) {
    const { clock } = this, A = this.holes(), S = this.mole_, hint = S.list && S.idle > 5 ? S.list[S.at] : null;
    const scene = this.view?.scene?.moles ? this.view.scene : null; if (scene) return this.moleScene(x, scene, A, S, hint);
    for (const a of A) {
      const { r } = a, q = r * 1.12 * 2.5; x.drawImage(sprite('çukur'), a.x - q / 2, a.y - q / 2, q, q); if (a.up <= .03) continue;
      const s = r * 2.1, top = a.y + r * .15 - s * .92 * a.up, hit = a.stun > 0, sq = hit ? Math.sin(a.stun / .4 * Math.PI) * .16 : 0, dx = a.no ? Math.sin(a.no * 40) * r * .1 : 0, name = a.bad ? 'kirpi' : a.gold ? 'altınköstebek' : a.kind === 'saat' ? 'saat' : 'köstebek';
      x.save(); x.beginPath(); x.rect(a.x - r * 1.6, a.y - r * 3, r * 3.2, r * 3); x.ellipse(a.x, a.y, r * .9, r * .34, 0, 0, Math.PI); x.clip(); x.translate(a.x + dx, top + s); x.scale(1 + sq * .6, 1 - sq);
      if (a.n != null && a.n === hint) { x.fillStyle = '#ffcb2e'; x.globalAlpha = .55 + .3 * Math.sin(clock * 7); x.beginPath(); x.arc(0, -s * .55, s * .56, 0, TAU); x.fill(); x.globalAlpha = 1; }
      if (a.kind === 'saat') { x.fillStyle = '#7dffea70'; x.beginPath(); x.arc(0, -s * .58, s * .46, 0, TAU); x.fill(); x.drawImage(sprite(name), -s * .42, -s, s * .84, s * .84); } else x.drawImage(sprite(name), -s / 2, -s, s, s);
      if (a.helmet) this.moleHat(x, 0, -s * .8, r);
      if (a.n != null) { const w = s * .62, h = s * .36, Y = -s * .5; x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = r * .07; x.beginPath(); x.roundRect(-w / 2, Y, w, h, r * .12); x.fill(); x.stroke(); x.fillStyle = INK; x.font = `800 ${h * .86}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a.n, 0, Y + h * .55); }
      x.restore();
      // Başı dönen köstebeğin çevresinde yıldızlar döner.
      if (hit) for (let k = 0; k < 3; k++) { const t = clock * 9 + k * TAU / 3, z = r * .42; x.drawImage(sprite('yıldız'), a.x + Math.cos(t) * r * .8 - z / 2, top + r * .05 + Math.sin(t) * r * .22 - z / 2, z, z); }
    }
    for (const p of S.hats) this.moleHat(x, p.x, p.y, p.r, p.a);
  },
});
