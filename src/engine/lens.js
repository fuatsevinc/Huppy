// Röntgen merceği: parmaklarını birleştirip çekince havada bir pencere açılır. Pencerenin içinde eller kemik, yüzler gülen kafatası olur.
// Aile birlikte oynar: dört yüz, dört el. Kemikler çizimdir, takip noktalarından kurulur; gerçek röntgen değildir.
import { GAMES, Game, SPRITES } from './games.js';
import { handAt } from './hand.js';
import { drawPalm, drawPerson, drawSkull, faceAt, readFace } from './face.js';
import { T, fill } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const mix = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Serbest sürümde süre yoktur, görevli sürüm bir buçuk dakikadır.
// bare: el çizgileri gösterilmez. family: iki elden ve bir yüzden fazlası izlenir, aile birlikte oynar.
GAMES.push({ id: 'xray', icon: 'röntgen', free: true, fingers: true, bare: true, family: true, modes: [{ id: 'serbest' }, { id: 'gorev', def: { free: false, time: 90 }, stars: [4, 8, 13] }] });
SPRITES.push('röntgen');

const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
// Elin adı olan yedi bölümü: beş parmağın ucu, bilek, avuç.
const spot = (l, part) => part < 5 ? l[FINGERS[part][3]] : part === 5 ? l[0] : mix(l[0], mix(l[5], l[17], .5), .62);

// ---- kemik çizimi. l: 21 nokta. hot: parlayacak bölüm. laugh: 0..1 gülme, t: saniye.
export function drawBones(x, l, { hot = -1, laugh = 0, t = 0 } = {}) {
  const L = gap(l[0], l[9]) || 1, u = { x: (l[9].x - l[0].x) / L, y: (l[9].y - l[0].y) / L }, k = Math.max(L, gap(l[5], l[17]) * 1.2);
  let v = { x: -u.y, y: u.x }; if ((l[17].x - l[5].x) * v.x + (l[17].y - l[5].y) * v.y < 0) v = { x: -v.x, y: -v.y };
  const at = (a, b) => ({ x: l[0].x + u.x * a * k + v.x * b * k, y: l[0].y + u.y * a * k + v.y * b * k }), w = k * .075;
  x.save(); x.lineCap = x.lineJoin = 'round';
  // Etin gölgesi
  x.globalAlpha = .2; x.strokeStyle = x.fillStyle = '#8fd8ff'; x.lineWidth = k * .27; for (const f of FINGERS) { x.beginPath(); f.forEach((i, n) => n ? x.lineTo(l[i].x, l[i].y) : x.moveTo(l[i].x, l[i].y)); x.stroke(); }
  x.beginPath(); [0, 1, 5, 9, 13, 17].forEach((i, n) => n ? x.lineTo(l[i].x, l[i].y) : x.moveTo(l[i].x, l[i].y)); x.closePath(); x.fill(); x.stroke(); x.lineWidth = k * .62; x.beginPath(); x.moveTo(l[0].x, l[0].y); x.lineTo(at(-1.6, 0).x, at(-1.6, 0).y); x.stroke(); x.globalAlpha = 1;
  // Kemik: ortası ince, iki ucu ikişer yumrulu
  const bone = (a, b, r, part) => {
    const d = gap(a, b) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, p = mix(a, b, .13), q = mix(a, b, .87);
    for (const [e, c] of [[r * .55, INK], [0, part === hot ? '#ffcb2e' : '#fff6dc']]) { x.fillStyle = x.strokeStyle = c; x.lineWidth = r * 1.15 + e; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); for (const z of [p, q]) for (const s of [-1, 1]) { x.beginPath(); x.arc(z.x + nx * s * r * .5, z.y + ny * s * r * .5, r * .66 + e / 2, 0, TAU); x.fill(); } }
  };
  for (const s of [-.14, .15]) bone(at(-1.7, s * 1.25), at(-.1, s), w * 1.35, 5);
  for (let i = 0; i < 8; i++) { const row = i >> 2, c = at(.06 + row * .125, ((i & 3) - 1.5) * .115); for (const [e, f] of [[w * .28, INK], [0, hot === 5 ? '#ffcb2e' : '#fff6dc']]) { x.fillStyle = f; x.beginPath(); x.ellipse(c.x, c.y, w * .72 + e, w * .6 + e, i, 0, TAU); x.fill(); } }
  FINGERS.forEach((f, n) => { if (n) bone(mix(l[0], l[f[0]], .36), l[f[0]], w, 6); else bone(l[1], l[2], w, 0); });
  FINGERS.forEach((f, n) => {
    for (let i = n ? 0 : 1; i < 3; i++) bone(l[f[i]], l[f[i + 1]], w * (.98 - i * .07), n);
    // Uçtaki kemiğin yüzü: iki göz, bir gülücük. Gıdıklanınca ağız açılır, göz kapanır, kafa sallanır.
    const a = l[f[2]], b = l[f[3]], d = gap(a, b) || 1, r = w * 1.32, ang = Math.atan2(b.x - a.x, a.y - b.y) + (hot === n || laugh ? Math.sin(t * 16 + n) * .16 * Math.max(laugh, .4) : 0), blink = (t * .7 + n * .37) % 1 < .05;
    x.save(); x.translate(b.x, b.y); x.rotate(ang); for (const [e, c] of [[w * .3, INK], [0, n === hot ? '#ffcb2e' : '#fff6dc']]) { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r + e, 0, TAU); x.fill(); }
    x.fillStyle = x.strokeStyle = INK; x.lineWidth = r * .15; for (const s of [-1, 1]) { x.beginPath(); if (laugh > .1 || blink) { x.arc(s * r * .38, -r * .1, r * .17, Math.PI, 0); x.stroke(); } else { x.arc(s * r * .38, -r * .16, r * .16, 0, TAU); x.fill(); } }
    x.beginPath(); if (laugh > .1) { x.arc(0, r * .18, r * .42, 0, Math.PI); x.closePath(); x.fillStyle = '#ff3d5a'; x.fill(); } else x.arc(0, r * .06, r * .42, .35, Math.PI - .35); x.stroke();
    x.fillStyle = '#ff9db0a0'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * .66, r * .24, r * .15, 0, TAU); x.fill(); } x.restore();
  });
  x.restore();
}


