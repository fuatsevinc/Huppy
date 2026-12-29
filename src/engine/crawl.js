// Telli Hayvanlar: iki elin parmakları birleşip açılınca havada bir tel yerine uzun bir hayvan gerilir. Dokununca titrer, şarkı söyler ve kendi telli çalgısının sesini verir.
// Uzun hayvan kalın, kısa hayvan ince ses çıkarır. Yerler ekran oranıyla (0..1) saklanır; ekran dönünce hayvanlar kalır.
import { T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES, hasSprite, sprite } from './games.js';
import { COLORS, SONGS, noteName } from './music.js';
import { pinched } from './sketch.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
// Resmin bölümleri (tools/yaban/telli.py): kuyruk ve baş olduğu gibi kalır, gövde yinelenir (rep) ya da uzar. steps: yürüyüşün kaç adımı çizili; resmin ikinci yarısında ağız açıktır. neck: başın eğilmeye başladığı yer, uçtan geriye. wire: çalgının sesi.
export const TALL = 190, BEASTS = [
  { id: 'yilan', tail: 200, mid: 120, head: 110, steps: 1, rep: true, wire: 'akustik', c: '#ff9a4d' },
  { id: 'tirtil', tail: 180, mid: 112, head: 100, rep: true, wire: 'ukulele', c: '#a6ec3e' },
  { id: 'kertenkele', tail: 60, mid: 160, head: 260, wire: 'baglama', c: '#2fe0d8' },
  { id: 'timsah', tail: 60, mid: 160, head: 300, neck: 150, wire: 'bas', shift: -12, c: '#9bd45a' },
  { id: 'kirkayak', tail: 170, mid: 160, head: 110, rep: true, wire: 'banjo', c: '#ff8a4a' },
  { id: 'solucan', tail: 120, mid: 120, head: 200, steps: 1, rep: true, wire: 'arp', c: '#ff9cc0' },
  { id: 'semender', tail: 60, mid: 170, head: 255, wire: 'elektro', c: '#ffd21f' },
  { id: 'bukalemun', tail: 90, mid: 110, head: 245, wire: 'kanun', c: '#ff7ad0' },
];
const art = b => 'uzun-' + b.id, tunes = ['yildiz', 'jingle', 'saints'];
GAMES.splice(GAMES.findIndex(g => g.id === 'drums'), 0, { id: 'crawl', icon: 'uzun-simge', free: true, fingers: true, music: true, bare: true, art: BEASTS.map(art), modes: [{ id: 'serbest' }, { id: 'arp', how: 'crawlHarp' }, ...tunes.map(id => ({ id, song: id, how: 'crawlTune' }))] });
SPRITES.push('uzun-simge');

// Do majör beşli dizi: hangi hayvanlar birlikte çalınsa uyar. ROW: sıralı sürümdeki sekiz hayvanın notaları.
export const NOTES = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76], ROW = [60, 62, 64, 65, 67, 69, 71, 72], MOST = 8, LEAST = .16;
const SHORT = .2, LONG = 1.15, THICK = .036, TIPS = [4, 8, 12, 16, 20];
export const pitchOf = rel => NOTES[Math.round((1 - clamp((rel - SHORT) / (LONG - SHORT), 0, 1)) * (NOTES.length - 1))];
export const crossed = (a, b, p, q) => { const side = (a, b, p) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); return side(a, b, p) * side(a, b, q) < 0 && side(p, q, a) * side(p, q, b) < 0; };
export const nearLine = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return { t, d: Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) }; };

