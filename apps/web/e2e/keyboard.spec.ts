import { expect, test } from '@playwright/test';

import { es } from '../src/i18n/dictionaries/es';

import type { Page } from '@playwright/test';

// Keyboard only: no click, no tap. Each step presses Tab and asks where focus went.

async function tabUntil(page: Page, matches: () => Promise<boolean>, limit = 40) {
  for (let step = 0; step < limit; step++) {
    await page.keyboard.press('Tab');

    if (await matches()) {
      return step + 1;
    }
  }

  throw new Error(`Not reached within ${limit} Tab presses`);
}

// Visible focus means the focused control looks different from the same control unfocused:
// an outline or ring, or a change of border, colour or background. The contact fields draw no
// ring by design and mark focus with their underline colour, which this counts; whether that
// is enough contrast is measured in the audit, not here.
async function focusIsVisible(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement;

    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const box = element.getBoundingClientRect();

    if (box.width === 0 || box.height === 0) {
      return false;
    }

    const snapshot = () => {
      // Read the settled state, not the first frame of a transition towards it.
      for (const animation of element.getAnimations()) {
        animation.finish();
      }

      const style = getComputedStyle(element);

      return [
        style.outlineStyle === 'none' ? 'none' : `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`,
        style.boxShadow,
        style.borderTopColor,
        style.borderBottomColor,
        style.borderBottomWidth,
        style.backgroundColor,
        style.color,
        style.textDecorationLine
      ].join('|');
    };

    const focused = snapshot();
    element.blur();
    const unfocused = snapshot();
    element.focus({ focusVisible: true } as FocusOptions);

    return focused !== unfocused;
  });
}

test('the first Tab reaches the skip link, which moves on to the content', async ({ page }) => {
  await page.goto('/es');
  await page.keyboard.press('Tab');

  const skip = page.getByRole('link', { name: es.common.skipToContent });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contenido$/);
});

test('the main navigation is reached and followed by keyboard, with focus visible', async ({ isMobile, page }) => {
  test.skip(isMobile, 'The phone layout reaches the navigation through the drawer — next test.');

  await page.goto('/es');
  const about = page.getByRole('banner').getByRole('link', { name: es.nav.about });

  await tabUntil(page, () => about.evaluate(element => element === document.activeElement));
  expect(await focusIsVisible(page)).toBe(true);

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/es\/sobre-nosotros$/);
});

test('the services menu opens from the keyboard and its entries are reachable', async ({ isMobile, page }) => {
  test.skip(isMobile, 'Desktop header only.');

  await page.goto('/es');
  const trigger = page.getByRole('banner').getByRole('button', { name: es.nav.services });

  await tabUntil(page, () => trigger.evaluate(element => element === document.activeElement));
  await page.keyboard.press('Enter');

  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem').nth(1)).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('on a phone, the menu button is reached by keyboard and Escape closes the drawer it opens', async ({ isMobile, page }) => {
  test.skip(!isMobile, 'Phone layout only.');

  await page.goto('/es');
  const trigger = page.getByRole('button', { name: es.common.openMenu });

  await tabUntil(page, () => trigger.evaluate(element => element === document.activeElement));
  expect(await focusIsVisible(page)).toBe(true);
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: es.common.menuTitle });
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

// Audit 0001, F-02: vaul's `autoFocus` defaulted to false, so focus stayed on the trigger
// behind the overlay and the next Tab landed on the page underneath.
test('on a phone, opening the drawer by keyboard moves focus into it, keeps it there, and gives it back on close', async ({ isMobile, page }) => {
  test.skip(!isMobile, 'Phone layout only.');

  await page.goto('/es');
  const trigger = page.getByRole('button', { name: es.common.openMenu });

  await tabUntil(page, () => trigger.evaluate(element => element === document.activeElement));
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: es.common.menuTitle });
  // The dialog itself takes focus (a screen reader announces it by its name), so the first
  // Tab lands on the first entry rather than on a way out, and Tab never reaches the page below.
  const focusInside = () => dialog.evaluate(element => element.contains(document.activeElement));
  await expect(dialog).toBeVisible();
  await expect.poll(focusInside, { timeout: 2_000 }).toBe(true);

  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('link', { name: es.nav.home })).toBeFocused();

  for (let step = 0; step < 15; step++) {
    await page.keyboard.press('Tab');
    expect(await focusInside()).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the contact form is filled and sent from the keyboard alone', async ({ page }) => {
  await page.goto('/es/contacto');
  const form = es.contact.form;
  const name = page.getByRole('textbox', { exact: true, name: form.name });

  await tabUntil(page, () => name.evaluate(element => element === document.activeElement), 60);
  expect(await focusIsVisible(page)).toBe(true);

  await page.keyboard.type('Ada Lovelace');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { exact: true, name: form.email })).toBeFocused();
  await page.keyboard.type('ada@example.com');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { exact: true, name: form.phone })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { exact: true, name: form.message })).toBeFocused();
  await page.keyboard.type('Keyboard only, from start to finish.');
  await page.keyboard.press('Tab');

  const submit = page.getByRole('button', { name: form.submit });
  await expect(submit).toBeFocused();
  expect(await focusIsVisible(page)).toBe(true);

  await page.keyboard.press('Enter');
  await expect(page.getByText(form.success).first()).toBeVisible();
});
