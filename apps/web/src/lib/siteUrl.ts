import { DEFAULT_LOCALE, LOCALES, pathFor } from 'i18n/config';

import type { Locale, PageKey } from 'i18n/config';

/**
 * Canonical origin, used for canonical tags, hreflang alternates, the sitemap and robots.
 *
 * TEMPORARY until the production domain is confirmed: the address Vercel serves the site at,
 * which is the owner's (owner, 2026-12-22). It replaced a placeholder on a domain that belongs
 * to somebody else. Every absolute URL the crawlers see comes from here, so this is the one
 * line to change when the domain exists.
 */
export const BASE_URL = 'https://nextel-web-dev.vercel.app';

export function absoluteUrl(page: PageKey, locale: Locale): string {
  return `${BASE_URL}${pathFor(page, locale)}`;
}

/**
 * The hreflang map for a page: one entry per language plus `x-default`.
 *
 * x-default points at Spanish rather than at `/`, because `/` is a redirect — pointing
 * crawlers at a 307 wastes the hint. Google is explicit that every language version should
 * list every other, including itself, which is why this is generated rather than hand-kept.
 */
export function languageAlternates(page: PageKey): Record<string, string> {
  const languages: Record<string, string> = {};

  for (const locale of LOCALES) {
    languages[locale] = absoluteUrl(page, locale);
  }

  languages['x-default'] = absoluteUrl(page, DEFAULT_LOCALE);

  return languages;
}

const OPEN_GRAPH_LOCALES: Record<Locale, string> = { en: 'en_GB', es: 'es_ES' };

export interface SharedCard {
  description: string;
  title: string;
}

/**
 * The Open Graph card for one page. Next merges metadata shallowly, so a page that set none
 * showed the home page's title and text wherever a link to it was shared (audit 0001, F-07);
 * every page now sets its own, with its own URL. X reads these when it has no tags of its
 * own. No `images` here on purpose: a page that set them would override the image its
 * segment's opengraph-image generates (lib/shareCard.ts).
 */
export function openGraphFor(page: PageKey, locale: Locale, card: SharedCard) {
  return {
    alternateLocale: LOCALES.filter(other => other !== locale).map(other => OPEN_GRAPH_LOCALES[other]),
    description: card.description,
    locale: OPEN_GRAPH_LOCALES[locale],
    siteName: 'Nextel Advisors',
    title: card.title,
    type: 'website' as const,
    url: absoluteUrl(page, locale)
  };
}

/**
 * The X card for one page. X reads Open Graph for the image, but the card's shape must be
 * named, or it shows the small square beside the link instead of the image across the top.
 * Title and text are stated too: once a page sets `twitter`, Next no longer derives them
 * from its Open Graph.
 */
export function twitterFor(card: SharedCard) {
  return { card: 'summary_large_image' as const, description: card.description, title: card.title };
}
