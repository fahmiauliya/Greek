// Greek hero background, Option 1 (carved words), with Variant B2's white torch and metal.
// A full-screen background: the stone relief covers the window; the torch follows the cursor,
// and the carving turns to metal only where the cursor touches it (mask.png).
// public/hero/ holds the maps from make_hero.py (same view, pixel aligned, 2:1; the sketch is the middle 3:2):
//   plaster.jpg, normal.png, shape.png, height.png, fold.png, mask.png, relief.json
// Built from src/v4b2.js by build_hero_js.py.
import * as THREE from 'three';

const CORE = [128 / 4096, 128 / 2176, 3840 / 4096, 1920 / 2176];   // v7 maps: the frame inside the margin
const ZOOM0 = 0.94;
const IMG_ASPECT = 2;           // the maps are 2:1 (v2: the wall runs on left and right)
const FH = 2 / IMG_ASPECT;      // frame height (the frame is 2 wide, as in B2)
const POT = 0.42;               // brush scale: the hero's objects are smaller than B2's pot (0.71); v1 was 0.55 on a 3:2 frame
const REACH = 0.6;              // metal reach compared with the reference brush (sized to the torch glow)

const TUNE = {
  // trail (the reference numbers, scaled to the pot and to the torch glow)
  brushFull: 0.31 * POT * REACH,   // full metal inside this radius (image heights)
  brushZero: 0.52 * POT * REACH,   // no metal outside this radius
  trailLength: 0.83 * POT * REACH, // how much of the recent path stays metal
  spread: 0.35,            // s, the metal grows out from the touch point over this time
  touchPad: 0.015,         // the cursor counts as touching the pot this close to its edge (image heights)
  rise: 0.13,              // s, fade-in time constant
  fall: 0.99,             // s, eased fall (about 1.6 s from metal to stone)
  leaveFall: 0.99,        // s, the same eased fall after the pointer leaves
  torchFadeOut: 1.6,       // s, the torch's light on the metal fades with the metal, not faster
  hold: 4.0,               // s, slow decay of the trail behind the cursor
  step: 0.008,             // new path point after this much movement
  edge: 0.30,              // softness of the metal edge (wider: areas dissolve through pewter)
  breakup: 0.30,           // how strongly the carving leads the metal edge

  // torch
  torchHeight: 0.15,       // how far in front of the wall the torch is held (image heights)
  torchLag: 16.0,          // spring stiffness of the hand: lower = the torch trails further behind
  torchSway: 0.004,        // small wander of the flame (image heights)
  flicker: 0.10,           // flicker strength (share of brightness)
  torchFar: 0.62 * POT,    // the torch light is gone past this distance
  torchFade: 0.25,         // s, torch fade in / out when the pointer enters or leaves
  warmth: 0.0,             // 0 = white light (B2), 1 = full torch orange
  stoneGain: 0.0,          // reveal3: the cursor's light leaves the stone as baked (no glow); it still lights the metal
  metalGain: 3.3,          // how much the torch brightens the metal
  rough: 0.42,             // metal roughness for the broad glow
  glint: 0.16,             // metal roughness for the crisp edge glints
  glintGain: 0.7,          // strength of the glints
  envDark: 0.08,           // cave seen in the metal: facing down / at the viewer
  envLight: 0.24,          // cave seen in the metal: facing up
  pewter: 0.78,            // the in-between tone as stone turns to metal (share of the stone brightness)
  metalGrain: 0.0,         // B's faint grain is already in shape.png, so the metal looks like B
  envKey: 0.22,            // soft daylight from the top left, as on the stone
};

const MAXP = 128;
const params = new URLSearchParams(location.search);
const MANUAL = params.has('manual');
const VIEW = params.has('trail') ? 1 : params.has('mask') ? 2 : params.has('metal') ? 3 : params.has('normal') ? 4 : 0;

