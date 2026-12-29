// The numbers behind LogoIntro. They were measured from the brand's own film of the logo
// (1920 × 1080, 30 frames a second), so every coordinate below is a pixel of that film, and
// the monogram and the wordmark are the vectors of the brand manual, not a font.

/**
 * The outline of the monogram's two pieces: `MONOGRAM` itself at the size the film draws it,
 * moved .8 inwards, so that every side stays parallel to the solid one that takes its place.
 * Each path starts where its first dash is born, so one dash offset serves both.
 */
export const OUTLINES = [
  'M868.21 507.7L868.21 438.54L913.92 454.37L986.95 525.79L986.95 397.35L1014.15 420.02L1015.5 422.91L1015.5 588.13L986.64 559.87L896.75 471.95L896.75 652.95L869.56 630.2L868.21 627.32Z',
  'M904.53 496.5L904.53 492.5L933.39 520.75L1023.27 608.67L1023.27 427.67L1050.47 450.42L1051.82 453.3L1051.82 642.1L1006.11 626.25L933.07 554.83L933.07 683.27L905.88 660.6L904.53 657.72Z'
] as const;

/** The solid monogram, in the brand manual's units; `MONOGRAM_PLACEMENT` sets it in the film. */
export const MONOGRAM =
  'M548 226.3v430.5L338.4 451.6l-73-71.5V785l72.7 60.9h.3V540.6l170 166.3 112.8 39V287.5Zm-256.5 66.8 170 166.3V154.1h.3l72.8 61v404.8l-73-71.5-209.8-205.1v430.4l-73-61.1V254Z';
export const MONOGRAM_PLACEMENT = 'translate(838.23 348.16) scale(.30451)';

/** NEXTEL over ADVISORS, in the same units as the monogram. */
export const WORDMARK =
  'M1477.3 286.4H1302v47.3h64v177.5h47.3V333.7h64Zm-185.4 0h-54.5l-44.6 69.7-44.6-69.7h-54.4l71.8 112.4-71.8 112.4h54.4l44.6-69.8 44.6 69.8h54.5L1220 398.8Zm-217.5 0H928.6v224.8h145.8v-43.5h-98.5v-47.2h84.6V377H976v-44l-.4-3.1h98.9Zm650.8 181.3V286.4h-47.3v224.8h143.4v-43.5Zm-80.4-181.3H1499v224.8h145.8v-43.5h-98.5v-47.2h84.6V377h-84.6v-44l-.5-3.1h99Zm-803.2 0v137l-96.4-137h-40.4v224.8h47.3V374l96.4 137.2H889V286.4Zm367.6 427.3h-21.8v-158h21.8Zm-462.5-63.3 23.7-61.3 23.8 61.3Zm72 63.3h26l-61.3-158h-26l-61.2 158h25.9l16.1-41.5h64.5Zm345.4-158h-25.9l-48.3 124.6-48.4-124.6h-25.9l61.3 158h26ZM1456.6 692c-30 0-54.3-25.6-54.3-57.2a56 56 0 0 1 54.3-57.1c30 0 54.3 25.5 54.3 57.1a56 56 0 0 1-54.3 57.2m0-136.2c-41.5 0-75.1 35.4-75.1 79s33.6 79 75.1 79 75.1-35.4 75.1-79-33.6-79-75-79M1334.2 633q-10.7-4.9-24.3-7.7l-11.4-2.8q-10-2.3-17.1-5.3-7-3-10.6-7.6-3.7-4.5-3.7-11.9 0-11.2 8.6-17.3a40 40 0 0 1 23.6-6.2q10.2 0 18.2 3.1 7.8 3 12.3 9.3a23 23 0 0 1 3.6 8.4l19-9.8q-1.7-4.5-4.4-8.2a46 46 0 0 0-20-16q-12.7-5.3-28.5-5.3a72 72 0 0 0-27.7 5q-12.2 5.1-18.9 14.6t-6.7 22.5 6 21.4a43 43 0 0 0 16.7 13.4q10.5 5 24 8.4l11.5 2.8q10.2 2.3 17.8 5.3 7.3 3 11.4 7.6 4 4.5 4 12.3 0 11.3-9 18.7-9.1 7.5-26.5 7.6a43 43 0 0 1-27.8-8.7 29 29 0 0 1-10.3-19.9l-19.5 10.2q2 7.2 5.7 13a48 48 0 0 0 21.4 18q13.5 5.7 30.5 5.8t29.7-5.6a46 46 0 0 0 19.8-15.7q7-10.2 7-23.8t-6.6-22.3a46 46 0 0 0-17.6-13.4m462.7 0q-10.7-4.9-24.3-7.7l-11.4-2.8q-10-2.3-17.1-5.3a27 27 0 0 1-10.6-7.6q-3.7-4.5-3.7-11.9 0-11.2 8.6-17.3a40 40 0 0 1 23.5-6.2q10.4 0 18.3 3.1 7.8 3 12.3 9.3a23 23 0 0 1 3.6 8.4l19-9.8a37 37 0 0 0-4.4-8.2 46 46 0 0 0-20.2-15.9q-12.7-5.3-28.6-5.3a72 72 0 0 0-27.7 5q-12.1 5.1-18.8 14.6t-6.7 22.5 6 21.4a43 43 0 0 0 16.7 13.4q10.5 5 24 8.4l11.5 2.8q10.1 2.3 17.8 5.3 7.3 3 11.4 7.6 3.9 4.5 3.9 12.3 0 11.3-9 18.7-9 7.5-26.4 7.6a43 43 0 0 1-27.8-8.7 29 29 0 0 1-10.3-19.9l-19.5 10.2q2 7.2 5.7 13a48 48 0 0 0 21.4 18q13.5 5.7 30.5 5.8t29.7-5.6a46 46 0 0 0 19.8-15.7q7-10.2 7-23.8t-6.6-22.3A46 46 0 0 0 1797 633m-210.2-55.4h39.2a28.6 28.6 0 1 1 0 57.2h-39.2Zm70.8 136.2h26.9l-40.8-60.4a50.4 50.4 0 0 0-17.7-97.6h-61v158h21.8v-57.2h32.2ZM925 691.9v.1zh-31.2V577.3H925a57.2 57.2 0 1 1 0 114.5m79-57.3a79 79 0 0 0-79-79h-53v158.1h53a79 79 0 0 0 79-79';
