// Yastık Fırtınası: robotlar geceleyin büyük çocuk odasında yastık savaşı yapar. Ayak sesi gelince birkaç saniye vardır; kapı açılıp ışık yanınca kıpırdayan yakalanır, yatağa giren ya da donup kalan kurtulur.
// Kurallar ve robotlar net/den.js içindedir ve her sürümde aynıdır: tek kişilik oyun da aynı odayı bu cihazda kurar (link.js), online sürümde oda sunucudadır. Bağlantı, adlar, sıralama ve harita snake-arena.js ile ortaktır.
// Çizim den3d.js içindedir; cihaz onu açamazsa aşağıdaki düz çizim sürer. İkisi de denCam kamerasını kullanır.
import { GAMES, Game, SPRITES, loadSprites } from './games.js';
import { boardText } from './checkers.js';
import { actPlace } from './kol.js';
import { KITS } from './snake-arena.js';
import { curled } from './swing.js';
import { WORLDS } from '../net/worlds.js';
import { BEDS, bedOf, DARK, DAWN, Den, FLY, GRACE, HOLD, HX, HY, LIGHT, moving, run, STEPS, TOYS } from '../net/den.js';
import { D } from '../net/field.js';
import { fill, T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), FLAT = ['robot-merhaba', 'robot-uzgun'], TAP = .16, HELD = 5;   // TAP: kısa bir dokunuş sunucuya ulaşsın diye en az bu kadar sürer. HELD: sabah sahnesinin süresi
export const FOV = 30, TILT = .98, PLANS = { klasik: {}, sakin: { full: 8, warn: 4.5, visits: 6, calm: true } };
// Robotların rengi; oyuncunun kendisi hep turkuazdır.
export const TONES = ['#ff5a4c', '#ffb81f', '#8a5cff', '#ff5fa8', '#3fbf5a', '#3f7dff', '#ff8a2b', '#e8d23a', '#c94fd8'], MINE = '#17c3cf';
GAMES.push({ id: 'den', icon: 'yastik', lives: 3, plain: true, ownEnd: true, load: root => import('./den3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: [], modes: [{ id: 'klasik', stars: [80, 180, 320] }, { id: 'sakin', how: 'denCalm', def: { calm: true }, stars: [50, 120, 200] }, { id: 'arena', stars: [80, 200, 400] }] });
SPRITES.push('yastik');
KITS.den = { world: 'denWorld', keep: 'denKeep', fix: 'denFix', hear: 'denHear', see: 'denSee', at: 'denAt', land: 'denLand', note: 'denNote', free: true, high: true, worn: true };

Object.assign(Game.prototype, {
  // Tek kişilik sürümlerin odası bu cihazdadır; online sürümde boş döner, oda sunucudan gelir.
  denWorld() { const plan = PLANS[this.mode?.id]; return plan ? { ...WORLDS.den, make: seed => new Den(seed, true, plan) } : null; },
  denKeep(A) { const M = A.me; return M ? { ...(M.state === 'yuru' && { x: M.x, y: M.y }), n: M.n || 0, got: A.got || 0, falls: A.falls || 0 } : {}; },
  denHear(A, m) {
    if (m.kind !== 'hello' && m.kind !== 'step') return; const was = A.phase; Object.assign(A, { phase: m.phase, left: m.left, visit: m.visit, visits: m.visits, night: m.night, leftAt: performance.now() }); A.fly ||= new Map(); A.calls ||= []; A.hits ||= []; if (m.kind === 'hello') { A.fly = new Map(); A.was = new Map(); A.litFor = m.phase === LIGHT ? GRACE : 0; return; }
    if (was !== m.phase) { A.calls.push(m.phase); if (m.phase === LIGHT) A.litFor = 0; } A.map = m.near.filter(p => !p.down); const now = performance.now(), fly = new Map(); for (const f of m.fly) { if (!A.fly.has(f.id)) A.hits.push({ kind: 'at', by: f.by, x: f.x, y: f.y }); fly.set(f.id, { ...f, at: now }); } A.fly = fly;
    for (const p of m.near) { const o = A.was?.get(p.id); if (o && p.hit && !o.hit) A.hits.push({ kind: 'vur', id: p.id, x: p.x, y: p.y }); if (o && p.down && !o.down) A.hits.push({ kind: 'yan', id: p.id, x: p.x, y: p.y }); } A.was = new Map(m.near.map(p => [p.id, p]));
  },
  // Kendi robotumuz hemen yürür; sunucudaki yeri kısa süre önceki yerimizle karşılaştırılır, arası açıldıysa yavaşça oraya kaydırılır. Yastık yiyince itildiği için sunucunun hızı alınır.
  denFix(A, p) {
    const M = A.me, state = p.down ? 'yandi' : 'yuru', put = () => { A.me = { id: A.id, x: p.x, y: p.y, ang: p.ang, aim: null, vx: 0, vy: 0, hit: 0, toss: 0, n: p.n, ammo: p.ammo, soft: p.soft, slept: p.slept, state, path: [] }; }; if (!M || M.fix || M.state !== state || M.slept !== p.slept) { put(); return; }
    M.n = p.n; M.ammo = p.ammo; M.soft = p.soft; if (p.hit && !M.hitWas) M.hit = .5; M.hitWas = p.hit; if (p.toss && !M.toss) M.toss = .2; if (M.aim == null || p.toss) M.ang = p.ang; if (p.down) { M.x = p.x; M.y = p.y; return; }
    const best = [M, ...M.path].reduce((b, q) => D(q, p) < D(b, p) ? q : b), e = { x: p.x - best.x, y: p.y - best.y }, far = Math.hypot(e.x, e.y); if (far > 4) { put(); return; } const k = M.hit ? .45 : .16; for (const q of [M, ...M.path]) { q.x += e.x * k; q.y += e.y * k; }
  },

  den(dt, hands) {
    this.stars = this.mode?.stars; const A = this.arena_ || this.arenaOpen(), Q = this.den_ ||= this.denStart(); A.t += dt; A.seen = performance.now(); if (!A.me) return; this.denRest = !!this.arenaRest || this.ending > 0 || !!this.caught_ || A.phase === DAWN;
    this.denAim(A, this.denThrow(A, hands, dt), dt); const M = A.me, a = A.dir ?? (A.turbo ? M.ang : null); A.link.step(dt, a, performance.now(), A.turbo); const N = A.me; N.aim = A.dir ?? null; if (N.state === 'yuru') { run(N, Math.min(dt, .1)); N.path.unshift({ x: N.x, y: N.y, t: Q.t }); while (N.path.length && Q.t - N.path.at(-1).t > .6) N.path.pop(); }
    if (A.phase === LIGHT) A.litFor = (A.litFor || 0) + dt; Q.t += dt; this.denShow(A, Q, Math.min(dt, .1)); this.denEvents(A, Q);
    if (A.gain) { const at = this.denSee(N, 2.6), n = A.gain; this.series += n; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(n, at.x, at.y); this.say('catch', .7); A.gain = 0; }
    if (A.fell) { A.fell = false; A.hurt = 0; this.shake = .2; this.lose(1.6); } if (A.hurt != null && (A.hurt += dt) > 3) A.hurt = null;
    if (A.phase === DAWN && !(this.ending > 0)) { A.dawn = (A.dawn || 0) + dt; if (A.dawn > HELD && (A.link.field || A.t > 60)) this.finish(); } else A.dawn = 0;
  },
  // Oyunun sesleri ve kısa olayları: kapı, ışık, yastık, yakalanan.
  denEvents(A, Q) {
    for (const p of A.calls.splice(0)) { if (p === STEPS) this.say('steps'); else if (p === LIGHT) { this.say('switch'); Q.who = (Q.who || 0) + 1; } else if (p === DARK) this.say('switch', .6); else if (p === DAWN) { const first = A.rank === 1; this.say(first ? 'cheer' : 'level'); if (first) this.confetti(); this.party = Math.max(this.party || 0, first ? 2.4 : 1); } }
    for (const h of A.hits.splice(0)) { const near = D(h, A.me) < 13; if (h.kind === 'at') { if (h.by === A.id) { A.threw = (A.threw || 0) + 1; this.say('whoosh', .6); } else if (near) this.say('whoosh', .18); } else if (h.kind === 'vur') { Q.poof.push({ x: h.x, z: h.y, at: Q.t, fresh: true }); if (near) this.say('poof', h.id === A.id ? 1 : .6); if (h.id === A.id) { this.shake = Math.max(this.shake, .1); this.series = 0; } } else if (h.id !== A.id && near) this.say('bonk', .35); } Q.poof = Q.poof.filter(p => Q.t - p.at < 1);
  },
  // Atma: düğme, boşluk, farede tık ya da yumruk. Düğmenin üstündeki parmak yönü değiştirmez. Işık yanarken atılmaz: yanlış dokunuş kimseyi yakmaz.
  denThrow(A, hands, dt) {
    const B = actPlace(this); let on = !!this.boost; if (this.touch) hands = hands.filter(h => { if (h.lost || Math.hypot(h.l[8].x - B.x, h.l[8].y - B.y) > B.r * 1.25) return true; on = true; return false; }); else { const h = hands.find(h => !h.lost), k = h ? curled(h.l) : 9; A.fist = A.fist ? k < 1.42 : k < 1.24; on ||= A.fist; }
    const ok = !this.denRest && A.phase < LIGHT && A.me.state === 'yuru'; if (on && !A.push && ok && A.me.ammo > 0) A.tap = TAP; else if (on && !A.push && ok) { A.dry = A.t; this.say('tick', .4); } A.push = on; A.tap = ok ? Math.max(0, (A.tap || 0) - dt) : 0; A.turbo = A.tap > 0; return hands;
  },
  // Yürüme: bırakınca robot durur, çünkü ışıkta durabilmek oyunun kendisidir. Parmakta ve elde yön robottan uzaklıktır, farede gösterilen yere gidip orada bekler.
  denAim(A, hands) {
    const M = A.me; A.dir = null; if (this.denRest || M.state !== 'yuru') { A.goal = null; return; } if (this.arrow?.x || this.arrow?.y) { A.dir = Math.atan2(this.arrow.y, this.arrow.x); A.goal = null; return; }
    const h = hands.find(h => !h.lost); if (!h) { A.goal = null; return; } const p = this.touch ? h.l[8] : h.c; if (this.touch) { if (!A.goal || Math.hypot(p.x - A.goal.px, p.y - A.goal.py) > 2) A.goal = { ...this.denAt(p), px: p.x, py: p.y }; if (D(A.goal, M) > .7) A.dir = Math.atan2(A.goal.y - M.y, A.goal.x - M.x); return; }
    const o = this.denSee(M, .6), dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) / this.U; A.hand = d > (A.hand ? .10 : .14); if (A.hand) A.dir = Math.atan2(dy / Math.sin(TILT), dx);
  },

  // ---- çizimin anladığı biçim. x ve z odadaki yer, v yürüyüş hızı, bed yatakta mı, tuck yorganın altında mı
  denStart() { return { t: 0, men: [], all: new Map(), me: null, look: null, zoom: 0, poof: [], food: [], fly: [], phase: DARK, left: 9, warn: 3, who: 0 }; },
  denShow(A, Q, h) {
    const M = A.me, k = Math.max(h, .001), one = (o, p, v) => { const bed = p.down && !p.slept ? null : bedOf(p), still = v < .9; Object.assign(o, { id: p.id, bot: !!p.bot, x: p.x, z: p.y, ang: p.ang, v, step: (o.step || 0) + v * h, down: !!(p.down || p.state === 'yandi'), slept: !!(p.slept && bed), hit: !!p.hit && p.hit !== 0, toss: !!p.toss && p.toss !== 0, soft: !!p.soft, ammo: p.ammo, look: p.look || '', bed: bed || null, tuck: !!bed && (!!p.slept || still && (A.phase === STEPS || A.phase === LIGHT)) }); return o; };
    Q.me = one(Q.me || {}, { ...M, down: M.state === 'yandi' }, Math.hypot(M.vx, M.vy)); const live = new Set(); Q.men = []; for (const p of this.arenaOthers(A)) { live.add(p.id); let o = Q.all.get(p.id); if (!o) Q.all.set(p.id, o = { x: p.x, z: p.y, vx: 0, vz: 0 }); const far = Math.hypot(p.x - o.x, p.y - o.z) > 3; o.vx += ((far ? 0 : (p.x - o.x) / k) - o.vx) * .3; o.vz += ((far ? 0 : (p.y - o.z) / k) - o.vz) * .3; Q.men.push(one(o, p, Math.hypot(o.vx, o.vz))); } for (const id of Q.all.keys()) if (!live.has(id)) Q.all.delete(id);
    const now = performance.now(); Q.food = [...A.food.values()]; Q.fly = [...(A.fly?.values() || [])].map(f => { const d = FLY * Math.min(.12, (now - f.at) / 1000); return { ...f, x: f.x + Math.cos(f.a) * d, y: f.y + Math.sin(f.a) * d }; }); Object.assign(Q, { phase: A.phase, left: Math.max(0, A.left - (now - A.leftAt) / 1000), warn: PLANS[this.mode?.id]?.warn || 3, litFor: A.litFor || 0 });
    // Ayak sesinde ve ışıkta kamera geri çekilir ki yataklar ve kapı görünsün.
    const wide = Q.phase === STEPS || Q.phase === LIGHT, view = this.denView() * (wide ? 1.28 : 1), pull = wide ? .3 : 0, side = Math.min(6, view * this.W / this.H * .1), to = { x: clamp(M.x * (1 - pull), side - HX, HX - side), z: clamp(M.y - (M.y + HY) * pull, 4 - HY, HY - 4.5) }; if (!Q.look || Math.hypot(Q.look.x - to.x, Q.look.z - to.z) > 16) { Q.look = { ...to }; Q.zoom = view; } const s = 1 - Math.exp(-h * 4); Q.look.x += (to.x - Q.look.x) * s; Q.look.z += (to.z - Q.look.z) * s; Q.zoom += (view - Q.zoom) * (1 - Math.exp(-h * 3));
  },
  denView() { return Math.max(13.5, Math.min(21, 11.5 * this.H / this.W)); },
  denCam() { const Q = this.den_, view = Q?.zoom || this.denView(), d = view / 2 / Math.tan(FOV * Math.PI / 360), c = Q?.look || { x: 0, z: 0 }; return { x: c.x, y: Math.sin(TILT) * d, z: c.z + Math.cos(TILT) * d, view, tx: c.x, tz: c.z }; },
  denPoint(x, z, y = 0) { const C = this.denCam(), s = Math.sin(TILT), c = Math.cos(TILT), a = y - C.y, b = z - C.z, deep = Math.max(.1, -a * s - b * c), k = this.H / 2 / Math.tan(FOV * Math.PI / 360) / deep; return { x: this.W / 2 + (x - C.x) * k, y: this.H / 2 - (a * c - b * s) * k, s: k }; },
  denSee(o, up = 0) { return this.denPoint(o.x, o.y, up > 4 ? 3.3 : up); },
  denAt(p) { const C = this.denCam(), f = this.H / 2 / Math.tan(FOV * Math.PI / 360), u = (p.x - this.W / 2) / f, v = (this.H / 2 - p.y) / f, s = Math.sin(TILT), c = Math.cos(TILT), dy = v * c - s, dz = -v * s - c, k = C.y / Math.max(.05, -dy); return { x: C.x + u * k, y: C.z + dz * k }; },
  denReady() {
    if (this.over && !this.arena_) return !!this.den_?.me; const A = this.arena_ || this.arenaOpen(), Q = this.den_ ||= this.denStart(); if (this.over) { this.arenaShut(A); this.arena_ = null; return !!Q.me; }
    const now = performance.now(); A.seen = now; if (!A.t && !A.link.field) A.link.step(0, null, now); if (!A.me) return false; if (!Q.me || !A.t) this.denShow(A, Q, .02); return true;
  },

  // ---- yazılar
  denLand() {
    const draw = (x, X, Y, w, h) => { const k = w / (HX * 2); for (const b of BEDS) { x.fillStyle = '#7f9be0'; x.fillRect(X + (b.x - b.w + HX) * k, Y + (b.y - b.h + HY) * k, b.w * 2 * k, b.h * 2 * k); } x.fillStyle = this.arena_.phase === STEPS || this.arena_.phase === LIGHT ? '#ffb81f' : '#a8754a'; x.fillRect(X + w / 2 - k * 2.4, Y, k * 4.8, Math.max(3, k * 1.6)); };
    return { dot: '#5a628099', w: HX * 2, h: HY * 2, ox: HX, oy: HY, color: '#e9edffc0', places: [], draw, tone: id => id === this.arena_.id ? MINE : TONES[id % 9] };
  },
  // Haritanın altı: gecenin kaçıncı ışığı, online'da odadaki oyuncular.
  denNote() { const A = this.arena_, w = T.arena, l = [fill(T.den.lights, { n: Math.min(A.visits || 0, (A.visit || 0) + (A.phase === DAWN ? 0 : 1)), t: A.visits || 0 })]; if (this.mode?.id !== 'arena') return l; return A.link.online ? [...l, fill(w.people, { n: A.people }), ...(A.total > A.people ? [fill(w.bots, { n: A.total - A.people })] : [])] : [...l, w.offline]; },
  // Yazının yeri: dikte ekranda sıralamanın üstünde, yan telefonda haritanın sağında. snakePlace() tek kişilik oyunda sahneyi yeniden kurduğu için burada çağrılmaz.
  denText() { const { U, W, H } = this, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500; return H > W ? { x: W / 2, y: U * .43, z: U * .05, w: W * .92, lines: 1 } : { x: W * (tiny ? .35 : .4), y: H * (tiny ? .2 : .12), z: H * .05, w: W * (tiny ? .37 : .42), lines: 2 }; },
  denWord() {
    const A = this.arena_, Q = this.den_, w = T.den, M = A.me; if (A.hurt != null && M.state === 'yandi') return [this.lives > 0 ? w.caught : w.last, '#ffd0d6']; if (A.phase === DAWN) { const p = A.top?.[0]; return p ? [fill(w.morning, { n: this.arenaName(p) }), '#ffe27a'] : ['', '']; }
    if (A.phase === STEPS) return [`${w.warn} ${Math.max(1, Math.ceil(Q.left))}`, '#ffcb2e']; if (A.phase === LIGHT) return bedOf(M) ? [w.hidden, '#8dffa8'] : moving(M) && A.litFor < GRACE + .2 ? [w.freeze, '#ff8d9a'] : [w.still, '#8dffa8'];
    if (this.wait > 0) return ['', '']; if (A.dry && A.t - A.dry < 1.6) return [w.pick, '#fff']; if (A.visit > 1 || A.night) return ['', '']; if (A.t < 6) return [this.kol ? w.stick : this.touch ? w.touch : w.hand, '#fff']; if (!A.threw && A.t < 20) return [this.touch ? w.throw : w.fist, '#fff']; return ['', ''];
  },
  denDraw(x, dt = .016) {
    const { W, H } = this; if (!this.denReady()) { x.save(); x.fillStyle = '#232a5c'; x.fillRect(0, 0, W, H); boardText(x, T.arena.wait, { x: W / 2, y: H / 2, z: this.U * .05, w: W * .8, lines: 2 }); x.restore(); return; }
    const Q = this.den_, A = this.arena_, end = !!this.caught_, art = this.view?.scene?.render?.({ Q, C: this.denCam(), W, H, t: this.clock, dt, over: this.over, end: this.ending > 0 || end }); this.deep_ = !!art; x.save(); if (art) { x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); } else this.denFlat(x, Q); x.restore(); if (!A?.me || end || this.over) return;
    const M = A.me, P = null; x.save(); const others = this.arenaOthers(A).filter(p => Math.abs(p.x - M.x) < 20); this.arenaTags(x, M.state === 'yuru' ? [...others, M] : others, P); if (this.kol && A.dir != null) this.arenaArrow(x, A, P); this.arenaBoard(x, A, P); if (this.touch) this.denButton(x, A); const [s, c] = this.denWord(); const pen = s && this.arenaPen(x, A.hurt == null && A.phase === DAWN && A.top?.[0]); if (pen) boardText(pen, s, this.denText(), c); x.restore();
  },
  // Atma düğmesi: üstünde yastık, altında eldeki yastık sayısı kadar nokta. Yastık yoksa soluktur.
  denButton(x, A) {
    const B = actPlace(this), can = A.me.ammo > 0 && A.phase < LIGHT, r = B.r * (A.push ? .93 : 1), z = r * .36; x.save(); x.globalAlpha *= can ? .96 : .5; x.fillStyle = A.push ? '#ff7a1c' : '#7a2cff'; x.strokeStyle = '#fff'; x.lineWidth = r * .09; x.beginPath(); x.arc(B.x, B.y, r, 0, TAU); x.fill(); x.stroke(); x.save(); x.translate(B.x, B.y - r * .2); x.rotate(-.25); cushion(x, r * .5); x.restore();
    for (let i = 0; i < HOLD; i++) { x.beginPath(); x.arc(B.x + (i - 1) * r * .3, B.y + r * .32, r * .09, 0, TAU); x.fillStyle = i < A.me.ammo ? '#ffcb2e' : '#ffffff40'; x.fill(); } x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .3; x.strokeStyle = INK; const s = T.den.button, m = x.measureText(s).width, k = Math.min(1, r * 1.7 / m); x.translate(B.x, B.y + r * .68); x.scale(k, k); x.strokeText(s, 0, 0); x.fillStyle = '#fff'; x.fillText(s, 0, 0); x.restore();
  },

  // ---- üç boyut açılamazsa: aynı kameradan düz çizim
  denFlat(x, Q) {
    const { W, H } = this, at = (a, b, y) => this.denPoint(a, b, y), lit = Q.phase === LIGHT || Q.phase === DAWN, quad = (X, Z, w, h, c) => { x.fillStyle = c; x.beginPath(); for (const [a, b] of [[-w, -h], [w, -h], [w, h], [-w, h]]) { const p = at(X + a, Z + b); x.lineTo(p.x, p.y); } x.fill(); }; x.globalAlpha = this.touch ? 1 : .75; x.fillStyle = lit ? '#8a6a4a' : '#1a1f45'; x.fillRect(0, 0, W, H); quad(0, 0, HX, HY, lit ? '#d9a86c' : '#3b4687'); x.globalAlpha = 1;
    quad(0, -HY - .3, 2.2, .5, Q.phase === STEPS || lit ? '#ffe08a' : '#6b4a33'); for (const b of BEDS) { quad(b.x, b.y, b.w, b.h, lit ? '#fff3e0' : '#aab4e8'); quad(b.x, b.y - b.head * .9, b.w, b.h * .66, TONES[b.no % 9]); } for (const o of TOYS) { const p = at(o.x, o.y); x.fillStyle = '#e86fa8'; x.beginPath(); x.ellipse(p.x, p.y, o.r * p.s, o.r * p.s * .84, 0, 0, TAU); x.fill(); }
    const pad = (X, Z, y, a) => { const p = at(X, Z, y); x.save(); x.translate(p.x, p.y); x.rotate(a); cushion(x, p.s * .5); x.restore(); }; for (const f of Q.food) pad(f.x, f.y, .1, f.id); for (const o of [...Q.men, Q.me].sort((a, b) => a.z - b.z)) { const p = at(o.x, o.z), r = p.s * .62; x.globalAlpha = o.soft ? .7 : 1; if (o === Q.me && this.roomsBot) this.roomsBot(x, o.down ? 'robot-uzgun' : 'robot-merhaba', p.x, p.y - r, r * 4, { t: this.clock, seed: 1, tilt: 0 }); else { x.fillStyle = TONES[o.id % 9]; x.strokeStyle = INK; x.lineWidth = r * .15; x.beginPath(); x.roundRect(p.x - r * .8, p.y - r * 2.4, r * 1.6, r * 2.4, r * .6); x.fill(); x.stroke(); x.fillStyle = INK; x.fillRect(p.x - r * .55, p.y - r * 2.1, r * 1.1, r * .7); } x.globalAlpha = 1; if (o.ammo && !o.down) pad(o.x + .7, o.z, 1, .4); } for (const f of Q.fly) pad(f.x, f.y, f.h, this.clock * 12);
    if (Q.phase === LIGHT) { const p = at(0, -HY + 1), r = p.s; x.fillStyle = Q.who % 2 ? '#3f7dff' : '#ff5fa8'; x.strokeStyle = INK; x.lineWidth = r * .14; x.beginPath(); x.roundRect(p.x - r, p.y - r * 4, r * 2, r * 4, r * .7); x.fill(); x.stroke(); x.fillStyle = INK; x.fillRect(p.x - r * .75, p.y - r * 3.6, r * 1.5, r); }
  },
});
// Düz yastık: köşeleri sivri, kenarları içe çekik.
export function cushion(x, r) { x.beginPath(); x.moveTo(-r * 1.2, -r * .8); x.quadraticCurveTo(0, -r * .5, r * 1.2, -r * .8); x.quadraticCurveTo(r * .92, 0, r * 1.2, r * .8); x.quadraticCurveTo(0, r * .5, -r * 1.2, r * .8); x.quadraticCurveTo(-r * .92, 0, -r * 1.2, -r * .8); x.closePath(); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = r * .14; x.lineJoin = 'round'; x.fill(); x.stroke(); x.strokeStyle = '#9fb6ff'; x.lineWidth = r * .1; x.beginPath(); x.moveTo(-r * .6, -r * .3); x.quadraticCurveTo(0, -r * .15, r * .6, -r * .3); x.stroke(); }
