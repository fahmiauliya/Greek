// Motion prototype for the per-object reveal (to agree the motion before the real build).
// The plain wall shows; after 0.5 s each carving rises out of the wall in turn, 0.1-0.3 s apart,
// each over about 1 s (fast push, soft settle). Simple version: the highest parts of each carving
// break through first, using v5's own height map, between the plain-wall frame and the finished v5.
// No torch or hover here. Click anywhere to play it again.
import * as THREE from 'three';

const ORDER_NAMES = ['Athena', 'victor and Nike', 'warrior panel', 'medallion', 'bust', 'owl and rock',
  'olive tree', 'amphora', 'top key band', 'bottom key band'];
const HOLD = 0.5, RISE = 1.0, GAP_MIN = 0.1, GAP_MAX = 0.3;

// fixed pseudo-random gaps, so it plays the same way every time
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const delays = new Float32Array(16); let d = HOLD;
for (let i = 0; i < ORDER_NAMES.length; i++) { delays[i + 1] = d; d += GAP_MIN + (GAP_MAX - GAP_MIN) * rnd(); }

document.title = 'Greek hero v5 stagger prototype';
const st = document.createElement('style');
st.textContent = 'html,body{margin:0;height:100%;background:#e9e9e8;overflow:hidden}canvas{position:fixed;inset:0;width:100%;height:100%;display:block}';
document.head.appendChild(st);
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const loader = new THREE.TextureLoader();
const load = (u, nearest) => new Promise((r) => loader.load(u, (t) => {
  t.colorSpace = THREE.NoColorSpace;
  if (nearest) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; }
  r(t);
}));
const mat = new THREE.ShaderMaterial({
  uniforms: { wall: { value: null }, done: { value: null }, height: { value: null }, ids: { value: null },
    delays: { value: delays }, time: { value: 0 }, rise: { value: RISE },
    view: { value: new THREE.Vector2(1, 1) }, fit: { value: new THREE.Vector4(0, 0, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D wall, done, height, ids; uniform float delays[16]; uniform float time, rise;
    uniform vec2 view; uniform vec4 fit; varying vec2 vUv;
    void main() {
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw; vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      int id = int(floor(texture2D(ids, tuv).r * 255.0 / 20.0 + 0.5));
      float dl = 0.0;
      for (int i = 0; i < 16; i++) if (i == id) dl = delays[i];
      float p = clamp((time - dl) / rise, 0.0, 1.0);
      p = 1.0 - pow(1.0 - p, 3.0);                                   // fast push, soft settle
      float hn = texture2D(height, tuv).r;                           // v5 height, 0..1
      float hl = clamp((hn - 0.17) / 0.6, 0.0, 1.0);                 // above the wall
      float thr = 1.0 - p;                                           // the highest parts break through first
      float a = smoothstep(thr - 0.18, thr + 0.02, hl);
      a = max(a, smoothstep(0.85, 1.0, p));
      gl_FragColor = vec4(mix(texture2D(wall, tuv).rgb, texture2D(done, tuv).rgb, a), 1.0);
    }`,
});
scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
function resize() {
  const vw = innerWidth, vh = innerHeight; renderer.setSize(vw, vh, false);
  const h = Math.max(vh, vw / 2), w = h * 2;
  mat.uniforms.view.value.set(vw, vh); mat.uniforms.fit.value.set((vw - w) / 2, (vh - h) / 2, w, h);
}
addEventListener('resize', resize); resize();
let t0 = null;
addEventListener('pointerdown', () => { t0 = performance.now() / 1000; });
Promise.all([load('/hero-v5-rise/frames/f00.jpg'), load('/hero-v5-rise/plaster.jpg'),
  load('/hero-v5-rise/height.png'), load('/hero-v5-stagger/objects.png', true)]).then(([w, dn, h, ids]) => {
  Object.assign(mat.uniforms, { wall: { value: w }, done: { value: dn }, height: { value: h }, ids: { value: ids } });
  mat.uniforms.wall.value = w; mat.uniforms.done.value = dn; mat.uniforms.height.value = h; mat.uniforms.ids.value = ids;
  t0 = performance.now() / 1000;
  const loop = () => { mat.uniforms.time.value = performance.now() / 1000 - t0; renderer.render(scene, camera); requestAnimationFrame(loop); };
  loop();
});
window.__proto = { delays: Array.from(delays.slice(1, ORDER_NAMES.length + 1)).map((v, i) => [ORDER_NAMES[i], +v.toFixed(2)]) };
