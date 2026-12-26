// Taraftarı güldür: atkılı, bereli robot taraftara yaylı eldiven, el, krampon, top ve domatesle şaka yapılır; robot hiç üzülmez, her şakaya komik bir söz söyler.
// Kulüp adı ve arma yoktur, yalnızca renkler. Sözler ve renkler sayfanın diline göre fan-lines.js içindedir.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { FOOD, LINES, TEAMS } from './fan-lines.js';
import { drawFood, drawPlay, playSound } from './fan-props.js';
import { Voice } from './voice.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pick = a => a[Math.random() * a.length | 0];
export const pageLang = () => { const l = (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2); return LINES[l] ? l : 'en'; };
export const TOOLS = ['glove', 'spin', 'foot', 'ball', 'tomato', 'food'];
// need: tribünün coşması için gereken neşe. sway: robotun iki yana gidişi, kendi boyuna göre.
export const RULES = { klasik: { need: 12, sway: .16 }, serbest: { need: 12, sway: .05 } };
export const WISH = 5, PARTY = 10;   // robotun istediği şakanın ve coşan tribünün puanı
const FLY = { glove: .16, spin: .14, foot: .16, ball: .34, tomato: .34, food: .36 }, THROWN = new Set(['ball', 'tomato', 'food']), EAT = 1.5, COOL = .38;
GAMES.push({ id: 'fans', icon: 'taraftar', art: ['robot-uzgun', 'robot-merhaba', 'robot-tamam', 'robot-sevinc', 'robot-uyku', 'boks', 'eldiven', 'futbol'], front: true, load: async root => new Voice(`${root}ses/taraftar/${pageLang()}.bin?v=1`), kinds: TEAMS[pageLang()], modes: [{ id: 'klasik', def: { time: 60 }, stars: [25, 80, 160] }, { id: 'serbest', def: { free: true } }] });
SPRITES.push('taraftar');

