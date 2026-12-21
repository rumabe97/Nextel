import { expect, test } from '@playwright/test';

import { es } from '../src/i18n/dictionaries/es';
import { findOverflow, scrollThrough, setTextSize } from './support/overflow';
import { SITE_PAGES } from './support/site';

// The owner's first condition (accessibility.md § 1): nothing is cut off at 320 and 390 px
// with the reader's text at 200 %. Audit 0001, F-01: every page clipped content there — grid
// tracks that grew to an unbreakable e-mail address, centred blocks sized to one long word.
//
// One width and one text size per page, through the browser's own setting, so `rem` media
// queries move as they do for a real reader. The desktop project only: the widths are set
// here, and running it twice would prove nothing more.

const WIDTHS = [320, 390];

test.describe('200 % text', () => {
  test.skip(({ isMobile }) => isMobile, 'Widths are set by the spec; the desktop project runs it once.');

  for (const width of WIDTHS) {
    for (const { path } of SITE_PAGES) {
      test(`${path} at ${width} px clips nothing`, async ({ page }) => {
        await page.setViewportSize({ height: 800, width });
        await page.goto(path);
        await setTextSize(page, 32);
        await page.reload();
        await scrollThrough(page);

        expect(await findOverflow(page)).toEqual([]);
      });
    }

    test(`the open drawer at ${width} px clips nothing`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width });
      await page.goto('/es');
      await setTextSize(page, 32);
      await page.reload();
      await page.getByRole('button', { name: es.common.openMenu }).click();

      // Fails loudly if the drawer did not open: a closed panel reports a clean nothing.
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await page.waitForTimeout(600);

      expect(await findOverflow(page, '[role="dialog"]')).toEqual([]);
    });
  }
});
