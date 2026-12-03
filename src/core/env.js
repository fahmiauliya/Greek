// The page's switches, on their own (Dec 2, speed): the About page needs these, not the Home hero's code around them
// (hero-core.js, which passes them on as before).
export const params = new URLSearchParams(location.search);
export const MANUAL = params.has('manual');                       // stepped clock, no intro (tests)
export const TEST = import.meta.env.DEV || MANUAL;                // test switches exist only in dev or ?manual
export const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
