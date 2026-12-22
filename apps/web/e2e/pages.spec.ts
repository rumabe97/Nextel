import { expect, test } from '@playwright/test';

import { es } from '../src/i18n/dictionaries/es';
import { getDictionary } from '../src/i18n/getDictionary';
import { pathFor } from '../src/i18n/config';
import { absoluteUrl } from '../src/lib/siteUrl';
import { SITE_PAGES } from './support/site';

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

  test('an unknown page shows the site’s own 404, in its language, with a way home', async ({ page }) => {
    // KNOWN DEFECT (P2), docs/reference/audits/0001-site-quality-2026-12-21.md: with
    // `dynamicParams = false` the request never reaches [locale]/not-found.tsx, so Next's bare
    // default 404 answers — no lang, no header, no link home. Delete this line when fixed.
    test.fail();

    await page.goto('/es/no-existe');

    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('link', { name: es.notFound.back })).toBeVisible();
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
