const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/sound-ui-DJCc1NK7.js","assets/sound-BPcGxW3U.js","assets/hero-core-B8AhfOQ0.js"])))=>i.map(i=>d[i]);
import{$ as e,A as t,B as n,D as r,E as i,F as a,G as o,H as s,I as c,J as l,L as ee,M as u,N as d,O as f,P as te,Q as p,U as m,V as ne,W as re,_ as ie,a as ae,et as h,f as oe,g as se,h as ce,k as le,q as ue,r as de,w as fe,x as g}from"./hero-core-B8AhfOQ0.js";var pe=.42,me=.6,he=.13,ge={brushFull:.31*pe*me,brushZero:.52*pe*me,trailLength:.83*pe*me,spread:.35,rise:.13,fall:.99,hold:4,step:.008,edge:.3,breakup:.3,torchHeight:.15,torchLag:16,torchFar:.62*pe,torchFade:.25,torchFadeOut:1.6,stoneGain:0,metalGain:3.3*he,rough:.42,glint:.16,glintGain:2.8,envDark:.08*he,envLight:.24*he,envKey:.22*he,pewter:.78},_=6*Math.PI/180,_e=16,ve={w:9,z:.38},ye=new re(-1.6,1.6,1.4),be=12,xe=[.95,.945,.935],Se=+!!/[?&]moss=(full|rich)\b/.test(location.search),Ce=[1,.6,1.2,6],we=`    #define plasterB plaster
    #define normalMapB normalMap
    #define shapeNormalB shapeNormal
    #define plaster2 plaster
    #define normalMap2 normalMap
    #define shapeNormal2 shapeNormal
    #define maskB mask
    #define mask2 mask
`,v=we+`    uniform sampler2D mossMap, mossH;
    uniform float mossLife;              // its growth: 0 none (the plaque exactly as without it) .. 1 all
    uniform vec2 mossTex;                // one texel of its maps
    uniform vec4 mossLook;               // albedo gain, ambient, light gain, bump
`,Te=1.34,Ee={core:140,edge:220,rag:45,grow:.9,hold:.35,dry:.7,END:Te,res:256},De=we+`    uniform sampler2D plasterM, normalM, shapeM, growMap, lifeTex;
    float hvN = 0.0, hvM = 0.0;          // (the moss here: its normal's share, its share out of the metal)
`,Oe=`      {
        vec2 lf = texture2D(lifeTex, muv).rg;
        float hp = lf.r * ${Te.toFixed(2)}, dry = lf.g;
        if (hp > 0.0) {
          vec3 gw = texture2D(growMap, muv).rgb;
          float r8 = gw.r * 255.0, g8 = gw.g * 255.0, cov = gw.b;
          float tm = r8 < 254.5 ? r8 / 254.0 * ${Te.toFixed(2)} : 9.0, tf = g8 < 254.5 ? g8 / 254.0 * ${Te.toFixed(2)} : 9.0;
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
`,ke=`      if (mossLife > 0.0) {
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
`;function Ae(e,t=!0,n=!1){let r=e,i=(e,t,n=!1)=>{let i=r.split(e).length-1;if(n?i<1:i!==1)throw Error(`plaque: `+i+`x `+e.slice(0,60));r=n?r.split(e).join(t):r.replace(e,t)};return i(`    uniform float hoverOn;
`,`    uniform float hoverOn;
    uniform sampler2D plasterN, normalMapN, shapeNormalN, inkMap;
    uniform vec3 viewObj;                // the view direction in the plaque's frame
    uniform vec2 objPx;                  // the plaque's size (CSS px): the blotches' size
    uniform float letters;               // the inscription coming in: 0 none .. 1 all (>= 1: all, no noise)
    uniform float fillGain;
    uniform vec3 wallCol;                // the page's background here: the object rises out of it
    uniform float baseMode;              // 1: the face rises out of a base (the coin's blank disc: plasterB, normalMapB, shapeNormalB), not the wall
${n?n===`hover`?De:v:`    uniform sampler2D plasterB, normalMapB, shapeNormalB;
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
`),i(`      gl_FragColor = vec4(c, 1.0);`,`${n===!0?ke:``}      float ink = ${t?`texture2D(inkMap, muv).r * lt`:`0.0`};          // the letters' fill, worn a little by the stone's grain
      ink *= smoothstep(0.02, 0.35, pl.r + 0.08);
      c = mix(c, vec3(${xe.map(e=>e.toFixed(3)).join(`, `)}) * (0.86 + 0.22 * ndl), ink * 0.96);
      if (baseMode < 0.5) c = mix(wallCol, c, vRise);   // (still the wall where the front has not come)
      float ea = clamp((pl.a - 0.5) / max(fwidth(pl.a) * 1.2, 1e-4) + 0.5, 0.0, 1.0);   // (the outline: one screen pixel wide, smooth)
      gl_FragColor = vec4(c * ea, ea);`),n===`hover`&&(i(`      if (pl.a < 0.02) discard;
`,`      if (pl.a < 0.02) discard;
`+Oe),i(`mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt)`,`mix(mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt), texture2D(normalM, muv), hvN)`,!0),i(`mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt)`,`mix(mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt), texture2D(shapeM, muv), hvN)`,!0),i(`float k = auxAt(muv, 0.0).b;`,`float k = auxAt(muv, 0.0).b * (1.0 - hvM);`)),r}var y=`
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
`,je=`
  uniform sampler2D mask, maskB;         // (the aux maps: r height) the face's, its base's
  uniform sampler2D mask2;
  uniform float heightMin, heightScale, hbMin, hbScale, baseMode, h2Min, h2Scale, wA, wB;
  varying vec2 vUv;
  varying float vRise;
  ${y}
  void main() {
    vUv = uv; vRise = riseAt(uv);
    float hb = baseMode > 0.5 ? hbMin + texture2D(maskB, uv).r * hbScale : 0.0;
    float hA = heightMin + texture2D(mask, uv).r * heightScale;
    float mm = 1.0 - smoothstep(0.86, 0.872, length(uv - 0.5) * 2.0);   // (the rim: the shared blank's)
    float z = baseMode > 0.5 ? hb + (hA - hb) * wA * mm + (h2Min + texture2D(mask2, uv).r * h2Scale - hb) * wB * mm : hA * vRise;
    vec3 p = position + vec3(0.0, 0.0, z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,Me=`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,Ne=`
  uniform sampler2D plaster; uniform float shade; uniform vec3 wallCol;
  varying vec2 vUv;
  ${y.replace(`uniform float rise;`,`uniform float rise; // (the slab: 1 when it has a base)`)}
  void main() { float a = texture2D(plaster, vUv).a; float ea = clamp((a - 0.5) / max(fwidth(a) * 1.2, 1e-4) + 0.5, 0.0, 1.0); if (ea < 0.004) discard;
    gl_FragColor = vec4(mix(wallCol, vec3(0.055, 0.054, 0.052) * shade, riseAt(vUv)) * ea, ea); }`,Pe=`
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
  }`,Fe=`
  varying float vA; varying float vTone;
  void main() { vec2 q = gl_PointCoord - 0.5; float k = smoothstep(0.5, 0.15, length(q)) * vA; if (k <= 0.003) discard;
    gl_FragColor = vec4(vec3(vTone) * k, k); }`;function b({el:e,dir:l=`/about/`,name:p=`plaque`,faces:h=[p],letters:ue=!0,letterMaps:pe=!0,wall:me=[.925,.922,.914],shadowRGB:he=`29, 27, 24`,tune:xe={},base:we=null,torch:v=null,lazy:Te=!1,mapDir:De=l,moss:Oe=null,nName:ke=null,mossHover:y=null}){let b={...ge,...xe},x=!de&&!!(window.matchMedia&&window.matchMedia(`(hover: hover) and (pointer: fine)`).matches),S=document.createElement(`canvas`);S.setAttribute(`aria-hidden`,`true`),S.style.cssText=`position:absolute;left:${-.14*100}%;top:${-.14*100}%;width:128%;height:128%;display:block;pointer-events:none`,e.appendChild(S);let C=null,w=!1,T=null,E=null,D=null,O=1,k=1,Ie=!0,A={value:1},Le={value:new m(1,1)},j={value:new re(...me)},M={value:null},N=new n,P=new u(_e,1,.1,100),F=e=>({value:e});try{C=new ce({canvas:S,alpha:!0,premultipliedAlpha:!0,antialias:!0,preserveDrawingBuffer:ae}),C.setClearColor(0,0),C.outputColorSpace=f}catch{w=!0}let I=e=>fetch(e).then(e=>{if(!e.ok)throw Error(e.status);return e.blob()}).then(e=>createImageBitmap(e,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`})).then(e=>{let t=new s(e);return t.flipY=!1,t.colorSpace=``,t.anisotropy=C.capabilities.getMaxAnisotropy(),t.generateMipmaps=!0,t.minFilter=r,t.needsUpdate=!0,t}),Re=()=>{let e=new g(new Uint8Array([0,0,0,255]),1,1);return e.needsUpdate=!0,e},L=()=>{let e=new g(new Uint8Array([0,0,0,0]),1,1);return e.needsUpdate=!0,e},ze=e=>ue&&!pe?Promise.all([fetch(l+e+`.json`).then(e=>e.json()),...[`n`,`n-normal`,`n-shape`,`-aux`].map(t=>I(De+e+t+`.webp`))]).then(([e,t,n,r,i])=>(t.premultiplyAlpha=!1,{meta:e,pl:t,nm:n,sh:r,aux:i,ink:Re(),plN:t,nmN:n,shN:r})):Promise.all([fetch(l+e+`.json`).then(e=>e.json()),...[``,`-normal`,`-shape`,`-aux`].map(t=>I(l+e+t+`.webp`)),...ue?[I(l+e+`-ink.webp`),...[``,`-normal`,`-shape`].map(t=>I(l+(ke||e+`n`)+t+`.webp`))]:[]]).then(([e,t,n,r,i,a,o,s,c])=>(t.premultiplyAlpha=!1,o&&(o.premultiplyAlpha=!1),{meta:e,pl:t,nm:n,sh:r,aux:i,ink:a||Re(),plN:o||t,nmN:s||n,shN:c||r})),R=null,z=0,Be=null,Ve=Te?[h[0]]:h;T=w?Promise.reject(Error(`no WebGL`)):Promise.all([...Ve,...we?[we]:[]].map(ze)).then(e=>{let t=we?e.pop():null;R=h.map((t,n)=>e[n]||null);let{meta:n,pl:r,nm:i,sh:a,aux:s,ink:c,plN:l,nmN:ee,shN:u}=e[0];O=2*n.height/n.width,Le.value.set(2/O,1);let f=n.frameW/n.panelW;D=new fe,N.add(D);let p=new ne({vertexShader:je,fragmentShader:Ae(oe,ue,y?`hover`:!!Oe),defines:{FH:O.toFixed(6)},transparent:!0,premultipliedAlpha:!0,depthTest:!0,depthWrite:!0,uniforms:{plaster:F(r),normalMap:F(i),shapeNormal:F(a),heightMap:F(s),foldMap:F(s),mask:F(s),trail:F(null),inkMap:F(c),plasterN:F(l),normalMapN:F(ee),shapeNormalN:F(u),view:F(new m(1,1)),fit:F(new o(0,0,1,1)),core:F(new o(0,0,1,1)),zoom:F(1),introA:F(null),introB:F(null),introMix:F(0),introOn:F(0),heightMin:F(n.heightMin*f),heightScale:F(n.heightScale*f),torch:F(new o(ye.x,ye.y,ye.z,1)),torchColor:F(new re(1,1,1)),torchFar:F(12),stoneGain:F(b.stoneGain),metalGain:F(b.metalGain),rough:F(b.rough),glint:F(b.glint),glintGain:F(b.glintGain),envDark:F(b.envDark),envLight:F(b.envLight),envKey:F(b.envKey),edge:F(b.edge),breakup:F(b.breakup),pewter:F(b.pewter),metalGrain:F(b.metalGrain??0),fillGain:F(b.fillGain??0),wallCol:j,baseMode:F(+!!t),key2:F(new o(-.5,.6,.65,v?v.key:0)),plasterB:F(t?t.pl:r),normalMapB:F(t?t.nm:i),shapeNormalB:F(t?t.sh:a),maskB:F(t?t.aux:s),hbMin:F(t?t.meta.heightMin*f:0),hbScale:F(t?t.meta.heightScale*f:0),plaster2:F(r),normalMap2:F(i),shapeNormal2:F(a),mask2:F(s),h2Min:F(0),h2Scale:F(0),wA:F(1),wB:F(0),mode:F(0),hoverOn:F(0),viewObj:F(new re(0,0,1)),objPx:F(new m(1,1)),letters:F(k),rise:A,riseAsp:Le,...y?{plasterM:F(L()),normalM:F(L()),shapeM:F(L()),growMap:F(L()),lifeTex:F(V.tex)}:{},...Oe?{mossMap:F(L()),mossH:F(L()),mossLife:F(Se),mossTex:F(new m(1,1)),mossLook:F(new o(...Ce))}:{}}}),ae=Math.round(512*O/2);E=new le(new d(2,O,512,ae),p),E.renderOrder=1,D.add(E);let ce=new d(2,O,1,1);for(let e=1;e<=be;e++){let r=new le(ce,new ne({vertexShader:Me,fragmentShader:Ne,transparent:!0,premultipliedAlpha:!0,extensions:{derivatives:!0},uniforms:{plaster:M,shade:F(1-.45*e/be),rise:t?F(1):A,riseAsp:Le,wallCol:j}}));r.position.z=-.05*e/be+n.heightMin*f,r.renderOrder=-e,D.add(r)}M.value=r,t&&(E.material.uniforms.plaster2.value=r);let de=4200,g=n,pe=Uint8Array.from(atob(g.mask),e=>e.charCodeAt(0)),me=(e,t)=>{let n=Math.floor(e*g.maskW),r=Math.floor((1-t)*g.maskH)*g.maskW+n;return pe[r>>3]>>7-(r&7)&1},he=new Float32Array(de*4),ge=0;for(let e=0;ge<de&&e<de*8;e++){let e=Math.random(),t=Math.random();me(e,t)&&(he.set([e,t,Math.random(),Math.random()],ge*4),ge++)}let _=new ie;_.setAttribute(`seed`,new se(he.subarray(0,ge*4),4)),_.setAttribute(`position`,new se(new Float32Array(ge*3),3)),Be=new te(_,new ne({vertexShader:Pe,fragmentShader:Fe,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{mask:F(s),maskB:p.uniforms.maskB,hbMin:p.uniforms.hbMin,hbScale:p.uniforms.hbScale,baseMode:p.uniforms.baseMode,heightMin:p.uniforms.heightMin,heightScale:p.uniforms.heightScale,dustT:F(1e3),outDur:F(.5),rise0:F(1),dpr:F(1),fh:F(O),riseAsp:Le}})),Be.frustumCulled=!1,Be.renderOrder=5;let _e=()=>new Promise(e=>requestAnimationFrame(e));return[...e.filter(Boolean),...t?[t]:[]].flatMap(e=>[e.pl,e.nm,e.sh,e.aux,e.ink,e.plN,e.nmN,e.shN]).filter((e,t,n)=>n.indexOf(e)===t).reduce((e,t)=>e.then(_e).then(()=>C.initTexture(t)),Promise.resolve()).then(_e).then(()=>C.compileAsync?C.compileAsync(N,P):C.compile(N,P)).then(_e).then(()=>{for(let e=R.length-1;e>=0;e--)R[e]&&(et(e),t&&($e(`2`,R[e]),E.material.uniforms.wB.value=.5,K(),E.material.uniforms.wB.value=0),K())}).then(_e).then(()=>{K()})}),T.catch(e=>{w=!0,console.warn(`plaque:`,e)});let B=Ee,V=(()=>{let e=y?B.res:1,t=y?Math.round(B.res*.8286):1,n=new g(new Uint8Array(e*t*4),e,t,c);n.magFilter=n.minFilter=i,n.generateMipmaps=!1,n.needsUpdate=!0;let r=new Float32Array(e*t);for(let n=0;n<t;n++)for(let i=0;i<e;i++){let a=i/e,o=n/t*.83;r[n*e+i]=1+.25*(.55*Math.sin(6.283*(1.3*a+.4*o)+1.1)+.45*Math.sin(6.283*(-.7*a+1.2*o)+2.3)*Math.cos(5.6547*a+.6))}let a=new Float32Array(e*t),o=7;for(let e=0;e<a.length;e++)o=o*16807%2147483647,a[e]=o/2147483647*2-1;for(let n=0;n<3;n++){let n=new Float32Array(e*t);for(let r=0;r<t;r++)for(let i=0;i<e;i++){let o=0,s=0;for(let n=-2;n<=2;n++)for(let c=-2;c<=2;c++){let l=i+c,ee=r+n;l<0||ee<0||l>=e||ee>=t||(o+=a[ee*e+l],s++)}n[r*e+i]=o/s}a=n}let s=1e-6;for(let e=0;e<a.length;e++)s=Math.max(s,Math.abs(a[e]));for(let e=0;e<a.length;e++)a[e]/=s;return{fw:e,fh:t,tex:n,nk:r,nr:a,u:new Float32Array(e*t),idle:new Float32Array(e*t),dry:new Float32Array(e*t),on:!1,uv:null,raf:0,last:0,ready:!1,alive:!1}})();y&&x&&window.innerWidth>=1024&&T.then(()=>new Promise(e=>(window.requestIdleCallback||(e=>setTimeout(e,300)))(e,{timeout:3e3}))).then(()=>Promise.all([...[``,`-normal`,`-shape`].map(e=>I(y.dir+y.name+e+`.webp`)),I(y.grow)])).then(([e,n,r,i])=>{e.premultiplyAlpha=!1;for(let e of[i])e.generateMipmaps=!1,e.minFilter=e.magFilter=t;let a=E.material.uniforms;a.plasterM.value=e,a.normalM.value=n,a.shapeM.value=r,a.growMap.value=i;let o=()=>new Promise(e=>requestAnimationFrame(e));return[e,n,r,i].reduce((e,t)=>e.then(o).then(()=>C.initTexture(t)),Promise.resolve())}).then(()=>{y&&E&&(V.ready=!0,ae&&(window.__mossHover=V))}).catch(e=>console.warn(`moss:`,e));let He=new ee,Ue=new m,We=null;function H(e){if(!V.ready||!E)return;let t=S.getBoundingClientRect();Ue.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height*2-1)),He.setFromCamera(Ue,P);let n=He.intersectObject(E,!1)[0],r=n&&n.uv?n.uv:null;if(r&&We){let e=We,t=Math.floor(r.x*e.w),n=Math.floor((1-r.y)*e.h)*e.w+t;e.bits[n>>3]>>7-(n&7)&1||(r=null)}V.uv=r?{x:r.x,y:r.y}:null,V.on=!!r,U()}function Ge(t){V.raf=0;let n=Math.min(.05,Math.max(.001,(t-(V.last||t))/1e3));V.last=t;let{fw:r,fh:i,u:a,idle:o,dry:s,nk:c,nr:l}=V,ee=V.tex.image.data,u=e.getBoundingClientRect(),d=Math.max(1,u.width),f=Math.max(1,u.height),te=!1,p=V.uv?V.uv.x*r:-1e9,m=V.uv?V.uv.y*i:-1e9,ne=d/r,re=f/i;for(let e=0;e<i;e++){let t=(e+.5-m)*re,i=t*t;for(let t=0;t<r;t++){let u=e*r+t,d=0,f=B.edge*c[u];if(V.on&&i<(f+B.rag)*(f+B.rag)){let e=(t+.5-p)*ne,n=Math.sqrt(e*e+i)+B.rag*l[u],r=B.core*c[u];if(n<f){let e=Math.min(1,Math.max(0,(n-r)/(f-r)));d=1-e*e*(3-2*e)}}d>0&&a[u]<d?(a[u]=Math.min(d,a[u]+n/B.grow),o[u]=0,s[u]=Math.max(0,s[u]-n/B.dry)):a[u]>d?(o[u]+=n,o[u]>B.hold&&(a[u]=Math.max(d,a[u]-n/B.dry),s[u]=Math.min(1,s[u]+n/B.dry))):d>0&&(o[u]=0),a[u]<=0&&(a[u]=0,s[u]=0);let m=1-(1-a[u])**2.2;ee[u*4]=Math.round(m*255),ee[u*4+1]=Math.round(s[u]*255),a[u]>0&&(te=!0)}}V.alive=te,V.tex.needsUpdate=!0,K(),te||V.on?V.raf=requestAnimationFrame(Ge):V.last=0}function U(){!V.raf&&(V.on||V.alive)&&(V.raf=requestAnimationFrame(Ge))}y&&x&&(window.addEventListener(`pointermove`,H,{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||(V.on=!1,V.uv=null,U())}),window.addEventListener(`blur`,()=>{V.on=!1,V.uv=null,U()}),T.then(()=>{let e=R&&R[0]&&R[0].meta;e&&(We={w:e.maskW,h:e.maskH,bits:Uint8Array.from(atob(e.mask),e=>e.charCodeAt(0))})}).catch(()=>{})),Oe&&x&&T.then(()=>Promise.all([I(Oe.map),I(Oe.hmap)])).then(([e,t])=>{e.premultiplyAlpha=!1;let n=E.material.uniforms;n.mossMap.value=e,n.mossH.value=t,n.mossTex.value.set(1/e.image.width,1/e.image.height),C.initTexture(e),C.initTexture(t),K()}).catch(e=>console.warn(`moss:`,e));let W=new a,G=new re;function Ke(){Ie=!1;let t=e.getBoundingClientRect(),n=Math.min(window.devicePixelRatio||1,2),r=t.width*1.28,i=t.height*1.28;C.setPixelRatio(n),C.setSize(Math.max(1,Math.round(r)),Math.max(1,Math.round(i)),!1),Be&&(Be.material.uniforms.dpr.value=n),P.aspect=r/i;let a=O*1.28;P.position.set(0,0,a/2/Math.tan(_e*Math.PI/360)),P.lookAt(0,0,0),P.updateProjectionMatrix(),E.material.uniforms.objPx.value.set(t.width,t.height)}function K(){if(!E||w)return;Ie&&Ke(),W.copy(D.quaternion).invert();let e=E.material.uniforms;v?(G.set(Y.x,Y.y,Y.z).applyQuaternion(W),e.torch.value.set(G.x,G.y,G.z,Y.w),e.torchFar.value=Y.far,G.set(-.5,.6,.65).applyQuaternion(W),e.key2.value.set(G.x,G.y,G.z,v.key)):(G.copy(ye).applyQuaternion(W),e.torch.value.set(G.x,G.y,G.z,1)),G.set(0,0,1).applyQuaternion(W),e.viewObj.value.copy(G),e.letters.value=k,C.render(N,P)}let q={x:0,y:0,vx:0,vy:0,tx:0,ty:0},J=v?v.rest:null,Y=v?{x:J[0],y:J[1],z:J[2],far:J[3],w:J[4],tx:J[0],ty:J[1],tz:J[2],tf:J[3],tw:J[4]}:null;function qe(t){if(!Y||v.follow===!1)return;let n=e.getBoundingClientRect(),r=(t.clientX-n.left)/n.width*2-1,i=(.5-(t.clientY-n.top)/n.height)*O;Math.hypot(r,i/Math.max(O/2,.001))<1.35?(Y.tx=r,Y.ty=i,Y.tz=v.z,Y.tf=v.far,Y.tw=v.w??1):[Y.tx,Y.ty,Y.tz,Y.tf,Y.tw]=v.rest}let X={x:`1.0`,y:`6.0`,a:`0.280`};function Je(t=X.x,n=X.y){let r=(.28*Math.min(1,Math.max(0,(A.value-.6)/.4))).toFixed(3);(t!==X.x||n!==X.y||r!==X.a)&&(X.x=t,X.y=n,X.a=r,e.style.filter=`drop-shadow(${t}px ${n}px 9px rgba(${he}, ${r}))`)}let Ye=!1,Z=0;function Xe(t){let n=e.getBoundingClientRect(),r=n.left+n.width/2,i=n.top+n.height/2,a=Math.max(-1,Math.min(1,(t.clientX-r)/(window.innerWidth/2))),o=Math.max(-1,Math.min(1,(t.clientY-i)/(window.innerHeight/2)));q.ty=a*_,q.tx=o*_,qe(t),$()}function Ze(){q.tx=q.ty=0,Y&&([Y.tx,Y.ty,Y.tz,Y.tf,Y.tw]=v.rest),$()}x&&(window.addEventListener(`pointermove`,Xe,{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||Ze()}),window.addEventListener(`blur`,Ze));function Qe(e){Ye=!1;let t=Math.min(.05,Math.max(.001,(e-Z)/1e3));Z=e;let n=ve.w,r=ve.z;for(let e=0,i=Math.ceil(t/.004),a=t/i;e<i;e++)q.vx+=(n*n*(q.tx-q.x)-2*r*n*q.vx)*a,q.x+=q.vx*a,q.vy+=(n*n*(q.ty-q.y)-2*r*n*q.vy)*a,q.y+=q.vy*a;D&&D.rotation.set(q.x,q.y,0);let i=!1;if(Y){let e=1-Math.exp(-t/.07);for(let[t,n]of[[`x`,`tx`],[`y`,`ty`],[`z`,`tz`],[`far`,`tf`],[`w`,`tw`]])Y[t]+=(Y[n]-Y[t])*e,Math.abs(Y[n]-Y[t])>1e-4&&(i=!0)}Je((1-4*q.y/_).toFixed(1),(6-3*q.x/_).toFixed(1)),K(),(i||Math.abs(q.tx-q.x)+Math.abs(q.ty-q.y)>1e-4||Math.abs(q.vx)+Math.abs(q.vy)>1e-4)&&$()}let Q={t:0,dir:0,next:-1,last:0,raf:0};function $e(e,t){let n=E.material.uniforms,r=t.meta.frameW/t.meta.panelW;if(e===``){for(let[e,r]of[[`plaster`,t.pl],[`normalMap`,t.nm],[`shapeNormal`,t.sh],[`heightMap`,t.aux],[`foldMap`,t.aux],[`mask`,t.aux],[`inkMap`,t.ink],[`plasterN`,t.plN],[`normalMapN`,t.nmN],[`shapeNormalN`,t.shN]])n[e].value=r;n.heightMin.value=t.meta.heightMin*r,n.heightScale.value=t.meta.heightScale*r,M.value=t.pl}else n.plaster2.value=t.pl,n.normalMap2.value=t.nm,n.shapeNormal2.value=t.sh,n.mask2.value=t.aux,n.h2Min.value=t.meta.heightMin*r,n.h2Scale.value=t.meta.heightScale*r}function et(e){z=e,$e(``,R[e])}let tt=e=>(e=Math.min(Math.max(e,0),1),e*e),nt=e=>(e=Math.min(Math.max(e,0),1),1-(1-e)*(1-e));function rt(){let e=E.material.uniforms;e.wA.value=Q.next<0?1:1-tt(Q.t/.45),e.wB.value=Q.next<0?0:nt((Q.t-.47)/.53)}let it=new Map;function at(e){if(R[e])return Promise.resolve(R[e]);if(!it.has(e)){let t=()=>new Promise(e=>requestAnimationFrame(e));it.set(e,ze(h[e]).then(e=>[e.pl,e.nm,e.sh,e.aux].reduce((e,n)=>e.then(t).then(()=>C.initTexture(n)),Promise.resolve()).then(()=>e)).then(t=>(R[e]=t,it.delete(e),t),t=>{throw it.delete(e),t}))}return it.get(e)}function ot(){if(Te){for(let e=0;e<R.length;e++)if(R[e]&&e!==z&&e!==Q.next){for(let t of[`pl`,`nm`,`sh`,`aux`])R[e][t].dispose();R[e]=null}}}let st=-1;function ct(e){let t=h.indexOf(e);if(!(t<0||!R)){if(st=t,!R[t])at(t).then(()=>{st===t&&ct(e)}).catch(()=>{});else if(de)et(t),Q.t=0,Q.next=-1,rt(),K();else{if(Q.next<0){if(t===z)return;Q.next=t,$e(`2`,R[t]),Q.t=0,Q.dir=1}else Q.dir=t===Q.next?1:t===z?-1:Q.dir;Q.raf||=(Q.last=performance.now(),requestAnimationFrame(lt))}}}function lt(e){Q.raf=0;let t=Math.min((e-Q.last)/1e3,.05);Q.last=e,Q.t=Math.min(Math.max(Q.t+Q.dir*t/1,0),1),rt();let n=!1;Q.t>=1?(et(Q.next),Q.next=-1,Q.t=0,rt(),ot(),n=!0):Q.t<=0&&Q.dir<0&&(Q.next=-1,rt(),ot(),n=!0),K(),Q.next>=0?Q.raf=requestAnimationFrame(lt):n&&st>=0&&st!==z&&ct(h[st])}function $(){!Ye&&D&&(Ye=!0,Z||=performance.now(),requestAnimationFrame(Qe))}return window.ResizeObserver&&new ResizeObserver(()=>{Ie=!0,K()}).observe(e),{canvas:S,ready:T,get failed(){return w},get face(){return R?h[z]:null},get toward(){return Q.next>=0?h[Q.next]:null},letters(e){k=e,K()},rise(e){A.value=e,Je(),K()},play(e,t,n=()=>{},r=()=>{}){let i=performance.now(),a=!1,o=s=>{let c=Math.min((s-i)/1e3/t,1);this.rise(e>0?c:1-c),!a&&c>=.5&&(a=!0,n()),c<1?requestAnimationFrame(o):r()};requestAnimationFrame(o)},appear(e){k=e,K()},show:ct,prefetch(e){let t=h.indexOf(e);t>=0&&R&&at(t).catch(()=>{})},prefetchAll(){let e=window.requestIdleCallback||(e=>setTimeout(e,200)),t=h.slice(1),n=()=>{let r=t.shift();r&&e(()=>Promise.all([`.json`,`.webp`,`-normal.webp`,`-shape.webp`,`-aux.webp`].map(e=>fetch(l+r+e,{priority:`low`}).catch(()=>{}))).finally(n),{timeout:4e3})};n()}}}(`requestIdleCallback`in window?e=>requestIdleCallback(e,{timeout:2500}):e=>setTimeout(e,800))(()=>ue(async()=>{let{mountSoundUi:e}=await import(`./sound-ui-DJCc1NK7.js`);return{mountSoundUi:e}},__vite__mapDeps([0,1,2])).then(({mountSoundUi:e})=>e()));var x=!!(window.matchMedia&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches),S=`#1d1b18`,C=`#6b6862`,w={w:1152,h:1437,x0:12.2,x1:12.2,y0:21,y1:7},T=`font: 400 12px/16.8px 'GFS Neohellenic', serif; letter-spacing: 0.48px; text-transform: uppercase;`,E=document.createElement(`style`);E.textContent=`
  @font-face { font-family: 'GFS Neohellenic'; src: url(/intro/fonts/GFSNeohellenic-Regular.woff2) format('woff2'); font-weight: 400; font-display: block; }
  body { margin: 0; color: ${S}; -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  #a-page { position: relative; overflow-x: clip; }
  #a-page h1, #a-page h2, #a-page p, #a-page ol, #a-page ul { margin: 0; padding: 0; font: inherit; }
  .a-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .a-bar { display: flex; justify-content: center; align-items: center; width: 100%; ${T} color: ${C}; position: relative; z-index: 2; }
  /* Back (fahmi's reference): "Back" alone in the middle; on hover "to Home" slides in after it from the right, "to" a
     little ahead, and the group stays centred ("Back" moves left by half of it); out the same way backwards, quicker */
  .a-back { position: relative; display: inline-block; color: inherit; text-decoration: none; outline: none; white-space: nowrap;
    padding: 8px calc(var(--a-tw, 0px) / 2 + 6px); margin: -8px 0; transition: color 0.35s ease; }   /* (a still hit box as wide as "Back to Home" centred, round "Back": only the words move, fahmi's flicker) */
  .a-in { position: relative; display: inline-block; transform: translateX(0); transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
  .a-to { position: absolute; left: 100%; top: 0; padding-left: 0.32em; }
  .a-to span { display: inline-block; opacity: 0; transform: translateX(30px);
    transition: opacity 0.3s ease, transform 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
  .a-back:hover, .a-back:focus-visible { color: ${S}; transition: color 0.6s ease; }
  .a-back:hover .a-in, .a-back:focus-visible .a-in { transform: translateX(calc(var(--a-tw, 0px) / -2)); transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
  .a-back:hover .a-to span, .a-back:focus-visible .a-to span { opacity: 1; transform: none;
    transition: opacity 0.35s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
  .a-back:hover .a-to span + span, .a-back:focus-visible .a-to span + span { transition-delay: 0.05s; }
  @media (hover: none) { .a-to { display: none; } .a-back { padding-inline: 6px; } .a-back:hover .a-in { transform: none; } }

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
  .a-exp { position: relative; display: flex; flex-direction: column; align-items: center; gap: 29px; padding: 96px 16px 179px; }
  #a-page .a-exp h2 { ${T} color: ${S}; text-align: center; }
  .a-line-box { position: relative; width: 456px; }
  .a-line { position: absolute; left: 210.6px; top: 7.4px; overflow: visible; }
  .a-time { list-style: none; display: flex; flex-direction: column; gap: 31px; }
  .a-time li { display: flex; gap: 20px; align-items: flex-start; ${T} }
  .a-time .a-zig { height: 51px; }
  .a-time .a-tight { margin-top: -10.5px; }
  .a-date { width: 200px; text-align: right; color: ${C}; }
  .a-mark { display: block; position: relative; z-index: 1; width: 15px; height: 15.2px; padding: 1px 1px 0 0; flex: none; }   /* (fahmi, Nov 28: above the line) */
  /* (fahmi, Nov 28: the rosette on the line's middle, with an outline round it so the line stops short of its petals) the
     halo: the rosette's shape and its white rim grown 2 px (public/about/rosette-halo.svg), in the page's own colour as it
     fades (no light ring on the grey); the rosette over it, 0.5 px right of before: its middle on the line's (228 px in the
     456 px box; phones: the box's middle) */
  .a-mark::before, .a-mark::after { content: ''; position: absolute; }
  .a-mark::before { left: -0.5px; top: 0; width: 17px; height: 18px; background: var(--a-bg, #ecebe9);
    -webkit-mask: url(/about/rosette-halo.svg) no-repeat 0 0 / 17px 18px; mask: url(/about/rosette-halo.svg) no-repeat 0 0 / 17px 18px; }
  .a-mark::after { left: 0.5px; top: 1px; width: 15px; height: 15.2px; background: url(/about/rosette-mark.svg) no-repeat 0 0 / 15px 15.2px; }
  .a-role { width: 200px; display: flex; flex-direction: column; white-space: nowrap; }
  .a-role b { font-weight: 400; color: ${S}; margin-bottom: -1px; }
  .a-role span { color: ${C}; }

  /* 3 Skills */
  .a-skills { position: relative; overflow: clip; display: flex; flex-direction: column; align-items: center; gap: 52px; padding: 96px 0 217px; }
  #a-page .a-sk-title { ${T} color: rgba(236, 234, 231, 0.9); text-align: center; margin-bottom: -23px; }   /* (centred like Experience's, fahmi: 96 px below the section's top, 29 px above the row, as there) */
  .a-coin-row { display: flex; align-items: center; gap: 2px; }
  .a-sk { list-style: none; width: 229px; display: flex; flex-direction: column; gap: 34px; }
  .a-sk-l { align-items: flex-end; } .a-sk-r { align-items: flex-start; }
  .a-sk li { font: 400 16px/22px 'GFS Neohellenic', serif; letter-spacing: 1.2px; text-transform: uppercase; white-space: nowrap;
    color: rgba(236, 234, 231, 0.9); opacity: 0.4; transition: opacity 0.35s ease, color 0.35s ease; cursor: default; }
  .a-sk li.on { opacity: 1; color: #fff; }   /* (the chosen craft only: no hover highlight, fahmi) */
  .a-sk-l .i1 { padding-right: 28px; } .a-sk-l .i2 { padding-right: 40px; }
  .a-sk-r .i1 { padding-left: 28px; } .a-sk-r .i2 { padding-left: 40px; }
  .a-coin { position: relative; width: 384px; height: 384px; flex: none; }
  #a-page .a-cap { font: 400 18px/normal 'GFS Neohellenic', serif; letter-spacing: 0.3px; color: rgba(237, 235, 229, 0.62); text-align: center; }
  #a-page :focus-visible { outline: 1.5px solid rgba(29, 27, 24, 0.55); outline-offset: 2px; border-radius: 3px; }

  @media (max-width: 759px) {
    .a-about { gap: 40px; padding: 14px 16px 72px; }
    /* (26 Nov, fahmi: the text inside the box) the taller phone plaque (public/about/phone/plaquep: the same stone, its
       plain field longer) with the three paragraphs on its field as HTML, the desktop letters' light carved look,
       sized with the plaque (cqw: the same lines at every phone width, 12 px at 393, 11 at 360) */
    .a-plaque { height: auto; transform: none; margin-bottom: 0; width: 100%; container-type: inline-size; }
    .a-stone { position: relative; left: auto; top: auto; width: 100%; height: auto; aspect-ratio: ${w.w} / ${w.h}; }
    .a-text { position: absolute; left: ${w.x0}%; right: ${w.x1}%; top: ${w.y0}%; bottom: ${w.y1}%; width: auto !important; height: auto; overflow: visible; clip: auto;
      box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: 0.75em; text-transform: uppercase; text-align: center;
      font-family: 'GFS Neohellenic', serif; font-size: 3.36cqw; line-height: 1.25; color: rgba(242, 241, 238, 0.92); }
    .a-text p, .a-text .a-p1 { letter-spacing: 0.033em; text-shadow: 0 -0.6px 0.3px rgba(0,0,0,0.6), 0 0.8px 0.3px rgba(255,255,255,0.1); }
    .a-line-box { width: 100%; max-width: 456px; }
    .a-date, .a-role { width: calc(50% - 28px); }
    .a-role { white-space: normal; }   /* (fahmi: the long roles on two lines in their column, never cut; the line follows: fitLine()) */
    .a-line { left: calc(50% - 17.4px); }
    /* (26 Nov, fahmi: the coin stuck at the top, the skills running up across it) the coin is sticky (24 px from the
       top) for as long as its row is on screen; the twelve names scroll over it, one every 60 px, padded so the first
       starts on the coin's middle and the last reaches it as the row ends (the coin lets go there; #a-page: over the
       page's ul reset). The name on the
       middle is the chosen one (scrollSkills()). */
    .a-skills { padding: 96px 16px max(96px, calc(100lvh - var(--cs) - 40px)); gap: 40px; --cs: min(320px, 80vw); --pitch: 60px; }   /* (the room below for the last name to reach the coin's middle: the page ends here) */
    .a-coin-row { flex-direction: column; align-items: stretch; gap: 0; width: 100%; }
    .a-coin { order: -1; position: sticky; top: 24px; z-index: 0; align-self: center; width: var(--cs); height: var(--cs); }
    .a-sk { position: relative; z-index: 1; width: auto; gap: 0; align-items: center !important; }
    #a-page .a-sk-l { margin-top: calc(var(--cs) * -1); padding-top: calc(var(--cs) / 2 - var(--pitch) / 2); }
    #a-page .a-sk-r { padding-bottom: calc(var(--cs) / 2 - var(--pitch) / 2); }
    .a-sk li { padding: 0 !important; height: var(--pitch); display: flex; align-items: center; justify-content: center;
      text-shadow: 0 0 10px rgba(0, 0, 0, 0.55), 0 1px 3px rgba(0, 0, 0, 0.6); }
  }
`,document.head.appendChild(E);var D=document.getElementById(`a-page`),O=D.querySelector(`.a-plaque`),k={metalGrain:0},Ie={envDark:.08,envLight:.24,envKey:.22,metalGain:3.3,glintGain:.7,metalGrain:0},A={"Product Design":`coinm`,"Web App Design":`coinc2`,"Mobile App Design":`coina1`,"Website Design":`coinb3`,"Design Systems":`coinc1`,"Brand Identity":`coinc3`,"Pitch Deck Design":`coine2`,"Motion & Interaction":`coin`,"MVP Product":`coina2`,"Design to Code":`coind3`,"Framer Implementation":`coina3`,"Frontend Implementation":`coine3`},Le={follow:!1,key:0,rest:[-.7,.7,.9,3,.35]},j=()=>window.innerWidth<760,M=D.querySelector(`.a-stone`),N=D.querySelector(`.a-coin`);M.__relief=j()?b({el:M,tune:k,name:`plaquep`,dir:`/about/phone/`,letters:!1}):/[?&]moss=baked\b/.test(location.search)?b({el:M,tune:k,letterMaps:!0,name:`mossplaque`,nName:`plaquen`}):/[?&]moss=(full|rich)\b/.test(location.search)?b({el:M,tune:k,letterMaps:!0,moss:/[?&]moss=rich\b/.test(location.search)?{map:`/about/plaque-moss-rich.webp`,hmap:`/about/plaque-moss-rich-h.webp`}:{map:`/about/plaque-moss.webp`,hmap:`/about/plaque-moss-h.webp`}}):/[?&]moss=off\b/.test(location.search)?b({el:M,tune:k,letterMaps:!0}):b({el:M,tune:k,letterMaps:!0,mossHover:{dir:`/about/`,name:`mossplaque`,grow:`/about/mossplaque-grow.webp`}});var P=!1;function F(){if(P)return;P=!0;let e=j()?A[L[0].textContent.trim()]:`coin`;N.__relief=b({el:N,faces:[e,...Object.values(A).filter(t=>t!==e)],base:`coinb`,lazy:!0,letters:!1,wall:[29/255,27/255,24/255],shadowRGB:`0, 0, 0`,tune:Ie,torch:Le,...j()?{dir:`/about/phone/`}:{}}),N.__relief.ready.then(()=>{let e=new IntersectionObserver(t=>{t.some(e=>e.isIntersecting)&&(e.disconnect(),N.__relief.prefetchAll())},j()?{rootMargin:`0px 0px 200% 0px`}:{});e.observe(N)}).catch(()=>{}),j()&&N.__relief.ready.then(()=>{R&&R!==e&&N.__relief.show(R)}).catch(()=>{})}var I=[M.__relief];function Re(){let e=window.innerWidth<760?1:.8*Math.min(1,(document.documentElement.clientWidth-48)/1004);O.style.setProperty(`--k`,e.toFixed(4))}Re(),window.addEventListener(`resize`,Re);var L=[...D.querySelectorAll(`.a-sk li`)];for(let e of L)e.tabIndex=-1;for(let e of L){let t=A[e.textContent.trim()];t&&((j()?e===L[0]:t===`coin`)&&e.classList.add(`on`),e.style.cursor=`pointer`,e.addEventListener(`click`,()=>{if(j())V(e);else{for(let t of L)t.classList.toggle(`on`,t===e);F(),N.__relief.show(t)}}),e.addEventListener(`pointerenter`,()=>{N.__relief&&N.__relief.prefetch(t)}))}var ze=j()?L[0]:null,R=ze?A[ze.textContent.trim()]:null,z=0,Be=()=>{let e=N.getBoundingClientRect();return e.top+e.height/2},Ve=e=>{let t=e.getBoundingClientRect();return t.top+t.height/2};function B(){if(z=0,!j())return;let e=Qe.getBoundingClientRect();if(e.bottom<0||e.top>window.innerHeight)return;let t=Be(),n=null,r=1/0;for(let e of L){let i=Math.abs(Ve(e)-t);i<r&&(r=i,n=e)}if(n&&n!==ze){ze=n,R=A[n.textContent.trim()];for(let e of L)e.classList.toggle(`on`,e===n);F(),N.__relief.show(R)}}function V(e){window.scrollTo({top:window.scrollY+Ve(e)-(24+N.offsetHeight/2),behavior:x?`auto`:`smooth`})}window.addEventListener(`scroll`,()=>{z||=requestAnimationFrame(B)},{passive:!0});var He=.8,Ue=l,We=h,H=p,Ge=e,U=[...D.querySelectorAll(`.a-time li:not(.a-zig)`)],W=j()?D.querySelector(`.a-text`):M,G=[D.querySelector(`.a-about .a-bar`),W,D.querySelector(`.a-exp h2`),...U,D.querySelector(`.a-sk-title`),...D.querySelectorAll(`.a-sk`),D.querySelector(`.a-cap`)],Ke=e=>{let t=e.getBoundingClientRect();return t.bottom>0&&t.top<window.innerHeight},K=D.querySelector(`.a-line-box`),q=D.querySelector(`.a-line path`),J=q.getTotalLength();q.style.strokeDasharray=`${J} ${J}`;var Y=D.querySelector(`.a-line`),qe=U[U.length-1].querySelector(`.a-mark`),X=q.getAttribute(`d`),Je=``;function Ye(){let e=j()?Math.max(0,qe.getBoundingClientRect().top-K.getBoundingClientRect().top-373.67):0,t=e.toFixed(1);if(t===Je)return;Je=t;let n=380.7+e;q.setAttribute(`d`,e?X.replace(/V380\.1(?=[^V]*$)/,`V`+(380.1+e).toFixed(2)):X),Y.setAttribute(`height`,n.toFixed(2)),Y.setAttribute(`viewBox`,`0 0 39.29 ${n.toFixed(2)}`),J=q.getTotalLength(),q.style.strokeDasharray=`${J} ${J}`}j()&&(Ye(),document.fonts&&document.fonts.ready.then(()=>{Ye(),Z()})),window.addEventListener(`resize`,()=>{(j()||Je&&Je!==`0.0`)&&Ye()});function Z(){if(x){q.style.strokeDashoffset=`0`;return}let e=K.getBoundingClientRect(),t=Math.min(Math.max((window.innerHeight*.7-e.top)/e.height,0),1);if(q.style.strokeDashoffset=(J*(1-t)).toFixed(1),!_t||vt)return;let n=e.top+t*e.height;for(let e of U)Ge(e,e.getBoundingClientRect().top+8<=n?1:-1)}var Xe=D.querySelector(`.a-exp`),Ze=D.querySelector(`.a-time`),Qe=D.querySelector(`.a-skills`),Q=[D.querySelector(`.a-sk-title`),...D.querySelectorAll(`.a-sk`),D.querySelector(`.a-cap`)],$e=[236,235,233],et=[29,27,24],tt=.45,nt=1.6,rt=.6,it=e=>e*e*(3-2*e),at=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,ot=()=>at(Math.min(Math.max((.55-Qe.getBoundingClientRect().top/window.innerHeight)/.25,0),1)),st=e=>!x&&Q.includes(e),ct=.35,lt=``,$=+!!x,ut=$,dt=0,ft=0;N.style.opacity=String($);function pt(e){let t=Math.min((e-ft)/1e3,.05);ft=e,$=ut>$?Math.min(ut,$+t/nt):Math.max(ut,$-t/rt),ht(ot()),dt=$===ut?0:requestAnimationFrame(pt)}var mt=e=>Math.min(Math.max((e-.35)/.2,0),1);function ht(e){N.style.opacity=(it($)*mt(e)).toFixed(3)}function gt(){let e=ot(),t=$e.map((t,n)=>Math.round(t+(et[n]-t)*e)).join(`,`);t!==lt&&(lt=t,document.documentElement.style.backgroundColor=`rgb(${t})`,Ze.style.setProperty(`--a-bg`,`rgb(${t})`)),Xe.style.opacity=(1-it(Math.min(Math.max((e-.08)/.42,0),1))).toFixed(3);let n=mt(e).toFixed(3);for(let e of Q)e.style.opacity=n;if(ht(e),x||!_t||vt)return;if(e>=tt)for(let e of Q)Ke(e)&&Ge(e,1);else if(e<ct)for(let e of Q)Ge(e,-1);let r=e>=tt?1:e<ct?0:ut;r!==ut&&(ut=r,dt||=(ft=performance.now(),requestAnimationFrame(pt)))}window.addEventListener(`scroll`,gt,{passive:!0}),window.addEventListener(`resize`,gt);var _t=!1,vt=!1,yt=null;function bt(){for(let e of G)e.__shown=!1,e.__relief?e.__relief.appear(0):We(e,Ue);let e=M.__relief;e.rise&&e.rise(0),document.documentElement.classList.remove(`a-wait`),_t=!0;for(let e of G)!U.includes(e)&&e!==W&&Ke(e)&&!st(e)&&H(e,1,()=>{},1);e.play?e.play(1,He,()=>{j()?H(W,1,()=>{},1):H(M,1,()=>{},.8)}):H(W),yt||=new IntersectionObserver(e=>{for(let t of e)!t.isIntersecting||t.target.__shown||t.target.__rv||vt||st(t.target)||H(t.target)},{threshold:.2});for(let e of G)!U.includes(e)&&e!==W&&yt.observe(e);Z(),gt(),requestAnimationFrame(()=>setTimeout(F,0))}window.addEventListener(`scroll`,Z,{passive:!0}),window.addEventListener(`resize`,Z);var xt=()=>St.style.setProperty(`--a-tw`,D.querySelector(`.a-to`).offsetWidth+`px`),St=D.querySelector(`.a-back`);xt(),document.fonts&&document.fonts.ready.then(xt),St.addEventListener(`click`,e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();let t=!1;try{t=!!document.referrer&&new URL(document.referrer).origin===location.origin}catch{}let n=()=>{t&&history.length>1?history.back():location.href=St.href};if(x){n();return}vt=!0;let r=G.filter(e=>Ke(e)&&e.__shown!==!1);if(!r.length){n();return}let i=M.__relief,a=r.includes(M)&&i.play,o=r.length+ +!!a,s=()=>{--o===0&&n()};for(let e of r)H(e,-1,s,e===M?.6:.8);a&&setTimeout(()=>i.play(-1,.8,()=>{},s),300)});var Ct=document.fonts?document.fonts.load(`20px 'GFS Neohellenic'`).catch(()=>{}):null,wt=Promise.race([I[0]?I[0].ready.catch(()=>{}):null,new Promise(e=>setTimeout(e,1200))]);x?(document.documentElement.classList.remove(`a-wait`),Z(),gt(),requestAnimationFrame(()=>setTimeout(F,0))):Promise.all([Ct,wt]).then(()=>requestAnimationFrame(bt)),window.addEventListener(`pageshow`,e=>{if(e.persisted){if(vt=!1,x){document.documentElement.classList.remove(`a-wait`);for(let e of G)e.__relief?e.__relief.appear(1):We(e,``)}else{for(let e of G)e.__rv&&e.__rv.stop();bt()}}});