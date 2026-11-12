// ===== burn v7: nothing at rest, neutral silver edge, glare inside the shader, noise only near the edge =====
vec2 bwander(float t, float s){ return vec2(sin(t*.23*s)+.6*sin(t*.37*s+1.7), cos(t*.19*s)+.6*cos(t*.31*s+.4)); }
vec2 brot(vec2 v, float a){ float c=cos(a), s=sin(a); return vec2(c*v.x-s*v.y, s*v.x+c*v.y); }
float bholeR7(float p){
  return .27*bss(.0,.20,p) + .06*bss(.20,.40,p) + .20*bss(.40,.52,p) + .08*bss(.52,.70,p)
       + 1.25*pow(bss(.70,.90,p),1.4) + .30*bss(.90,.97,p);
}
float bwash7(float p){ return 1.-bss(.42,.62,p); }
vec4 bover(vec4 B, vec3 c, float a){ a=clamp(a,0.,1.); return vec4(c*a + B.rgb*(1.-a), a + B.a*(1.-a)); }
vec4 bcorner7(vec4 B, vec2 q, vec2 res, float t, float linger){
  float hw = .5*res.x/res.y; float ex=hw-abs(q.x), ey=.5-abs(q.y);
  float edgeD = min(ex,ey), cornerD = max(ex,ey);
  if(linger <= 0. || edgeD > .16 || cornerD > .40) return B;
  vec2 dr = .03*bwander(t,1.3);
  vec2 qw = q + .008*vec2(bgn(q*36.+dr*36.), bgn(q*36.+vec2(7.,3.)-dr*36.));
  float clusters = bss(.45,.62,.5+bfbm4(q*3.2+vec2(3.,1.)))*bss(.16,.02,edgeD)*bss(.40,.08,cornerD);
  float foilC = bgn(qw*48.+dr*40.+vec2(9.,4.)) + .5*bgn(qw*105.-dr*70.);
  float fragC = bss(.42,.62,.5+bfbm4(q*30.+dr*20.+vec2(2.,7.)));
  float twk = .62+.38*sin(t*6.+bgn(q*55.+vec2(4.,4.))*14.);
  float cSpk = (bss(.20,.40,foilC)*fragC + bss(.84,.96,bridge(qw*66.+dr*50.))*fragC*.7)*twk*clusters*linger;
  B = bover(B, vec3(.62), cSpk*1.2);
  return B;
}
vec4 burn7(vec3 wall, vec2 frag, vec2 res, float p, float t, out vec3 light){
  light = vec3(0.);
  if(p <= 0.) return vec4(wall,1.);
  if(p >= 1.) return vec4(0.);
  vec2 q=(frag-0.5*res)/res.y; float r=length(q)+1e-5; vec2 cs=q/r;
  float R = bholeR7(p);
  float aW = bwash7(p);
  float linger = bss(.86,.91,p)*(1.-bss(.95,.995,p));
  float lightAmt = (.55 + .45*bss(.0,.15,p)) * (1.-.6*bss(.45,.70,p)) * (1.-bss(.80,.92,p)) * bss(.0,.06,p);
  float lz = lightAmt*exp(-max(r-R,0.)/.11);
  if(r > 1.5*R + .10){ light = vec3(-cs, lz); return vec4(wall,1.); }
  if(r < .5*R - .10) return bcorner7(vec4(vec3(aW),aW), q, res, t, linger);
  float a1 =  .50*sin(t*.15)     + .25*sin(t*.23+1.3);
  float a2 = -.35*sin(t*.19+.7)  - .20*sin(t*.29+2.1);
  float a3 =  .25*sin(t*.27+2.4) + .12*sin(t*.43+.2);
  float a4 = -.30*sin(t*.31+1.1) - .15*sin(t*.47+3.);
  float a5 =  .22*sin(t*.25+.4)  + .12*sin(t*.39+2.6);
  float low   = bgn(brot(cs,a1)*(.9+.4*R)+vec2(3.1,7.7));
  float bump  = abs(bgn(brot(cs,a2)*(1.9+.5*R)+vec2(9.2,1.4)));
  float bump2 = abs(bgn(brot(cs,a3)*(4.2+.6*R)+vec2(4.4,2.2)));
  float bumpS = abs(bgn(brot(cs,a4)*5.0+vec2(1.3,6.1))) + .6*abs(bgn(brot(cs,-a4)*9.0+vec2(8.3,2.2)));
  float tongue = abs(bgn(brot(cs,a5)*3.6+vec2(5.,1.)));
  float lob = .55*low + .55*(bump-.25) + .18*(bump2-.25);
  float big = bss(.05,.15,R);
  float edgeR = R*(1.+.6*lob*big) + min(R,.12)*.22*(bumpS-.45) + min(R,.30)*.12*(tongue-.30)*big;
  float d0 = r - edgeR;
  if(d0 > .075){ light = vec3(-cs, lz); return vec4(wall,1.); }
  if(d0 < -.080) return bcorner7(vec4(vec3(aW),aW), q, res, t, linger);
  vec2 w1 = .008*bwander(t,1.5), w2=.004*bwander(t+7.,2.2);
  vec2 qc = q + .006*vec2(bgn(q*30.+w1*30.), bgn(q*30.+vec2(5.,2.)-w1*30.));
  float A = min(.20*R,.020) + .0025*bss(.0,.01,R);
  float crink = A*( .55*(abs(bgn(qc*24.+vec2(2.,5.)+w1*24.))-.3) + .30*(abs(bgn(qc*55.+vec2(7.,1.)+w1*55.))-.3)
                  + .20*(abs(bgn(qc*120.+vec2(1.,8.)+w2*120.))-.3) ) * 2.4
              + bss(.0,.01,R)*( .0018*(abs(bgn(qc*260.+w2*200.))-.3) + .0009*bgn(qc*600.) );
  float d = d0 + crink;
  float g = 1.-bss(.30,.62,p);
  float inHole = 1.-bss(-.0010,.0010,d);
  light = vec3(-cs, lz*(1.-inHole));
  vec3 col = wall;
  float hair = bss(.0035,.0010,d)*bss(-.0004,.0010,d);
  col = mix(col, vec3(.50), .55*hair);
  float halo = exp(-max(d,0.)/.0045)*(1.-inHole);
  col = mix(col, vec3(1.), .55*halo);
  float bloomW = g*exp(-max(d,0.)/.009)*(1.-inHole);
  col = mix(col, vec3(1.), .35*bloomW);
  vec4 B = vec4(col*(1.-inHole) + vec3(aW)*inHole, (1.-inHole) + inHole*aW);
  float sparkVis = bss(.30,.48,p)*(1.-bss(.92,.99,p));
  if(sparkVis > 0.){
    float th = atan(q.y,q.x);
    vec2 dr = .03*bwander(t,1.3);
    vec2 qw = q + .008*vec2(bgn(q*36.+dr*36.), bgn(q*36.+vec2(7.,3.)-dr*36.)) + .002*vec2(bgn(q*140.), bgn(q*140.+vec2(2.,6.)));
    float bw = .012 + .010*bss(-.3,.4,bgn(brot(cs,a2)*3.1+vec2(2.,8.)));
    float band = bss(-bw*1.3,-bw*.3,d)*bss(.012,.002,d);
    float frag_ = bss(.40,.62,.5+bfbm4(q*70.+dr*50.+vec2(6.,2.)));
    float dens = bss(.15,.45,.5+bfbm4(q*18.+dr*12.+vec2(1.,9.)));
    float foil = bgn(qw*85.+dr*80.+vec2(3.,7.)) + .5*bgn(qw*190.-dr*110.);
    float rn1 = bridge(qw*120.+dr*100.+vec2(5.3,1.1));
    float twk = .62+.38*sin(t*6.+bgn(q*55.+vec2(4.,4.))*14.);
    float spk = (bss(.18,.40,foil)*frag_ + bss(.80,.95,rn1)*(.4+.6*frag_))*dens*twk;
    float N=420.; float ai=floor((th+3.14159)/6.28318*N);
    float rnd=bh1(vec2(ai,3.)); float life=fract(t*(.5+rnd)+rnd*9.);
    float off=.004+.03*bh1(vec2(ai,7.))*(.25+.75*life);
    float aa=(ai+.5)/N*6.28318-3.14159; vec2 ep=vec2(cos(aa),sin(aa))*(edgeR+off);
    float es=(.0008+.0018*bh1(vec2(ai,5.)));
    float fly = bss(es,es*.3,length(q-ep))*step(.7,rnd)*sin(life*3.14159);
    float sIn = spk*band*sparkVis;
    B = bover(B, vec3(.58), sIn);
    B = bover(B, vec3(1.), bss(.86,.97,rn1)*band*sparkVis*twk);
    B = bover(B, vec3(.58), fly*sparkVis);
  }
  return bcorner7(B, q, res, t, linger);
}
