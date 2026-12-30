// Robot koşusu: maskot karlı dağ sırtındaki üç şeritli yolda koşar. El sağa sola gidince şerit değişir, yukarı kalkınca zıplar, aşağı inince kayar.
// Klasik: üç can, gittikçe hızlanır. Bayrak: 400 metre sonunda bayrak. Sakin: yavaş, 60 saniye, can gitmez.
// Görüntü üç boyutludur (runner3d.js). Cihaz onu açamazsa aşağıdaki düz çizim, bulutların üstündeki yol olarak sürer.
// Dünya ölçüsü bir şeridin enidir ve bir metre sayılır. Şeritler -1, 0, 1. d: koşulan yol; yoldaki her şeyin yeri at, oyuncuya uzaklığı at - d'dir.
import { GAMES, Game, SPRITES, loadSprites, sprite, hasSprite } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, pickOne = a => a[Math.random() * a.length | 0];
export const COURSE = 400, LEAP = .74, DUCK = .78, HIGH = 1.2;   // zıplama ve kayma süresi, zıplama yüksekliği
// v: hız (ilk, saniyede artış, en çok). gap: iki engel sırası arasındaki süre (ilk, saniyede kısalma, en az). late: hareketi az geç yapana tanınan süre.
export const RUNS = {
  klasik: { v: [6.6, .075, 13.5], gap: [1.95, .009, 1.05], late: .1, busy: .75 },
  bayrak: { v: [6.6, .11, 11], gap: [1.95, .013, 1.25], late: .12, busy: .65 },
  sakin: { v: [5.2, 0, 5.2], gap: [2.5, 0, 2.5], late: .22, busy: .35, soft: true },
};
// Düz çizimin resimleri yalnızca üç boyutlu sahne açılamazsa iner.
const FLAT = ['kosu-arka', 'r-çit', 'r-kemer', 'r-kule', 'r-ada'];
GAMES.push({ id: 'runner', icon: 'runner', lives: 3, plain: true, ownEnd: true, load: root => import('./runner3d.js').then(m => m.open(root)).catch(async e => { await loadSprites(root, FLAT); throw e; }), art: ['pil', 'mıknatıs'], modes: [{ id: 'klasik', stars: [60, 150, 300] }, { id: 'bayrak', how: 'runnerFlag', stars: [60, 100, 140] }, { id: 'sakin', how: 'runnerCalm', def: { lives: 0, time: 60, calm: true }, stars: [25, 50, 80] }] });
SPRITES.push('runner', 'pil', 'r-çit', 'r-kemer', 'r-kule', 'r-ada', 'kosu-arka', 'dag-cam', 'dag-kutuk');

// Bir engel sırası. from: önceki sıranın güvenli şeridi. safe şeridi her zaman tek hareketle geçilir ve en çok bir şerit uzaktadır.
// what: üç şeritteki engel: '' boş, çit (zıpla), kemer (kay), kule (yana geç).
export function newRow(no, from, busy, rnd = Math.random) {
  // İlk üç sıra üç hareketi tek tek öğretir.
  if (no === 1) return { safe: 0, what: ['r-çit', 'r-çit', 'r-çit'] }; if (no === 2) return { safe: 0, what: ['r-kemer', 'r-kemer', 'r-kemer'] };
  const lanes = [-1, 0, 1].filter(l => Math.abs(l - from) <= 1 && (no || l !== from)), safe = lanes[rnd() * lanes.length | 0]; if (!no) return { safe, what: [-1, 0, 1].map(l => l === safe ? '' : 'r-kule') };
  const q = rnd(), own = q < .42 ? '' : q < .72 ? 'r-çit' : 'r-kemer';
  return { safe, what: [-1, 0, 1].map(l => { if (l === safe) return own; const k = rnd(); return k < busy ? 'r-kule' : k < busy + (1 - busy) * .5 ? own : ''; }) };
}
const leapAt = u => 4 * HIGH * u * (1 - u);

