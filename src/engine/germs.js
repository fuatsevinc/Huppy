// Mikrop avı: gerçekçi bir elin kirli yerleri mercekle araştırılır, mikroplar bulunur; sonra el köpükle ovalanır, su kiri götürür.
// Üç aşama aynı ele gittikçe yaklaşır: avuç, tırnaklar, parmak izi. Mercek sapından tutulur; kameraya yaklaştıkça büyür ve daha çok büyütür.
// Yerler el düzlemindedir: birim avuç boyu, y parmak uçlarına doğru artar. Üç boyutlu sahne germs3d.js içindedir, burada yalnızca kurallar ve yazılar var.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { EL, STEP } from './el-data.js';
import { wrapText } from './facts.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]), ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a), 0, 1));
// n: aşamadaki mikrop, lens: merceğin boyu, need: aşama aşama merceğin en az ne kadar yaklaşması gerektiği, walk: gezinme hızı.
export const RULES = { kolay: { n: 3, lens: .165, need: [0, 1.1, 1.2], walk: 0 }, orta: { n: 4, lens: .15, need: [1.05, 1.25, 1.4], walk: 0 }, zor: { n: 5, lens: .135, need: [1.2, 1.4, 1.6], walk: .25 } };
export const HOLD = .6, FULL = .95, NEAR = 1.8, FAR = .65;
const HINT = 9, LATE = 5, KINDS = ['#7be04a', '#c06bff', '#ff7a59', '#35c9d6'];

const onMask = (d, x, y) => { const i = Math.floor((x - d.win[0]) / STEP), j = Math.floor((d.win[3] - y) / STEP), n = j * d.w + i; return i >= 0 && j >= 0 && i < d.w && j < d.h && (parseInt(d.mask[n >> 2], 16) >> 3 - n % 4 & 1) === 1; };
// Aşamalar. span: her ekranda görünen bölüm (x0, x1, alt, üst), zoom: merceğin büyütmesi, gap: köpük noktalarının arası.
export const STAGES = [['avuc', [-.86, .66, -.24, 1.85], 1.95, .115], ['tirnak', [-.38, .62, .87, 1.87], 2.4, .085], ['iz', [-.19, .07, 1.45, 1.835], 3.1, .03]].map(([id, span, zoom, gap]) => {
  const d = EL[id], cells = [], on = (x, y, pay = 0) => pay ? [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => onMask(d, x + a * pay, y + b * pay)) : onMask(d, x, y);
  for (let y = span[3], k = 0; y > span[2] + gap * .4; y -= gap * .87, k++) for (let x = span[0] + (k % 2) * gap / 2; x < span[1]; x += gap) if (on(x, y)) cells.push([x, y]);
  return { id, win: d.win, span, zoom, gap, on, cells, spots: d.spots.map(([x, y, r]) => { while (!on(x, y, .015) && y > span[2]) y -= .01; return [x, y, r]; }).filter(([x, y]) => y > span[2] + gap && x > span[0] && x < span[1]) };   // parmak arasındaki yer derinin üstüne iner
});
export const ROUNDS = STAGES.length;
GAMES.push({ id: 'germs', icon: 'mikrop', art: ['robot-merhaba', 'robot-sevinc', 'robot-dusun'], behind: true, load: root => import('./germs3d.js').then(m => m.open(root, STAGES)), modes: Object.entries({ kolay: [14, 20, 25], orta: [18, 26, 32], zor: [22, 32, 38] }).map(([id, stars]) => ({ id, stars })) });
SPRITES.push('mikrop');

