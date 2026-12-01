// The About wall's shapes, worked out off the page's own thread (about-wall.js sends the page's width and its sections'
// tops, and draws what comes back), so the page never waits on them while it loads (fahmi, Dec 1: the wall there the
// moment the page appears)
import { wallGeo } from './about-wall-pattern.js';
self.onmessage = (e) => { const { key, width, tops } = e.data; self.postMessage({ key, geo: wallGeo(width, tops) }); };