// ---------------------------------------------------------------- page
document.title = 'Greek hero v7 scroll 7';
const style = document.createElement('style');
style.textContent = `
  html, body { margin: 0; background: #ecebe9 url(/hero-v7-reveal2/frames/f00.jpg) no-repeat fixed; overflow-x: hidden; }
  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; z-index: 2; }
  #scroll-space { height: 400vh; }
  html { scrollbar-width: none; overflow-anchor: none; scroll-snap-type: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
  #next { position: fixed; inset: 0; z-index: 1; display: none; background: rgb(232, 230, 231); align-items: center; justify-content: center; gap: 2vw; }
  #next .card { width: min(calc((80vw - 6vw) / 4), calc(80vh * 0.75)); aspect-ratio: 3 / 4; box-sizing: border-box; border: 1.5px solid #c9c6c0; }
  #next-wash { position: absolute; inset: 0; opacity: 0; pointer-events: none;
    background: #ffffff; }                                                            /* an even wash, no gradient */
`;
document.head.appendChild(style);

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: MANUAL });
renderer.setClearColor(0x000000, 0);
// the scroll space and the next section (4 empty portrait rectangles), under the hero canvas
history.scrollRestoration = 'manual';
const scrollSpace = document.createElement('div'); scrollSpace.id = 'scroll-space'; document.body.appendChild(scrollSpace);
const nextSec = document.createElement('div'); nextSec.id = 'next';
nextSec.innerHTML = '<div class="card"></div><div class="card"></div><div class="card"></div><div class="card"></div><div id="next-wash"></div>';
document.body.appendChild(nextSec);
const nextWash = nextSec.querySelector('#next-wash');
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the shader writes display values itself
document.body.appendChild(renderer.domElement);

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const scene = new THREE.Scene();
scene.add(quad);

const VERT = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// ---------------------------------------------------------------- trail buffer
// each path point: x, y, strength, brush size (the size grows after the cursor touches the pot)
const rtOpts = {
  type: THREE.HalfFloatType, format: THREE.RGBAFormat,
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
};
let rtA = new THREE.WebGLRenderTarget(2048, 1024, rtOpts);
let rtB = new THREE.WebGLRenderTarget(2048, 1024, rtOpts);

const ptsData = new Float32Array(MAXP * 4);
const trailMat = new THREE.ShaderMaterial({
  vertexShader: VERT,
  uniforms: {
    prev: { value: null }, pts: { value: ptsData }, count: { value: 0 },
    rFull: { value: TUNE.brushFull }, rZero: { value: TUNE.brushZero },
    riseK: { value: 0 }, fallStep: { value: 0 },
  },
  defines: { MAXP, FH: FH.toFixed(6) },
  fragmentShader: `
    uniform sampler2D prev;
    uniform vec4 pts[MAXP];
    uniform int count;
    uniform float rFull, rZero, riseK, fallStep;
    varying vec2 vUv;
    float brush(float d, float s) { return 1.0 - smoothstep(rFull * s, max(rZero * s, 1e-4), d); }
    void main() {
      vec2 q = vec2(vUv.x * 2.0, (1.0 - vUv.y) * FH);
      float target = 0.0;
      if (count == 1) target = pts[0].z * brush(length(q - pts[0].xy), pts[0].w);
      for (int i = 0; i != MAXP - 1; i++) {
        if (i + 1 >= count) break;
        vec4 a = pts[i];
        vec4 b = pts[i + 1];
        vec2 ab = b.xy - a.xy;
        float h = clamp(dot(q - a.xy, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
        float d = length(q - a.xy - ab * h);
        target = max(target, mix(a.z, b.z, h) * brush(d, mix(a.w, b.w, h)));
      }
      float v = texture2D(prev, vUv).r;
      v = target > v ? v + (target - v) * riseK : max(target, v - fallStep * (0.35 + 0.65 * v));   // eased fall
      gl_FragColor = vec4(v, 0.0, 0.0, 1.0);
    }
  `,
});

// ---------------------------------------------------------------- composite: stone, metal, torch
const loader = new THREE.TextureLoader();
function load(url) {
  return new Promise((resolve, reject) => loader.load(url, (t) => {
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    resolve(t);
  }, undefined, reject));
}

