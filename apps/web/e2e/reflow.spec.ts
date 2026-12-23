import { expect, test } from '@playwright/test';

import { es } from '../src/i18n/dictionaries/es';
import { findOverflow, scrollThrough, setTextSize } from './support/overflow';
import { SWEPT_PATHS } from './support/site';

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
  // The reader's text size is set through Chromium's own protocol (support/overflow.ts);
  // Firefox and WebKit offer the suite no equivalent, so this is measured in one engine.
  test.skip(({ browserName }) => browserName !== 'chromium', 'The text size can only be set in Chromium.');
  // Layout, not motion: a reveal still sliding in reads as a box past the edge for a moment.
  // Transforms never change layout, and motion.spec.ts proves this setting stops them all.
  test.use({ reducedMotion: 'reduce' });

  for (const width of WIDTHS) {
    for (const { path } of SWEPT_PATHS) {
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

// Audit 0001, F-10: the English headline was once measured 83 px wider than its section at
// 656 px, arriving there from a narrower window. One tab per language, resized through every
// width the audit swept, up and then down: after each step the three rows must fit.
test.describe('the hero headline after a resize', () => {
  test.skip(({ isMobile }) => isMobile, 'Widths are set by the spec; the desktop project runs it once.');

  for (const path of ['/en', '/es']) {
    test(`${path} fits at every width from 320 to 1440 px, growing and shrinking`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width: 320 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);

      const widths = Array.from({ length: 71 }, (_, step) => 320 + step * 16);
      const tooWide: string[] = [];

      for (const width of [...widths, ...widths.toReversed()]) {
        await page.setViewportSize({ height: 800, width });
        // Two frames: the observer reports after layout, and the new size renders on the next.
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

        const right = await page.locator('h1').evaluate(heading =>
          Math.max(
            ...[...heading.children].map(row => {
              const range = document.createRange();

              range.selectNodeContents(row);

              return range.getBoundingClientRect().right;
            })
          )
        );

        if (right > width + 1) {
          tooWide.push(`${width}: ${Math.round(right)}`);
        }
      }

      expect(tooWide).toEqual([]);
    });
  }
});
