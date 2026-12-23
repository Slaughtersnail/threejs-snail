// The Slaughtersnails snail as a distance field. Drop SNAIL into any GLSL ES 3 shader.
// Space: x forward, y up, z to the animal's right, sole on y = 0, about 0.66 long, 0.33 high.
// Set snT (seconds), snShy (0 feelers out .. 1 pulled in) and snFine (1 close up .. 0 when a wart is smaller than two pixels) first. sh = snShell(p), then snBody(p, sh).
// Shell after photographs of Helix pomatia: a right-handed screw, 4.5 whorls, each 1.9 times the last. The spire leans
// to the right, back and up; the mouth lies flat on the neck, so the animal really comes out of its house.
export const SNAIL = `
float snT=0., snShy=0., snFine=1., snMant=0., snHole=1., snSut, snTurn, snTube, snLip;
float snMin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float snCap(vec3 p,vec3 a,vec3 b,float r,float s){ vec3 q=p-a,d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r,s,h); }
float snMax(float a,float b,float k){ return -snMin(-a,-b,k); }
const vec3 snC=vec3(-.052,.138,-.022), snA=vec3(-.4540,.3090,.8357), snU=vec3(.8624,-.0829,.4993), snV=vec3(.2235,.9475,-.2289);   // seat, axis (points to the spire), forward, up
const vec3 snM=vec3(.0249,.1290,.0159);   // middle of the mouth
float snShell(vec3 p){ vec3 g=p-snC; float x=dot(g,snU), y=dot(g,snV), z=dot(g,snA), r=length(vec2(x,y)), dl=mod(atan(y,x),6.28318), s=exp(-.1022*dl), b1=9., b2=9., b=9.;
  for(int k=0;k<5;k++){ vec2 e=vec2(r-.086*s,z-.146*(1.-s)+.006); float d=length(e*vec2(1.,.93))-.0790*s; if(k==0){ float in_=max(d+.0040,dl*r-.085); d=snMax(d,-in_,.002); } b=snMin(b,d,.020*s+.001); if(d<b1){ b2=b1; b1=d; snTurn=dl+6.28318*float(k); snTube=atan(e.y,e.x); } else b2=min(b2,d); s*=.5262; }
  snSut=b2-b1; vec3 q=p-snM; vec2 e=vec2(dot(q,snU),dot(q,snA)); float f=dot(q,snV), an=atan(e.y,e.x), rim=length(vec2(length(e*vec2(1.,.93))-.0769-.0008*sin(an*5.+1.),f*.62-.0008*sin(an*3.)))-.0024;   // thin, slightly worn lip
  snLip=rim; if(rim<.0015){ snTurn=0.; snTube=atan(e.y,e.x); snSut=1.; } return snMin(b,rim,.007); }
// sh: distance to the shell; the soft body gives way to it and leaves a fine crease instead of cutting through
float snBody(vec3 p,float sh){ float x=p.x, wave=sin(x*34.-snT*2.4);
  // sole: long, flat, tapering tail, wavy skirt
  float u=clamp((x+.345)/.545,0.,1.), w=.074*pow(u,.62)*sqrt(max(1.-pow(u,5.),0.))+.004; float hz=max(abs(p.z)-w+.010+.0020*wave,0.), ex=max(max(-.345-x,x-.195),0.); float d=length(vec3(ex,max(abs(p.y-.010)-.003,0.),hz))-.0095;
  // low back carrying the shell, neck rising into the mouth, head
  float t=snCap(p,vec3(-.290,.017,0.),vec3(-.13,.040,0.),.008,.044);
  t=snMin(t,snCap(p,vec3(-.13,.040,0.),vec3(.05,.050,.004),.045,.053),.05); t=snMin(t,snCap(p,vec3(.040,.052,.006),vec3(.205,.065,0.),.0535,.0375),.05);
  // the part that disappears into the house, and the mantle: a soft pale roll lying against the inside of the lip
  vec3 m=p-snM; float mu=dot(m,snU), ma=dot(m,snA), mf=dot(m,snV), mw=atan(ma,mu); t=snMin(t,snCap(p,snM+snV*.030-snU*.004,vec3(.022,.066,.010),.060,.054),.022);
  float col=length(vec2(length(vec2(mu,ma*.93))-.0635-.0015*sin(mw*4.+.7),(mf+.0035+.0018*sin(mw*3.))*.85))-.0118; snMant=smoothstep(.0075,.0005,col-min(t,0.)); t=snMin(t,col,.010);
  vec3 br=m-snA*.0660+snV*.0110-snU*.012; snHole=length(vec3(dot(br,snU)*.62,dot(br,snV),dot(br,snA)*.55))-.0052; t=snMax(t,-snHole,.005);   // breathing pore, right side
  float nod=.006*sin(snT*.9); vec3 h=p-vec3(0.,nod,0.)*smoothstep(.10,.25,x); t=snMin(t,length((h-vec3(.236,.073,0.))*vec3(.90,1.02,1.))-.0385,.05); t=snMin(t,length(vec3(h.x-.262,h.y-.050,abs(h.z)-.013))-.017,.022);
  d=snMin(d,t,.050); d=snMax(d,.0012-sh,.005);
  // feelers: long ones carry the eyes, short ones taste the ground; pulled in when shy
  float o=1.-snShy*.82, s=.010*sin(snT*1.3), s2=.008*sin(snT*1.7+1.); vec3 q=vec3(h.xy,abs(h.z)); float sd=h.z>0.?s:s2; vec3 a=vec3(.241,.098,.017), e=a+vec3(.066+sd,.118,.044)*o, k=mix(a,e,.55)+vec3(.007,0.,.004)*o;
  float f=min(snCap(q,a,k,.0105,.0068),snCap(q,k,e,.0068,.0060)); d=snMin(d,f,.016); d=snMin(d,length(q-e)-.0108,.004);
  a=vec3(.266,.059,.016); d=snMin(d,snCap(q,a,a+vec3(.040+s2*.4,-.020,.014)*o,.0072,.0052),.012); return d; }
float snEye(vec3 p){ float o=1.-snShy*.82, sd=.010*sin(snT*(p.z>0.?1.3:1.7)+(p.z>0.?0.:1.)); if(p.z<0.) sd*=.8; vec3 h=vec3(p.x,p.y-.006*sin(snT*.9),abs(p.z)); return length(h-vec3(.241,.098,.017)-vec3(.066+sd,.118,.044)*o-vec3(.0062,.0062,.0012)); }
float snH(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float snN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(snH(i),snH(i+vec2(1,0)),f.x),mix(snH(i+vec2(0,1)),snH(i+vec2(1,1)),f.x),f.y); }
// after snShell(p): x light..dark tone, y growth lines, z near the lip, w seam
vec4 snPattern(){ float t=snTurn, gr=.5+.5*sin(t*46.+snN(vec2(t*9.,snTube*1.6))*6.), st=snN(vec2(t*7.,snTube*.7))*.55+snN(vec2(t*19.,snTube*1.2+4.))*.45, v=snTube, b=.75*smoothstep(.30,.12,abs(v-.30))+.60*smoothstep(.20,.08,abs(v+.42))+.45*smoothstep(.16,.06,abs(v-.98)); return vec4(clamp(b*.75+(st-.45)*1.1,0.,1.),gr,smoothstep(.0022,.0004,snLip),smoothstep(.010,.0,snSut)); }
float snCell(vec2 q){ vec2 i=floor(q), f=fract(q); float a=9., b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), h=vec2(snH(i+g),snH(i+g+19.7)); float d=length(g+h*.72-f); if(d<a){ b=a; a=d; } else b=min(b,d); } return b-a; }
// skin after photographs: long warts in slanting rows on neck and flank, small ones on the head, upright furrows along the
// skirt, smooth mantle. 0 furrow .. 1 top of a wart. Uses snMant from snBody(p).
float snSkin(vec3 p){ float an=atan(p.z,p.y-.030), hd=smoothstep(.17,.25,p.x), wb=snN(vec2(p.x*24.,an*3.)); vec2 q=vec2(p.x*mix(78.,118.,hd)+abs(an)*4.6+wb*.8,an*mix(12.6,11.,hd)+wb*.9); if(snFine<.02) return .72; float w=smoothstep(.0,.72,snCell(q)), sk=smoothstep(.030+.010*wb,.012,p.y); if(sk>0.) w=mix(w,.35+.65*smoothstep(.0,.62,snCell(vec2(p.x*98.+wb*2.,p.y*34.+3.))),sk*.8); w*=.86+.14*snN(p.xz*300.); w=mix(.72,w,snFine); return mix(w,.80+.2*snN(p.xz*160.),max(snMant,smoothstep(.124,.138,p.y)*step(.20,p.x))); }
// the same surfaces with their relief, for normals only
float snBodyFine(vec3 p,float sh){ float d=snBody(p,sh); return d-.00115*snFine*snSkin(p)*smoothstep(.0,.010,p.y)*(1.-.85*snMant); }
float snShellFine(vec3 p){ float d=snShell(p); return d+snFine*(.00016*sin(snTurn*58.+snN(vec2(snTurn*9.,snTube*1.6))*5.)+.00045*snN(vec2(snTurn*17.,snTube*.8)))*smoothstep(.0,.004,snLip)*smoothstep(26.,12.,snTurn); }
`;
