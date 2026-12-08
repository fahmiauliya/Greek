// Geometry from the Figma frames (778 × 779 artboard), in artboard pixels.

export const ARTBOARD = { w: 778, h: 779 };

/** "Chat widget — Ovid" frame. */
export const CARD = { x: 199, y: 62.88, w: 380.16, h: 615.12 };

/** Collapsed launcher (not in Figma): Ovid bust button, 81px (1.5×), in the panel's bottom-right corner (15px from the right, 17px from the bottom). */
export const LAUNCHER = { cx: 535.5, cy: 632.5, r: 40.5 };

/** Input pill: 24px side padding, 30px from the card bottom, 40px tall. */
export const INPUT = { x: CARD.x + 24, y: CARD.y + CARD.h - 70, w: CARD.w - 48, h: 40 };
export const SEND = { cx: INPUT.x + INPUT.w - 4 - 16, cy: INPUT.y + 20 };

/** Header close button: 24px right padding, 36px top padding, 36px tall row. */
export const CLOSE = { cx: CARD.x + CARD.w - 24 - 14, cy: CARD.y + 36 + 18 };
