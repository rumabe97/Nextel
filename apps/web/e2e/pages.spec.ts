import { expect, test } from '@playwright/test';

import { getDictionary } from '../src/i18n/getDictionary';
import { pathFor } from '../src/i18n/config';
import { absoluteUrl, BASE_URL } from '../src/lib/siteUrl';
import { shareCardFor } from '../src/lib/shareCard';
import { NOT_FOUND_PAGES, SITE_PAGES } from './support/site';

import type { Locale } from '../src/i18n/config';

// Every page, both languages: it answers, it is in the right language, and it has one h1.
for (const { locale, page, path } of SITE_PAGES) {
  test(`${path} (${page}, ${locale}) answers with one h1 in its own language`, async ({ page: browser }) => {
    const response = await browser.goto(path);

    expect(response?.status()).toBe(200);
    await expect(browser.locator('html')).toHaveAttribute('lang', locale);
    await expect(browser.locator('h1')).toHaveCount(1);
    await expect(browser.locator('h1')).toBeVisible();
    await expect(browser).toHaveTitle(/\S/);
    await expect(browser.locator('main')).toHaveCount(1);
    // Audit 0001, F-06: the privacy pages had none of their own and inherited the home page's.
    await expect(browser.locator('meta[name="description"]')).toHaveAttribute('content', getDictionary(locale)[page].description);
    // Audit 0001, F-07: every page shared the home page's card; each has its own now.
    await expect(browser.locator('meta[property="og:url"]')).toHaveAttribute('content', absoluteUrl(page, locale));
    await expect(browser.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      page === 'home' ? getDictionary(locale).home.ogDescription : getDictionary(locale)[page].description
    );
    // Audit 0001, F-07: no page had a share image.
    await expect(browser.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
    await expect(browser.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
    await expect(browser.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', shareCardFor(page, locale).alt);
    await expect(browser.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  });
}

test.describe('addresses without a language', () => {
  test('/ sends a visitor who states no language to Spanish', async ({ request }) => {
    const response = await request.get('/', { headers: { 'accept-language': '' }, maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(new URL(response.headers().location ?? '', 'http://x').pathname).toBe('/es');
  });

  test('/ follows an English browser to English', async ({ request }) => {
    const response = await request.get('/', { headers: { 'accept-language': 'en-GB,en;q=0.9' }, maxRedirects: 0 });

    expect(new URL(response.headers().location ?? '', 'http://x').pathname).toBe('/en');
  });

  test('a Spanish path without its prefix lands on the Spanish page', async ({ page }) => {
    await page.goto('/contacto');

    await expect(page).toHaveURL(/\/es\/contacto$/);
    await expect(page.locator('h1')).toHaveCount(1);
  });
});

test.describe('addresses that are not pages', () => {
  test('a slug from the other language is a 404, not a second copy of the page', async ({ page }) => {
    const response = await page.goto('/en/sobre-nosotros');

    expect(response?.status()).toBe(404);
  });

  test('an unknown page is a 404', async ({ request }) => {
    expect((await request.get('/es/no-existe', { maxRedirects: 0 })).status()).toBe(404);
  });

  // Audit 0001, F-04: the answer was Next's bare page — no lang, no main, no way home.
  for (const { locale, path } of NOT_FOUND_PAGES) {
    test(`${path} is the site’s own 404, in its language, with a way home`, async ({ page }) => {
      const copy = getDictionary(locale);
      const response = await page.goto(path);

      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page).toHaveTitle(`${copy.notFound.title} | Nextel Advisors`);
      // Two of them in a browser: the one the page states for crawlers and the one Next adds
      // to every 404 on the client. Neither may say anything else.
      for (const robots of await page.locator('meta[name="robots"]').all()) {
        await expect(robots).toHaveAttribute('content', /noindex/);
      }
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.notFound.heading);

      const main = page.getByRole('main');

      await expect(main.getByRole('link', { name: copy.notFound.back })).toHaveAttribute('href', pathFor('home', locale));
      await expect(main.getByRole('link', { name: copy.notFound.contact })).toHaveAttribute('href', pathFor('contact', locale));
      await expect(main.getByRole('link')).toHaveCount(2);
    });
  }

  test('every kind of unknown address gets the same 404, already in the server’s HTML', async ({ request }) => {
    const cases: [string, Locale][] = [
      ['/es/no-existe', 'es'],
      ['/en/no-such-page', 'en'],
      ['/en/sobre-nosotros', 'en'],
      ['/es/servicios/antiguo', 'es'],
      ['/en/about-us/old', 'en'],
      ['/es/foto.png', 'es'],
      // Looks like a file, so the Proxy never sees it and no language is known: Spanish.
      ['/wp-login.php', 'es']
    ];

    for (const [path, locale] of cases) {
      const response = await request.get(path, { maxRedirects: 0 });
      const html = await response.text();

      expect(response.status(), path).toBe(404);
      expect(html, path).toContain(`<html data-scroll-behavior="smooth" lang="${locale}"`);
      expect(html, path).toContain(getDictionary(locale).notFound.heading);
      // In the HTML itself, where a crawler reads it: the browser check above passed while
      // the server sent none.
      expect(html, path).toMatch(/<meta name="robots" content="noindex[^"]*"/);
    }
  });

  test('an unknown address without a language is sent to one, then answered with the 404', async ({ request }) => {
    const redirect = await request.get('/no-existe', { headers: { 'accept-language': '' }, maxRedirects: 0 });

    expect(redirect.status()).toBe(307);
    expect(new URL(redirect.headers().location ?? '', 'http://x').pathname).toBe('/es/no-existe');
    expect((await request.get('/no-existe')).status()).toBe(404);
  });

  test('the 404 is not in the sitemap', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();

    for (const { path } of NOT_FOUND_PAGES) {
      expect(sitemap).not.toContain(path);
    }
  });

  test('robots.txt and the sitemap are served as files, not redirected', async ({ request }) => {
    expect((await request.get('/robots.txt', { maxRedirects: 0 })).status()).toBe(200);
    expect((await request.get('/sitemap.xml', { maxRedirects: 0 })).status()).toBe(200);
    expect((await request.get('/logo-nextel.svg', { maxRedirects: 0 })).status()).toBe(200);
  });
});

// Audit 0001, F-14: English terms on the Spanish pages are marked, so a Spanish voice does
// not read them with Spanish rules.
test('English terms of the trade on a Spanish page carry lang="en"', async ({ page }) => {
  await page.goto('/es/servicios');

  const main = page.getByRole('main');
  const languageOf = (text: string) =>
    main
      .getByText(text, { exact: true })
      .first()
      .evaluate(element => element.closest('[lang]')?.getAttribute('lang'));

  expect(await languageOf('expertise')).toBe('en');
  expect(await languageOf('Site Management')).toBe('en');
});

// Audit 0001, F-13: no page carried structured data.
for (const locale of ['es', 'en'] as const) {
  test(`/${locale} describes the company as a schema.org Organization`, async ({ page }) => {
    await page.goto(`/${locale}`);

    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const parsed: unknown[] = blocks.map((text): unknown => JSON.parse(text));

    expect(parsed).toContainEqual(expect.objectContaining({ '@type': 'Organization', name: 'Nextel Advisors', url: absoluteUrl('home', locale) }));
  });
}

// Audit 0001, F-11: the hero poster is the home page's largest paint; it is fetched first.
test('the home page fetches its hero poster at high priority', async ({ request }) => {
  const html = await (await request.get('/es')).text();

  expect(html).toMatch(
    /<link rel="preload" as="image"[^>]*home-hero[^>]*fetchPriority="high"|<link rel="preload" as="image"[^>]*fetchPriority="high"[^>]*home-hero/
  );
  expect(html).toMatch(/<img[^>]*fetchPriority="high"[^>]*home-hero|<img[^>]*home-hero[^>]*fetchPriority="high"/i);
});

// Found while fixing audit 0001: the services cards linked to a bare /contact, which the
// Proxy sent to /es/contact — a 404, since the Spanish slug is contacto.
for (const locale of ['es', 'en'] as const) {
  test(`the services cards on /${locale} link to the contact page in the same language`, async ({ page, request }) => {
    await page.goto(pathFor('services', locale));

    const hrefs = await page.locator('article[id] a').evaluateAll(links => links.map(link => link.getAttribute('href')));

    expect(hrefs).toHaveLength(2);

    for (const href of hrefs) {
      expect(href).toBe(pathFor('contact', locale));
      expect((await request.get(href ?? '')).status()).toBe(200);
    }
  });
}

// Audit 0001, F-07: each page's share image answers, as a PNG of the size its tags announce.
// The tags carry the placeholder origin (lib/siteUrl.ts), so the image is asked for here.
test('every page’s og:image answers 200 with a 1200 × 630 PNG', async ({ page: browser, request }) => {
  const seen = new Set<string>();

  for (const { path } of SITE_PAGES) {
    await browser.goto(path);
    const content = await browser.locator('meta[property="og:image"]').getAttribute('content');

    expect(content, path).toMatch(new RegExp(`^${BASE_URL.replaceAll('.', '\\.')}/`));
    const url = new URL(content ?? '');
    const response = await request.get(`${url.pathname}${url.search}`);
    const body = await response.body();

    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type'], path).toBe('image/png');
    // A PNG's IHDR: width and height, big-endian, at bytes 16 and 20.
    expect(body.subarray(1, 4).toString('latin1'), path).toBe('PNG');
    expect([body.readUInt32BE(16), body.readUInt32BE(20)], path).toEqual([1200, 630]);
    seen.add(url.pathname);
  }

  // One image per page and language, not one shared by all.
  expect(seen.size).toBe(SITE_PAGES.length);
});