// ---- pencere: a ve b karşılıklı iki köşe. by: çeken el.
const HUES = ['#ffcb2e', '#2fe0d0', '#ff7ac0', '#8dff6a', '#7ab8ff', '#ff9a4a'], MOST = 6, REST = 2.8;
const box = w => ({ x: Math.min(w.a.x, w.b.x), y: Math.min(w.a.y, w.b.y), w: Math.abs(w.a.x - w.b.x), h: Math.abs(w.a.y - w.b.y) });
const inside = (r, p, pad = 0) => p.x > r.x - pad && p.x < r.x + r.w + pad && p.y > r.y - pad && p.y < r.y + r.h + pad;
const open = f => f.open > .1;

// Görevler. r pencere, w onu çeken el, P görünenler: { hands: [{ id, l }], faces: [yüz] }.
const eyesIn = (r, f) => f.eyes.every(e => inside(r, e)), mouthIn = (r, f) => f.lips.every(p => inside(r, p)), headIn = (r, f) => eyesIn(r, f) && inside(r, f.chin, f.h * .06) && inside(r, f.top, f.h * .06);
export const TASKS = {
  el: { need: 'hand', ok: (r, P) => P.hands.some(({ l }) => [0, 1, 2, 3, 4].every(k => inside(r, spot(l, k))) && inside(r, spot(l, 6))) },
  parmak: { need: 'hand', ok: (r, P, q) => P.hands.some(({ l }) => [0, 1, 2, 3, 4].every(k => inside(r, spot(l, k)) === (k === q.part))) },
  kafa: { need: 'face', ok: (r, P) => P.faces.some(f => headIn(r, f)) },
  gozler: { need: 'face', hot: 'göz', ok: (r, P) => P.faces.some(f => eyesIn(r, f) && !f.lips.some(p => inside(r, p))) },
  disler: { need: 'face', hot: 'diş', ok: (r, P) => P.faces.some(f => mouthIn(r, f) && !f.eyes.some(e => inside(r, e))) },
  agiz: { need: 'face', hot: 'diş', ok: (r, P) => P.faces.some(f => mouthIn(r, f) && open(f)) },
  elkafa: { need: 'face', ok: (r, P) => P.faces.some(f => headIn(r, f)) && P.hands.some(({ l }) => inside(r, spot(l, 6)) && inside(r, spot(l, 2))) },
  kafalar: { need: 'family', ok: (r, P) => P.faces.filter(f => headIn(r, f)).length > 1 },
  gulus: { need: 'family', hot: 'diş', all: true, ok: (rs, P) => P.faces.length > 1 && P.faces.every(f => open(f) && rs.some(r => mouthIn(r, f))) },
};

