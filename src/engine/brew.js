// Merak Kazanı: iki şeyi robotun kazanına at, karışsın, yeni bir şey çıksın. Çıkan da yeniden karışır: su ve güneşten bulut, buluttan yağmur, yağmurdan gökkuşağı.
// Olmayan karışım bir odun yakar; daha önce denenen ikili odun yakmaz. Robotun istediği şeyi bulmak iki puandır. Sahne brew3d.js'tedir; açılamazsa düz çizim sürer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './hogs.js';   // bekleme halkası
import { boardText } from './checkers.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik, "Arial Rounded MT Bold", sans-serif', HOLD = .75, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
export const STIR = 1.15, SHOW = 2.3, PUFF = 1.5, FLY = .34;
// Sıra dil dosyalarındaki brewNames ile aynıdır: kimlik, resim, tarifler.
const LIST = `su kz-su|toprak kz-toprak|gunes kz-gunes|ruzgar kz-ruzgar|tohum kz-tohum toprak+ruzgar|camur kz-camur su+toprak|bulut kz-bulut su+gunes|yagmur kz-yagmur bulut+su bulut+bulut|gokkusagi kz-gokkusagi yagmur+gunes|filiz y-filiz tohum+toprak tohum+su tohum+yagmur tohum+camur|cicek y-aycicegi filiz+gunes|agac kz-agac filiz+su filiz+yagmur filiz+toprak|elma elma agac+cicek agac+gunes|kelebek y-kelebek cicek+gokkusagi|bahce kz-bahce cicek+cicek cicek+toprak|ari h-ari bahce+cicek bahce+gunes|kurbaga h-kurbaga camur+yagmur camur+su|tugla kz-tugla camur+gunes|deniz kz-deniz su+su yagmur+yagmur|dag kz-dag toprak+toprak|orman kz-orman agac+agac|kar kz-kar bulut+dag|kardanadam kz-kardanadam kar+kar|buz buz kar+su|ada kz-ada deniz+toprak deniz+dag|yosun h-yosun deniz+tohum deniz+filiz|balik h-balik deniz+yosun|ucurtma kz-ucurtma ruzgar+gokkusagi|ev kz-ev tugla+tugla agac+tugla|semsiye c-semsiye yagmur+ev|tekne gemi agac+deniz|firtina kz-firtina ruzgar+ruzgar yagmur+ruzgar|kum kz-kum toprak+gunes tas+ruzgar|cam kz-cam kum+gunes|kale kz-kale kum+su kum+deniz|bal kz-bal ari+cicek|kus h-kus orman+ruzgar agac+ruzgar|yumurta y-tavuk-yumurta kus+agac kus+kus|civciv y-civciv yumurta+gunes|ayi h-ayi orman+bal|simsek kz-simsek firtina+bulut|ampul ampul simsek+cam|tas kz-tas dag+ruzgar dag+dag|demir kz-demir tas+gunes|pil pil simsek+demir|disli disli demir+demir|degirmen kz-degirmen disli+ruzgar|saat saat disli+disli|dondurma kz-dondurma kar+elma kar+bal|robot robot-merhaba pil+disli`.split('|').map(s => s.split(' '));
export const ITEMS = LIST.map(s => s[0]), PICS = Object.fromEntries(LIST.map(s => [s[0], s[1]]));
const pair = (a, b) => [a, b].sort().join('+');
export const RECIPES = Object.fromEntries(LIST.flatMap(([id, , ...r]) => r.map(s => [pair(...s.split('+')), id])));
// Geri dönen karışımlar: erir, yağar, buharlaşır. Yeni bir şey çıkarmaz ama odun da yakmaz.
for (const [s, id] of [['kar+gunes', 'su'], ['buz+gunes', 'su'], ['kardanadam+gunes', 'su'], ['deniz+gunes', 'bulut'], ['deniz+bulut', 'yagmur']]) RECIPES[pair(...s.split('+'))] = id;
const upto = id => ITEMS.slice(0, ITEMS.indexOf(id) + 1), less = (l, ...no) => l.filter(k => !no.includes(k));
// base: baştaki şeyler, set: bu sürümde bulunabilenler, logs: odun, hint: kaç saniye sonra ipucu, both: ipucu iki şeyi de gösterir.
export const RULES = { kolay: { base: ['su', 'toprak', 'gunes', 'tohum'], set: less(upto('kurbaga'), 'ruzgar'), hint: 7, both: true, stars: [8, 15, 21] }, orta: { base: ['su', 'toprak', 'gunes', 'ruzgar'], set: upto('tekne'), logs: 14, hint: 16, both: true, stars: [14, 28, 44] }, zor: { base: ['su', 'toprak', 'gunes', 'ruzgar'], set: ITEMS, logs: 16, hint: 30, stars: [20, 45, 75] }, iki: { base: ['su', 'toprak', 'gunes', 'ruzgar'], set: upto('tekne'), logs: 14, hint: 20, both: true, stars: [4, 8, 12] } };
GAMES.push({ id: 'brew', icon: 'kazan', art: [...Object.values(PICS), 'robot-sevinc', 'robot-uzgun'], behind: true, load: root => import('./brew3d.js').then(m => m.open(root)), modes: Object.keys(RULES).map(id => ({ id, stars: RULES[id].stars })) });
SPRITES.push('kazan');