// Hayvanı a (kuyruk) ile b (baş) arasına çizer. R gövdenin yarı kalınlığı, amp titremenin boyu, age vuruştan beri geçen süre.
export function drawBeast(x, img, B, a, b, R, { clock = 0, amp = 0, age = 9, at = .5, sing = false, seed = 0, step = 0 } = {}) {
  const L = D(a, b); if (L < 2) return; const W = B.tail + B.mid + B.head, k = Math.min(R / 30, L / (B.tail + B.head + B.mid * .85)), px = img.width / W, rows = B.steps || 4, h = img.height / rows / 2, row = ((Math.floor(step) % rows + rows) % rows + (sing ? rows : 0)) * h, all = L / k, e = all - B.tail - B.head, n = B.rep ? Math.max(1, Math.round(e / B.mid)) : 1;
  const from = u => u < B.tail ? u : u > all - B.head ? W - all + u : B.tail + (u - B.tail) / e * n % 1 * B.mid;
  const th = Math.atan2(b.y - a.y, b.x - a.x), flip = Math.cos(th) < -.01, c = Math.cos(th), s = Math.sin(th), r = R * Math.min(1, k * 30 / R), N = Math.max(6, Math.ceil(L / Math.max(6, R * .2))), ds = L / N;
  // Baş, dik duran hayvanda bile yana bakar.
  const flat = flip ? Math.PI * Math.sign(th || 1) : 0, turn = clamp((flat - th) * .6, -1.1, 1.1), neck = B.neck || 95, off = t => { const peak = t < at ? t / Math.max(at, .05) : (1 - t) / Math.max(1 - at, .05); return Math.sin(t * Math.PI) ** .7 * r * .34 * Math.sin(t * L / (r * 4.2) - clock * 2.4 + seed) + (amp ? amp * Math.sin(Math.min(1, peak) * Math.PI / 2) * (Math.sin(age * 46) + .4 * Math.sin(age * 71 + t * 9)) : 0); };
  let X = a.x, Y = a.y, was = null; const spot = t => { const o = off(t); return { x: a.x + (b.x - a.x) * t - s * o, y: a.y + (b.y - a.y) * t + c * o }; }; let p = spot(0);
  for (let i = 0; i < N; i++) {
    const q = spot((i + 1) / N), u = i * ds / k, left = all - u, z = clamp((neck + 75 - left) / 75, 0, 1), g = Math.atan2(q.y - p.y, q.x - p.x) + turn * z * z * (3 - 2 * z), d = D(p, q), bend = was == null ? 0 : Math.abs(g - was), nx = X + Math.cos(g) * d, ny = Y + Math.sin(g) * d, u0 = from(u), w = d + 1.4 + bend * r * 2.4, sw = w / d * ds / k * (u >= B.tail && left > B.head ? n * B.mid / e : 1);
    x.save(); x.translate(X, Y); x.rotate(g); if (flip) x.scale(1, -1); x.drawImage(img, clamp(u0 - (sw - sw * d / w) / 2, 0, W - .5) * px, row, Math.min(sw, W - u0) * px, h, -(w - d) / 2, -TALL * k / 2, Math.min(w, (W - u0) * k * w / d + 1), TALL * k); x.restore(); X = nx; Y = ny; p = q; was = g;
  }
}

