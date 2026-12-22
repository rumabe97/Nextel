import { describe, expect, it } from 'vitest';

import {
  DEFAULT_LOCALE,
  equivalentPath,
  isLocale,
  LOCALES,
  PAGE_KEYS,
  pageForSlug,
  pathFor,
  resolvePreferredLocale,
  resolveSlug,
  slugsFor
} from './config';

describe('isLocale', () => {
  it('accepts exactly the site languages', () => {
    expect(LOCALES.every(isLocale)).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale('ES')).toBe(false);
    expect(isLocale('')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe('pathFor', () => {
  it('builds each page under its own language, the home page at the language root', () => {
    expect(pathFor('home', 'es')).toBe('/es');
    expect(pathFor('about', 'es')).toBe('/es/sobre-nosotros');
    expect(pathFor('about', 'en')).toBe('/en/about-us');
    expect(pathFor('privacy', 'es')).toBe('/es/politica-de-privacidad');
  });

  it('appends an anchor when one is given, on a page and on the home page', () => {
    expect(pathFor('services', 'en', 'site-management')).toBe('/en/services#site-management');
    expect(pathFor('home', 'es', 'top')).toBe('/es#top');
  });
});

describe('slugs', () => {
  it('give every page except home a slug in every language, and no two pages the same one', () => {
    for (const locale of LOCALES) {
      const slugs = slugsFor(locale);

      expect(slugs.map(entry => entry.page).sort()).toEqual(PAGE_KEYS.filter(page => page !== 'home').sort());
      expect(new Set(slugs.map(entry => entry.slug)).size).toBe(slugs.length);
    }
  });

  it('resolve back to their page only in their own language', () => {
    for (const locale of LOCALES) {
      for (const { page, slug } of slugsFor(locale)) {
        expect(pageForSlug(slug, locale)).toBe(page);
      }
    }

    expect(pageForSlug('sobre-nosotros', 'en')).toBeNull();
    expect(pageForSlug('about-us', 'es')).toBeNull();
    expect(pageForSlug('does-not-exist', 'es')).toBeNull();
  });
});

describe('resolveSlug', () => {
  it('names the page an address below a language points at', () => {
    expect(resolveSlug('es', 'sobre-nosotros')).toEqual({ locale: 'es', page: 'about' });
    expect(resolveSlug('en', 'privacy-policy')).toEqual({ locale: 'en', page: 'privacy' });
  });

  it('refuses an unknown language, a slug from the other language, an unknown slug and the empty home slug', () => {
    expect(resolveSlug('de', 'sobre-nosotros')).toBeNull();
    expect(resolveSlug('en', 'sobre-nosotros')).toBeNull();
    expect(resolveSlug('es', 'no-existe')).toBeNull();
    expect(resolveSlug('es', '')).toBeNull();
  });
});

describe('resolvePreferredLocale', () => {
  it('falls back to Spanish when there is nothing to go on', () => {
    expect(DEFAULT_LOCALE).toBe('es');
    expect(resolvePreferredLocale(null)).toBe('es');
    expect(resolvePreferredLocale('')).toBe('es');
    expect(resolvePreferredLocale('fr-FR, de;q=0.8')).toBe('es');
  });

  it('matches on the primary subtag, case-insensitively', () => {
    expect(resolvePreferredLocale('EN-us')).toBe('en');
    expect(resolvePreferredLocale('es-MX')).toBe('es');
  });

  it('ranks by quality and treats a missing q as 1', () => {
    expect(resolvePreferredLocale('es;q=0.4, en')).toBe('en');
    expect(resolvePreferredLocale('en;q=0.2, fr;q=0.9, es;q=0.3')).toBe('es');
  });

  it('skips entries it cannot read instead of failing', () => {
    expect(resolvePreferredLocale(', ;q=1, en;q=abc, es;q=0.1')).toBe('es');
  });

  it('puts a valid cookie first and ignores an unknown one', () => {
    expect(resolvePreferredLocale('es', 'en')).toBe('en');
    expect(resolvePreferredLocale('en', 'xx')).toBe('en');
  });
});

describe('equivalentPath', () => {
  it('maps a page to the same page in the other language', () => {
    expect(equivalentPath('/es/sobre-nosotros', 'en')).toBe('/en/about-us');
    expect(equivalentPath('/en/why-nextel', 'es')).toBe('/es/por-que-nextel');
    expect(equivalentPath('/en/privacy-policy', 'en')).toBe('/en/privacy-policy');
  });

  it('maps every page both ways and back', () => {
    for (const page of PAGE_KEYS) {
      expect(equivalentPath(equivalentPath(pathFor(page, 'es'), 'en'), 'es')).toBe(pathFor(page, 'es'));
    }
  });

  it("lands on that language's home for the home page and for anything it does not recognise", () => {
    expect(equivalentPath('/es', 'en')).toBe('/en');
    expect(equivalentPath('/es/', 'en')).toBe('/en');
    expect(equivalentPath('/es/no-such-page', 'en')).toBe('/en');
    expect(equivalentPath('/fr/about-us', 'es')).toBe('/es');
    expect(equivalentPath('/', 'en')).toBe('/en');
  });
});
