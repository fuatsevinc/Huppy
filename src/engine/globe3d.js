// Dünya Küresi'nin görüntüsü. Küre ekran kartında tek bir gölgelendiricide çizilir: uydu fotoğrafı, hava parıltısı, güneş ışığı.
// Yakınlaştıkça fotoğrafın ayrıntılı kareleri küçük bir pencere dokusuna dizilir. Sınırlar, yollar, sular ve adlar üstüne düz çizimle gelir.
// Bakış: { lon, lat, R (kürenin yarıçapı, piksel), X, Y (ortası) }. İzdüşüm paraleldir, kuzey hep yukarıdadır.
import { Atlas, clamp } from './globe-data.js';
const RAD = Math.PI / 180, V = '?v=1', TAU = Math.PI * 2, FONT = 'Rubik,system-ui,sans-serif';
export async function open(root) { const a = new Atlas(root, document.documentElement.lang); await a.open(); return new Globe(root, a).start(); }
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('resim inmedi: ' + src)); i.src = src; });

// Boylam ve enlemden ekrana. z eksi ise arka yüzdedir.
export function project(v, lon, lat, o = {}) { const l = (lon - v.lon) * RAD, p = lat * RAD, q = v.lat * RAD, c = Math.cos(p), s = Math.sin(p), k = Math.cos(l); o.x = v.X + v.R * c * Math.sin(l); o.y = v.Y - v.R * (Math.cos(q) * s - Math.sin(q) * c * k); o.z = Math.sin(q) * s + Math.cos(q) * c * k; return o; }
export function unproject(v, X, Y) { const x = (X - v.X) / v.R, y = (v.Y - Y) / v.R, r = x * x + y * y; if (r > 1) return null; const z = Math.sqrt(1 - r), q = v.lat * RAD, s = z * Math.sin(q) + y * Math.cos(q); let lon = v.lon + Math.atan2(x, z * Math.cos(q) - y * Math.sin(q)) / RAD; if (lon > 180) lon -= 360; if (lon < -180) lon += 360; return { lon, lat: Math.asin(clamp(s, -1, 1)) / RAD }; }
// Ekranda görünen kutu (derece), biraz payla.
export function span(v, W, H) { const h = Math.asin(clamp(Math.hypot(Math.max(v.Y, H - v.Y)) / v.R, 0, 1)) / RAD, w = Math.asin(clamp(Math.max(v.X, W - v.X) / v.R, 0, 1)) / RAD / Math.max(.05, Math.cos(Math.min(89, Math.abs(v.lat) + h * .6) * RAD)); return [v.lon - Math.min(180, w * 1.06), Math.max(-90, v.lat - h * 1.06), v.lon + Math.min(180, w * 1.06), Math.min(90, v.lat + h * 1.06)]; }

const VERT = 'attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }';
const FRAG = `precision highp float; uniform sampler2D all, win; uniform vec2 mid, at, size; uniform float R, t, near, soft; uniform vec4 box; uniform vec3 look;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec2 q=(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-mid)/R; q.y=-q.y; float r=dot(q,q);
if(r>1.){ float d=sqrt(r)-1., a=exp(-d*16.)*.75*smoothstep(.30,.0,d); a*=.55+.45*dot(q/sqrt(r),normalize(vec2(-.5,.6))); gl_FragColor=vec4(vec3(.36,.68,1.)*a,a*.8); return; }
float z=sqrt(1.-r), s0=look.y, c0=look.z, lon, lat; vec2 e;
if(r<.0025){ float tn=s0/c0; e=vec2(q.x/c0*(1.+q.y*tn), q.y-.5*q.x*q.x*tn); } else { float s=z*s0+q.y*c0; lat=asin(clamp(s,-1.,1.)); lon=atan(q.x,z*c0-q.y*s0); e=vec2(lon,lat-look.x); }
vec2 u=at+vec2(e.x/6.2831853,-e.y/3.14159265); vec3 c=texture2D(all,vec2(fract(u.x),u.y)).rgb; vec2 w=vec2(box.x+e.x*box.z, box.y-e.y*box.w);
if(near>0.){ vec2 b=smoothstep(vec2(0.),vec2(.03),w)*smoothstep(vec2(1.),vec2(.97),w); c=mix(c,texture2D(win,w).rgb,near*b.x*b.y); }
if(soft>0.){ float g=dot(c,vec3(.33)); c=mix(c,mix(vec3(g),c,.75)*.72+vec3(.10,.12,.10),soft*.7); }
float far1=1.-smoothstep(1.2,3.,soft*3.+R/max(size.x,size.y)*1.2); vec3 n=vec3(q,z); float sun=clamp(dot(n,normalize(vec3(-.45,.5,.95))),0.,1.); c*=mix(1.,.34+.86*pow(sun,.8),far1);
float sea=smoothstep(.02,.16,c.b-max(c.r,c.g*.86)); c+=vec3(1.,.95,.85)*pow(max(reflect(-normalize(vec3(-.45,.5,.95)),n).z,0.),26.)*.30*sea*far1;
c+=vec3(.30,.60,1.)*pow(1.-z,2.6)*.75*(.35+sun); float edge=clamp((1.-sqrt(r))*R,0.,1.); gl_FragColor=vec4(c*edge,edge); }`;

