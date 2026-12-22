import { expect, test } from '@playwright/test';

import { en } from '../src/i18n/dictionaries/en';
import { es } from '../src/i18n/dictionaries/es';
import { SWEPT_PATHS } from './support/site';

import type { Page } from '@playwright/test';

// Words once written into components in Spanish, and so shown or read out on the English
// pages too: the home cards' link names ("Ver …"), the services cards' call ("Contactar"), the
// team's mail icons ("Escribir a …"). Also the notification region's name, a library default
// that was English on the Spanish pages. Everything a visitor can read or hear is collected:
// text, and the attributes a screen reader or a tooltip reads out.

const SPANISH_ONLY = [/\bVer\b/, /\bContactar\b/, /\bEscribir a\b/, /\ben (LinkedIn|Instagram)\b/, /\bNotificaciones\b/, /\bCerrar notificación\b/];
const ENGLISH_ONLY = [/\bNotifications\b/, /\bClose toast\b/, /\bClose notification\b/];

async function everythingReadable(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.parentElement?.closest('script, style, noscript, template') && node.textContent?.trim()) {
        found.push(node.textContent.trim());
      }
    }

    for (const element of document.querySelectorAll('[aria-label], [alt], [title], [placeholder]')) {
      for (const name of ['aria-label', 'alt', 'title', 'placeholder']) {
        const value = element.getAttribute(name);

        if (value) {
          found.push(value);
        }
      }
    }

    return found;
  });
}

test.describe('every page speaks its own language', () => {
  for (const { locale, path } of SWEPT_PATHS) {
    test(`${path} carries no word of the other language`, async ({ page }) => {
      await page.goto(path);
      const readable = await everythingReadable(page);
      const foreign = locale === 'en' ? SPANISH_ONLY : ENGLISH_ONLY;

      expect(readable.filter(text => foreign.some(pattern => pattern.test(text)))).toEqual([]);
    });
  }

  test('the moved words are there, in each language', async ({ page }) => {
    await page.goto('/en/services');
    await expect(page.getByRole('main').getByRole('link', { name: en.services.contact })).toHaveCount(2);
    await page.goto('/es/servicios');
    await expect(page.getByRole('main').getByRole('link', { name: es.services.contact })).toHaveCount(2);

    await page.goto('/en');
    await expect(page.getByRole('main').getByRole('link', { name: `See ${en.serviceMenu.newPlant}` })).toBeAttached();
    await page.goto('/es');
    await expect(page.getByRole('main').getByRole('link', { name: `Ver ${es.serviceMenu.newPlant}` })).toBeAttached();

    await page.goto('/en/about-us');
    await expect(page.getByRole('main').getByRole('link', { name: /^Email / })).toHaveCount(3);
    await page.goto('/es/sobre-nosotros');
    await expect(page.getByRole('main').getByRole('link', { name: /^Escribir a / })).toHaveCount(3);

    for (const [path, name] of [
      ['/en', en.common.notifications],
      ['/es', es.common.notifications]
    ]) {
      await page.goto(path);
      await expect(page.locator(`section[aria-label^="${name}"]`)).toBeAttached();
    }
  });
});
