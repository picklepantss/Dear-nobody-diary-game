// ---------- ink on black paper ----------
// Flat, like a page on a scanner. No lamp, no shine, no shadows.
// What she writes goes onto the page and stays there. The people are drawn again about ten times a second.
const CREAM = 0, PINK = 1, GLOW = 2, HIDE = 3; // hide isn't ink: it's the paper inside somebody's head, so the writing doesn't show through
const RULE0 = 17, RULE = 6.6, line = n => RULE0 + n * RULE;
const NOISE = `float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
`;
const SHADERS = {
  ink: [`in vec2 q; in vec4 A,B,C; uniform vec2 uSize; uniform float uPx; out vec2 vP; flat out vec4 a,b,c;
void main(){ a=A; b=B; c=C; float r=max(B.x,B.y)+uPx*1.5; vec2 d=A.zw-A.xy; float l=length(d); d=l>1e-5?d/l:vec2(1,0); vec2 n=vec2(-d.y,d.x); vP=mix(A.xy-d*r,A.zw+d*r,q.x)+n*r*(q.y*2.-1.); gl_Position=vec4(vP/uSize*2.-1.,0,1); }`,
  NOISE + `in vec2 vP; flat in vec4 a,b,c; uniform float uPx; out vec4 o;
void main(){ vec2 d=a.zw-a.xy; float L=max(length(d),1e-4); vec2 u=d/L; float t=dot(vP-a.xy,u)/L, tc=clamp(t,0.,1.), r=mix(b.x,b.y,tc), e=length(vP-a.xy-d*tc), m=smoothstep(r+uPx*.55,r-uPx*.55,e); if(m<=0.) discard; o=vec4(0); if(c.w>2.5){ o.a=m; return; }
  // gel runs in ropes when it's hurried, and the middle of the line is the first bit to go
  float side=dot(vP-a.xy,vec2(-u.y,u.x))/r, s=mix(b.z,b.w,t), dome=sqrt(max(0.,1.-e*e/(r*r))), dry=1.-c.x, n=vn(vec2(s*1.1+c.y*31.,side*2.6+c.y*7.))*.65+vn(vec2(s*5.,side*6.+c.y*13.))*.35;
  float v=m*smoothstep(dry*1.05-.22,dry*1.05+.12,n+abs(side)*.18*dry)*(.60+.22*dome+.18*vn(vec2(s*2.4+c.y*3.,side*1.5))); if(c.w<.5) o.r=v; else if(c.w<1.5) o.b=v; else o.g=v; }`],
  page: [`in vec2 q; uniform mat3 uSee; out vec2 vP; void main(){ vP=(uSee*vec3(q,1.)).xy; gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1); }`,
  NOISE + `in vec2 vP; out vec4 o; uniform sampler2D tPage,tLive,tOld,tPaper; uniform vec2 uSize; uniform float uDark; uniform vec4 uPull;
vec4 ink(sampler2D t,vec2 p){ vec2 u=p/uSize; return u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.?texture(t,u):vec4(0); }
vec3 sheet(vec2 p,vec4 P,float seed){ vec4 n1=texture(tPaper,p/61.+seed), n2=texture(tPaper,(p.yx+vec2(17.,5.))/97.+seed); float tooth=(n1.b+n2.b)*.5-.5, sp=h1(floor(p*7.3)+seed);
  vec3 c=vec3(.150,.149,.156)*(1.+tooth*.34+(sp-.5)*.10)*(1.+.05*(vn(p*.05+seed*9.)-.5))+vec3(.05)*pow(1.-n1.a,2.);
  float y=(p.y-RULE0)/RULE; c+=vec3(.050,.056,.075)*smoothstep(.62,.1,abs(fract(y+.5)-.5)*RULE/.17)*step(-.4,y)*(.7+.5*vn(p*vec2(.35,9.)+seed)); c*=mix(1.,.42,uDark);
  float bite=max(0.,-tooth-.02)*1.5+(sp-.5)*.10; vec4 g=smoothstep(.08,.50,P-bite), k=g*mix(vec4(.62),vec4(1.),smoothstep(.45,.85,P));
  c=mix(c,vec3(.93,.44,.57)*mix(1.,.27,uDark),k.b); c=mix(c,vec3(.955,.925,.86)*mix(1.,.27,uDark),k.r); return mix(c,vec3(.955,.925,.86)*mix(1.,.86,uDark),k.g); }
void main(){ vec2 p=vP; vec4 L=ink(tLive,p), P=ink(tPage,p); P*=1.-smoothstep(.3,.7,L.a); vec3 c=sheet(p,max(P,L),0.);
  if(uPull.w>0.){ float s=sin(uPull.z), k=cos(uPull.z); vec2 d=p-vec2(50.,0.)-uPull.xy, q=vec2(d.x*k+d.y*s,-d.x*s+d.y*k)+vec2(50.,0.); float e=uSize.y+2.+.5*vn(vec2(q.x*.8,3.))+.25*vn(vec2(q.x*3.,8.)); if(q.y<e){ c=sheet(q,ink(tOld,q),.37); c=mix(c,vec3(.36,.35,.35),smoothstep(.5,.2,e-q.y)); } }
  o=vec4(c,1.); }`],
};
const Ink = {
  K: 10, W: 100, H: 190, n: 0, done: 0, SIZE: 12, MAX: 40000, LIVE: 12000, pull: [0, 0, 0, 0], dark: 0,
  start(canvas) { const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: !!window.TEST, powerPreference: 'high-performance' }); if (!gl) return false; this.data = new Float32Array(this.MAX * this.SIZE); this.live_ = new Float32Array(this.LIVE * this.SIZE); this.build(); return true; },
  build() { const gl = this.gl; this.prog = {}; const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, typeof d === 'number' ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; }; this.quad = buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); this.vbo = buf(this.data.byteLength); this.lbo = buf(this.live_.byteLength);
    const arr = b => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); if (b) { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(1 + i, 1); } } gl.bindVertexArray(null); return v; }; this.vQuad = arr(null); this.vPage = arr(this.vbo); this.vLive = arr(this.lbo);
    const w = this.W * this.K, h = this.H * this.K; this.page = this.target(w, h); this.old = this.target(w, h); this.live = this.target(w, h); this.paper = this.picture(this.fibres || (this.fibres = makePaper())); this.done = 0; },
  program(name) { if (this.prog[name]) return this.prog[name]; const gl = this.gl, [vs, fs] = SHADERS[name], sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float; precision highp int;\n' + s.replace(/RULE0/g, RULE0.toFixed(2)).replace(/RULE/g, RULE.toFixed(2))); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); ['q', 'A', 'B', 'C'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = { l: gl.getUniformLocation(p, a.name), t: a.type }; } return this.prog[name] = { p, u }; },
  use(name, vals, tex) { const gl = this.gl, P = this.program(name); gl.useProgram(P.p); for (const k in vals) { const u = P.u[k], v = vals[k]; if (!u) continue; if (u.t === gl.FLOAT) gl.uniform1f(u.l, v); else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v); else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v); else gl.uniformMatrix3fv(u.l, false, v); } let i = 0; for (const k in tex || {}) if (P.u[k]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k].t || tex[k]); gl.uniform1i(P.u[k].l, i++); } },
  target(w, h) { const gl = this.gl, t = gl.createTexture(); w = Math.round(w); h = Math.round(h); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const T = { t, f, w, h }; this.clear(T); return T; },
  clear(T) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
  picture(src) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; },
  // one short piece of a stroke. s: how far down the stroke it is. flow: 1 a pen that's working, 0 a pen that isn't
  put(kind, x0, y0, x1, y1, r0, r1, s0, s1, flow, seed) { if (this.n >= this.MAX) return; const d = this.data, o = this.n++ * 12; d[o] = x0; d[o + 1] = y0; d[o + 2] = x1; d[o + 3] = y1; d[o + 4] = r0; d[o + 5] = r1; d[o + 6] = s0; d[o + 7] = s1; d[o + 8] = flow; d[o + 9] = seed; d[o + 11] = kind; },
  settle() { const gl = this.gl; if (this.done >= this.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, this.done * 48, this.data, this.done * 12, (this.n - this.done) * 12); this.strokes(this.page, this.vPage, this.vbo, this.done, this.n); this.done = this.n; },
  strokes(to, vao, vb, a, b) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); this.use('ink', { uSize: [this.W, this.H], uPx: this.W / to.w }); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); for (let i = 0; i < 3; i++) gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, a * 48 + i * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b - a); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
  // the people. thrown away and drawn again
  awake(n) { const gl = this.gl; this.clear(this.live); if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, this.lbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.live_, 0, n * 12); this.strokes(this.live, this.vLive, this.lbo, 0, n); },
  // this page is done with. it becomes the one on top, about to be pulled off
  turn() { this.settle(); [this.page, this.old] = [this.old, this.page]; this.clear(this.page); this.n = this.done = 0; },
  show() { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); this.use('page', { uSee: View.matrix(), uSize: [this.W, this.H], uDark: this.dark, uPull: this.pull }, { tPage: this.page, tLive: this.live, tOld: this.old, tPaper: this.paper }); gl.bindVertexArray(this.vQuad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); },
};
// black paper isn't black. it's fibres. b: how dark, a: the odd pale hair
function makePaper() { const N = 512, r = rng(77), W = (x, y) => ((y + N) % N) * N + (x + N) % N, tmp = new Float32Array(N * N);
  const blur = (src, k) => { for (let pass = 0; pass < 2; pass++) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let i = -k; i <= k; i++) s += pass ? src[W(x, y + i)] : src[W(x + i, y)]; tmp[y * N + x] = s / (2 * k + 1); } src.set(tmp); } return src; };
  const level = a => { let m = 0, v = 0; for (const q of a) m += q; m /= a.length; for (const q of a) v += (q - m) * (q - m); v = Math.sqrt(v / a.length); for (let i = 0; i < a.length; i++) a[i] = (a[i] - m) / v; return a; }, white = () => { const a = new Float32Array(N * N); for (let i = 0; i < a.length; i++) a[i] = r(); return a; };
  const fine = level(blur(white(), 1)), mid = level(blur(white(), 3)), hair = new Float32Array(N * N), pale = new Float32Array(N * N);
  for (let i = 0; i < 1500; i++) { let x = r() * N, y = r() * N, a = r() * TAU; const L = 8 + r() * 34, v = (r() - .35) * .9, light = i % 9 === 0 ? r() : 0, c = (r() - .5) * .09; for (let j = 0; j < L; j++) { hair[W(x | 0, y | 0)] += v; if (light) pale[W(x | 0, y | 0)] = Math.max(pale[W(x | 0, y | 0)], light * Math.sin(j / L * Math.PI)); x += Math.cos(a); y += Math.sin(a); a += c + (r() - .5) * .12; } }
  blur(hair, 1); level(hair); const c = document.createElement('canvas'); c.width = c.height = N; const im = c.getContext('2d').createImageData(N, N), d = im.data; for (let i = 0; i < N * N; i++) { d[i * 4] = d[i * 4 + 1] = 0; d[i * 4 + 2] = clamp(128 + (fine[i] * .5 + mid[i] * .45 + hair[i] * .55) * 26, 0, 255); d[i * 4 + 3] = 255 - clamp(pale[i] * 255, 0, 255); } return im; }

