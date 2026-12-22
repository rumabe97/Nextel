import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { en } from '../src/i18n/dictionaries/en';
import { es } from '../src/i18n/dictionaries/es';
import { SWEPT_PATHS } from './support/site';

import type { Locator, Page } from '@playwright/test';

// WCAG AA contrast, decided by the owner on 2026-12-22 (docs/decisions/0002): 4.5:1 for text,
// 3:1 for large text (24px, or 18.66px bold) and for a control's boundary.
//
// On a flat ground the browser's own numbers are enough: axe computes them, and the fills
// that carry white text are checked here in every state they take. Over a photograph or a
// gradient no rule can know the ground, so it is measured: the text is made transparent, its
// ink box is screenshot, and the 10th percentile of the ratio against every sampled pixel is
// what must pass — the ground behind 90 % of the words is at least that good.

interface Rgb {
  b: number;
  g: number;
  r: number;
}

function luminance({ b, g, r }: Rgb): number {
  const channel = (value: number) => {
    const v = value / 255;

    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(one: Rgb, other: Rgb): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);

  return (light + 0.05) / (dark + 0.05);
}

function parse(colour: string): Rgb {
  const [r = 0, g = 0, b = 0] = (colour.match(/[\d.]+/g) ?? []).map(Number);

  return { b, g, r };
}

/** The colours the browser computed for a filled control right now. */
async function fillContrast(target: Locator): Promise<number> {
  const { background, color } = await target.evaluate(element => {
    const style = getComputedStyle(element);

    return { background: style.backgroundColor, color: style.color };
  });

  return ratio(parse(color), parse(background));
}

/** The 10th-percentile ratio of a text's colour against the pixels behind its words. */
async function groundContrast(page: Page, target: Locator): Promise<number> {
  await target.scrollIntoViewIfNeeded();
  const colour = await target.evaluate(element => getComputedStyle(element).color);
  const clip = await target.evaluate(element => {
    const range = document.createRange();

    range.selectNodeContents(element);
    const box = range.getBoundingClientRect();
    element.style.setProperty('color', 'transparent', 'important');
    // An icon or a marker inside the box is not the ground the words sit on.
    for (const child of element.querySelectorAll<HTMLElement | SVGElement>('*')) {
      child.style.setProperty('visibility', 'hidden', 'important');
    }

    return { height: box.height, width: box.width, x: box.left, y: box.top };
  });
  const png = await page.screenshot({ animations: 'disabled', clip });

  await target.evaluate(element => {
    element.style.removeProperty('color');
    for (const child of element.querySelectorAll<HTMLElement | SVGElement>('*')) {
      child.style.removeProperty('visibility');
    }
  });

  const pixels = await page.evaluate(async base64 => {
    const image = new Image();

    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement('canvas');

    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');

    context?.drawImage(image, 0, 0);

    return Array.from(context?.getImageData(0, 0, canvas.width, canvas.height).data ?? []);
  }, png.toString('base64'));

  const text = parse(colour);
  const alpha = (colour.match(/[\d.]+/g) ?? []).map(Number)[3] ?? 1;
  const ratios: number[] = [];

  for (let index = 0; index < pixels.length; index += 4) {
    const ground = { b: pixels[index + 2] ?? 0, g: pixels[index + 1] ?? 0, r: pixels[index] ?? 0 };
    // Translucent text is drawn over this very pixel: compare what is actually painted.
    const ink = {
      b: text.b * alpha + ground.b * (1 - alpha),
      g: text.g * alpha + ground.g * (1 - alpha),
      r: text.r * alpha + ground.r * (1 - alpha)
    };

    ratios.push(ratio(ink, ground));
  }

  ratios.sort((a, b) => a - b);

  return ratios[Math.floor(ratios.length * 0.1)] ?? 0;
}