// ---- kurallar
export const brewMix = (a, b, L) => { const r = RECIPES[pair(a, b)]; return r && L.set.includes(r) ? r : null; };
// Eldekilerle hemen bulunabilecek yeni şeyler ve tarifleri.
export const within = (have, L) => { const out = {}; have.forEach((a, i) => { for (let j = i; j < have.length; j++) { const r = brewMix(a, have[j], L); if (r && !have.includes(r)) (out[r] ||= []).push([a, have[j]]); } }); return out; };
// Bu şeyden artık yeni bir şey çıkmaz.
export const spent = (k, have, L) => !Object.entries(RECIPES).some(([s, r]) => s.split('+').includes(k) && L.set.includes(r) && !have.includes(r) && s.split('+').every(o => L.set.includes(o)));

Object.assign(Game.prototype, {
  brewStart(rnd = Math.random) { const L = RULES[this.mode?.id] || RULES.kolay; this.brew_ = { L, rnd, have: [...L.base], tried: new Set(), pot: [], page: 0, phase: 'sec', pt: 0, t: 0, idle: 0, logs: L.logs ?? Infinity, turn: 0, wins: [0, 0], wish: null, out: null, over: null, stay: null, dwell: 0, press: false, pad: null, word: -1, no: 9, new_: 0 }; this.brewSort(); this.brewWish(); },
  brewDuo() { return this.mode?.id === 'iki'; },
  // İşi bitenler rafın sonuna geçer.
  brewSort() { const Q = this.brew_; Q.done = new Set(Q.have.filter(k => spent(k, Q.have, Q.L))); Q.row = [...Q.have.filter(k => !Q.done.has(k)), ...Q.have.filter(k => Q.done.has(k))]; },
  brewWish() { const Q = this.brew_, can = Object.keys(within(Q.have, Q.L)).sort((a, b) => ITEMS.indexOf(a) - ITEMS.indexOf(b)); if (!can.includes(Q.wish)) Q.wish = can.length ? can[Q.rnd() * Math.min(3, can.length) | 0] : null; },
  brewName(k) { return T.brewNames.split('|')[ITEMS.indexOf(k)]; },
  brewPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5; if (wide) { const c = W * .083, h = H * .188; return { wide, cols: 6, rows: 3, shelf: { x: W * .03, y: H * .30, c, h }, z: Math.min(c, h) * .9, pot: { x: W * .665, y: H * .715, r: Math.min(W * .068, H * .118) }, out: { x: W * .645, y: H * .405, r: H * .115 }, man: { x: W * .865, y: H * .845, h: H * .39 }, wish: { x: W * .775, y: H * .425, r: Math.min(W * .05, H * .085) }, text: { x: W * .32, y: H * .09, z: H * .055, w: W * .38, lines: 2 }, logs: { x: W * .665, y: H * .935, z: H * .05 } }; }
    const top = U * (slim ? .54 : .5), end = H - U * (slim ? .27 : .23), A = end - top, y = top + A * .395, c = W * .188, h = (end - y) / 4; return { wide, cols: 5, rows: 4, shelf: { x: W * .03, y, c, h }, z: Math.min(c, h) * .9, pot: { x: W * .34, y: top + A * .245, r: Math.min(W * .13, A * .07) }, out: { x: W * .34, y: top + A * .075, r: A * .07 }, man: { x: W * .80, y: top + A * .355, h: A * .25 }, wish: { x: W * .61, y: top + A * .085, r: Math.min(W * .095, A * .055) }, text: { x: W * .5, y: U * (slim ? .485 : .46), z: U * .05, w: W * .94, lines: 1 }, logs: { x: W * .57, y: top + A * .335, z: U * .05 } };
  },
  // Rafın gözleri: sığmazsa son iki göz sayfa oklarıdır.
  brewPages(P = this.brewPlace()) { const n = this.brew_.row.length, all = P.cols * P.rows, cap = n > all ? all - 2 : all; return { cap, n: Math.ceil(n / cap) }; },
  brewCell(i, P) { const S = P.shelf; return { x: S.x + (i % P.cols + .5) * S.c, y: S.y + ((i / P.cols | 0) + .5) * S.h }; },
  brewSpots() {
    const Q = this.brew_; if (!Q || Q.phase !== 'sec') return []; const P = this.brewPlace(), { cap, n } = this.brewPages(P), r = Math.min(P.shelf.c, P.shelf.h) * .52, out = Q.row.slice(Q.page * cap, (Q.page + 1) * cap).map((k, i) => ({ ...this.brewCell(i, P), id: k, r })); if (n > 1) out.push({ ...this.brewCell(cap, P), id: '<', r }, { ...this.brewCell(cap + 1, P), id: '>', r }); if (Q.pot.length) out.push({ x: P.pot.x, y: P.pot.y - P.pot.r * .5, id: 'pot', r: P.pot.r * 1.3 }); return out;
  },
  brewOver(p) { let best = null, d = 1; for (const s of this.brewSpots()) { const k = Math.hypot(s.x - p.x, s.y - p.y) / s.r; if (k < d) { d = k; best = s.id; } } return best; },
  brewSay(i) { const Q = this.brew_; Q.word = i; Q.no = 0; },
  brew(dt, hands) {
    this.stars = this.mode?.stars; if (!this.brew_) this.brewStart(); const Q = this.brew_; Q.t += dt; Q.no += dt; Q.pt += dt; Q.new_ += dt; for (const p of Q.pot) p.t += dt; if (!hands.some(h => !h.lost)) Q.press = false; if (this.ending > 0 || this.over) return; const { cap, n } = this.brewPages(); Q.page = clamp(Q.page, 0, n - 1);
    if (Q.phase === 'kar') { if (Q.pt > STIR) this.brewJudge(); return; }
    if (Q.phase === 'son') { if (Q.pt > 2.8) this.finish(); return; }
    if (Q.phase !== 'sec') { if (Q.phase === 'oldu' && !Q.put && Q.pt > SHOW - .5) { Q.put = true; if (Q.new) this.brewSort(); Q.page = Q.row.indexOf(Q.out) / this.brewPages().cap | 0; this.say('whoosh', 1.2); } if (Q.pt > (Q.phase === 'oldu' ? SHOW : PUFF)) this.brewNext(); return; }
    Q.idle += dt; this.brewKeys(Q); if (Q.phase !== 'sec') return; const h = hands.find(h => !h.lost), tip = h?.l[8], at = tip ? this.brewOver(tip) : null;
    if (this.touch) { Q.over = at; if (!tip) Q.press = false; else if (!Q.press) { Q.press = true; Q.pad = null; if (at) this.brewDo(at); } return; }
    // Kamerada aynı yer, parmak oradan ayrılmadan ikinci kez seçilmez.
    if (at !== Q.stay) Q.stay = null; if (at !== Q.over) { Q.over = at; Q.dwell = 0; } if (!at || Q.stay === at) return; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.stay = at; this.brewDo(at); }
  },
  brewDo(id) {
    const Q = this.brew_, P = this.brewPlace(), { n } = this.brewPages(P); if (id === '<' || id === '>') { Q.page = (Q.page + (id === '>' ? 1 : n - 1)) % n; this.say('tick', 1.1); return; }
    if (id === 'pot') { Q.pot.pop(); this.say('tick', .8); return; } const s = this.brewSpots().find(s => s.id === id); if (!s) return; Q.pot.push({ k: id, t: 0, x: s.x, y: s.y }); this.say('pop', .9 + Q.pot.length * .2); if (Q.pot.length < 2) return; Object.assign(Q, { phase: 'kar', pt: 0, over: null, pad: null, no: 9 }); this.say('whoosh', .8);
  },
  brewJudge() {
    const Q = this.brew_, { L } = Q, [a, b] = Q.pot.map(p => p.k), key = pair(a, b), r = brewMix(a, b, L), P = this.brewPlace(), duo = this.brewDuo(); Q.pt = 0; Q.last = [a, b]; Q.put = false; Q.out = r; Q.new = !!r && !Q.have.includes(r); Q.got = Q.new && r === Q.wish; Q.free = !Q.new && (!!r || Q.tried.has(key)); Q.tried.add(key);
    if (!r) { Q.phase = 'puf'; if (!Q.free) Q.logs--; this.brewSay(Q.free ? 3 : 2); this.say('bonk', .6); return; }
    Q.phase = 'oldu'; if (!Q.new) { this.say('tick', .9); return; } Q.have.push(r); Q.new_ = 0; Q.idle = 0; if (duo) { Q.wins[Q.turn]++; this.score = Math.max(...Q.wins); } else this.gain(Q.got ? 2 : 1, P.out.x, P.out.y - P.out.r); this.burst(P.out.x, P.out.y, '#ffe14d', Q.got ? 22 : 12); if (Q.got) this.confetti(); this.say(Q.got ? 'level' : 'star', 1);
  },
  brewNext() {
    const Q = this.brew_, turn = this.brewDuo() && !Q.free; Q.pot = []; Q.out = null; Q.stay = Q.over = null; Q.pt = 0; Q.word = -1; if (Q.have.length === Q.L.set.length) { Q.phase = 'son'; Q.end = 5; this.confetti(); this.say('level'); return; } if (Q.logs <= 0) { Q.phase = 'son'; Q.end = 6; this.say('miss', .7); return; } Q.phase = 'sec'; if (turn) Q.turn = 1 - Q.turn; this.brewWish();
  },
  // Klavye: oklar en yakın göze gider, boşluk ya da Enter seçer.
  brewKeys(Q) {
    const l = this.brewPad; if (!l?.length) return; this.brewPad = null; for (const a of l) { if (Q.phase !== 'sec') return; const S = this.brewSpots(), me = S.find(s => s.id === Q.pad); if (!me) { Q.pad = S[0].id; continue; } if (!Array.isArray(a)) { this.brewDo(Q.pad); continue; }
      let best = null, d = 1e9; for (const s of S) { const x = s.x - me.x, y = s.y - me.y, f = x * a[0] + y * a[1], o = Math.abs(x * a[1]) + Math.abs(y * a[0]); if (s === me || f < 4 || o > f * 2.5) continue; if (f + o * 1.6 < d) { d = f + o * 1.6; best = s; } } if (best) { Q.pad = best.id; this.say('tick', 1.1); } }
  },
  // İpucu: robotun istediğine giden şeyler parlar. Kazanda başka bir şey varsa onunla çıkabilecek bir eş aranır.
  brewHint() {
    const Q = this.brew_; if (Q.phase !== 'sec' || Q.idle < Q.L.hint) return []; const can = within(Q.have, Q.L), held = Q.pot[0]?.k, all = [...(can[Q.wish] || []), ...Object.values(can).flat()]; if (held) { const m = all.find(r => r.includes(held)); return m ? [m[0] === held ? m[1] : m[0]] : ['pot']; } const r = all[0]; return r ? Q.L.both && Q.idle > Q.L.hint * 1.5 ? r : [r[0]] : [];
  },
  brewWord() {
    const Q = this.brew_, w = T.brewWords, N = k => this.brewName(k), p = Q.pot[0]; if (Q.phase === 'kar') return `${N(Q.pot[0].k)} + ${N(Q.pot[1].k)} = ?`; if (Q.phase === 'son') return w[Q.end]; if (Q.phase === 'oldu') return Q.got && Q.pt > 1.5 ? w[4] : `${N(Q.last[0])} + ${N(Q.last[1])} = ${N(Q.out)}`; if (Q.phase === 'puf') return w[Q.word];
    if (p) return `${N(p.k)} + ?`; if (this.brewHint().length) return w[9]; if (this.brewDuo()) return w[7 + Q.turn]; if (Q.have.length > Q.L.base.length && Q.wish) return w[10].replace('{c}', N(Q.wish)); return w[this.touch ? 1 : 0];
  },
  // Kazana giren, içinden çıkan şeyler: düz çizim de üç boyutlu sahne de bunların altında ya da üstünde durur.
  brewFlying(P) {
    const Q = this.brew_, out = [], z = P.z, lip = P.pot.y - P.pot.r * .55; Q.pot.forEach((p, i) => { const u = ease(p.t / FLY), side = (i ? 1 : -1) * P.pot.r * .55, top = P.pot.y - P.pot.r * 1.75, sink = Q.phase === 'kar' ? ease((Q.pt - .3 - i * .08) / .3) : 0, gone = Q.phase === 'oldu' || sink >= 1; if (gone) return; if (Q.phase === 'puf') { const v = clamp(Q.pt / .5, 0, 1); out.push({ k: p.k, x: P.pot.x + side * (1 + v * 2.2), y: lip - Math.sin(v * Math.PI * .8) * P.pot.r * 1.9, z: z * .8, a: 1 - ease((Q.pt - .7) / .5), turn: (i ? 1 : -1) * v * .6 }); return; }
      out.push({ k: p.k, x: mix(p.x, P.pot.x + side, u), y: mix(mix(p.y, top, u) - Math.sin(u * Math.PI) * z * .5 + (u >= 1 ? Math.sin(Q.t * 3) * z * .04 : 0), lip, sink), z: z * (1 - sink * .55), a: 1 - Math.max(0, sink - .7) * 3, turn: sink * (i ? 1 : -1) }); });
    if (Q.phase === 'oldu') { const u = clamp(Q.pt / .4, 0, 1), v = Q.put ? ease((Q.pt - SHOW + .5) / .45) : 0, { cap } = this.brewPages(P), c = this.brewCell(Q.row.indexOf(Q.out) % cap, P), pop = 1 + .25 * Math.sin(Math.min(1, u) * Math.PI); out.push({ k: Q.out, x: mix(mix(P.pot.x, P.out.x, ease(u)), c.x, v), y: mix(mix(lip, P.out.y, ease(u)), c.y, v), z: mix(P.out.r * 2 * ease(u) * pop, z, v), a: 1, big: Q.new && v === 0 }); } return out;
  },

  // ---- çizim
  brewDraw(x) {
    const Q = this.brew_; if (!Q || this.over) return; const { W, H, U } = this, P = this.brewPlace(), t = this.clock, cam = !this.touch, hint = this.brewHint(), on = Q.phase === 'sec' ? Q.over ?? Q.pad : null, { cap, n } = this.brewPages(P), scene = this.view?.scene?.hearth ? this.view.scene : null; x.save(); x.lineCap = x.lineJoin = 'round'; this.handsBehind?.(x);
    if (scene) { const now = performance.now(); x.drawImage(scene.render({ Q, P, W, H, cam, t, dt: Math.min(.1, (now - (this.brewLast || now)) / 1000) }), 0, 0, W, H); this.brewLast = now; } else this.brewFlat(x, P, cam, t);
    const pic = (k, X, Y, z, a = 1, turn = 0) => { x.save(); x.globalAlpha *= clamp(a, 0, 1); x.translate(X, Y); x.rotate(turn); x.drawImage(sticker(PICS[k]), -z / 2, -z / 2, z, z); x.restore(); }, glow = (X, Y, r) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, '#fff6b8e0'); g.addColorStop(.5, '#ffe14d70'); g.addColorStop(1, '#ffe14d00'); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
    // Raf: kullanılabilenler parlak, işi bitenler soluktur.
    Q.row.slice(Q.page * cap, (Q.page + 1) * cap).forEach((k, i) => { const c = this.brewCell(i, P), sel = on === k, tip = hint.includes(k); if (Q.phase === 'oldu' && Q.out === k && (Q.put || Q.new)) return; if (tip) glow(c.x, c.y, P.z * (.72 + .1 * Math.sin(t * 6))); x.beginPath(); x.ellipse(c.x, c.y + P.z * .46, P.z * .36, P.z * .07, 0, 0, TAU); x.fillStyle = '#1c143055'; x.fill(); pic(k, c.x, c.y - (sel ? P.z * .05 : 0), P.z * (sel ? 1.12 : tip ? 1 + .06 * Math.sin(t * 6) : 1), Q.done.has(k) ? .5 : 1); });
    if (n > 1) [['<', cap], ['>', cap + 1]].forEach(([id, i]) => { const c = this.brewCell(i, P), r = P.z * .36, s = id === '<' ? -1 : 1, tip = hint.some(k => k !== 'pot' && Q.row.indexOf(k) / cap > -1 && (Q.row.indexOf(k) / cap | 0) !== Q.page); if (tip) glow(c.x, c.y, r * 2); x.beginPath(); x.arc(c.x, c.y, r * (on === id ? 1.12 : 1), 0, TAU); x.fillStyle = '#ffb52e'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .13; x.stroke(); x.beginPath(); x.moveTo(c.x - s * r * .22, c.y - r * .42); x.lineTo(c.x + s * r * .3, c.y); x.lineTo(c.x - s * r * .22, c.y + r * .42); x.strokeStyle = INK; x.lineWidth = r * .2; x.stroke(); });
    for (const s of this.brewSpots()) if (s.id === on && s.id !== '<' && s.id !== '>') { x.beginPath(); x.arc(s.x, s.y, s.r, 0, TAU); x.strokeStyle = INK; x.lineWidth = U * .014; x.stroke(); x.strokeStyle = '#ffe14d'; x.lineWidth = U * .008; x.stroke(); }
    // Robotun isteği
    if (Q.wish && Q.phase !== 'son') { const b = P.wish, r = b.r * (Q.got && Q.phase === 'oldu' ? 1 + .08 * Math.sin(t * 12) : 1), dx = P.man.x - b.x, dy = P.man.y - P.man.h * .8 - b.y, d = Math.hypot(dx, dy) || 1; x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = r * .07; for (const [k, z] of [[1.28, .15], [1.02, .24]]) { x.beginPath(); x.arc(b.x + dx / d * r * k, b.y + dy / d * r * k, r * z, 0, TAU); x.fill(); x.stroke(); } x.beginPath(); x.arc(b.x, b.y, r, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(b.x, b.y, r * .88, 0, TAU); x.fillStyle = '#9fdcf5'; x.fill(); pic(Q.wish, b.x, b.y, r * 1.6); }
    // Uçanlar; yeni bulunan büyük çıkar ve arkasında ışıklar döner.
    for (const o of this.brewFlying(P)) { if (o.big) { x.save(); x.translate(o.x, o.y); x.rotate(t * .5); for (let i = 0; i < 10; i++) { x.rotate(TAU / 10); x.beginPath(); x.moveTo(0, 0); x.lineTo(-o.z * .12, -o.z * .74); x.lineTo(o.z * .12, -o.z * .74); x.closePath(); x.fillStyle = '#ffe98a90'; x.fill(); } x.restore(); glow(o.x, o.y, o.z * .7); } pic(o.k, o.x, o.y, o.z, o.a, o.turn); }
    if (cam && on && Q.dwell > .05 && Q.dwell < 1) { const s = this.brewSpots().find(s => s.id === on); if (s) this.hogsArc(x, s, s.r * 1.02, Q.dwell, s.r); }
    // Kalan odun ve kaç şey bulundu; iki kişide oyuncuların puanı
    const D = P.logs, z = D.z, tag = (s, X, Y, c, k = 1) => { x.font = `800 ${z * .8 * k}px ${FONT}`; const b = (x.measureText(s).width || z) + z * .9, h = z * 1.35 * k; x.beginPath(); x.roundRect(X - b / 2, Y - h / 2, b, h, h / 2); x.fillStyle = c; x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(s, X, Y + h * .04); return b; };
    if (this.brewDuo()) [0, 1].forEach(w => tag(String(Q.wins[w]), D.x + (w ? 1 : -1) * z * 1.3, D.y, w ? '#2f5fe0' : '#d9660a', Q.turn === w ? 1.15 : .85)); else if (Q.logs < 99) { const low = Q.logs <= 3, b = tag(`      ${Math.max(0, Q.logs)}`, D.x, D.y, low ? '#c22a3c' : '#1c1430c0', low ? 1 + .05 * Math.sin(t * 7) : 1); x.save(); x.translate(D.x - b / 2 + z * .72, D.y); x.rotate(-.35); for (const [o, c] of [[.17, '#8a5527'], [-.17, '#b0713a']]) { x.beginPath(); x.roundRect(-z * .36, o * z - z * .15, z * .72, z * .3, z * .12); x.fillStyle = c; x.fill(); x.beginPath(); x.ellipse(z * .3, o * z, z * .08, z * .14, 0, 0, TAU); x.fillStyle = '#f0cf9a'; x.fill(); } x.restore(); }
    boardText(x, this.brewWord(), P.text, Q.phase === 'oldu' && Q.new ? '#ffe14d' : Q.phase === 'puf' ? '#ffd0d6' : '#fff'); x.restore();
  },
  brewFlat(x, P, cam, t) {
    const Q = this.brew_, { W, H } = this, S = P.shelf; if (!cam) { x.fillStyle = '#f3ddb8'; x.fillRect(0, 0, W, H); } x.fillStyle = cam ? '#6b402690' : '#6b4026'; x.beginPath(); x.roundRect(S.x - P.z * .12, S.y - P.z * .06, S.c * P.cols + P.z * .24, S.h * P.rows + P.z * .14, P.z * .14); x.fill(); for (let r = 1; r <= P.rows; r++) { x.fillStyle = '#b0713a'; x.fillRect(S.x - P.z * .06, S.y + r * S.h - P.z * .09, S.c * P.cols + P.z * .12, P.z * .1); }
    drawKettle(x, P.pot.x, P.pot.y, P.pot.r, Q.phase === 'kar' ? t * 9 : t); const m = P.man, s = Q.phase === 'oldu' && Q.new || Q.end === 5 ? 'robot-sevinc' : Q.phase === 'puf' || Q.end === 6 ? 'robot-uzgun' : 'robot-merhaba'; x.drawImage(sticker(s), m.x - m.h / 2, m.y - m.h, m.h, m.h);
  },
  brewFront(x, hands) { const { U } = this; x.save(); for (const { l, lost } of hands) if (!lost) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .02, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Düz kazan: kartta ve sahne açılamayınca.
export function drawKettle(x, X, Y, r, t = 0) {
  x.save(); x.translate(X, Y); x.scale(r / 50, r / 50); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 4; for (const [dx, h, c] of [[-26, 24, '#ff7a1f'], [0, 32, '#ffc21f'], [26, 22, '#ff7a1f']]) { x.beginPath(); x.moveTo(dx - 15, 66); x.quadraticCurveTo(dx - 12, 50, dx + Math.sin(t * 5 + dx) * 4, 66 - h); x.quadraticCurveTo(dx + 14, 50, dx + 15, 66); x.closePath(); x.fillStyle = c; x.fill(); } x.beginPath(); x.moveTo(-48, -24); x.bezierCurveTo(-74, 20, -44, 54, 0, 54); x.bezierCurveTo(44, 54, 74, 20, 48, -24); x.closePath(); x.fillStyle = '#c8703a'; x.fill(); x.stroke(); x.beginPath(); x.ellipse(0, -24, 54, 17, 0, 0, TAU); x.fillStyle = '#e99a5e'; x.fill(); x.stroke(); x.beginPath(); x.ellipse(0, -23, 44, 12, 0, 0, TAU); x.fillStyle = '#6fe0c8'; x.fill(); x.stroke(); x.fillStyle = '#d6fff4'; for (let i = 0; i < 4; i++) { const a = t * 1.3 + i * 1.7; x.beginPath(); x.ellipse(Math.cos(a) * 28, -23 + Math.sin(a) * 6, 4.5, 3, 0, 0, TAU); x.fill(); } x.beginPath(); x.ellipse(-34, 8, 5, 15, .3, 0, TAU); x.fillStyle = '#ffffff70'; x.fill(); x.restore();
}
