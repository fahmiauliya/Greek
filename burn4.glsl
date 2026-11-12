vec2 bh2(vec2 x){ x=vec2(dot(x,vec2(127.1,311.7)),dot(x,vec2(269.5,183.3))); return -1.+2.*fract(sin(x)*43758.5453123); }
float bh1(vec2 x){ return fract(sin(dot(x,vec2(12.9898,78.233)))*43758.5453); }
float bgn(vec2 x){ vec2 i=floor(x), f=fract(x); vec2 u=f*f*(3.-2.*f);
  return mix(mix(dot(bh2(i),f),dot(bh2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(bh2(i+vec2(0,1)),f-vec2(0,1)),dot(bh2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float bfbm(vec2 x){ float s=0., a=.5; for(int k=0;k<5;k++){ s+=a*bgn(x); x=x*2.03+vec2(1.7,9.2); a*=.5; } return s; }
float bridge(vec2 x){ return 1.-abs(bgn(x)*1.6); }
float bss(float a,float b,float x){ return smoothstep(a,b,x); }
vec4 burn(vec3 wall, vec2 frag, vec2 res, float p, float t){
  vec2 q=(frag-0.5*res)/res.y;
  float r=length(q), th=atan(q.y,q.x);
  float spark=bss(0.,.06,p), heat=bss(.04,.38,p), brk=bss(.40,.50,p), spread=clamp((p-.50)/.45,0.,1.), fin=bss(.95,1.,p);
  vec2 cs=vec2(cos(th),sin(th));
  float R = .012*spark + .26*heat + .16*brk + 1.6*pow(spread,2.4) + .35*fin;
  float low = bgn(cs*(.9+.4*R)+vec2(3.1,7.7));
  float bump = abs(bgn(cs*(1.9+.5*R)+vec2(9.2,1.4)));
  float bump2 = abs(bgn(cs*(4.2+.6*R)+vec2(4.4,2.2)));
  float lob = .55*low + .55*(bump-.25) + .18*(bump2-.25);
  float edgeR = R*(1.+.6*lob*bss(.0,.05,R));
  float crink = (bfbm(q*14.+vec2(2.,5.))*.016 + bfbm(q*48.)*.005 + bfbm(q*140.+vec2(4.,1.))*.004 + bgn(q*520.)*.003 + bgn(q*1100.+vec2(3.,3.))*.0015)*bss(.0,.05,R);
  float d = r - edgeR - crink;
  vec3 col = wall;
  vec3 tan_=vec3(.86,.78,.66), brown=vec3(.42,.30,.20), charC=vec3(.07,.06,.055);
  float pre = 1.-brk;
  col *= mix(vec3(1.), tan_, .40*bss(.03,.0,d)*spark);
  col = mix(col, brown, .50*bss(.012,.002,d)*spark*pre);
  float crumbN = .5+bfbm(q*120.+3.);
  float crumbs = bss(.58,.68,crumbN)*bss(.010,.001,d)*bss(-.001,.0015,d);
  col = mix(col, charC, .85*crumbs*spark*pre);
  vec2 cc=floor(q*300.); float cr=bh1(cc+1.3); vec2 cf=fract(q*300.)-.5;
  float det = step(.94,cr)*bss(.34,.14,length(cf))*bss(.020,.004,d)*bss(.0,.002,d);
  col = mix(col, charC, .8*det*spark*pre);
  float bw = .020 + .018*bss(-.35,.45,bgn(cs*3.1+vec2(2.,8.)+R*.4));
  vec2 drift = vec2(-cs.y,cs.x)*t*.03 + cs*t*.004;
  vec2 qw = q + .009*vec2(bgn(q*38.+drift*38.), bgn(q*38.+vec2(7.,3.)-drift*38.)) + .0025*vec2(bgn(q*140.), bgn(q*140.+vec2(2.,6.)));
  float rn1 = bridge(qw*115.+drift*120.+vec2(5.3,1.1));
  float rn2 = bridge(qw*205.-drift*160.+vec2(1.7,8.8));
  float dens = bss(.18,.50,.5+bfbm(q*18.+drift*16.+vec2(1.,9.)));
  float frag_ = bss(.40,.62,.5+bfbm(q*70.+drift*60.+vec2(6.,2.)));
  float inBand = bss(-.007,-.001,d)*bss(bw*1.15,bw*.35,d);
  float charA = bss(bw*1.35,bw*.6,d)*bss(-.002,.001,d);
  col = mix(col, brown, .55*bss(bw+.022,bw*.9,d)*brk);
  col = mix(col, charC, .92*charA*brk);
  float foil = bgn(qw*85.+drift*90.+vec2(3.,7.)) + .5*bgn(qw*190.-drift*120.);
  float blobs = bss(.20,.42,foil)*frag_;
  float thr = (bss(.76,.93,rn1)*(.35+.65*frag_) + .9*blobs + .35*bss(.88,.97,rn2))*dens*inBand;
  float bloom = (pow(max(rn1,0.),5.)*frag_*.5 + bss(.0,.45,foil)*frag_*.45 + pow(max(rn2,0.),8.)*.15)*dens*inBand;
  float flick = .75+.25*sin(t*8.+bh1(floor(q*55.))*40.);
  float rim = bss(.003,.0,abs(d+.0006))*frag_*dens*.8;
  vec3 hot = vec3(1.,.97,.91);
  float wash = 1.-bss(.40,.82,p);
  float washA = pow(wash,1.6);
  float inHole = (1.-bss(-.0012,.0012,d))*step(.0001,R);
  float halo = exp(-max(d,0.)/(.006+.018*heat))*spark*pre*(.93+.07*sin(t*4.4));
  col = mix(col, vec3(1.,.82,.56), .34*halo*(1.-inHole));
  col += vec3(1.,.9,.75)*.08*halo*(1.-inHole);
  float N=460.; float ai=floor((th+3.14159)/6.28318*N);
  float rnd=bh1(vec2(ai,3.)); float life=fract(t*(.6+rnd)+rnd*9.);
  float off=bw*.6+.03*bh1(vec2(ai,7.))*(.25+.75*life) + (bh1(vec2(ai,11.))>.9 ? .035:0.);
  float aa=(ai+.5)/N*6.28318-3.14159;
  vec2 ep = vec2(cos(aa),sin(aa))*(edgeR+off);
  float es = (.0009+.0022*bh1(vec2(ai,5.)));
  float spk = bss(es,es*.3,length(q-ep)) * step(.6,rnd) * sin(life*3.14159);
  float liveB = brk*(1.-fin*.85);
  vec3 em = hot*(thr*flick*1.8 + rim*.9)*liveB + vec3(1.,.74,.48)*bloom*.6*liveB + hot*spk*1.3*liveB;
  vec3 rgb = col*(1.-inHole) + vec3(1.,.985,.96)*washA*inHole + em;
  float alpha = (1.-inHole) + inHole*washA;
  return vec4(min(rgb,vec3(1.)), alpha);
}