// Çimdik: iki parmak ucu birleşik ve el yumruk değil. Yumrukta da bu iki uç yakındır, ama işaret parmağı bileğe iner, ötekiler kapalıdır.
export const pinching = ({ l, hs }) => gap(l[4], l[8]) / hs < .34 && (gap(l[8], l[0]) / hs > 1.2 || [9, 13, 17].filter(k => gap(l[k + 3], l[0]) > gap(l[k + 1], l[0]) * 1.08).length > 1);

Object.assign(Game.prototype, {
  // Kamerada görünen eller ve yüzler, kamerasızda çizgi aile. Titremesin diye çizilenler yerlerine yumuşakça gider.
  xrayPeople(dt, hands) {
    const old = this.shown || new Map(), next = new Map(), ease = (key, l, k) => { const o = old.get(key), f = 1 - Math.exp(-dt * k), p = o ? l.map((q, i) => mix(o[i], q, f)) : l.map(q => ({ x: q.x, y: q.y })); next.set(key, p); return p; };
    if (this.touch) this.people = this.xrayCast();
    else { // Takip bazen aynı eli iki kez bulur; üst üste binenlerden biri sayılır.
      const one = hands.filter((h, i) => !hands.slice(0, i).some(o => gap(o.c, h.c) < Math.max(o.hs, h.hs) * .4));
      this.people = { hands: one.map(h => ({ id: h.id, l: ease('el' + h.id, h.l, 24) })), faces: (this.faces || []).map(f => ({ ...readFace(ease('yüz' + f.id, f.p, 20)), id: f.id })) };
    }
    this.shown = next; if (this.people.faces.length) this.seenFace = this.clock; if (this.people.faces.length > 1) this.seenTwo = this.clock; return this.people;
  },
  // Kamerasız: bir büyük ve bir çocuk, ellerini sallar, başlarını oynatır, arada ağızlarını kocaman açarlar.
  xrayCast() {
    const { U, W, H } = this, t = this.clock, tall = H > W, gape = Math.max(0, Math.sin(t * .9)) ** 3 * .22;
    return this.cast = { ...[[.29, .3, .43, 0], [.71, .24, .5, 1]].reduce((o, [u, k, v, i]) => {
      const h = U * k * (tall ? .84 : 1), X = W * (tall ? u + (i ? .03 : -.03) : u), Y = H * (v + (tall ? .06 : 0)), s = Math.sin(t * 1.1 + i * 2), f = { ...readFace(faceAt(X + s * h * .08, Y, h, { roll: s * .09, yaw: s, open: gape, shut: (t * .35 + i * .4) % 1 < .05 })), id: 'c' + i }, side = [-1, 1].map(q => ({ id: `c${i}${q}`, l: handAt('open', X + q * h * (tall ? .62 : .95), Y + h * (tall ? 1.42 : .95), h * .72, q * .12 + Math.sin(t * 2.2 + i + q) * .16, q < 0) }));
      o.faces.push(f); o.hands.push(...side); o.each.push({ f, hands: side.map(q => q.l) }); return o;
    }, { faces: [], hands: [], each: [] }) };
  },
  xrayWipe() { for (const w of this.windows || []) this.xrayPoof(w); this.windows = []; },
  xrayPoof(w) { const r = box(w); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) this.burst(r.x + r.w * u, r.y + r.h * v, w.hue, 5, .6); },
  xrayWindows(dt, hands) {
    const { U, W, H } = this, list = this.windows ||= [], on = this.pinch ||= new Map(), least = { w: U * .1, h: U * .07 }, most = this.def.free ? MOST : 3, grab = U * .08;
    const end = w => { w.by = null; const r = box(w); if (r.w < least.w || r.h < least.h) { if (w.age > .3 && w.grown) { this.xrayPoof(w); this.say('pop', .7); } list.splice(list.indexOf(w), 1); } else { w.a = { x: r.x, y: r.y }; w.b = { x: r.x + r.w, y: r.y + r.h }; this.say('catch', w.grown ? .9 : 1.2); w.grown = true; } };
    // Takip eli kısa süre kaybedebilir; pencere hemen bırakılmaz, el dönünce sürer.
    for (const w of [...list]) { w.age += dt; w.lost = w.by != null && !hands.some(h => h.id === w.by) ? (w.lost || 0) + dt : 0; if (w.lost > (this.touch ? 0 : .3)) end(w); }
    for (const id of on.keys()) if (!hands.some(h => h.id === id)) on.delete(id);
    for (const h of hands) {
      const was = on.get(h.id), q = gap(h.l[4], h.l[8]) / h.hs, m = mix(h.l[4], h.l[8], .5); let w = list.find(w => w.by === h.id);
      // Parmak açılınca bırakılır; tek karelik titreme bırakmak sayılmaz, pencere o an yerinde bekler.
      const slack = was && q > .55 ? (was.slack || 0) + dt : 0, shut = was ? q < .95 && slack < .2 : this.touch || pinching(h);
      if (!shut) { on.delete(h.id); if (w) end(w); continue; }
      if (!w && !was && !h.fresh) { w = list.find(w => w.lost > 0 && gap(w.b, m) < U * .25); if (w) { w.by = h.id; w.lost = 0; } }
      if (!w && !was && !h.fresh) {
        // Köşeden tutan boyunu değiştirir, kenardan tutan pencereyi taşır, boşluktan çeken yenisini açar.
        const free = list.filter(w => w.by == null), corner = free.flatMap(w => { const r = box(w); return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => ({ w, d: Math.hypot(r.x + r.w * u - m.x, r.y + r.h * v - m.y), a: { x: r.x + r.w * (1 - u), y: r.y + r.h * (1 - v) } })); }).sort((a, b) => a.d - b.d)[0];
        const edge = free.findLast(w => { const r = box(w); return inside(r, m, grab * .5) && !inside({ x: r.x + grab * .5, y: r.y + grab * .5, w: r.w - grab, h: r.h - grab }, m); });
        if (corner?.d < grab) { w = corner.w; w.a = corner.a; w.move = null; } else if (edge) { w = edge; w.move = { ...m }; }
        else { if (list.length >= most) { const o = list.findIndex(w => w.by == null); if (o >= 0) this.xrayPoof(list.splice(o, 1)[0]); } w = { a: { ...m }, hue: HUES[(this.made = (this.made ?? -1) + 1) % HUES.length], age: 0 }; list.push(w); }
        w.by = h.id; w.b = w.move ? w.b : { ...m }; this.say('tick', .6);
      }
      if (h.fresh) continue; on.set(h.id, { slack }); if (!w || slack) continue; const f = this.touch ? 1 : 1 - Math.exp(-dt * 26);
      if (w.move) { const r = box(w), dx = clamp((m.x - w.move.x) * f, -r.x, W - r.x - r.w), dy = clamp((m.y - w.move.y) * f, -r.y, H - r.y - r.h); for (const p of [w.a, w.b, w.move]) { p.x += dx; p.y += dy; } }
      else w.b = { x: clamp(w.b.x + (m.x - w.b.x) * f, 0, W), y: clamp(w.b.y + (m.y - w.b.y) * f, 0, H) };
    }
  },
  xray(dt, hands) {
    const P = this.xrayPeople(dt, hands), { W, U } = this; this.stars = this.mode.stars; this.laugh = Math.max(0, (this.laugh || 0) - dt * 1.1); this.xrayWindows(dt, hands); const list = this.windows;
    // Penceredeki kafatası ağzını açınca kahkaha atar.
    this.ha ||= new Map(); for (const f of P.faces) { const was = this.ha.get(f.id) || { on: false, at: -9 }, now = open(f) && list.some(w => mouthIn(box(w), f)); if (now && !was.on && this.clock - was.at > 1.4) { was.at = this.clock; this.pops.push({ t: T.xrayHa, x: clamp(f.top.x, U * .2, W - U * .2), y: Math.max(U * .2, f.top.y - f.h * .35), age: 0, c: '#ffcb2e' }); this.burst(f.lipB.x, f.lipB.y, '#ffffff', 10, .7); this.say('go', .8); } was.on = now; this.ha.set(f.id, was); }
    if (this.def.free) return;
    if (this.rest > 0) { this.rest -= dt; this.left += dt; if (this.rest > 0) return; this.fact = ''; this.quest = null; this.wipe(); }   // bilgi okunurken süre işlemez
    const Q = this.quest ||= this.newQuest(), task = TASKS[Q.id], seen = task.need === 'hand' ? 9 : task.need === 'face' ? this.seenFace : this.seenTwo; Q.t += dt;
    // Yapılamayan görev takılı kalmaz: yüz kadrajdan çıktıysa ya da çok uzadıysa ceza vermeden değişir.
    if (Q.t > 25 || task.need !== 'hand' && !(this.clock - seen < 6)) { this.quest = null; this.wipe(); return; }
    const rs = list.map(w => ({ ...box(w), by: w.by })).filter(r => r.w > U * .06 && r.h > U * .05), ok = task.all ? task.ok(rs, P) : rs.some(r => task.ok(r, { faces: P.faces, hands: P.hands.filter(h => h.id !== r.by) }, Q));   // pencereyi çeken el sayılmaz
    Q.near = ok ? Q.near + dt : 0; if (Q.near < .45) return;
    this.found_ = (this.found_ || 0) + 1; this.last_ = Q.id; this.part_ = Q.part; const r = rs[0], X = r.x + r.w / 2, Y = r.y + r.h / 2; this.gain(Q.t < 8 ? 2 : 1, X, Y); this.burst(X, Y, '#ffcb2e', 28, 1.2); this.laugh = 1; this.streak(X, Y); this.say('star'); this.rest = REST; this.fact = T.xrayFacts[(this.found_ - 1) % T.xrayFacts.length];
  },
  // İlk görev el, sonra yüz görünüyorsa yüz, iki kişi varsa birlikte yapılanlar da gelir.
  newQuest() {
    const two = this.clock - this.seenTwo < 3, one = this.clock - this.seenFace < 3, n = this.found_ || 0, can = Object.keys(TASKS).filter(k => k !== this.last_ && ({ hand: true, face: one, family: two })[TASKS[k].need]), fam = can.filter(k => TASKS[k].need === 'family');
    let id = !n && !this.last_ ? 'el' : fam.length && n % 3 === 2 ? fam[Math.random() * fam.length | 0] : can[Math.random() * can.length | 0], part = null; if (id === 'parmak') do part = Math.random() * 5 | 0; while (part === this.part_); this.last_ = id;
    return { id, part, t: 0, near: 0 };
  },

  // ---- çizim
  xrayDraw(x) {
    const { U, W, H } = this, P = this.people, t = this.clock, list = this.windows || [], Q = !this.def.free && !(this.rest > 0) ? this.quest : null, late = Q && Q.t > 6, live = !(this.wait > 0) && !this.over && !this.ask;
    if (this.touch) { const c = this.cast || this.xrayCast(); c.each.forEach((o, i) => drawPerson(x, o.f, o.hands, i ? { skin: '#ffd2ac', hair: '#7a3f1d', shirt: '#ff8a14' } : { skin: '#e9b083', hair: '#2b1b3d', shirt: '#1fae9a', long: true }, H)); }
    if (this.over || !P) return;
    if (list.length) {
      x.save(); x.beginPath(); for (const w of list) { const r = box(w); x.roundRect(r.x, r.y, r.w, r.h, Math.min(U * .03, r.w / 2, r.h / 2)); } x.clip();
      x.fillStyle = this.touch ? '#0d1a4aee' : '#0a1440b0'; x.fillRect(0, 0, W, H); x.strokeStyle = '#6fd0ff1c'; x.lineWidth = U * .003; x.beginPath(); for (let i = 1; i < W / U * 14; i++) { x.moveTo(i * U / 14, 0); x.lineTo(i * U / 14, H); } for (let i = 1; i < H / U * 14; i++) { x.moveTo(0, i * U / 14); x.lineTo(W, i * U / 14); } x.stroke();
      for (const f of P.faces) drawSkull(x, f, { hot: late ? TASKS[Q.id].hot : '', laugh: Math.max(this.laugh || 0, 0), t });
      for (const { l } of P.hands) drawBones(x, l, { hot: late && Q.part != null ? Q.part : -1, laugh: this.laugh || 0, t }); x.restore();
      for (const w of list) this.xrayFrame(x, box(w), w.hue, w.by != null, t);
    }
    if (!live) return;
    if (!list.length && !(this.rest > 0)) this.xrayShow(x, t);
    if (Q) this.xrayPill(x, Q.part != null ? fill(T.xrayOnly, { part: T.xrayParts[Q.part] }) : T.xrayTasks[Q.id], Q.near > 0 ? '#1f9a4a' : '#4b2fb8'); else if (this.rest > 0 && this.fact) this.xrayPill(x, this.fact, '#1f7a3f'); else if (this.def.free && t > 4 && t < 9) this.xrayPill(x, T.xrayNote, '#4b2fb8');
  },
  xrayFrame(x, r, hue, held, t) {
    const { U } = this, q = Math.min(U * .03, r.w / 2, r.h / 2), k = U * (held ? .022 : .018) * Math.min(1, Math.min(r.w, r.h) / (U * .12)); x.save(); x.lineJoin = 'round';
    for (const [c, w] of [[INK, .02], [hue, .011]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, q); x.stroke(); }
    for (const u of [0, 1]) for (const v of [0, 1]) { x.beginPath(); x.arc(r.x + r.w * u, r.y + r.h * v, k * (held ? 1 + .12 * Math.sin(t * 12) : 1), 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); } x.restore();
  },
  // Pencere yokken nasıl açılacağını gösteren el.
  xrayShow(x, t) {
    const { U, W, H } = this, k = t * .45 % 1, e = clamp((k - .15) / .5, 0, 1), s = e * e * (3 - 2 * e), a = { x: W / 2 - U * .2, y: H * .36 }, b = { x: a.x + U * .4 * s, y: a.y + U * .28 * s }; x.save(); x.globalAlpha = .9 * Math.min(1, k * 8, (1 - k) * 6);
    if (s > .02) { x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.setLineDash([U * .025, U * .018]); x.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); x.setLineDash([]); }
    const size = U * .17, l = this.touch ? handAt('point', b.x - size * .25, b.y + size * .95, size) : handAt(k > .72 ? 'open' : 'pinch', b.x - size * .42, b.y + size * .56, size); x.lineCap = x.lineJoin = 'round'; drawPalm(x, l, size, '#fff'); x.restore();
  },
  // Yazı şeridi: altta, düğmelerin üstünde durur; uzun yazı satırlara bölünür.
  xrayPill(x, s, c) {
    const { U, W, H } = this, size = U * .052, wide = Math.min(W * .92, U * 1.25); x.save(); x.font = `700 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const parts = s.includes(' ') ? s.split(/(?<= )/) : [...s], width = v => x.measureText?.(v)?.width || v.length * size * .55, lines = ['']; for (const p of parts) if (width(lines.at(-1) + p) > wide - U * .1 && lines.at(-1)) lines.push(p); else lines[lines.length - 1] += p;
    const h = lines.length * size * 1.25 + U * .04, w = Math.max(...lines.map(l => width(l.trim()))) + U * .1, Y = H * (H > W ? .84 : this.touch ? .95 : .85) - h; x.fillStyle = c; x.strokeStyle = '#fff'; x.lineWidth = U * .007; x.beginPath(); x.roundRect(W / 2 - w / 2, Y, w, h, U * .04); x.fill(); x.stroke();
    x.fillStyle = '#fff'; lines.forEach((l, i) => x.fillText(l.trim(), W / 2, Y + U * .02 + size * 1.25 * (i + .54))); x.restore();
  },
});
