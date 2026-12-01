// the column's mesh: vertex (i, j) of a grid fixed to the column's own lattice (grid0 moves in whole steps as the column
// turns and drifts, so no vertex ever slides over the carving), lifted by the carving as far as it is out. Its rows run
// along the band (sheared by the band's slope), so every edge of the carving (the band's mouldings, the tablets' tops,
// the flutes' sides) lies along the grid: no staircase where a sharp edge crosses the mesh
uniform vec2 grid0;
uniform float gridS;
varying vec2 vUV;
varying vec3 vW;
void main() {
  vec2 UV = grid0 + position.xy * gridS;
  UV.y += UV.x * tile.y / tile.x;
  float rT = tile.x / TAU, r = 1.0 + zAt(UV) / rT, th = UV.x / rT - phi;
  vec3 P = vec3(r * sin(th), (vAbs - UV.y) / rT, r * cos(th));
  vUV = UV; vW = P;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
