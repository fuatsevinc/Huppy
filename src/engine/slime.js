// Slime: çekilir, yayılır, toplanır, fırlatılır, elin üstünden yavaşça akar. Süre, can ve puan yoktur.
// Hesap: parçacıklı ağdalı akışkan (Clavet ve ark. 2005). Çizim: slime-gl.js. İkisi de cihazda çalışır.
import { GAMES, Game, SPRITES, sprite } from './games.js';
import './more.js';
import { handAt } from './hand.js';
import { paintSlime } from './slime-gl.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
SPRITES.push('jöle');
GAMES.push({ id: 'slime', icon: 'jöle', free: true, fingers: true,
  kinds: [{ id: 'yesil' }, { id: 'galaksi' }, { id: 'gokkusagi' }, { id: 'altin' }],
  modes: [{ id: 'sunen' }, { id: 'akiskan' }, { id: 'ziplayan' }] });

// spring: yay sertliği, flow: yayın yeni boya alışma hızı, give: kalıcı uzamadan önceki esneme payı, visc: ağdalık,
// skin: elin üstünde tutunma, wall: kenara yapışma, cling: seyrelince toparlanma isteği (azsa uzun ip olur), burst: bir adımda kazanılabilen hız, bounce: çarpınca geri dönen hız payı.
const FEEL = {
  sunen: { spring: .05, flow: 3, give: .12, visc: 7, skin: 24, wall: 13, cling: .012, burst: .5, bounce: 0 },
  akiskan: { spring: 0, flow: 0, give: 0, visc: 4, skin: 11, wall: 5, cling: .03, burst: .7, bounce: 0 },
  ziplayan: { spring: .09, flow: .25, give: .5, visc: 5, skin: 9, wall: .4, cling: .03, burst: 1, bounce: .8 },
};
// Parçacık renkleri (0-1). i sıra, n toplam: karışık slime'larda renkler başta ayrı durur, yoğurdukça karışır.
const hex = (...a) => a.map(c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16) / 255));
export const LOOK = {
  yesil: { colors: hex('#3fe02a'), clear: .5, sparkle: 0 },
  galaksi: { colors: hex('#4a1fd6', '#b41fe0', '#1f6bff', '#ff3fae'), clear: .3, sparkle: 1 },
  gokkusagi: { colors: hex('#ff3151', '#ff8a14', '#ffd21f', '#2fd04a', '#1f8bff', '#a03cff'), clear: .22, sparkle: 0 },
  altin: { colors: hex('#f0a818'), clear: 0, sparkle: 1, metal: 1 },
};

