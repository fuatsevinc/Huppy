// Hayvan hikâyelerinin sonu: anne ya da baba yuvaya yürür, topladığını yavrularına verir, sonunda birbirlerine sarılırlar. Yaklaşık on üç saniyelik canlı sahne.
// Üç plan vardır: yuva (dönüş), <ad>-yemek (yedirme), <ad>-kucak (sarılma). Resimler kesilmez, ekran kartında yumuşakça bükülür: başlar oynar, göz kırpılır, gövde nefes alır.
// Yüzlerin yeri wild-animals.js içindedir. Dönüşte yürüyen büyük hayvanın kareleri tools/yaban/kos.py ile çizilir (son-<ad>.webp).
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const FILM = 13, FEED = 3, HUG = 7.4, GIVE = [3.8, 4.9, 6];

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
// Resmi verilen yere serer; ekranın resimden taşan yerleri resmin aynasıyla dolar, dik telefonda da boşluk kalmaz.
function spread(x, img, X, Y, w, W, H) { const h = w * img.height / img.width; for (let j = -Math.ceil(Y / h); Y + j * h < H; j++) for (let i = -Math.ceil(X / w); X + i * w < W; i++) { x.save(); x.translate(X + i * w + (i % 2 ? w : 0), Y + j * h + (j % 2 ? h : 0)); x.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1); x.drawImage(img, 0, 0, w + 1, h + 1); x.restore(); } }
const shadow = (x, X, Y, r, a = .5) => { x.save(); x.translate(X, Y); x.scale(1, .2); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(20,8,2,${a})`); g.addColorStop(1, 'rgba(20,8,2,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.restore(); };
function heart(x, X, Y, r, a) { x.save(); x.translate(X, Y); x.scale(r, r); x.globalAlpha *= a; x.beginPath(); x.moveTo(0, .9); x.bezierCurveTo(-1.5, -.1, -.85, -1.15, 0, -.4); x.bezierCurveTo(.85, -1.15, 1.5, -.1, 0, .9); x.fillStyle = '#ff5d78'; x.fill(); x.fillStyle = '#ffffff90'; x.beginPath(); x.ellipse(-.48, -.38, .2, .13, -.7, 0, TAU); x.fill(); x.restore(); }

// ---- bükülen resim
const FACE = .105, FS = `precision highp float; uniform sampler2D den; uniform vec2 O; uniform float w, high, hs, fall; uniform vec3 top; uniform vec4 C[5], M[5], E[6];
void main(){ vec2 p = (vec2(gl_FragCoord.x, high - gl_FragCoord.y) - O) / w, s = vec2(0.); float lid = 0., sum = 0.;
  for (int i = 0; i < 5; i++) if (C[i].z > 0.) { float r = C[i].z, k = 1. - smoothstep(r * .45, r * 1.45, length((p - C[i].xy) * vec2(1., .9))); vec2 q = C[i].xy + vec2(0., r * 1.05), z = p - q - M[i].xy; float a = -M[i].z; z = mat2(cos(a), sin(a), -sin(a), cos(a)) * z / vec2(1. - M[i].w * .4, 1. + M[i].w); k *= k; s += (q + z - p) * k * k; sum += k; }
  if (sum > 0.) p += s / max(sum, .25);
  for (int i = 0; i < 6; i++) if (E[i].z > 0. && E[i].w > .01) { float r = E[i].z, k = E[i].w; vec2 d = p - E[i].xy; float n = d.x / (r * 1.3); if (abs(n) < 1. && abs(d.y) < r * 3.) { float bow = sqrt(1. - n * n), y = d.y - r * .55 * k * (1. - n * n) + r * .2 * k, lens = r * 1.35 * bow * k * (1. - smoothstep(0., r * 2.4, abs(y))); float side = y < 0. ? -1. : 1.; p.y += side * lens * .9; lid = max(lid, smoothstep(.55, 1., k) * bow * (1. - smoothstep(r * .05, r * .24, abs(y)))); } }
  vec2 t = vec2(p.x, p.y / hs), m = abs(mod(t + 1., 2.) - 1.); if (t.y > 1.) m.y = 1. - (.17 - abs(mod(t.y - 1., .34) - .17)); vec3 c = texture2D(den, m).rgb; c = mix(c, c * vec3(.16, .10, .07), lid * .9); c = mix(c, top, .97 * smoothstep(.09, -.04, t.y) * fall); gl_FragColor = vec4(c, 1.); }`;
let glass = null;   // tek ekran kartı yüzeyi bütün sahnelerde kullanılır
function open() {
  if (glass) return glass.gl && !glass.gl.isContextLost() ? glass : null; const c = canvas(2, 2), gl = c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); glass = { c, gl, tex: new WeakMap(), at: {} }; if (!gl) return null;
  const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { glass.gl = null; return null; } gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); for (const n of ['O', 'w', 'high', 'hs', 'fall', 'top', 'C', 'M', 'E']) glass.at[n] = gl.getUniformLocation(p, n); return glass;
}
// Resmi bükerek çizer. heads: bükülen yerler { u, v, r, x, y, turn, grow }, x ve y r cinsinden; eyes: gözler { u, v, r, shut }.
function warp(x, img, { X, Y, w, W, H, sky, heads, eyes = [] }) {
  const G = open(), hs = img.height / img.width; if (!G) { spread(x, img, X, Y, w, W, H); return; }
  const { gl, c, at } = G, k = Math.min(1, 1400 / Math.max(W, H)), cw = Math.round(W * k), ch = Math.round(H * k); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } gl.viewport(0, 0, cw, ch);
  let tx = G.tex.get(img); if (!tx) { G.tex.set(img, tx = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); } gl.bindTexture(gl.TEXTURE_2D, tx);
  const C = new Float32Array(20), M = new Float32Array(20), E = new Float32Array(24); heads.forEach((h, i) => { C.set([h.u, h.v * hs, h.r, 0], i * 4); M.set([h.x * h.r, h.y * h.r, h.turn, h.grow || 0], i * 4); }); eyes.slice(0, 6).forEach((e, i) => E.set([e.u, e.v * hs, e.r, e.shut], i * 4));
  gl.uniform2f(at.O, X * k, Y * k); gl.uniform1f(at.w, w * k); gl.uniform1f(at.high, ch); gl.uniform1f(at.hs, hs); gl.uniform1f(at.fall, Y > 0 ? 1 : 0); gl.uniform3fv(at.top, sky || [.03, .012, .005]); gl.uniform4fv(at.C, C); gl.uniform4fv(at.M, M); gl.uniform4fv(at.E, E); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); x.drawImage(c, 0, 0, W, H);
}
// Büyük hayvanın yürüyüşü: iki komşu kare birbirine karışır, hareket akıcı olur. step döngünün yeri.
const WALK = 8, spare = {};
function parent(x, pics, A, step, X, Y, h) {
  const f = step % 1 * WALK, i = f | 0, p = pics['son-' + i], q = pics['son-' + (i + 1) % WALK]; if (!p || !q) { const b = pics[A.behind], w = h * .8 * b.width / b.height; x.drawImage(b, X - w / 2, Y - h * .8, w, h * .8); return; }
  const c = spare.c ||= canvas(p.width, p.height); if (c.width !== p.width || c.height !== p.height) { c.width = p.width; c.height = p.height; } const z = c.getContext('2d'), u = A.land ? +(f - i > .5) : ease(f - i);   // çırpılan kanat karışırsa çift görünür
  z.globalCompositeOperation = 'copy'; z.globalAlpha = 1 - u; z.drawImage(p, 0, 0); z.globalCompositeOperation = 'lighter'; z.globalAlpha = u; z.drawImage(q, 0, 0); z.globalAlpha = 1;
  z.globalCompositeOperation = 'source-atop'; const g = z.createLinearGradient(0, 0, 0, c.height); (A.dusk || ['#ff9c3a16', '#3a180a28', '#2a100690']).forEach((v, k) => g.addColorStop(k / 2, v)); z.fillStyle = g; z.fillRect(0, 0, c.width, c.height);   // yuvanın ışığı (dusk), dipte yerin gölgesi
  const w = h * c.width / c.height; x.drawImage(c, X - w / 2, Y - h, w, h);
}
const wink = (t, i) => { const b = (t + i * 1.37) % (2.6 + i * .7); return b < .24 ? Math.sin(b / .24 * Math.PI) : 0; };
// Dönüş: yavrular yolu gözler, büyük hayvan aşağıdan gelir, uzaklaştıkça küçülür.
function homing(x, { t, pics, A, W, H }) {
  const den = pics[A.home], tall = H > W, cubs = A.cubs, n = cubs.length, hs = den.height / den.width, near = A.close || 1, my = cubs.reduce((s, c) => s + c[1] / n, 0), foot = A.foot || my + .24 / near, land = A.land, home = land ? cubs[0][0] - .06 : cubs[0][0] - (A.beside || .115) / near, left = home - .10 / near, right = land ? land[0] + .14 : cubs[n - 1][0] + .10 / near;   // land: kuş yavruların yanına yürümez, gökten gelir
  const w = Math.max(tall ? 0 : W * 1.01, W * (tall ? .97 : .66) / (right - left) * (.88 + .10 * ease(t / 4))), h = w * hs, X = clamp(W / 2 - (left + right) / 2 * w, W - w, 0), Y = H * (tall ? .41 : .37) - my * h, r = FACE / near;
  const heads = cubs.map(([u, v], i) => { const glad = ease((t - .5 - i * .2) / .6); return { u, v, r, x: Math.sin(t * .9 + i * 2.1) * .05 - .10 * glad, y: Math.sin(t * 1.9 + i * 1.7) * .018 - .11 * glad * Math.abs(Math.sin(t * 3.1 + i * .9)), turn: Math.sin(t * 1.15 + i * 2.6) * .035 + Math.sin(t * 2.6 + i) * .06 * glad, grow: .012 * Math.sin(t * 2.1 + i) }; });
  warp(x, den, { X, Y, w, W, H, sky: A.sky, heads, eyes: A.eyes.flatMap((e, i) => e.map(([u, v, own]) => ({ u, v, r: own || r * (A.eye || .125), shut: wink(t, i) }))) }); floor(x, A, Y + h, h, W, H);
  const go = 1 - (1 - clamp(t / 3.4, 0, 1)) ** 1.6; if (land) { const s = 1 - clamp(t / 3.4, 0, 1), k = s ** 1.5, low = clamp((560 - H) / 170, 0, 1) * (tall ? 0 : 1) /* yan telefonda sağ üstteki düğmelerin altına iner */, bh = w * (A.big || .12) * (1 - .86 * k); parent(x, pics, A, t * 1.7, X + (land[0] + low * .03 + .02 * k + .05 * Math.sin(s * 5) * s) * w, Y + (land[1] + low * .06 - .28 * (1 - low * .5) * k + Math.sin(t * 2.2) * .012) * h + bh * .5, bh); return; }
  const bh = w / near * (A.big || .40) * (1 + 1.1 * (1 - go)), bx = X + home * w + W * (tall ? .16 : .10) * (1 - go), by = Y + (foot + .055 / near) * h + H * (tall ? .62 : .95) * (1 - go) ** 1.3; shadow(x, bx, by - bh * .02, bh * .42, .62); parent(x, pics, A, t * 1.35, bx, by, bh);
}
// Yavrular resmin altına kadar uzanıyorsa dipteki yansıma ikinci bir yavru gibi görünür; orası yerin rengine karışır.
function floor(x, A, bottom, h, W, H) { if (!A.floor || bottom >= H) return; const top = bottom - h * .10, g = x.createLinearGradient(0, top, 0, H), at = v => clamp((v - top) / (H - top), 0, 1), [a, b] = A.floor; g.addColorStop(0, a + '00'); g.addColorStop(at(bottom - h * .005), a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, top, W, H - top); }
// Yedirme ve sarılma. F: resimdeki başlar, sonuncusu büyüğündür. Yedirmede tek baş varsa o yavrudur: büyüğün getirdiğini yiyor. hug: sarılma, yoksa yedirme.
function closeUp(x, img, { t, W, H, A, card = 0 }, F, hug) {
  const u = t - (hug ? HUG : FEED), lone = F.length === 1, young = lone ? 1 : F.length - 1, tall = H > W, hs = img.height / img.width, big = F.at(-1), cu = F.reduce((s, f) => s + f[0] / F.length, 0) * .6 + .2, cv = F.reduce((s, f) => s + f[1] / F.length, 0), w = W * (tall ? 1.62 : 1.10) * (1 + (hug ? .10 : .07) * ease((u + .5) / (hug ? 7 : 5.5))), h = w * hs, X = clamp(W / 2 - cu * w, W - w, 0), Y = tall ? H * (.47 - .10 * card) - cv * h : clamp(H * (.46 - .05 * card) - cv * h, H - h, 0);
  const heads = F.map(([a, b, r], i) => {
    if (i === young) return hug ? { u: a, v: b, r, x: Math.sin(t * 1.35) * .13, y: .04 + Math.sin(t * 2.7) * .05, turn: Math.sin(t * 1.35 + .6) * .09, grow: .008 * Math.sin(t * 1.9) } : { u: a, v: b, r, x: Math.sin(t * 1.1) * .10, y: .03 + Math.sin(t * 1.9) * .11, turn: Math.sin(t * 1.9 + .8) * .07 };
    const to = clamp((big[0] - a) * 9, -1, 1); if (hug) return { u: a, v: b, r, x: to * .07 * ease(u / 1.5) + Math.sin(t * 1.35 + i * .7) * .12, y: Math.sin(t * 2.1 + i * 1.3) * .06, turn: Math.sin(t * 1.35 + i * .9) * .10, grow: .02 * Math.sin(t * 1.9 + i) };
    const bite = ease(Math.max(...GIVE.map((g, k) => k % young === i ? 1 - Math.abs(t - g - .5) / .7 : 0))); return { u: a, v: b, r, x: to * .12 * bite + Math.sin(t * 1.6 + i * 2) * .10, y: -.13 * bite - .10 * Math.abs(Math.sin(t * 4.2 + i * 1.3)) + .02 * Math.sin(t * 13) * bite, turn: Math.sin(t * 2.3 + i * 1.9) * .10 }; });
  heads.push({ u: big[0] * .5 + .25, v: cv + .06, r: .30, x: 0, y: 0, turn: 0, grow: .012 * Math.sin(t * 1.9) });   // gövdeler nefes alır
  warp(x, img, { X, Y, w, W, H, sky: A.sky, heads, eyes: hug ? [] : (A.feedEyes || []).map(([a, b, r]) => ({ u: a, v: b, r, shut: wink(t, 0) })) }); floor(x, A, Y + h, h, W, H);
  const at = i => ({ x: X + F[i][0] * w, y: Y + F[i][1] * h, r: F[i][2] * w });
  if (!hug) GIVE.forEach((g, i) => { const c = at(i % young); for (let k = 0; k < 2; k++) { const v = (t - g - .6 - k * .3) / 1.9; if (v > 0 && v < 1) heart(x, c.x + (hash(i * 7 + k) - .5) * c.r + Math.sin(v * 5 + k) * c.r * .12, c.y - c.r - v * c.r * 1.6, c.r * (.13 + .07 * hash(k + i)) * Math.min(1, v * 5), Math.min(1, (1 - v) * 2) * .9); } });
  else for (let i = 0; i < 9; i++) { const life = 3.6 + hash(i) * 2, v = ((u - 1 + hash(i + 5) * life) % life) / life, b = at(F.length - 1); if (u < 1 + hash(i + 9) * 1.5 || v < 0) continue; heart(x, b.x + (hash(i + 20) - .5) * w * .5 + Math.sin(v * 6 + i) * b.r * .15, b.y - v * w * .22, w * (.008 + .008 * hash(i + 30)) * Math.min(1, v * 6), Math.min(1, (1 - v) * 1.8) * .9); }
}
// Sahnenin o anki karesi. t: sahnenin başından geçen süre; FILM'den sonra sarılma sürer, card (0-1) yazı kartına yer açar. Planlar birbirine karışarak geçer.
export function filmFrame(x, o) {
  const { t, W, H, A, pics } = o, feed = pics[A.file + '-yemek'], hug = pics[A.file + '-kucak'], mix = at => clamp((t - at) / .7, 0, 1), a = feed ? mix(FEED) : 0, b = hug ? mix(HUG) : 0, over = (k, draw) => { if (k <= 0) return; x.globalAlpha = k; draw(); x.globalAlpha = 1; }; x.save(); x.imageSmoothingQuality = 'high';
  if (a < 1 && b < 1) homing(x, o); if (b < 1) over(a, () => closeUp(x, feed, o, A.feed, false)); over(b, () => closeUp(x, hug, o, A.hug, true));
  // Havada süzülen ışık tozları ve sıcak kenar.
  for (let i = 0; i < 22; i++) { const y = (hash(i + 60) + t * .018 * (1 + hash(i))) % 1; x.fillStyle = `rgba(255,232,170,${.25 + .35 * Math.sin(t * 1.6 + i * 2) ** 2})`; x.beginPath(); x.arc(W * ((hash(i + 40) + Math.sin(t * .4 + i) * .02) % 1), H * (1 - y), o.U * (.002 + .003 * hash(i + 80)), 0, TAU); x.fill(); }
  const g = x.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .35, W / 2, H * .42, Math.hypot(W, H) * .6); g.addColorStop(0, '#00000000'); g.addColorStop(1, '#1a080090'); x.fillStyle = g; x.fillRect(0, 0, W, H); const open = clamp(1 - t / .6, 0, 1); if (open) { x.fillStyle = `rgba(255,244,214,${open})`; x.fillRect(0, 0, W, H); } x.restore();
}
