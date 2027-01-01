// Dünya Küresi: adı yazan ülke, şehir, köy ya da sokak dönen dünyada bulunur.
// Kamerada: tek elle çimdikle tutulan küre döner, iki el açılınca büyür, iki parmak savrulunca döner gider, uzatılan işaret parmağı bekleyince cevap verir.
// Veri ve sorular globe-data.js'te, görüntü globe3d.js'tedir. Her şey kendi sitemizden iner.
import { GAMES, Game, SPRITES } from './games.js';
import { pinchOf, squeeze } from './grab.js';
import { PLANS, TYPES, clamp, far, heading, toLines } from './globe-data.js';
import { project, unproject } from './globe3d.js';
import { T, fill } from '../i18n/oyun.js';
// Arkadaşının gönderdiği bağlantı (?meydan=...): bir kez, sayfa açılınca okunur. Bozuk bağlantıda oyun her zamanki gibi başlar.
export const call = { code: typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('meydan') || '' };
export const callLink = g => { const c = g?.globeCode?.(); return c ? '?meydan=' + c : ''; };
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', KM = 6371, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ease = t => t * t * (3 - 2 * t), HOLD = 1.1, NEAREST = 16000, VILLAGE = 1500, FARTHEST = .3, HOME = .41;
const MODES = { sampiyona: [60, 120, 190], ulke: [40, 75, 105], sehir: [50, 100, 150], koy: [50, 110, 170], sokak: [50, 110, 170] };
GAMES.push({ id: 'globe', icon: 'yerkure', art: ['robot-sevinc', 'robot-dusun'], front: true, load: root => import('./globe3d.js').then(m => m.open(root)), modes: [...Object.entries(MODES).map(([id, stars]) => ({ id, stars })), { id: 'sure', def: { time: 180 }, stars: [40, 90, 150] }] });
if (!SPRITES.includes('yerkure')) SPRITES.push('yerkure');
// Parmaklar: iki parmak (işaret ve orta) kürenin savrulması, yalnız işaret parmağı gösterme.
export function fingers({ l }) { const d = (a, b) => Math.hypot(l[a].x - l[b].x, l[a].y - l[b].y), up = (t, p) => d(t, 0) > d(p, 0) * 1.12, i = up(8, 6), m = up(12, 10), r = up(16, 14), k = up(20, 18); return i && m && !r && !k ? 'iki' : i && !m && !r && !k ? 'bir' : ''; }
// Sorudan alınan puan: ilk denemede ve çabuk bulan çok alır, en az taban puanın onda dördü kalır.
export const reward = (type, tries, left) => Math.round(TYPES[type].base * Math.max(.4, 1 - .15 * tries)) + Math.round(TYPES[type].base * .6 * clamp(left, 0, 1));

