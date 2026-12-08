import type { DialConfig, ResolvedValues } from 'dialkit';
import { PIXEL_ID, withSavedPixelPoster } from '../bird/tuning';
export { PIXEL_ID } from '../bird/tuning';

/*
 * The "Pixel Poster" panel (persist: true, id dot-pixel-poster): the poster's layout and texts, its square-cell
 * grid, the duotone's colours, the dummy photo's texture and its smear bands, the manta's path, and the actions.
 * Sliders are [default, min, max, step]; texts are editable; "Save to file" writes the panel into
 * src/bird/dot-bird.tuning.json under `pixelPoster`.
 */
const BASE_PANEL = {
  Layout: {
    split: [52, 40, 65, .5],             // where the photo panel starts, % of the height
    margin: [1.5, 0, 5, .1],             // the white margin left of the photo panel, % of the width
    textTop: 'EVEN THE / SMALLEST / WINGS',        // "/" breaks a line
    textBottom: 'CAN CARRY / THE WILDEST / DREAMS',
    textSize: [1.4, .8, 3, .05],         // % of the poster's height
  },
  Grid: {
    columns: [44, 24, 80, 1],            // square cells across the width; rows fill the height
    pip: [35, 15, 60, 1],                // the centre square, % of the cell
    hollow: [6, 0, 20, .5],              // % of the manta's cells that are white blocks with a dark pip
    halo: [3, 0, 3, 1],                  // cells outside the manta that draw a pip only
  },
  Color: {
    deep: '#1F2A28',                     // the darkest 15% of the duotone
    dark: '#404020',                     // the duotone's dark end
    light: '#F0F0E0',                    // the duotone's light end (and the light pips)
    white: '#F7F7F5',                    // the inverted and hollow cells' fill
    paper: '#F7F7F5',                    // the top zone
  },
  Texture: {
    panSpeed: [10, 0, 40, .5],           // the photo's drift, px a second
    scale: [1, .5, 3, .05],              // the texture's features, × their size
    blur: [12, 0, 30, .5],               // the motion blur's length, px
    blurAngle: [-15, -45, 45, 1],        // its direction, degrees from horizontal
  },
  Smear: {
    count: [3, 0, 4, 1],                 // bands on the right half of the photo
    intensity: [.6, 0, 1, .01],          // how far a band reaches across the right half
    speed: [1, 0, 3, .05],               // how fast the bands slide and change height
    minRows: [1, .5, 20, .5],            // a band's height breathes between these, in grid rows (the reference's bands are 1–4 rows)
    maxRows: [4, .5, 20, .5],
  },
  Motion: {
    pathSpeed: [14, 6, 30, .5],          // seconds for one loop of the manta's path
    pathSize: [30, 0, 50, 1],            // the path's reach, % of the frame
    crossZones: true,                    // the path crosses the split; off: the manta sits on it, half in each zone
    mantaSize: [1, .7, 1.4, .01],        // × the calibrated size (about 55% of the width at 1)
    updateRate: [24, 12, 60, 1],         // stepped updates a second
  },
  Actions: {
    pause: { type: 'action', label: 'Pause' },
    step: { type: 'action', label: 'Step one frame' },
    saveToFile: { type: 'action', label: 'Save to file' },
  },
} satisfies DialConfig;
export const PIXEL_PANEL = withSavedPixelPoster(BASE_PANEL);
export type PixelValues = ResolvedValues<typeof BASE_PANEL>;
