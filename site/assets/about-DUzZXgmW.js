const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/sound-ui-CQ8q5UHk.js","assets/sound-BqkvNpJ0.js","assets/stone.frag-CFZ1tMkF.js","assets/project-cta-S5wwt5km.js","assets/intro-text-DrxGSDR_.js"])))=>i.map(i=>d[i]);
import{$ as e,Et as t,G as n,Ht as r,It as i,Lt as a,Mt as o,Rt as s,S as c,St as l,Tt as u,Ut as d,Vt as f,W as p,Xt as m,Yt as h,Zt as g,at as ee,bt as _,dt as v,ft as te,i as ne,k as re,m as ie,mt as ae,o as oe,p as se,q as ce,r as le,s as ue,t as de,vt as y}from"./stone.frag-CFZ1tMkF.js";var fe=.42,b=.6,x=.13,pe={brushFull:.31*fe*b,brushZero:.52*fe*b,trailLength:.83*fe*b,spread:.35,rise:.13,fall:.99,hold:4,step:.008,edge:.3,breakup:.3,torchHeight:.15,torchLag:16,torchFar:.62*fe,torchFade:.25,torchFadeOut:1.6,stoneGain:0,metalGain:3.3*x,rough:.42,glint:.16,glintGain:2.8,envDark:.08*x,envLight:.24*x,envKey:.22*x,pewter:.78},S=[17.2,28.9],me=[.7,.16],he=[[.46,.52,0,1.6],[.74,.36,.05,1.3],[.2,.3,.08,1.2],[.26,.78,.06,1.35],[.8,.8,.1,1.25],[.54,.12,.14,1.05],[.94,.56,.16,.9],[.6,.66,.01,.55],[.36,.22,.03,.6],[.07,.56,.07,.55]],ge=.6,_e=60,C=10,ve=610,w=5,ye=.7,be=`
${f}
const int BP = ${C};
uniform vec4 uSpot[BP]; uniform sampler2D uEdge; uniform vec2 uSize, uSeed;
vec2 wander(float t, float s) { return vec2(sin(t * .23 * s) + .6 * sin(t * .37 * s + 1.7), cos(t * .19 * s) + .6 * cos(t * .31 * s + .4)); }   // (burn7.glsl bwander)
float edgeAt(float turn, float row) {                // the hole's edge over its radius, in a direction (16 bits in rg, the next direction's in ba)
  float x = fract(turn) * 256.0 - 0.5; x += x < 0.0 ? 256.0 : 0.0;
  vec4 e = texture2D(uEdge, vec2((floor(x) + 0.5) / 256.0, (row + 0.5) / ${ve}.0)) * 255.0;
  return mix(e.r * 256.0 + e.g, e.b * 256.0 + e.a, fract(x)) / 65535.0 * 4.0;
}
// the joined edge, in CSS px: above 0 the cover, below 0 gone (u: how far, st: its shape's step, t: the clock, s)
float burnD(vec2 pt, float u, float st, float t) {
  float E = uSize.y, asp = uSize.x / uSize.y, K = 0.03, acc = 0.0; vec2 q = pt / E;
  for (int i = 0; i < BP; i++) {
    vec4 s = uSpot[i]; float k = clamp((u - s.z) / (1.0 - s.z), 0.0, 1.0);
    if (k <= 0.0) continue;
    float R = (0.23 * asp + 0.16) * (0.34 * k + 0.54 * k * k) * s.w, fi = float(i);
    vec2 v = q - vec2(s.x * asp, s.y); float r = length(v) + 1e-4;
    float spin = (.0045 + .0018 * fi) * (mod(fi, 2.0) < .5 ? 1.0 : -1.0);   // (turns a second: the hero's, x 3.4 and more for a small hole below: under the grain a slower run did not show)
    acc += exp(-max(r - edgeAt(atan(v.y, v.x) / 6.28318 + 0.5 + spin * t * 3.4 / s.w, st * ${C}.0 + fi) * R, -1.2) / K);
  }
  q += uSeed;
  vec2 w1 = .008 * wander(t * 2.5, 1.5);            // (the hero's crinkle wandering)
  float late = 0.34 * (0.66 - 0.72 * smoothstep(0.10, 1.0, u) - bgn(q * 6.4 + 13.0) - 0.35 * bgn(q * 14.0 + 4.0 + w1 * 14.0));   // (small holes of their own, between the seeds)
  acc += exp(-clamp(late, -1.2, 2.0) / K) * step(0.10, u);
  if (acc <= 1e-12) return 1e3;
  float d = -K * log(acc), end = 0.45 * pow(smoothstep(0.62, 1.0, u), 2.0);     // (nothing left at the end)
  if (abs(d - end) < 0.13)                           // (the finer edge only near it; nothing finer than this: it boiled)
    d += (0.055 * bgn(q * 5.0 + 2.0) + 0.030 * (abs(bgn(q * 13.0 + 5.0 + w1 * 24.0)) - 0.25) + 0.014 * (abs(bgn(q * 31.0 + 8.0 + w1 * 55.0)) - 0.25)) * smoothstep(0.0, 0.1, u);
  return (d - end) * E;
}
`,xe=`// how far it has worn away at a pixel: in a band of uneven width along the edge, through a fixed grain (inkUp's fine one)
float worn(vec2 pt, float d) {
  float k = clamp(uGrain, 0.55, 1.0), W = (34.0 + 50.0 * rv01(1.4 * bgn(pt / (52.0 * k) + 21.0))) * k * uTone.x;   // (the field is steeper than 1 and the grain is mostly mid: about 12 to 30 px to see)
  float v = clamp(0.5 - d / W, 0.0, 1.0);
  if (v <= 0.0 || v >= 1.0) return v;
  float f = max(k, 0.75), g = rv01(0.75 * bgn(pt / (2.4 * f) + 2.7) + 0.8 * bgn(pt / (6.5 * f) + 9.1) + 0.5 * bgn(pt / (15.0 * f) + 4.3));
  return smoothstep(g - uTone.y, g + uTone.y, (1.0 + 2.0 * uTone.y) * v - uTone.y);
}
`,T=`attribute vec4 aSeed, aBorn;                         // x, y 0..1, two random numbers; its u, step, clock, and how far on to look (u)
uniform float uT, uDpr, uGrain; uniform vec3 uDust; varying float vA; varying vec3 vC;
${be}
void main() {
  gl_Position = vec4(2.0, 2.0, 0.0, 1.0); gl_PointSize = 1.0; vA = 0.0; vC = vec3(1.0);
  float age = uT - aBorn.z, life = 0.6 + 0.6 * aSeed.z;
  if (aBorn.x <= 0.0 || age < 0.0 || age >= life) return;
  vec2 p = aSeed.xy * uSize, g = vec2(0.0); float d = 0.0;
  for (int i = 0; i < 5; i++) {
    d = burnD(p, aBorn.x, aBorn.y, aBorn.z * RUN);
    if (abs(d) > 90.0) return;                       // (not near an edge: none here)
    g = vec2(burnD(p + vec2(1.5, 0.0), aBorn.x, aBorn.y, aBorn.z * RUN), burnD(p + vec2(0.0, 1.5), aBorn.x, aBorn.y, aBorn.z * RUN)) - d;
    g /= 1.5; p -= g * clamp(d / max(dot(g, g), 0.25), -30.0, 30.0);
  }
  if (abs(burnD(p, aBorn.x, aBorn.y, aBorn.z * RUN)) > 3.0) return;
  if (burnD(p, aBorn.x + aBorn.w, aBorn.y, (aBorn.z + 0.02) * RUN) > -0.15) return;       // (only where it moves on)
  if (bgn(p / 46.0 + 5.0 + 0.4 * aBorn.z) < 0.5 * aSeed.w - 0.22) return;       // (in soft puffs along it, not evenly)
  vec2 n = -g / max(length(g), 1e-3); float a = age / life, e = 1.0 - (1.0 - a) * (1.0 - a), k = clamp(uGrain, 0.6, 1.0);
  vC = uDust;
  vec2 air = vec2(bgn(p / 150.0 + vec2(0.16 * uT, 3.0)), 0.5 * bgn(p / 150.0 + vec2(8.0, 0.16 * uT)));
  p += (n * (5.0 + 13.0 * aSeed.w) * e + vec2(0.0, 1.0) * (6.0 * a + (14.0 + 20.0 * aSeed.w) * a * a) + air * 22.0 * a) * k;
  vec2 m = min(p, uSize - p);                        // (gone before the canvas ends)
  vA = smoothstep(0.0, 0.12, a) * (1.0 - smoothstep(0.45, 1.0, a)) * (0.75 + 0.2 * aSeed.w) * smoothstep(0.0, 14.0, min(m.x, m.y)) * (1.0 - smoothstep(0.62, 0.88, aBorn.x));
  p = (p / uSize + PAD) / (1.0 + 2.0 * PAD);             // (the plaque in its canvas)
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  gl_PointSize = (1.0 + 1.5 * aSeed.w) * mix(0.7, 1.0, smoothstep(0.47, 1.0, uGrain)) * uDpr + 1.0;
}`,Se=`precision highp float; varying float vA; varying vec3 vC;
void main() { float k = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5)) * vA; gl_FragColor = vec4(vC * k, k); }`,Ce=`varying vec2 vQ; void main() { vQ = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,E=`uniform float uU, uT, uStep, uGrain; uniform vec3 uTone; varying vec2 vQ;
${be}
float rv01(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
${xe}
void main() {
  vec2 pt = (vec2(vQ.x, 1.0 - vQ.y) * (1.0 + 2.0 * PAD) - PAD) * uSize; float gone = 0.0;
  if (uU > 0.0 && all(greaterThan(pt, vec2(-40.0))) && all(lessThan(pt, uSize + 40.0))) gone = worn(pt, burnD(pt, uU, uStep, uT * RUN)) * smoothstep(0.0, 0.02, uU);   // (past its edge there is nothing to keep)
  gl_FragColor = vec4(gone);
}`;function we({wall:n,pad:r,dur:o}){let l=new Uint8Array(256*ve*4),u=new c(l,256,ve);u.minFilter=u.magFilter=ee,u.generateMipmaps=!1;let d=oe(he.map(([e,t,n])=>[e,t,n*ge,.75])),f=e=>{d.update(e/_e*ge);let t=d.tex.image.data,n=e=>Math.max(0,Math.min(65535,Math.round(e/4*65535)));for(let r=0;r<C;r++)for(let i=0;i<256;i++){let a=n(t[r*256+i]),o=n(t[r*256+(i+1)%256]),s=((e*C+r)*256+i)*4;l[s]=a>>8,l[s+1]=a&255,l[s+2]=o>>8,l[s+3]=o&255}},p=new Promise(e=>{let t=0,n=()=>{let r=performance.now();for(;t<=_e&&performance.now()-r<5;)f(t++);t<=_e?setTimeout(n,0):(u.needsUpdate=!0,e())};setTimeout(n,0)}),m=e=>({value:e}),h=m(new i(1,1)),g=m(1),_=m(0),v={uSpot:m(he.map(e=>new s(...e))),uEdge:m(u),uSize:h,uSeed:m(new i(...S)),uGrain:g,uT:_},te={PAD:r.toFixed(4),RUN:w.toFixed(1)},ne=new ie;ne.setAttribute(`position`,new se(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),ne.setAttribute(`uv`,new se(new Float32Array([0,0,2,0,0,2]),2));let re=new e(ne,new t({vertexShader:Ce,fragmentShader:E,defines:te,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:200,blendDst:204,blendSrcAlpha:200,blendDstAlpha:204,uniforms:{...v,uU:m(0),uStep:m(0),uTone:m(new a(...me,0))}})),ce=window.innerWidth<760?450:1100,le=new Float32Array(ce*4).map(()=>Math.random()),ue=new Float32Array(ce*4);for(let e=0;e<ce;e++){let t=.04+.76*Math.random();ue.set([t,Math.round(t*_e),t*o,.015],e*4)}let de=new ie;de.setAttribute(`position`,new se(new Float32Array(ce*3),3)),de.setAttribute(`aSeed`,new se(le,4)),de.setAttribute(`aBorn`,new se(ue,4));let y=new ae(de,new t({vertexShader:T,fragmentShader:Se,defines:te,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{...v,uDpr:m(1),uDust:m(new a(...n))}}));return re.frustumCulled=y.frustumCulled=!1,re.renderOrder=10,y.renderOrder=11,re.visible=y.visible=!1,{mask:re,dust:y,ready:p,size(e,t,n){h.value.set(e,t),g.value=Math.min(e,t)/640,y.material.uniforms.uDpr.value=n},set(e,t,n){let r=re.material.uniforms;r.uU.value=e,r.uStep.value=Math.round(e*_e),_.value=t,re.visible=e<1,y.visible=n}}}var Te=6*Math.PI/180,Ee=.14,De=16,Oe={w:9,z:.38},ke=new a(-1.6,1.6,1.4),Ae=12,D=[.95,.945,.935],je=+!!/[?&]moss=(full|rich)\b/.test(location.search),Me=[1,.6,1.2,6],O=`    #define plasterB plaster
    #define normalMapB normalMap
    #define shapeNormalB shapeNormal
    #define plaster2 plaster
    #define normalMap2 normalMap
    #define shapeNormal2 shapeNormal
    #define maskB mask
    #define mask2 mask
`,Ne=O+`    uniform sampler2D mossMap, mossH;
    uniform float mossLife;              // its growth: 0 none (the plaque exactly as without it) .. 1 all
    uniform vec2 mossTex;                // one texel of its maps
    uniform vec4 mossLook;               // albedo gain, ambient, light gain, bump
`,Pe=1.34,Fe={core:140,edge:220,rag:45,grow:.9,hold:.35,dry:.7,END:Pe,res:256},Ie=O+`    uniform sampler2D plasterM, normalM, shapeM, growMap, lifeTex;
    float hvN = 0.0, hvM = 0.0;          // (the moss here: its normal's share, its share out of the metal)
`,Le=`      {
        vec2 lf = texture2D(lifeTex, muv).rg;
        float hp = lf.r * ${Pe.toFixed(2)}, dry = lf.g;
        if (hp > 0.0) {
          vec3 gw = texture2D(growMap, muv).rgb;
          float r8 = gw.r * 255.0, g8 = gw.g * 255.0, cov = gw.b;
          float tm = r8 < 254.5 ? r8 / 254.0 * ${Pe.toFixed(2)} : 9.0, tf = g8 < 254.5 ? g8 / 254.0 * ${Pe.toFixed(2)} : 9.0;
          float am = hp - tm - 0.25 * dry, af = hp - tf - 0.25 * dry;   // (its age here; drying thins it)
          float isF = g8 < 254.5 ? 1.0 : 0.0;
          float a = mix(am, af, isF);
          float soil = smoothstep(-0.05, 0.0, am) * cov;
          float m = smoothstep(0.0, 0.05, a) * cov, young = smoothstep(0.0, 0.30, a);
          vec3 base = mix(pl.rgb, toDisplay(toLinear(pl.rgb) * vec3(1.17, 0.63, 0.30)), soil * (1.0 - m));   // (the dark soil, lit as the stone)
          vec3 moss = texture2D(plasterM, muv).rgb * mix(0.76, 1.0, young);                              // (young moss: darker, thinner)
          float e = (moss.g - (moss.r + moss.b) * 0.5) * 0.7;
          moss = mix(moss, moss + vec3(e * 0.8, -e * 0.15, -e * 0.35), dry);                              // (drying: toward straw)
          pl.rgb = mix(base, moss, m);
          hvM = max(m, soil); hvN = m * mix(0.5, 1.0, young);
        }
      }
`,Re=`      if (mossLife > 0.0) {
        vec4 ms = texture2D(mossMap, muv), mh = texture2D(mossH, muv);
        float cov = ms.a * smoothstep(mh.g - 0.08, mh.g + 0.02, mossLife);   // (the order: the deepest crevices first)
        float damp = texture2D(mossMap, muv, 3.0).a * mossLife;             // the stone round it a little darker, damp
        c *= 1.0 - 0.18 * damp * (1.0 - cov);
        if (cov > 0.002) {
          float hx = texture2D(mossH, muv + vec2(mossTex.x, 0.0)).r, hy = texture2D(mossH, muv + vec2(0.0, mossTex.y)).r;
          vec3 mn = normalize(n + vec3((mh.r - hx) * mossLook.w, (mh.r - hy) * mossLook.w, 0.0));
          float md = max(dot(mn, L), 0.0);
          float self = 1.0 - 0.35 * smoothstep(0.3, 0.9, mh.r) * (1.0 - md);   // (under thick moss, away from the light)
          vec3 lit = toLinear(ms.rgb) * mossLook.x * (mossLook.y + mossLook.z * light * md) * self;
          c = mix(c, toDisplay(lit), cov);
        }
      }
`;function ze(e,t=!0,n=!1){let r=e,i=(e,t,n=!1)=>{let i=r.split(e).length-1;if(n?i<1:i!==1)throw Error(`plaque: `+i+`x `+e.slice(0,60));r=n?r.split(e).join(t):r.replace(e,t)};return i(`    uniform float hoverOn;
`,`    uniform float hoverOn;
    uniform sampler2D plasterN, normalMapN, shapeNormalN, inkMap;
    uniform vec3 viewObj;                // the view direction in the plaque's frame
    uniform vec2 objPx;                  // the plaque's size (CSS px): the blotches' size
    uniform float letters;               // the inscription coming in: 0 none .. 1 all (>= 1: all, no noise)
    uniform float fillGain;
    uniform vec3 wallCol;                // the page's background here: the object rises out of it
    uniform float baseMode;              // 1: the face rises out of a base (the coin's blank disc: plasterB, normalMapB, shapeNormalB), not the wall
${n?n===`hover`?Ie:Ne:`    uniform sampler2D plasterB, normalMapB, shapeNormalB;
    uniform sampler2D plaster2, normalMap2, shapeNormal2;   // (the morph's other face)
`}    uniform float wA, wB;                // the morph: this face's share over the base, the other's (a shape-key blend, every point at once)
${n?``:`    uniform sampler2D maskB, mask2;
`}    float WA = 1.0, WB = 0.0;            // (the morph's weights here: 0 on the rim and beyond, so the rim is the shared blank's, identical on every face)
    float rimLock(vec2 uv) { return 1.0 - smoothstep(0.86, 0.872, length(uv - 0.5) * 2.0); }
    uniform float hbMin, hbScale, h2Min, h2Scale;
    vec4 auxAt(vec2 uv, float b) {      // the aux map (height, fold, mask) under the morph's same weights: no trace of a face at weight 0
      vec4 a = texture2D(mask, uv, b);
      if (baseMode < 0.5) return a;
      vec4 b0 = texture2D(maskB, uv, b);
      return b0 + (a - b0) * WA + (texture2D(mask2, uv, b) - b0) * WB;
    }
    float hAt(vec2 uv, float b) {       // the height in units (the faces' own ranges), under the same weights
      float hA = heightMin + texture2D(mask, uv, b).r * heightScale;
      if (baseMode < 0.5) return hA;
      float hb = hbMin + texture2D(maskB, uv, b).r * hbScale;
      return hb + (hA - hb) * WA + (h2Min + texture2D(mask2, uv, b).r * h2Scale - hb) * WB;
    }
    uniform vec4 key2;                   // a soft fixed key light (xyz, strength) beside the torch
    varying float vRise;                 // the rise here (the vertex shader's front)              // a soft second light from the lower right, on the metal (so it never goes murky)
    float aHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
    float aNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(aHash(i), aHash(i + vec2(1, 0)), f.x), mix(aHash(i + vec2(0, 1)), aHash(i + vec2(1, 1)), f.x), f.y) * 2.0 - 1.0; }
    float aEven(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
    float lettersAt(vec2 pt) {           // the page's blotch appear (about.js reveal(): the hero text's inkUp)
      float u = letters;
      float big = aEven(aNoise(pt / 30.0) + 0.3 * aNoise(pt / 13.0 + 5.0)) * 0.5 - 0.12;
      float rise = 0.35 + 0.2 * aEven(aNoise(pt / 34.0 + 6.4));
      float fine = aEven(aNoise(pt / 7.0 + 2.7) + 0.4 * aNoise(pt / 15.0 + 9.1));
      return smoothstep(big, big + rise, u) * smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
    }
`),i(`      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);`,`      vec2 tuv = vUv, muv = vUv;
      float lt = letters >= 1.0 ? 1.0 : letters <= 0.0 ? 0.0 : lettersAt(vec2(vUv.x, 1.0 - vUv.y) * objPx);
