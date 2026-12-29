import { expect, test } from '@playwright/test';

import { es } from '../src/i18n/dictionaries/es';
import { switchTo } from './support/language';
import { NOT_FOUND_PAGES } from './support/site';

import type { Page } from '@playwright/test';

// The logo intro (docs/decisions/0005). Every other spec takes it off (support/test.ts); this one
// imports Playwright's own `test`, so it meets the intro as a visitor does.

// The pages that open under it. The 404 does not: it has its own cases below.
const PATHS = ['/es', '/en'];
// 150 frames of the film at 45 a second, about 3.3 s from the first style: anything gone sooner than
// this after navigation was cut short.
const NATURAL_END_MS = 3300;
// Frame 135: the wordmark is whole and the fade has not begun.
const LATE_FRAME_MS = 3000;
// Well past the natural end, for a slow runner.
const GONE_WITHIN = { timeout: 15_000 };

function intro(page: Page) {
  return page.locator('[data-intro]');
}

/** Whether the intro is what a pointer meets in the middle of the window. */
function covers(page: Page) {
  return page.evaluate(() => Boolean(document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)?.closest('[data-intro]')));
}

/** What the server's HTML holds, read without running it. */
function servedPage(page: Page, html: string) {
  return page.evaluate(source => {
    const parsed = new DOMParser().parseFromString(source, 'text/html');
    const heading = parsed.querySelector('main h1');

    return {
      heading: heading?.textContent?.trim() ?? '',
      headingInIntro: Boolean(heading?.closest('[data-intro]')),
      intros: parsed.querySelectorAll('[data-intro]').length
    };
  }, html);
}

/** From here on, notes whether an intro is ever put into this document, however briefly. */
async function watchForReplay(page: Page) {
  await page.evaluate(() => {
    // Kept on the window: a full load would drop it, and with it the proof that this is one document.
    Object.assign(window, { introWatch: { replayed: false } });
    new MutationObserver(() => {
      if (document.querySelector('[data-intro]')) {
        Object.assign(window, { introWatch: { replayed: true } });
      }
    }).observe(document, { childList: true, subtree: true });
  });
}

async function expectNoReplay(page: Page) {
  // `undefined` here would mean the document was replaced, which is a load and not a navigation.
  expect(await page.evaluate(() => ('introWatch' in window ? window.introWatch : undefined))).toEqual({ replayed: false });
  await expect(intro(page)).toHaveCount(0);
}

for (const path of PATHS) {
  test(`${path} opens under the intro, which ends by itself and leaves the page`, async ({ page }) => {
    await page.goto(path);

    await expect(intro(page)).toBeVisible();
    await expect(intro(page)).toHaveAttribute('aria-hidden', 'true');
    expect(await covers(page)).toBe(true);

    await expect(intro(page)).toHaveCount(0, GONE_WITHIN);
    // Nobody touched anything, so it played to its end.
    expect(await page.evaluate(() => performance.now())).toBeGreaterThanOrEqual(NATURAL_END_MS);
    await expect(page.locator('h1')).toBeVisible();
  });

  test(`${path} has the page under the intro in the server’s HTML`, async ({ page, request }) => {
    const served = await servedPage(page, await (await request.get(path)).text());

    expect(served.intros).toBe(1);
    expect(served.heading).not.toBe('');
    expect(served.headingInIntro).toBe(false);
  });
}

for (const { path } of NOT_FOUND_PAGES) {
  test(`${path} is a 404 that opens with no intro`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(404);
    // Counted once, not waited for: an intro that played and left would satisfy a retrying check.
    expect(await intro(page).count()).toBe(0);
    expect(await covers(page)).toBe(false);
    await expect(page.locator('h1')).toBeVisible();
  });

  test(`${path} has no intro in the server’s HTML`, async ({ page, request }) => {
    const served = await servedPage(page, await (await request.get(path)).text());

    expect(served.intros).toBe(0);
    expect(served.heading).not.toBe('');
  });
}

test('moving around inside the site does not play it again', async ({ page }) => {
  await page.goto('/es');
  await expect(intro(page)).toHaveCount(0, GONE_WITHIN);
  await watchForReplay(page);

  await page.getByRole('contentinfo').locator('a[href="/es/sobre-nosotros"]').first().click();
  await expect(page).toHaveURL(/\/es\/sobre-nosotros$/);
  await expect(page.getByRole('main').locator('h1')).toBeVisible();
  await expectNoReplay(page);
});

test('changing language does not play it again', async ({ isMobile, page }) => {
  await page.goto('/es');
  await expect(intro(page)).toHaveCount(0, GONE_WITHIN);
  await watchForReplay(page);

  await switchTo(page, 'English', isMobile);
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expectNoReplay(page);

  await switchTo(page, 'Español', isMobile);
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expectNoReplay(page);
});

