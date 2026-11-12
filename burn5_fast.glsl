vec2 bwander(float t, float s){ return vec2(sin(t*.23*s)+.6*sin(t*.37*s+1.7), cos(t*.19*s)+.6*cos(t*.31*s+.4)); }
float bholeR(float p, float t){
  float R0 = .028*(1.+.07*sin(t*2.3)+.05*sin(t*3.9+1.));
  return R0 + .27*bss(.0,.20,p) + .06*bss(.20,.40,p) + .20*bss(.40,.52,p) + .08*bss(.52,.70,p)
            + 1.25*pow(bss(.70,.90,p),1.4) + .30*bss(.90,.97,p);
}
float bglareG(float p){ return 1.-bss(.30,.62,p); }
float bexposureE(float p){ float g=bglareG(p); return exp2(7.5*pow(g,1.5)); }
vec4 burn5(vec3 wall, vec2 frag, vec2 res, float p, float t, out vec3 light){
  vec2 q=(frag-0.5*res)/res.y; float r=length(q)+1e-5, th=atan(q.y,q.x); vec2 cs=q/r;
  float R = bholeR(p,t);
  vec2 w0 = .08*bwander(t,.9);
  float low = bgn(cs*(.9+.4*R)+vec2(3.1,7.7));
  float bump = abs(bgn(cs*(1.9+.5*R)+vec2(9.2,1.4)));
  float bump2 = abs(bgn(cs*(4.2+.6*R)+vec2(4.4,2.2)));
  float bumpS = abs(bgn(cs*5.0+vec2(1.3,6.1)+w0)) + .6*abs(bgn(cs*9.0+vec2(8.3,2.2)-w0));
  float lob = .55*low + .55*(bump-.25) + .18*(bump2-.25);
  float edgeR = R*(1.+.6*lob*bss(.05,.15,R)) + min(R,.12)*.22*(bumpS-.45);
  vec2 w1 = .004*bwander(t,1.), w2=.002*bwander(t+7.,1.7);
  vec2 qc = q + .006*vec2(bgn(q*30.+w1*30.), bgn(q*30.+vec2(5.,2.)-w1*30.));
  float A = min(.20*R,.020) + .0025;
  float crink = A*( .55*(abs(bgn(qc*24.+vec2(2.,5.)))-.3) + .30*(abs(bgn(qc*55.+vec2(7.,1.)+w1*20.))-.3)
                  + .20*(abs(bgn(qc*120.+vec2(1.,8.)+w2*60.))-.3) ) * 2.4
              + .0018*(abs(bgn(qc*260.+w2*120.))-.3) + .0009*bgn(qc*600.);
  float d = r - edgeR + crink;
  float g = bglareG(p);
  float inHole = 1.-bss(-.0010,.0010,d);
  float lightAmt = (.55 + .45*bss(.0,.15,p)) * (1.-.6*bss(.45,.70,p)) * (1.-bss(.80,.92,p));
  light = vec3(-cs, lightAmt*exp(-max(d,0.)/.11)*(1.-inHole));
  vec3 col = wall;
  float hair = bss(.0035,.0010,d)*bss(-.0004,.0010,d);
  col = mix(col, vec3(.42,.33,.26), .55*hair);
  float warm = exp(-max(d,0.)/.0045)*(1.-inHole);
  col = mix(col, vec3(1.,.80,.52), .45*warm*(.9+.1*sin(t*5.1)));
  float bloomW = g*exp(-max(d,0.)/.009)*(1.-inHole);
  col = mix(col, vec3(1.,.87,.68), .30*bloomW);
  float linger = bss(.86,.91,p)*(1.-bss(.95,.995,p));
  vec3 em = vec3(0.);
  bool skipS = (r > 1.45*R + .10 && linger == 0.) || (r < .55*R - .09 && R > .15);   // perf: provably no spark/fly/corner here
  if (!skipS) {
  float sparkVis = bss(.30,.48,p)*(1.-bss(.92,.99,p));
  vec2 dr = .03*bwander(t,1.3);
  vec2 qw = q + .008*vec2(bgn(q*36.+dr*36.), bgn(q*36.+vec2(7.,3.)-dr*36.)) + .002*vec2(bgn(q*140.), bgn(q*140.+vec2(2.,6.)));
  float bw = .012 + .010*bss(-.3,.4,bgn(cs*3.1+vec2(2.,8.)));
  float band = bss(-bw*1.3,-bw*.3,d)*bss(.012,.002,d);
  float frag_ = bss(.40,.62,.5+bfbm4(q*70.+dr*50.+vec2(6.,2.)));
  float dens = bss(.15,.45,.5+bfbm4(q*18.+dr*12.+vec2(1.,9.)));
  float foil = bgn(qw*85.+dr*80.+vec2(3.,7.)) + .5*bgn(qw*190.-dr*110.);
  float rn1 = bridge(qw*120.+dr*100.+vec2(5.3,1.1));
  float twk = .62+.38*sin(t*6.+bgn(q*55.+vec2(4.,4.))*14.);
  float spk = (bss(.18,.40,foil)*frag_ + bss(.80,.95,rn1)*(.4+.6*frag_))*dens*twk;
  float glowS = (bss(.0,.45,foil)*frag_*.5 + pow(max(rn1,0.),6.)*.35)*dens;
  float N=420.; float ai=floor((th+3.14159)/6.28318*N);
  float rnd=bh1(vec2(ai,3.)); float life=fract(t*(.5+rnd)+rnd*9.);
  float off=.004+.03*bh1(vec2(ai,7.))*(.25+.75*life);
  float aa=(ai+.5)/N*6.28318-3.14159; vec2 ep=vec2(cos(aa),sin(aa))*(edgeR+off);
  float es=(.0008+.0018*bh1(vec2(ai,5.)));
  float fly = bss(es,es*.3,length(q-ep))*step(.7,rnd)*sin(life*3.14159);
  float hw = .5*res.x/res.y; float ex=hw-abs(q.x), ey=.5-abs(q.y);
  float edgeD = min(ex,ey), cornerD = max(ex,ey);
  float clusters = bss(.45,.62,.5+bfbm4(q*3.2+vec2(3.,1.)))*bss(.16,.02,edgeD)*bss(.40,.08,cornerD);
  float foilC = bgn(qw*48.+dr*40.+vec2(9.,4.)) + .5*bgn(qw*105.-dr*70.);
  float fragC = bss(.42,.62,.5+bfbm4(q*30.+dr*20.+vec2(2.,7.)));
  float cSpk = (bss(.20,.40,foilC)*fragC + bss(.84,.96,bridge(qw*66.+dr*50.))*fragC*.7)*twk*clusters*linger;
  vec3 hot=vec3(1.,.97,.9), gold=vec3(1.,.74,.40);
  float sIn = spk*band*sparkVis;
  vec3 sCol = mix(gold, hot, bss(.004,-.006,d));
  em = sCol*sIn*1.6 + gold*glowS*band*sparkVis*.5 + gold*fly*sparkVis*1.2 + hot*cSpk*2.4 + gold*bss(.0,.45,foilC)*fragC*clusters*linger*.35;
  }
  float haze = .22*(1.-bss(.55,.86,p));
  float aT = .08*g;
  vec3 inRGB = vec3(1.,.625,0.)*aT + vec3(1.,.98,.95)*haze;
  vec3 rgb = col*(1.-inHole) + inRGB*inHole + em;
  float alpha = (1.-inHole) + inHole*aT;
  return vec4(min(rgb,vec3(1.)), alpha);
}