Object.assign(Game.prototype, {
  // Yerler her karede ekrana göre bulunur. bot: robotun ortası ve boyu (z), sprite'ın 400 birimlik karesi z'ye oturur.
  fansPlace() {
    const { U, W, H } = this, wide = W > H, Q = this.fans_, sway = Math.sin((Q?.clock || 0) * 1.1) * RULES[this.mode.id].sway;
    if (wide) { const z = Math.min(H * .8, W * .48), x = W * .64 + sway * z, r = Math.min(H * .058, W * .05); return { z, x, y: H * .97 - z / 2, drum: { x: W * .4, y: H * .97 - z * .27, r: z * .25 }, tray: TOOLS.map((id, i) => ({ id, x: W * .075, y: H * (.28 + i * .13), r })), bubble: { x: W * .335, y: H * .33, w: W * .3 }, meter: { x: W * .4, y: H * .075, w: W * .22 } }; }
    const trayY = H - U * .3, base = trayY - U * .13, z = Math.min(W * .86, Math.max(U * .45, base - U * .76)), x = W * .57 + sway * z;
    return { z, x, y: base - z / 2, drum: { x: W * .19, y: base - z * .2, r: Math.min(z * .22, W * .17) }, tray: TOOLS.map((id, i) => ({ id, x: W * (.097 + i * .1612), y: trayY, r: U * .067 })), bubble: { x: W * .42, top: U * .465, w: W * .76 }, meter: { x: W * .5, y: U * .42, w: W * .6 } };
  },
  fansSpots() { const P = this.fansPlace(); return [...P.tray, { id: 'head', x: P.x, y: P.y - P.z * .14 }, { id: 'body', x: P.x, y: P.y + P.z * .24 }, { id: 'drum', x: P.drum.x, y: P.drum.y }]; },
  // Noktanın robotun neresine geldiği: baş, gövde, davul ya da boş.
  fansPart(p, pad = 0, P = this.fansPlace()) {
    const u = (p.x - P.x) / P.z, v = (p.y - P.y) / P.z, k = pad / P.z;
    if ((u / (.35 + k)) ** 2 + ((v + .15) / (.31 + k)) ** 2 < 1) return 'head'; if (Math.abs(u) < .27 + k && v > 0 && v < .47 + k) return 'body';
    return dist(p, P.drum) < P.drum.r + pad ? 'drum' : null;
  },
  fansStart() {
    if (this.fans_) return; const team = this.kind || { a: '#ffcb2e', b: '#e5263c', lines: [] };
    this.fans_ = { team, clock: 0, tool: 'glove', own: new Map(), way: new Map(), cool: new Map(), shots: [], splats: [], wish: 'ball', last: null, same: 0, joy: 0, hits: 0, wins: 0, party: 0, re: null, drum: 9, say: null, talk: 0, quiet: 0, asked: 0, next: null, recent: [] }; this.fansSay('idle');
  },
  // Aynı söz arka arkaya gelmez. Boş dururken seçilen renklerin kendi sözleri de karışır.
  // Sesli söz yarıda kesilmez: araya giren şakanın sözü bitince söylenir. Yalnızca boş laf kesilir, bir de tribün coşunca.
  fansSay(key) {
    const Q = this.fans_; if (Q.voice && Q.talk > 0 && Q.key !== 'idle' && key !== 'win') { if (key !== 'idle') Q.next = { key, at: Q.clock }; return; }
    const L = LINES[pageLang()], all = [...key === 'food' ? FOOD[pageLang()].lines : L[key], ...key === 'idle' ? Q.team.lines || [] : []], fresh = all.filter(s => !Q.recent.includes(s)), s = pick(fresh.length ? fresh : all);
    Q.recent = [...Q.recent, s].slice(-4); Q.say = { s, t: 0 }; const voice = this.view?.scene?.say(s, this.sound) || 0; Q.voice = voice > 0; Q.talk = voice || clamp(s.length * .05, .6, 1.7); Q.key = key; Q.next = null; Q.beat = 0; Q.quiet = 0;
  },
  fansWish() { const Q = this.fans_; Q.wish = pick(TOOLS.filter(t => t !== Q.wish && t !== Q.last)); Q.asked = 0; },
  fansTake(h, id) { const Q = this.fans_; if ((Q.own.get(h.id) || Q.tool) !== id) this.say('catch', 1.1); Q.tool = id; Q.own.set(h.id, id); },
  fansTool(h) { return this.fans_.own.get(h.id) || this.fans_.tool; },

  fans(dt, hands) {
    this.stars = this.mode.stars; this.fansStart(); const Q = this.fans_, { U } = this, P = this.fansPlace(); Q.clock += dt; Q.drum += dt; Q.asked += dt; Q.quiet = Q.talk > 0 ? 0 : Q.quiet + dt; if (Q.re) Q.re.t += dt; if (Q.say) Q.say.t += dt;
    for (const s of Q.splats) s.t += dt; Q.splats = Q.splats.filter(s => s.t < 3.2);
    // Robot sözü sesli söyler (voice.js). Ses dosyası inmediyse kodla üretilen "bıdı bıdı" sesi çalar, söz yazıyla okunur.
    if (Q.talk > 0) { Q.talk -= dt; if (Q.talk <= 0 && Q.next && Q.clock - Q.next.at < 2.5) this.fansSay(Q.next.key); else if (!Q.voice && (Q.beat -= dt) <= 0) { Q.beat = rnd(.09, .15); this.say('babble', rnd(.8, 1.45)); } }
    if (Q.party > 0 && (Q.party -= dt) <= 0) { Q.joy = 0; this.fansWish(); }
    if (Q.quiet > 4 && !(Q.party > 0)) this.fansSay('idle');
    const live = new Set(hands.map(h => h.id)); for (const m of [Q.own, Q.way, Q.cool]) for (const k of m.keys()) if (!live.has(k) && k !== 'düğme') m.delete(k);
    for (const h of hands) {
      if (h.lost) continue; const tip = this.touch ? h.c : h.l[8], tray = P.tray.find(b => dist(tip, b) < b.r * 1.15 || dist(h.c, b) < b.r);
      if (this.touch) { if (!h.tap) continue; if (tray) { this.fansTake(h, tray.id); if (!(Q.cool.get('düğme') > Q.clock)) { Q.cool.set('düğme', Q.clock + .22); this.fansShoot(tray.id, tray, { x: P.x, y: P.y + P.z * (tray.id === 'foot' ? .24 : -.14) }); } } else this.fansShoot(this.fansTool(h), { x: h.c.x < P.x ? P.x - P.z * .75 : P.x + P.z * .75, y: h.c.y + U * .25 }, h.c); continue; }
      // Elin hızı son .15 saniyedeki yoldan bulunur: takip noktaları her karede yenilenmez, tek karelik sıçrama yanıltır.
      const way = Q.way.get(h.id) || []; way.push({ x: h.c.x, y: h.c.y, t: Q.clock }); while (way.length > 2 && Q.clock - way[1].t > .15) way.shift(); Q.way.set(h.id, way); const cool = Math.max(0, (Q.cool.get(h.id) || 0) - dt); Q.cool.set(h.id, cool);
      if (tray) { this.fansTake(h, tray.id); Q.cool.set(h.id, .25); continue; } if (cool || way.length < 2) continue;
      const a = way[0], s = Math.max(.05, Q.clock - a.t), v = { x: (h.c.x - a.x) / s, y: (h.c.y - a.y) / s }, speed = Math.hypot(v.x, v.y), tool = this.fansTool(h), part = this.fansPart(h.c, h.hs * .35, P);
      if (part && speed > U * .55) { this.fansHit(tool, h.c, Math.sign(v.x) || 1); Q.cool.set(h.id, COOL); }
      // Top ve domates uzaktan da atılır: el robota doğru hızla savrulunca elden çıkar.
      else if (!part && THROWN.has(tool) && speed > U * 1.5) { const to = { x: P.x - h.c.x, y: P.y - h.c.y }, d = Math.hypot(to.x, to.y) || 1, cos = (v.x * to.x + v.y * to.y) / (speed * d); if (cos > .6) { const k = d / speed, aim = { x: h.c.x + v.x * k, y: h.c.y + v.y * k }; this.fansShoot(tool, h.c, { x: (aim.x + P.x * 2) / 3, y: (aim.y + (P.y - P.z * .05) * 2) / 3 }); Q.cool.set(h.id, .6); } }
    }
    for (const s of Q.shots) { s.t += dt; if (s.t >= FLY[s.tool]) { s.dead = true; this.fansHit(s.tool, s.to, Math.sign(s.to.x - s.from.x) || 1); } } Q.shots = Q.shots.filter(s => !s.dead);
  },
  fansShoot(tool, from, to) { const Q = this.fans_; if (Q.shots.length > 4) return; Q.shots.push({ tool, from: { ...from }, to: { ...to }, t: 0 }); const thrown = THROWN.has(tool); this.say(thrown ? 'launch' : 'whoosh', 1.3); },
  fansHit(tool, at, dir) {
    const Q = this.fans_, P = this.fansPlace(), part = this.fansPart(at, this.U * .02, P), party = Q.party > 0; if (tool === 'tomato' && part) Q.splats.push({ part, u: (at.x - (part === 'drum' ? P.drum.x : P.x)) / P.z, v: (at.y - (part === 'drum' ? P.drum.y : P.y)) / P.z, a: rnd(0, 6), t: 0 }), Q.splats.splice(0, Q.splats.length - 6);
    if (tool === 'food' && part) this.burst(P.x, P.y - P.z * .02, '#f3c377', 14); if (tool === 'tomato') this.burst(at.x, at.y, '#f0352b', 18); if (tool === 'ball') this.bits.push({ ball: true, x: at.x, y: at.y, vx: -dir * this.U * rnd(.5, .9), vy: -this.U * rnd(.5, .8), r: this.U * .05, a: 0, spin: -dir * 9, age: 0, life: 1.1 });
    if (!part) return; if (part === 'drum') { Q.drum = 0; this.say(playSound(pageLang())); if (tool === 'tomato') this.say('splat'); if (!party) this.fansSay('drum'); this.gain(1, P.drum.x, P.drum.y - P.drum.r); this.fansJoy(.5); return; }
    this.say({ glove: 'boing', spin: 'slap', foot: 'kick', ball: 'bonk', tomato: 'splat', food: 'crunch' }[tool]); Q.re = { tool, part, dir, t: 0 }; Q.hits++; if (tool === 'glove' || tool === 'foot') this.burst(at.x, at.y, '#ffcb2e', 12); if (party) return;
    Q.same = tool === Q.last ? Q.same + 1 : 1; Q.last = tool; const wish = tool === Q.wish; if (wish) { this.streak(at.x, at.y); this.say('star'); this.fansWish(); } this.gain(wish ? WISH : 1, at.x, at.y - this.U * .06); this.fansSay(tool);
    this.fansJoy(wish ? 2 : Q.same > 3 ? .25 : 1);
  },
  fansJoy(n) {
    const Q = this.fans_, need = RULES[this.mode.id].need; if (Q.party > 0) return; Q.joy = Math.min(need, Q.joy + n); if (Q.joy < need) return;
    Q.party = 2.8; Q.wins++; Q.re = null; const P = this.fansPlace(); this.gain(PARTY, P.x, P.y - P.z * .3); this.fansSay('win'); this.say('cheer'); for (let i = 0; i < 4; i++) this.confetti();
  },

  // ---- çizim
  fansDraw(x) {
    if (this.over) return; if (!this.fans_) this.fansStart(); const Q = this.fans_, { U, W, H } = this, P = this.fansPlace(), t = this.clock, { a, b } = Q.team, party = Q.party > 0; x.save(); x.lineCap = x.lineJoin = 'round';
    if (this.touch) stands(x, W, H, a, b, t, party ? 1 : Q.joy / RULES[this.mode.id].need * .4);
    if (!drawPlay(x, pageLang(), P.drum.x, P.drum.y, P.drum.r, a, b, Q.drum)) drawDrum(x, P.drum.x, P.drum.y, P.drum.r, a, b, Q.drum); else ring(x, P.drum, Q.drum); for (const s of Q.splats) if (s.part === 'drum') splat(x, P.drum.x + s.u * P.z, P.drum.y + s.v * P.z, P.z * .1, s);
    drawFan(x, P.x, P.y, P.z, { a, b, t, re: Q.re, party, talk: Q.talk > 0, mouth: Q.voice && Q.talk > 0 ? this.view?.scene?.level() || 0 : null, bored: Q.same > 3, splats: Q.splats.filter(s => s.part !== 'drum') });
    for (const s of Q.shots) { const f = clamp(s.t / FLY[s.tool], 0, 1), arc = THROWN.has(s.tool) ? Math.sin(f * Math.PI) * U * .16 : 0, X = s.from.x + (s.to.x - s.from.x) * f, Y = s.from.y + (s.to.y - s.from.y) * f - arc; if (s.tool === 'glove') spring(x, s.from.x, s.from.y, X, Y, U * .03); drawTool(x, s.tool, X, Y, U * (arc ? .075 : .1), s.tool === 'glove' || s.tool === 'foot' ? Math.atan2(s.to.y - s.from.y, s.to.x - s.from.x) + TAU / 4 : f * 7); }
    // Şaka çantası: seçili olan sarı halkalı, robotun istediği zıplar.
    for (const c of P.tray) { const on = Q.tool === c.id, wish = !party && Q.wish === c.id, r = c.r * (1 + (wish ? Math.abs(Math.sin(t * 5)) * .1 : 0)); x.beginPath(); x.arc(c.x, c.y, r, 0, TAU); x.fillStyle = on ? '#ffffff' : '#ffffffd0'; x.fill(); x.lineWidth = r * .2; x.strokeStyle = INK; x.stroke(); x.lineWidth = r * .12; x.strokeStyle = on ? '#ffcb2e' : wish ? '#7dff9b' : '#4fc8ea'; x.stroke(); drawTool(x, c.id, c.x, c.y, r * .74, 0); }
    // Tribünün neşesi: dolunca konfeti yağar.
    const m = P.meter, f = clamp(party ? 1 : Q.joy / RULES[this.mode.id].need, 0, 1), h = U * .036; x.fillStyle = INK; x.beginPath(); x.roundRect(m.x - m.w / 2 - h * .22, m.y - h * .72, m.w + h * .44, h * 1.44, h); x.fill(); x.fillStyle = '#ffffff40'; x.beginPath(); x.roundRect(m.x - m.w / 2, m.y - h / 2, m.w, h, h / 2); x.fill(); if (f > .03) { x.save(); x.beginPath(); x.roundRect(m.x - m.w / 2, m.y - h / 2, Math.max(h, m.w * f), h, h / 2); x.clip(); for (let i = -1; i < m.w / h; i++) { x.fillStyle = i % 2 ? a : b; x.beginPath(); const X = m.x - m.w / 2 + i * h; x.moveTo(X, m.y + h / 2); x.lineTo(X + h * .5, m.y - h / 2); x.lineTo(X + h * 1.55, m.y - h / 2); x.lineTo(X + h * 1.05, m.y + h / 2); x.fill(); } x.restore(); } smile(x, m.x + m.w / 2 + h * .2, m.y, h * 1.05, f);
    // İstenen şaka bir süre yapılmazsa düğmesini ok gösterir.
    const want = !party && Q.asked > 2 && P.tray.find(c => c.id === Q.wish); if (want) arrow(x, want, U, W > H, t);
    this.fansBubble(x, P, Q.say && Q.say.t < 3.4 ? Q.say : null, party ? null : Q.wish); x.restore();
  },
  // Söz bitince balonda yalnızca istenen şaka kalır.
  fansBubble(x, P, say, wish) {
    if (!say && !wish) return; const { s, t } = say || { s: '', t: 1 };
    const { U, W, H } = this, b = P.bubble, k = clamp(t * 7, 0, 1), size = U * .044; x.font = `700 ${size}px ${FONT}`; const inner = b.w * .92, lines = s ? wrap(x, s, inner) : [], icon = wish ? size * 2.5 : 0, w = Math.max(0, ...lines.map(l => x.measureText(l).width), icon * 2) + size * 1.4, h = lines.length * size * 1.18 + size * (s ? 1.1 : .6) + icon, wide = W > H;
    x.save(); x.globalAlpha = say && !wish ? Math.min(1, (3.4 - t) * 4) : 1; x.translate(b.x, b.y ?? b.top + h / 2); x.scale(.6 + .4 * k, .6 + .4 * k); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, size * .7); const p = new Path2D(); if (wide) { p.moveTo(w / 2 - 2, -size * .1); p.lineTo(w / 2 + size * 1.1, size * .9); p.lineTo(w / 2 - 2, size * .95); } else { p.moveTo(size * .6, h / 2 - 2); p.lineTo(size * 1.9, h / 2 + size * .9); p.lineTo(size * 1.9, h / 2 - 2); }
    x.lineWidth = U * .012; x.strokeStyle = INK; x.stroke(); x.stroke(p); x.fillStyle = '#fff'; x.fill(); x.fill(p); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => x.fillText(l, 0, -h / 2 + size * 1.12 + i * size * 1.18));
    if (wish) { const Y = h / 2 - icon * .58; x.fillStyle = '#e4fbe9'; x.beginPath(); x.roundRect(-icon * .95, Y - icon * .46, icon * 1.9, icon * .92, icon * .4); x.fill(); drawTool(x, wish, -icon * .42, Y, icon * .36, 0); x.fillStyle = '#17803a'; x.font = `700 ${size * 1.05}px ${FONT}`; x.fillText('+' + WISH, icon * .42, Y); } x.restore();
  },
  // Kamerada seçilen şaka malzemesi elin üstünde durur.
  fansFront(x, hands) { if (!this.fans_ || this.over) return; for (const t of hands) { const o = this.prev.get(t); if (!o) continue; const id = this.fans_.own.get(this.ids.get(t)) || this.fans_.tool, { l, hs } = t, a = Math.atan2(l[9].y - l[0].y, l[9].x - l[0].x) + TAU / 4; drawTool(x, id, o.c.x, o.c.y, hs * (id === 'glove' || id === 'spin' || id === 'foot' ? .72 : .5), THROWN.has(id) ? 0 : a); } },
});

