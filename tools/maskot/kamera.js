// Kameralı oyunların çekimi: maskot kameranın önündeki oyuncudur. Oyunun gerçek kodu çalışır, elin 21 noktası modelin parmaklarından alınır.
import { THREE, Robot, light, pose, V, handPoints } from './robot.js'; import { room } from './oda.js';
const W = 1280, H = 720, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping;
const bg = room(r, W, H, { blur: 3 }), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, W / H, .1, 60); cam.position.set(0, 0, 10); r.setSize(W, H, false); r.setClearColor('#000', 0); light(r, s); const bot = new Robot(); s.add(bot.root);
const VH = 2 * 10 * Math.tan(12 * Math.PI / 180), toW = (x, y) => [(x / W - .5) * VH * W / H, (.5 - y / H) * VH], toS = v => { const q = v.clone().project(cam); return { x: (q.x + 1) / 2, y: (1 - q.y) / 2, z: 0 }; };
export const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), OPEN = [0, 0, 0, 0, 0];
const st = { h: { R: V(-1, .2, 0), L: V(1, .2, 0) }, v: { R: V(0, 0, 0), L: V(0, 0, 0) }, root: V(0, 0, 0), rv: V(0, 0, 0), t: 0, seq: 0, busy: {} };
const spring = (p, v, to, w, dt) => { const a = to.clone().sub(p).multiplyScalar(w * w).addScaledVector(v, -2 * w); v.addScaledVector(a, dt); p.addScaledVector(v, dt); };
const at = (a, b, k) => a + (b - a) * k;
let S = .86;
export function draw(game, dt) {
  S = game?.id === 'drums' ? 1.3 : .86;
  st.t += dt; const t = st.t, id = game?.id, px = p => { const [a, b] = toW(p.x, p.y); return V(a, b, 0); }; let extra = {}, face = 'sevinc', want = {}, root = null, fast = 16, wear = [];
  if (id === 'pop') {
    const items = game.items.filter(i => i.y < H * .74 && i.y > H * .16 && i.x > 90 && i.x < W - 90).sort((a, b) => a.y - b.y), i = items.find(i => i === st.tar) || items[0]; st.tar = i;
    if (i) { const p = px(i), k = st.side = Math.abs(p.x - st.root.x) > .25 ? (p.x < st.root.x ? 'R' : 'L') : st.side || 'R'; want[k] = p; root = V(p.x + (k === 'R' ? 1.05 : -1.05), Math.min(.35, Math.max(-.6, p.y - .1)), 0); const o = items.find(j => j !== i && (px(j).x - root.x) * (k === 'R' ? 1 : -1) > .3); if (o) want[k === 'R' ? 'L' : 'R'] = px(o); } wear = [];
  } else if (id === 'slice') {
    const sw = st.sw; if (sw && (sw.t += dt) < sw.d) { const k = sw.t / sw.d; want[sw.k] = V(at(sw.a.x, sw.b.x, k), at(sw.a.y, sw.b.y, k) + Math.sin(k * Math.PI) * .15, 0); fast = 60; root = st.keep; }
    else { st.sw = null; const i = game.items.filter(i => i.kind !== 'bomba' && i.y < H * .62 && i.vy > -330).sort((a, b) => b.vy - a.vy)[0]; if (i) { const p = px({ x: i.x + i.vx * .1, y: i.y + i.vy * .1 }), k = p.x < st.root.x ? 'R' : 'L', d = st.h[k].x < p.x ? 1 : -1; st.sw = { k, t: 0, d: .2, a: V(p.x - d * .75, p.y + .3, 0), b: V(p.x + d * .75, p.y - .3, 0) }; want[k] = st.sw.a; st.keep = root = V(p.x + (k === 'R' ? 1 : -1), Math.min(.2, p.y - .35), 0); st.h[k].lerp(st.sw.a, .8); } }
    face = 'kararli';
  } else if (id === 'drums') {
    // 120 vuruşta sekizlikler: sağ el zil ve trampet, sol el tomlar.
    const g = t - .5, bt = g / .25, n = Math.floor(bt), f = bt - n, D = Object.fromEntries(game.drumSet().map(d => [d.n, d])), pat = { R: [null, null, 'snare', null, null, null, 'snare', null], L: ['floor', null, null, null, 'floor', null, null, null] };
    for (const k of ['R', 'L']) { const P = pat[k], cur = P[((n % 8) + 8) % 8], nx = P[(((n + 1) % 8) + 8) % 8], d = D[[1, 2, 3, 4, 5, 6, 7, 8].map(i => P[(((n + i) % 8) + 8) % 8]).find(Boolean)], up = nx ? Math.sin(Math.min(1, f * 1.15) * Math.PI) : 1; const c = D[cur] || d, K = f < .5 && cur ? c : d, h = nx ? (1 - f) ** .6 : cur ? Math.min(1, f * 2) : 1; want[k] = px({ x: K.x, y: K.y - 14 - h * (K.ry + 78) }); st.hitPhase = f; }
    fast = 34; root = V(0, -.5 + Math.abs(Math.sin(t * Math.PI * 2)) * -.06, 0); extra.roll = Math.sin(t * Math.PI) * .06; wear = ['kulaklik'];
  }
  bot.wear(...wear); root ||= V(Math.sin(t * .8) * .5, 0, 0); if (!game?.t) { root = V(0, 0, 0); want = { R: V(-1.25 + Math.sin(t * 9) * .18, .75, 0) }; }
  const n = 4; for (let i = 0; i < n; i++) spring(st.root, st.rv, root, id === 'drums' ? 9 : 7, dt / n); for (const k of ['R', 'L']) { const m = k === 'R' ? -1 : 1, rest = V(st.root.x + m * 1.02, st.root.y - .05 + Math.sin(t * 3 + m) * .06, 0), to = want[k] || rest; for (let i = 0; i < n; i++) spring(st.h[k], st.v[k], to, want[k] ? fast : 9, dt / n); }
  const q = pose({ x: st.root.x, y: st.root.y + Math.sin(t * 2.6) * .04, s: S, face, roll: -st.rv.x * .07 + (extra.roll || 0), yaw: Math.max(-.3, Math.min(.3, st.rv.x * .09)), hr: st.rv.x * .03, Rc: OPEN, Lc: OPEN, Rp: [0, 0, 1], Lp: [0, 0, 1], look: [0, 0] });
  for (const k of ['R', 'L']) { const m = k === 'R' ? -1 : 1, l = st.h[k].clone().sub(V(q.x, q.y, 0)).multiplyScalar(1 / S).applyAxisAngle(V(0, 0, 1), -q.roll), sh = V(m * .5, -.22, .02), d = l.clone().sub(sh), L = d.length(); d.normalize(); l.addScaledVector(d, -Math.min(.42, L * .45)); q[k] = [l.x, l.y, .42]; }
  bot.set(q, t, { blink: t % 2.7 < .12 ? 1 : 0, face, talk: .5 + .5 * Math.sin(t * 12) }); r.render(s, cam); x.drawImage(bg, 0, 0); x.drawImage(r.domElement, 0, 0);
  return ['R', 'L'].map(k => handPoints(bot, k).map(toS));
}
Object.assign(window, { maskot: { cv, draw } });
