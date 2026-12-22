import { expect, test } from '@playwright/test';

import { en } from '../src/i18n/dictionaries/en';
import { es } from '../src/i18n/dictionaries/es';

import type { Locator, Page } from '@playwright/test';

// What a finger can hit, measured the only honest way: ask the browser which element is under
// each point, walking out from the target's centre until the answer changes. That counts a
// hit area grown by a pseudo-element, and it does not count any of it that a neighbour's area
// covers. Audit 0001, F-03 (under 24 px) and F-05 (under 44 px under a coarse pointer); since
// the owner's decision of 2026-12-22 (docs/decisions/0002) every target reaches 44 × 44 px
// under a finger, with elements moved where the room was not there.
//
// Phone project only: `(pointer: coarse)` is what turns the 44 px floor on.

interface HitArea {
  height: number;
  width: number;
}

async function hitArea(target: Locator): Promise<HitArea> {
  return target.evaluate(element => {
    // Centred in the viewport: a point off-screen has no element under it.
    element.scrollIntoView({ behavior: 'instant', block: 'center' });

    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const hits = (px: number, py: number) => {
      const found = document.elementFromPoint(px, py);

      return found !== null && (found === element || element.contains(found));
    };
    const reach = (dx: number, dy: number) => {
      let distance = 0;

      while (distance < 200 && hits(x + dx * (distance + 1), y + dy * (distance + 1))) {
        distance++;
      }

      return distance;
    };

    return { height: reach(0, -1) + reach(0, 1) + 1, width: reach(-1, 0) + reach(1, 0) + 1 };
  });
}

test.describe('targets under a coarse pointer', () => {
  test.skip(({ isMobile }) => !isMobile, 'Phone project: the coarse pointer is what is measured.');

  test.beforeEach(async ({ page }) => {
    await page.goto('/es');
    expect(await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)).toBe(true);
  });

  async function openDrawer(page: Page) {
    await page.getByRole('button', { name: es.common.openMenu }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    // Let the sheet finish sliding: a moving target measures against where it was.
    await page.waitForTimeout(800);

    return dialog;
  }

  test('the drawer’s language links reach 44 px each way', async ({ page }) => {
    const dialog = await openDrawer(page);

    for (const name of ['ES, Español', 'EN, English']) {
      const area = await hitArea(dialog.getByRole('link', { name }));

      expect(area.width, name).toBeGreaterThanOrEqual(44);
      expect(area.height, name).toBeGreaterThanOrEqual(44);
    }
  });

  test('the drawer’s e-mail link and service rows are 44 px tall', async ({ page }) => {
    const dialog = await openDrawer(page);

    expect((await hitArea(dialog.locator('a[href^="mailto:"]'))).height).toBeGreaterThanOrEqual(44);

    // The service sub-rows are 40 px on a 44 px pitch: they take the gap and reach 44.
    for (const row of await dialog.locator('ul ul a').all()) {
      expect((await hitArea(row)).height).toBeGreaterThanOrEqual(44);
    }
  });

  test('the team’s mail icons reach 44 px each way', async ({ page }) => {
    await page.goto('/es/sobre-nosotros');

    for (const icon of await page.getByRole('main').locator('a[href^="mailto:"]').all()) {
      const area = await hitArea(icon);

      expect(area.height).toBeGreaterThanOrEqual(44);
      expect(area.width).toBeGreaterThanOrEqual(44);
    }
  });

  test('the footer’s e-mail pill is 44 px tall, and its column links 44 × 44 px without overlapping', async ({ page }) => {
    for (const path of ['/es', '/en']) {
      await page.goto(path);
      const footer = page.getByRole('contentinfo');

      expect((await hitArea(footer.locator('a[href^="mailto:"]'))).height, path).toBeGreaterThanOrEqual(44);

      // The links open to a 44 px pitch under a finger. Measured per link, so an overlap
      // with the next one would show as a shortfall.
      for (const link of await footer.getByRole('navigation').getByRole('link').all()) {
        const area = await hitArea(link);
        const name = `${path} ${await link.innerText()}`;

        expect(area.height, name).toBeGreaterThanOrEqual(44);
        expect(area.width, name).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('on a touch screen wide enough for the desktop header, its links and languages reach 44 px', async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 1280 });

    for (const path of ['/es', '/en']) {
      await page.goto(path);
      const banner = page.getByRole('banner');

      for (const target of [...(await banner.getByRole('navigation').getByRole('link').all()), ...(await banner.getByRole('button').all())]) {
        if (!(await target.isVisible())) {
          continue;
        }

        const area = await hitArea(target);
        const name = `${path} ${(await target.getAttribute('aria-label')) ?? (await target.innerText())}`;

        expect(area.height, name).toBeGreaterThanOrEqual(44);
        expect(area.width, name).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('the home page’s call to advisors is 44 px tall in both languages', async ({ page }) => {
    for (const [path, name] of [
      ['/es', es.common.contactAdvisor],
      ['/en', en.common.contactAdvisor]
    ]) {
      await page.goto(path);
      expect((await hitArea(page.getByRole('main').getByRole('link', { name }))).height, path).toBeGreaterThanOrEqual(44);
    }
  });

  // Audit 0001, F-04: the site's own 404, and its two ways out.
  test('the 404’s way home and its link to contact reach 44 × 44 px in both languages', async ({ page }) => {
    for (const [path, copy] of [
      ['/es/no-existe', es],
      ['/en/no-such-page', en]
    ] as const) {
      await page.goto(path);
      const main = page.getByRole('main');

      for (const name of [copy.notFound.back, copy.notFound.contact]) {
        const area = await hitArea(main.getByRole('link', { name }));

        expect(area.height, `${path} ${name}`).toBeGreaterThanOrEqual(44);
        expect(area.width, `${path} ${name}`).toBeGreaterThanOrEqual(44);
      }
    }
  });
});