test.describe('contrast', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const { path } of SWEPT_PATHS) {
    test(`${path}: axe finds no text under its contrast floor`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();

      expect(results.violations.flatMap(violation => violation.nodes.map(node => node.target.join(' ')))).toEqual([]);
    });
  }

  test('the fills that carry white text pass 4.5:1 at rest, under the pointer and with focus', async ({ page, isMobile }) => {
    await page.goto('/es');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: es.common.skipToContent });

    await expect(skip).toBeFocused();
    expect(await fillContrast(skip)).toBeGreaterThanOrEqual(4.5);

    await page.goto('/es/servicios');
    for (const tab of await page.getByRole('main').locator('article[id] h3').all()) {
      expect(await fillContrast(tab)).toBeGreaterThanOrEqual(4.5);
    }

    const controls: [string, Locator][] = [
      ['/en/contact', page.getByRole('button', { name: en.contact.form.submit })],
      ['/en/why-nextel', page.getByRole('main').getByRole('link', { name: en.common.contactAdvisor })],
      ['/en/no-such-page', page.getByRole('main').getByRole('link', { name: en.notFound.back })]
    ];

    for (const [path, control] of controls) {
      await page.goto(path);
      expect(await fillContrast(control), `${path} at rest`).toBeGreaterThanOrEqual(4.5);
      const rest = await control.evaluate(element => getComputedStyle(element).backgroundColor);

      if (!isMobile) {
        await control.hover();
        await expect.poll(() => control.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(rest);
        expect(await fillContrast(control), `${path} hovered`).toBeGreaterThanOrEqual(4.5);
      }

      await control.focus();
      expect(await fillContrast(control), `${path} focused`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('the words over the contact page’s photograph pass over its lightest and darkest parts', async ({ page }) => {
    for (const [path, copy] of [
      ['/es/contacto', es],
      ['/en/contact', en]
    ] as const) {
      await page.goto(path);
      const main = page.getByRole('main');
      const checks: [string, Locator, number][] = [
        ['eyebrow', main.getByText(copy.contact.eyebrow, { exact: true }), 4.5],
        ['heading', main.getByRole('heading', { level: 1 }), 3],
        ...[copy.contact.form.name, copy.contact.form.email, copy.contact.form.phone, copy.contact.form.message].map(
          (label): [string, Locator, number] => [label, main.locator('label').filter({ hasText: label }).first(), 4.5]
        )
      ];

      for (const [name, target, floor] of checks) {
        expect(await groundContrast(page, target), `${path} ${name}`).toBeGreaterThanOrEqual(floor);
      }
    }
  });

  // The header is transparent over each page's opening image, and the image is cropped
  // differently at every width: Primary held at 1280 and fell to 2.18:1 at 1056. The widths are
  // the edge of the desktop header, the worst found for each page, and the common screens.
  // docs/decisions/0003.
  for (const width of [1024, 1056, 1216, 1280, 1664, 1920]) {
    test(`every word of the desktop header passes 4.5:1 over each page’s image at ${width}px`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'the desktop header only exists from 64rem; the drawer is a flat panel');
      test.setTimeout(120_000);
      await page.setViewportSize({ height: 900, width });
      const failures: string[] = [];

      for (const { path } of SWEPT_PATHS) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        // Every element in the header that holds words of its own, as it is painted at the top.
        const count = await page.evaluate(() => {
          let index = 0;

          for (const element of document.querySelectorAll('header *')) {
            const ownWords = Array.from(element.childNodes).some(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
            const style = getComputedStyle(element);
            const box = element.getBoundingClientRect();

            if (!ownWords || style.visibility === 'hidden' || style.display === 'none' || box.width < 2 || box.top > 120) continue;
            element.setAttribute('data-header-word', String(index++));
          }

          return index;
        });

        expect(count, `${path} has header words`).toBeGreaterThan(0);

        for (let index = 0; index < count; index++) {
          const word = page.locator(`[data-header-word="${index}"]`);
          const contrast = await groundContrast(page, word);

          if (contrast < 4.5) failures.push(`${path} "${await word.innerText()}" ${contrast.toFixed(2)}`);
        }
      }

      expect(failures).toEqual([]);
    });
  }

  test('the footer’s words pass over its gradient', async ({ page }) => {
    await page.goto('/en');
    const footer = page.getByRole('contentinfo');

    expect(await groundContrast(page, footer.getByText(en.footer.taglineSecondary, { exact: true })), 'tagline').toBeGreaterThanOrEqual(4.5);

    for (const link of await footer.getByRole('navigation').getByRole('link').all()) {
      expect(await groundContrast(page, link), await link.innerText()).toBeGreaterThanOrEqual(4.5);
    }
  });
});
