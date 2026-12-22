// Slime'ın görünüşü. Parçacıklar küçük bir yüzeyde yumuşak noktalar olarak toplanır; ikinci geçiş bundan kabarık, saydam ve parlak yüzey çıkarır.
// WebGL2 yoksa aynı slime düz renkli dairelerle çizilir, oyun durmaz.
import { LOOK } from './slime.js';
const DOT_V = `#version 300 es
in vec4 p;in vec3 c;uniform vec2 size;uniform float r;out vec3 col;out float k;
void main(){gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0,1);gl_PointSize=r*p.z;col=c;k=p.w;}`;
const DOT_F = `#version 300 es
precision mediump float;in vec3 col;in float k;out vec4 o;
void main(){vec2 d=gl_PointCoord*2.-1.;float w=max(0.,1.-dot(d,d));w=w*w*k;o=vec4(col*w,w);}`;
const FULL_V = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const FULL_F = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D field,room;uniform vec2 px;uniform float gain,clear,metal,aspect;
const float T=.9,FULL=3.4;
float lift(vec2 p){float s=clamp((texture(field,p).a*gain-T)/(FULL-T),0.,1.);return sqrt(s*(2.-s));}
void main(){
  vec4 f=texture(field,uv)*gain;float a=smoothstep(T-.12,T+.12,f.a);
  float dark=smoothstep(.2,1.6,texture(field,uv+vec2(-1.2,3.)*px).a*gain)*.3*(1.-a);
  if(a<.004){if(dark<.01)discard;o=vec4(vec3(.05,.03,.1)*dark,dark);return;}
  vec2 e=px*1.4;float h=lift(uv);
  vec2 g=vec2(lift(uv+vec2(e.x,0))-lift(uv-vec2(e.x,0)),lift(uv+vec2(0,e.y))-lift(uv-vec2(0,e.y)));
  // Geniş yüzeyde hafif dalga: yalnızca kenarı değil içini de canlı gösterir.
  vec2 e3=px*4.;vec2 soft=vec2(texture(field,uv+vec2(e3.x,0)).a-texture(field,uv-vec2(e3.x,0)).a,texture(field,uv+vec2(0,e3.y)).a-texture(field,uv-vec2(0,e3.y)).a)*gain;
  vec3 n=normalize(vec3(-g*2.1-soft*.07,1.));vec3 base=f.rgb/max(f.a,.001);
  vec3 back=texture(room,clamp(vec2(uv.x,1.-uv.y)+vec2(-n.x,n.y)*vec2(.09,.09*aspect)*(.4+h),0.,1.)).rgb;
  vec3 light=normalize(vec3(-.45,.75,.6));float dif=dot(n,light)*.5+.5,rim=pow(1.-n.z,2.2);
  vec3 body=mix(base*(.42+.72*dif),back*(base*1.15+.12)+base*.22,clear*(1.-rim*.6));
  body+=base*smoothstep(.1,.9,-n.y*.8-n.x*-.3)*.28;               // ışık öbür kenardan süzülür
  vec3 env=mix(vec3(.5,.34,.2),vec3(1.,.96,.8),smoothstep(-.7,.8,n.y+.16*sin(n.x*6.+n.y*3.)))*(.55+.5*dif);
  body=mix(body,env*base*1.12+base*base*.12,metal);
  vec3 half_=normalize(light+vec3(0,0,1));float s=pow(max(dot(n,half_),0.),70.)*.95+pow(max(dot(n,normalize(vec3(.55,-.35,.9))),0.),40.)*.22;
  body+=s+rim*.16*mix(vec3(1),base,.4);
  body*=1.-.38*(1.-smoothstep(T,T+.55,f.a));                        // ince koyu kenar, karışık zeminde seçilsin diye
  o=vec4(clamp(body,0.,1.)*a,a);}`;

let gl3 = null;   // sayfa boyunca tek WebGL yüzeyi
class Paint {
  constructor() {
    this.c = document.createElement('canvas'); this.c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); this.c.addEventListener('webglcontextrestored', () => { this.lost = false; this.build(); });
    this.gl = this.c.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!this.gl) throw new Error('WebGL2 yok');
    this.room = document.createElement('canvas'); this.room.width = 128; this.room.height = 72; this.rx = this.room.getContext('2d', { alpha: false }); this.rx.fillStyle = '#8a7fa0'; this.rx.fillRect(0, 0, 128, 72); this.scale = 1; this.build();
  }
  build() {
    const g = this.gl, make = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.bindAttribLocation(p, 1, 'c'); g.linkProgram(p); return { p, u: n => g.getUniformLocation(p, n) }; };
    this.half = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); this.dot = make(DOT_V, DOT_F); this.full = make(FULL_V, FULL_F); this.buf = g.createBuffer(); this.vao = g.createVertexArray(); this.empty = g.createVertexArray();
    g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.buf); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.vertexAttribPointer(0, 4, g.FLOAT, false, 28, 0); g.vertexAttribPointer(1, 3, g.FLOAT, false, 28, 16);
    const tex = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
    this.field = tex(); this.roomTex = tex(); this.fbo = g.createFramebuffer(); this.fw = this.fh = 0;
  }
  resize(w, h) {
    const g = this.gl; if (this.fw === w && this.fh === h) return; this.fw = w; this.fh = h; g.bindTexture(g.TEXTURE_2D, this.field); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo);
    const set = half => { g.texImage2D(g.TEXTURE_2D, 0, half ? g.RGBA16F : g.RGBA8, w, h, 0, g.RGBA, half ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.field, 0); return g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; };
    if (this.half && !set(true)) this.half = false; if (!this.half) set(false);
  }
  // data: x, y, büyüklük, ağırlık, renk. Alan oyun pikselidir.
  draw(data, count, W, H, unit, look, frame) {
    const g = this.gl, cw = Math.round(W * this.scale), ch = Math.round(H * this.scale), fw = Math.ceil(W / 4), fh = Math.ceil(H / 4); if (this.c.width !== cw || this.c.height !== ch) { this.c.width = cw; this.c.height = ch; } this.resize(fw, fh);
    const weight = this.half ? 1 : .16; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.disable(g.SCISSOR_TEST);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.viewport(0, 0, fw, fh); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(this.dot.p); g.uniform2f(this.dot.u('size'), W, H); g.uniform1f(this.dot.u('r'), unit * 2.1 / 4); g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.buf);
    if (!this.half) for (let i = 0; i < count; i++) data[i * 7 + 3] *= weight; g.bufferData(g.ARRAY_BUFFER, data.subarray(0, count * 7), g.STREAM_DRAW); g.drawArrays(g.POINTS, 0, count);
    let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let i = 0; i < count; i++) { const X = data[i * 7], Y = data[i * 7 + 1]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    x0 = Math.max(0, x0 - unit * 2) | 0; y0 = Math.max(0, y0 - unit * 2) | 0; x1 = Math.min(W, x1 + unit * 2.5); y1 = Math.min(H, y1 + unit * 2.5); const s = this.scale, box = [x0, y0, x1 - x0, y1 - y0];
    if (frame) this.rx.drawImage(frame, 0, 0, 128, 72); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.roomTex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, this.room); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.field);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cw, ch); g.clear(g.COLOR_BUFFER_BIT); g.disable(g.BLEND); g.enable(g.SCISSOR_TEST); g.scissor(x0 * s, ch - y1 * s, box[2] * s + 1, box[3] * s + 1);
    const u = this.full.u; g.useProgram(this.full.p); g.uniform1i(u('field'), 0); g.uniform1i(u('room'), 1); g.uniform2f(u('px'), 1 / fw, 1 / fh); g.uniform1f(u('gain'), 1 / weight); g.uniform1f(u('clear'), look.clear); g.uniform1f(u('metal'), look.metal || 0); g.uniform1f(u('aspect'), W / H); g.bindVertexArray(this.empty); g.drawArrays(g.TRIANGLES, 0, 3);
    return box;
  }
}

let data = new Float32Array(0);
export function paintSlime(x, game) {
  const { fluid: f, unit, W, H, clock } = game, look = LOOK[game.kind.id], C = look.colors, extra = f.n * 3; if (data.length < (f.n + extra) * 7) data = new Float32Array((f.n + extra) * 7); let m = 0;
  // Karışık renkler başta eşit dilimlerdedir; her parçacık rengini taşır.
  if (game.tinted !== game.kind) { game.tinted = game.kind; const order = Array.from(f.x.keys()).sort((a, b) => f.x[a] - f.x[b]), wave = C.length > 4 ? 0 : .8; game.tint = []; order.forEach((i, k) => { game.tint[i] = C[clampI(k / f.n * C.length + Math.sin(f.y[i] * .9) * wave, C.length)]; }); }
  const put = (X, Y, size, w, c) => { const o = m++ * 7; data[o] = X * unit; data[o + 1] = Y * unit; data[o + 2] = size; data[o + 3] = w; data[o + 4] = c[0]; data[o + 5] = c[1]; data[o + 6] = c[2]; };
  for (let i = 0; i < f.n; i++) put(f.x[i], f.y[i], 1, 1, game.tint[i]);
  // İnce ipler kopuk noktalar gibi görünmesin: uzamış yayların arası doldurulur.
  for (let i = 0, S = f.link.length / f.n; i < f.n; i++) for (let c = i * S; c < i * S + S && m < f.n + extra; c++) { const j = f.link[c]; if (j < 0) continue; const dx = f.x[j] - f.x[i], dy = f.y[j] - f.y[i], d = Math.hypot(dx, dy); if (d > .62) { const k = Math.ceil(d / .6); for (let q = 1; q < k && m < f.n + extra; q++) put(f.x[i] + dx * q / k, f.y[i] + dy * q / k, .8, .62, game.tint[q * 2 > k ? j : i]); } }
  const t = performance.now(); let box = null; if (gl3 === null) try { gl3 = new Paint(); } catch (e) { console.warn(e); gl3 = false; }
  if (gl3 && !gl3.lost) { box = gl3.draw(data, m, W, H, unit, look, game.view?.frame); const s = gl3.scale; x.drawImage(gl3.c, box[0] * s, box[1] * s, box[2] * s, box[3] * s, ...box); }
  else flat(x, f, unit, game.tint);
  if (look.sparkle) glitter(x, f, unit, clock);
  // Yavaş cihazda çizim inceliği düşer, hareket akıcı kalır.
  if (gl3) { const now = performance.now(), gap = t - (game.lastPaint || t); game.lastPaint = t; if (gap > 0 && gap < 200) game.slow = (game.slow || 0) + (gap > 30 && game.touch || gap > 45 ? 1 : -1); if (game.slow < 0) game.slow = 0; if (game.slow > 40 && gl3.scale > .5) { gl3.scale -= .25; game.slow = 0; } game.paintCost = now - t; }
}
const clampI = (t, n) => Math.min(n - 1, Math.max(0, t | 0));
function flat(x, f, u, tint) { for (const [r, dark] of [[.62, true], [.52, false]]) for (let i = 0; i < f.n; i++) { const c = tint[i]; x.fillStyle = dark ? '#1c1430' : `rgb(${c.map(v => v * 255 | 0)})`; x.beginPath(); x.arc(f.x[i] * u, f.y[i] * u, r * u, 0, 7); x.fill(); } }
// Simler parçacıklarla birlikte gezer ve göz kırpar.
function glitter(x, f, u, clock) { x.fillStyle = '#fff'; for (let i = 0; i < f.n; i += 4) { const k = Math.sin(clock * (1.2 + i % 7 * .3) + i * 1.7); if (k < .35) continue; const s = u * (.05 + .1 * (k - .35)) * (1 + i % 3 * .4), X = f.x[i] * u, Y = f.y[i] * u; x.globalAlpha = (k - .35) * 1.5; x.beginPath(); x.moveTo(X - s * 2, Y); x.quadraticCurveTo(X, Y, X, Y - s * 2); x.quadraticCurveTo(X, Y, X + s * 2, Y); x.quadraticCurveTo(X, Y, X, Y + s * 2); x.quadraticCurveTo(X, Y, X - s * 2, Y); x.fill(); } x.globalAlpha = 1; }
