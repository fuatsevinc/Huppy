// Robot tasarım ekranının üç boyutlu tarafı: dönen robot, seçeneklerin küçük resimleri ve oyunlarda kullanılacak resimler. three.js yalnızca bu ekran açılınca iner.
import { Color, Group, MeshPhysicalMaterial, NeutralToneMapping, OrthographicCamera, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { light, pose, Robot } from '../../tools/maskot/robot.js';
import { Maskot, POSES, torso } from './maskot3d.js';
import { colors, dress, dressed, skin, sleeves } from './kostum3d.js';
import { become, tail } from './karakter3d.js';
import { HEAD, WHO, read, valid } from '../data/kostum.js';
import { SHEETS } from './kukla-data.js';
import { spriteUrl } from './games.js';
const make = (w, h, alpha = true) => { const r = new WebGLRenderer({ antialias: true, alpha, preserveDrawingBuffer: true }); r.toneMapping = NeutralToneMapping; r.setClearColor('#000', 0); r.setSize(w, h, false); const s = new Scene(); light(r, s).castShadow = false; return { r, s }; };
const free = o => o.traverse(m => { m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { x.emissiveMap?.dispose(); x.map?.dispose(); x.dispose(); } });
const page = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const blobOf = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('resim çıkmadı')), 'image/webp', .88));

// Sürükleyerek çevrilen robot. Dokunulmazsa yavaşça salınır; hareketi azalt ayarında durur.
export class Atolye {
  constructor(canvas) {
    this.c = canvas; const r = this.r = new WebGLRenderer({ canvas, antialias: true, alpha: true }); r.toneMapping = NeutralToneMapping; r.setClearColor('#000', 0); this.s = new Scene(); light(r, this.s).castShadow = false; this.cam = new PerspectiveCamera(25, 1, .1, 100); this.yaw = .35; this.push = 0; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.joy = 0;
    canvas.style.touchAction = 'pan-y'; canvas.onpointerdown = e => { this.from = e.clientX; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (this.from == null) return; this.yaw += (e.clientX - this.from) * .012; this.from = e.clientX; this.held = true; }; canvas.onpointerup = canvas.onpointercancel = () => { this.from = null; };
    canvas.onkeydown = e => { const d = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (d) { this.yaw += d; this.held = true; e.preventDefault(); } };
  }
  // back: sırt eşyası seçilirken robot arkasını döner.
  show(code, back = false) { const was = this.man; this.man = new Maskot(valid(code)); this.man.root.position.y = -5.6; this.s.add(this.man.root); if (was) { this.man.pose = was.pose; this.s.remove(was.root); free(was.root); } this.joy = 1.2; if (back !== this.back) { this.back = back; this.yaw = back ? Math.PI - .5 : .35; this.held = false; } }
  start() { if (this.on) return; this.on = true; let last = performance.now(); const step = now => { if (!this.on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!document.hidden) this.draw(now / 1000, dt); requestAnimationFrame(step); }; requestAnimationFrame(step); }
  stop() { this.on = false; }
  draw(t, dt) {
    const w = this.c.clientWidth, h = this.c.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w || !h || !this.man) return; if (this.c.width !== Math.round(w * q) || this.c.height !== Math.round(h * q)) { this.r.setPixelRatio(q); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.position.set(0, 1.2, Math.max(31, 25 / this.cam.aspect)); this.cam.lookAt(0, .55, 0); this.cam.updateProjectionMatrix(); }
    this.joy = Math.max(0, this.joy - dt); const m = this.man, happy = this.joy > 0; m.face(happy ? 'sevinc' : 'bak', !happy && t % 3.6 > 3.45 ? 1 : 0); m.move(happy && !this.still ? POSES.sevin : POSES.dur, Math.min(1, dt * 9)); m.root.rotation.y = this.yaw + (this.held || this.still ? 0 : Math.sin(t * .7) * .3); this.r.render(this.s, this.cam);
  }
}

// Seçeneklerin küçük resimleri: başlık için kafa, kıyafet için gövde, sırt için arka, kostüm için bütün robot görünür.
const VIEW = { bas: [.35, 2.75, 15], kiyafet: [.3, -.95, 12], sirt: [Math.PI - .45, -.7, 17], hazir: [.35, .7, 33] };
export class Icons {
  draw(canvas, code, kind) {
    const { r, s } = this.k ||= make(200, 200), [yaw, y, z] = VIEW[kind], m = new Maskot(valid(code)), cam = new PerspectiveCamera(25, 1, .1, 100); m.face('sevinc'); m.move(POSES.dur); m.root.position.y = -5.6; m.root.rotation.y = yaw; s.add(m.root); cam.position.set(0, y + (kind === 'hazir' ? 0 : .5), z); cam.lookAt(0, y, 0); r.render(s, cam); s.remove(m.root); free(m.root);
    canvas.width = canvas.height = 200; canvas.getContext('2d').drawImage(r.domElement, 0, 0);
  }
  end() { this.k?.r.dispose(); this.k?.r.forceContextLoss(); this.k = null; }
}

