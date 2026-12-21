import { expect, test } from '@playwright/test';

import { equivalentPath } from '../src/i18n/config';
import { SITE_PAGES } from './support/site';

import type { Page } from '@playwright/test';

// The switcher sits in the header on a desktop and inside the drawer on a phone.
async function switchTo(page: Page, language: 'English' | 'Español', isMobile: boolean) {
  if (isMobile) {
    await page.getByRole('button', { name: /menú|menu/i }).click();
    await page.getByRole('dialog').getByRole('link', { name: language }).click();

    return;
  }

  await page.getByRole('banner').getByRole('link', { name: language }).click();
}

for (const { path } of SITE_PAGES.filter(entry => entry.locale === 'es')) {
  test(`switching language on ${path} keeps the page`, async ({ isMobile, page }) => {
    const target = equivalentPath(path, 'en');

    await page.goto(path);
    await switchTo(page, 'English', isMobile);

    await expect(page).toHaveURL(new RegExp(`${target.replace(/\//g, '\\/')}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('the choice is remembered: a later visit to / goes to the chosen language', async ({ isMobile, page }) => {
  await page.goto('/es/servicios');
  await switchTo(page, 'English', isMobile);
  await expect(page).toHaveURL(/\/en\/services$/);

  // The browser still asks for Spanish (config); the remembered choice must outrank it.
  await page.goto('/');

  await expect(page).toHaveURL(/\/en$/);
});

test('each page links its other-language version for crawlers', async ({ page }) => {
  await page.goto('/es/sobre-nosotros');

  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /\/en\/about-us$/);
  await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', /\/es\/sobre-nosotros$/);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', /\/es\/sobre-nosotros$/);
});