const U = (v) => ({ value: v });
const showMat = new THREE.ShaderMaterial({
  vertexShader: VERT,
  uniforms: {
    plaster: U(null), normalMap: U(null), shapeNormal: U(null), heightMap: U(null), foldMap: U(null), mask: U(null), trail: U(null),
    view: U(new THREE.Vector2(1, 1)),
    fit: U(new THREE.Vector4(0, 0, 1, 1)),
    core: U(new THREE.Vector4(...CORE)), zoom: U(1),
    introA: U(null), introB: U(null), introMix: U(0), introOn: U(0),
    heightMin: U(0), heightScale: U(0.04),
    torch: U(new THREE.Vector4(0, 0, TUNE.torchHeight, 0)),    // x, y (frame units), height, brightness
    torchColor: U(new THREE.Vector3(1, 1, 1)),
    torchFar: U(TUNE.torchFar), stoneGain: U(TUNE.stoneGain), metalGain: U(TUNE.metalGain),
    rough: U(TUNE.rough), glint: U(TUNE.glint), glintGain: U(TUNE.glintGain),
    envDark: U(TUNE.envDark), envLight: U(TUNE.envLight), envKey: U(TUNE.envKey), edge: U(TUNE.edge), breakup: U(TUNE.breakup),
    pewter: U(TUNE.pewter), metalGrain: U(TUNE.metalGrain),
    mode: U(VIEW),
    burnP: U(0), hoverOn: U(1), burnTime: U(0), carveLight: U(1), 
  },
  defines: { FH: FH.toFixed(6) },
  fragmentShader: `
    uniform sampler2D plaster, normalMap, shapeNormal, heightMap, foldMap, mask, trail;
    uniform vec2 view;
    uniform vec4 fit, torch, core;
    uniform float zoom;
    uniform sampler2D introA, introB;
    uniform float introMix, introOn;
    uniform vec3 torchColor;
    uniform float heightMin, heightScale, torchFar, stoneGain, metalGain, rough, glint, glintGain;
    uniform float envDark, envLight, envKey, edge, breakup, pewter, metalGrain;
    uniform int mode;
    uniform float burnP, hoverOn, burnTime, carveLight;

    // ---- burn helpers (burn4.glsl) and the approved burn5 (burn5.glsl)

    float sstep(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
    float bh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float bnoise(vec2 p) {
      vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(bh(i), bh(i + vec2(1.0, 0.0)), u.x), mix(bh(i + vec2(0.0, 1.0)), bh(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float bfbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * bnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }
    varying vec2 vUv;

    vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
    vec3 toDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    // GGX highlight, normalised so its peak is 1
    float lobe(float ndh, float a) {
      float a2 = a * a;
      float d = ndh * ndh * (a2 - 1.0) + 1.0;
      return a2 / (d * d);
    }
    // the dark cave seen in the metal, with the same soft top-left daylight as the stone
    float cave(vec3 r) {
      float c = mix(envDark, envLight, smoothstep(-0.3, 0.9, r.y));
      c += envKey * pow(max(dot(r, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      return c;
    }
    // soft shoulder before white, and very bright light turns paler
    vec3 tone(vec3 x) {
      vec3 y = x * (1.0 + x / 6.25) / (1.0 + x);
      float l = dot(y, vec3(0.2126, 0.7152, 0.0722));
      return mix(y, vec3(l), smoothstep(0.55, 1.0, l) * 0.6);
    }

    void main() {
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;                 // zoom < 1 shows the rendered margin around the frame
      vec2 muv = core.xy + tuv * core.zw;            // where the frame sits in the v7 maps
      if (introOn > 0.5) {                           // the reveal: two neighbouring Blender frames, blended
        gl_FragColor = vec4(mix(texture2D(introA, muv).rgb, texture2D(introB, muv).rgb, introMix), 1.0);
        return;
      }
      vec3 stone = toLinear(texture2D(plaster, muv).rgb);
      float k = texture2D(mask, muv).r;
      float t = texture2D(trail, tuv).r;
      vec3 n = normalize(texture2D(normalMap, muv).xyz * 2.0 - 1.0);
      float fold = texture2D(foldMap, muv).r;
      vec3 P = vec3(tuv.x * 2.0 - 1.0, (tuv.y - 0.5) * FH, heightMin + texture2D(heightMap, muv).r * heightScale);
      vec3 V = vec3(0.0, 0.0, 1.0);

      // torch: soft inverse-square light from a point held in front of the wall
      vec3 Lv = torch.xyz - P;
      float d = length(Lv.xy);
      vec3 L = normalize(Lv);
      float fall = (torch.z * torch.z) / dot(Lv, Lv) * (1.0 - smoothstep(torchFar * 0.55, torchFar, d)) * torch.w;
      float ndl = max(dot(n, L), 0.0);
      vec3 light = torchColor * fall;

      // stone lit by the torch (the shapes facing it catch more)
      vec3 stoneLit = stone * (1.0 + stoneGain * light * (0.35 + 0.65 * ndl / max(L.z, 0.35)));

      // metal: dark cave reflections, plus a broad warm glow and crisp glints from the torch
      // the metal follows the polished carving and sees the stone grain only faintly
      vec3 nm = normalize(mix(texture2D(shapeNormal, muv).xyz * 2.0 - 1.0, n, metalGrain));
      float ndlm = max(dot(nm, L), 0.0);
      vec3 R = reflect(-V, nm);
      vec3 Hv = normalize(L + V);
      float ndh = max(dot(nm, Hv), 0.0);
      float spec = (lobe(ndh, rough) * 0.10 + lobe(ndh, glint) * 0.02 * glintGain) * ndlm;
      vec3 silver = vec3(0.90, 0.92, 0.95);
      vec3 metal = silver * (vec3(cave(R)) + metalGain * light * (spec + 0.05 * ndlm));
      metal *= mix(0.30, 1.0, fold);
      vec3 m = tone(metal);

      // the metal comes and goes along the carved shapes instead of pale stone and dark
      // metal mixing into a grey haze
      // raised carving keeps its metal longest and turns first; pits and grooves stay stone longest
      float hl = (texture2D(heightMap, muv).r - texture2D(heightMap, muv, 5.0).r) * heightScale;
      float th = 0.5 - breakup * clamp(hl / 0.003, -1.0, 1.0);
      float a = smoothstep(th - edge, th + edge, t) * k * hoverOn;   // the hover only before the burn

      // stone -> soft pewter -> lit metal, so the change never shows as a dark patch
      vec3 pew = vec3(dot(stoneLit, vec3(0.2126, 0.7152, 0.0722)) * pewter) * vec3(0.96, 0.98, 1.02);
      vec3 c = toDisplay(mix(mix(stoneLit, pew, smoothstep(0.0, 0.5, a)), m, smoothstep(0.35, 1.0, a)));
      if (mode == 1) c = mix(toDisplay(stone) * 0.6, vec3(1.0, 0.35, 0.2), t);
      if (mode == 2) c = vec3(k);
      if (mode == 3) c = toDisplay(mix(stoneLit, m, k));
      if (mode == 4) c = n * 0.5 + 0.5;
      gl_FragColor = vec4(c, 1.0);                     // v7: the stone only; the burn is in the composite pass

    }
  `,
});