// ---- oyunlarda kullanılan resimler
// Maskotun hazır resimlerindeki (public/sprites/robot-*.webp) duruşlar.
const HANG = { R: [-.78, -.86, .2], L: [.78, -.86, .2] }, MOODS = {
  'robot-merhaba': { ...HANG, face: 'mutlu', yaw: .1, roll: .04, R: [-1.1, .06, .3], Rp: [0, .1, 1], Rc: 0 }, 'robot-sevinc': { face: 'yildiz', y: .02, R: [-.98, .12, .35], L: [.98, .12, .35], Rp: [0, 0, 1], Lp: [0, 0, 1], Rc: 0, Lc: 0 },
  'robot-uzgun': { ...HANG, face: 'uzgun', yaw: .05, hp: .14, swirl: .5 }, 'robot-dusun': { face: 'dusun', yaw: -.1, hr: -.1, look: [.3, .5], R: [-.2, -.2, .75], Rp: [0, 0, 1], Rc: [.1, .1, .9, 1, 1], L: [.45, -.62, .6], Lp: [0, 1, .2], Lc: .2 },
  'robot-tamam': { ...HANG, face: 'goz', yaw: .08, hr: .06, R: [-.8, -.25, .6], Rp: [1, 0, .3], Rc: [0, 1, 1, 1, 1] }, 'robot-uyku': { ...HANG, face: 'uyku', hr: -.3, roll: -.05, hp: .1, swirl: 0 },
};
const TALL = { buyucu: .74, parti: .84, migfer: .84, altin: .84, korsan: .8, cam: .8, bere: .92, kask: .9, kahraman: .9, dino: .94, ari: .86, ugur: .86, tavsan: .72, gokkusagi: .78, kopekbaligi: .78, neon: .84, tekboynuz: .74, buz: .72 };   // anteninden yüksek ya da geniş başlıkta robot küçülür
const EARS = { tavsan: .72, fil: .76, kivircik: .84, koala: .84, topuz: .86, aslan: .86, inek: .86, tilki: .86, dik: .88, kopek: .88, maymun: .9, kedi: .9, orgu: .9, uzun: .92, atkuyruk: .92, ayi: .9, panda: .9, kaplan: .9, ordek: .92, penguen: .92 };   // kulağı ya da saçı kafadan taşan karakter
// dark: koyu eklemler de gövdenin rengini alır (insan ve hayvan karakterler).
function recolor(x, w, h, look, X = 0, Y = 0, dark = false) {
  const im = x.getImageData(X, Y, w, h), d = im.data, body = new Color(look.white).convertLinearToSRGB(), trim = new Color(look.teal).convertLinearToSRGB(); for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue; const [r, g, b] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, g, b), m = Math.min(r, g, b), s = M ? (M - m) / M : 0;
    if (s > .5 && r === m && g > r * 1.6 && b > r * 1.4 && Math.abs(g - b) < M * .3) { const k = M / 184, lit = m * .5; d[i] = trim.r * 255 * k * .9 + lit; d[i + 1] = trim.g * 255 * k * .9 + lit; d[i + 2] = trim.b * 255 * k * .9 + lit; }   // turkuaz parçalar
    else if (dark && !(s > .5 && r === M)) { const k = (.66 + M / 255 * .34) * 255; d[i] = body.r * k * .97; d[i + 1] = body.g * k * .92; d[i + 2] = body.b * k; }   // kaleci eldiveni turuncu kalır
    else if (M > 105 && (s < .3 || g === m && s < .5 && b > r * .85)) { d[i] = r * body.r; d[i + 1] = g * body.g; d[i + 2] = b * body.b; }   // beyaz kabuk ve mor gölgesi
  } x.putImageData(im, X, Y);
}
// Kollu bacaklı oyuncu: kafa ve gövde giyinik çizilir, kol ve bacaklar hazır resimden boyanır.
async function doll(code, root) {
  const { at, ppu } = SHEETS.cocuk, img = new Image(); img.src = root + spriteUrl('maskot-cocuk'); await img.decode(); const sheet = page(img.width, img.height), x = sheet.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); recolor(x, sheet.width, sheet.height, colors(code));
  // Kıyafet kolları ve bacakları da kaplıyorsa o parçalar kendi rengiyle yeniden boyanır.
  const S = sleeves(code, new Robot()), wear = skin(code), base = colors(code); for (const [n, c, s] of [['uyluk', wear.b], ['baldir', wear.c], ['ustkol', wear.u], ['onkol', wear.k], ['eldiven', wear.e], ['el', wear.e], ['yumruk', wear.e], ['ayak', wear.a, wear.s]]) if (c) { const [X, Y, w, h] = at[n], own = v => v === 'renk' ? base.teal : v; x.clearRect(X, Y, w, h); x.drawImage(img, X, Y, w, h, X, Y, w, h); recolor(x, w, h, { white: own(c), teal: own(s) || (S.being ? own(c) : base.teal) }, X, Y, S.being); }
  const k = make(100, 100), bot = new Robot(colors(code)), Z = sleeves(code, bot), body = (Z.being && become(code, bot), torso)(bot.M, Z.part('b') === bot.M ? new MeshPhysicalMaterial({ color: '#2b2560', roughness: .5, clearcoat: .5 }) : Z.part('b').white, Z.being && bot.own), back = new Group(), head = new Group(), parts = {}; back.position.set(0, -1.3, -.9); if (Z.being) tail(code, bot, body, [0, -2.35, -.62], 1); bot.head.removeFromParent(); head.add(bot.head); dress(code, bot, { head: bot.head, body, on: body.on, u: 1.06, back });
  const shot = (o, x0, x1, y0, y1) => { const w = Math.ceil((x1 - x0) * ppu), h = Math.ceil((y1 - y0) * ppu), cam = new OrthographicCamera(x0, x1, y1, y0, .1, 60); cam.position.z = 20; k.r.setSize(w * 2, h * 2, false); k.s.add(o); k.r.render(k.s, cam); k.s.remove(o); const c = page(w, h), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(k.r.domElement, 0, 0, w, h); return { c, ax: -x0 * ppu, ay: y1 * ppu }; };
  parts.govde = shot(body, -1.9, 1.9, -4.2, 1.2); if (back.children.length) parts.sirt = shot(back, -2.6, 2.6, -4.6, 2.2);
  for (const [n, f, blink] of [['bak', 'bak', 0], ['kirp', 'bak', 1], ['sevinc', 'sevinc', 0], ['saskin', 'saskin', 0]]) { bot.set(pose({ face: f, swirl: 0 }), 0, { blink }); bot.head.position.set(0, .1, 0); bot.head.scale.setScalar(1); head.scale.setScalar(1.38); parts[n] = shot(head, -2.4, 2.4, -1.6, 3.6); }
  let X = 0, Y = sheet.height, row = 0; const where = { ...at }, W = 1024; for (const [n, p] of Object.entries(parts)) { if (X + p.c.width > W) { X = 0; Y += row; row = 0; } where[n] = [X, Y, p.c.width, p.c.height, p.ax, p.ay]; X += p.c.width; row = Math.max(row, p.c.height); }
  const all = page(W, Y + row), a = all.getContext('2d'); a.drawImage(sheet, 0, 0); for (const [n, p] of Object.entries(parts)) a.drawImage(p.c, where[n][0], where[n][1]); k.r.dispose(); k.r.forceContextLoss(); return { blob: await blobOf(all), at: where };
}
// Döner: ad → { blob, at }. root: resim klasörünün yeri.
export async function bake(code, root = '/') {
  const out = {}, k = make(400, 400), bot = dressed(code), size = Math.min(TALL[HEAD[read(code).bas][0]] || 1, EARS[WHO[read(code).karakter]] || 1), cam = new PerspectiveCamera(21.4, 1, .1, 50); cam.position.set(0, .18, 9.1); cam.lookAt(0, .18, 0); k.s.add(bot.root); const snap = async (w = 400) => { k.r.render(k.s, cam); const c = page(w, w), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(k.r.domElement, 0, 0, w, w); return { blob: await blobOf(c) }; };
  for (const [n, p] of Object.entries(MOODS)) { bot.set(pose({ ...p, s: size, y: (p.y || 0) - (1 - size) * 1.25 }), 1.2); out[n] = await snap(); }
  bot.set(pose({ face: 'mutlu', yaw: .12, y: -.62 * size, s: size * .98, swirl: 0 }), 1.2); cam.fov = 18; cam.updateProjectionMatrix(); out.yuz = await snap(200); k.s.remove(bot.root); free(bot.root); k.r.dispose(); k.r.forceContextLoss(); out['maskot-cocuk'] = await doll(code, root); return out;
}
