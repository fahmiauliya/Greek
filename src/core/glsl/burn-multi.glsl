// ===== the burn from several points (scroll 13): paper catching fire in a few places, the holes growing and joining =====
// Spliced into composite9.frag.glsl in burn7's place (greek-hero.js, burn 'multi'), with burn7's signature, after
// burn7-noise.glsl and burn7.glsl's helpers (bholeR7, bwander, brot, bover, bh1 ... ; its burn7() itself is renamed
// away, see greek-hero.js), so composite9 and burn7.glsl stay as they are.
// BN ignition points (bOrig: x, y in wall px with y up, the p it starts at, its radius scale), each a burn7 hole: its
// mean radius bholeR7 of its own progress, its own torn lobes (the same noise, offset per hole). The holes' signed
// distances are joined with a smooth minimum (each hole's torn edge comes from a small table, worked out once per frame:
// src/core/burn-edges.js), so where two fronts meet their edges fuse into one. On the joined edge,
// burn7's own detail: the crinkle, the grey hairline, the halo and bloom (neutral, white), the silver sparks band
// and the ember flecks (off the nearest hole's edge), plus a faint grey scorch on the stone just ahead of it. The hole
// is see-through from its first pixel (no white wash). Mid-burn the edges live on with the clock t: each torn shape turns slowly
// about its hole's centre (its size never changes at rest), the crinkle wanders, the sparks and embers flicker.
#define BN 6
uniform vec4 bOrig[BN];
uniform sampler2D bEdge;             // each hole's edge radius over its mean radius, per direction (x) and hole (y): burn-edges.js
vec4 burn7(vec3 wall, vec2 frag, vec2 res, float p, float t, out vec3 light){
  light = vec3(0.);
  if(p <= 0.) return vec4(wall,1.);
  if(p >= 1.) return vec4(0.);
  const float K = .03;                                   // the joint's width (window heights): edges fuse within it
  float acc = 0., dn = 1e3, Rn = 0., en = 0.; vec2 qn = vec2(0.);
  // each hole: its edge radius in this direction from the table (src/core/burn-edges.js: burn7's lobes per direction)
  for (int i = 0; i < BN; i++) {
    vec4 o = bOrig[i];
    float pi = clamp((p - o.z) / (1. - o.z), 0., 1.);
    if (pi <= 0.) continue;
    float R = bholeR7(pi) * o.w;
    vec2 q = (frag - o.xy) / res.y; float r = length(q) + 1e-5;
    if (r < .5*R - .10) return vec4(0.);               // (deep inside a hole: the room, nothing else to do)
    // (the torn shape turns slowly about the hole's centre, each its own way: alive at rest, never a change of size)
    float spin = (.0045 + .0018 * float(i)) * (mod(float(i), 2.) < .5 ? 1. : -1.);   // turns per second
    float edgeR = texture2D(bEdge, vec2(atan(q.y, q.x) / 6.28318 + .5 + spin * t, (float(i) + .5) / float(BN))).r * R;   // (the shape over its mean radius: x the radius now)
    float di = r - edgeR;
    if (di < dn) { dn = di; qn = q; Rn = R; en = edgeR; }
    acc += exp(-max(di, -1.2) / K);
  }
  if (acc <= 0.) return vec4(wall,1.);
  float d0 = -K * log(acc);
  if(d0 > .075) return vec4(wall,1.);
  if(d0 < -.080) return vec4(0.);
  // (from here only pixels near the joined edge: the crinkle and the sparks)
  vec2 q = (frag - 0.5*res) / res.y;                     // (the crinkle and the sparks: in the window's own frame)
  vec2 w1 = .008*bwander(t,1.5), w2=.004*bwander(t+7.,2.2);
  vec2 qc = q + .006*vec2(bgn(q*30.+w1*30.), bgn(q*30.+vec2(5.,2.)-w1*30.));
  float R = max(Rn, .02);
  float A = min(.20*R,.020) + .0025*bss(.0,.01,R);
  float crink = A*( .55*(abs(bgn(qc*24.+vec2(2.,5.)+w1*24.))-.3) + .30*(abs(bgn(qc*55.+vec2(7.,1.)+w1*55.))-.3)
                  + .20*(abs(bgn(qc*120.+vec2(1.,8.)+w2*120.))-.3) ) * 2.4
              + bss(.0,.01,R)*( .0018*(abs(bgn(qc*260.+w2*200.))-.3) + .0009*bgn(qc*600.) );
  float d = d0 + crink;
  float g = 1.-bss(.30,.62,p);
  float inHole = 1.-bss(-.0010,.0010,d);
  vec3 col = wall;
  col *= 1. - .16*exp(-max(d,0.)/.018)*(1.-inHole);          // the scorch: the stone greyed just ahead of the edge
  float hair = bss(.0035,.0010,d)*bss(-.0004,.0010,d);
  col = mix(col, vec3(.50), .55*hair);
  float halo = exp(-max(d,0.)/.0045)*(1.-inHole);
  col = mix(col, vec3(1.), .55*halo);
  float bloomW = g*exp(-max(d,0.)/.009)*(1.-inHole);
  col = mix(col, vec3(1.), .35*bloomW);
  vec4 B = vec4(col*(1.-inHole), 1.-inHole);               // (premultiplied; the hole: nothing, the room shows)
  float sparkVis = bss(.04,.20,p)*(1.-bss(.92,.99,p));
  if(sparkVis > 0. && d > -.026 && d < .014){            // (the sparks' band only: bw at most .018 x 1.3 behind the edge)
    vec2 dr = .03*bwander(t,1.3);
    float bw = .010 + .008*bss(-.3,.4,bgn(q*6.2+vec2(2.,8.)));
    float band = bss(-bw*1.3,-bw*.3,d)*bss(.012,.002,d);
    float spk = 0., rn1 = 0., twk = 1.;
    if (band > .002) {                                   // (the sparks' noise only where the band is: the edges are long here)
      vec2 qw = q + .008*vec2(bgn(q*36.+dr*36.), bgn(q*36.+vec2(7.,3.)-dr*36.)).yx * vec2(1., -1.);
      vec2 fq = q*70.+dr*50.+vec2(6.,2.), dq = q*18.+dr*12.+vec2(1.,9.);
      float frag_ = bss(.40,.62,.5+.5*bgn(fq)+.25*bgn(fq*2.03+vec2(1.7,9.2)));   // (burn7's bfbm4, its first two octaves)
      float dens = bss(.15,.45,.5+.5*bgn(dq)+.25*bgn(dq*2.03+vec2(1.7,9.2)));
      float foil = bgn(qw*85.+dr*80.+vec2(3.,7.)) + .5*bgn(qw*190.-dr*110.);
      rn1 = bridge(qw*120.+dr*100.+vec2(5.3,1.1));
      twk = .62+.38*sin(t*6.+bgn(q*55.+vec2(4.,4.))*14.);
      spk = (bss(.18,.40,foil)*frag_ + bss(.80,.95,rn1)*(.4+.6*frag_))*dens*twk;
    }
    // the ember flecks: off the nearest hole's edge, as burn7's ring
    float th = atan(qn.y,qn.x);
    float N=420.; float ai=floor((th+3.14159)/6.28318*N);
    float rnd=bh1(vec2(ai,3.)); float life=fract(t*(.5+rnd)+rnd*9.);
    float off=.004+.03*bh1(vec2(ai,7.))*(.25+.75*life);
    float aa=(ai+.5)/N*6.28318-3.14159; vec2 ep=vec2(cos(aa),sin(aa))*(en+off);
    float es=(.0008+.0018*bh1(vec2(ai,5.)));
    float fly = bss(es,es*.3,length(qn-ep))*step(.7,rnd)*sin(life*3.14159);
    B = bover(B, vec3(.58), spk*band*sparkVis);
    B = bover(B, vec3(1.), bss(.86,.97,rn1)*band*sparkVis*twk);
    B = bover(B, vec3(.58), fly*sparkVis);
  }
  return B;
}