function wrap(x, s, w) { const by = /\s/.test(s) ? s.split(/(?<=\s)/) : [...s], out = ['']; for (const p of by) { const n = out.at(-1) + p; if (out.at(-1) && x.measureText(n.trimEnd()).width > w) out.push(p); else out[out.length - 1] = n; } return out.map(l => l.trim()); }
// Zıplayan yeşil ok: dik ekranda düğmenin üstünde, yan ekranda sağında.
function arrow(x, c, U, wide, t) { const d = c.r * 1.5 + Math.abs(Math.sin(t * 5)) * U * .03, s = U * .035; x.save(); x.translate(c.x, c.y); if (wide) x.rotate(TAU / 4); x.translate(0, -d); x.beginPath(); x.moveTo(0, 0); x.lineTo(-s, -s * 1.1); x.lineTo(-s * .4, -s * 1.1); x.lineTo(-s * .4, -s * 2.2); x.lineTo(s * .4, -s * 2.2); x.lineTo(s * .4, -s * 1.1); x.lineTo(s, -s * 1.1); x.closePath(); x.lineWidth = s * .42; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#7dff9b'; x.fill(); x.restore(); }
function smile(x, X, Y, r, f) { x.save(); x.translate(X, Y); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = '#ffcb2e'; x.fill(); x.lineWidth = r * .16; x.strokeStyle = INK; x.stroke(); x.fillStyle = INK; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * r * .34, -r * .2, r * .13, 0, TAU); x.fill(); } x.beginPath(); x.arc(0, r * .08, r * .48, .15, Math.PI - .15); if (f > .5) { x.closePath(); x.fill(); } else x.stroke(); x.restore(); }
function spring(x, X, Y, u, v, r) { const d = Math.hypot(u - X, v - Y), n = 9; x.save(); x.translate(X, Y); x.rotate(Math.atan2(v - Y, u - X)); for (const [c, w] of [[INK, .6], ['#c9cfdd', .32]]) { x.strokeStyle = c; x.lineWidth = r * w; x.beginPath(); x.moveTo(0, 0); for (let i = 1; i < n; i++) x.lineTo(d * i / n, i % 2 ? -r : r); x.lineTo(d, 0); x.stroke(); } x.restore(); }
export function tomato(x, r) {
  const g = x.createRadialGradient(-r * .35, -r * .3, r * .1, 0, 0, r * 1.05); g.addColorStop(0, '#ff8a70'); g.addColorStop(.4, '#f0352b'); g.addColorStop(1, '#a8141a'); x.beginPath(); x.ellipse(0, r * .06, r, r * .88, 0, 0, TAU); x.fillStyle = g; x.fill(); x.lineWidth = r * .07; x.strokeStyle = '#6e0c14'; x.stroke();
  x.fillStyle = '#2f9a3f'; x.strokeStyle = '#14602a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, q = r * (i % 2 ? .16 : .56); x.lineTo(Math.cos(a) * q, -r * .66 + Math.sin(a) * q * .5); } x.closePath(); x.fill(); x.stroke(); x.lineWidth = r * .14; x.beginPath(); x.moveTo(0, -r * .68); x.quadraticCurveTo(r * .02, -r * .9, r * .14, -r); x.stroke(); x.fillStyle = '#ffffffc0'; x.beginPath(); x.ellipse(-r * .45, -r * .22, r * .17, r * .1, -.7, 0, TAU); x.fill();
}
export function drawTool(x, id, X, Y, r, a = 0) { x.save(); x.translate(X, Y); x.rotate(a); if (id === 'food') drawFood(x, FOOD[pageLang()].id, r); else if (id === 'tomato') tomato(x, r * .9); else if (id === 'foot') boot(x, r); else { const s = r * 2.5; x.drawImage(sticker({ glove: 'boks', spin: 'eldiven', ball: 'futbol' }[id]), -s / 2, -s / 2, s, s); } x.restore(); }
// Krampon: çizgili çorap ve ayakkabı. Ucu yukarı bakar, tekme atınca vurduğu yöne döner.
function boot(x, r) {
  x.save(); x.rotate(-TAU / 4); x.scale(r / 50, r / 50); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 5; const shoe = new Path2D('M-34 -12 L-2 -12 Q14 4 38 6 Q52 10 50 26 L-36 26 Q-42 6 -34 -12 Z'); x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-34, -52, 32, 44, 5); x.fill(); x.save(); x.clip(); x.fillStyle = '#e5263c'; x.fillRect(-40, -46, 50, 9); x.fillRect(-40, -28, 50, 9); x.restore(); x.stroke();
  x.fillStyle = '#1c1430'; for (const X of [-30, -12, 14, 34]) { x.beginPath(); x.roundRect(X, 24, 9, 13, 3); x.fill(); } const g = x.createLinearGradient(0, -12, 0, 28); g.addColorStop(0, '#5b6cff'); g.addColorStop(1, '#2a2fb0'); x.fillStyle = g; x.fill(shoe); x.stroke(shoe); x.strokeStyle = '#fff'; x.lineWidth = 4; for (const X of [0, 9, 18]) { x.beginPath(); x.moveTo(X - 5, 7); x.lineTo(X + 3, -1); x.stroke(); } x.beginPath(); x.moveTo(-34, 19); x.lineTo(48, 19); x.stroke(); x.restore();
}
function splat(x, X, Y, r, s) {
  const f = clamp(s.t * 9, 0, 1), drip = Math.min(1, s.t / 2), fade = clamp((3.2 - s.t) * 2, 0, 1); x.save(); x.globalAlpha *= fade; x.translate(X, Y); x.scale(f, f); x.fillStyle = '#e0261f';
  for (let i = 0; i < 9; i++) { const a = s.a + i * .7, q = r * (.75 + .35 * Math.sin(i * 2.3 + s.a)); x.beginPath(); x.ellipse(Math.cos(a) * q * .7, Math.sin(a) * q * .7, q * .42, q * .26, a, 0, TAU); x.fill(); } x.beginPath(); x.arc(0, 0, r * .72, 0, TAU); x.fill(); x.lineWidth = r * .22; x.strokeStyle = '#e0261f'; for (const [k, l] of [[-.42, .9], [.1, 1.5], [.5, 1.1]]) { x.beginPath(); x.moveTo(k * r, 0); x.lineTo(k * r, r * (.5 + l * drip)); x.stroke(); }
  x.fillStyle = '#ff7a5c'; x.beginPath(); x.ellipse(-r * .2, -r * .25, r * .26, r * .14, -.5, 0, TAU); x.fill(); x.fillStyle = '#ffe08a'; for (let i = 0; i < 6; i++) { const a = s.a + i * 1.05; x.beginPath(); x.ellipse(Math.cos(a) * r * .42, Math.sin(a) * r * .4, r * .08, r * .05, a, 0, TAU); x.fill(); } x.restore();
}
export function drawDrum(x, X, Y, r, a, b, hit = 9) {
  const k = hit < .5 ? Math.exp(-hit * 9) * Math.cos(hit * 40) * .07 : 0; x.save(); x.translate(X, Y); x.scale(1 + k, 1 - k); x.lineWidth = r * .05; x.strokeStyle = INK;
  for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(0, 0, r, i / 12 * TAU, (i + 1) / 12 * TAU); x.arc(0, 0, r * .74, (i + 1) / 12 * TAU, i / 12 * TAU, true); x.closePath(); x.fillStyle = i % 2 ? a : b; x.fill(); } for (const q of [1, .74]) { x.beginPath(); x.arc(0, 0, r * q, 0, TAU); x.stroke(); }
  const g = x.createRadialGradient(-r * .2, -r * .25, 0, 0, 0, r * .75); g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#efdca6'); x.beginPath(); x.arc(0, 0, r * .72, 0, TAU); x.fillStyle = g; x.fill(); x.fillStyle = a; star5(x, 0, 0, r * .3); x.restore();
  ring(x, { x: X, y: Y, r }, hit);
}
// Vurunca çalgının çevresine yayılan halkalar.
function ring(x, { x: X, y: Y, r }, hit) {
  if (hit < .45) { x.save(); x.globalAlpha *= 1 - hit / .45; x.strokeStyle = '#fff'; x.lineWidth = r * .07; for (const q of [1.1, 1.3]) { x.beginPath(); x.arc(X, Y, r * (q + hit), 0, TAU); x.stroke(); } x.restore(); }
}
function star5(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i / 10 * TAU - TAU / 4; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.fill(); }