// ---------------------------------------------------------------- composite: cached stone + burn7
const heroRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat,
  minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false });
const compMat = new THREE.ShaderMaterial({
  vertexShader: VERT,
  uniforms: {
    heroTex: U(heroRT.texture), normalMap: U(null),
    view: U(new THREE.Vector2(1, 1)), fit: U(new THREE.Vector4(0, 0, 1, 1)), core: U(new THREE.Vector4(...CORE)), zoom: U(1),
    burnP: U(0), burnTime: U(0), reliefK: U(0.6),
  },
  fragmentShader: `
    uniform sampler2D heroTex, normalMap;
    uniform vec2 view;
    uniform vec4 fit, core;
    uniform float zoom, burnP, burnTime, reliefK;
    varying vec2 vUv;
vec2 bh2(vec2 x){ x=vec2(dot(x,vec2(127.1,311.7)),dot(x,vec2(269.5,183.3))); return -1.+2.*fract(sin(x)*43758.5453123); }
float bh1(vec2 x){ return fract(sin(dot(x,vec2(12.9898,78.233)))*43758.5453); }
float bgn(vec2 x){ vec2 i=floor(x), f=fract(x); vec2 u=f*f*(3.-2.*f);
  return mix(mix(dot(bh2(i),f),dot(bh2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(bh2(i+vec2(0,1)),f-vec2(0,1)),dot(bh2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float bfbm4(vec2 x){ float s=0., a=.5; for(int k=0;k<5;k++){ s+=a*bgn(x); x=x*2.03+vec2(1.7,9.2); a*=.5; } return s; }
float bridge(vec2 x){ return 1.-abs(bgn(x)*1.6); }
float bss(float a,float b,float x){ return smoothstep(a,b,x); }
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

    void main() {
      vec3 hero = texture2D(heroTex, vUv).rgb;
      if (burnP <= 0.0) { gl_FragColor = vec4(hero, 1.0); return; }
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;
      vec2 muv = core.xy + tuv * core.zw;
      vec3 holeLight;
      vec4 bo = burn7(hero, vUv * view, view, burnP, burnTime, holeLight);
      if (holeLight.z > 0.0) {
        vec3 n = normalize(texture2D(normalMap, muv).xyz * 2.0 - 1.0);
        vec3 Lb = normalize(vec3(holeLight.xy * 0.94, 0.34));
        bo.rgb += vec3(1.) * reliefK * holeLight.z * (dot(n, Lb) - Lb.z);   // neutral: the hole lights the relief only
      }
      gl_FragColor = vec4(clamp(bo.rgb, 0.0, 1.0), bo.a);
    }
  `,
});
let heroDirty = true, wallSampled = false;
const stats = { hero: 0, comp: 0, trail: 0, raf: 0 };