`+(t?`      vec4 pl = mix(texture2D(plasterN, muv), texture2D(plaster, muv), lt);`:`      vec4 pl = texture2D(plaster, muv);`)+`
      if (baseMode > 0.5) { float mm = rimLock(muv); WA = wA * mm; WB = wB * mm; vec4 b0 = texture2D(plasterB, muv); pl = b0 + (pl - b0) * WA + (texture2D(plaster2, muv) - b0) * WB; }
      if (pl.a < 0.02) discard;
      /*`),i(`      vec3 stone = toLinear(texture2D(plaster, muv).rgb);
`,`      */
      vec3 stone = toLinear(pl.rgb);
`),t&&(i(`texture2D(normalMap, muv)`,`mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt)`,!0),i(`texture2D(shapeNormal, muv)`,`mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt)`,!0)),i(`float k = texture2D(mask, muv).r;`,`float k = auxAt(muv, 0.0).b;`),i(`float fold = texture2D(foldMap, muv).r;`,`float fold = auxAt(muv, 0.0).g;`),i(`heightMin + texture2D(heightMap, muv).r * heightScale`,`hAt(muv, 0.0)`),i(`(texture2D(heightMap, muv).r - texture2D(heightMap, muv, 5.0).r) * heightScale`,`(hAt(muv, 0.0) - hAt(muv, 5.0))`),i(`texture2D(trail, tuv).r`,`0.0`),i(`      vec3 V = vec3(0.0, 0.0, 1.0);`,`      if (baseMode > 0.5) { vec3 nb = texture2D(normalMapB, muv).xyz * 2.0 - 1.0; n = normalize(nb + (n - nb) * WA + (texture2D(normalMap2, muv).xyz * 2.0 - 1.0 - nb) * WB); }
      else n = normalize(mix(vec3(0.0, 0.0, 1.0), n, vRise));
      vec3 V = viewObj;`),i(`      float ndlm = max(dot(nm, L), 0.0);`,`      if (baseMode > 0.5) { vec3 sb = texture2D(shapeNormalB, muv).xyz * 2.0 - 1.0; nm = normalize(sb + (nm - sb) * WA + (texture2D(shapeNormal2, muv).xyz * 2.0 - 1.0 - sb) * WB); }
      else nm = normalize(mix(vec3(0.0, 0.0, 1.0), nm, vRise));
      float ndlm = max(dot(nm, L), 0.0);`),i(`* k * hoverOn;`,`* k * hoverOn;
      a = max(a, k);`),i(`      metal *= mix(0.30, 1.0, fold);