// Robotun başı ile gövdesi ayrı kesilir ki baş dönsün, sallansın. Ölçüler maskotun 400 birimlik resmindedir.
const HEADS = { uzgun: [201, 145, 138], merhaba: [232, 145, 140], tamam: [198, 145, 140], uyku: [199, 145, 140] }, parts = {};
function part(name) {
  if (parts[name]) return parts[name]; const s = sprite('robot-' + (name === 'body' ? 'uzgun' : name)); if (!(s.naturalWidth > 1 || s.width > 200)) return s;
  const c = document.createElement('canvas'), y = c.getContext('2d'); c.width = c.height = 400; y.beginPath(); if (name === 'body') y.rect(0, 237, 400, 163); else { const [X, Y, R] = HEADS[name]; y.ellipse(X, Y, R, 100, name === 'uyku' ? -.2 : 0, 0, TAU); } y.clip(); y.drawImage(s, 0, 0, 400, 400); return parts[name] = c;
}
// Çizgili bere, başın ortasına göre. lift: havaya zıplaması, down: gözlerin üstüne inmesi.
function hat(x, a, b, t, lift, down, turn) {
  x.save(); x.translate(0, -lift + down); x.rotate(turn); x.lineWidth = 6; x.strokeStyle = INK; const wag = Math.sin(t * 2.6) * 6; const dome = new Path2D(); dome.moveTo(-104, -44); dome.bezierCurveTo(-112, -128, -52, -150, wag * .5, -152); dome.bezierCurveTo(52, -150, 112, -128, 104, -44); dome.quadraticCurveTo(0, -84, -104, -44); dome.closePath(); x.save(); x.fillStyle = a; x.fill(dome); x.clip(dome);
  x.lineWidth = 17; x.strokeStyle = b; for (const q of [0, 1, 2]) { x.beginPath(); x.moveTo(-130, -72 - q * 34 + 14); x.quadraticCurveTo(0, -112 - q * 34, 130, -72 - q * 34 + 14); x.stroke(); } const g = x.createLinearGradient(-110, 0, 110, 0); g.addColorStop(0, '#ffffff38'); g.addColorStop(.45, '#ffffff00'); g.addColorStop(1, '#1a104050'); x.fillStyle = g; x.fillRect(-130, -170, 260, 150); x.restore(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(dome);
  const rim = new Path2D(); rim.moveTo(-110, -38); rim.quadraticCurveTo(0, -80, 110, -38); for (const [c, w] of [[INK, 34], [b, 23]]) { x.strokeStyle = c; x.lineWidth = w; x.stroke(rim); } x.strokeStyle = '#ffffff50'; x.lineWidth = 4; for (let i = -5; i <= 5; i++) { const X = i * 19, Y = -59 + X * X * .00174; x.beginPath(); x.moveTo(X, Y - 8); x.lineTo(X, Y + 8); x.stroke(); }
  x.translate(wag, -160); for (let i = 0; i < 14; i++) { const q = i / 14 * TAU; x.beginPath(); x.arc(Math.cos(q) * 17, Math.sin(q) * 17, 11, 0, TAU); x.fillStyle = INK; x.fill(); } for (let i = 0; i < 14; i++) { const q = i / 14 * TAU; x.beginPath(); x.arc(Math.cos(q) * 16, Math.sin(q) * 16, 8, 0, TAU); x.fillStyle = i % 2 ? a : b; x.fill(); } x.beginPath(); x.arc(0, 0, 15, 0, TAU); x.fillStyle = b; x.fill(); x.restore();
}
function scarf(x, a, b, t) {
  const tail = (X, w, l, s) => { x.save(); x.translate(X, 262); x.rotate(Math.sin(t * 2.2 + s) * .07 + s * .1); x.beginPath(); x.roundRect(-w / 2, 0, w, l, 5); x.fillStyle = a; x.fill(); x.save(); x.clip(); x.fillStyle = b; for (let i = 0; i < 6; i++) x.fillRect(-w / 2, 14 + i * 28, w, 14); x.restore(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-w / 2 + 4 + i * (w - 8) / 4, l); x.lineTo(-w / 2 + 4 + i * (w - 8) / 4, l + 12); x.strokeStyle = i % 2 ? a : b; x.stroke(); } x.restore(); }; tail(236, 32, 78, -.6);
  const ring = new Path2D(); ring.moveTo(136, 240); ring.quadraticCurveTo(200, 284, 264, 240); x.lineCap = 'round'; for (const [c, w] of [[INK, 40], [a, 30]]) { x.strokeStyle = c; x.lineWidth = w; x.stroke(ring); } x.lineCap = 'butt'; x.setLineDash([14, 14]); x.strokeStyle = b; x.lineWidth = 30; x.stroke(ring); x.setLineDash([]); x.lineCap = 'round';
}
// Taraftar robot. X, Y resmin ortası, z boyu. re: son şaka { tool, part, dir, t }.
export function drawFan(x, X, Y, z, { a, b, t = 0, re = null, party = false, talk = false, mouth = null, bored = false, splats = [] }) {
  const k = z / 400, e = re ? re.t : 99, hop = party ? Math.abs(Math.sin(t * 9)) * 34 : Math.sin(t * 2.4) * 5, D = re?.dir || 1, on = (name, len) => re?.tool === name && e < len; let hx = 0, hy = 0, rot = talk ? Math.sin(t * 17) * (mouth == null ? .035 : .012 + mouth * .035) : Math.sin(t * 1.6) * .03, sx = 1, sy = 1, lift = 0, down = 0, turn = 0, bodyRot = 0, air = 0;
  if (on('glove', 1)) { const q = Math.exp(-e * 4.5) * Math.cos(e * 19); hx = D * 58 * q; rot += D * .32 * q; sx = 1 - Math.abs(q) * .12; lift = Math.sin(Math.min(1, e / .6) * Math.PI) * 95; turn = D * Math.sin(Math.min(1, e / .6) * Math.PI) * .5; bodyRot = D * .07 * q; }
  if (on('spin', 1.1)) { const f = 1 - (1 - e / 1.1) ** 3; sx = Math.cos(f * TAU * 3); if (Math.abs(sx) < .12) sx = .12 * (Math.sign(sx) || 1); rot += Math.sin(f * TAU * 3) * .06; lift = Math.sin(f * Math.PI) * 16; }
  // Tekme: robot yay gibi havaya fırlar, takla atar gibi yatar ve ayağının üstüne iner.
  if (on('foot', .9)) { const q = Math.sin(e / .9 * Math.PI); air = q * 74; bodyRot = D * Math.sin(e / .9 * TAU) * .24; rot += D * .2 * Math.sin(e / .9 * TAU); lift = Math.sin(clamp((e - .1) / .8, 0, 1) * Math.PI) * 60; }
  if (on('ball', 1.1)) { const q = Math.exp(-e * 7) * Math.cos(e * 24); sy = 1 - .22 * q; hy = 22 * q; down = 50 * clamp(e * 10, 0, 1) * clamp((1.1 - e) * 5, 0, 1); }
  // Yiyeceği kapar, lokma lokma yer.
  const eat = on('food', EAT) ? e / EAT : null; if (eat != null) { hy = Math.abs(Math.sin(e * 13)) * 7; rot += Math.sin(e * 6.5) * .05; if (mouth == null) mouth = Math.abs(Math.sin(e * 13)); }
  if (on('tomato', .7)) { const q = Math.exp(-e * 6) * Math.cos(e * 22); hx = D * 20 * q; rot += D * .14 * q; }
  if (re?.part === 'body' && e < .9 && !on('spin', 1.1)) { bodyRot = Math.sin(e * 34) * .09 * Math.exp(-e * 3); rot -= bodyRot; }
  const face = party || eat != null ? 'merhaba' : e < .28 ? 'uzgun' : e < 1.8 ? (re.tool === 'spin' || re.tool === 'ball' ? 'tamam' : 'merhaba') : bored && !talk ? 'uyku' : talk ? 'merhaba' : 'tamam', H = HEADS[face];
  x.save(); x.translate(X, Y - (hop + air) * k); x.scale(k, k); x.translate(-200, -200); x.lineCap = x.lineJoin = 'round';
  x.save(); x.translate(200, 300); x.rotate(bodyRot); x.translate(-200, -300); x.fillStyle = '#241a3c'; x.beginPath(); x.roundRect(168, 205, 64, 50, 12); x.fill();
  if (party) { x.save(); for (const s of [-1, 1]) { x.save(); x.translate(200 + s * 60, 262); x.rotate(s * (-.9 + Math.sin(t * 11 + s) * .35)); flag(x, a, b, s, t); x.restore(); } x.restore(); }
  x.drawImage(part('body'), 0, 0, 400, 400); scarf(x, a, b, t); splats.filter(s => s.part === 'body').forEach(s => splat(x, 200 + s.u * 400, 200 + s.v * 400, 40, s)); x.restore();
  x.translate(200 + hx, 240 + hy); x.rotate(rot); x.scale(sx, sy); x.translate(0, -95); x.drawImage(part(face), -H[0], -H[1], 400, 400); if (mouth != null && MOUTHS[face]) speak(x, MOUTHS[face][0] - H[0], MOUTHS[face][1] - H[1], mouth); splats.filter(s => s.part === 'head').forEach(s => splat(x, s.u * 400, s.v * 400 + 55, 44, s)); if (eat != null && eat < .8) { x.save(); x.translate(MOUTHS[face][0] - H[0] + 8, MOUTHS[face][1] - H[1] + 32 - Math.abs(Math.sin(e * 13)) * 10); x.rotate(-.15); drawFood(x, FOOD[pageLang()].id, 52, eat / .8); x.restore(); } if (face === 'uyku') x.rotate(-.2); hat(x, a, b, t, lift, down, turn); x.restore();
  if (re && e > .35 && e < 1.5 && ['glove', 'spin', 'foot'].includes(re.tool)) for (let i = 0; i < 4; i++) { const q = t * 5 + i * TAU / 4; x.save(); x.globalAlpha *= clamp((1.5 - e) * 3, 0, 1); x.fillStyle = '#ffe14d'; x.strokeStyle = INK; x.lineWidth = 3 * k; star5(x, X + Math.cos(q) * 150 * k, Y - (175 + hop) * k + Math.sin(q) * 34 * k, 17 * k); x.stroke(); x.restore(); }
}
// Konuşan ağız: resimdeki sabit ağzın üstü ekran rengiyle kapanır, yerine sese göre açılan ağız çizilir.
const MOUTHS = { merhaba: [216, 191], tamam: [177, 191], uzgun: [196, 214] };
function speak(x, X, Y, k) {
  x.save(); x.translate(X, Y); x.fillStyle = '#0d0524'; x.beginPath(); x.ellipse(0, 0, 32, 25, 0, 0, TAU); x.fill(); const w = 21 - k * 3, h = 5 + k * 30, m = new Path2D(); m.moveTo(-w, -h * .45); m.quadraticCurveTo(0, -h * .62, w, -h * .45); m.bezierCurveTo(w, h * .75, -w, h * .75, -w, -h * .45); m.closePath();
  x.fillStyle = '#35d6f0'; x.shadowColor = '#35d6f0'; x.shadowBlur = 10; x.fill(m); x.shadowBlur = 0; x.clip(m); x.fillStyle = '#ff7fa0'; x.beginPath(); x.ellipse(0, h * .5, w * .62, h * .3, 0, 0, TAU); x.fill(); x.restore();
}
function flag(x, a, b, s, t) { x.lineWidth = 11; x.strokeStyle = INK; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -185); x.stroke(); x.lineWidth = 6; x.strokeStyle = '#d9b27a'; x.stroke(); for (const [c, q] of [[a, 0], [b, 1]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, -185 + q * 34); for (let i = 0; i <= 8; i++) x.lineTo(s * i * 12, -185 + q * 34 + Math.sin(i * .8 - t * 12) * 6); for (let i = 8; i >= 0; i--) x.lineTo(s * i * 12, -151 + q * 34 + Math.sin(i * .8 - t * 12) * 6); x.fill(); } }
// Tribün: kamerasız oynarken arkada seçilen renklerle dalgalanır. joy arttıkça seyirci daha çok zıplar.
export function stands(x, W, H, a, b, t = 0, joy = 0) {
  const g = x.createLinearGradient(0, 0, 0, H * .7); g.addColorStop(0, '#2b6fd6'); g.addColorStop(1, '#8fdcff'); x.fillStyle = g; x.fillRect(0, 0, W, H); const U = Math.min(W, H), s = U * .062;
  x.fillStyle = '#26356e'; x.fillRect(0, H * .2, W, H * .55); for (let r = 0; r < 7; r++) for (let i = -1; i < W / s + 1; i++) { const n = (i * 7 + r * 13) % 5, X = i * s + (r % 2) * s / 2, Y = H * .22 + r * H * .077 - Math.max(0, Math.sin(t * 5 + i * .45 + r)) * s * (.12 + joy * .6); x.fillStyle = (i + r) % 2 ? a : b; x.beginPath(); x.roundRect(X - s * .36, Y + s * .2, s * .72, s * .95, s * .28); x.fill(); x.fillStyle = ['#ffd9b8', '#c98f63', '#f2c39a', '#8a5a3a', '#ffe3c9'][(n + 5) % 5]; x.beginPath(); x.arc(X, Y, s * .27, 0, TAU); x.fill(); }
  x.fillStyle = '#10183c70'; x.fillRect(0, H * .2, W, H * .55); x.fillStyle = '#f4f6ff'; x.fillRect(0, H * .72, W, H * .035); for (let i = 0; i * U * .24 < W; i++) { x.fillStyle = i % 2 ? '#43b04e' : '#4fc05a'; x.fillRect(i * U * .24, H * .755, U * .24 + 1, H * .25); }
}