// ---------- where the page is on the screen ----------
const View = { w: 390, h: 740, dpr: 1, s: 3.9, ox: 0, oy: 0, sy: 0, low: 0,
  // subtitles get a strip of their own under the page. on a phone on its side it comes in close and follows the pen down the page
  fit(w, h, dpr) { this.w = w; this.h = h; this.dpr = dpr; this.low = Caps.on ? 32 : 0; const H = h - this.low; this.near = h < 560 && w / h > 1.1; this.s = this.near ? Math.min(w / 108, H / 84) : Math.min(w / 100, H / 190); this.ox = (w - this.s * 100) / 2; this.oy = this.near ? 0 : Math.max(0, (H - this.s * 190) / 2); if (!this.near) this.sy = 0; },
  mm(x, y) { return [(x - this.ox) / this.s, (y - this.oy) / this.s - this.sy]; },
  tick(dt) { if (!this.near) return; const seen = (this.h - this.low) / this.s, y = Story.on ? Pen.last : 40; this.sy = approach(this.sy, clamp(seen * .6 - y, seen - 190, 0), 2.2, dt); },
  matrix() { const a = this.mm(0, 0), b = this.mm(this.w, this.h); return [b[0] - a[0], 0, 0, 0, b[1] - a[1], 0, a[0], a[1], 1]; } };