test('it plays again on a reload', async ({ page }) => {
  await page.goto('/es');
  await expect(intro(page)).toHaveCount(0, GONE_WITHIN);

  await page.reload();

  await expect(intro(page)).toBeVisible();
  expect(await covers(page)).toBe(true);
});

const SKIPS: [string, (page: Page, isMobile: boolean) => Promise<void>][] = [
  ['a key', page => page.keyboard.press('Escape')],
  [
    'a tap or a click',
    (page, isMobile) => {
      const { height, width } = page.viewportSize() ?? { height: 0, width: 0 };

      return isMobile ? page.touchscreen.tap(width / 2, height / 2) : page.mouse.click(width / 2, height / 2);
    }
  ]
];

for (const [name, act] of SKIPS) {
  test(`${name} cuts it short`, async ({ isMobile, page }) => {
    await page.goto('/es');
    await expect(intro(page)).toBeVisible();

    // Repeated because a press made before the script has attached its listeners is not heard.
    await expect(async () => {
      await act(page, isMobile);
      await expect(intro(page)).toHaveCount(0, { timeout: 500 });
    }).toPass({ timeout: 3000 });
    // Gone before it could have ended by itself: it was the visitor who ended it.
    expect(await page.evaluate(() => performance.now())).toBeLessThan(NATURAL_END_MS);
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByText(es.common.skipToContent)).toBeAttached();
  });
}

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const path of PATHS) {
    test(`${path} is shown at once, with no intro drawn`, async ({ page }) => {
      await page.goto(path);

      await expect(intro(page)).toBeHidden();
      expect(await intro(page).evaluateAll(elements => elements.map(element => getComputedStyle(element).display))).toEqual(['none']);
      expect(await covers(page)).toBe(false);
    });
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('it still ends by itself and leaves the page usable', async ({ page }) => {
    await page.goto('/es');
    await expect(intro(page)).toBeVisible();
    expect(await covers(page)).toBe(true);

    // The markup stays, hidden: with no script there is nothing to remove it.
    await expect(intro(page)).toBeHidden(GONE_WITHIN);
    expect(await covers(page)).toBe(false);

    await page.getByRole('contentinfo').locator('a[href="/es/sobre-nosotros"]').first().click();
    await expect(page).toHaveURL(/\/es\/sobre-nosotros$/);
  });
});

test.describe('inside the window', () => {
  test.skip(({ isMobile }) => isMobile, 'Widths are set by the spec; the desktop projects run it.');

  for (const width of [320, 390, 1280]) {
    test(`at ${width} px it adds no horizontal overflow and its logo is whole`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width });
      await page.goto('/es');
      await expect(intro(page)).toBeVisible();

      const measured = await page.evaluate(lateFrame => {
        const root = document.documentElement;
        const curtain = document.querySelector<HTMLElement>('[data-intro]');

        if (!curtain) {
          return null;
        }

        // A late frame, where the monogram and the whole wordmark are on screen.
        for (const animation of curtain.getAnimations({ subtree: true })) {
          animation.pause();
          animation.currentTime = lateFrame;
        }

        // html and body clip sideways, which would make any scroll width read clean.
        const unclip = new CSSStyleSheet();

        unclip.replaceSync('html, body { overflow: visible !important; }');
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, unclip];

        const box = curtain.getBoundingClientRect();
        // What is painted, not what only defines a mask or a shape to reuse.
        const logo = [...curtain.querySelectorAll('svg path')].filter(path => !path.closest('defs')).map(path => path.getBoundingClientRect());
        const withIntro = root.scrollWidth;

        curtain.style.display = 'none';

        return {
          left: box.left,
          logoLeft: Math.min(...logo.map(part => part.left)),
          logoParts: logo.length,
          logoRight: Math.max(...logo.map(part => part.right)),
          right: box.right,
          viewport: root.clientWidth,
          withIntro,
          withoutIntro: root.scrollWidth
        };
      }, LATE_FRAME_MS);

      expect(measured).not.toBeNull();
      expect(measured?.withIntro).toBe(measured?.withoutIntro);
      expect(measured?.left).toBeGreaterThanOrEqual(0);
      expect(measured?.right).toBeLessThanOrEqual(measured?.viewport ?? 0);
      expect(measured?.logoParts).toBeGreaterThanOrEqual(2);
      expect(measured?.logoLeft).toBeGreaterThanOrEqual(0);
      expect(measured?.logoRight).toBeLessThanOrEqual(measured?.viewport ?? 0);
    });
  }
});
