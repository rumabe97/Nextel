import { describe, expect, it } from 'vitest';
import { getDictionary } from 'i18n/getDictionary';
import { LOCALES } from 'i18n/config';

import { buildFooterLinks, buildLegalLinks, buildNav, isActivePath, isSamePageTopLink } from './navigation';

describe('buildNav', () => {
  it('lists home and the four sections in both languages, with the two services under Services', () => {
    const es = getDictionary('es');

    expect(buildNav('es', es)).toEqual([
      { href: '/es', label: es.nav.home },
      { href: '/es/sobre-nosotros', label: es.nav.about },
      {
        children: [
          { href: '/es/servicios#new-plant', label: es.serviceMenu.newPlant },
          { href: '/es/servicios#site-management', label: es.serviceMenu.siteManagement }
        ],
        href: '/es/servicios',
        label: es.nav.services
      },
      { href: '/es/por-que-nextel', label: es.nav.why },
      { href: '/es/contacto', label: es.nav.contact }
    ]);

    expect(buildNav('en', getDictionary('en')).map(item => item.href)).toEqual([
      '/en',
      '/en/about-us',
      '/en/services',
      '/en/why-nextel',
      '/en/contact'
    ]);
  });

  it('labels every link in the language of the page', () => {
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale);
      const labels = buildNav(locale, dictionary).map(item => item.label);

      expect(labels).toEqual([dictionary.nav.home, dictionary.nav.about, dictionary.nav.services, dictionary.nav.why, dictionary.nav.contact]);
    }
  });

  it('flattens the footer column: the same destinations, no sub-items', () => {
    const footer = buildFooterLinks('en', getDictionary('en'));

    expect(footer.map(item => item.href)).toEqual(buildNav('en', getDictionary('en')).map(item => item.href));
    expect(footer.every(item => item.children === undefined)).toBe(true);
  });

  it('links the privacy policy in the legal row', () => {
    expect(buildLegalLinks('es', getDictionary('es'))).toEqual([
      { href: '/es/politica-de-privacidad', label: getDictionary('es').legalLinks.privacy }
    ]);
  });
});

describe('isActivePath', () => {
  it('lights Home only on the home page, not on every page of the language', () => {
    expect(isActivePath('/es', '/es', 'es')).toBe(true);
    expect(isActivePath('/es/contacto', '/es', 'es')).toBe(false);
  });

  it('lights a section on its page and below it, never on a page that only shares a prefix', () => {
    expect(isActivePath('/en/services', '/en/services#new-plant', 'en')).toBe(true);
    expect(isActivePath('/en/services/detail', '/en/services', 'en')).toBe(true);
    expect(isActivePath('/en/services-extra', '/en/services', 'en')).toBe(false);
  });
});

describe('isSamePageTopLink', () => {
  it('is true only for a plain link to the page already open', () => {
    expect(isSamePageTopLink('/es', '/es')).toBe(true);
    expect(isSamePageTopLink('/es/contacto', '/es')).toBe(false);
    // The browser already scrolls to an anchor on the same page.
    expect(isSamePageTopLink('/es/servicios#new-plant', '/es/servicios')).toBe(false);
  });
});
