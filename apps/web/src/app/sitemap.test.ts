import { describe, expect, it } from 'vitest';
import { LOCALES, PAGE_KEYS, pathFor } from 'i18n/config';

import { BASE_URL } from 'lib/siteUrl';

import robots from './robots';
import sitemap from './sitemap';

describe('sitemap', () => {
  const entries = sitemap();

  it('lists every page once per language, and nothing else', () => {
    const expected = LOCALES.flatMap(locale => PAGE_KEYS.map(page => `${BASE_URL}${pathFor(page, locale)}`)).sort();

    expect(entries.map(entry => entry.url).sort()).toEqual(expected);
    expect(new Set(entries.map(entry => entry.url)).size).toBe(entries.length);
  });

  it('names, on each entry, every language version and x-default', () => {
    for (const entry of entries) {
      const languages = entry.alternates?.languages ?? {};

      expect(Object.keys(languages).sort()).toEqual([...LOCALES, 'x-default'].sort());
      // The entry is one of its own alternates: the links are reciprocal.
      expect(Object.values(languages)).toContain(entry.url);
    }
  });

  it('ranks the home page first and the privacy policy last', () => {
    const priority = (url: string) => entries.find(entry => entry.url === url)?.priority;

    expect(priority(`${BASE_URL}/es`)).toBe(1);
    expect(priority(`${BASE_URL}/en/contact`)).toBe(0.8);
    expect(priority(`${BASE_URL}/en/privacy-policy`)).toBe(0.3);
  });
});

describe('robots', () => {
  it('opens the whole site and points at the sitemap on the same origin', () => {
    expect(robots()).toEqual({ rules: { allow: '/', userAgent: '*' }, sitemap: `${BASE_URL}/sitemap.xml` });
  });
});