Object.assign(Game.prototype, {
  crawlState() {
    if (this.crawl_) return this.crawl_; const S = this.crawl_ = { list: [], n: 0, i: 0 };
    if (this.mode.id === 'serbest') { const s = this.crawlNew({ x: this.W * .3, y: this.H * .4 }, { x: this.W * .3 + this.U * .72, y: this.H * .36 }); s.born = -9; if (this.W < this.H) { s.p = { x: .14, y: .4 }; s.q = { x: .82, y: .37 }; } }
    else ROW.forEach((m, i) => S.list.push(this.crawlMake(i, m, { row: i })));
    return S;
  },
  crawlMake(i, m, o) { return { B: i % BEASTS.length, m, amp: 0, at: .5, t0: -9, cool: 0, born: this.clock, inside: new Set(), ...o }; },
  // Uçların ekrandaki yeri. Sıralı sürümde yatay ekranda hayvanlar arp telleri gibi dik, dik ekranda üst üste yatay durur.
  // Sağ alt köşe boş kalır: küçük yatay telefonda Temizle ve kayıt düğmeleri oradadır.
  crawlEnds(s) {
    const { W, H } = this; if (s.row == null) return [{ x: s.p.x * W, y: s.p.y * H }, { x: s.q.x * W, y: s.q.y * H }];
    if (W > H) { const X = W * (.07 + .7 * s.row / (ROW.length - 1)); return [{ x: X, y: H * .95 }, { x: X, y: H * .27 }]; }
    const Y = H * (.83 - .57 * s.row / (ROW.length - 1)); return [{ x: W * .06, y: Y }, { x: W * .9, y: Y }];
  },
  crawlFit(q) { return { x: clamp(q.x / this.W, 0, 1), y: clamp(q.y / this.H, 0, 1) }; },
  // Yer dolunca en eski hayvan yürüyüp gider.
  crawlNew(a, b) { const S = this.crawl_, B = S.n++, s = this.crawlMake(B, 60, { p: this.crawlFit(a), q: this.crawlFit(b) }); this.crawlTune(s); S.list.push(s); const old = S.list.filter(s => !s.gone); if (old.length > MOST) old[0].gone = this.clock; return s; },
  crawlTune(s) { const [a, b] = this.crawlEnds(s), was = s.m; s.m = pitchOf(D(a, b) / this.U) + (BEASTS[s.B].shift || 0); return s.m !== was; },
  crawlSpots() { return this.crawl_ ? this.crawl_.list.filter(s => !s.gone).map(s => mid(...this.crawlEnds(s))) : []; },
  crawlWipe() { if (this.mode.id !== 'serbest') { this.crawl_ = null; this.tune = null; this.crawlState(); } else for (const s of this.crawlState().list) s.gone ||= this.clock; this.pens = new Map(); },
  crawlWant() { if (!this.mode.song) return null; const S = this.crawlState(); return S.won ? null : ROW.indexOf(this.crawlSong()[S.i].m); },
  crawlSong() { return SONGS[this.mode.song].notes.filter(n => n.m != null); },
  // Dokunulan hayvan: vol vuruşun hızından, t gövdenin neresine dokunulduğundan gelir.
  crawlPluck(s, t, vol, soft = false) {
    const B = BEASTS[s.B], [a, b] = this.crawlEnds(s), S = this.crawl_; s.at = clamp(t, .08, .92); s.t0 = this.clock; s.amp = Math.min(1, s.amp * .5 + vol); s.cool = this.clock + .08;
    try { this.sound?.wire(this.mode.song ? 'akustik' : B.wire, s.m, vol * (soft ? .55 : 1), 0, 'crawl' + S.list.indexOf(s)); } catch (e) { console.warn(e); }
    if (soft) return; const X = a.x + (b.x - a.x) * t, Y = a.y + (b.y - a.y) * t; this.burst(X, Y, B.c, 10 + vol * 14 | 0, .9); this.fly({ x: X, y: Y }, s.m, B.c);
    if (s.row != null && s.row === this.crawlWant()) { S.i++; if (S.i >= this.crawlSong().length) { S.won = this.clock; this.party = 6; this.endAt = this.clock; this.say('cheer'); } }
  },
  // Bir ucun iki kare arasındaki yolu: gövdeye giren ya da onu bir çırpıda geçen parmak bir kez çalar.
  crawlStroke(key, p, q, dt, tap = false, skip = null) {
    let any = false; const R = this.U * THICK;
    for (const s of this.crawl_.list) {
      if (s.gone || s === skip) continue; const [a, b] = this.crawlEnds(s), n = nearLine(a, b, q), was = s.inside.has(key), now = n.d < R * (was ? 1.5 : 1.05); now ? s.inside.add(key) : s.inside.delete(key);
      if (was && !tap || !(now || !tap && crossed(a, b, p, q))) continue; any = true; if (this.clock < s.cool) continue;
      this.crawlPluck(s, n.t, tap ? .6 : clamp(.32 + D(p, q) / Math.max(dt, .004) / this.U * .16, .32, .85));
    }
    return any;
  },
  crawlEnd(p, r) { let best = null, bd = this.U * r; for (const s of this.crawl_.list) if (!s.gone && s.row == null) this.crawlEnds(s).forEach((e, i) => { const d = D(e, p); if (d < bd && !s['held' + 'pq'[i]]) { bd = d; best = { s, k: 'pq'[i] }; } }); return best; },
  crawlHold(P, s, k) { P.hold = { s, k }; s['held' + k] = true; },
  // Bırakılan hayvan yerinde kalır; çok kısa kalan kaçar.
  crawlDrop(P) { if (!P.hold) return; const { s, k } = P.hold; P.hold = null; s['held' + k] = false; if (s.heldp || s.heldq) return; const [a, b] = this.crawlEnds(s); if (D(a, b) < this.U * LEAST) s.gone = this.clock; else this.crawlPluck(s, .5, .5); },
  crawl(dt, hands) {
    const S = this.crawlState(), pens = this.pens ||= new Map(), { U } = this, seen = new Set(), make = this.mode.id === 'serbest';
    if (S.won && this.clock - S.won > 5) { S.won = 0; S.i = 0; }
    // Takip bazen aynı eli iki kez bulur; üst üste binenlerden biri sayılır.
    if (!this.touch) hands = hands.filter(h => !hands.some(o => o !== h && o.id < h.id && D(o.c, h.c) < Math.max(o.hs, h.hs) * .4));
    for (const h of hands) {
      seen.add(h.id); const P = pens.get(h.id) || {}, first = !P.at; pens.set(h.id, P);
      if (this.touch) {
        const p = h.l[8], last = P.at || p; P.at = { x: p.x, y: p.y };
        if (first) { const e = make && this.crawlEnd(p, .055); if (e) { this.crawlHold(P, e.s, e.k); this.crawlPluck(e.s, e.k === 'q' ? .9 : .1, .5); } else { P.strum = this.crawlStroke(h.id, p, p, dt, true) || !make; P.start = { ...P.at }; } }
        else if (!P.hold) { if (this.crawlStroke(h.id, last, p, dt)) P.strum = true; if (!P.strum && D(P.start, p) > U * .06) { this.crawlHold(P, this.crawlNew(P.start, p), 'q'); P.young = true; } }
        // Boş yerden başlayan sürükleme hemen bir hayvanın üstünden geçerse germek değil, çalmaktır.
        else if (P.young) { if (D(P.start, p) > U * .34) P.young = false; else if (this.crawlStroke(h.id, last, p, dt, false, P.hold.s)) { P.hold.s.dead = true; P.hold = null; P.young = false; P.strum = true; } }
      } else {
        // Titreme süzülür, hızlı hareket geride kalmaz.
        const tip = mid(h.l[4], h.l[8]), on = pinched(h, P.on), jump = first ? 0 : D(P.at, tip), g = jump > U * .35 ? 1 : clamp(jump / (U * .035), .28, 1); P.at = first ? tip : { x: P.at.x + (tip.x - P.at.x) * g, y: P.at.y + (tip.y - P.at.y) * g };
        P.for = on && P.on ? (P.for || 0) + dt : 0; if (on && !P.on && make) { const e = this.crawlEnd(P.at, .08); if (e) this.crawlHold(P, e.s, e.k); } P.on = on; if (!on) this.crawlDrop(P);
        if (!P.hold && !first && jump < U * .5) for (const k of TIPS) this.crawlStroke(h.id + ':' + k, h.p[k], h.l[k], dt);
      }
      if (P.hold) P.hold.s[P.hold.k] = this.crawlFit(P.at);
    }
    for (const [id, P] of pens) if (!seen.has(id)) { this.crawlDrop(P); pens.delete(id); for (const s of S.list) for (const key of s.inside) if (key === id || String(key).startsWith(id + ':')) s.inside.delete(key); }
    // İki el de çimdikliyorsa aralarına yeni hayvan gerilir; başı sağdaki elde olur.
    if (make && !this.touch) { const two = [...pens.values()].filter(P => P.on && !P.hold && P.for > .07).sort((a, b) => a.at.x - b.at.x); if (two.length > 1) { const s = this.crawlNew(two[0].at, two[1].at); this.crawlHold(two[0], s, 'p'); this.crawlHold(two[1], s, 'q'); } }
    // Gerilirken boy değiştikçe nota da değişir ve hafifçe duyulur.
    for (const s of S.list) { s.walk = (s.walk || 0) + dt * (s.gone ? 16 : s.heldp || s.heldq ? 9 : 2.2 + s.amp * 14); s.amp *= Math.exp(-dt * 2.4); if (s.amp < .015) s.amp = 0; if ((s.heldp || s.heldq) && this.crawlTune(s) && this.clock > s.cool && D(...this.crawlEnds(s)) > U * LEAST) this.crawlPluck(s, .5, .45, true); }
    for (const s of S.list) if (s.gone && this.clock - s.gone > 2.2) s.dead = true; S.list = S.list.filter(s => !s.dead); this.hands_ = this.touch ? [] : hands;
  },
  crawlDraw(x, dt) {
    const S = this.crawlState(), { U, W, H, clock } = this, R = U * THICK, want = this.crawlWant(), free = this.mode.id === 'serbest';
    // Yumuşak gölge: gerçek görünümlü hayvan karışık kamera görüntüsünün önünde de seçilir.
    for (const s of S.list) if (!s.gone) { const [a, b] = this.crawlEnds(s); x.save(); x.lineCap = 'round'; x.strokeStyle = '#0d0a16'; const c = mid(a, b), n = (p, z) => ({ x: p.x + (c.x - p.x) * z, y: p.y + (c.y - p.y) * z + R * .6 }); for (const [w, z] of [[1.9, .1], [1.45, .13], [1, .16], [.55, .2]]) { const p = n(a, z), q = n(b, z); x.globalAlpha = .1; x.lineWidth = R * w; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); } x.restore(); }
    for (const s of S.list) {
      const B = BEASTS[s.B]; let [a, b] = this.crawlEnds(s); const L = D(a, b) || 1, age = clock - s.t0, lit = clamp(s.amp * 1.5, 0, 1), next = s.row != null && s.row === want;
      if (s.gone) { const g = clock - s.gone, go = (g * g * .55 + g * .12) * Math.hypot(W, H), dx = (b.x - a.x) / L * go, dy = (b.y - a.y) / L * go; a = { x: a.x + dx, y: a.y + dy }; b = { x: b.x + dx, y: b.y + dy }; }
      // Çalınan ve sırası gelen hayvanın arkası parlar.
      const shine = Math.max(lit, next ? .55 + .35 * Math.sin(clock * 6) : 0); if (shine > .03) { x.save(); x.lineCap = 'round'; x.strokeStyle = next && !lit ? '#fff27a' : B.c; for (const [w, o] of [[4.8, .08], [4, .1], [3.2, .13], [2.4, .16], [1.6, .2]]) { x.globalAlpha = o * shine; x.lineWidth = R * w; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } x.restore(); }
      if (hasSprite(art(B))) drawBeast(x, sprite(art(B)), B, a, b, R, { clock: s.gone ? clock * 5 : clock, amp: s.amp * U * .045, age, at: s.at, sing: age < .6, seed: s.B * 1.7, step: s.walk });
      else { sprite(art(B)); x.save(); x.lineCap = 'round'; x.strokeStyle = B.c; x.lineWidth = R * 2; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.restore(); }
      if (next) { const m = mid(a, b), z = .5 + .5 * Math.sin(clock * 6), e = W > H ? { x: b.x, y: b.y - U * (.1 + z * .02) } : { x: m.x, y: m.y - R * 1.5 - U * z * .02 }, t = U * .032; x.save(); x.fillStyle = '#ffcb2e'; x.strokeStyle = '#1c1430'; x.lineWidth = U * .008; x.lineJoin = 'round'; x.beginPath(); x.moveTo(e.x - t, e.y - t); x.lineTo(e.x + t, e.y - t); x.lineTo(e.x, e.y + t * .5); x.closePath(); x.stroke(); x.fill(); x.restore(); }
      // Gerilirken nota, yeni hayvanda ise hayvanın ve çalgısının adı görünür.
      if (free && !s.gone) { const m = mid(a, b), old = clock - s.born; if (s.heldp || s.heldq || old < 3) { const [name, tool] = T.crawlNames.map(l => l[s.B]), size = U * .042, t = `${name} · ${tool} · ${noteName(s.m)}`; x.save(); x.globalAlpha = s.heldp || s.heldq ? 1 : clamp(3 - old, 0, 1); this.label(x, t, clamp(m.x, W * .28, W * .72), Math.max(U * .1, m.y - R * 2.9), size); x.restore(); } }
    }
    // El çizgileri ve parmak uçları; çimdikleyen parmaklar dolu görünür.
    x.save(); x.lineCap = 'round'; for (const h of this.hands_ || []) {
      const P = this.pens.get(h.id); x.strokeStyle = '#ffffffb0'; x.lineWidth = U * .004; for (const c of [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]]) { x.beginPath(); c.forEach((i, j) => j ? x.lineTo(h.l[i].x, h.l[i].y) : x.moveTo(h.l[i].x, h.l[i].y)); x.stroke(); }
      for (const k of TIPS) { const hot = P?.on && (k === 4 || k === 8); x.fillStyle = hot ? '#7dff9b' : '#ffcb2e'; x.strokeStyle = '#fff'; x.beginPath(); x.arc(h.l[k].x, h.l[k].y, U * (hot ? .015 : .01), 0, TAU); x.fill(); x.stroke(); }
    } x.restore();
    this.drawNotes(x, dt);
    // Ezgide ilerleme: her nota bir nokta, renkleri hayvanların sırasından gelir.
    if (this.mode.song) { const list = this.crawlSong(), n = 14, from = clamp(S.i - 4, 0, Math.max(0, list.length - n)), gap = Math.min(U * .058, W * .5 / n), y = H * (W > H ? .06 : .13), X = W * (W > H ? .36 : .5) - (n - 1) / 2 * gap; for (let i = 0; i < n && from + i < list.length; i++) { const j = from + i, done = j < S.i || S.won; x.fillStyle = COLORS[ROW.indexOf(list[j].m) % COLORS.length]; x.globalAlpha = done ? .35 : 1; x.strokeStyle = '#fff'; x.lineWidth = U * .004; x.beginPath(); x.arc(X + i * gap, y, gap * (j === S.i && !S.won ? .42 : .26), 0, TAU); x.fill(); x.stroke(); } x.globalAlpha = 1; }
  },
});
