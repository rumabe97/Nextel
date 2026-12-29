'use client';
import styles from './LogoIntro.module.css';

import { Curtain } from './Curtain';
import { HALO, MONOGRAM, MONOGRAM_PLACEMENT, OUTLINES, SHADOW, SHEEN, WIPE_EDGE, WORDMARK, WORDMARK_PLACEMENT } from './artwork';

// The brand's logo film, redrawn as inline SVG and CSS: the original is a 159 MB video, this is
// a few kilobytes of the page's own HTML. It plays over a page each time a document is loaded
// and then takes itself off screen; moving around inside the site does not replay it (Curtain).
//
// It never holds the page back. The page is in the same HTML, complete and painted underneath,
// so a crawler reads it and the browser measures it as if this were not here. It is decoration:
// hidden from assistive technology, and not drawn at all for a visitor who asked for less motion.
//
// A client component although only Curtain has state: a server one travels twice in every page,
// as HTML and again in the router's payload, and here that is 2.6 KB compressed on each load
// against 2 KB of script that is fetched once. It is still in the HTML the server sends.
//
// How it is built, and how each number was checked against the film: docs/decisions/0005.
export function LogoIntro() {
  return (
    <Curtain>
      <svg className={styles.film} focusable="false" viewBox="420 0 1080 1080">
        <defs>
          <radialGradient id="intro-halo">
            {HALO.map(([offset, opacity]) => (
              <stop key={offset} offset={offset} stopOpacity={opacity} />
            ))}
          </radialGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="intro-sheen" x1="0" x2="0" y1="286" y2="714">
            {SHEEN.map(([offset, opacity]) => (
              <stop key={offset} offset={offset} stopOpacity={opacity} />
            ))}
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id="intro-edge" x1="770" x2="866" y1="0" y2="0">
            {WIPE_EDGE.map(([offset, opacity]) => (
              <stop key={offset} offset={offset} stopOpacity={opacity} />
            ))}
          </linearGradient>

          {/* `pathLength` makes each outline three units long: one unit per travelling dash. */}
          <g id="intro-outline">
            {OUTLINES.map(outline => (
              <path d={outline} key={outline} pathLength={3} />
            ))}
          </g>

          <mask height="440" id="intro-shadow" maskUnits="userSpaceOnUse" width="400" x="700" y="370">
            <g className={styles.trace}>
              {SHADOW.map(({ brightness, transform }) => (
                <use href="#intro-outline" key={transform} stroke={brightness} transform={transform} />
              ))}
            </g>
          </mask>
          <mask height="110" id="intro-wipe" maskUnits="userSpaceOnUse" width="260" x="840" y="610">
            <rect className={styles.wipe} fill="url(#intro-edge)" height="110" width="466" x="400" y="610" />
          </mask>
        </defs>

        <circle cx="960.5" cy="539.5" fill="url(#intro-halo)" r="540" />

        <g className={styles.shrink}>
          <g className={styles.outline}>
            <g className={styles.grow}>
              <rect fill="currentColor" height="440" mask="url(#intro-shadow)" width="400" x="700" y="370" />
            </g>
          </g>
          <g className={styles.solid}>
            <path d={MONOGRAM} transform={MONOGRAM_PLACEMENT} />
          </g>
        </g>

        <g className={styles.grow}>
          <g className={styles.echo}>
            <use href="#intro-outline" />
          </g>
        </g>

        <g mask="url(#intro-wipe)">
          <path className={styles.wordmark} d={WORDMARK} fill="url(#intro-sheen)" transform={WORDMARK_PLACEMENT} />
        </g>
      </svg>
    </Curtain>
  );
}