Object.assign(Game.prototype, {
  germsStage() { return STAGES[this.germs_?.k ?? 0]; },
  // Parmaklar her ekranda yukarı bakar, kol alttan girer. Uzun ekranda kart üstte, ötekilerde soldadır.
  germsPlace() {
    const { U, W, H } = this, [x0, x1, y0, y1] = this.germsStage().span, low = EL[this.germsStage().id].win[2] + .02, wide = W >= H, slim = H > W * 1.5, flip = this.germs_?.flip ? -1 : 1;
    // Yan tutulan telefonda sağ üst köşe düğmelerin ve sürüm adınındır: el sola kayar, yazı düğmelerin solunda iki satır olur.
    const px = W / (globalThis.innerWidth || W), phone = wide && Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, off = phone ? 196 * px : 0, edge = W - 200 * px, line = Math.min(W * .7, edge - W * .1);
    const side = slim ? 0 : W * (wide ? .25 : .23), top = wide ? H * .17 : slim ? U * .83 : U * .52, room = W - side - off, s = Math.min((H - top) / (y1 - y0), room * .97 / (x1 - x0)), X = side + room / 2 - (x0 + x1) / 2 * s * flip, Y = Math.max(top, H - (y1 - low) * s) + y1 * s;
    return { slim, s, flip, X, Y, at: (u, v) => ({ x: X + u * s * flip, y: Y - v * s }), back: (x, y) => [(x - X) / s * flip, (Y - y) / s], mid: { x: side + room / 2, y: (top + H) / 2 },
      card: slim ? { x: W * .04, y: U * .615, w: W * .92, h: U * .185 } : { x: W * .025, y: wide ? H * .3 : top + U * .02, w: side - W * .035, h: wide ? H * .56 : U * .44 },
      text: phone ? { x: (76 * px + W - 304 * px) / 2, y: 27 * px, z: 17 * px, w: W - 380 * px, h: 42 * px } : wide ? { x: Math.min(W / 2, edge - line / 2), y: H * .115, z: H * .05, w: line } : { x: W / 2, y: U * (slim ? .56 : .465), z: U * .047, w: W * .92 }, dots: phone ? { x: W - 98 * px, y: 136 * px } : { x: W / 2, y: wide ? H * .05 : U * (slim ? .46 : .4) } };
  },
  germsDeal() {
    const o = this.germs_, r = RULES[this.mode.id], k = (o?.k ?? -1) + 1, S = STAGES[k], kinds = mixed([0, 1, 2, 3]), spots = [];
    // Yerler seyrek seçilir: önce en uzaktakiler, yer kalmazsa ötekiler.
    for (const gap of [3.4, 2.4, 0]) for (const p of mixed(S.spots)) if (spots.length < r.n && !spots.includes(p) && spots.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > p[2] * gap)) spots.push(p);
    this.germs_ = { k, flip: o ? o.flip : Math.random() < .5, skin: o ? o.skin : Math.random() * 4 | 0, facts: o?.facts || mixed(T.germsFacts.map((_, i) => i)), done: o?.done || [], lens: o?.lens || null, base: o?.base || null, wish: o?.wish || 1, phase: 'find', t: 0, idle: 0, hint: false, close: 0,
      bugs: spots.map(([x, y, z], i) => ({ x, y, x0: x, y0: y, r: z, kind: kinds[i % 4], a: rnd(0, TAU), held: 0, found: false, age: 0 })), foam: S.cells.map(() => 0) };
  },
  germsPart() { const f = this.germs_.foam; return f.filter(v => v >= 1).length / f.length; },
  // Merceğin bu aşamada en az ne kadar yakın olması gerektiği. İpucu çıkınca her uzaklık yeter; mikrobu öyle uzaktan bulan çocuk aşamanın sonuna kadar beklemeden devam eder.
  germsNeed() { return this.germs_.hint || this.germs_.easy ? 0 : RULES[this.mode.id].need[this.germs_.k]; },

  // Elin kameraya uzaklığı: elin görünen boyu, oyuncunun kendi başlangıç boyuna oranlanır. Sınırı aşınca başlangıç da kayar, geri dönüş hemen işler.
  germsNear(h, dt) {
    const Q = this.germs_, l = h.l, d = (a, b) => Math.hypot(l[a].x - l[b].x, l[a].y - l[b].y, (l[a].z || 0) - (l[b].z || 0)), full = Math.max(d(0, 5), d(0, 9), d(0, 17), d(5, 17) * 1.35), size = full > 1 ? (full + h.hs) / 2 : h.hs, b = Q.base ||= { size, t: 0 };
    if (b.t < .5) { b.t += dt; b.size += (size - b.size) * Math.min(1, dt / b.t); } const G = 1.5, k = (size / b.size) ** G; if (k > NEAR) b.size = size / NEAR ** (1 / G); if (k < FAR) b.size = size / FAR ** (1 / G); return clamp(k, FAR, NEAR);
  },
  // Mercek: sapı avuçta durur, camı elin gösterdiği yöne uzanır. Ekran kenarında sap döner, köşede el sapın üstüne kayar; cam her yere yetişir.
  germsLens(h, dt) {
    const { U, W, H } = this, Q = this.germs_, l = h.l, u = (a, b) => { const x = a.x - b.x, y = a.y - b.y, d = Math.hypot(x, y); return d > 1 ? [x / d, y / d] : [0, 0]; }, pinch = { x: (l[4].x + l[8].x) / 2, y: (l[4].y + l[8].y) / 2 }, g = { x: (l[4].x + l[5].x + l[8].x) / 3, y: (l[4].y + l[5].y + l[8].y) / 3 };
    const [ax, ay] = u(l[5], l[17]), [bx, by] = u(pinch, l[0]); let dx = ax + bx * .6, dy = ay + by * .6; const n = Math.hypot(dx, dy); if (n < .15) { dx = -.64; dy = -.77; } else { dx /= n; dy /= n; }
    if (dy > .15) { dy = .15; dx = Math.sign(dx || -1) * .99; }   // cam aşağı sarkmaz, yanlış tanınan elde de yerinde kalır
    const edge = dx < 0 ? step(.7, .93, g.x / W) : step(.7, .93, 1 - g.x / W), low = step(.62, .88, g.y / H); dx *= 1 - edge; dy = dy * (1 - low * .85) - edge * .5 * (1 - low); const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    const k = this.touch ? Q.wish : this.germsNear(h, dt); let reach = 1.85 - 1.15 * edge * low;
    // Kamerada bilek görüntüden çıkamaz, el alt kenara inemez. El inebileceği yere yaklaştıkça cam yana, sonra aşağı döner; alttaki mikroplara da yetişir.
    if (!this.touch) { const floor = Math.max(H * .4, H - (Math.max(...l.map(p => p.y)) - g.y)), hang = step(floor - U * .24, floor - U * .03, g.y), R = U * RULES[this.mode.id].lens * (Q.lens?.k || k), side = 1.85 * (1 - edge) * (Math.sign(dx) || -1), x = dx * reach + (side * .8 - dx * reach) * hang, y = dy * reach + (clamp((H * .93 - floor) / R, -.2, 2.2) - dy * reach) * hang, z = Math.hypot(x, y); if (z > .05) { dx = x / z; dy = y / z; } reach = Math.max(.5, z); }
    const L = Q.lens ||= { gx: g.x, gy: g.y, dx, dy, k, vx: 0, vy: 0, turn: 0, tip: 0, show: 0, reach: 1.85 }; if (L.show <= 0) Object.assign(L, { gx: g.x, gy: g.y, dx, dy, k });
    // Titreme süzülür: yavaşta çok, hızlıda az.
    const far = Math.hypot(g.x - L.gx, g.y - L.gy), f = this.touch ? 1 : 1 - Math.exp(-dt * (9 + far / U * 160)), q = 1 - Math.exp(-dt * 10), ox = L.gx, oy = L.gy; L.gx += (g.x - L.gx) * f; L.gy += (g.y - L.gy) * f; L.dx += (dx - L.dx) * q; L.dy += (dy - L.dy) * q; const z = Math.hypot(L.dx, L.dy) || 1; L.dx /= z; L.dy /= z;
    // Hareketin hızı ve elin dönüşü camı üç boyutta eğer.
    const roll = Math.hypot(l[5].x - l[17].x, l[5].y - l[17].y) > 1 ? clamp(((l[5].z || 0) - (l[17].z || 0)) / Math.hypot(l[5].x - l[17].x, l[5].y - l[17].y), -1, 1) * .35 : 0, e = 1 - Math.exp(-dt * 6); L.turn += (clamp((L.gx - ox) / U / Math.max(dt, .001) * .45, -.55, .55) + roll - L.turn) * e; L.tip += (clamp((L.gy - oy) / U / Math.max(dt, .001) * .45, -.55, .55) - L.tip) * e;
    L.reach += (reach - L.reach) * q; this.germsGlass(L, k, dt); L.show = Math.min(1, L.show + dt * 5); return L;
  },
  // Camın boyu ve yeri. Kamerasız oyunda parmak kalkınca da işler: + düğmesi masada duran merceği büyütür.
  germsGlass(L, k, dt) { L.k += (k - L.k) * (1 - Math.exp(-dt * 8)); L.R = this.U * RULES[this.mode.id].lens * L.k; L.x = L.gx + L.dx * L.R * L.reach; L.y = L.gy + L.dy * L.R * L.reach; },
  // Kamerasız: iki parmakla açma, fare tekerleği, + ve − tuşları ya da ekrandaki iki düğme merceği yaklaştırıp uzaklaştırır.
  germsPads() { const { U, W, H } = this, r = U * .06, wide = W >= H, slim = H > W * 1.5, y = wide ? H * .205 : U * (slim ? .45 : .36); return wide ? [{ s: -1, x: W * .125 - r * 1.25, y, r }, { s: 1, x: W * .125 + r * 1.25, y, r }] : [{ s: -1, x: W - r * 4, y, r }, { s: 1, x: W - r * 1.5, y, r }]; },
  germsTouch(pts, held, wheel, dt, enter) {
    const Q = this.germs_; if (!Q || Q.phase !== 'find') return pts; let go = 0; const pads = this.germsPads(), on = p => pads.find(b => Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.15);
    const rest = pts.filter(p => { const b = p.pad ||= p.on && (p.hit || p.pad) ? on(p) : null; if (!p.on) p.pad = null; if (b) go += b.s; return !b && !(p.mouse && on(p)); }); if (held.has('+') || held.has('=')) go++; if (held.has('-') || held.has('_')) go--;
    const down = rest.filter(p => p.on); if (down.length > 1) { const d = Math.hypot(down[0].x - down[1].x, down[0].y - down[1].y); if (Q.span) Q.wish *= (d || 1) / Q.span; Q.span = d || 1; } else Q.span = 0;
    if (enter) { Q.wish += (NEAR - Q.wish) * Math.min(1, dt * 3); Q.lift = true; } else if (Q.lift) { Q.wish += (1 - Q.wish) * Math.min(1, dt * 3); if (Math.abs(Q.wish - 1) < .02) Q.lift = false; }
    Q.wish = clamp(Q.wish * Math.exp(go * dt * 1.1 - wheel * .0012), FAR, NEAR); if (go || wheel) Q.lift = false; Q.pad = go; return down.length > 1 ? [down[0]] : rest;
  },

  // Merceği tutan el uzun süre durur, öteki el gezinirse mercek ona geçer: masada duran el oyunu kilitlemez.
  germsHolder(live, dt) {
    const Q = this.germs_, L = Q.lens, seen = Q.seen ||= new Map(), at = h => h.l[5]; for (const id of seen.keys()) if (!live.some(h => h.id === id)) seen.delete(id);
    for (const h of live) { const p = at(h), o = seen.get(h.id); if (!o) seen.set(h.id, { x: p.x, y: p.y, still: 0, go: 0 }); else { const d = Math.hypot(p.x - o.x, p.y - o.y); if (d > this.U * .06) { o.x = p.x; o.y = p.y; o.still = 0; o.go++; } else if ((o.still += dt) > 1.5) o.go = 0; } }
    if (!L) return [...live].sort((a, b) => at(a).y - at(b).y)[0]; const h = [...live].sort((a, b) => Math.hypot(at(a).x - L.gx, at(a).y - L.gy) - Math.hypot(at(b).x - L.gx, at(b).y - L.gy))[0]; if (this.touch || !h || seen.get(h.id).still < 2) return h;
    const other = live.find(o => o !== h && seen.get(o.id).go > 3); if (!other) return h; Q.lens = null; Q.base = null; return other;
  },
  germs(dt, hands) {
    this.stars = this.mode.stars; if (!this.germs_) this.germsDeal(); const Q = this.germs_, P = this.germsPlace(), S = STAGES[Q.k], r = RULES[this.mode.id], live = hands.filter(h => !h.lost); Q.t += dt; Q.idle += dt; Q.close = Math.max(0, Q.close - dt); for (const b of Q.bugs) b.age += dt;
    if (Q.phase === 'find') {
      // Tek mercek vardır, onu tutan el başka el görününce değişmez; yalnızca uzun süre durursa öteki ele geçer.
      const h = this.germsHolder(live, dt), L = h ? this.germsLens(h, dt) : Q.lens; if (!h && L) { if (this.touch) this.germsGlass(L, Q.wish, dt); else L.show = Math.max(0, L.show - dt * 2.5); }
      const need = this.germsNeed();
      for (const b of Q.bugs) {
        if (b.found) continue; if (r.walk) { b.a += rnd(-3, 3) * dt; const x = b.x + Math.cos(b.a) * r.walk * b.r * dt, y = b.y + Math.sin(b.a) * r.walk * b.r * dt; if (Math.hypot(x - b.x0, y - b.y0) < b.r * .6 && S.on(x, y)) { b.x = x; b.y = y; } else b.a += Math.PI * rnd(.6, 1.4); }
        const p = P.at(b.x, b.y), over = !!h && Math.hypot(L.x - p.x, L.y - p.y) < L.R * .55; if (over && L.k < need) Q.close = .5; b.held = over && L.k >= need ? b.held + dt : Math.max(0, b.held - dt * 2);
        if (b.held >= HOLD) { b.found = true; b.age = 0; if (L.k < r.need[Q.k]) Q.easy = true; this.gain(Q.hint || Q.easy ? 1 : 2, p.x, p.y); this.burst(p.x, p.y, KINDS[b.kind], 10); this.say('pop'); Q.idle = 0; Q.hint = false; }
      }
      if (Q.idle > HINT) Q.hint = true; if (Q.bugs.every(b => b.found)) Object.assign(Q, { phase: 'wash', t: -.5, idle: 0 }); return;
    }
    if (Q.lens) Q.lens.show = Math.max(0, Q.lens.show - dt * 3);
    if (Q.phase === 'wash') {
      if (Q.t < 0) return; const brush = this.U * .115 * (1 + clamp((Q.idle - LATE) * .2, 0, 1.5));   // uzun süre yeni yer köpüklenmezse fırça büyür, köşede kalan yer oyunu durdurmaz
      Q.tips = live.flatMap(h => this.touch ? [h.l[8], h.l[12], h.c] : [0, 5, 8, 12, 16, 17, 20].map(i => h.l[i])).filter(Boolean).map(p => ({ x: p.x, y: p.y })); let fresh = 0; S.cells.forEach(([u, v], i) => { if (Q.foam[i] >= 1) return; const p = P.at(u, v); if (Q.tips.some(q => Math.hypot(q.x - p.x, q.y - p.y) < brush)) { Q.foam[i] += dt * 9; if (Q.foam[i] >= 1) fresh++; } }); if (fresh) { Q.idle = 0; Q.suds = (Q.suds || 0) + fresh; if (Q.suds > 9) { Q.suds = 0; this.chime(this.germsPart() * 12 | 0, .35); } }
      if (this.germsPart() >= FULL) { const n = Q.t < 12 ? 3 : Q.t < 25 ? 2 : 1, p = P.mid; Object.assign(Q, { phase: 'rinse', t: 0, n }); Q.done[Q.k] = n; this.say('splash'); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); else this.series = 0; this.gain(n, p.x, p.y); } return;
    }
    if (Q.phase === 'rinse' && Q.t > 2) { Object.assign(Q, { phase: 'clean', t: 0 }); this.say('star'); this.confetti(); }
    if (Q.phase === 'clean' && Q.t > 3.6) { if (Q.k >= ROUNDS - 1) this.finish(); else this.germsDeal(); }
  },
  germsWord() { const Q = this.germs_; return T.germsWords[Q.phase === 'find' ? Q.close > 0 ? 4 : 0 : { wash: 1, rinse: 2, clean: 3 }[Q.phase]]; },
  // Suyun indiği yer, el ölçüsünde. Üstü temizdir.
  germsLine() { const Q = this.germs_, [, , a, b] = this.germsStage().span; return Q.phase === 'rinse' ? b + .02 * (b - a) - ease(clamp(Q.t / 1.8, 0, 1)) * (b - a) * 1.12 : Q.phase === 'clean' ? -9 : 9; },

  // ---- çizim
  germsDraw(x) {
    const Q = this.germs_; if (!Q || this.over) return; const { U, W, H } = this, P = this.germsPlace(), S = this.germsStage(), t = this.clock, L = Q.lens, look = this.view?.scene;
    const txt = (str, X, Y, z, c, max = 0, line = 0) => { x.font = `800 ${z}px ${FONT}`; if (max) { const m = x.measureText(str).width || 1; if (m > max) x.font = `800 ${z * max / m}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; if (line) { x.strokeStyle = INK; x.lineWidth = z * line; x.strokeText(str, X, Y); } x.fillStyle = c; x.fillText(str, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; let back = this.view?.frame; if (this.touch) { back = this.sink_ ||= basin(W, H); x.drawImage(back, 0, 0); }
    if (look) x.drawImage(look.render({ W, H, U, P, Q, t, back, line: this.germsLine(), need: this.germsNeed(), hold: HOLD }), 0, 0, W, H); else flat(x, this, P, S, Q, L, t);
    // Oyuncunun gerçek eli sapın önündedir, mercek elinde durur. Köpüklerken altı görünsün diye saydamlaşır.
    if (this.handsBehind) { x.globalAlpha = Q.phase === 'find' ? 1 : .55; this.handsBehind(x); x.globalAlpha = 1; }
    if (Q.phase === 'clean') for (let i = 0; i < 7; i++) { const [u, v] = S.spots[(i * 5 + Q.k) % S.spots.length], p = P.at(u, v), z = U * .035 * Math.abs(Math.sin(t * 3 + i)); x.beginPath(); for (let k = 0; k < 8; k++) x.lineTo(p.x + Math.cos(k * TAU / 8) * (k % 2 ? z * .25 : z), p.y + Math.sin(k * TAU / 8) * (k % 2 ? z * .25 : z)); x.closePath(); x.fillStyle = '#fff'; x.fill(); }
    // Uzun süre bulunamayan mikropta ve köpüklenmeyen yerde sarı nokta yanıp söner.
    if (Q.phase === 'find' && Q.hint) for (const b of Q.bugs) if (!b.found) { const p = P.at(b.x, b.y); x.beginPath(); x.arc(p.x, p.y, U * .014 * (1 + .35 * Math.sin(t * 7)), 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .004; x.stroke(); }
    if (Q.phase === 'wash' && Q.idle > LATE) S.cells.forEach(([u, v], i) => { if (Q.foam[i] >= 1) return; const p = P.at(u, v); x.beginPath(); x.arc(p.x, p.y, U * .011 * (1 + .35 * Math.sin(t * 7)), 0, TAU); x.fillStyle = '#ffe14d'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .004; x.stroke(); });
    if (Q.phase === 'find' && L?.show > .5) {
      const h = Math.max(0, ...Q.bugs.filter(b => !b.found).map(b => b.held)) / HOLD; if (h > .05) { x.beginPath(); x.arc(L.x, L.y, L.R * 1.06, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#3ed35c'; x.lineWidth = L.R * .1; x.stroke(); }
      // Büyütme oranı, birinci aşamadaki ele göre.
      txt(`×${this.germsPower().toFixed(this.germsPower() < 9.95 ? 1 : 0)}`, L.x, Math.min(L.y + L.R * .74, H - U * .035), U * .036, Q.close > 0 ? '#ffe14d' : '#fff', 0, .24);
      if (this.touch) for (const b of this.germsPads()) { const big = Q.close > 0 && b.s > 0 ? 1 + .1 * Math.sin(t * 8) : 1; x.beginPath(); x.arc(b.x, b.y, b.r * big, 0, TAU); x.fillStyle = Q.pad === b.s ? '#ffcb2e' : '#1c1430d0'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.stroke(); x.strokeStyle = Q.pad === b.s ? INK : '#fff'; x.lineWidth = U * .013; x.beginPath(); x.moveTo(b.x - b.r * .42, b.y); x.lineTo(b.x + b.r * .42, b.y); if (b.s > 0) { x.moveTo(b.x, b.y - b.r * .42); x.lineTo(b.x, b.y + b.r * .42); } x.stroke(); }
    }
    this.germsCard(x, P, t);
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    const word = this.germsWord(), tint = Q.close > 0 && Q.phase === 'find' ? '#ffe14d' : '#fff', m = P.text, f = m.h ? wrapText(x, word, m.w, m.h, m.z) : { z: m.z, lines: [word] }; f.lines.forEach((l, i) => txt(l, m.x, m.y + (i - (f.lines.length - 1) / 2) * f.z * 1.16, f.z, tint, m.w, .22)); x.restore();
  },
  // Aşamanın yakınlığı ile merceğinkinin çarpımı.
  germsPower() { const size = s => 1 / (s.span[3] - s.span[2]), S = this.germsStage(); return size(S) / size(STAGES[0]) * S.zoom * (this.germs_.lens?.k || 1); },
  // Kart: bulunan mikroplar, sonra köpük çubuğu, en sonda yıkama bilgisi.
  germsCard(x, P, t) {
    const Q = this.germs_, { U } = this, c = P.card, clean = Q.phase === 'clean', n = Q.bugs.length, icon = this.view?.scene?.icons; x.beginPath(); x.roundRect(c.x, c.y, c.w, c.h, U * .03); x.fillStyle = clean ? '#1f7a43ee' : '#1c1430c8'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.stroke();
    const z = P.slim ? c.h * .9 : Math.min(c.w * .8, c.h * .4), bot = sticker(clean ? 'robot-sevinc' : Q.phase === 'find' ? 'robot-dusun' : 'robot-merhaba'); x.drawImage(bot, P.slim ? c.x + c.h * .05 : c.x + c.w / 2 - z / 2, c.y + c.h * .03 + Math.sin(t * 2.5) * z * .02, z, z); const A = P.slim ? { x: c.x + c.h * 1.05, y: c.y, w: c.w - c.h * 1.15, h: c.h } : { x: c.x + c.w * .06, y: c.y + z + c.h * .04, w: c.w * .88, h: c.h - z - c.h * .07 };
    if (clean) { const f = wrapText(x, T.germsFacts[Q.facts[Q.k % Q.facts.length]], A.w, A.h * .9, U * .046); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${f.z}px ${FONT}`; x.fillStyle = '#fff'; f.lines.forEach((l, i) => x.fillText(l, A.x + A.w / 2, A.y + A.h / 2 + (i - (f.lines.length - 1) / 2) * f.z * 1.2)); return; }
    if (Q.phase === 'find') { const cols = P.slim ? n : n > 3 ? 3 : 2, rows = Math.ceil(n / cols), q = Math.min(A.w / cols, A.h / rows, U * .15), got = Q.bugs.filter(b => b.found); Q.bugs.forEach((_, i) => { const row = i / cols | 0, inRow = Math.min(cols, n - row * cols), X = A.x + A.w / 2 + (i % cols - (inRow - 1) / 2) * q, Y = A.y + A.h / 2 + (row - (rows - 1) / 2) * q, on = got[i]; x.beginPath(); x.arc(X, Y, q * .4, 0, TAU); x.fillStyle = on ? '#ffffff30' : '#ffffff18'; x.fill(); x.strokeStyle = on ? KINDS[on.kind] : '#ffffff70'; x.lineWidth = q * .04; x.stroke(); if (on) { if (icon) x.drawImage(icon[on.kind], X - q * .4, Y - q * .4, q * .8, q * .8); else drawGerm(x, X, Y, q * .28, KINDS[on.kind], t + i, 'gul'); } }); return; }
    const k = this.germsPart() / FULL, w = A.w * .92, h = U * .05, X = A.x + (A.w - w) / 2, Y = A.y + A.h / 2 - h / 2; x.beginPath(); x.roundRect(X, Y, w, h, h / 2); x.fillStyle = '#ffffff30'; x.fill(); x.beginPath(); x.roundRect(X, Y, Math.max(h, w * clamp(k, 0, 1)), h, h / 2); x.fillStyle = '#7fdcff'; x.fill(); x.beginPath(); x.roundRect(X, Y, w, h, h / 2); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke();
  },
});
// Kamerasız zemin: odak dışında kalmış, ışıklı bir banyo. Bir kez çizilir.
function basin(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), U = Math.min(W, H), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#bfe3ea'); g.addColorStop(.55, '#5fa9b8'); g.addColorStop(1, '#1f5c72'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const soft = (X, Y, r, col) => { const q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, col); q.addColorStop(.75, col); q.addColorStop(1, col.slice(0, 7) + '00'); x.fillStyle = q; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  for (let i = 0; i < 34; i++) soft(W * (i * .618 % 1), H * (.05 + (i * i * .137) % .8), U * (.03 + i * .37 % 1 * .07), ['#ffffff26', '#fff2cf2c', '#9fe6f026', '#0d4a6120'][i % 4]); return c;
}
// Üç boyutlu sahne açılamayan cihazda aynı kurallarla düz çizim.
function flat(x, g, P, S, Q, L, t) {
  const line = g.germsLine(), hand = () => bigHand(x, (u, v) => { const [a, , b, c] = S.span; return P.at(a + (u + .02) * (c - b) / 1.12, c - v * (c - b) / 1.12); }, P.s * (S.span[3] - S.span[2]) / 1.12, ['#f2b98f', '#d08d63'], false, g.U * .008), dirt = () => { for (const b of Q.bugs) if (b.y < line) { const p = P.at(b.x0, b.y0); x.beginPath(); x.arc(p.x, p.y, b.r * P.s, 0, TAU); x.fillStyle = '#5b341ab0'; x.fill(); } }, bugs = all => { for (const b of Q.bugs) if ((all || b.found) && b.y < line) { const p = P.at(b.x, b.y); drawGerm(x, p.x, p.y, b.r * P.s * .5, KINDS[b.kind], t + b.a, 'gul'); } };
  hand(); dirt(); bugs(false); S.cells.forEach(([u, v], i) => { const f = clamp(Q.foam[i], 0, 1); if (!f || v > line) return; const p = P.at(u, v); x.beginPath(); x.arc(p.x, p.y, S.gap * P.s * .75 * f, 0, TAU); x.fillStyle = '#ffffffe8'; x.fill(); x.strokeStyle = '#8fd8f5'; x.lineWidth = g.U * .003; x.stroke(); });
  if (Q.phase !== 'find' || !L?.show) return; x.save(); x.beginPath(); x.arc(L.x, L.y, L.R, 0, TAU); x.clip(); x.fillStyle = '#d9f6ff'; x.fill(); x.translate(L.x, L.y); x.scale(S.zoom, S.zoom); x.translate(-L.x, -L.y); hand(); dirt(); bugs(L.k >= g.germsNeed()); x.restore();
  x.beginPath(); x.moveTo(L.x - L.dx * L.R, L.y - L.dy * L.R); x.lineTo(L.gx - L.dx * L.R * .6, L.gy - L.dy * L.R * .6); x.strokeStyle = '#6b3b1d'; x.lineWidth = L.R * .2; x.stroke(); x.beginPath(); x.arc(L.x, L.y, L.R, 0, TAU); x.strokeStyle = '#c9ced6'; x.lineWidth = L.R * .12; x.stroke();
}
// Ana sayfadaki kartın çizgi eli: iki ucu yuvarlak çubuklar [x1, y1, x2, y2, yarıçap]. at(u, v) elin ölçüsünü ekrana çevirir. Oyunun kendisi gerçekçi eli kullanır.
const BARS = [[.33, .64, .25, .21, .078], [.47, .6, .45, .1, .082], [.61, .62, .65, .16, .078], [.73, .7, .84, .35, .068], [.34, .9, .07, .62, .085], [.37, .72, .42, .98, .13], [.52, .7, .5, 1, .15], [.65, .76, .58, .98, .14], [.5, 1, .5, 3.4, .17]];
export function bigHand(x, at, s, [skin, dark], nails, line) {
  const all = (w, c) => { x.strokeStyle = c; for (const [a, b, d, e, r] of BARS) { const p = at(a, b), q = at(d, e); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.lineWidth = r * 2 * s + w; x.stroke(); } }; x.lineCap = 'round'; all(line * 2, INK); all(0, skin);
  const curve = (...p) => { const q = p.map(([u, v]) => at(u, v)); x.beginPath(); x.moveTo(q[0].x, q[0].y); x.quadraticCurveTo(q[1].x, q[1].y, q[2].x, q[2].y); x.stroke(); }; x.strokeStyle = dark; x.lineWidth = s * .012;
  if (nails) { [[.25, .185], [.45, .072], [.65, .135], [.845, .325], [.052, .6]].forEach(([u, v], i) => { const p = at(u, v); x.beginPath(); x.ellipse(p.x, p.y, s * (i === 3 ? .034 : .042), s * (i === 3 ? .034 : .042), 0, 0, TAU); x.fillStyle = '#ffe3dc'; x.fill(); x.stroke(); }); for (const [u, v] of [[.285, .42], [.46, .35], [.63, .4], [.785, .53], [.2, .755]]) curve([u - .035, v], [u, v - .02], [u + .035, v]); }
  else { curve([.3, .72], [.47, .8], [.7, .72]); curve([.3, .78], [.47, .84], [.62, .87]); curve([.42, .75], [.36, .9], [.43, 1.02]); for (const [u, v] of [[.29, .42], [.46, .36], [.63, .39], [.785, .53], [.2, .75]]) curve([u - .035, v], [u, v + .012], [u + .035, v]); }
}
// Komik mikrop: yumru yumru gövde, iki göz. mood: gul, saskin ya da kork.
export function drawGerm(x, X, Y, r, color, t, mood = 'gul') {
  x.save(); x.translate(X, Y); x.rotate(Math.sin(t * 2.3) * .16); x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i * TAU / 9, k = r * (1.22 + .08 * Math.sin(t * 5 + i * 2)); x.beginPath(); x.moveTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); x.lineTo(Math.cos(a) * k, Math.sin(a) * k); x.strokeStyle = INK; x.lineWidth = r * .32; x.stroke(); x.strokeStyle = color; x.lineWidth = r * .18; x.stroke(); }
  x.beginPath(); x.arc(0, 0, r * .92, 0, TAU); x.fillStyle = color; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .1; x.stroke(); x.beginPath(); x.ellipse(-r * .35, -r * .55, r * .22, r * .12, -.6, 0, TAU); x.fillStyle = '#ffffffa0'; x.fill();
  for (const k of [-1, 1]) { x.beginPath(); x.arc(k * r * .33, -r * .12, r * (mood === 'gul' ? .24 : .29), 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .06; x.stroke(); x.beginPath(); x.arc(k * r * .33 + Math.sin(t * 1.7) * r * .07, -r * .1, r * .11, 0, TAU); x.fillStyle = INK; x.fill(); }
  x.beginPath(); if (mood === 'gul') { x.arc(0, r * .2, r * .3, .15 * Math.PI, .85 * Math.PI); x.strokeStyle = INK; x.lineWidth = r * .1; x.stroke(); } else { x.ellipse(0, r * .46, r * (mood === 'kork' ? .24 : .15), r * .17, 0, 0, TAU); x.fillStyle = INK; x.fill(); } x.restore();
}