`,`      metal *= mix(0.30, 1.0, fold);
      { vec3 Lk = normalize(key2.xyz); vec3 Hk = normalize(Lk + V); metal += silver * key2.w * (lobe(max(dot(nm, Hk), 0.0), rough) * 0.10 + lobe(max(dot(nm, Hk), 0.0), glint) * 0.02 * glintGain + 0.05) * max(dot(nm, Lk), 0.0) * mix(0.3, 1.0, fold); }
      metal += silver * fillGain * (0.35 + 0.65 * max(dot(nm, normalize(vec3(0.55, -0.35, 0.75))), 0.0)) * mix(0.35, 1.0, fold);
`),i(`      gl_FragColor = vec4(c, 1.0);`,`${n===!0?Re:``}      float ink = ${t?`texture2D(inkMap, muv).r * lt`:`0.0`};          // the letters' fill, worn a little by the stone's grain
      ink *= smoothstep(0.02, 0.35, pl.r + 0.08);
      c = mix(c, vec3(${D.map(e=>e.toFixed(3)).join(`, `)}) * (0.86 + 0.22 * ndl), ink * 0.96);
      if (baseMode < 0.5) c = mix(wallCol, c, vRise);   // (still the wall where the front has not come)
      float ea = clamp((pl.a - 0.5) / max(fwidth(pl.a) * 1.2, 1e-4) + 0.5, 0.0, 1.0);   // (the outline: one screen pixel wide, smooth)
      gl_FragColor = vec4(c * ea, ea);`),n===`hover`&&(i(`      if (pl.a < 0.02) discard;
`,`      if (pl.a < 0.02) discard;
`+Le),i(`mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt)`,`mix(mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt), texture2D(normalM, muv), hvN)`,!0),i(`mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt)`,`mix(mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt), texture2D(shapeM, muv), hvN)`,!0),i(`float k = auxAt(muv, 0.0).b;`,`float k = auxAt(muv, 0.0).b * (1.0 - hvM);`)),r}var Be=`
  uniform float rise;                    // the plaque rising out of the wall: 0 flat wall .. 1 carved (>= 1: all)
  uniform vec2 riseAsp;                  // (its width / height, 1: the front's shape)
  float rHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
  float rNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rHash(i), rHash(i + vec2(1, 0)), f.x), mix(rHash(i + vec2(0, 1)), rHash(i + vec2(1, 1)), f.x), f.y) * 2.0 - 1.0; }
  float riseAt(vec2 uv) {                // the hero's wavy front from the centre (composite9 textArrival's character), each point eased up behind it
    if (rise >= 1.0) return 1.0;
    vec2 d = (uv - 0.5) * riseAsp;
    float r = length(d) / length(0.5 * riseAsp);
    float w = 0.2 * rNoise(uv * 3.0 + 3.1) + 0.08 * rNoise(uv * 9.0 + 7.7);
    float u = clamp((rise * 1.4 - (0.9 * r + w + 0.1)) / 0.22, 0.0, 1.0);
    return u * u * (3.0 - 2.0 * u);
  }
