import { getDictionary } from 'i18n/getDictionary';

import type { Locale, PageKey } from 'i18n/config';

/** The size Open Graph and X document for a large card, and what every image here is drawn at. */
export const SHARE_IMAGE_SIZE = { height: 630, width: 1200 } as const;

export const SHARE_IMAGE_TYPE = 'image/png';

/** The one image each page has; a route can list more, but none needs to. */
export const SHARE_IMAGE_ID = 'card';

/**
 * The design's colours, as the image needs them. The image is drawn by Satori, which reads no
 * stylesheet and so no custom property: these are the values of the tokens named beside them
 * in styles/variables.css, and shareCard.test.ts fails if either side changes alone.
 */
export const SHARE_COLOURS = {
  /** --color-brand-09, Figma `Primary`: the glows' colour. */
  accent: '#2793c1',
  /** --background-01 */
  background: '#131313',
  /** --foreground-01 */
  text: '#ffffff',
  /** --foreground-02 */
  textSecondary: '#b0b0b0'
} as const;

/** A run of the headline in one of the Roboto weights the site loads (lib/fonts.ts). */
export interface ShareRow {
  text: string;
  /** 900 and 300 are the hero headline's Black and its light half; 700 the headings'. */
  weight: 300 | 700 | 900;
}

export interface ShareCard {
  /** What the image says, for whoever cannot see it — in the page's language. */
  alt: string;
  /** The home page's card is the hero's headline; every other page's is its own title. */
  headline: ShareRow[][];
  /** The line under a page's title; the home page's headline already is the tagline. */
  subline?: string;
}

/**
 * What a page's share image shows: the logo (drawn by the image itself), and either the
 * home page's tagline in the hero's rows and weights, or the page's title over the tagline.
 * Everything comes from the dictionaries, so the card speaks the page's language.
 */
export function shareCardFor(page: PageKey, locale: Locale): ShareCard {
  const dictionary = getDictionary(locale);
  const { first, fourth, second, third } = dictionary.home.tagline;
  const tagline = `${first} ${second} ${third} ${fourth}`;

  if (page === 'home') {
    return {
      alt: `Nextel Advisors: ${tagline}`,
      headline: [
        [{ text: first, weight: 900 }],
        [
          { text: second, weight: 900 },
          { text: third, weight: 300 }
        ],
        [{ text: fourth, weight: 300 }]
      ]
    };
  }

  const title = dictionary[page].title;

  return { alt: `Nextel Advisors: ${title}`, headline: [[{ text: title, weight: 700 }]], subline: tagline };
}

/** What `generateImageMetadata` returns for a page: its one image, with the alt in its language. */
export function shareImageMetadata(page: PageKey, locale: Locale) {
  return [{ id: SHARE_IMAGE_ID, alt: shareCardFor(page, locale).alt, contentType: SHARE_IMAGE_TYPE, size: SHARE_IMAGE_SIZE }];
}
