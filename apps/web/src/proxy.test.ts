import { getRedirectUrl, unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';

import { describe, expect, it } from 'vitest';

import { config, proxy } from './proxy';

interface Visit {
  acceptLanguage?: string;
  cookie?: string;
  path: string;
}

function visit({ acceptLanguage, cookie, path }: Visit) {
  const headers = new Headers();

  if (acceptLanguage) {
    headers.set('accept-language', acceptLanguage);
  }

  if (cookie) {
    headers.set('cookie', cookie);
  }

  return proxy(new NextRequest(`https://site.test${path}`, { headers }));
}

describe('proxy: a path without a language', () => {
  it('sends a visitor who said nothing to Spanish, with a temporary redirect', () => {
    const response = visit({ path: '/' });

    expect(response.status).toBe(307);
    expect(getRedirectUrl(response)).toBe('https://site.test/es');
  });

  it("follows the browser's languages by quality, not by the order they are written in", () => {
    const response = visit({ acceptLanguage: 'fr;q=0.9, en-GB;q=0.95, es;q=0.5', path: '/' });

    expect(getRedirectUrl(response)).toBe('https://site.test/en');
  });

  it('lets an explicit choice from the switcher outrank the browser', () => {
    const response = visit({ acceptLanguage: 'en-US', cookie: 'NEXT_LOCALE=es', path: '/' });

    expect(getRedirectUrl(response)).toBe('https://site.test/es');
  });

  it('ignores a cookie that names a language the site does not have', () => {
    const response = visit({ acceptLanguage: 'en', cookie: 'NEXT_LOCALE=de', path: '/' });

    expect(getRedirectUrl(response)).toBe('https://site.test/en');
  });

  it('keeps the rest of the path and the query string', () => {
    const response = visit({ path: '/contacto?ref=card' });

    expect(getRedirectUrl(response)).toBe('https://site.test/es/contacto?ref=card');
  });
});

describe('proxy: a path that already has a language', () => {
  it.each(['/es', '/en', '/es/sobre-nosotros', '/en/contact'])('lets %s through untouched', path => {
    const response = visit({ acceptLanguage: 'en', cookie: 'NEXT_LOCALE=en', path });

    expect(response.status).toBe(200);
    expect(response.headers.get('x-middleware-next')).toBe('1');
    expect(getRedirectUrl(response)).toBeNull();
  });

  // The 404 has no params; it learns the address's language from this header.
  it.each([
    ['/es/no-existe', 'es'],
    ['/en/no-such-page', 'en']
  ])('tells the render that %s is in %s', (path, locale) => {
    const response = visit({ acceptLanguage: 'en', path });

    expect(response.headers.get('x-middleware-override-headers')).toContain('x-nextel-locale');
    expect(response.headers.get('x-middleware-request-x-nextel-locale')).toBe(locale);
  });

  it('overwrites a language header a visitor sent with the one in the address', () => {
    const response = proxy(new NextRequest('https://site.test/en/x', { headers: { 'x-nextel-locale': 'es' } }));

    expect(response.headers.get('x-middleware-request-x-nextel-locale')).toBe('en');
  });

  it('does not take a segment that merely starts like a language for one', () => {
    expect(getRedirectUrl(visit({ path: '/español' }))).toBe('https://site.test/es/espa%C3%B1ol');
    expect(getRedirectUrl(visit({ path: '/english' }))).toBe('https://site.test/es/english');
  });
});

describe('proxy: what it runs on', () => {
  function runsOn(path: string) {
    return unstable_doesMiddlewareMatch({ config, url: path });
  }

  it.each(['/', '/contacto', '/es', '/en/about-us'])('runs on the page path %s', path => {
    expect(runsOn(path)).toBe(true);
  });

  // A file redirected to /es/… is a 404: that is how the logo watermark once vanished.
  it.each(['/logo-nextel.svg', '/videos/hero.mp4', '/robots.txt', '/sitemap.xml', '/_next/static/chunks/app.js', '/favicon.ico'])(
    'never touches the file %s',
    path => {
      expect(runsOn(path)).toBe(false);
    }
  );
});
