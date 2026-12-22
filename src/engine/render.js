// WebGL2: nesneyi yeniden boyar, büyütür/küçültür ve arkasında kalan boşluğu doldurur.
// Bütün dokularda v=0 görüntünün üst satırıdır.
const VS = `#version 300 es
in vec2 a; out vec2 p; uniform float flip;
void main(){ p=a; gl_Position=vec4(a.x*2.-1.,(a.y*2.-1.)*flip,0,1); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 p; out vec4 o;`;
const MASK = `uniform sampler2D mask; uniform vec4 roi;
float M(vec2 q){ vec2 u=(q-roi.xy)/roi.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; return smoothstep(.35,.65,texture(mask,u).r); }
float D(vec2 q,vec2 r){ float m=M(q); for(int i=0;i<8;i++){ float a=float(i)*.7854; m=max(m,M(q+r*vec2(cos(a),sin(a)))); } return m; }`;
const COPY = HEAD + `uniform sampler2D t; void main(){ o=vec4(texture(t,p).rgb,1); }`;
const HOLE = HEAD + MASK + `uniform sampler2D t; uniform vec2 rad; void main(){ o=vec4(texture(t,p).rgb,1.-D(p,rad)); }`;
const DOWN = HEAD + `uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0); float w=0.;
 for(int y=0;y<4;y++)for(int x=0;x<4;x++){ vec4 s=texture(t,p+(vec2(x,y)-1.5)*px); c+=s.rgb*s.a; w+=s.a; }
 o=vec4(w>.001?c/w:vec3(0),min(1.,w/4.)); }`;
const UP = HEAD + `uniform sampler2D t,lo; uniform vec2 px; void main(){ vec4 f=texture(t,p); vec3 c=vec3(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) c+=texture(lo,p+vec2(x,y)*px*.75).rgb;
 o=vec4(mix(c/9.,f.rgb,f.a),1); }`;
const COMP = HEAD + MASK + `uniform sampler2D t,fill,hand; uniform vec2 c,rad,line; uniform float s,amt,lm,glow; uniform vec3 tint;
vec3 paint(vec3 x){ vec3 l=pow(x,vec3(2.2)); const vec3 W=vec3(.2126,.7152,.0722); float L=dot(l,W), T=max(dot(tint,W),.012);
 float n=mix(lm,T,.8)*pow((L+.02)/(lm+.02),.9); vec3 r=(tint+.002)/(T+.002)*n; float m=max(r.r,max(r.g,r.b));
 if(m>1.) r=mix(r/m,vec3(1),clamp((m-1.)*.45,0.,.9)); return pow(mix(l,r,amt),vec3(1./2.2)); }
void main(){ vec2 q=c+(p-c)/s; vec3 b=texture(t,p).rgb; float h=texture(hand,p).r; vec3 g=b;
 if(abs(s-1.)>.004) g=mix(b,texture(fill,p).rgb,smoothstep(0.,1.,D(p,rad)));
 float m=M(q)*(1.-texture(hand,q).r); vec3 r=mix(g,paint(texture(t,q).rgb),m);
 if(glow>.01){ float e=D(q,line/s)-M(q); r=mix(r,vec3(1),clamp(e,0.,1.)*glow); }
 o=vec4(mix(r,b,h),1); }`;

export class Renderer {
  constructor() {
    this.canvas = document.createElement('canvas');
    const gl = this.gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('webgl2');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = fs => {
      const g = gl.createProgram(); gl.attachShader(g, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(g, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g));
      const u = {}; for (let i = 0, n = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(g, i); u[a.name] = [gl.getUniformLocation(g, a.name), a.type]; }
      return { g, u };
    };
    this.P = { copy: prog(COPY), hole: prog(HOLE), down: prog(DOWN), up: prog(UP), comp: prog(COMP) };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.frame = this.tex(); this.hand = this.tex(); this.targets = [];
  }
  tex() {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  target(w, h) {
    const gl = this.gl, t = this.tex(), f = gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const r = { t, f, w, h }; this.targets.push(r); return r;
  }
  resize(w, h) {
    const gl = this.gl; for (const x of this.targets) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } this.targets = [];
    this.canvas.width = this.w = w; this.canvas.height = this.h = h;
    this.ping = [this.target(w, h), this.target(w, h)];
    this.dn = []; this.upT = [];
    let a = Math.round(w / 4), b = Math.round(h / 4);
    while (Math.max(a, b) > 2) { this.dn.push(this.target(a, b)); this.upT.push(this.target(a, b)); a = Math.max(1, a >> 1); b = Math.max(1, b >> 1); }
  }
  setMask(tex, data, n) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, data); }
  upload(tex, src) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  pass(name, dst, u) {
    const gl = this.gl, { g, u: loc } = this.P[name]; gl.useProgram(g);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : this.w, dst ? dst.h : this.h);
    let unit = 0; u.flip = dst ? 1 : -1;
    for (const k in loc) {
      const [l, type] = loc[k], v = u[k];
      if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unit++); }
      else if (type === gl.FLOAT) gl.uniform1f(l, v); else if (type === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else gl.uniform4fv(l, v);
    }
    gl.activeTexture(gl.TEXTURE0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  render(frameCanvas, handCanvas, objs) {
    const u = Math.min(this.w, this.h), W = this.w, H = this.h;
    this.upload(this.frame, frameCanvas); this.upload(this.hand, handCanvas);
    let cur = this.frame, k = 0; const rad = [.022 * u / W, .022 * u / H];
    for (const o of objs) {
      if (o.amt < .01 && Math.abs(o.scale - 1) < .004 && o.glow < .01) continue;
      const base = { mask: o.tex, roi: [o.roi.x, o.roi.y, o.roi.w, o.roi.h], t: cur, rad };
      if (Math.abs(o.scale - 1) >= .004) {
        this.pass('hole', this.dn[0], base);
        for (let i = 1; i < this.dn.length; i++) this.pass('down', this.dn[i], { t: this.dn[i - 1].t, px: [1 / this.dn[i - 1].w, 1 / this.dn[i - 1].h] });
        let lo = this.dn.at(-1);
        for (let i = this.dn.length - 2; i >= 0; i--) { this.pass('up', this.upT[i], { t: this.dn[i].t, lo: lo.t, px: [1 / lo.w, 1 / lo.h] }); lo = this.upT[i]; }
        base.fill = lo.t;
      } else base.fill = cur;
      this.pass('comp', this.ping[k], { ...base, hand: this.hand, c: [o.ax, o.ay], line: [.006 * u / W, .006 * u / H], s: o.scale, amt: o.amt, lm: o.lum, glow: o.glow, tint: o.tint });
      cur = this.ping[k].t; k ^= 1;
    }
    this.pass('copy', null, { t: cur });
  }
}