export class Globe {
  constructor(root, atlas) { this.globe = true; this.root = root + 'dunya/'; this.atlas = atlas; this.pics = new Map(); this.photos = new Map(); this.nets = document.createElement('canvas'); this.win = { key: '', box: null }; this.o = {}; }
  async start() {
    const c = document.createElement('canvas'), gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); this.r = { domElement: c }; this.gl = gl; if (!gl) return this;   // ekran kartı yoksa küre düz çizilir
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0); this.u = Object.fromEntries(['all', 'win', 'mid', 'at', 'size', 'R', 't', 'near', 'soft', 'box', 'look'].map(n => [n, gl.getUniformLocation(p, n)]));
    const big = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 && Math.min(screen.width, screen.height) * (devicePixelRatio || 1) > 700, im = await picture(this.root + 'dunya.webp' + V); this.tex = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; });
    this.upload(0, im); this.sheet = document.createElement('canvas'); this.sheet.width = this.sheet.height = 2; this.upload(1, this.sheet); gl.uniform1i(this.u.all, 0); gl.uniform1i(this.u.win, 1);
    if (big) picture(this.root + 'dunya-buyuk.webp' + V).then(b => { if (!gl.isContextLost()) this.upload(0, b); }, e => console.warn(e)); return this;
  }
  upload(i, src) { const { gl } = this; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); }
  sleep() { this.pics.clear(); this.win = { key: '', box: null }; this.atlas.tiles.clear(); this.nets.width = this.nets.height = 1; this.net = null; }
  // Fotoğraf penceresi: görünen yeri kaplayan kareler tek dokuya dizilir. Uzakta 30 derecelik, yakında 6 derecelik kareler.
  window(v, W, H) {
    const px = v.R * RAD, fine = px > 62; if (px < 15) return 0; const S = fine ? 6 : 30, N = fine ? 4 : 3, P = fine ? 512 : 640, [a, b, c, d] = span(v, W, H), C = Math.floor((v.lon + 180) / S - N / 2 + .5), T = clamp(Math.floor((90 - v.lat) / S - N / 2 + .5), 0, 180 / S - N), key = [fine, C, T].join();
    if (this.win.key !== key) { const old = this.win; this.win = { key, S, N, P, C, T, done: new Set(), old: old.ready ? old.old || old : old.old }; this.win.list = Array.from({ length: N * N }, (_, i) => [i % N, i / N | 0]).map(([i, j]) => ({ i, j, k: `${fine ? 'f' : 'm'}-${((C + i) % (360 / S) + 360 / S) % (360 / S)}-${T + j}`, mid: Math.hypot((C + i + .5) * S - 180 - v.lon, 90 - (T + j + .5) * S - v.lat) })).sort((p, q) => p.mid - q.mid); }
    const w = this.win; if (!w.ready) {
      let all = true; for (const t of w.list) { let p = this.pics.get(t.k); if (!p) { this.pics.set(t.k, p = { im: null }); picture(`${this.root}f/${t.k}.webp${V}`).then(im => { p.im = im; }, () => { p.im = false; }); } if (p.im === null) all = false; }
      if (all) { const s = this.sheet; if (s.width !== N * P) s.width = s.height = N * P; const x = s.getContext('2d'); for (const t of w.list) { const im = this.pics.get(t.k).im; if (im) x.drawImage(im, t.i * P, t.j * P, P, P); else this.plain(x, t, w); } this.upload(1, s); w.ready = true; w.age = 0; w.box = [(w.C * S - 180), 90 - T * S, N * S]; w.old = null; if (this.pics.size > 60) for (const k of [...this.pics.keys()].slice(0, this.pics.size - 40)) if (!w.list.some(t => t.k === k)) this.pics.delete(k); }
    }
    return 1;
  }
  // Karası olmayan kare dosyada yoktur: aynı yer büyük resimden alınır.
  plain(x, t, w) { const b = this.base ||= picture(this.root + 'dunya-buyuk.webp' + V).then(i => (this.baseIm = i), () => null); if (!this.baseIm) { b.then(() => { if (this.win === w) w.ready = false; }); x.fillStyle = '#123a5c'; x.fillRect(t.i * w.P, t.j * w.P, w.P, w.P); return; } const i = this.baseIm, k = i.width / 360, lon = (((w.C + t.i) * w.S) % 360 + 360) % 360; x.drawImage(i, lon * k, (w.T + t.j) * w.S * k, w.S * k, w.S * k, t.i * w.P, t.j * w.P, w.P, w.P); }
  // Ekran kartı görüntüyü kapatırsa ya da hiç açmazsa: mavi daire ve karaların kendisi.
  flat(x, v) { const A = this.atlas, g = x.createRadialGradient(v.X - v.R * .4, v.Y - v.R * .4, 0, v.X, v.Y, v.R); g.addColorStop(0, '#2f8fd0'); g.addColorStop(1, '#0d3a66'); x.save(); x.beginPath(); x.arc(v.X, v.Y, v.R, 0, TAU); x.fillStyle = g; x.fill(); x.clip(); x.fillStyle = '#5c8f4a'; const o = {}; for (const l of A.lands) for (const r of l.rings) { x.beginPath(); let on = false; for (let i = 0; i < r.length; i += 2) { project(v, r[i], r[i + 1], o); if (o.z < 0) continue; if (on) x.lineTo(o.x, o.y); else x.moveTo(o.x, o.y); on = true; } x.fill(); } x.restore(); }
  get alive() { return !!this.gl && !this.gl.isContextLost(); }
  render(v, W, H, t, dt) {
    const { gl, u, r } = this, c = r.domElement, k = Math.min(1, 1280 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); this.window(v, W, H); const B = this.win.ready ? this.win : null; if (B) B.age += dt; const la = v.lat * RAD, px = v.R * RAD;
    gl.uniform2f(u.mid, v.X * k, v.Y * k); gl.uniform2f(u.size, w, h); gl.uniform1f(u.R, v.R * k); gl.uniform2f(u.at, (v.lon + 180) / 360, (90 - v.lat) / 180); gl.uniform3f(u.look, la, Math.sin(la), Math.max(.001, Math.cos(la))); gl.uniform1f(u.soft, clamp(Math.log2(px / 700) / 3.5, 0, 1));
    let near = 0; if (B) { const [lo, top, n] = B.box; let d = v.lon - lo; d = ((d % 360) + 360) % 360; near = clamp(B.age / .3, 0, 1) * clamp((px - 15) / 8, 0, 1); gl.uniform4f(u.box, d / n, (top - v.lat) / n, 1 / RAD / n, 1 / RAD / n); } gl.uniform1f(u.near, near); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return c;
  }

  // ---- harita çizgileri ve adlar. Ağır olduğu için saklanır: bakış az değişince saklanan resim kaydırılıp büyütülür.
  map(x, v, W, H, U, t, q) {
    const n = this.net, moved = !n || Math.abs(v.lon - n.v.lon) + Math.abs(v.lat - n.v.lat) > 1e-9 || v.R !== n.v.R || v.X !== n.v.X || v.Y !== n.v.Y, world = v.R < U * 1.6, s = n ? v.R / n.v.R : 1, p = n && project(v, n.v.lon, n.v.lat), off = n ? Math.hypot(p.x - v.X, p.y - v.Y) / U : 9, key = [W, H, q?.key, q?.show].join();
    const due = !n || n.key !== key || this.atlas.fresh || moved && (world || t - n.t > .11 || s > 1.25 || s < .8 || off > .25); if (due) this.paint(v, W, H, U, t, q, key);
    const m = this.net, f = v.R / m.v.R, o = project(v, m.v.lon, m.v.lat); x.save(); x.translate(o.x, o.y); x.scale(f, f); x.drawImage(this.nets, -m.v.X - m.px, -m.v.Y - m.py, m.w, m.h); x.restore();
  }
  paint(v, W, H, U, t, q, key) {
    const px = Math.round(W * .12), py = Math.round(H * .12), w = W + px * 2, h = H + py * 2, c = this.nets; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.translate(px, py); this.atlas.fresh = false; this.net = { v: { ...v }, t, key, px, py, w, h };
    const A = this.atlas, kmU = 6371 * U / v.R, view = span({ ...v, X: v.X + px, Y: v.Y + py }, w, h), deep = kmU < 330, mid = !deep && kmU < 4200, tiles = deep ? A.seen(view, true) : mid ? A.seen(view, false) : [], T = tiles.length < 26 ? tiles.map(k => A.tile(k)).filter(Boolean) : [], full = T.length && T.length === tiles.length, back = deep && !full ? A.seen(view, false).slice(0, 8).map(k => A.tiles.get(k)?.data).filter(Boolean) : [];
    x.lineJoin = x.lineCap = 'round'; const see = b => (b[0] < view[2] && b[2] > view[0] || b[0] - 360 < view[2] && b[2] - 360 > view[0] || b[0] + 360 < view[2] && b[2] + 360 > view[0]) && b[1] < view[3] && b[3] > view[1];
    const q0 = v.lat * RAD, S0 = Math.sin(q0), C0 = Math.cos(q0), { R, X, Y } = v;
    const path = (L, closed, skip = 0) => { x.beginPath(); for (const { p, box } of L) { if (!see(box)) continue; let on = false, lx = 1e9, ly = 1e9; for (let i = 0; i < p.length; i += 2) { const l = (p[i] - v.lon) * RAD, f = p[i + 1] * RAD, c = Math.cos(f), s = Math.sin(f), k = Math.cos(l), z = S0 * s + C0 * c * k; if (z < 0) { on = false; continue; } const a = X + R * c * Math.sin(l), b = Y - R * (C0 * s - S0 * c * k); if (on && skip && Math.abs(a - lx) + Math.abs(b - ly) < skip && i < p.length - 2) continue; if (on) x.lineTo(a, b); else x.moveTo(a, b); on = true; lx = a; ly = b; } if (closed) x.closePath(); } };
    const stroke = (c, w, a = 1, dash = null) => { x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash || []); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; };
    const city = kmU < 26 ? Object.entries(A.streets).find(([, [a, b, w, h]]) => see([a, b, a + w, b + h]))?.[0] : null, C = city && A.city(city), inCity = C && kmU < 14;
    const water = L => { path(L, true, 1); x.fillStyle = '#17507f'; x.globalAlpha = clamp((4200 - kmU) / 1200, 0, 1); x.fill('evenodd'); x.globalAlpha = 1; }; for (const k of [...back, ...T]) water(k.water);
    // Aranan ülke ya da sokak ancak bulununca boyanır.
    if (q?.show && q.type === 'ulke') { const l = A.lands.find(l => l.cc === q.cc); path(l.rings.map((p, i) => ({ p, box: l.boxes[i] })), true, 1); x.fillStyle = q.won ? '#34e07a' : '#ffcb2e'; x.globalAlpha = .5; x.fill(); stroke('#fff', U * .006); }
    if (kmU > 60) { const L = A.lands.flatMap(l => l.ring_ ||= l.rings.map((p, i) => ({ p, box: l.boxes[i] }))); if (!(mid || deep) || !T.length) { path(L, true, world(v, U) ? 3 : 1.5); stroke('#ffffff', U * .0022, .55); } }
    for (const k of [...back, ...T]) {
      const big = kmU > 700; if (!big || kmU < 1900) { const W4 = deep ? [.0075, .006, .0045, .003].map(w => w * clamp(1.5 - kmU / 330, .55, 1.5)) : [.003, .0022]; for (let i = W4.length; i-- > 0;) { if (!k.roads[i].length || deep && i === 3 && kmU > 190 || !deep && i === 1 && kmU > 1000) continue; path(k.roads[i], false, 1.2); const w = Math.max(1, U * W4[i]); if (deep && kmU < 170) stroke('#3a2a12', w + Math.max(1, U * .0024), .55); stroke(['#ffb53d', '#ffd36b', '#fff0b8', '#ffffff'][i], w, deep ? .95 : .7); } }
      path(k.borders[1], false, 1); stroke('#ffffff', U * .0022, .55, [U * .008, U * .008]); path(k.borders[0], false, 1); stroke('#1c1430', U * .007, .5); stroke('#ffe9a8', U * .0036, .95); path(k.borders[2], false, 1); stroke('#ffe9a8', U * .003, .8, [U * .01, U * .01]);
    }
    if (inCity) this.town(x, v, C, city, path, stroke, U, kmU, q);
    if (q?.show && q.lines) { path(q.lines.map(l => l), false); stroke('#1c1430', U * .022); stroke(q.won ? '#34e07a' : '#ffcb2e', U * .014); }
    this.names(x, v, [...T, ...(T.length ? [] : back)], W, H, U, kmU, q, inCity ? C : null);
  }
  town(x, v, C, id, path, stroke, U, kmU, q) {
const [a, b, c, d] = C.box, p = project(v, a, d), r = project(v, c, d), s = project(v, a, b); let ph = this.photos.get(id); if (!ph) { this.photos.set(id, ph = {}); picture(`${this.root}s/${id}.webp${V}`).then(i => { ph.im = i; this.atlas.fresh = true; }, e => console.warn(e)); }
    if (ph.im) { x.save(); x.transform((r.x - p.x) / 840, (r.y - p.y) / 840, (s.x - p.x) / 840, (s.y - p.y) / 840, p.x, p.y); x.globalAlpha = .9; x.drawImage(ph.im, 0, 0, 840, 840); x.restore(); }
    path(C.green, true, 1); x.fillStyle = '#4fae5a'; x.globalAlpha = .4; x.fill('evenodd'); path(C.water, true, 1); x.fillStyle = '#2b7fc0'; x.globalAlpha = .92; x.fill('evenodd'); x.globalAlpha = 1;
    const z = clamp(6 / kmU, .5, 3.2), L = Array.from({ length: 7 }, (_, i) => [...C.plain[i], ...C.streets.filter(s => s.rank === i).flatMap(s => s.lines)]), W = [.011, .01, .009, .0075, .006, .0042, .0036]; for (const pass of [0, 1]) for (let i = 7; i-- > 0;) { const w = U * W[i] * z; path(L[i], false, 1); if (pass) stroke(i < 2 ? '#ffb53d' : i < 4 ? '#ffe08a' : '#ffffff', w, i > 4 && kmU > 9 ? .7 : 1); else if (kmU < 11) stroke('#00000060', w + U * .004); }
  }
  // Adlar: önemliden önemsize, üst üste gelmeden.
  names(x, v, T, W, H, U, kmU, q, C) {
    const A = this.atlas, taken = new Map(), G = U * .06, hit = (a, b, c, d) => { for (let i = Math.floor(a / G); i <= c / G; i++) for (let j = Math.floor(b / G); j <= d / G; j++) for (const r of taken.get(i * 9973 + j) || []) if (a < r[2] && c > r[0] && b < r[3] && d > r[1]) return true; return false; }, keep = r => { for (let i = Math.floor(r[0] / G); i <= r[2] / G; i++) for (let j = Math.floor(r[1] / G); j <= r[3] / G; j++) { const k = i * 9973 + j; if (!taken.has(k)) taken.set(k, []); taken.get(k).push(r); } };
    const tags = this.net.tags = []; let font = ''; x.lineJoin = 'round'; x.textBaseline = 'middle'; x.textAlign = 'center';
    const put = (name, lon, lat, z, c, { dot = 0, weight = 600, must = false, p = null, wide = 0 } = {}) => {
      const o = project(v, lon, lat, this.o); if (o.z < .12 || o.x < -W * .1 || o.x > W * 1.1 || o.y < -H * .1 || o.y > H * 1.1) return false; const f = `${weight} ${z.toFixed(1)}px ${FONT}`; if (f !== font) x.font = font = f; const w = x.measureText(name).width / 2, y = o.y + (dot ? -z * .85 : 0), b = [o.x - w - z * .15, y - z * .6, o.x + w + z * .15, o.y + (dot ? dot : z * .6)]; if (!must && hit(...b)) return false; keep(b);
      if (dot) { x.beginPath(); x.arc(o.x, o.y, dot, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.lineWidth = dot * .6; x.strokeStyle = '#1c1430'; x.stroke(); } x.lineWidth = z * .24; x.strokeStyle = '#140e28d8'; x.strokeText(name, o.x, y); x.fillStyle = c; x.fillText(name, o.x, y); tags.push({ p, name, lon, lat, b }); return true;
    };
    // Ülke sorusunda ülke adları yazmaz; yazsaydı cevap ekranda olurdu. Uzaktan bakışta aranan şehrin adı da görünmez, yaklaşınca çıkar.
    const lands = q?.type !== 'ulke' || q.show, level = Math.log2(40000 / kmU) / 1.25; if (kmU > 420) for (const l of [...A.lands].sort((a, b) => a.min - b.min)) { if (!lands || l.min > level + 1.6) continue; put(l.name, l.x, l.y, U * (l.min < 3 ? .034 : .028), '#ffe9a8', { weight: 800 }); }
    if (q?.type === 'ulke' && !q.show && kmU > 900) return;
    // Yeterince yaklaşan oyuncu aranan köyün adını hep görür: kalabalık yerde başka adların altında kalmaz.
    if (q?.type === 'koy' && !q.show && kmU < 45) put(q.name, q.x, q.y, U * .0255, '#fff', { dot: U * .0045, p: { cc: q.cc, region: q.region } });
    const near = []; if (kmU > 24) for (const t of A.towns) { if (t.rank > clamp(level * 1.45 - 1.1, -1, 9)) continue; if (kmU > 900 && q?.type === 'sehir' && !q.show && t.name === q.name) continue; if (put(t.name, t.x, t.y, U * (t.rank < 3 ? .030 : .026), '#fff', { dot: U * .0055, weight: 700, p: t })) near.push(t); else if (kmU < 420) near.push(t); }
    if (kmU < 1300) { const K = kmU > 330 ? 0 : kmU > 120 ? 1 : 2; let n = 0; for (const p of T.flatMap(k => k.top).sort((a, b) => a.kind - b.kind || b.pop - a.pop)) { if (p.kind > K || kmU > 330 && p.pop < 5 || p.kind === 2 && kmU > 60 && p.pop < 3) continue; if (n > 130) break; if (p.kind < 2 && near.some(t => Math.abs(t.x - p.x) < .14 && Math.abs(t.y - p.y) < .1)) continue; if (put(p.name, p.x, p.y, U * [.028, .0255, .0225][p.kind], ['#fff', '#fff', '#e9f3ff'][p.kind], { dot: U * [.005, .0045, .0035][p.kind], p })) n++; } }
    // Sokak adları köy adlarından sonra yazılır: ikisi çakışırsa aranan köy görünür kalır.
    if (C) { const S = C.streets.filter(s => !(q?.show && s.name === q.name)).map(s => ({ s, l: s.lines.reduce((a, b) => b.p.length > a.p.length ? b : a) })); if (q?.type === 'sokak' && kmU < 3.5) for (const a of S) if (a.s.name === q.name) a.first = 1; S.sort((a, b) => (b.first || 0) - (a.first || 0) || a.s.rank - b.s.rank || b.l.p.length - a.l.p.length); let n = 0; for (const { s, l } of S) { if (s.rank > (kmU > 7 ? 3 : kmU > 3.5 ? 4 : 6) || n > 70) continue; if (this.along(x, v, s, W, H, U * (s.rank < 4 ? .025 : .022), hit, keep)) { n++; } font = ''; } }
  }
  // Sokağın adı kendi doğrultusunda yazılır: ekranda kalan en düz parça seçilir.
  along(x, v, s, W, H, z, hit, keep) {
    x.font = `600 ${z.toFixed(1)}px ${FONT}`; const w = x.measureText(s.name).width; let best = null; for (const { p } of s.lines) { let px = null, run = 0, from = null; for (let i = 0; i < p.length; i += 2) { const o = project(v, p[i], p[i + 1]), ok = o.x > W * .02 && o.x < W * .98 && o.y > H * .08 && o.y < H * .98; if (!ok) { px = from = null; continue; } if (!from) from = o; const d = Math.hypot(o.x - from.x, o.y - from.y), a = Math.atan2(o.y - from.y, o.x - from.x); if (px && Math.abs(Math.sin(a - Math.atan2(o.y - px.y, o.x - px.x))) > .35) { from = px; } else if (d > (best?.d || w * .8)) best = { d, x: (o.x + from.x) / 2, y: (o.y + from.y) / 2, a }; px = o; } }
    if (!best) return false; let { a } = best; if (Math.cos(a) < 0) a += Math.PI; const c = Math.abs(Math.cos(a)) * w / 2 + z * .5, d = Math.abs(Math.sin(a)) * w / 2 + z * .5, b = [best.x - c, best.y - d, best.x + c, best.y + d]; if (hit(...b)) return false; keep(b); x.save(); x.translate(best.x, best.y); x.rotate(a); x.lineWidth = z * .26; x.strokeStyle = '#140e28e0'; x.strokeText(s.name, 0, 0); x.fillStyle = '#fff'; x.fillText(s.name, 0, 0); x.restore(); return true;
  }
}
const world = (v, U) => v.R < U * 1.6;
