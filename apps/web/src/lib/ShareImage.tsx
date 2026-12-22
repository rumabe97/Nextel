import { ImageResponse } from 'next/og';

import { join } from 'node:path';
import { readFile } from 'node:fs/promises';

import { SHARE_COLOURS, SHARE_IMAGE_SIZE } from 'lib/shareCard';

import type { ShareCard, ShareRow } from 'lib/shareCard';

// The site's own type and logo, read once when the module loads, as the Next.js docs show.
// Satori reads TTF, OTF and WOFF but not the WOFF2 that next/font serves the pages, so the
// same Roboto weights sit in assets/share/ as TTF; the lockup is the header's own image as a
// PNG, since Satori does not decode WebP. Provenance: assets/share/README.md.
const ASSETS = join(process.cwd(), 'assets/share');

const [light, bold, black, logo] = await Promise.all([
  readFile(join(ASSETS, 'Roboto-Light.ttf')),
  readFile(join(ASSETS, 'Roboto-Bold.ttf')),
  readFile(join(ASSETS, 'Roboto-Black.ttf')),
  readFile(join(ASSETS, 'logo-lockup.png'))
]);

const LOGO_SRC = `data:image/png;base64,${logo.toString('base64')}`;

/** The lockup's own proportions (489 × 206), at a height that still reads as a thumbnail. */
const LOGO_HEIGHT = 92;
const LOGO_WIDTH = Math.round((LOGO_HEIGHT * 489) / 206);

/** Nothing drawn comes nearer an edge than this — platforms crop and round the corners. */
const MARGIN = 80;

/** The glow, as components/Glow draws one: Primary, a plateau and a long soft tail. */
const GLOW_RADIUS = 300;
const GLOW_OPACITY = 0.55;

const ACCENT_RGB = [1, 3, 5].map(start => Number.parseInt(SHARE_COLOURS.accent.slice(start, start + 2), 16)).join(', ');

function glowStop(alpha: number, at: number) {
  return `rgba(${ACCENT_RGB}, ${(alpha * GLOW_OPACITY).toFixed(3)}) ${at}%`;
}

const GLOW = `radial-gradient(circle closest-side, ${glowStop(0.78, 0)}, ${glowStop(0.44, 40)}, ${glowStop(0.15, 62)}, transparent 80%)`;

function Row({ parts }: { parts: ShareRow[] }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 0.25em' }}>
      {parts.map(part => (
        <span key={part.text} style={{ fontWeight: part.weight }}>
          {part.text}
        </span>
      ))}
    </div>
  );
}

/**
 * The share image for one page: the site's background, its logo, the headline in its type,
 * and one of its glows. Inline styles are the only styling Satori understands; every colour
 * here is a design token (SHARE_COLOURS).
 */
export function renderShareImage(card: ShareCard): ImageResponse {
  // The home page's headline is the hero's: three rows, uppercase. A page title is one line
  // in the site's heading weight, and may wrap to two.
  const isTagline = card.subline === undefined;
  const headlineSize = isTagline ? 92 : 96;

  return new ImageResponse(
    <div
      style={{
        backgroundColor: SHARE_COLOURS.background,
        color: SHARE_COLOURS.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Roboto',
        height: '100%',
        justifyContent: 'space-between',
        padding: MARGIN,
        position: 'relative',
        width: '100%'
      }}
    >
      <div
        style={{
          backgroundImage: GLOW,
          height: GLOW_RADIUS * 2,
          left: 900 - GLOW_RADIUS,
          position: 'absolute',
          top: 300 - GLOW_RADIUS,
          width: GLOW_RADIUS * 2
        }}
      />

      {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws <img>, not next/image */}
      <img alt="" height={LOGO_HEIGHT} src={LOGO_SRC} width={LOGO_WIDTH} />

      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: SHARE_IMAGE_SIZE.width - MARGIN * 2 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: headlineSize,
            letterSpacing: isTagline ? '-0.01em' : '-0.02em',
            lineHeight: 1.04,
            textTransform: isTagline ? 'uppercase' : 'none'
          }}
        >
          {card.headline.map(parts => (
            <Row key={parts.map(part => part.text).join(' ')} parts={parts} />
          ))}
        </div>

        {card.subline ? (
          <div
            style={{
              color: SHARE_COLOURS.textSecondary,
              fontSize: 34,
              fontWeight: 300,
              letterSpacing: '0.12em',
              marginTop: 28,
              textTransform: 'uppercase'
            }}
          >
            {card.subline}
          </div>
        ) : null}
      </div>
    </div>,
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        { data: light, name: 'Roboto', style: 'normal', weight: 300 },
        { data: bold, name: 'Roboto', style: 'normal', weight: 700 },
        { data: black, name: 'Roboto', style: 'normal', weight: 900 }
      ]
    }
  );
}