const SLOTS = 8, REST = 4, DT = 1 / 60, GRAVITY = 26, FAST = 55, FALL = 24;
// Bütün uzunluklar etki yarıçapı cinsindendir (iki parçacık 1'den yakınsa birbirini etkiler), hızlar saniye başınadır.
export class Fluid {
  constructor(n, w, h, feel) {
    this.n = n; this.w = w; this.h = h; this.feel = feel; const f = k => new Float32Array(n * (k || 1));
    this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.px = f(); this.py = f(); this.rho = f(); this.near = f(); this.held = new Int16Array(n).fill(-1);
    this.link = new Int32Array(n * SLOTS).fill(-1); this.len = f(SLOTS); this.a = new Int32Array(n * 40); this.b = new Int32Array(n * 40); this.q = f(40); this.pairs = 0;
    this.gw = Math.ceil(w) + 2; this.gh = Math.ceil(h) + 2; this.head = new Int32Array(this.gw * this.gh); this.nextIn = new Int32Array(n); this.splat = 0; this.snaps = 0;
  }
  // Yuvarlak bir topak: ayçiçeği dizilişi eşit aralık verir.
  ball(cx, cy, from = 0, to = this.n) { for (let i = from; i < to; i++) { const k = i - from, r = .37 * Math.sqrt(k) * .58, a = k * 2.39996; this.x[i] = cx + Math.cos(a) * r; this.y[i] = cy + Math.sin(a) * r; this.vx[i] = this.vy[i] = 0; } }
  step(hands) {
    const { n, x, y, vx, vy, px, py, feel, a, b, q } = this;
    // Ağdalık: yaklaşan komşular hızlarını paylaşır.
    const vis = feel.visc * DT; for (let k = 0; k < this.pairs; k++) { const i = a[k], j = b[k], w = Math.min(.45, vis * (1 - q[k])) * .5, dx = (vx[j] - vx[i]) * w, dy = (vy[j] - vy[i]) * w; vx[i] += dx; vy[i] += dy; vx[j] -= dx; vy[j] -= dy; }
    for (let i = 0; i < n; i++) if (vy[i] < FALL) vy[i] += GRAVITY * DT;
    const grips = hands.reduce((s, h) => s + !!h.grip, 0); for (const h of hands) this.touch(h, grips);
    const { w, h } = this, stick = 1 - Math.exp(-feel.wall * DT), slide = 1 - Math.exp(-feel.wall * .8 * DT);
    for (let i = 0; i < n; i++) {
      if (y[i] > h - .5) vx[i] -= vx[i] * stick; else if (this.held[i] < 0 && (x[i] < .5 || x[i] > w - .5 || y[i] < .5)) { vy[i] -= vy[i] * slide; vx[i] -= vx[i] * slide; }
      const v = Math.hypot(vx[i], vy[i]); if (v > FAST) { vx[i] *= FAST / v; vy[i] *= FAST / v; }
      px[i] = x[i]; py[i] = y[i]; x[i] += vx[i] * DT; y[i] += vy[i] * DT; this.edge(i);
    }
    this.neighbours(); if (feel.spring) this.springs(); this.relax();
    this.groups(); const { root, count } = this, lx = this.lx ??= new Float32Array(n), ly = this.ly ??= new Float32Array(n), ground = this.ground ??= new Uint8Array(n); lx.fill(0); ly.fill(0); ground.fill(0);
    let hit = 0; for (let i = 0; i < n; i++) {
      const ux = vx[i], uy = vy[i], side = this.edge(i); let nx = (x[i] - px[i]) / DT, ny = (y[i] - py[i]) / DT;
      // Sıkışan slime dışarı fışkırmasın: bir adımda kazanılan hız sınırlıdır, kesilen pay havadaki topağın bütününe dağıtılır ki düşüşü yavaşlamasın.
      const gain = Math.hypot(nx, ny) - Math.hypot(ux, uy), top = feel.burst; if (gain > top) { const k = (Math.hypot(ux, uy) + top) / Math.hypot(nx, ny); lx[root[i]] += nx * (1 - k); ly[root[i]] += ny * (1 - k); nx *= k; ny *= k; } vx[i] = nx; vy[i] = ny; if (!side) continue; ground[root[i]] = 1;
      const u = side & 1 ? Math.abs(ux) : Math.abs(uy); if (u > 12) hit += u;
    }
    for (let i = 0; i < n; i++) { const r = root[i]; if (!ground[r]) { vx[i] += lx[r] / count[r]; vy[i] += ly[r] / count[r]; } }
    this.splat = Math.max(this.splat * .9, hit / n); if (feel.bounce) this.rebound();
  }
  // Zıplayan slime: her parça düşerken hızını biriktirir. Bağlı topak kenarda ezilip durunca hepsi birden geri fırlar.
  rebound() {
    const { n, vx, vy, x, y, w, h, held, root } = this, hx = this.hx ??= new Float32Array(n), hy = this.hy ??= new Float32Array(n), fly = this.fly ??= new Int8Array(n), fx = this.fx ??= new Float32Array(n), fy = this.fy ??= new Float32Array(n), sum = new Map();
    for (let i = 0; i < n; i++) {
      if (held[i] >= 0) hx[i] = hy[i] = fly[i] = 0;
      // Fırlayan topak ilk anlarda bir bütün olarak hareket eder; yoksa hızı içeride sönerdi.
      if (fly[i] > 0) { fly[i]--; vx[i] += (fx[i] - vx[i]) * .5; vy[i] += (fy[i] - vy[i]) * .5; fy[i] += GRAVITY * DT; continue; }
      hy[i] = Math.max(hy[i] * .97, vy[i], 0); if (Math.abs(vx[i]) > Math.abs(hx[i])) hx[i] = vx[i]; else hx[i] *= .97;
      const r = root[i]; let s = sum.get(r); if (!s) sum.set(r, s = { n: 0, vx: 0, vy: 0, hx: 0, hy: 0, low: 0, side: 0 }); s.n++; s.vx += vx[i]; s.vy += vy[i]; s.hx += hx[i]; s.hy += hy[i]; if (y[i] > h - .5) s.low++; if (x[i] < .5 || x[i] > w - .5) s.side++;
    }
    for (let i = 0; i < n; i++) {
      const s = !fly[i] && sum.get(root[i]); if (!s || s.n < 12) continue; const k = this.feel.bounce / s.n, floor = s.low > s.n * .04 && s.hy > 6 * s.n && s.vy < s.n * 3, side = s.side > s.n * .04 && Math.abs(s.hx) > 6 * s.n && Math.abs(s.vx) < s.n * 3; if (!floor && !side) continue;
      fly[i] = 14; fx[i] = side ? -s.hx * k : s.vx / s.n; fy[i] = floor ? -s.hy * k : s.vy / s.n; hx[i] = hy[i] = 0;
    }
  }
  // Birbirine değen parçacıklar aynı topaktır: root topağın adı, count büyüklüğü.
  groups() {
    const { n, a, b } = this, root = this.root ??= new Int32Array(n), count = this.count ??= new Int32Array(n), top = i => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }; for (let i = 0; i < n; i++) root[i] = i;
    for (let k = 0; k < this.pairs; k++) root[top(a[k])] = top(b[k]); count.fill(0); for (let i = 0; i < n; i++) count[root[i] = top(i)]++;
  }
  // Alanın dışına çıkanı içeri alır. 1: yan kenar, 2: alt ya da üst.
  edge(i) { const { x, y, w, h } = this, m = .18; let s = 0; const e = m + Math.random() * .08; if (!(x[i] >= m)) { x[i] = e; s = 1; } else if (x[i] > w - m) { x[i] = w - e; s = 1; } if (!(y[i] >= m)) { y[i] = e; s = 2; } else if (y[i] > h - m) { y[i] = h - e; s = 2; } return s; }
  neighbours() {
    const { n, x, y, gw, gh, head, nextIn, a, b, q } = this, max = a.length; let m = 0; head.fill(-1);
    for (let i = 0; i < n; i++) {
      const cx = x[i] | 0, cy = y[i] | 0, x0 = Math.max(0, cx - 1), x1 = Math.min(gw - 1, cx + 1), y0 = Math.max(0, cy - 1), y1 = Math.min(gh - 1, cy + 1);
      for (let v = y0; v <= y1; v++) for (let u = x0; u <= x1; u++) for (let j = head[v * gw + u]; j >= 0; j = nextIn[j]) { const dx = x[j] - x[i], dy = y[j] - y[i], d = dx * dx + dy * dy; if (d < 1 && m < max) { a[m] = i; b[m] = j; q[m++] = Math.sqrt(d); } }
      const c = cy * gw + cx; nextIn[i] = head[c]; head[c] = i;
    }
    this.pairs = m;
  }
  // Yaylar slime'ı uzatır: çekilince boyları yavaşça değişir, çok uzayınca kopar.
  springs() {
    const { n, x, y, a, b, q, link, len, feel } = this, far = 2.8, ease = feel.flow * DT;
    for (let k = 0; k < this.pairs; k++) { if (q[k] > .75) continue; const i = a[k], j = b[k], s = i * SLOTS; let free = -1; for (let c = s; c < s + SLOTS; c++) { if (link[c] === j) { free = -2; break; } if (link[c] < 0) free = c; } if (free >= 0) { link[free] = j; len[free] = Math.max(.36, q[k]); } }
    for (let i = 0; i < n; i++) for (let c = i * SLOTS, e = c + SLOTS; c < e; c++) {
      const j = link[c]; if (j < 0) continue; const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy) || .01, L = len[c], slack = L * feel.give; if (d > far) { link[c] = -1; this.snaps++; continue; }
      if (d > L + slack) len[c] += (d - L - slack) * ease; else if (d < L - slack) len[c] = Math.max(.36, L - (L - slack - d) * ease);
      const f = (d - L) * feel.spring / d; x[i] += dx * f; y[i] += dy * f; x[j] -= dx * f; y[j] -= dy * f;
    }
  }
  // Çift yoğunluk: seyrekse birbirini çeker, sıkışıksa iter. Yüzey gerilimi de buradan doğar.
  relax() {
    const { n, x, y, a, b, q, rho, near } = this, { cling } = this.feel, K = .004, N = .012; rho.fill(0); near.fill(0);
    for (let k = 0; k < this.pairs; k++) { const w = 1 - q[k], w2 = w * w, w3 = w2 * w; rho[a[k]] += w2; rho[b[k]] += w2; near[a[k]] += w3; near[b[k]] += w3; }
    for (let i = 0; i < n; i++) { rho[i] = K * (rho[i] - REST); near[i] *= N; }
    for (let k = 0; k < this.pairs; k++) { const i = a[k], j = b[k], d = Math.max(q[k], .05), w = 1 - d, D = clamp((rho[i] + rho[j]) * w + (near[i] + near[j]) * w * w, -cling, .06) * .5 / d, dx = (x[j] - x[i]) * D, dy = (y[j] - y[i]) * D; x[i] -= dx; y[i] -= dy; x[j] += dx; y[j] += dy; }
  }
  // Açık el sürtünmeyle tutar: slime elin üstünde ağır ağır kayar. Kapanan el çevresindekini toplar ve taşır; iki el tutunca arada uzayacak pay kalır.
  touch(h, grips) {
    const { n, x, y, vx, vy, held, feel } = this;
    if (h.grip) {
      let c = 0; for (let i = 0; i < n; i++) if (held[i] === h.id) c++; const cap = n * (grips > 1 ? .27 : .7), R = h.reach, full = .22 * Math.sqrt(cap), pull = 1 - Math.exp(-28 * DT);
      for (let i = 0; i < n; i++) {
        const dx = h.x - x[i], dy = h.y - y[i], d = Math.hypot(dx, dy); if (held[i] === h.id) { if (d > R * 3.2 || c > cap && d > full) { held[i] = -1; c--; continue; } } else if (held[i] >= 0 || d > R || c >= cap) continue; else { held[i] = h.id; c++; }
        const size = .24 * Math.sqrt(c), u = d > size ? Math.min(26, (d - size) * 9 + 1) / d : 0; vx[i] += (h.vx + dx * u - vx[i]) * pull; vy[i] += (h.vy + dy * u - vy[i]) * pull;
      }
      return;
    }
    if (h.loose || !h.bones) return; const k = 1 - Math.exp(-feel.skin * DT);
    for (let i = 0; i < n; i++) {
      const X = x[i], Y = y[i]; if (X < h.x0 || X > h.x1 || Y < h.y0 || Y > h.y1 || held[i] >= 0) continue; let on = false;
      for (const s of h.bones) { const dx = s.bx - s.ax, dy = s.by - s.ay, t = clamp(((X - s.ax) * dx + (Y - s.ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), ex = X - s.ax - dx * t, ey = Y - s.ay - dy * t; if (ex * ex + ey * ey < s.r * s.r) { on = true; break; } }
      if (on) { vx[i] += (h.vx - vx[i]) * k; vy[i] += (h.vy - vy[i]) * k; }
    }
  }
  drop(id) { for (let i = 0; i < this.n; i++) if (this.held[i] === id) this.held[i] = -1; }
}

// Elin kapanması: yumruk ya da başparmakla işaret parmağının birleşmesi. Açılma eşiği daha geniştir ki sınırda titremesin.
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function closing(l, hs, was) {
  const palm = Math.max(D(l[0], l[9]), hs * .6), tips = [8, 12, 16, 20].reduce((s, k) => s + D(l[k], l[0]), 0) / 4 / palm, gap = D(l[4], l[8]) / hs;
  if (tips < (was === 'fist' ? 1.55 : 1.35)) return 'fist'; if (gap < (was === 'pinch' ? .5 : .3)) return 'pinch'; return null;
}
const CHAINS = [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 8], [9, 10], [10, 11], [11, 12], [13, 14], [14, 15], [15, 16], [17, 18], [18, 19], [19, 20], [0, 5], [0, 9], [0, 13], [0, 17], [5, 9], [9, 13], [13, 17]];

