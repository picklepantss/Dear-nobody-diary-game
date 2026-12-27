// ---------- what the light does. this is the only part of the notebook that knows about colour ----------
const NOISE = `float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
`;
// what light gets to a spot: a lamp, or the hall with somebody in the way, or the sun through a window
const ROOM = `uniform vec3 uLampAt,uLamp,uAir; uniform vec4 uWedge,uShade; uniform float uDay,uNow;
vec3 room(vec2 p,out vec2 ld){ vec3 L=uLampAt-vec3(p,0.); vec3 lit=uLamp*sqrt(uLampAt.z*uLampAt.z/dot(L,L))+uAir; ld=normalize(L.xy);
  if(uWedge.w>0.){ float w=dot(p-uWedge.xy,vec2(cos(uWedge.z),sin(uWedge.z))); lit*=mix(1.,.06+.94*smoothstep(-7.,5.,w),uWedge.w); }
  if(uShade.w>0.){ vec2 q=p-uShade.xy; q.x+=vn(vec2(q.y*.09,2.))*3.; float s=min(length(q/vec2(1.,1.22)),length((q-vec2(5.,uShade.z*2.25))/vec2(2.3,1.35))); lit*=1.-uShade.w*smoothstep(1.16,.80,s/uShade.z); }
  if(uDay>0.){ float t=uNow*.11; vec2 u=p-vec2(41.+sin(t)*1.6,72.+cos(t*.7)*1.2); u=vec2(.93*u.x+.36*u.y,-.30*u.x+.95*u.y); vec2 a=abs(u); float k=smoothstep(38.,33.5,a.x)*smoothstep(62.,57.,a.y)*mix(.12,1.,smoothstep(1.1,3.,a.x))*mix(.12,1.,smoothstep(.8,3.,abs(a.y-19.))); k*=.86+.28*vn(p*.06+vec2(t*2.,0.)); lit=mix(lit,lit*(.74+k*vec3(1.05,.83,.50)),uDay); }
  return lit; }
`;
const STROKE_VS = `in vec2 q; in vec4 A,B,C; uniform vec2 uSize; uniform float uPx,uNow; out vec2 vP; flat out vec4 a,b,c;
void main(){ a=A; b=B; c=C; float r=max(B.x,B.y)+uPx*1.5; vec2 d=A.zw-A.xy; float l=length(d); d=l>1e-5?d/l:vec2(1,0); vec2 n=vec2(-d.y,d.x); vP=mix(A.xy-d*r,A.zw+d*r,q.x)+n*r*(q.y*2.-1.); vec2 g=vP/uSize*2.-1.; if(WET>0.){ float age=uNow-C.z; if(age<0.||age>3.2) g=vec2(9.); } gl_Position=vec4(g,0,1); }`;
const SHADERS = {
  // laying ink down
  ink: [STROKE_VS.replace('WET', '0.'), NOISE + `in vec2 vP; flat in vec4 a,b,c; uniform float uPx; out vec4 o;
void main(){ vec2 d=a.zw-a.xy; float L=max(length(d),1e-4); vec2 u=d/L; float t=dot(vP-a.xy,u)/L, tc=clamp(t,0.,1.), r=mix(b.x,b.y,tc), e=length(vP-a.xy-d*tc), m=smoothstep(r+uPx*.55,r-uPx*.55,e); if(m<=0.) discard;
  float side=dot(vP-a.xy,vec2(-u.y,u.x))/r, s=mix(b.z,b.w,t), dome=sqrt(max(0.,1.-e*e/(r*r))); o=vec4(0);
  if(c.w<.5){ // gel: runs in ropes when it's hurried, and the middle of the line is the first bit to go
    float n=vn(vec2(s*1.1+c.y*31.,side*2.6+c.y*7.))*.65+vn(vec2(s*5.,side*6.+c.y*13.))*.35, dry=1.-c.x; float cover=smoothstep(dry*1.05-.22,dry*1.05+.12,n+abs(side)*.18*dry); o.r=m*cover*(.60+.22*dome+.18*vn(vec2(s*2.4+c.y*3.,side*1.5))); }
  else if(c.w<1.5){ // ballpoint: a groove with a skin of ink in it. little gaps, little blobs
    float n=vn(vec2(s*3.2+c.y*17.,side*1.7+c.y*5.)); o.g=m*(.62+.38*dome)*mix(1.,smoothstep(.08,.3,n),.65); }
  else o.b=m*c.x*smoothstep(.35,.75,vn(vP*3.+c.y*9.)*.7+vn(vP*11.)*.45); }`],
  // the same strokes again, but only the ones that haven't dried
  wet: [STROKE_VS.replace('WET', '1.'), `in vec2 vP; flat in vec4 a,b,c; uniform float uPx,uNow; out vec4 o;
void main(){ vec2 d=a.zw-a.xy; float L2=max(dot(d,d),1e-8), t=clamp(dot(vP-a.xy,d)/L2,0.,1.), r=mix(b.x,b.y,t), e=length(vP-a.xy-d*t), m=smoothstep(r+uPx*.6,r-uPx*.6,e); float age=uNow-c.z; o=vec4(0); if(c.w<.5) o.r=m*clamp(1.-age/3.,0.,1.); else if(c.w<1.5) o.g=m*pow(clamp(1.-age/1.5,0.,1.),1.5); }`],
  // a finger, or a drop of water
  rub: [`in vec2 q; out vec2 uv; void main(){ uv=q; gl_Position=vec4(q*2.-1.,0,1); }`, NOISE + `in vec2 uv; uniform vec2 uSize,uBy; uniform vec4 uAt; uniform float uMode,uPx,uNow; uniform sampler2D tOld; out vec4 o;
void main(){ vec2 p=uv*uSize; vec4 c=texture(tOld,uv); o=c; vec2 d=p-uAt.xy; float l=length(d);
  if(uMode<.5){ float ridge=.55+.45*vn(vec2(dot(d,normalize(vec2(-uBy.y,uBy.x)+1e-5))*4.2,3.)); float len=length(uBy), k=smoothstep(uAt.z,uAt.z*.35,l)*uAt.w*ridge; float a=texture(tOld,uv-uBy/uSize).r, b=texture(tOld,uv-uBy*.5/uSize).r; o.r=max(c.r*(1.-.30*k*min(1.,len)),min(max(a,b),.41)*exp(-len*.05)*smoothstep(.05,.4,k)); }
  else { float edge=uAt.z*(.86+.2*vn(d*.9+7.)+.1*vn(d*2.6)); float k=smoothstep(edge+.12,edge-.25,l)*uAt.w; if(k<=0.) return; float s=0.,w=0.; for(int i=0;i<12;i++){ float g=float(i)*2.4, R=(.25+.75*fract(float(i)*.618))*uBy.x; vec2 f=vec2(cos(g),sin(g))*R*(.6+.8*vn(p*2.1+float(i))); s+=texture(tOld,(p+f)/uSize).r; w+=1.; } o.r=mix(c.r,max(s/w*1.05,c.r*.95),k); float rim=smoothstep(edge-.75,edge-.12,l)*smoothstep(edge+.1,edge-.1,l); o.a=max(c.a,k*.5+rim*.5*uAt.w); } }`],
  // and the page, as you'd see it
  page: [`in vec2 q; uniform mat3 uSee; out vec2 vP; void main(){ vec3 v=uSee*vec3(q,1.); vP=v.xy; gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1); }`, NOISE + ROOM + `in vec2 vP; out vec4 o;
uniform sampler2D tPage,tLive,tWet,tPaper,tWire; uniform vec2 uSize,uSheet,uSheenAt,uSheenBy; uniform vec3 uSheen; uniform float uPx,uCover,uSheenOn,uDark; uniform vec4 uBead; uniform float uSeen[26];
float fold(vec2 p){ p=mat2(.88,.47,-.47,.88)*p; vec2 w=vec2(vn(p*.013+3.7),vn(p*.011+21.3)); float a=p.x*.052+w.x*7.+p.y*.012, b=p.y*.031+w.y*6.-p.x*.02; return .5+.32*sin(a)+.18*sin(b+sin(a)*.7); }
float box(vec2 p,vec2 a,vec2 b,float r){ vec2 c=(a+b)*.5,h=(b-a)*.5-r,q=abs(p-c)-h; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ vec2 p=vP; float edge=box(p,vec2(0),uSheet,2.6); vec3 col; float day=uDay;
  // where the light is coming from, and how much of it gets here
  vec2 ld; vec3 lit=room(p,ld);
  vec4 n1=texture(tPaper,p/43.), n2=texture(tPaper,(p.yx+vec2(17.,5.))/67.); vec2 N=(n1.rg-.5)*1.3+(n2.gr-.5)*.9; float tooth=(n1.b+n2.b)*.5; vec2 wave=vec2(vn(p*.045+3.)-.5+ .5*(vn(p*.013)-.5),vn(p*.05+11.)-.5);
  if(edge>0.){ // whatever the notebook is lying on. a blanket, and it's late
    float f=fold(p), fx=fold(p+vec2(1.2,0.))-f, fy=fold(p+vec2(0.,1.2))-f; vec2 t=mat2(.966,.259,-.259,.966)*p; float knit=.5+.5*sin(t.x*3.4+1.5*sin(t.y*1.7))*sin(t.y*3.4); vec3 cloth=mix(vec3(.030,.027,.036),vec3(.10,.10,.12),day)*clamp(.72+.55*f-dot(vec2(fx,fy),ld)*7.,.12,2.)*(.80+.22*knit+.25*tooth); float sh=smoothstep(9.,0.,box(p-vec2(-1.6,2.4),vec2(0),uSheet,3.)); col=cloth*lit*(1.-.72*sh)*.8;
    float pages=smoothstep(.12,0.,abs(fract(edge*2.2)-.5)-.36); if(edge<1.1&&p.y>2.&&(p.x>50.||p.y>uSheet.y-3.)) col=vec3(.03,.028,.03)*lit*(.6+.5*pages); }
  else { vec2 uv=p/uSize, e=vec2(uPx*1.1,0.); bool in_=uv.y<1.; vec4 P=in_?texture(tPage,uv):vec4(0), V=in_?texture(tLive,uv):vec4(0);
    if(uBead.w>0.){ vec2 b=p-uBead.xy; float l=length(b)/uBead.z; if(l<1.){ vec2 k=uBead.xy+b*(1.-.34*uBead.w*(1.-l*l)); P=texture(tPage,k/uSize); } }
    #define HT(o) max(texture(tPage,uv+(o)/uSize).rg,texture(tLive,uv+(o)/uSize).rg)
    vec2 h=max(P.rg,V.rg), hx=HT(e.xy)-HT(-e.xy), hy=HT(e.yx)-HT(-e.yx); vec2 gg=vec2(hx.x,hy.x), gb=vec2(hx.y,hy.y); vec4 w=in_?texture(tWet,uv):vec4(0);
    // the paper. the cover's smoother, and it's been carried around
    float ruled=0.; if(uCover<.5){ float y=(p.y-RULE0)/RULE; ruled=smoothstep(.62,.1,abs(fract(y+.5)-.5)*RULE/.16)*step(-.4,y)*step(p.y,uSheet.y-5.); ruled*=.75+.5*vn(p*vec2(.7,9.)); }
    vec3 pap=mix(vec3(.026,.0245,.0285),vec3(.0185,.0185,.021),uCover)*(.42+1.05*tooth)+vec3(.05,.045,.043)*pow(1.-n1.a,1.5)*(1.-uCover*.7); pap+=vec3(.030,.028,.040)*ruled; pap+=vec3(.05,.045,.036)*P.b; pap*=1.+dot(N,ld)*mix(.55,.9,day); pap*=1.-.30*P.a;
    // pressed lines catch the edge of the light even when they're not shining. nearly
    pap*=1.+dot(gb,ld)*.16;
    // cream ink, standing up off the paper a little
    float hole=max(0.,.62-tooth)*(1.-smoothstep(.62,.9,h.x)); float g=smoothstep(.12,.40,h.x-hole*.55), thin=smoothstep(.45,.92,h.x-hole*.3); vec3 cream=mix(vec3(.80,.755,.66),vec3(1.12,1.07,.93),thin)*(.94+.10*tooth); cream*=1.-dot(gg,ld)*.17; cream=mix(cream,cream*vec3(.82,.84,.86),P.a*.8); col=mix(pap,cream,g*mix(1.,.9,P.a))*lit;
    // the shine. everything on the page leans a slightly different way, so it never lights up all at once
    vec2 s=p+wave*vec2(9.,5.)-uSheenAt; float ca=.9986, sa=-.052; s=vec2(ca*s.x+sa*s.y,-sa*s.x+ca*s.y); vec2 sp=(s+N*11.)/(uSheenBy*vec2(.95,2.3)), sb=(s+N*1.2+gb*2.2)/uSheenBy; float fp=exp(-dot(sp,sp)), lb=dot(sb,sb), fb=exp(-lb*lb*lb*.8);
    col+=uSheen*uSheenOn*fp*(.022+.050*tooth*tooth)*(1.-g)*(1.-.5*P.a);
    float ball=smoothstep(.12,.6,h.y)*(1.-g*.75); vec3 oil=mix(vec3(1.,.80,.56),mix(vec3(.86,.50,.42),vec3(.50,.47,.92),smoothstep(.55,1.15,lb)),smoothstep(.0,.75,lb+(vn(p*.33)-.5)*.5)); col+=oil*uSheen*uSheenOn*fb*ball*(.62+.5*tooth); { int k=int(clamp(floor((p.y-RULE0+5.2)/RULE)+1.,0.,25.)); col+=lit*vec3(.085,.075,.088)*uSeen[k]*smoothstep(.2,.7,h.y)*(1.-g)*(1.-uCover); }
    col+=uSheen*uSheenOn*fp*g*.05;
    // wet ink shines wherever it is
    float wetg=pow(clamp(.5+dot(gg,ld)*1.4+N.x*.6,0.,1.),5.); col+=lit*w.r*g*wetg*.75; col+=(lit+.05)*mix(vec3(.34,.30,.78),vec3(1.05,.82,.66),smoothstep(.45,1.,w.g))*w.g*(.22+.5*pow(clamp(.5+dot(gb,ld)*1.1+N.y*.5,0.,1.),2.));
    if(uBead.w>0.){ vec2 b=(p-uBead.xy)/uBead.z; float l=length(b); float in2=smoothstep(1.03,.97,l); col*=1.+in2*uBead.w*(.25*dot(b,-ld)-.12); col+=lit*in2*uBead.w*(.9*smoothstep(.26,.12,length(b-ld*.52))+.22*smoothstep(.75,1.,l)*max(0.,dot(b,-ld))); }
    col*=smoothstep(0.,1.4,-edge)*.35+.65; }
  vec4 wire=texture(tWire,vec2(p.x/uSheet.x,(p.y+7.)/21.)); if(p.y<14.&&p.y>-7.) { float glint=exp(-pow((p.x-uSheenAt.x)/24.,2.))*exp(-pow((p.y-uSheenAt.y)/46.,2.)); col=mix(col,wire.rgb/max(wire.a,.01)*(lit*.9+uSheen*uSheenOn*glint*.7),wire.a); }
  col*=uDark; col=max(col,0.); col=col*(1.+col*.12)/(1.+col*.42); col=pow(col,vec3(1./2.2)); col+=(h1(gl_FragCoord.xy+fract(uNow)*61.)-.5)*(1.6/255.); o=vec4(col,1.); }`],
};