// ---------------------------------------------------------------- pointer
let fit = { x: 0, y: 0, w: 1, h: 1 };
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  renderer.setSize(vw, vh, false);
  const h = Math.max(vh, vw / IMG_ASPECT), w = h * IMG_ASPECT;
  fit = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  showMat.uniforms.view.value.set(vw, vh);
  showMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);
  { const sz = renderer.getDrawingBufferSize(new THREE.Vector2()); heroRT.setSize(sz.x, sz.y); }
  compMat.uniforms.view.value.set(vw, vh); compMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);
  heroDirty = true; if (window.__kick) window.__kick();
  const z = window.__introZoom || 1;                // the poster sits where frame 0 is drawn
  const pw = fit.w * z / CORE[2], ph = fit.h * z / CORE[3];
  document.body.style.backgroundSize = pw + 'px ' + ph + 'px';
  document.body.style.backgroundPosition = (fit.x + fit.w / 2 - pw / 2) + 'px ' + (fit.y + fit.h / 2 - ph / 2) + 'px';
}
window.addEventListener('resize', resize);
resize();

const path = [];
let manualClock = 0;
const clock = () => (MANUAL ? manualClock : performance.now() / 1000);
let leaving = false;
const pointer = { x: 0, y: 0, on: false };             // frame units
const torch = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };    // the torch follows the pointer on a spring

// the pot's outline on the CPU (from mask.png), to know when the cursor touches the pot
let potMask = null, maskW = 0, maskH = 0;
function readMask(img) {
  maskW = 1024; maskH = 512;
  const cv = document.createElement('canvas'); cv.width = maskW; cv.height = maskH;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, CORE[0] * img.width, CORE[1] * img.height, CORE[2] * img.width, CORE[3] * img.height, 0, 0, maskW, maskH);
  const d = cx.getImageData(0, 0, maskW, maskH).data;
  potMask = new Uint8Array(maskW * maskH);
  for (let i = 0; i < potMask.length; i++) potMask[i] = d[i * 4] > 127 ? 1 : 0;
}
function onPotAt(x, y) {        // frame coords: x 0..2, y 0..FH from the top
  const i = Math.floor((x / 2) * maskW), j = Math.floor((y / FH) * maskH);
  return i >= 0 && j >= 0 && i < maskW && j < maskH && potMask[j * maskW + i] === 1;
}
function touchesPot(p) {
  if (!potMask) return false;
  if (onPotAt(p.x, p.y)) return true;
  const r = TUNE.touchPad;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    if (onPotAt(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r)) return true;
  }
  return false;
}
let touching = false, touchT = -1e9;

function toImage(e) {
  return { x: ((e.clientX - fit.x) / fit.w) * 2, y: ((e.clientY - fit.y) / fit.h) * FH };
}
let lastInputT = -1e9;
function addPoint(e) {
  if (intro && !intro.done) return;
  lastInputT = clock(); kick();
  const p = toImage(e), now = clock();
  leaving = false;
  pointer.x = p.x - 1; pointer.y = FH / 2 - p.y;
  if (!pointer.on && torch.on < 0.02) { torch.x = pointer.x; torch.y = pointer.y; torch.vx = torch.vy = 0; }
  pointer.on = true;
  const on = touchesPot(p);
  if (on && !touching) touchT = now;               // the metal grows out from here
  touching = on;
  const last = path[path.length - 1];
  if (last && Math.hypot(p.x - last.x, p.y - last.y) < TUNE.step && path.length > 1 && last.on === on) {
    last.x = p.x; last.y = p.y; last.t = now;
  } else {
    path.push({ x: p.x, y: p.y, t: now, born: now, on });
  }
}
function clearPath() { path.length = 0; leaving = true; pointer.on = false; touching = false; lastInputT = clock(); kick(); }

