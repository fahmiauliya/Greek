import { noise2p } from '../sky/noise';

/*
 * The poster's dummy photo, made in code: a nature-like field of layered value noise, canopy blobs (dark), grass
 * (olive, finely streaked) and a few highlights, blurred along one direction so it reads as fast movement, then
 * mapped through an olive duotone. It is periodic across, so it pans forever without a seam, and it is kept at
 * half the poster's resolution (one texel per two poster px): the blur hides that, and the cells sample it.
 * A real photo or video would replace `field()` with pixels read from an image; everything after it stays.
 */
export type Duotone = { deep: string; dark: string; light: string };
export type TextureOptions = { width: number; height: number; scale: number; blur: number; blurAngle: number; colors: Duotone; seed: number };
export const TEXEL = 2;                               // poster px per texel
const DEEP_SHARE = .15;                               // the darkest share of the luminance that takes the deep tone
const TAPS = 9;                                       // samples along the blur's direction

const hex = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export class DuotoneTexture {
  readonly canvas = document.createElement('canvas');
  cols = 0; rows = 0;                                 // texels
  lum = new Float32Array(0);                          // luminance 0–1 per texel, after the blur
  private rgb = new Uint8ClampedArray(0);             // the duotone per texel
  private lut: number[][] = [];
  private key = '';
  private fieldKey = '';
  private raw = new Float32Array(0);                  // luminance before the blur

  /** Regenerates what the options changed: the field for a new size, scale or seed, the blur and the duotone for the rest. */
  update(o: TextureOptions) {
    const key = JSON.stringify(o);
    if (key === this.key) return false;
    this.key = key;
    const cols = Math.max(1, Math.round(o.width / TEXEL)), rows = Math.max(1, Math.round(o.height / TEXEL));
    const fieldKey = JSON.stringify([cols, rows, o.scale, o.seed]);
    if (fieldKey !== this.fieldKey) { this.fieldKey = fieldKey; this.cols = cols; this.rows = rows; this.raw = this.field(cols, rows, o.scale, o.seed); }
    this.lum = this.smear(this.raw, cols, rows, o.blur / TEXEL, o.blurAngle);
    this.lut = this.palette(o.colors);
    this.paint();
    return true;
  }

  /** The luminance at a poster px, the x wrapped (the texture is periodic across). */
  lumAt(x: number, y: number) {
    const c = ((Math.floor(x / TEXEL) % this.cols) + this.cols) % this.cols, r = Math.min(this.rows - 1, Math.max(0, Math.floor(y / TEXEL)));
    return this.lum[r * this.cols + c];
  }
  /** The duotone colour of a luminance, as CSS. */
  color(lum: number) { const [r, g, b] = this.lut[Math.max(0, Math.min(255, Math.round(lum * 255)))]; return `rgb(${r} ${g} ${b})`; }

  /** Layered value noise as a nature-like luminance field, periodic across; `scale` multiplies the features' sizes. */
  private field(cols: number, rows: number, scale: number, seed: number) {
    const out = new Float32Array(cols * rows);
    const octave = (s: number, freq: number, x: number, y: number) => noise2p(s, x / freq, y / freq, cols / freq);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c, y = r;
      const base = octave(seed, 60 * scale, x, y);                                              // broad light and shade
      const canopy = (octave(seed + 1, 26 * scale, x, y) + .5 * octave(seed + 2, 11 * scale, x, y)) / 1.5;  // the dark blobs
      const grass = octave(seed + 3, 7 * scale, x, y * 1.6);                                     // fine, a little streaky
      const spark = octave(seed + 4, 15 * scale, x, y);                                           // the few highlights
      // Dark olive overall (most of it under 35% luminance, so the manta's cells in the panel invert to white), lighter
      // toward the bottom like sunlit grass under a canopy, the grass streaks reaching the mid-tones.
      let l = .3 + .26 * (base - .5) + .12 * (grass - .5) + .12 * (y / rows - .5);
      if (canopy > .6) l -= (canopy - .6) * 1.4;                                                  // the dark canopy blobs, soft-edged
      if (spark > .8) l += (spark - .8) * 2.4;
      out[r * cols + c] = Math.max(0, Math.min(1, l));
    }
    return out;
  }

  /** A box blur along one direction: TAPS samples spread over `length` texels at `angle` degrees. */
  private smear(src: Float32Array, cols: number, rows: number, length: number, angle: number) {
    if (length < .5) return src.slice();
    const out = new Float32Array(cols * rows), a = angle * Math.PI / 180, dx = Math.cos(a) * length / (TAPS - 1), dy = -Math.sin(a) * length / (TAPS - 1);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let sum = 0;
      for (let k = 0; k < TAPS; k++) {
        const t = k - (TAPS - 1) / 2;
        const sc = ((Math.round(c + t * dx) % cols) + cols) % cols, sr = Math.min(rows - 1, Math.max(0, Math.round(r + t * dy)));
        sum += src[sr * cols + sc];
      }
      out[r * cols + c] = sum / TAPS;
    }
    return out;
  }

  /** The duotone: deep → dark over the darkest share, dark → light over the rest. */
  private palette(colors: Duotone) {
    const deep = hex(colors.deep), dark = hex(colors.dark), light = hex(colors.light);
    return Array.from({ length: 256 }, (_, i) => { const l = i / 255; return l < DEEP_SHARE ? mix(deep, dark, l / DEEP_SHARE) : mix(dark, light, (l - DEEP_SHARE) / (1 - DEEP_SHARE)); });
  }

  private paint() {
    const { cols, rows, canvas } = this;
    if (canvas.width !== cols || canvas.height !== rows) { canvas.width = cols; canvas.height = rows; }
    if (this.rgb.length !== cols * rows * 4) this.rgb = new Uint8ClampedArray(cols * rows * 4);
    const px = this.rgb, lut = this.lut, lum = this.lum;
    for (let i = 0; i < cols * rows; i++) { const [r, g, b] = lut[Math.round(lum[i] * 255)]; px[i * 4] = r; px[i * 4 + 1] = g; px[i * 4 + 2] = b; px[i * 4 + 3] = 255; }
    canvas.getContext('2d')!.putImageData(new ImageData(px, cols, rows), 0, 0);
  }
}
