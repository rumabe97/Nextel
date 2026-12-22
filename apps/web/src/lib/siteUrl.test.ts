import { describe, expect, it } from 'vitest';
import { LOCALES, PAGE_KEYS, pathFor } from 'i18n/config';

import { absoluteUrl, BASE_URL, languageAlternates, openGraphFor, twitterFor } from './siteUrl';

describe('siteUrl', () => {
  it('is one https origin with no path and no trailing slash, so every absolute URL derives from it cleanly', () => {
    const origin = new URL(BASE_URL);

    expect(origin.protocol).toBe('https:');
    expect(origin.origin).toBe(BASE_URL);
    expect(BASE_URL).not.toMatch(/localhost|127\.0\.0\.1/);
  });

  it('builds absolute URLs from the localised paths', () => {
    expect(absoluteUrl('home', 'es')).toBe(`${BASE_URL}/es`);
    expect(absoluteUrl('contact', 'en')).toBe(`${BASE_URL}/en/contact`);
  });

  it('gives every page an hreflang map with each language, itself included, and x-default on Spanish', () => {
    for (const page of PAGE_KEYS) {
      const alternates = languageAlternates(page);

      expect(Object.keys(alternates).sort()).toEqual([...LOCALES, 'x-default'].sort());

      for (const locale of LOCALES) {
        expect(alternates[locale]).toBe(`${BASE_URL}${pathFor(page, locale)}`);
      }

      // Not `/`: that address is a redirect, and a hint pointing at a redirect is wasted.
      expect(alternates['x-default']).toBe(alternates.es);
    }
  });
});

// Audit 0001, F-07: every page shared the home page's card.
describe('openGraphFor', () => {
  it('gives a page its own title, text and address, in its own language', () => {
    const card = openGraphFor('about', 'en', { description: 'Who we are.', title: 'About us | Nextel Advisors' });

    expect(card).toEqual({
      alternateLocale: ['es_ES'],
      description: 'Who we are.',
      locale: 'en_GB',
      siteName: 'Nextel Advisors',
      title: 'About us | Nextel Advisors',
      type: 'website',
      url: `${BASE_URL}/en/about-us`
    });
    expect(openGraphFor('home', 'es', { description: 'x', title: 'y' })).toMatchObject({
      alternateLocale: ['en_GB'],
      locale: 'es_ES',
      url: `${BASE_URL}/es`
    });
  });
});

// Audit 0001, F-07: the image is drawn across the top of the card, not beside the link.
describe('twitterFor', () => {
  it('asks X for the large image card and states the title and text Next stops deriving', () => {
    expect(twitterFor({ description: 'Who we are.', title: 'About us | Nextel Advisors' })).toEqual({
      card: 'summary_large_image',
      description: 'Who we are.',
      title: 'About us | Nextel Advisors'
    });
  });
});
