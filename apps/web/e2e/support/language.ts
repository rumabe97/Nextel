import type { Page } from '@playwright/test';

// The switcher sits in the header on a desktop and inside the drawer on a phone.
export async function switchTo(page: Page, language: 'English' | 'Español', isMobile: boolean) {
  if (isMobile) {
    await page.getByRole('button', { name: /menú|menu/i }).click();
    await page.getByRole('dialog').getByRole('link', { name: language }).click();

    return;
  }

  await page.getByRole('banner').getByRole('link', { name: language }).click();
}
