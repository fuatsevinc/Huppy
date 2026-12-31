// Ana sayfadaki tanıtım: gerçek "Balon patlat" kuralları, kamera yerine fareyi ya da parmağı izleyen çizilmiş bir el.
import { Game, loadSprites, sprite } from '../engine/games.js';
import '../engine/balloons.js';
import '../engine/catching.js';
import '../engine/slicing.js';
import '../engine/moles.js';
import '../engine/lotus.js';
import '../engine/bouncing.js';
import '../engine/rally.js';
import { handAt } from '../engine/hand.js';
import { ROOT } from './root.js';

const c = document.getElementById('tanitim'), x = c.getContext('2d');
let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, game, pos, target = null, last = 0, seen = true;
const track = { l: null, hs: 1 };

function size() {
  const r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio); if (!r.width) return;
  c.width = W = r.width * k; c.height = H = r.height * k; pos = { x: W * .6, y: H * .55 };
  game = new Game('pop', W, H, null); game.demo = true; game.wait = 0; game.next = 0;
  for (let i = 0; i < 90; i++) step(1 / 20, false);
}
function step(dt, play = true) {
  game.left = 99; game.t = 0;
  const U = Math.min(W, H), s = U * .42;
  if (!target && game.items.length) {   // kimse dokunmuyorsa el en yakın balona gider
    const n = game.items.filter(i => i.y < H * .85 && i.y > H * .1).sort((a, b) => Math.hypot(a.x - pos.x, a.y - pos.y) - Math.hypot(b.x - pos.x, b.y - pos.y))[0]; if (n) { pos.x += (n.x - pos.x) * dt * 2; pos.y += (n.y - pos.y) * dt * 2; }
  } else if (target) { const a = 1 - Math.exp(-dt * 16); pos.x += (target.x - pos.x) * a; pos.y += (target.y - pos.y) * a; }
  track.turn = (pos.x / W - .5) * .5; track.hs = s * .5; track.size = s;
  track.l = handAt('open', pos.x - Math.sin(track.turn) * s * .85, pos.y + Math.cos(track.turn) * s * .85, s, track.turn);
  game.update(dt, play ? [track] : []);
}
function frame(now) {
  loop = 0;
  if (still || !seen || document.hidden) return;
  if (game) { const dt = Math.min(.05, (now - last) / 1000); step(dt); draw(dt); }
  last = now; resume();
}
function draw(dt) { x.clearRect(0, 0, W, H); game.draw(x, dt); const s = track.size, k = s * 200 / 132; x.save(); x.translate(track.l[0].x, track.l[0].y); x.rotate(track.turn); x.drawImage(sprite('el'), -k / 2, -k * .8, k, k); x.restore(); }
loadSprites(ROOT, ['el', ...[0, 1, 2, 3, 4, 9].map(n => 'balon' + n)]).then(() => { if (game) draw(0); });

const at = e => { const r = c.getBoundingClientRect(); target = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
c.addEventListener('pointermove', at); c.addEventListener('pointerdown', at); c.addEventListener('pointerleave', () => { target = null; });
new IntersectionObserver(e => { seen = e[0].isIntersecting; resume(); }).observe(c);
let width = 0; new ResizeObserver(() => { if (c.clientWidth !== width) { width = c.clientWidth; size(); draw(0); } }).observe(c);
let loop = 0;
function resume() {
  if (!loop && !still && seen && !document.hidden) loop = requestAnimationFrame(frame);
}
window.addEventListener('huppio-motion', e => { still = !e.detail; resume(); });
document.addEventListener('visibilitychange', resume);
resume();