Object.assign(Game.prototype, {
  runnerRules() { return RUNS[this.mode?.id] || RUNS.klasik; },
  runnerStart() { return { d: 0, v: this.runnerRules().v[0], slow: 0, lane: 0, x: 0, leap: -1, duck: 0, next: '', rows: [], things: [], no: 0, made: 9, safe: 0, inv: 0, trip: 0, magnet: 0, shield: false, chain: 0, mark: 0, gift: 6, hand: null, end: false }; },
  // Yapılan hareket: dx şerit, dy < 0 zıplama, dy > 0 kayma. Kamerasız oyun ve klavye de bunu çağırır (touch.js).
  runnerDo(dx, dy) {
    const Q = this.runner_; if (!Q || this.wait > 0 || this.over || Q.end) return;
    if (dx) { const l = clamp(Q.lane + Math.sign(dx), -1, 1); if (l !== Q.lane) { Q.lane = l; this.say('whoosh', .6); } }
    else if (dy < 0) { if (Q.leap < 0) { Q.leap = 0; Q.duck = 0; Q.next = ''; this.say('bounce', .8); } else Q.next = 'leap'; }
    else if (dy > 0) { if (Q.leap >= 0 && Q.leap < .5) Q.leap = 1 - Q.leap; if (Q.leap >= 0) Q.next = 'duck'; else { Q.duck = DUCK; this.say('whoosh', .8); } }
  },
  // El: yatayda nerede durduğu şeridi seçer. Dikeyde elin alıştığı yer (rest) bulunur; ondan hızla yukarı çıkan el zıplatır, aşağı inen kaydırır. El yerine dönmeden ikinci hareket sayılmaz.
  runnerHand(hands, dt) {
    const Q = this.runner_, { U, W } = this, seen = hands.filter(h => !h.lost), h = seen.find(h => h.id === Q.hand?.id) || seen[0]; if (!h) { Q.hand = null; return; }
    const y = h.c.y, k = h.c.x / W, reach = clamp(h.hs * .75, U * .06, U * .13), o = Q.hand?.id === h.id ? Q.hand : Q.hand = { id: h.id, rest: y, held: 0, far: 0 };
    const want = k < .4 - .03 * (Q.lane === 0) ? -1 : k > .6 + .03 * (Q.lane === 0) ? 1 : k > .43 && k < .57 ? 0 : Q.lane; if (want !== Q.lane) { this.runnerDo(want - Q.lane, 0); if (Math.abs(want - Q.lane) > 0) this.runnerDo(want - Q.lane, 0); }
    const off = y - o.rest; if (!o.held && Math.abs(off) > reach) { o.held = Math.sign(off); o.far = 0; this.runnerDo(0, off); } else if (o.held && Math.abs(off) < reach * .5) o.held = 0;
    // El yeni yerinde kalırsa orası alışılan yer olur.
    if (o.held) { o.far += dt; if (o.far > 1.1) { o.rest = y; o.held = 0; } } else o.rest += off * (1 - Math.exp(-dt * 1.2));
  },
  // Yeni engel sırası, ona giden piller ve arada bir armağan.
  runnerRow(R) {
    const Q = this.runner_, row = newRow(Q.no, Q.safe, R.busy), at = Q.made, wide = Q.v * LEAP, own = row.what[row.safe + 1]; Q.rows.push({ ...row, at, no: Q.no, due: 0, done: false });
    const put = (kind, lane, z, y = 0) => Q.things.push({ kind, lane, at: z, y, x: lane });
    // Piller güvenli şeride götürür: çitin üstünden kavis çizer, kemerin altından düz gider.
    if (own === 'r-çit') for (let i = 0; i < 5; i++) { const u = .14 + i * .18; put('pil', row.safe, at + (u - .5) * wide, leapAt(u)); } else for (let i = 0; i < 4; i++) put('pil', row.safe, at + (i - 1.5) * 1.15);
    if (--Q.gift <= 0) { Q.gift = 7 + (Math.random() * 4 | 0); put(Q.shield || Math.random() < .5 ? 'mıknatıs' : 'kalkan', row.safe, at + Math.max(3.2, Q.v * .5)); }
    Q.safe = row.safe; Q.no++; Q.made += Q.v * Math.max(R.gap[2], R.gap[0] - this.t * R.gap[1]);
  },
  runnerClear(o, what) { const { leap, duck } = this.runner_; return !what || what === 'r-çit' && leap >= 0 && leapAt(leap) > .3 || what === 'r-kemer' && duck > 0 && leap < 0; },
  runnerHit(o) {
    const Q = this.runner_, p = this.runnerPoint(Q.x, .7, 0), R = this.runnerRules(); o.done = true; Q.chain = 0;
    if (Q.shield) { Q.shield = false; Q.inv = 1.2; this.popped(p.x, p.y, '#7df3ff', this.runnerPlace().L * .8); this.say('pop', 1.2); return; }
    Q.inv = 1.6; Q.trip = .6; Q.slow = 1; this.burst(p.x, p.y, '#ffb768', 22); if (R.soft) { this.say('bonk', .8); return; } this.shake = .35; this.say('bonk'); this.lose(.9);
  },
  runner(dt, hands) {
    const Q = this.runner_ ||= this.runnerStart(), R = this.runnerRules(); this.stars = this.mode?.stars; if (!this.touch) this.runnerHand(hands, dt);
    Q.slow = Math.max(0, Q.slow - dt / 1.6); Q.inv = Math.max(0, Q.inv - dt); Q.trip = Math.max(0, Q.trip - dt); Q.magnet = Math.max(0, Q.magnet - dt);
    // Bitirince ya da son can gidince robot yavaşlayıp durur.
    if (Q.end || this.ending > 0) { Q.v *= Math.exp(-dt * 3); Q.d += Q.v * dt; return; }
    Q.v = Math.min(R.v[2], R.v[0] + this.t * R.v[1]); const go = Q.v * (1 - .55 * Q.slow) * dt; Q.d += go;
    Q.x += clamp(Q.lane - Q.x, -dt * 7.5, dt * 7.5);
    if (Q.leap >= 0) { Q.leap += dt / LEAP; if (Q.leap >= 1) { Q.leap = -1; const n = Q.next; Q.next = ''; if (n) this.runnerDo(0, n === 'leap' ? -1 : 1); } } else Q.duck = Math.max(0, Q.duck - dt);
    const last = this.mode?.id === 'bayrak' ? COURSE - 9 : Infinity; while (Q.made < Q.d + 34 && Q.made < last) this.runnerRow(R);
    for (const o of Q.rows) {
      if (o.done || o.at - Q.d > .25) continue; const l = Math.round(Q.x), what = Math.abs(Q.x - l) < .42 || o.what[clamp(l + Math.sign(Q.x - l), -1, 1) + 1] === o.what[l + 1] ? o.what[l + 1] : '';
      if (Q.inv > 0 || this.runnerClear(o, what)) { if (o.at < Q.d) o.done = true; o.due = 0; } else if ((o.due += dt) > R.late + .25 / Q.v) this.runnerHit(o);
    }
    const high = Q.leap >= 0 ? leapAt(Q.leap) : 0;
    for (const p of Q.things) {
      const z = p.at - Q.d; if (Q.magnet > 0 && p.kind === 'pil' && z < 5.5 && z > -.5) { const k = 1 - Math.exp(-dt * 9); p.x += (Q.x - p.x) * k; p.y += (high - p.y) * k; }
      if (z > .45 || z < -.6 || Math.abs(p.x - Q.x) > .6 || Math.abs(p.y - high) > .85) continue; p.got = true; const q = this.runnerPoint(p.x, p.y + .5, 0);
      if (p.kind === 'pil') { this.score++; Q.chain++; this.bestSeries = Math.max(this.bestSeries, Q.chain); this.burst(q.x, q.y, '#ffe45c', 5, .5); this.say('catch', 1 + Q.chain % 10 * .05); }
      else { if (p.kind === 'kalkan') Q.shield = true; else Q.magnet = 8; this.burst(q.x, q.y, '#7df3ff', 18); this.say('star'); }
    }
    Q.rows = Q.rows.filter(o => o.at > Q.d - 3); Q.things = Q.things.filter(p => !p.got && p.at > Q.d - 2);
    const mark = Q.d / 100 | 0; if (mark > Q.mark && Q.d < COURSE * 50) { Q.mark = mark; this.score += 5; this.banner = { t: mark * 100 + ' m  +5', at: this.clock }; this.say('level'); }
    if (this.mode?.id === 'bayrak' && Q.d >= COURSE) { Q.end = true; const p = this.runnerPoint(0, 1.8, 0); this.gain(10 * this.lives, p.x, p.y); this.ending = 1.8; this.confetti(); this.say('cheer'); }
  },

  // ---- çizim
  // L: oyuncunun yanında bir şeridin eni. ground: ayağının bastığı yer, sky: ufuk.
  runnerPlace() { const { W, H } = this, tall = H > W, L = Math.min(W * .28, H * (tall ? .2 : .27)); return { L, ground: H * (tall ? .8 : .86), sky: H * (tall ? .36 : .33) }; },
  // Dünyadaki yer: x şerit, y yükseklik, z oyuncuya uzaklık. Yol uzakta hafifçe kıvrılır.
  runnerPoint(x, y, z, P) { if (!P && this.deep_) return this.view.scene.point(x, y, z, this.W, this.H); P ||= this.runnerPlace(); const s = 4.4 / (4.4 + Math.max(z, -3)), far = 1 - s, turn = this.runner_ ? Math.sin(this.runner_.d / 47) * 1.5 : 0; return { x: this.W / 2 + (x * s + turn * far * far) * P.L, y: P.sky + (P.ground - P.sky) * s - y * s * P.L, s }; },
  runnerDraw(x, dt = .016) {
    const Q = this.runner_ ||= this.runnerStart(), P = this.runnerPlace(), { L } = P, { W, H } = this, stand = !this.t || Q.v < .8, art = this.view?.scene?.render?.({ Q, W, H, t: this.clock, dt, high: Q.leap >= 0 ? leapAt(Q.leap) : 0, playing: !!this.t && !this.over && Q.v > 1, begun: !!this.t, stand, flag: this.mode?.id === 'bayrak' ? COURSE : 0, cheer: Q.end, low: !this.touch }); this.deep_ = !!art;
    if (art) { x.save(); x.drawImage(art, 0, 0, W, H); if (!this.touch && this.view.frame) this.wildMirror(x); if (this.wait <= 0 && !this.over && !Q.end) this.runnerHint(x, Q, P); if (!this.over) this.runnerInfo(x, Q); x.restore(); return; }
    x.save(); this.runnerSky(x, Q, P); this.runnerRoad(x, Q, P); this.handsBehind?.(x);   // el yolun üstünde, robotun ve engellerin arkasında
    const things = [], FAR = 32, add = (z, f) => { if (z < FAR && z > -2.6) things.push([z, f]); };
    for (const o of Q.rows) add(o.at - Q.d, z => o.what.forEach((w, i) => { if (w) this.runnerPut(x, w, i - 1, 0, z, w === 'r-kule' ? 1.18 : 1.12, P); }));
    for (const p of Q.things) add(p.at - Q.d, z => { const q = this.runnerPoint(p.x, 0, z, P); x.fillStyle = '#1c143040'; x.beginPath(); x.ellipse(q.x, q.y, L * .2 * q.s, L * .06 * q.s, 0, 0, TAU); x.fill(); const bob = .06 * Math.sin(this.clock * 5 + p.at); if (p.kind === 'kalkan') this.runnerBubble(x, this.runnerPoint(p.x, p.y + .5 + bob, z, P), L * .3 * q.s, true); else this.runnerPut(x, p.kind, p.x, p.y + .16 + bob, z, p.kind === 'pil' ? .52 : .7, P, p.kind === 'pil' ? Math.sin(this.clock * 3 + p.at) * .12 : 0); });
    if (this.mode?.id === 'bayrak') add(COURSE - Q.d, z => this.runnerGate(x, z, P));
    // Oyuncunun önünden geçmiş olanlar onun önüne çizilir.
    add(0, () => this.runnerMan(x, Q, P)); for (const [z, f] of things.sort((a, b) => b[0] - a[0])) { x.globalAlpha = Math.min(1, (FAR - z) / 5, z < 0 ? 1 + z / 2.6 : 1); f(z); } x.globalAlpha = 1;
    if (this.wait <= 0 && !this.over && !Q.end) this.runnerHint(x, Q, P); if (!this.over) this.runnerInfo(x, Q); x.restore();
  },
  // Resmin tabanı yola basar; w şerit cinsinden en.
  runnerPut(x, name, lane, y, z, w, P, a = 0) { const q = this.runnerPoint(lane, y, z, P), s = w * P.L * q.s * 1.25; x.save(); x.translate(q.x, q.y - s * .37); if (a) x.rotate(a); x.drawImage(sprite(name), -s / 2, -s / 2, s, s); x.restore(); },
  // Gökyüzü her 150 metrede değişir: sabah, gün batımı, gece. Kamerada oyuncu arkasından görünsün diye yarı saydamdır.
  runnerSky(x, Q, P) {
    const { W, H, U } = this, skies = [['#2f8dff', '#a8e4ff', 0], ['#7a3cff', '#ffb37a', .25], ['#140f4a', '#4a4bd0', 1]], k = Q.d / 150, i = Math.floor(k) % 3, t = clamp((k % 1 - .85) / .15, 0, 1), night = mix(skies[i][2], skies[(i + 1) % 3][2], t);
    const paint = (s, a) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s[0]); g.addColorStop(.75, s[1]); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, H); }, veil = this.touch ? 1 : .55; paint(skies[i], veil); if (t) paint(skies[(i + 1) % 3], t * veil);
    x.globalAlpha = night; x.fillStyle = '#fff'; for (let n = 1; n < 46; n++) { x.beginPath(); x.arc(W * (n * .618 % 1), H * .5 * (n * n * .137 % 1), U * (.0012 + n % 3 * .0008) * (1 + .4 * Math.sin(this.clock * 2 + n)), 0, TAU); x.fill(); }
    x.globalAlpha = .9; const sx = W * .76, sy = H * .19, r = U * .075, glow = x.createRadialGradient(sx, sy, r * .6, sx, sy, r * 2.6); glow.addColorStop(0, night > .6 ? '#dfe6ff80' : '#fff3b0a0'); glow.addColorStop(1, '#fff3b000'); x.fillStyle = glow; x.fillRect(sx - r * 3, sy - r * 3, r * 6, r * 6); x.fillStyle = night > .6 ? '#eef1ff' : '#fff3c4'; x.beginPath(); x.arc(sx, sy, r, 0, TAU); x.fill();
    const puff = (X, Y, z, a) => { x.globalAlpha = a * (1 - night * .55); x.fillStyle = '#fff'; x.beginPath(); for (const [u, v, q] of [[-1, .1, .55], [-.35, -.25, .8], [.4, -.1, .7], [1, .12, .5]]) { x.moveTo(X + u * z + q * z, Y + v * z); x.arc(X + u * z, Y + v * z, q * z, 0, TAU); } x.fill(); };
    for (let n = 0; n < 7; n++) { const z = U * (.05 + n % 3 * .022), span = W + z * 8; puff((n * .37 * span + this.clock * U * .008 * (1 + n % 3) + Math.sin(Q.d / 47) * -U * .1 + span) % span - z * 4, P.sky - H * (.02 + (n * .29 % 1) * .24), z, .75); }
    // Yolun altındaki bulut denizi.
    for (let n = 0; n < 12; n++) { const z = ((n * 3 - Q.d * .5) % 36 + 36) % 36, s = 4.4 / (4.4 + z), Y = P.sky + (H * 1.02 - P.sky) * s; for (const e of [-1, 1]) puff(W / 2 + e * (2.7 + n % 3 * .9) * P.L * s, Y, P.L * .5 * s, .8 * Math.min(1, (36 - z) / 10)); }
    // Uçan adalar yolun iki yanından geçer.
    for (let n = 4; n >= 0; n--) { const z = ((n * 9 - Q.d) % 45 + 45) % 45 - 2, e = n % 2 ? 1 : -1; if (z < 34) { x.globalAlpha = Math.min(1, (34 - z) / 8, (z + 2) / 1.5); this.runnerPut(x, 'r-ada', e * (2.9 + n % 3 * .5), .2 + n % 2 * .5 + .08 * Math.sin(this.clock + n), z, 1.7, P); } }
    x.globalAlpha = 1;
  },
  runnerRoad(x, Q, P) {
    const N = 26, step = 1.25, off = Q.d % step, first = Math.floor(Q.d / step), E = 1.58, pt = (u, y, z) => this.runnerPoint(u, y, z, P), quad = (a, b, c, d) => { x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.lineTo(c.x, c.y); x.lineTo(d.x, d.y); x.closePath(); x.fill(); };
    for (let i = N; i >= -2; i--) {
      const z = i * step - off, n = z + step + .02, a = Math.min(1, (N * step - z) / 7), odd = (first + i) % 2; x.globalAlpha = a * (this.touch ? 1 : .9);
      x.fillStyle = odd ? '#5a43c8' : '#634dd6'; quad(pt(-E, 0, z), pt(E, 0, z), pt(E, 0, n), pt(-E, 0, n)); x.fillStyle = '#7a66ec'; const l = Q.lane; if (!this.over) quad(pt(l - .46, 0, z), pt(l + .46, 0, z), pt(l + .46, 0, n), pt(l - .46, 0, n));
      // Kalın kenar ve ışıklı korkuluk.
      x.fillStyle = '#2d1f7a'; for (const e of [-E, E]) quad(pt(e, 0, z), pt(e, -.32, z), pt(e, -.32, n), pt(e, 0, n)); x.fillStyle = odd ? '#41f9de' : '#fff'; for (const e of [-1, 1]) quad(pt(e * E, .07, z), pt(e * (E - .1), .07, z), pt(e * (E - .1), .07, n), pt(e * E, .07, n));
      if (odd) { x.fillStyle = '#ffffff90'; for (const e of [-.52, .52]) quad(pt(e - .025, 0, z), pt(e + .025, 0, z), pt(e + .025, 0, n), pt(e - .025, 0, n)); }
    }
    x.globalAlpha = 1;
  },
  runnerMan(x, Q, P) {
    const { L } = P, high = Q.leap >= 0 ? leapAt(Q.leap) : 0, g = this.runnerPoint(Q.x, 0, 0, P), stand = !this.t || Q.v < .8, f = Q.end && stand ? 15 : stand ? 14 : Q.trip > 0 ? 13 : Q.leap >= 0 ? Q.leap < .5 ? 10 : 11 : Q.duck > 0 ? 12 : Math.floor(Q.d * 2.6) % 10;
    x.fillStyle = '#1c143055'; x.beginPath(); x.ellipse(g.x, g.y, L * .36 * (1 - high * .3), L * .09 * (1 - high * .3), 0, 0, TAU); x.fill();
    if (Q.inv > 0 && this.clock * 12 % 2 < .8) x.globalAlpha = .45; const h = L * 1.82, w = h * 320 / 360, y = g.y - high * L; x.save(); x.translate(g.x, y); x.rotate(clamp(Q.lane - Q.x, -1, 1) * .16);
    if (hasSprite('kosu-arka')) { const s = sprite('kosu-arka'); x.drawImage(s, f % 4 * 320, (f / 4 | 0) * 360, 320, 360, -w / 2, -h * 316 / 360, w, h); } else { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -L * .7, L * .4, 0, TAU); x.fill(); } x.restore(); x.globalAlpha = 1;
    if (Q.magnet > 0 && (Q.magnet > 2 || this.clock * 6 % 2 < 1)) { x.strokeStyle = '#ffe45c'; for (let i = 0; i < 3; i++) { const u = (this.clock * 1.4 + i / 3) % 1; x.globalAlpha = u * .7; x.lineWidth = L * .03; x.beginPath(); x.arc(g.x, y - L * .65, L * (1.5 - u), 0, TAU); x.stroke(); } x.globalAlpha = 1; } if (Q.shield) this.runnerBubble(x, { x: g.x, y: y - L * .7 }, L * .92);
  },
  // Kalkan: saydam bir balon. gift: yolda duran küçüğü.
  runnerBubble(x, p, r, gift) { const g = x.createRadialGradient(p.x - r * .35, p.y - r * .4, r * .1, p.x, p.y, r); g.addColorStop(0, '#ffffff70'); g.addColorStop(.6, '#7df3ff30'); g.addColorStop(1, '#41d9ffb0'); x.fillStyle = g; x.strokeStyle = '#e6fdff'; x.lineWidth = r * .06; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill(); x.stroke(); if (gift) x.drawImage(sprite('yıldız'), p.x - r * .62, p.y - r * .62, r * 1.24, r * 1.24); },
  // Bitiş kapısı: iki direk ve damalı bez.
  runnerGate(x, z, P) { const a = this.runnerPoint(-1.7, 0, z, P), b = this.runnerPoint(1.7, 0, z, P), w = b.x - a.x, h = P.L * 2.7 * a.s, t = a.y - h, c = h * .24; x.fillStyle = '#ffcb2e'; for (const X of [a.x, b.x]) x.fillRect(X - w * .02, t, w * .04, h); const n = 12; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? INK : '#fff'; x.fillRect(a.x + i * w / n, t + j * c / 2, w / n + .6, c / 2 + .6); } },
  // Sıradaki engelin hareketi okla gösterilir: ilk sıralarda ve sakin sürümde her zaman.
  runnerNext() { const Q = this.runner_, o = Q.rows.find(o => !o.done && o.at > Q.d); if (!o || o.at - Q.d > Q.v * 1.7 || !(this.def.calm || o.no < 6)) return null; const what = o.what[Q.lane + 1]; if (!what) return null; if (what === 'r-çit') return [0, -1]; if (what === 'r-kemer') return [0, 1]; return [Math.sign(o.safe - Q.lane), 0]; },
  runnerHint(x, Q, P) {
    const n = this.runnerNext(); if (!n) return; const { W, H } = this, L = P.L, r = L * .3 * (1 + .07 * Math.sin(this.clock * 9)), X = W / 2 + n[0] * L * 1.25, Y = H > W ? P.sky - L * .1 : P.sky + L * .05, word = n[0] ? n[0] > 0 ? T.goRight : T.goLeft : n[1] < 0 ? T.jump : T.duck;
    x.save(); x.translate(X, Y); x.fillStyle = '#ff3d7f'; x.strokeStyle = '#fff'; x.lineWidth = r * .13; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke(); x.save(); x.rotate(Math.atan2(n[1], n[0])); const s = r * .56; x.fillStyle = '#fff'; x.beginPath(); for (const [a, b] of [[-1, -.36], [.05, -.36], [.05, -.95], [1.05, 0], [.05, .95], [.05, .36], [-1, .36]]) x.lineTo(a * s, b * s); x.fill(); x.restore();
    const z = Math.min(L * .24, W * .5 / word.length); x.font = `700 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = INK; x.strokeText(word, 0, r * 1.5); x.fillStyle = '#fff'; x.fillText(word, 0, r * 1.5); x.restore();
  },
  // Puanın altında koşulan yol; bayrakta kalan yolun çubuğu.
  runnerInfo(x, Q) {
    const { U, W, H } = this, X = U * .05, Y = U * (H > W ? .31 : .285), text = (t, a, b) => { x.font = `700 ${U * .042}px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = U * .009; x.strokeStyle = INK; x.strokeText(t, a, b); x.fillStyle = '#fff'; x.fillText(t, a, b); };
    if (this.mode?.id !== 'bayrak') { text(`${Q.d | 0} m`, X, Y); return; }
    const w = U * .3, h = U * .026, k = clamp(Q.d / COURSE, 0, 1); x.fillStyle = INK; x.beginPath(); x.roundRect(X, Y - h / 2, w, h, h / 2); x.fill(); x.fillStyle = '#7dff9b'; x.beginPath(); x.roundRect(X, Y - h / 2, Math.max(h, w * k), h, h / 2); x.fill(); text(`${Q.d | 0}/${COURSE} m`, X, Y + U * .045);
  },
});