export const WORDMARK_PLACEMENT = 'translate(720.3 567) scale(.1973)';

interface ShadowCopy {
  brightness: string;
  transform: string;
}

// The outline's shadow is not a blur: it is the outline repeated, each copy a little further
// from a light above and to the right, and dimmer. Two shadows that cross do not add up, the
// nearer one wins — so the copies are opaque greys painted far to near inside a mask.
const LIGHT = { x: 2341.3, y: -579.4 };
const SHADOW_COPIES = 28;
const SHADOW_STEPS = 40;
const SHADOW_REACH = 0.0685;
const SHADOW_FALLOFF = 7.4;

export const SHADOW: ShadowCopy[] = Array.from({ length: SHADOW_COPIES + 1 }, (_, index) => {
  // Closer together near the outline, where the eye can tell one copy from the next, and never
  // further apart than the stroke is wide: a gap would show as a dark line.
  const depth = ((SHADOW_COPIES - index) / SHADOW_STEPS) ** 1.2;
  const scale = 1 + SHADOW_REACH * depth;

  return {
    brightness: `hsl(0 0% ${(100 * Math.exp(-SHADOW_FALLOFF * depth)).toFixed(1)}%)`,
    transform: `matrix(${scale.toFixed(4)} 0 0 ${scale.toFixed(4)} ${(LIGHT.x * (1 - scale)).toFixed(2)} ${(LIGHT.y * (1 - scale)).toFixed(2)})`
  };
});

type GradientStop = readonly [offset: number, opacity: number];

/** The glow behind the logo, centre to edge. */
export const HALO: readonly GradientStop[] = [
  [0, 0.29],
  [0.05, 0.29],
  [0.14, 0.278],
  [0.23, 0.255],
  [0.32, 0.223],
  [0.41, 0.186],
  [0.5, 0.146],
  [0.59, 0.107],
  [0.67, 0.072],
  [0.76, 0.043],
  [0.85, 0.022],
  [0.94, 0.0095],
  [1, 0]
];

/** The wordmark is a touch dimmer along its top and bottom edges. */
export const SHEEN: readonly GradientStop[] = [
  [0, 0.83],
  [0.08, 0.88],
  [0.16, 0.93],
  [0.3, 0.985],
  [0.5, 1],
  [0.7, 0.985],
  [0.84, 0.93],
  [0.92, 0.88],
  [1, 0.83]
];

/** The soft edge that uncovers the wordmark: a gaussian falloff, solid to clear. */
export const WIPE_EDGE: readonly GradientStop[] = [
  [0, 1],
  [0.125, 0.992],
  [0.25, 0.947],
  [0.375, 0.79],
  [0.5, 0.5],
  [0.625, 0.21],
  [0.75, 0.053],
  [0.875, 0.008],
  [1, 0]
];