Object.assign(Game.prototype, {
  slimeSetup() {
    const { U, W, H } = this, unit = this.unit = U * .05; this.floor = H - U * (H > W ? .24 : .16); this.grips = new Map(); this.rest = 0; this.quietFor = 0;
    this.fluid = new Fluid(620, W / unit, this.floor / unit, FEEL[this.mode.id]); this.fluid.ball(W / 2 / unit, Math.max(5.2, H * .24 / unit));
    // Kamerasızken slime'ın üstünden aktığı el ekranda durur.
    if (this.touch) { const s = this.stand = U * .46; this.standAt = { x: W / 2, y: this.floor - U * .05 }; this.standHand = { id: -2, ...this.bones(handAt('open', this.standAt.x, this.standAt.y, s), s * .53), x: 0, y: 0, vx: 0, vy: 0 }; }
  },
  // Elin etki alanı, akışkanın biriminde.
  bones(l, hs) {
    const u = this.unit, r = hs * .15 / u + .15, bones = CHAINS.map(([a, b], i) => ({ ax: l[a].x / u, ay: l[a].y / u, bx: l[b].x / u, by: l[b].y / u, r: i > 15 ? r * 1.5 : r })), X = l.map(p => p.x / u), Y = l.map(p => p.y / u), m = r * 1.6;
    return { bones, x0: Math.min(...X) - m, x1: Math.max(...X) + m, y0: Math.min(...Y) - m, y1: Math.max(...Y) + m };
  },
  slime(dt, hands) {
    if (!this.fluid) this.slimeSetup(); const { U, unit: u, fluid: f, grips } = this, n = clamp(Math.round((this.rest + dt) / DT), 0, 5); this.rest = clamp(this.rest + dt - n * DT, -DT, DT); if (!n) return;
    const list = hands.map(h => {
      const g = grips.get(h.id) || { was: null, vx: 0, vy: 0, loose: 0 }, was = g.was; g.was = this.touch ? 'pinch' : closing(h.l, h.hs, was); g.seen = this.clock; grips.set(h.id, g);
      const c = !this.touch && g.was === 'pinch' ? { x: (h.l[4].x + h.l[8].x) / 2, y: (h.l[4].y + h.l[8].y) / 2 } : h.c, last = g.c && was === g.was ? g.c : c, k = .75, jump = Math.hypot(c.x - last.x, c.y - last.y) > U * .6;
      g.vx += ((jump ? 0 : (c.x - last.x) / dt / u) - g.vx) * k; g.vy += ((jump ? 0 : (c.y - last.y) / dt / u) - g.vy) * k; g.c = { ...c };
      if (was && !g.was) { f.drop(h.id); if (Math.hypot(g.vx, g.vy) > 9) g.loose = .35; } g.loose -= dt; if (!was && g.was) this.squish(.55, .25);
      return { id: h.id, grip: !!g.was, x: c.x / u, y: c.y / u, ox: last.x / u, oy: last.y / u, vx: g.vx, vy: g.vy, loose: g.loose > 0, reach: this.touch ? 3.6 : clamp(h.hs / u * (g.was === 'fist' ? 1 : .75), 2.4, 5.5), ...(g.was || this.touch ? {} : this.bones(h.l, h.hs)) };
    });
    // Görünmeyen el elindekini bırakır; slime son hızıyla uçar.
    for (const [id, g] of grips) if (g.seen !== this.clock) { f.drop(id); grips.delete(id); }
    if (this.standHand) list.push(this.standHand);
    for (let s = 1; s <= n; s++) { for (const h of list) if (h.ox != null) { h.x = h.ox + (h.gx ??= h.x - h.ox) * s / n; h.y = h.oy + (h.gy ??= h.y - h.oy) * s / n; } f.step(list); }
    this.quietFor -= dt; if (f.splat > 3 && this.quietFor < 0) { this.quietFor = .25; this.squish(.32 + Math.random() * .12, clamp(f.splat / 30, .15, .6)); }
    if (f.snaps > 14 && this.quietFor < 0) { this.quietFor = .3; this.squish(1.1, .12); } f.snaps = 0;
  },
  // Islak "şlop" sesi: perdesi düşen kısa bir ton, ardından biraz yükselen ikincisi.
  squish(k, vol) {
    const s = this.sound; if (!s) return;
    try { const c = s.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(420 * k, t); o.frequency.exponentialRampToValueAtTime(90 * k, t + .09); o.frequency.exponentialRampToValueAtTime(230 * k, t + .17); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .19); o.connect(g).connect(s.bus); o.start(t); o.stop(t + .2); } catch (e) { console.warn(e); }
  },
  slimeDraw(x) {
    if (!this.fluid) this.slimeSetup(); const { U, W, H, floor } = this, m = U * .035;
    // Tepsi: slime'ın üstünde durduğu yarı saydam tabla.
    const g = x.createLinearGradient(0, floor, 0, H); g.addColorStop(0, '#ffffff66'); g.addColorStop(.12, '#ffffff2e'); g.addColorStop(1, '#ffffff12'); x.fillStyle = g; x.beginPath(); x.roundRect(-m, floor - U * .004, W + m * 2, H - floor + m * 2, m); x.fill(); x.fillStyle = '#ffffffb0'; x.fillRect(0, floor - U * .004, W, U * .005);
    if (this.stand) { const k = this.stand * 200 / 132; x.drawImage(sprite('el'), this.standAt.x - k / 2, this.standAt.y - k * .8, k, k); }
    paintSlime(x, this);
  },
});