`,Ve=`
  uniform sampler2D mask, maskB;         // (the aux maps: r height) the face's, its base's
  uniform sampler2D mask2;
  uniform float heightMin, heightScale, hbMin, hbScale, baseMode, h2Min, h2Scale, wA, wB;
  varying vec2 vUv;
  varying float vRise;
  ${Be}
  void main() {
    vUv = uv; vRise = riseAt(uv);
    float hb = baseMode > 0.5 ? hbMin + texture2D(maskB, uv).r * hbScale : 0.0;
    float hA = heightMin + texture2D(mask, uv).r * heightScale;
    float mm = 1.0 - smoothstep(0.86, 0.872, length(uv - 0.5) * 2.0);   // (the rim: the shared blank's)
    float z = baseMode > 0.5 ? hb + (hA - hb) * wA * mm + (h2Min + texture2D(mask2, uv).r * h2Scale - hb) * wB * mm : hA * vRise;
    vec3 p = position + vec3(0.0, 0.0, z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,He=`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,Ue=`
  uniform sampler2D plaster; uniform float shade; uniform vec3 wallCol;
  varying vec2 vUv;
  ${Be.replace(`uniform float rise;`,`uniform float rise; // (the slab: 1 when it has a base)`)}
  void main() { float a = texture2D(plaster, vUv).a; float ea = clamp((a - 0.5) / max(fwidth(a) * 1.2, 1e-4) + 0.5, 0.0, 1.0); if (ea < 0.004) discard;
    gl_FragColor = vec4(mix(wallCol, vec3(0.055, 0.054, 0.052) * shade, riseAt(vUv)) * ea, ea); }`,We=`
  uniform sampler2D mask, maskB;         // (the aux maps: r height)
  uniform float heightMin, heightScale, hbMin, hbScale, baseMode, dustT, outDur, rise0, dpr, fh;
  uniform vec2 riseAsp;
  attribute vec4 seed;                   // uv, two random numbers
  varying float vA; varying float vTone;
  float rHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
  float rNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rHash(i), rHash(i + vec2(1, 0)), f.x), mix(rHash(i + vec2(0, 1)), rHash(i + vec2(1, 1)), f.x), f.y) * 2.0 - 1.0; }
  void main() {
    vec2 uv = seed.xy;
    vec2 d = (uv - 0.5) * riseAsp; float r = length(d) / length(0.5 * riseAsp);
    float w = 0.2 * rNoise(uv * 3.0 + 3.1) + 0.08 * rNoise(uv * 9.0 + 7.7);
    float R0 = clamp((0.9 * r + w + 0.1 + 0.11) / 1.4, 0.0, 1.0);          // (the rise at which the front passes here)
    float tRel = (1.0 - min(R0 / max(rise0, 1e-3), 1.0)) * outDur;
    float age = dustT - tRel;
    vec3 p = vec3(uv.x * 2.0 - 1.0, (uv.y - 0.5) * fh, heightMin + texture2D(mask, uv).r * heightScale);
    vec2 out2 = normalize(d + 1e-3) * (0.06 + 0.16 * seed.z);
    vec3 vel = vec3(out2.x + 0.05 * rNoise(uv * 40.0), out2.y - 0.1 - 0.12 * seed.w, 0.06 + 0.1 * seed.z);
    float a = max(age, 0.0);
    p += vel * a + vec3(0.04 * rNoise(uv * 23.0 + a * 3.0), -0.42 * a * a, 0.0);
    vA = step(0.0, age) * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.25, 0.75, age));
    if (baseMode > 0.5) vA *= smoothstep(0.002, 0.006, p.z - (hbMin + texture2D(maskB, uv).r * hbScale));   // (only the motif's own grains)
    vTone = 0.5 + 0.3 * seed.w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = vA > 0.0 ? (1.1 + 2.2 * seed.z) * dpr * (1.0 - 0.35 * min(a, 1.0)) : 0.0;
  }`,Ge=`
  varying float vA; varying float vTone;
  void main() { vec2 q = gl_PointCoord - 0.5; float k = smoothstep(0.5, 0.15, length(q)) * vA; if (k <= 0.003) discard;
    gl_FragColor = vec4(vec3(vTone) * k, k); }`;function k({el:r,dir:d=`/about/`,name:f=`plaque`,faces:m=[f],letters:h=!0,letterMaps:g=!0,wall:oe=[.925,.922,.914],shadowRGB:fe=`29, 27, 24`,tune:b={},base:x=null,torch:S=null,lazy:me=!1,mapDir:he=d,moss:ge=null,nName:_e=null,mossHover:C=null,lettersAfter:ve=null}){let w={...pe,...b},be=!le&&!!(window.matchMedia&&window.matchMedia(`(hover: hover) and (pointer: fine)`).matches),xe=document.createElement(`canvas`);xe.setAttribute(`aria-hidden`,`true`),xe.style.cssText=`position:absolute;left:${-.14*100}%;top:${-.14*100}%;width:128%;height:128%;display:block;pointer-events:none`,r.appendChild(xe);let T=null,Se=!1,Ce=null,E=null,D=null,O=1,Ne=1,Pe=!0,Ie={value:1},Le={value:new i(1,1)},Re={value:new a(...oe)},Be={value:null},k=x||le?null:we({wall:oe,pad:Ee,dur:.8}),Ke=new u,A=new v(De,1,.1,100),j=e=>({value:e});try{T=new ue({canvas:xe,alpha:!0,premultipliedAlpha:!0,antialias:!0,preserveDrawingBuffer:ne}),T.setClearColor(0,0),T.outputColorSpace=ce}catch{Se=!0}let qe=e=>fetch(e).then(e=>{if(!e.ok)throw Error(e.status);return e.blob()}),Je=e=>{let t=window.__aPre&&window.__aPre[e];return t?(delete window.__aPre[e],t.catch(()=>qe(e))):qe(e)},Ye=e=>Je(e).then(e=>e.text()).then(JSON.parse),M=e=>Je(e).then(e=>createImageBitmap(e,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`})).then(e=>{let t=new o(e);return t.flipY=!1,t.colorSpace=``,t.anisotropy=T.capabilities.getMaxAnisotropy(),t.generateMipmaps=!0,t.minFilter=n,t.needsUpdate=!0,t}),Xe=()=>{let e=new c(new Uint8Array([0,0,0,255]),1,1);return e.needsUpdate=!0,e},Ze=()=>{let e=new c(new Uint8Array([0,0,0,0]),1,1);return e.needsUpdate=!0,e},Qe=e=>Promise.all([Ye(d+e+`.json`),...[``,`-normal`,`-shape`].map(t=>M(d+(_e||e+`n`)+t+`.webp`)),M(d+e+`-aux.webp`)]).then(([e,t,n,r,i])=>(t.premultiplyAlpha=!1,{meta:e,pl:t,nm:n,sh:r,aux:i,ink:Xe(),plN:t,nmN:n,shN:r})),$e=e=>h&&g&&ve?Qe(e):h&&!g?Promise.all([Ye(d+e+`.json`),...[`n`,`n-normal`,`n-shape`,`-aux`].map(t=>M(he+e+t+`.webp`))]).then(([e,t,n,r,i])=>(t.premultiplyAlpha=!1,{meta:e,pl:t,nm:n,sh:r,aux:i,ink:Xe(),plN:t,nmN:n,shN:r})):Promise.all([Ye(d+e+`.json`),...[``,`-normal`,`-shape`,`-aux`].map(t=>M(d+e+t+`.webp`)),...h?[M(d+e+`-ink.webp`),...[``,`-normal`,`-shape`].map(t=>M(d+(_e||e+`n`)+t+`.webp`))]:[]]).then(([e,t,n,r,i,a,o,s,c])=>(t.premultiplyAlpha=!1,o&&(o.premultiplyAlpha=!1),{meta:e,pl:t,nm:n,sh:r,aux:i,ink:a||Xe(),plN:o||t,nmN:s||n,shN:c||r})),N=null,P=0,et=null,tt=me?[m[0]]:m;Ce=Se?Promise.reject(Error(`no WebGL`)):Promise.all([...tt,...x?[x]:[]].map($e)).then(n=>{let r=x?n.pop():null;N=m.map((e,t)=>n[t]||null);let{meta:o,pl:c,nm:l,sh:u,aux:d,ink:f,plN:p,nmN:g,shN:ee}=n[0];O=2*o.height/o.width,Le.value.set(2/O,1);let _=o.frameW/o.panelW;D=new re,Ke.add(D);let v=new t({vertexShader:Ve,fragmentShader:k?ze(de,h,C?`hover`:!!ge).replace(`if (baseMode < 0.5) c = mix(wallCol, c, vRise);`,``):ze(de,h,C?`hover`:!!ge),defines:{FH:O.toFixed(6)},transparent:!0,premultipliedAlpha:!0,depthTest:!0,depthWrite:!0,uniforms:{plaster:j(c),normalMap:j(l),shapeNormal:j(u),heightMap:j(d),foldMap:j(d),mask:j(d),trail:j(null),inkMap:j(f),plasterN:j(p),normalMapN:j(g),shapeNormalN:j(ee),view:j(new i(1,1)),fit:j(new s(0,0,1,1)),core:j(new s(0,0,1,1)),zoom:j(1),introA:j(null),introB:j(null),introMix:j(0),introOn:j(0),heightMin:j(o.heightMin*_),heightScale:j(o.heightScale*_),torch:j(new s(ke.x,ke.y,ke.z,1)),torchColor:j(new a(1,1,1)),torchFar:j(12),stoneGain:j(w.stoneGain),metalGain:j(w.metalGain),rough:j(w.rough),glint:j(w.glint),glintGain:j(w.glintGain),envDark:j(w.envDark),envLight:j(w.envLight),envKey:j(w.envKey),edge:j(w.edge),breakup:j(w.breakup),pewter:j(w.pewter),metalGrain:j(w.metalGrain??0),fillGain:j(w.fillGain??0),wallCol:Re,baseMode:j(+!!r),key2:j(new s(-.5,.6,.65,S?S.key:0)),plasterB:j(r?r.pl:c),normalMapB:j(r?r.nm:l),shapeNormalB:j(r?r.sh:u),maskB:j(r?r.aux:d),hbMin:j(r?r.meta.heightMin*_:0),hbScale:j(r?r.meta.heightScale*_:0),plaster2:j(c),normalMap2:j(l),shapeNormal2:j(u),mask2:j(d),h2Min:j(0),h2Scale:j(0),wA:j(1),wB:j(0),mode:j(0),hoverOn:j(0),viewObj:j(new a(0,0,1)),objPx:j(new i(1,1)),letters:j(Ne),rise:Ie,riseAsp:Le,...C?{plasterM:j(Ze()),normalM:j(Ze()),shapeM:j(Ze()),growMap:j(Ze()),lifeTex:j(I.tex)}:{},...ge?{mossMap:j(Ze()),mossH:j(Ze()),mossLife:j(je),mossTex:j(new i(1,1)),mossLook:j(new s(...Me))}:{}}}),ne=Math.round(512*O/2);E=new e(new te(2,O,512,ne),v),E.renderOrder=1,D.add(E);let oe=new te(2,O,1,1);for(let n=1;n<=Ae;n++){let i=new e(oe,new t({vertexShader:He,fragmentShader:Ue,transparent:!0,premultipliedAlpha:!0,extensions:{derivatives:!0},uniforms:{plaster:Be,shade:j(1-.45*n/Ae),rise:r||k?j(1):Ie,riseAsp:Le,wallCol:Re}}));i.position.z=-.05*n/Ae+o.heightMin*_,i.renderOrder=-n,D.add(i)}Be.value=c,r&&(E.material.uniforms.plaster2.value=c);let ce=4200,le=o,ue=Uint8Array.from(atob(le.mask),e=>e.charCodeAt(0)),y=(e,t)=>{let n=Math.floor(e*le.maskW),r=Math.floor((1-t)*le.maskH)*le.maskW+n;return ue[r>>3]>>7-(r&7)&1},fe=new Float32Array(ce*4),b=0;for(let e=0;b<ce&&e<ce*8;e++){let e=Math.random(),t=Math.random();y(e,t)&&(fe.set([e,t,Math.random(),Math.random()],b*4),b++)}let pe=new ie;pe.setAttribute(`seed`,new se(fe.subarray(0,b*4),4)),pe.setAttribute(`position`,new se(new Float32Array(b*3),3)),et=new ae(pe,new t({vertexShader:We,fragmentShader:Ge,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{mask:j(d),maskB:v.uniforms.maskB,hbMin:v.uniforms.hbMin,hbScale:v.uniforms.hbScale,baseMode:v.uniforms.baseMode,heightMin:v.uniforms.heightMin,heightScale:v.uniforms.heightScale,dustT:j(1e3),outDur:j(.5),rise0:j(1),dpr:j(1),fh:j(O),riseAsp:Le}})),et.frustumCulled=!1,et.renderOrder=5,k&&Ke.add(k.mask,k.dust);let me=()=>new Promise(e=>requestAnimationFrame(e));return[...n.filter(Boolean),...r?[r]:[]].flatMap(e=>[e.pl,e.nm,e.sh,e.aux,e.ink,e.plN,e.nmN,e.shN]).filter((e,t,n)=>n.indexOf(e)===t).reduce((e,t)=>e.then(me).then(()=>T.initTexture(t)),Promise.resolve()).then(()=>k&&k.ready).then(me).then(()=>T.compileAsync?T.compileAsync(Ke,A):T.compile(Ke,A)).then(me).then(()=>{for(let e=N.length-1;e>=0;e--)N[e]&&(mt(e),r&&(pt(`2`,N[e]),E.material.uniforms.wB.value=.5,B(),E.material.uniforms.wB.value=0),B())}).then(me).then(()=>{k&&(k.set(.5,.4,!0),B(),k.set(Ie.value,0,!1)),B()})}),Ce.catch(e=>{Se=!0,console.warn(`plaque:`,e)});let nt=h&&g&&ve?Ce.then(()=>ve).then(()=>Promise.all([``,`-normal`,`-shape`,`-ink`].map(e=>M(d+m[0]+e+`.webp`)))).then(([e,t,n,r])=>{e.premultiplyAlpha=!1;let i=()=>new Promise(e=>requestAnimationFrame(e));return[e,t,n,r].reduce((e,t)=>e.then(i).then(()=>T.initTexture(t)),Promise.resolve()).then(()=>{Object.assign(N[0],{pl:e,nm:t,sh:n,ink:r}),mt(0),B()})}):Ce;nt.catch(e=>console.warn(`plaque letters:`,e));let F=Fe,I=(()=>{let e=C?F.res:1,t=C?Math.round(F.res*.8286):1,n=new c(new Uint8Array(e*t*4),e,t,_);n.magFilter=n.minFilter=p,n.generateMipmaps=!1,n.needsUpdate=!0;let r=new Float32Array(e*t);for(let n=0;n<t;n++)for(let i=0;i<e;i++){let a=i/e,o=n/t*.83;r[n*e+i]=1+.25*(.55*Math.sin(6.283*(1.3*a+.4*o)+1.1)+.45*Math.sin(6.283*(-.7*a+1.2*o)+2.3)*Math.cos(5.6547*a+.6))}let i=new Float32Array(e*t),a=7;for(let e=0;e<i.length;e++)a=a*16807%2147483647,i[e]=a/2147483647*2-1;for(let n=0;n<3;n++){let n=new Float32Array(e*t);for(let r=0;r<t;r++)for(let a=0;a<e;a++){let o=0,s=0;for(let n=-2;n<=2;n++)for(let c=-2;c<=2;c++){let l=a+c,u=r+n;l<0||u<0||l>=e||u>=t||(o+=i[u*e+l],s++)}n[r*e+a]=o/s}i=n}let o=1e-6;for(let e=0;e<i.length;e++)o=Math.max(o,Math.abs(i[e]));for(let e=0;e<i.length;e++)i[e]/=o;return{fw:e,fh:t,tex:n,nk:r,nr:i,u:new Float32Array(e*t),idle:new Float32Array(e*t),dry:new Float32Array(e*t),on:!1,uv:null,raf:0,last:0,ready:!1,alive:!1}})();C&&be&&window.innerWidth>=1024&&nt.then(()=>C.after).then(()=>new Promise(e=>(window.requestIdleCallback||(e=>setTimeout(e,300)))(e,{timeout:3e3}))).then(()=>Promise.all([...[``,`-normal`,`-shape`].map(e=>M(C.dir+C.name+e+`.webp`)),M(C.grow)])).then(([e,t,n,r])=>{e.premultiplyAlpha=!1;for(let e of[r])e.generateMipmaps=!1,e.minFilter=e.magFilter=ee;let i=E.material.uniforms;i.plasterM.value=e,i.normalM.value=t,i.shapeM.value=n,i.growMap.value=r;let a=()=>new Promise(e=>requestAnimationFrame(e));return[e,t,n,r].reduce((e,t)=>e.then(a).then(()=>T.initTexture(t)),Promise.resolve())}).then(()=>{C&&E&&(I.ready=!0,ne&&(window.__mossHover=I))}).catch(e=>console.warn(`moss:`,e));let rt=new l,it=new i,at=null;function ot(e){if(!I.ready||!E)return;let t=xe.getBoundingClientRect();it.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height*2-1)),rt.setFromCamera(it,A);let n=rt.intersectObject(E,!1)[0],r=n&&n.uv?n.uv:null;if(r&&at){let e=at,t=Math.floor(r.x*e.w),n=Math.floor((1-r.y)*e.h)*e.w+t;e.bits[n>>3]>>7-(n&7)&1||(r=null)}I.uv=r?{x:r.x,y:r.y}:null,I.on=!!r,st()}function L(e){I.raf=0;let t=Math.min(.05,Math.max(.001,(e-(I.last||e))/1e3));I.last=e;let{fw:n,fh:i,u:a,idle:o,dry:s,nk:c,nr:l}=I,u=I.tex.image.data,d=r.getBoundingClientRect(),f=Math.max(1,d.width),p=Math.max(1,d.height),m=!1,h=I.uv?I.uv.x*n:-1e9,g=I.uv?I.uv.y*i:-1e9,ee=f/n,_=p/i;for(let e=0;e<i;e++){let r=(e+.5-g)*_,i=r*r;for(let r=0;r<n;r++){let d=e*n+r,f=0,p=F.edge*c[d];if(I.on&&i<(p+F.rag)*(p+F.rag)){let e=(r+.5-h)*ee,t=Math.sqrt(e*e+i)+F.rag*l[d],n=F.core*c[d];if(t<p){let e=Math.min(1,Math.max(0,(t-n)/(p-n)));f=1-e*e*(3-2*e)}}f>0&&a[d]<f?(a[d]=Math.min(f,a[d]+t/F.grow),o[d]=0,s[d]=Math.max(0,s[d]-t/F.dry)):a[d]>f?(o[d]+=t,o[d]>F.hold&&(a[d]=Math.max(f,a[d]-t/F.dry),s[d]=Math.min(1,s[d]+t/F.dry))):f>0&&(o[d]=0),a[d]<=0&&(a[d]=0,s[d]=0);let g=1-(1-a[d])**2.2;u[d*4]=Math.round(g*255),u[d*4+1]=Math.round(s[d]*255),a[d]>0&&(m=!0)}}I.alive=m,I.tex.needsUpdate=!0,B(),m||I.on?I.raf=requestAnimationFrame(L):I.last=0}function st(){!I.raf&&(I.on||I.alive)&&(I.raf=requestAnimationFrame(L))}C&&be&&(window.addEventListener(`pointermove`,ot,{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||(I.on=!1,I.uv=null,st())}),window.addEventListener(`blur`,()=>{I.on=!1,I.uv=null,st()}),Ce.then(()=>{let e=N&&N[0]&&N[0].meta;e&&(at={w:e.maskW,h:e.maskH,bits:Uint8Array.from(atob(e.mask),e=>e.charCodeAt(0))})}).catch(()=>{})),ge&&be&&Ce.then(()=>Promise.all([M(ge.map),M(ge.hmap)])).then(([e,t])=>{e.premultiplyAlpha=!1;let n=E.material.uniforms;n.mossMap.value=e,n.mossH.value=t,n.mossTex.value.set(1/e.image.width,1/e.image.height),T.initTexture(e),T.initTexture(t),B()}).catch(e=>console.warn(`moss:`,e));let R=new y,z=new a;function ct(){Pe=!1;let e=r.getBoundingClientRect(),t=Math.min(window.devicePixelRatio||1,2),n=e.width*1.28,i=e.height*1.28;T.setPixelRatio(t),T.setSize(Math.max(1,Math.round(n)),Math.max(1,Math.round(i)),!1),et&&(et.material.uniforms.dpr.value=t),k&&k.size(e.width,e.height,t),A.aspect=n/i;let a=O*1.28;A.position.set(0,0,a/2/Math.tan(De*Math.PI/360)),A.lookAt(0,0,0),A.updateProjectionMatrix(),E.material.uniforms.objPx.value.set(e.width,e.height)}function B(){if(!E||Se)return;Pe&&ct(),R.copy(D.quaternion).invert();let e=E.material.uniforms;S?(z.set(U.x,U.y,U.z).applyQuaternion(R),e.torch.value.set(z.x,z.y,z.z,U.w),e.torchFar.value=U.far,z.set(-.5,.6,.65).applyQuaternion(R),e.key2.value.set(z.x,z.y,z.z,S.key)):(z.copy(ke).applyQuaternion(R),e.torch.value.set(z.x,z.y,z.z,1)),z.set(0,0,1).applyQuaternion(R),e.viewObj.value.copy(z),e.letters.value=Ne,T.render(Ke,A)}let V={x:0,y:0,vx:0,vy:0,tx:0,ty:0},H=S?S.rest:null,U=S?{x:H[0],y:H[1],z:H[2],far:H[3],w:H[4],tx:H[0],ty:H[1],tz:H[2],tf:H[3],tw:H[4]}:null;function lt(e){if(!U||S.follow===!1)return;let t=r.getBoundingClientRect(),n=(e.clientX-t.left)/t.width*2-1,i=(.5-(e.clientY-t.top)/t.height)*O;Math.hypot(n,i/Math.max(O/2,.001))<1.35?(U.tx=n,U.ty=i,U.tz=S.z,U.tf=S.far,U.tw=S.w??1):[U.tx,U.ty,U.tz,U.tf,U.tw]=S.rest}let W={x:`1.0`,y:`6.0`,a:`0.280`};function ut(e=W.x,t=W.y){let n=(.28*Math.min(1,Math.max(0,k?(Ie.value-.88)/.12:(Ie.value-.6)/.4))).toFixed(3);(e!==W.x||t!==W.y||n!==W.a)&&(W.x=e,W.y=t,W.a=n,r.style.filter=`drop-shadow(${e}px ${t}px 9px rgba(${fe}, ${n}))`)}let G=!1,K=0;function q(e){let t=r.getBoundingClientRect(),n=t.left+t.width/2,i=t.top+t.height/2,a=Math.max(-1,Math.min(1,(e.clientX-n)/(window.innerWidth/2))),o=Math.max(-1,Math.min(1,(e.clientY-i)/(window.innerHeight/2)));V.ty=a*Te,V.tx=o*Te,lt(e),xt()}function dt(){V.tx=V.ty=0,U&&([U.tx,U.ty,U.tz,U.tf,U.tw]=S.rest),xt()}be&&(window.addEventListener(`pointermove`,q,{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||dt()}),window.addEventListener(`blur`,dt));function ft(e){G=!1;let t=Math.min(.05,Math.max(.001,(e-K)/1e3));K=e;let n=Oe.w,r=Oe.z;for(let e=0,i=Math.ceil(t/.004),a=t/i;e<i;e++)V.vx+=(n*n*(V.tx-V.x)-2*r*n*V.vx)*a,V.x+=V.vx*a,V.vy+=(n*n*(V.ty-V.y)-2*r*n*V.vy)*a,V.y+=V.vy*a;D&&D.rotation.set(V.x,V.y,0);let i=!1;if(U){let e=1-Math.exp(-t/.07);for(let[t,n]of[[`x`,`tx`],[`y`,`ty`],[`z`,`tz`],[`far`,`tf`],[`w`,`tw`]])U[t]+=(U[n]-U[t])*e,Math.abs(U[n]-U[t])>1e-4&&(i=!0)}ut((1-4*V.y/Te).toFixed(1),(6-3*V.x/Te).toFixed(1)),B(),(i||Math.abs(V.tx-V.x)+Math.abs(V.ty-V.y)>1e-4||Math.abs(V.vx)+Math.abs(V.vy)>1e-4)&&xt()}let J={t:0,dir:0,next:-1,last:0,raf:0};function pt(e,t){let n=E.material.uniforms,r=t.meta.frameW/t.meta.panelW;if(e===``){for(let[e,r]of[[`plaster`,t.pl],[`normalMap`,t.nm],[`shapeNormal`,t.sh],[`heightMap`,t.aux],[`foldMap`,t.aux],[`mask`,t.aux],[`inkMap`,t.ink],[`plasterN`,t.plN],[`normalMapN`,t.nmN],[`shapeNormalN`,t.shN]])n[e].value=r;n.heightMin.value=t.meta.heightMin*r,n.heightScale.value=t.meta.heightScale*r,Be.value=t.pl}else n.plaster2.value=t.pl,n.normalMap2.value=t.nm,n.shapeNormal2.value=t.sh,n.mask2.value=t.aux,n.h2Min.value=t.meta.heightMin*r,n.h2Scale.value=t.meta.heightScale*r}function mt(e){P=e,pt(``,N[e])}let ht=e=>(e=Math.min(Math.max(e,0),1),e*e),Y=e=>(e=Math.min(Math.max(e,0),1),1-(1-e)*(1-e));function X(){let e=E.material.uniforms;e.wA.value=J.next<0?1:1-ht(J.t/.45),e.wB.value=J.next<0?0:Y((J.t-.47)/.53)}let Z=new Map;function gt(e){if(N[e])return Promise.resolve(N[e]);if(!Z.has(e)){let t=()=>new Promise(e=>requestAnimationFrame(e));Z.set(e,$e(m[e]).then(e=>[e.pl,e.nm,e.sh,e.aux].reduce((e,n)=>e.then(t).then(()=>T.initTexture(n)),Promise.resolve()).then(()=>e)).then(t=>(N[e]=t,Z.delete(e),t),t=>{throw Z.delete(e),t}))}return Z.get(e)}function _t(){if(me){for(let e=0;e<N.length;e++)if(N[e]&&e!==P&&e!==J.next){for(let t of[`pl`,`nm`,`sh`,`aux`])N[e][t].dispose();N[e]=null}}}let vt=-1;function yt(e){let t=m.indexOf(e);if(!(t<0||!N)){if(vt=t,!N[t])gt(t).then(()=>{vt===t&&yt(e)}).catch(()=>{});else if(le)mt(t),J.t=0,J.next=-1,X(),B();else{if(J.next<0){if(t===P)return;J.next=t,pt(`2`,N[t]),J.t=0,J.dir=1}else J.dir=t===J.next?1:t===P?-1:J.dir;J.raf||=(J.last=performance.now(),requestAnimationFrame(bt))}}}function bt(e){J.raf=0;let t=Math.min((e-J.last)/1e3,.05);J.last=e,J.t=Math.min(Math.max(J.t+J.dir*t/1,0),1),X();let n=!1;J.t>=1?(mt(J.next),J.next=-1,J.t=0,X(),_t(),n=!0):J.t<=0&&J.dir<0&&(J.next=-1,X(),_t(),n=!0),B(),J.next>=0?J.raf=requestAnimationFrame(bt):n&&vt>=0&&vt!==P&&yt(m[vt])}function xt(){!G&&D&&(G=!0,K||=performance.now(),requestAnimationFrame(ft))}window.ResizeObserver&&new ResizeObserver(()=>{Pe=!0,B()}).observe(r);let Q=0,St=!1,Ct=0;return{canvas:xe,ready:Ce,lettered:nt,get failed(){return Se},get face(){return N?m[P]:null},get toward(){return J.next>=0?m[J.next]:null},letters(e){Ne=e,B()},rise(e){Ie.value=e,k&&k.set(e,Q,St),ut(),B()},play(e,t,n=()=>{},r=()=>{}){let i=performance.now(),a=++Ct,o=!1,s=e=>{a===Ct&&k&&(Q=(e-i)/1e3,St=Q<t+ye,k.set(Ie.value,Q,St),B(),St&&requestAnimationFrame(s))},c=a=>{let l=Math.min((a-i)/1e3/t,1);Q=e>0?l*t:(1-l)*t,St=e>0,this.rise(e>0?l:1-l),!o&&l>=.5&&(o=!0,n()),l<1?requestAnimationFrame(c):(e>0&&k&&requestAnimationFrame(s),r())};requestAnimationFrame(c)},appear(e){Ne=e,B()},show:yt,prefetch(e){let t=m.indexOf(e);t>=0&&N&&gt(t).catch(()=>{})},prefetchAll(){let e=window.requestIdleCallback||(e=>setTimeout(e,200)),t=m.slice(1),n=()=>{let r=t.shift();r&&e(()=>Promise.all([`.json`,`.webp`,`-normal.webp`,`-shape.webp`,`-aux.webp`].map(e=>fetch(d+r+e,{priority:`low`}).catch(()=>{}))).finally(n),{timeout:4e3})};n()}}}var Ke=new URLSearchParams(location.search).get(`bg`)===`off`,A=[`.a-about`,`.a-exp`,`.a-skills`],j=236,qe=16,Je={l:`/about/wall-stone.webp`,d:`/about/wall-stone-dark.webp`},Ye=768,M=()=>window.matchMedia(`(min-width: ${Ye}px)`).matches,Xe=null,Ze=()=>Xe||=r(()=>import(`./about-wall-pattern-DEyy8vlG.js`),[]),Qe=(e,t,n)=>{let r=Math.min(Math.max((n-e)/(t-e),0),1);return r*r*(3-2*r)},$e=600,N=null,P=!1,et=null,tt=[];function nt(){return!N||N()?Promise.resolve():new Promise(e=>{tt.push(e),setTimeout(e,$e)})}var F=400,I=0,rt=null,it=e=>{e&&e.animate&&e.animate([{opacity:0},{opacity:1}],{duration:F,easing:`ease-out`})};function at(){I=performance.now(),it(rt),!P&&!M()&&(P=!0,setTimeout(()=>{et&&et()},900))}function ot(){let e=document.getElementById(`a-page`);if(!e)return;let t=A.map(t=>e.querySelector(t));if(t.some(e=>!e))return;let n=document.createElement(`style`);n.textContent=`
  #a-page.aw-on { position: relative; isolation: isolate; }
  #a-page.aw-on > .a-about { background: transparent; }   /* (the same colour as the page's own: the wall shows through) */
  .a-wall { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; user-select: none; will-change: opacity; }   /* (its own layer before, during and after its fade: no redraw of the carvings as it ends) */
  .a-wall > i { position: absolute; inset: 0; will-change: opacity; }
  .a-wall > i > b { position: absolute; inset: 0; background-repeat: repeat; background-size: 193px 193px, 229px 229px; background-position: 0 0, 61px 97px; }
  .a-wall > i > svg { position: absolute; left: 0; top: 0; display: block; }
  .a-stage > .aw-stage { position: absolute; inset: 0; z-index: -1; pointer-events: none; will-change: opacity;
    -webkit-mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent); }
  .a-stage > .aw-stage > b { position: absolute; inset: 0; background-repeat: repeat; background-size: 193px 193px, 229px 229px; background-position: 0 0, 61px 97px; }
  .a-stage > .aw-stage > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }`,document.head.appendChild(n);let r=document.createElement(`div`);r.className=`a-wall`,r.setAttribute(`aria-hidden`,`true`);let i=[`l`,`d`].map(e=>{let t=document.createElement(`i`),n=document.createElement(`b`);return n.style.backgroundImage=`url(${Je[e]}), url(${Je[e]})`,t.appendChild(n),r.appendChild(t),t});e.classList.add(`aw-on`),e.prepend(r),rt=r;let a=``,o=``,s=null,c=0,l=``,u=``,d=()=>i[1].classList.contains(`aw-stage`),f=(e,t,n)=>{if(e===l){let r=i[1],a=I&&!u,o=r.querySelector(`svg`);if(u=e,o&&o.remove(),t){let e=n.wallSvgFrom(t,`dark`,n.wearUrl(t));e.setAttribute(`preserveAspectRatio`,`xMidYMid slice`),r.appendChild(e),a&&it(e)}return}if(e!==a)return;let r=I&&(!o||o===`narrow`);o=e;let s=t&&n.wearUrl(t);i.forEach((e,i)=>{if(i&&d())return;let a=e.querySelector(`svg`);if(a&&a.remove(),t){let a=n.wallSvgFrom(t,i?`dark`:`light`,s);e.appendChild(a),r&&it(a)}}),tt.splice(0).forEach(e=>e())},p=(e,t,n)=>{let r=Ze();if(s===null)try{s=new Worker(new URL(`/assets/about-wall-worker-By2UDxKx.js`,``+import.meta.url),{type:`module`}),s.onmessage=e=>Ze().then(t=>f(e.data.key,e.data.geo,t)),s.onerror=()=>{s=!1,a=``,h()}}catch{s=!1}s?s.postMessage({key:e,width:t,tops:n}):r.then(r=>f(e,r.wallGeo(t,n),r))},m=()=>{let t=e.querySelector(`.a-stage`),n=i[1];if(M()||!P||!t){if(d()){n.classList.remove(`aw-stage`);let e=n.querySelector(`svg`);e&&e.remove(),r.appendChild(n),l=u=``}return}if(!d()){let e=n.querySelector(`svg`);e&&e.remove(),n.classList.add(`aw-stage`),t.style.zIndex=`0`,t.prepend(n)}let a=t.clientWidth,o=t.offsetHeight,s=`S:${a}:${o}`;a&&o&&s!==l&&(l=s,p(s,a,[-2*o,-o,0,o]))},h=()=>{m();let n=e.clientWidth,r=[...t.map(e=>e.offsetTop),e.offsetHeight],i=!M()&&!P?`narrow`:`${n}:${r}`;i!==a&&(a=i,i===`narrow`?f(i,null):p(i,n,r))};N=()=>(h(),o===a),et=h;let g=()=>{clearTimeout(c),c=setTimeout(h,200)};window.ResizeObserver?new ResizeObserver(g).observe(e):window.addEventListener(`resize`,g);let ee=document.documentElement,_=()=>{let e=/(\d+)/.exec(ee.style.backgroundColor||``),t=e?+e[1]:j,n=Math.min(Math.max((j-t)/220,0),1),r=[(1-Qe(.05,.45,n))*19/(255-Math.min(t,j)),Qe(.55,.95,n)*qe/Math.max(t,qe)];i.forEach((e,t)=>{e.style.opacity=r[t].toFixed(3),e.style.visibility=r[t]>0?``:`hidden`})};_(),new MutationObserver(_).observe(ee,{attributes:!0,attributeFilter:[`style`]}),h(),document.fonts&&document.fonts.ready.then(h)}Ke||(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,ot,{once:!0}):ot()),(`requestIdleCallback`in window?e=>requestIdleCallback(e,{timeout:2500}):e=>setTimeout(e,800))(()=>r(async()=>{let{mountSoundUi:e}=await import(`./sound-ui-CQ8q5UHk.js`);return{mountSoundUi:e}},__vite__mapDeps([0,1,2])).then(({mountSoundUi:e})=>e()));var L=!!(window.matchMedia&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches),st=`#1d1b18`,R=`#6b6862`,z={w:1152,h:1437,x0:12.2,x1:12.2,y0:21,y1:7},ct=`font: 400 12px/16.8px 'GFS Neohellenic', serif; letter-spacing: 0.48px; text-transform: uppercase;`,B=document.createElement(`style`);B.textContent=`
  @font-face { font-family: 'GFS Neohellenic'; src: url(/intro/fonts/GFSNeohellenic-Regular.woff2) format('woff2'); font-weight: 400; font-display: block; }
  body { margin: 0; color: ${st}; -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  #a-page { position: relative; overflow-x: clip; }
  #a-page h1, #a-page h2, #a-page p, #a-page ol, #a-page ul { margin: 0; padding: 0; font: inherit; }
  .a-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .a-bar { display: flex; justify-content: center; align-items: center; width: 100%; ${ct} color: ${R}; position: relative; z-index: 2; }
  /* Back (fahmi's reference): "Back" alone in the middle; on hover "to Home" slides in after it from the right, "to" a
     little ahead, and the group stays centred ("Back" moves left by half of it); out the same way backwards, quicker */
  .a-back { position: relative; display: inline-block; color: inherit; text-decoration: none; outline: none; white-space: nowrap;
    padding: 8px calc(var(--a-tw, 0px) / 2 + 6px); margin: -8px 0; transition: color 0.35s ease; }   /* (a still hit box as wide as "Back to Home" centred, round "Back": only the words move, fahmi's flicker) */
  .a-in { position: relative; display: inline-block; transform: translateX(0); transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
  .a-to { position: absolute; left: 100%; top: 0; padding-left: 0.32em; }
  .a-to span { display: inline-block; opacity: 0; transform: translateX(30px);
    transition: opacity 0.3s ease, transform 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
  .a-back:hover, .a-back:focus-visible { color: ${st}; transition: color 0.6s ease; }
  .a-back:hover .a-in, .a-back:focus-visible .a-in { transform: translateX(calc(var(--a-tw, 0px) / -2)); transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
  .a-back:hover .a-to span, .a-back:focus-visible .a-to span { opacity: 1; transform: none;
    transition: opacity 0.35s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
  .a-back:hover .a-to span + span, .a-back:focus-visible .a-to span + span { transition-delay: 0.05s; }
  /* (Dec 3 10:56, fahmi: "we dont have hovering effect so show back to home word directly") touch screens: "Back to Home"
     whole from the start, still */
  @media (hover: none) { .a-to { position: static; } .a-to span, .a-back:hover .a-to span { opacity: 1; transform: none; transition: none; }
    .a-back { padding-inline: 6px; } .a-back:hover .a-in, .a-back:focus-visible .a-in { transform: none; } }

  /* 1 About */
  .a-about { position: relative; overflow: clip; background: #ecebe9; display: flex; flex-direction: column; align-items: center;
    gap: 78px; padding: 20px 24px 115px; box-sizing: border-box; }
  .a-specks { position: absolute; left: 5px; top: 5px; width: 1424.3px; height: 1379.8px; pointer-events: none; user-select: none; }
  .a-specks-light { width: 1294.5px; height: 1323.6px; }
  .a-plaque { --k: 1; position: relative; width: 1004px; height: 670px; flex: none; transform: scale(var(--k)); transform-origin: 50% 0;
    margin-bottom: calc(670px * (var(--k) - 1)); }
  /* the baked plaque: its crop (the reference's object, 12 px round it) inside the design's 1004 x 670 frame */
  .a-stone { position: absolute; left: 10.35%; top: -0.3%; width: 79.2%; height: 98.39%; filter: drop-shadow(1px 6px 9px rgba(29, 27, 24, 0.28)); }
  .a-text { position: absolute; width: 1px !important; height: 1px; overflow: hidden; clip: rect(0 0 0 0); padding: 0 !important; }   /* (the inscription is in the stone: the text for screen readers and search) */
  .a-text-x { position: relative; box-sizing: border-box; width: 644px; margin: 0 auto; padding-top: 252px; display: flex; flex-direction: column; gap: 16px;
    font: 400 20px/22px 'GFS Neohellenic', serif; text-transform: uppercase; text-align: center; color: rgba(236, 234, 230, 0.9); }   /* (the design's white, as Figma draws it on the stone: about #e1dfdb, a little thinner) */
  .a-text p { letter-spacing: 1.3px; text-shadow: 0 -0.7px 0.3px rgba(0,0,0,0.55), 0 1px 0.3px rgba(255,255,255,0.1); }
  .a-text .a-p1 { letter-spacing: 1.3px; text-shadow: 0 -0.5px 0.3px rgba(0,0,0,0.55), 0 1px 0.3px rgba(255,255,255,0.1); }

  /* 2 Experience */
  .a-exp { position: relative; display: flex; flex-direction: column; align-items: center; padding: 96px 16px 179px; }
  /* (Dec 3 23:34, fahmi: the phone's line "as a header ... update it the desktop version") the small EXPERIENCE is for screen
     readers only, as on phones; its line is the head (23:56, fahmi: "make it in two ... 20px size"; phones 24/30) */
  #a-page .a-exp h2 { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  #a-page .a-exp-cap { max-width: 260px; font: 400 20px/26px 'GFS Neohellenic', serif; letter-spacing: 0.2px; color: ${st}; text-align: center; text-wrap: balance; margin-bottom: 40px; }
  .a-line-box { position: relative; width: 456px; }
  .a-line { position: absolute; left: 210.6px; top: 7.4px; overflow: visible; }
  .a-time { list-style: none; display: flex; flex-direction: column; gap: 31px; }
  .a-time li { display: flex; gap: 20px; align-items: flex-start; ${ct} }
  .a-time .a-zig { height: 51px; }
  .a-time .a-tight { margin-top: -10.5px; }
  .a-date { width: 200px; text-align: right; color: ${R}; }
  .a-mark { display: block; position: relative; z-index: 1; width: 15px; height: 15.2px; padding: 1px 1px 0 0; flex: none; }   /* (fahmi, Nov 28: above the line) */
  /* (fahmi, Nov 28: the rosette on the line's middle, 228 px in the 456 px box; phones: the box's middle. Dec 1: "the
     flower area like a place properly provided, not the flower covering the line": no halo over the line any more, the
     line itself has a gap at every rosette from the start (lineGaps() below), and the rosette blooms into it) */
  .a-mark::after { content: ''; position: absolute; left: 0.5px; top: 1px; width: 15px; height: 15.2px; background: url(/about/rosette-mark.svg) no-repeat 0 0 / 15px 15.2px; }
  .a-role { width: 200px; display: flex; flex-direction: column; white-space: nowrap; }
  .a-role b { font-weight: 400; color: ${st}; margin-bottom: -1px; }
  .a-role span { color: ${R}; }

  /* 3 Skills */
  .a-skills { position: relative; overflow: clip; display: flex; flex-direction: column; align-items: center; gap: 52px; padding: 96px 0 217px; }
  /* (Dec 4 01:50, fahmi: Skills "like experience section have header like this") the small SKILLS for screen readers only; its
     line (.a-cap) is the head, above the coin, as Experience's */
  #a-page .a-sk-title { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }   /* (centred like Experience's, fahmi: 96 px below the section's top, 29 px above the row, as there) */
  .a-coin-row { display: flex; align-items: center; gap: 2px; }
  .a-sk { list-style: none; width: 229px; display: flex; flex-direction: column; gap: 34px; }
  .a-sk-l { align-items: flex-end; } .a-sk-r { align-items: flex-start; }
  .a-sk li { font: 400 16px/22px 'GFS Neohellenic', serif; letter-spacing: 1.2px; text-transform: uppercase; white-space: nowrap;
    color: rgba(236, 234, 231, 0.9); opacity: 0.4; transition: opacity 0.35s ease, color 0.35s ease; cursor: default; }
  .a-sk li.on { opacity: 1; color: #fff; }   /* (the chosen craft only: no hover highlight, fahmi) */
  .a-sk-l .i1 { padding-right: 28px; } .a-sk-l .i2 { padding-right: 40px; }
  .a-sk-r .i1 { padding-left: 28px; } .a-sk-r .i2 { padding-left: 40px; }
  .a-coin { position: relative; width: 384px; height: 384px; flex: none; }
  #a-page .a-cap { order: -1; max-width: 260px; font: 400 20px/26px 'GFS Neohellenic', serif; letter-spacing: 0.2px; color: rgba(236, 234, 231, 0.9); text-align: center; text-wrap: balance; margin-bottom: -12px; }
  #a-page :focus-visible { outline: 1.5px solid rgba(29, 27, 24, 0.55); outline-offset: 2px; border-radius: 3px; }

  @media (max-width: 759px) {
    .a-about { gap: 40px; padding: 56px 16px; min-height: 100svh; justify-content: center; }   /* (Dec 3: the plaque on the first screen's middle; Experience below it) */
    .a-about > .a-bar { position: absolute; left: 0; top: 14px; }
    /* (26 Nov, fahmi: the text inside the box) the taller phone plaque (public/about/phone/plaquep: the same stone, its
       plain field longer) with the three paragraphs on its field as HTML, the desktop letters' light carved look,
       sized with the plaque (cqw: the same lines at every phone width, 12 px at 393, 11 at 360) */
    .a-plaque { height: auto; transform: none; margin-bottom: 0; width: 100%; container-type: inline-size; }
    .a-stone { position: relative; left: auto; top: auto; width: 100%; height: auto; aspect-ratio: ${z.w} / ${z.h}; }
    .a-text { position: absolute; left: ${z.x0}%; right: ${z.x1}%; top: ${z.y0}%; bottom: ${z.y1}%; width: auto !important; height: auto; overflow: visible; clip: auto;
      box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: 0.75em; text-transform: uppercase; text-align: center;
      font-family: 'GFS Neohellenic', serif; font-size: 3.36cqw; line-height: 1.25; color: rgba(242, 241, 238, 0.92); }
    .a-text p, .a-text .a-p1 { letter-spacing: 0.033em; text-shadow: 0 -0.6px 0.3px rgba(0,0,0,0.6), 0 0.8px 0.3px rgba(255,255,255,0.1); }
    .a-line-box { width: 100%; max-width: 456px; }
    .a-date, .a-role { width: calc(50% - 28px); }
    .a-role { white-space: normal; }   /* (fahmi: the long roles on two lines in their column, never cut; the line follows: fitLine()) */
    .a-line { left: calc(50% - 17.4px); }
    /* (Dec 3 09:42, fahmi: "make twelve text as a header ... right now too small", "the experience text too") each
       section's head: its small name, then one line in big type (Experience: .a-exp-cap; Skills: the caption, which
       goes with the name onto the sticky stage above the coin, so it stays in view through all twelve) */
    #a-page .a-sk-title { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }   /* (Dec 3 09:56 / 10:56, fahmi: "remove that skill eyebrow", "remove eyebrow experience": for screen readers only) */
    #a-page .a-exp-cap, #a-page .a-cap { display: block; max-width: 320px; font: 400 24px/30px 'GFS Neohellenic', serif; letter-spacing: 0.2px; text-align: center; text-wrap: balance; }
    #a-page .a-exp-cap { color: ${st}; margin-bottom: 40px; }
    #a-page .a-cap { color: rgba(236, 234, 231, 0.9); }
    .a-stage-h { display: flex; flex-direction: column; align-items: center; margin-bottom: 12px; }
    /* (Dec 3 09:24, fahmi: option A, "make sure the scroll experience clear to show that per list") the names no longer
       run over the coin (white caps on its carving read badly). The Skills' row is a track: one screen, then a stretch
       of scroll (--step) per craft, while the coin, the picker under it and the count stay on the screen (.a-stage,
       sticky: made by the script). The picker shows three lines: the craft on the middle, white, the one before and
       after faded; the scroll moves it one craft at a time (each holds on the middle for half its stretch). The two
       lists stay for screen readers. */
    .a-skills { padding: 96px 16px; gap: 40px; --cs: min(240px, 62vw); --step: max(120px, 18svh); --ph: 40px; }
    .a-coin-row { display: block; position: relative; width: 100%; height: calc(100svh + 11 * var(--step)); }
    .a-stage { position: sticky; top: 0; height: 100vh; height: 100svh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; }
    .a-coin { width: var(--cs); height: var(--cs); }
    .a-sk { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .a-pick { width: 100%; }
    .a-pick-win { position: relative; height: calc(3 * var(--ph)); overflow: hidden;
      -webkit-mask-image: linear-gradient(transparent, #000 32%, #000 68%, transparent); mask-image: linear-gradient(transparent, #000 32%, #000 68%, transparent); }
    .a-pick-in { position: absolute; left: 0; right: 0; top: 0; will-change: transform; }
    .a-pick-in span { display: flex; align-items: center; justify-content: center; height: var(--ph); font: 400 16px/22px 'GFS Neohellenic', serif; letter-spacing: 1.2px;
      text-transform: uppercase; white-space: nowrap; color: rgba(236, 234, 231, 0.9); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; transition: color 0.3s ease; }
    .a-pick-in span.on { color: #fff; }
    #a-page .a-pick-n { ${ct} color: rgba(236, 234, 231, 0.5); font-variant-numeric: tabular-nums; }
  }
`,document.head.appendChild(B);var V=document.getElementById(`a-page`),H=V.querySelector(`.a-plaque`),U={metalGrain:0},lt={envDark:.08,envLight:.24,envKey:.22,metalGain:3.3,glintGain:.7,metalGrain:0},W={"Product Design":`coinm`,"Web App Design":`coinc2`,"Mobile App Design":`coina1`,"Website Design":`coinb3`,"Design Systems":`coinc1`,"Brand Identity":`coinc3`,"Pitch Deck Design":`coine2`,"Motion & Interaction":`coin`,"MVP Product":`coina2`,"Design to Code":`coind3`,"Framer Implementation":`coina3`,"Frontend Implementation":`coine3`},ut={follow:!1,key:0,rest:[-.7,.7,.9,3,.35]},G=()=>window.innerWidth<760,K=V.querySelector(`.a-stone`),q=V.querySelector(`.a-coin`),dt=null,ft=new Promise(e=>{dt=e});K.__relief=G()?k({el:K,tune:U,name:`plaquep`,dir:`/about/phone/`,letters:!1}):/[?&]moss=baked\b/.test(location.search)?k({el:K,tune:U,letterMaps:!0,name:`mossplaque`,nName:`plaquen`}):/[?&]moss=(full|rich)\b/.test(location.search)?k({el:K,tune:U,letterMaps:!0,moss:/[?&]moss=rich\b/.test(location.search)?{map:`/about/plaque-moss-rich.webp`,hmap:`/about/plaque-moss-rich-h.webp`}:{map:`/about/plaque-moss.webp`,hmap:`/about/plaque-moss-h.webp`}}):/[?&]moss=off\b/.test(location.search)?k({el:K,tune:U,letterMaps:!0}):k({el:K,tune:U,letterMaps:!0,mossHover:{dir:`/about/`,name:`mossplaque`,grow:`/about/mossplaque-grow.webp`,after:ft},lettersAfter:L?null:ft});var J=!1;function pt(){if(J)return;J=!0;let e=G()?W[Y[0].textContent.trim()]:`coin`;q.__relief=k({el:q,faces:[e,...Object.values(W).filter(t=>t!==e)],base:`coinb`,lazy:!0,letters:!1,wall:[16/255,16/255,16/255],shadowRGB:`0, 0, 0`,tune:lt,torch:ut,...G()?{dir:`/about/phone/`}:{}}),q.__relief.ready.then(()=>{let e=new IntersectionObserver(t=>{t.some(e=>e.isIntersecting)&&(e.disconnect(),q.__relief.prefetchAll())},G()?{rootMargin:`0px 0px 200% 0px`}:{});e.observe(q)}).catch(()=>{}),G()&&q.__relief.ready.then(()=>{gt&&gt!==e&&q.__relief.show(gt)}).catch(()=>{})}var mt=[K.__relief];function ht(){let e=window.innerWidth<760?1:.8*Math.min(1,(document.documentElement.clientWidth-48)/1004);H.style.setProperty(`--k`,e.toFixed(4))}ht(),window.addEventListener(`resize`,ht);var Y=[...V.querySelectorAll(`.a-sk li`)];for(let e of Y)e.tabIndex=-1;var X=G()?(()=>{let e=document.createElement(`div`);e.className=`a-stage`,q.before(e),e.appendChild(q);let t=document.createElement(`div`);t.className=`a-stage-h`,t.append(V.querySelector(`.a-sk-title`),V.querySelector(`.a-cap`)),e.prepend(t);let n=document.createElement(`div`);n.className=`a-pick`,n.setAttribute(`aria-hidden`,`true`);let r=document.createElement(`div`);r.className=`a-pick-win`;let i=document.createElement(`div`);i.className=`a-pick-in`;let a=Y.map((e,t)=>{let n=document.createElement(`span`);return n.textContent=e.textContent.trim(),t||(n.className=`on`),n.addEventListener(`click`,()=>kt(e)),n});i.append(...a),r.appendChild(i),n.appendChild(r);let o=document.createElement(`p`);return o.className=`a-pick-n`,o.setAttribute(`aria-hidden`,`true`),o.textContent=`01 / ${Y.length}`,e.append(n,o),{stage:e,pick:n,n:o,items:a,inner:i,row:V.querySelector(`.a-coin-row`)}})():null;for(let e of Y){let t=W[e.textContent.trim()];t&&((G()?e===Y[0]:t===`coin`)&&e.classList.add(`on`),e.style.cursor=`pointer`,e.addEventListener(`click`,()=>{if(G())kt(e);else{for(let t of Y)t.classList.toggle(`on`,t===e);pt(),q.__relief.show(t)}}),e.addEventListener(`pointerenter`,()=>{q.__relief&&q.__relief.prefetch(t)}))}var Z=G()?Y[0]:null,gt=Z?W[Z.textContent.trim()]:null,_t=0,vt=()=>{let e=Y.length-1,t=Math.max(1,(X.row.offsetHeight-X.stage.offsetHeight)/e);return{step:t,f:Math.min(Math.max(-X.row.getBoundingClientRect().top/t,0),e)}},yt=420,bt=e=>1-(1-e)**4,xt=0,Q=0,St=0,Ct=0,wt=0;function Tt(e){let t=X.items[0].offsetHeight||40;X.inner.style.transform=`translateY(${((1-e)*t).toFixed(2)}px)`,X.items.forEach((t,n)=>{t.style.opacity=Math.max(0,1-Math.abs(n-e)*.5).toFixed(3)})}function Et(e){let t=Math.min(Math.max((e-Ct)/yt,0),1);xt=Q+(St-Q)*bt(t),Tt(xt),wt=t<1?requestAnimationFrame(Et):0}function Dt(e,t){(e!==St||!wt&&xt!==e)&&(St=e,t||L?(wt&&cancelAnimationFrame(wt),wt=0,xt=Q=e,Tt(e)):(Q=xt,Ct=performance.now(),wt||=requestAnimationFrame(Et)))}X&&Tt(0);function Ot(){if(_t=0,!X)return;let e=tn.getBoundingClientRect();if(e.bottom<0||e.top>window.innerHeight)return;let t=Math.round(vt().f),n=document.documentElement.classList.contains(`a-wait`);if(Dt(t,n),X.n.textContent=`${String(t+1).padStart(2,`0`)} / ${Y.length}`,n)return;let r=Y[t];if(r&&r!==Z){Z=r,gt=W[r.textContent.trim()];for(let e of Y)e.classList.toggle(`on`,e===r);X.items.forEach((e,n)=>e.classList.toggle(`on`,n===t)),pt(),q.__relief.show(gt)}}function kt(e){if(!X)return;let t=Y.indexOf(e),{step:n}=vt();window.scrollTo({top:window.scrollY+X.row.getBoundingClientRect().top+t*n,behavior:L?`auto`:`smooth`})}window.addEventListener(`scroll`,()=>{_t||=requestAnimationFrame(Ot)},{passive:!0});var At=.8,jt=d,Mt=g,Nt=h,Pt=m,Ft=[...V.querySelectorAll(`.a-time li:not(.a-zig)`)],It=G()?V.querySelector(`.a-text`):K,Lt=[V.querySelector(`.a-about .a-bar`),It,V.querySelector(`.a-exp h2`),V.querySelector(`.a-exp-cap`),...Ft,V.querySelector(`.a-sk-title`),...V.querySelectorAll(`.a-sk`),V.querySelector(`.a-pick`),V.querySelector(`.a-pick-n`),V.querySelector(`.a-cap`)].filter(Boolean),Rt=e=>{let t=e.getBoundingClientRect();return t.bottom>0&&t.top<window.innerHeight},zt=V.querySelector(`.a-line-box`),$=V.querySelector(`.a-line path`),Bt=$.getTotalLength();$.style.strokeDasharray=`${Bt} ${Bt}`;var Vt=V.querySelector(`.a-line`),Ht=Ft[Ft.length-1].querySelector(`.a-mark`),Ut=$.getAttribute(`d`),Wt=``;function Gt(){let e=G()?Math.max(0,Ht.getBoundingClientRect().top-zt.getBoundingClientRect().top-373.67):0,t=e.toFixed(1);if(t===Wt)return;Wt=t;let n=380.7+e;$.setAttribute(`d`,e?Ut.replace(/V380\.1(?=[^V]*$)/,`V`+(380.1+e).toFixed(2)):Ut),Vt.setAttribute(`height`,n.toFixed(2)),Vt.setAttribute(`viewBox`,`0 0 39.29 ${n.toFixed(2)}`),Bt=$.getTotalLength(),$.style.strokeDasharray=`${Bt} ${Bt}`}G()&&(Gt(),document.fonts&&document.fonts.ready.then(()=>{Gt(),Qt()})),window.addEventListener(`resize`,()=>{(G()||Wt&&Wt!==`0.0`)&&Gt()});var Kt=`http://www.w3.org/2000/svg`,qt=Ft.map(e=>e.querySelector(`.a-mark`)),Jt=9,Yt=document.createElementNS(Kt,`mask`);Yt.id=`a-line-gaps`,Yt.setAttribute(`maskUnits`,`userSpaceOnUse`),Vt.prepend(Yt),$.setAttribute(`mask`,`url(#a-line-gaps)`);var Xt=``;function Zt(){let e=Vt.getBoundingClientRect(),t=e.width/39.29||1,n=parseFloat(Vt.getAttribute(`height`))||380.7,r=qt.map(n=>{let r=n.getBoundingClientRect();return[(r.left-e.left)/t+8,(r.top-e.top)/t+8.6]}),i=r.map(([e,t])=>`${e.toFixed(1)},${t.toFixed(1)}`).join(` `)+` `+n;if(i===Xt)return;Xt=i;let a=(e,t,n,r,i)=>{let a=document.createElementNS(Kt,`rect`);return a.setAttribute(`x`,e),a.setAttribute(`y`,t),a.setAttribute(`width`,n),a.setAttribute(`height`,r),a.setAttribute(`fill`,i),a};Yt.setAttribute(`x`,-40),Yt.setAttribute(`y`,-40),Yt.setAttribute(`width`,120),Yt.setAttribute(`height`,(n+80).toFixed(2)),Yt.replaceChildren(a(-40,-40,120,(n+80).toFixed(2),`#fff`),...r.map(([e,t])=>a((e-6).toFixed(2),(t-Jt).toFixed(2),12,18.5,`#000`)))}function Qt(){if(Zt(),L){$.style.strokeDashoffset=`0`;return}let e=zt.getBoundingClientRect(),t=Math.min(Math.max((window.innerHeight*.7-e.top)/e.height,0),1);if($.style.strokeDashoffset=(Bt*(1-t)).toFixed(1),!Cn||wn)return;let n=e.top+t*e.height;for(let e of Ft)Pt(e,e.getBoundingClientRect().top+8<=n?1:-1)}var $t=V.querySelector(`.a-exp`),en=V.querySelector(`.a-time`),tn=V.querySelector(`.a-skills`),nn=[V.querySelector(`.a-sk-title`),...V.querySelectorAll(`.a-sk`),V.querySelector(`.a-pick`),V.querySelector(`.a-pick-n`),V.querySelector(`.a-cap`)].filter(Boolean),rn=[236,235,233],an=[16,16,16],on=.45,sn=1.6,cn=.6,ln=e=>e*e*(3-2*e),un=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,dn=()=>un(Math.min(Math.max((.55-tn.getBoundingClientRect().top/window.innerHeight)/.25,0),1)),fn=e=>!L&&nn.includes(e),pn=.35,mn=``,hn=+!!L,gn=hn,_n=0,vn=0;q.style.opacity=String(hn);function yn(e){let t=Math.min((e-vn)/1e3,.05);vn=e,hn=gn>hn?Math.min(gn,hn+t/sn):Math.max(gn,hn-t/cn),xn(dn()),_n=hn===gn?0:requestAnimationFrame(yn)}var bn=e=>Math.min(Math.max((e-.35)/.2,0),1);function xn(e){q.style.opacity=(ln(hn)*bn(e)).toFixed(3)}function Sn(){let e=dn(),t=rn.map((t,n)=>Math.round(t+(an[n]-t)*e)).join(`,`);t!==mn&&(mn=t,document.documentElement.style.backgroundColor=`rgb(${t})`,en.style.setProperty(`--a-bg`,`rgb(${t})`)),$t.style.opacity=(1-ln(Math.min(Math.max((e-.08)/.42,0),1))).toFixed(3);let n=bn(e).toFixed(3);for(let e of nn)e.style.opacity=n;if(xn(e),L||!Cn||wn)return;if(e>=on)for(let e of nn)Rt(e)&&Pt(e,1);else if(e<pn)for(let e of nn)Pt(e,-1);let r=e>=on?1:e<pn?0:gn;r!==gn&&(gn=r,_n||=(vn=performance.now(),requestAnimationFrame(yn)))}window.addEventListener(`scroll`,Sn,{passive:!0}),window.addEventListener(`resize`,Sn);var Cn=!1,wn=!1,Tn=null,En=e=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(e,50)))),Dn=()=>{En(dt);let e=K.__relief;G()||L?pt():e.lettered.catch(()=>{}).then(pt),Ot()},On=0;function kn(){for(let e of Lt)e.__shown=!1,e.__relief?e.__relief.appear(0):Mt(e,jt);let e=K.__relief;e.rise&&e.rise(0),document.documentElement.classList.remove(`a-wait`),Cn=!0;for(let e of Lt)!Ft.includes(e)&&e!==It&&Rt(e)&&!fn(e)&&Nt(e,1,()=>{},1);let t=++On,n=()=>e.lettered.catch(()=>{}).then(()=>{!wn&&t===On&&Nt(K,1,()=>{},.8)});at(),e.play?e.play(1,At,()=>{G()?Nt(It,1,()=>{},1):n()}):Nt(It),Tn||=new IntersectionObserver(e=>{for(let t of e)!t.isIntersecting||t.target.__shown||t.target.__rv||wn||fn(t.target)||Nt(t.target)},{threshold:.2});for(let e of Lt)!Ft.includes(e)&&e!==It&&Tn.observe(e);Qt(),Sn(),requestAnimationFrame(()=>setTimeout(Dn,0))}window.addEventListener(`scroll`,Qt,{passive:!0}),window.addEventListener(`resize`,Qt);var An=()=>jn.style.setProperty(`--a-tw`,V.querySelector(`.a-to`).offsetWidth+`px`),jn=V.querySelector(`.a-back`);An(),document.fonts&&document.fonts.ready.then(An),jn.addEventListener(`click`,e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();let t=!1;try{t=!!document.referrer&&new URL(document.referrer).origin===location.origin}catch{}let n=()=>{t&&history.length>1?history.back():location.href=jn.href};if(L){n();return}wn=!0;let r=Lt.filter(e=>Rt(e)&&e.__shown!==!1);if(!r.length){n();return}let i=K.__relief,a=r.includes(K)&&i.play,o=r.length+ +!!a,s=()=>{--o===0&&n()};for(let e of r)Nt(e,-1,s,e===K?.6:.8);a&&setTimeout(()=>i.play(-1,.8,()=>{},s),300)});var Mn=document.fonts?document.fonts.load(`20px 'GFS Neohellenic'`).catch(()=>{}):null,Nn=Promise.race([mt[0]?mt[0].ready.catch(()=>{}):null,new Promise(e=>setTimeout(e,1200))]);L?(document.documentElement.classList.remove(`a-wait`),Qt(),Sn(),requestAnimationFrame(()=>setTimeout(Dn,0))):Promise.all([Mn,Nn]).then(nt).then(()=>requestAnimationFrame(kn)),window.addEventListener(`pageshow`,e=>{if(e.persisted){if(wn=!1,L){document.documentElement.classList.remove(`a-wait`);for(let e of Lt)e.__relief?e.__relief.appear(1):Mt(e,``)}else{for(let e of Lt)e.__rv&&e.__rv.stop();kn()}}});{let e=document.createElement(`div`);e.className=`a-cta`,e.style.backgroundColor=`rgb(${an.join(`, `)})`,V.after(e);let t=!1,n=null,i=()=>{t||(t=!0,removeEventListener(`scroll`,a),n&&n.disconnect(),r(async()=>{let{createProjectCta:e,loadCtaWall:t}=await import(`./project-cta-S5wwt5km.js`);return{createProjectCta:e,loadCtaWall:t}},__vite__mapDeps([3,4,2])).then(({createProjectCta:t,loadCtaWall:n})=>n(t({parent:e}))))},a=()=>{window.scrollY>window.innerHeight*.5&&i()};addEventListener(`scroll`,a,{passive:!0}),n=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&i()},{rootMargin:`0px 0px 100% 0px`}),n.observe(e)}