Object.assign(Game.prototype, {
  globeScene() { const s = this.view?.scene; if (s?.globe) this.globeLast = s; return this.globeLast || null; },
  globeStart() { const plan = PLANS[this.mode?.id] || PLANS.sampiyona, C = this.def.time ? '' : call.code; this.globe_ = { n: -1, total: this.def.time ? 0 : plan.length, plan, list: [], call: C, rival: 0, used: new Set(), got: [], phase: 'yukle', pt: 0, v: { lon: 20, lat: 25, z: HOME }, vx: 0, vy: 0, fly: null, pins: [], tries: 0, left: 0, word: '', no: 9, dwell: 0, turned: 0, zoomed: 0, hands: new Map() }; if (C) this.key += '-meydan'; },
  // Yan telefonda soru kartı puan ile "Oyunlar" düğmesinin arasına sığar.
  globePlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.6;
    return wide ? { X: W / 2, Y: H * .57, text: { x: W * .36, y: H * .105, z: H * .078, w: W * .41, lines: 1 }, sub: H * .175, tip: W * .44, dots: { x: W * .36, y: H * .228 }, plus: [{ id: 'yakin', x: W - U * .1, y: H * .44 }, { id: 'uzak', x: W - U * .1, y: H * .6 }], r: U * .062, self: { x: U * .17, y: H - U * .17 } } : { X: W / 2, Y: H * (slim ? .56 : .6), text: { x: W / 2, y: U * (slim ? .44 : .38), z: U * .085, w: W * .93, lines: 1 }, sub: U * (slim ? .525 : .455), tip: W * .86, dots: { x: W / 2, y: U * (slim ? .59 : .515) }, plus: [{ id: 'yakin', x: W - U * .085, y: H * .5 }, { id: 'uzak', x: W - U * .085, y: H * .5 + U * .15 }], r: U * .056, self: { x: U * .17, y: H - U * .42 } };
  },
  globeView() { const P = this.globePlace(), { v } = this.globe_; return { lon: v.lon, lat: v.lat, R: v.z * this.U, X: P.X, Y: P.Y }; },
  // Sıradaki sorular arkada hazırlanır: hep iki soru önde.
  globeFill(A) {
    const Q = this.globe_; if (Q.call && !Q.opened) { if (!Q.filling) { Q.filling = true; A.unpack(Q.call).catch(e => (console.warn(e), null)).then(d => { Q.filling = false; Q.opened = true; if (d) { Q.list = d.list; Q.total = d.list.length; Q.rival = d.score; } else { Q.call = ''; this.key = this.key.replace('-meydan', ''); } if (call.code) call.code = ''; }); } return; }
    if (Q.filling || Q.list.length > Q.n + 2 || Q.total && Q.list.length >= Q.total) return; Q.filling = true; const i = Q.list.length, type = Q.plan[i % Q.plan.length];
    A.ask(type, Q.used, Math.random, i < 3 || type === 'sehir' && this.mode?.id === 'sure').then(q => { Q.list.push(q); Q.filling = false; Q.bad = 0; }, e => { console.warn(e); Q.filling = false; if (++Q.bad > 3) Q.failed = true; });
  },
  globeNext() { const Q = this.globe_; Q.n++; const q = Q.q = Q.list[Q.n]; Object.assign(Q, { phase: 'sor', pt: 0, pins: [], tries: 0, left: TYPES[q.type].time, no: 9, dwell: 0, aim: null, hot: false }); q.key = Q.n; q.show = q.won = false; if (Q.n) this.globeFly(Q.v.lon, clamp(Q.v.lat, -40, 50), HOME, 1.1); this.say('whoosh', .9); },
  // Kamera uçuşu: uzak yere giderken önce yükselir, sonra iner.
  globeFly(lon, lat, z, time = 1.8) { const Q = this.globe_, { v } = Q; let d = lon - v.lon; while (d > 180) d -= 360; while (d < -180) d += 360; const way = Math.hypot(d, lat - v.lat) * Math.PI / 180, up = Math.max(0, Math.log(Math.max(1, way * Math.min(v.z, z) * .6))); Q.vx = Q.vy = 0; Q.fly = { t: 0, time, a: { ...v }, b: { lon: v.lon + d, lat, z }, up }; },
  globeMove(dx, dy, dt) { const Q = this.globe_, { v } = Q, k = 180 / Math.PI / (v.z * this.U); Q.fly = null; const a = -dx * k / Math.max(.25, Math.cos(v.lat * Math.PI / 180)), b = dy * k; v.lon += a; v.lat = clamp(v.lat + b, -84, 84); if (v.lon > 180) v.lon -= 360; if (v.lon < -180) v.lon += 360; if (dt > 0) { Q.vx += (a / dt - Q.vx) * .4; Q.vy += (b / dt - Q.vy) * .4; } Q.turned += Math.hypot(dx, dy) / this.U; },
  // Parmakların arasındaki yer yakınlaşırken yerinde kalır.
  globeZoom(f, X, Y) { const Q = this.globe_, { v } = Q; Q.fly = null; const p = unproject(this.globeView(), X, Y), was = v.z; const A = this.globeScene()?.atlas, most = A?.cityAt(v.lon, v.lat) ? NEAREST : Math.max(VILLAGE, Math.min(v.z, NEAREST)); v.z = clamp(v.z * f, FARTHEST, most); Q.zoomed += Math.abs(Math.log(v.z / was)); if (!p) return; for (let i = 0; i < 2; i++) { const o = project(this.globeView(), p.lon, p.lat); if (o.z < .2) return; const n = Q.turned, { vx, vy } = Q; this.globeMove(X - o.x, Y - o.y, 0); Object.assign(Q, { turned: n, vx, vy }); } },

  globe(dt, hands) {
    this.stars = this.mode?.stars || MODES.sampiyona; if (!this.globe_) this.globeStart(); const Q = this.globe_, A = this.globeScene()?.atlas; Q.pt += dt; Q.no += dt; if (!A) return; this.globeFill(A);
    if (Q.phase === 'yukle') { if (Q.list.length > Q.n + 1) this.globeNext(); else if (this.def.time) this.left = Math.min(this.def.time, this.left + dt); this.globeHands(dt, hands); this.globeDrift(dt); return; }
    if (Q.phase === 'sor') { Q.left -= dt; this.globeHands(dt, hands); if (Q.phase === 'sor' && Q.left <= 0) this.globeReveal(false); }
    else { this.globePad = null; if (Q.pt > (Q.phase === 'bildi' ? 3.1 : 3.9)) { if (Q.total && Q.n + 1 >= Q.total) { if (!this.over) this.finish(); return; } if (Q.list.length > Q.n + 1) this.globeNext(); else Object.assign(Q, { phase: 'yukle', pt: 0 }); } }
    this.globeDrift(dt);
  },
  globeDrift(dt) {
    const Q = this.globe_, { v } = Q; if (Q.fly) { const f = Q.fly, u = Math.min(1, (f.t += dt) / f.time), k = ease(u), m = ease(clamp(u * 1.15, 0, 1)); v.lon = f.a.lon + (f.b.lon - f.a.lon) * m; v.lat = f.a.lat + (f.b.lat - f.a.lat) * m; v.z = Math.max(FARTHEST, Math.exp(Math.log(f.a.z) + (Math.log(f.b.z) - Math.log(f.a.z)) * k - f.up * Math.sin(Math.PI * k) ** 1.2)); if (u >= 1) { Q.fly = null; v.lon = ((v.lon + 540) % 360) - 180; } return; }
    if (!Q.held) { const k = Math.exp(-dt * 1.9); v.lon += Q.vx * dt; v.lat = clamp(v.lat + Q.vy * dt, -84, 84); Q.vx *= k; Q.vy *= k; if (v.lon > 180) v.lon -= 360; if (v.lon < -180) v.lon += 360; }
    if (Q.phase === 'yukle' && !Q.turned) v.lon -= dt * 9;
  },
  globeHands(dt, hands) {
    const Q = this.globe_, { U } = this; Q.held = false; Q.link = null;
    if (this.touch) { this.globeTouch(dt); return; }
    const live = hands.filter(h => !h.lost), ids = new Set(live.map(h => h.id)); for (const k of Q.hands.keys()) if (!ids.has(k)) Q.hands.delete(k);
    const S = live.map(h => { let s = Q.hands.get(h.id); if (!s) Q.hands.set(h.id, s = { shut: false, high: 0, since: 0, x: 0, y: 0 }); const p = pinchOf(h); squeeze(s, p, dt); const f = fingers(h), mode = s.shut && f !== 'iki' ? 'tut' : f; const at = mode === 'iki' ? { x: (h.l[8].x + h.l[12].x) / 2, y: (h.l[8].y + h.l[12].y) / 2 } : { x: p.x, y: p.y }; const was = s.mode === mode ? { x: s.x, y: s.y } : null; Object.assign(s, { mode, ...at }); return { h, s, mode, at, was }; }), held = S.filter(a => a.mode === 'tut');
    if (held.length > 1) { const [a, b] = held, d = Math.max(U * .05, D(a.at, b.at)), mid = { x: (a.at.x + b.at.x) / 2, y: (a.at.y + b.at.y) / 2 }; Q.link = [a.at, b.at]; Q.held = true; Q.vx = Q.vy = 0; if (a.was && b.was) { const o = Math.max(U * .05, D(a.was, b.was)); if (Math.abs(d / o - 1) > .004) this.globeZoom(clamp(d / o, .8, 1.25) ** 1.9, mid.x, mid.y); this.globeMove(mid.x - (a.was.x + b.was.x) / 2, mid.y - (a.was.y + b.was.y) / 2, 0); } Q.dwell = 0; return; }
    const one = held[0] || S.find(a => a.mode === 'iki'); if (one) { Q.held = true; Q.link = [one.at]; if (one.was) { const k = one.mode === 'iki' ? 1.5 : 1; this.globeMove((one.at.x - one.was.x) * k, (one.at.y - one.was.y) * k, dt); } Q.dwell = 0; return; }
    // Gösterme: parmak aynı yerde bekleyince cevap verilir. Aynı yere ikinci kez cevap için parmak oradan ayrılmalıdır.
    const pt = S.find(a => a.mode === 'bir'); if (!pt || Q.phase !== 'sor') { Q.dwell = 0; Q.aim = null; return; } const tip = pt.h.l[8]; if (Q.stay && D(Q.stay, tip) > U * .07) Q.stay = null; if (!Q.aim || D(Q.aim, tip) > U * .032) { Q.aim = { x: tip.x, y: tip.y }; Q.dwell = 0; } if (Q.stay || Math.abs(Q.vx) * Q.v.z > 4) return; Q.vx = Q.vy = 0; Q.dwell += dt / HOLD; if (Q.dwell >= 1) { Q.dwell = 0; Q.stay = { x: tip.x, y: tip.y }; this.globeGuess(Q.aim.x, Q.aim.y); }
  },
  // Dokunma, fare ve tuşlar (touch.js doldurur): { pts, taps, wheel, keys: { x, y, z }, go }.
  globeTouch(dt) {
    const Q = this.globe_, P = this.globePad, { U, W, H } = this; if (!P) { Q.pts = null; return; } this.globePad = null; const place = this.globePlace(), on = p => place.plus.find(b => D(b, p) < place.r * 1.25);
    const pts = P.pts.filter(p => !on({ x: p.x0, y: p.y0 })), was = Q.pts || new Map(), o = p => was.get(p.id); Q.pts = new Map(pts.map(p => [p.id, { x: p.x, y: p.y }])); Q.held = pts.length > 0;
    if (pts.length > 1) { const [a, b] = pts, p = o(a), q = o(b); Q.vx = Q.vy = 0; if (p && q) { const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, k = Math.max(8, D(a, b)) / Math.max(8, D(p, q)); if (k !== 1) this.globeZoom(k, mid.x, mid.y); this.globeMove(mid.x - (p.x + q.x) / 2, mid.y - (p.y + q.y) / 2, 0); } }
    else if (pts.length) { const p = pts[0], q = o(p); if (q && (p.x !== q.x || p.y !== q.y)) this.globeMove(p.x - q.x, p.y - q.y, dt); else { const k = Math.exp(-dt * 12); Q.vx *= k; Q.vy *= k; } }
    let z = P.keys.z; for (const p of P.pts) { const b = on({ x: p.x0, y: p.y0 }); if (b) z += b.id === 'yakin' ? 1 : -1; } if (z) this.globeZoom(Math.exp(clamp(z, -1, 1) * dt * 1.9), place.X, place.Y); if (P.wheel) this.globeZoom(Math.exp(-P.wheel * .0032), P.at?.x ?? place.X, P.at?.y ?? place.Y);
    if (P.keys.x || P.keys.y) { this.globeMove(-P.keys.x * U * .8 * dt, -P.keys.y * U * .8 * dt, 0); Q.keyed = this.clock; } if (P.go) { Q.keyed = this.clock; this.globeGuess(place.X, place.Y); return; }
    for (const p of P.taps) { if (on(p)) { this.globeZoom(on(p).id === 'yakin' ? 1.25 : .8, place.X, place.Y); continue; } this.globeGuess(p.x, p.y); return; }
  },
  globeGuess(x, y) {
    const Q = this.globe_, { U } = this, v = this.globeView(), g = unproject(v, x, y), A = this.globeScene().atlas; if (Q.phase !== 'sor' || !g) return; const q = Q.q, w = T.globeWords, tell = (s, hot = false) => { Q.word = s; Q.no = 0; Q.hot = hot; }, kmPx = KM / v.R, tol = U * .055 * kmPx, d = q.type === 'sokak' ? toLines(q.lines, g.lon, g.lat) : far(g.lon, g.lat, q.x, q.y); let right = false, close = false, name = '';
    if (q.type === 'ulke') { const l = A.landAt(g.lon, g.lat), near = d < tol * .6; right = l?.cc === q.cc || near; if (!right && !l) { tell(w.deniz); this.say('tick', .7); return; } name = l?.name; }
    else {
      const { cap } = TYPES[q.type], least = { sehir: 12, koy: 1.6, sokak: .014 }[q.type]; right = d <= least || d <= Math.min(cap, tol); close = !right && d <= tol * 1.3;
      // Aynı ülkede aynı adı taşıyan başka köy de doğrudur: kimse hangisinin sorulduğunu bilemez.
      if (!right && q.type !== 'sokak') { const t = this.globeScene().net?.tags?.filter(t => t.p).map(t => [far(g.lon, g.lat, t.lon, t.lat), t]).sort((a, b) => a[0] - b[0])[0]; if (t && t[0] < Math.min(tol, cap)) { if (t[1].name === q.name && t[1].p.cc === q.cc) { right = true; q.x = t[1].lon; q.y = t[1].lat; q.region = t[1].p.region || q.region; } else name = t[1].name; } }
    }
    if (right) { const pts = reward(q.type, Q.tries, Q.left / TYPES[q.type].time); Q.got.push(pts); this.gain(pts, x, y - U * .08); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); this.burst(x, y, '#ffd83d', 20); this.globeReveal(true); return; }
    if (close) { tell(w.yaklas, true); this.say('tick', 1.3); this.globeFly(g.lon, g.lat, Math.min(NEAREST, Q.v.z * 4), .9); return; }
    Q.tries++; this.series = 0; const n = d < 1 ? Math.max(10, Math.round(d * 100) * 10) : Math.round(d), km = d < 1 ? w.metre : w.km; Q.pins.push({ lon: g.lon, lat: g.lat }); if (Q.pins.length > 6) Q.pins.shift(); tell(fill(name ? w.orasi : w.uzak, { x: name, n: n.toLocaleString(A.lang), b: km })); Q.point = this.clock; this.say('miss', .8);
  },
  globeReveal(won) { const Q = this.globe_, q = Q.q; q.show = true; q.won = won; if (!won) { Q.got.push(0); this.say('miss', .6); } else if (Q.got.length % 3 === 0) this.confetti(); Object.assign(Q, { phase: won ? 'bildi' : 'kacti', pt: 0, no: 9, dwell: 0, aim: null }); const z = { ulke: 1.15, sehir: 9, koy: 75, sokak: 1900 }[q.type]; this.globeFly(q.x, clamp(q.y, -80, 80), won ? Math.max(z * .7, Math.min(Q.v.z, z * 3)) : z, won ? 1 : 2.1); },
  // Yeni oyunda da aynı sorular: bağlantıyla paylaşılır.
  globeCode() { const Q = this.globe_, A = this.globeScene()?.atlas; return Q && A && this.over && Q.total && Q.list.length >= Q.total ? A.pack(Q.list.slice(0, Q.total), this.score) : ''; },

  // ---- çizim
  globeWord() {
    const Q = this.globe_, w = T.globeWords, q = Q.q; if (Q.failed) return [w.inmedi, '']; if (Q.phase === 'yukle' || !q) return [w.hazirla, '']; const A = this.globeScene().atlas, part = 1 - Q.left / TYPES[q.type].time, land = A.name(q.cc), city = q.city && A.cityName(q.city);
    if (Q.phase !== 'sor') return [fill(w[Q.phase], { x: q.name }), [q.region !== q.name && q.region, city, q.type !== 'ulke' && land].filter(Boolean).join(' · ')];
    const where = q.type === 'ulke' ? '' : q.type === 'sokak' ? city : q.type === 'koy' ? [part > .25 && q.region, land].filter(Boolean).join(', ') : part > .35 ? land : ''; return [fill(w.nerede, { x: q.name }), [w[q.type], where].filter(Boolean).join(' · ')];
  },
  globeTip() { const Q = this.globe_, w = T.globeWords; if (Q.no < 2.6) return Q.word; if (Q.phase !== 'sor') return ''; if (Q.turned < .5) return w[this.touch ? 'dokCevir' : 'elCevir']; if (Q.zoomed < 1.2) return w[this.touch ? 'dokBuyut' : 'elBuyut']; return Q.n < 2 && !Q.got.length && !Q.tries ? w[this.touch ? 'dokSec' : 'elSec'] : ''; },
  globeDraw(x, dt) {
    const Q = this.globe_, S = this.globeScene(), { U, W, H } = this, cam = !this.touch, t = this.clock; if (!Q || !S || this.over) { if (S && !this.over) this.globeSky(x, t, cam); return; } const P = this.globePlace(), v = this.globeView(), q = Q.q; x.save(); x.lineCap = x.lineJoin = 'round'; if (!cam) this.globeSky(x, t); else if (v.R < Math.hypot(W, H) * .6) { x.globalAlpha = .28; x.fillStyle = '#080a1e'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (S.alive) x.drawImage(S.render(v, W, H, t, dt), 0, 0, W, H); else S.flat(x, v); S.map(x, v, W, H, U, t, q && { ...q });
    for (const p of Q.pins) { const o = project(v, p.lon, p.lat); if (o.z > .05) { x.strokeStyle = INK; x.lineWidth = U * .014; const r = U * .014; for (const c of [[INK, .014], ['#ff5a6e', .007]]) { x.strokeStyle = c[0]; x.lineWidth = U * c[1]; x.beginPath(); x.moveTo(o.x - r, o.y - r); x.lineTo(o.x + r, o.y + r); x.moveTo(o.x + r, o.y - r); x.lineTo(o.x - r, o.y + r); x.stroke(); } } }
    if (q?.show) this.globeMark(x, v, q, t); else if (q && Q.phase === 'sor') this.globeArrow(x, v, q, t, P);
    if (!cam && t - (Q.keyed ?? -9) < 6) { x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.beginPath(); x.arc(P.X, P.Y, U * .03, 0, TAU); x.moveTo(P.X - U * .05, P.Y); x.lineTo(P.X + U * .05, P.Y); x.moveTo(P.X, P.Y - U * .05); x.lineTo(P.X, P.Y + U * .05); x.stroke(); }
    if (cam && v.R > U * .62 && this.view?.frame) this.globeSelf(x, P.self, U * .13);
    this.globeCard(x, P, Q); if (!cam) for (const b of P.plus) { x.globalAlpha = .88; x.beginPath(); x.arc(b.x, b.y, P.r, 0, TAU); x.fillStyle = '#0d0a16'; x.fill(); x.strokeStyle = '#ffffff90'; x.lineWidth = U * .004; x.stroke(); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = P.r * .2; x.beginPath(); x.moveTo(b.x - P.r * .42, b.y); x.lineTo(b.x + P.r * .42, b.y); if (b.id === 'yakin') { x.moveTo(b.x, b.y - P.r * .42); x.lineTo(b.x, b.y + P.r * .42); } x.stroke(); }
    // Harita verisinin sahipleri: lisans gereği haritayla birlikte görünür.
    x.font = `500 ${U * .0185}px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.globalAlpha = .8; x.lineWidth = U * .005; x.strokeStyle = '#0d0a16'; const c = '© OpenStreetMap · Overture · Copernicus Sentinel-2 (ESA WorldCover)'; x.strokeText(c, U * .02, H - U * .018); x.fillStyle = '#fff'; x.fillText(c, U * .02, H - U * .018); x.restore();
  },
  globeSky(x, t) { const { W, H, U } = this, g = x.createRadialGradient(W / 2, H * .55, U * .2, W / 2, H * .55, Math.hypot(W, H) * .6); g.addColorStop(0, '#16265c'); g.addColorStop(.6, '#0a1030'); g.addColorStop(1, '#050614'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6; x.globalAlpha = .35 + .5 * Math.sin(t * (.6 + i % 5 * .25) + i) ** 2; x.beginPath(); x.arc((a - Math.floor(a)) * W, (b - Math.floor(b)) * H, U * (.0012 + .0018 * (i % 3) / 2), 0, TAU); x.fill(); } x.globalAlpha = 1; },
  // Soru kartı: video dik izlenirken de okunsun diye büyük, koyu zeminde.
  globeCard(x, P, Q) {
    const { U } = this, [a, b] = this.globeWord(), q = Q.q, { text } = P, won = Q.phase === 'bildi', tip = this.globeTip(); x.font = `800 ${text.z}px ${FONT}`; let z = text.z; const m = x.measureText(a).width; if (m > text.w - U * .06) z *= (text.w - U * .06) / m; x.font = `600 ${z * .5}px ${FONT}`; const w = Math.min(text.w, Math.max(Math.min(m, text.w - U * .06), x.measureText(b).width) + U * .09), top = text.y - text.z * .68, bot = (b ? P.sub : text.y) + text.z * (b ? .42 : .68);
    x.globalAlpha = .82; x.beginPath(); x.roundRect(text.x - w / 2, top, w, bot - top, U * .04); x.fillStyle = won ? '#0c5a33' : Q.phase === 'kacti' ? '#5a1f2c' : '#150f2b'; x.fill(); x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${z}px ${FONT}`; x.fillStyle = won ? '#b8ffc6' : '#fff'; x.fillText(a, text.x, text.y); if (b) { const s = text.z * .48; x.font = `600 ${s}px ${FONT}`; x.fillStyle = '#ffd98a'; x.fillText(b, text.x, P.sub, w - U * .04); }
    if (Q.phase === 'sor') { const f = clamp(Q.left / TYPES[q.type].time, 0, 1), y = bot + U * .012, full = w * .9; x.fillStyle = '#150f2bc0'; x.beginPath(); x.roundRect(text.x - full / 2, y, full, U * .013, U * .0065); x.fill(); if (f > .02) { x.fillStyle = f < .25 ? '#ff5a6e' : '#67f4dc'; x.beginPath(); x.roundRect(text.x - full / 2, y, full * f, U * .013, U * .0065); x.fill(); } }
    if (Q.total) for (let i = 0; i < Q.total; i++) { const r = U * .009, X = text.x + (i - (Q.total - 1) / 2) * r * 3.2, now = i === Q.n && Q.phase === 'sor'; x.beginPath(); x.arc(X, P.dots.y + U * .022, r * (now ? 1.3 : 1), 0, TAU); x.fillStyle = Q.got[i] ? '#34e07a' : Q.got[i] === 0 ? '#ff5a6e' : now ? '#fff' : '#ffffff60'; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .35; x.stroke(); }
    if (Q.rival) { x.font = `700 ${U * .032}px ${FONT}`; x.lineWidth = U * .008; x.strokeStyle = INK; const s = fill(T.globeWords.rakip, { n: Q.rival }), Y = P.dots.y + U * .056; x.strokeText(s, text.x, Y); x.fillStyle = '#9fe9ff'; x.fillText(s, text.x, Y); }
    if (tip) { const s = Math.min(U * .044, U * .044 * P.tip / (x.font = `700 ${U * .044}px ${FONT}`, x.measureText(tip).width)), y = P.dots.y + U * (Q.rival ? .115 : .085); x.font = `700 ${s}px ${FONT}`; const w = x.measureText(tip).width + U * .05; x.globalAlpha = .78; x.fillStyle = '#150f2b'; x.beginPath(); x.roundRect(text.x - w / 2, y - U * .034, w, U * .068, U * .034); x.fill(); x.globalAlpha = 1; x.fillStyle = Q.no < 2.6 ? Q.hot ? '#ffe14d' : '#ffc0c8' : '#fff'; x.fillText(tip, text.x, y); }
  },
  globeMark(x, v, q, t) { const { U } = this, o = project(v, q.x, q.y); if (o.z < .03) return; const b = Math.abs(Math.sin(t * 3.4)) * U * .02, c = q.won ? '#34e07a' : '#ffcb2e', r = U * .032; x.save(); x.globalAlpha = .5 * (1 - t * .8 % 1); x.strokeStyle = c; x.lineWidth = U * .008; x.beginPath(); x.arc(o.x, o.y, U * .02 + U * .09 * (t * .8 % 1), 0, TAU); x.stroke(); x.globalAlpha = 1; if (q.type !== 'sokak' && q.type !== 'ulke') { x.font = `800 ${U * .046}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = U * .012; x.strokeStyle = INK; x.strokeText(q.name, o.x, o.y + U * .045); x.fillStyle = '#fff'; x.fillText(q.name, o.x, o.y + U * .045); } x.translate(o.x, o.y - b); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-r * .3, -r * .9, -r, -r * 1.2, -r, -r * 2); x.arc(0, -r * 2, r, Math.PI, 0); x.bezierCurveTo(r, -r * 1.2, r * .3, -r * .9, 0, 0); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .006; x.stroke(); x.beginPath(); x.arc(0, -r * 2, r * .42, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.restore(); },
  // Yardım: süre ilerleyince ya da yanlış cevaptan sonra aranan yere doğru bir ok çıkar; yer ekrandaysa çevresinde geniş bir halka yanar.
  globeArrow(x, v, q, t, P) {
    const Q = this.globe_, { U, W, H } = this, part = 1 - Q.left / TYPES[q.type].time, late = { ulke: .5, sehir: .55, koy: .45, sokak: .2 }[q.type], recent = Q.point !== undefined && t - Q.point < 3.2; if (part < late && !recent) return; const city = q.type === 'sokak' && this.globeScene().atlas.streets[q.city], inside = city && Math.abs(v.lon - city[0] - city[2] / 2) < city[2] * .6 && Math.abs(v.lat - city[1] - city[3] / 2) < city[3] * .6; if (q.type === 'sokak' && inside && part < .5 && !recent) return;
    const gx = city && !inside ? city[0] + city[2] / 2 : q.x, gy = city && !inside ? city[1] + city[3] / 2 : q.y, o = project(v, gx, gy), on = o.z > .1 && o.x > W * .06 && o.x < W * .94 && o.y > P.dots.y + U * .1 && o.y < H - U * .08; x.save();
    if (on) { if (part >= late) { const s = Math.sin(Q.n * 7.3) * U * .05, k = Math.cos(Q.n * 5.1) * U * .05, r = U * (.15 + .012 * Math.sin(t * 5)); x.setLineDash([U * .03, U * .022]); x.lineDashOffset = -t * U * .05; for (const [c, w] of [[INK, .014], ['#ffe14d', .008]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(o.x + s, o.y + k, r, 0, TAU); x.stroke(); } } x.restore(); return; }
    const a = heading(v.lon, v.lat, gx, gy), d = Math.min(v.R * .72, U * .33), X = P.X + Math.sin(a) * d, Y = P.Y - Math.cos(a) * d, b = U * .012 * Math.sin(t * 6); x.translate(X + Math.sin(a) * b, Y - Math.cos(a) * b); x.rotate(a); x.beginPath(); x.moveTo(0, -U * .05); x.lineTo(U * .038, U * .005); x.lineTo(U * .015, U * .002); x.lineTo(U * .015, U * .045); x.lineTo(-U * .015, U * .045); x.lineTo(-U * .015, U * .002); x.lineTo(-U * .038, U * .005); x.closePath(); x.fillStyle = '#ffe14d'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke(); x.restore();
  },
  // Harita ekranı kaplayınca oyuncu videoda küçük bir yuvarlakta görünmeye devam eder.
  globeSelf(x, p, r) { const f = this.view.frame, s = Math.min(f.width, f.height), sy = Math.min(f.height - s, f.height * .08); x.save(); x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.save(); x.clip(); x.drawImage(f, (f.width - s) / 2, sy, s, s, p.x - r, p.y - r, r * 2, r * 2); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = r * .07; x.stroke(); x.restore(); },
  globeFront(x) { const Q = this.globe_, { U } = this; if (!Q || this.over) return; x.save(); x.lineCap = 'round'; if (Q.link) { const L = Q.link; if (L[1]) for (const [c, w] of [[INK, .012], ['#67f4dc', .006]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(L[0].x, L[0].y); x.lineTo(L[1].x, L[1].y); x.stroke(); } for (const p of L) { x.beginPath(); x.arc(p.x, p.y, U * .018, 0, TAU); x.fillStyle = '#67f4dcb0'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke(); } } if (Q.aim) { const p = Q.aim; for (const [c, w, n] of [[INK, .016, 1], ['#ffffff90', .009, 1], ['#ffcb2e', .010, Q.dwell]]) if (n > .02) { x.beginPath(); x.arc(p.x, p.y, U * .034, -TAU / 4, -TAU / 4 + TAU * n); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } } x.restore(); },
});
export { MODES as GLOBE_MODES };