window.addEventListener('pointermove', addPoint);
window.addEventListener('pointerdown', addPoint);
window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) clearPath(); });
window.addEventListener('blur', clearPath);
window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') clearPath(); });
window.addEventListener('pointercancel', clearPath);

function trimPath() {
  // no hard cut: the tail's strength is tapered to 0 (pathTaper), so only points beyond it are dropped
  let len = 0;
  for (let i = path.length - 1; i > 0; i--) {
    len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (len > TUNE.trailLength * 1.02) { path.splice(0, i); break; }
  }
  if (path.length > MAXP) path.splice(0, path.length - MAXP);
}
const pathDist = new Float32Array(MAXP);
function pathTaper(i) {                                  // 1 near the head, easing to 0 at the tail
  const L = TUNE.trailLength, a = L * (1 - 0.5);
  const t = Math.min(Math.max((pathDist[i] - a) / (L - a), 0), 1);
  return 1 - t * t * (3 - 2 * t);
}

// smooth 1D noise for the flame, -1..1
function noise1(x, seed) {
  const h = (i) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
}

// warm torch colour: 0 = white, 1 = deep orange; dims a little redder
function torchColor(warm, dim) {
  const w = warm > 0 ? Math.min(1, Math.max(0, warm + dim * 0.4)) : 0;   // white light stays white when it dims
  return [1.0, 1.0 - 0.32 * w, 1.0 - 0.62 * w];
}

// ---------------------------------------------------------------- loop
const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const burn = { p: 0, v: 0, target: 0 };
function burnTarget() {
  if (window.__burnTarget !== undefined) return window.__burnTarget;          // test hook
  return Math.min(Math.max(window.scrollY / (3 * window.innerHeight), 0), 1);
}
function burnUpdate(dt, introRunning) {
  burn.target = burnTarget();
  if (introRunning) { burn.p = 0; burn.v = 0; }                              // the burn waits for the reveal
  else if (REDUCED_MOTION) { burn.p = burn.target > 0.5 ? 1 : 0; burn.v = 0; }
  else {                                                                       // v7: exponential follow, tau 0.08 s
    burn.p += (burn.target - burn.p) * (1 - Math.exp(-dt / 0.08));
    if (Math.abs(burn.target - burn.p) < 1e-4) burn.p = burn.target;
    burn.v = 0;
  }
  const p = Math.min(Math.max(burn.p, 0), 1), u = showMat.uniforms;
  u.burnP.value = p;
  u.carveLight.value = window.__carveLightOff ? 0 : 1;   // (test hook)
  u.burnTime.value = window.__burnTimeOverride !== undefined ? window.__burnTimeOverride : clock();   // (test hook: freeze the spark shimmer)
  { const cu = compMat.uniforms; cu.burnP.value = p; cu.burnTime.value = u.burnTime.value;
    cu.reliefK.value = window.__reliefK !== undefined ? window.__reliefK : 0.6; }
  u.hoverOn.value = 1 - Math.min(Math.max(p / 0.02, 0), 1);
  nextSec.style.display = 'flex';                       // v5: the spark's hole is open from p = 0 (glare-white)
  { const u2 = Math.min(Math.max((p - 0.50) / 0.45, 0), 1);                    // washed out evenly (#2b2a28 -> ~150 grey), settling by p 0.95
    nextWash.style.opacity = '0'; }
  renderer.domElement.style.pointerEvents = p > 0.5 ? 'none' : 'auto';
  renderer.domElement.style.visibility = p >= 0.999 ? 'hidden' : 'visible';
  // v7: no CSS filter; the glare wash is drawn by burn7
}
let lastT = clock();
let lastCompP = -1, lastHoverOn = -1;
function stoneBusy(now) {            // the stone changes only while the hover is live or fading
  return showMat.uniforms.hoverOn.value > 0 && (pointer.on || now - lastInputT < 3.5 || torch.on > 0.002);
}
function step() {
  const now = clock();
  const dt = Math.min(0.05, Math.max(0.001, now - lastT));
  lastT = now;
  burnUpdate(dt, false);
  const s = showMat.uniforms;
  if (s.hoverOn.value !== lastHoverOn) { heroDirty = true; lastHoverOn = s.hoverOn.value; }
  const busy = stoneBusy(now);
  if (busy) {
    trimPath();
    const g = Math.min(1, Math.max(0, (now - touchT) / TUNE.spread));
    const grow = 0.06 + 0.94 * (1 - Math.pow(1 - g, 3));   // ease out: quick at first, settling
    pathDist[path.length - 1] = 0;                        // distance along the path from the head
    for (let i = path.length - 2; i >= 0; i--) pathDist[i] = pathDist[i + 1] + Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
    for (let i = 0; i < path.length; i++) {
      const p = path[i];
      ptsData[i * 4] = p.x;
      ptsData[i * 4 + 1] = p.y;
      // only points on the pot count; the point under the cursor stays full, older points fade slowly
      ptsData[i * 4 + 2] = (!p.on ? 0 : i === path.length - 1 ? 1 : Math.exp(-(now - p.t) / TUNE.hold)) * pathTaper(i);
      ptsData[i * 4 + 3] = p.born >= touchT ? grow : 1;
    }
    const u = trailMat.uniforms;
    u.count.value = path.length;
    u.riseK.value = 1 - Math.exp(-dt / TUNE.rise);
    u.fallStep.value = dt / (leaving ? TUNE.leaveFall : TUNE.fall);
    u.prev.value = rtA.texture;
    quad.material = trailMat;
    renderer.setRenderTarget(rtB);
    renderer.render(scene, camera);
    [rtA, rtB] = [rtB, rtA];

    // torch: a critically damped spring (the hand), a small wander and a flicker
    const w = TUNE.torchLag;
    for (let s = 0, n = Math.ceil(dt / 0.004), h = dt / n; s < n; s++) {
      torch.vx += (w * w * (pointer.x - torch.x) - 2 * w * torch.vx) * h;
      torch.vy += (w * w * (pointer.y - torch.y) - 2 * w * torch.vy) * h;
      torch.x += torch.vx * h; torch.y += torch.vy * h;
    }
    torch.on += ((pointer.on ? 1 : 0) - torch.on) * (1 - Math.exp(-dt / (pointer.on ? TUNE.torchFade : TUNE.torchFadeOut)));
    const fl = 1 + TUNE.flicker * (0.55 * noise1(now * 3.1, 1) + 0.30 * noise1(now * 7.7, 2) + 0.15 * noise1(now * 15.3, 3));
    const sx = TUNE.torchSway * noise1(now * 1.7, 4), sy = TUNE.torchSway * noise1(now * 2.3, 5);

    stats.trail++;
    s.torch.value.set(torch.x + sx, torch.y + sy, TUNE.torchHeight, torch.on * fl * s.hoverOn.value);
    s.torchColor.value.set(...torchColor(TUNE.warmth, 1 - fl));
    s.trail.value = rtA.texture;
    heroDirty = true;
  }
  let drew = false;
  if (heroDirty) {
    if (!busy) s.torch.value.w = s.torch.value.w * s.hoverOn.value;
    quad.material = showMat; renderer.setRenderTarget(heroRT); renderer.render(scene, camera);
    heroDirty = false; stats.hero++; drew = true;
    if (!wallSampled) sampleWall();
  }
  const p = compMat.uniforms.burnP.value;
  if (drew || p !== lastCompP || (p > 0 && p < 0.995)) {
    quad.material = compMat; renderer.setRenderTarget(null); renderer.render(scene, camera);
    lastCompP = p; stats.comp++;
  }
  return busy;
}
function sampleWall() {             // the section takes the wall's own rendered colour (median of 3 flat spots)
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2()), buf = new Uint8Array(4), px = [];
  for (const [fx, fy] of [[0.50, 0.50], [0.50, 0.62], [0.47, 0.42]]) {
    renderer.readRenderTargetPixels(heroRT, Math.round(fx * sz.x), Math.round((1 - fy) * sz.y), 1, 1, buf); px.push([buf[0], buf[1], buf[2]]);
  }
  const med = [0, 1, 2].map((k) => px.map((q) => q[k]).sort((a, b) => a - b)[1]);
  nextSec.style.background = 'rgb(' + med.join(',') + ')';
  const out = med.map((v) => Math.round(v * 0.87));
  for (const c of nextSec.querySelectorAll('.card')) c.style.borderColor = 'rgb(' + out.join(',') + ')';
  window.__wallRGB = med; wallSampled = true;
}
// ---------------------------------------------------------------- the reveal
const REV_N = 48, T_END = 2.605, HOLD = 0.3;
const REDUCED = params.has('nointro') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const intro = REDUCED || MANUAL ? null : { frames: new Array(REV_N).fill(null), loaded: 0, t0: null, done: false, uploaded: false };
if (intro) { window.__introZoom = ZOOM0; resize(); }
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
function introTick() {
  const s = showMat.uniforms, f0 = intro.frames[0];
  if (!f0) return;
  s.introOn.value = 1;
  let t = 0;
  if (intro.loaded === REV_N && window.__hero.ready) {
    if (!intro.uploaded) {
      intro.frames.forEach((f) => renderer.initTexture(f));
      trailMat.uniforms.prev.value = rtA.texture; trailMat.uniforms.count.value = 0;   // warm up the trail pass now, not at the swap
      quad.material = trailMat; renderer.setRenderTarget(rtB); renderer.render(scene, camera); renderer.setRenderTarget(null);
      intro.uploaded = true;
    }
    const now = performance.now() / 1000;
    if (intro.t0 === null) intro.t0 = now + HOLD;
    t = Math.max(0, now - intro.t0);
    if (t >= T_END) {                                     // the last frame is v7's own plaster: hand over
      intro.done = true; s.introOn.value = 0; s.zoom.value = 1; window.__introZoom = 1; resize();
      TUNE.torchFade = 0.4;                                  // the torch comes in softly once the cursor moves
      setTimeout(() => { for (let i = 0; i < REV_N - 1; i++) intro.frames[i].dispose(); }, 1000);   // after the swap, not in it
      return;
    }
  }
  const x = (t / T_END) * (REV_N - 1);
  const a = Math.floor(x), b = Math.min(a + 1, REV_N - 1);
  s.introA.value = intro.frames[a] || f0; s.introB.value = intro.frames[b] || f0; s.introMix.value = x - a;
  s.zoom.value = ZOOM0 + (1 - ZOOM0) * easeOutCubic(Math.min(t / T_END, 1));   // lands as the last carving settles
  quad.material = showMat;
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
}
let loopOn = false;
function frame() {
  stats.raf++;
  let more = true;
  if (intro && !intro.done) { burnUpdate(0, true); introTick(); lastT = clock(); }
  else if (window.__hero.ready) {
    const busy = step();
    const p = burn.p;
    more = busy || burn.p !== burnTarget() || (p > 0 && p < 0.995) || heroDirty;
  }
  if (more) requestAnimationFrame(frame); else loopOn = false;
}
function kick() { if (!loopOn && !MANUAL) { loopOn = true; lastT = clock(); requestAnimationFrame(frame); } }
window.__kick = kick;
window.addEventListener('scroll', kick, { passive: true });
window.addEventListener('pointermove', kick);
window.addEventListener('resize', kick);

// test hooks: stepped frames for measuring
window.__hero = {
  TUNE,
  tick(dt) { manualClock += dt; step(); },
  setTune(k, v) { TUNE[k] = v; const u = showMat.uniforms; if (u[k]) u[k].value = v; },
  ready: false,
  burn,
  stats,
  stoneBusy: () => stoneBusy(clock()),
};

Promise.all([
  fetch('/hero-v7-reveal2/relief.json').then((r) => r.json()),
  ...['plaster.jpg', 'normal.png', 'shape.png', 'height.png', 'fold.png', 'mask.png'].map((f) => load('/hero-v7-reveal2/' + f)),
]).then(([info, plasterT, normalT, shapeT, heightT, foldT, maskT]) => {
  const s = showMat.uniforms;
  s.plaster.value = plasterT; s.normalMap.value = normalT; s.shapeNormal.value = shapeT; s.heightMap.value = heightT;
  s.foldMap.value = foldT; s.mask.value = maskT;
  readMask(maskT.image);
  compMat.uniforms.normalMap.value = normalT;
  s.heightMin.value = info.heightMin; s.heightScale.value = info.heightScale;
  window.__hero.ready = true;
  if (MANUAL) step(); else if (!intro) kick();
});
if (intro) {
  const url = (i) => '/hero-v7-reveal2/frames/f' + String(i).padStart(2, '0') + '.jpg';
  load(url(0)).then((t) => {
    intro.frames[0] = t; intro.loaded++;
    resize();
    loopOn = true; requestAnimationFrame(frame);
    for (let i = 1; i < REV_N; i++) load(url(i)).then((ti) => { intro.frames[i] = ti; intro.loaded++; });
  });
} else { document.body.style.backgroundImage = 'none'; }
