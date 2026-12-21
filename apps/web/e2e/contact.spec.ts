import { expect, test } from '@playwright/test';

import { en } from '../src/i18n/dictionaries/en';
import { es } from '../src/i18n/dictionaries/es';
import { sentMail } from './support/site';

import type { Page } from '@playwright/test';

// The contact form end to end, against the production server. Its mail provider is the stub
// in support/mail-stub.mjs: what the form "sends" is read back from the stub's log, and no
// message ever leaves the machine.

const form = es.contact.form;

function field(page: Page, label: string) {
  return page.getByRole('textbox', { exact: true, name: label });
}

function uniqueToken(label: string) {
  return `${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function fillValid(page: Page, message: string) {
  await field(page, form.name).fill('Ada Lovelace');
  await field(page, form.email).fill('ada@example.com');
  await field(page, form.phone).fill('+34 600 000 000');
  await field(page, form.message).fill(message);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/es/contacto');
});

test('the browser stops an empty form before anything is sent', async ({ page }) => {
  const before = sentMail().length;

  await page.getByRole('button', { name: form.submit }).click();

  // Native validation is the first pass: the required fields report invalid and focus moves
  // to the first of them.
  await expect(field(page, form.name)).toBeFocused();
  expect(await field(page, form.name).evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
  await expect(page).toHaveURL(/\/es\/contacto$/);
  expect(sentMail().length).toBe(before);
});

test('the server refuses what the browser let through, field by field, and keeps what was typed', async ({ page }) => {
  const before = sentMail().length;

  // Switch the browser's own checks off to reach the server's, which are the source of truth.
  await page.locator('form').evaluate((element: HTMLFormElement) => {
    element.noValidate = true;
  });
  await field(page, form.name).fill('A');
  await field(page, form.email).fill('not-an-address');
  await field(page, form.message).fill('short');
  await page.getByRole('button', { name: form.submit }).click();

  for (const [label, message] of [
    [form.name, es.validation['name.min']],
    [form.email, es.validation['email.invalid']],
    [form.message, es.validation['message.min']]
  ] as const) {
    await expect(field(page, label)).toHaveAttribute('aria-invalid', 'true');
    await expect(field(page, label)).toHaveAccessibleDescription(message);
  }

  await expect(field(page, form.email)).toHaveValue('not-an-address');
  expect(sentMail().length).toBe(before);
});

test('a valid message is sent once, with the visitor as the reply address, and the form says so', async ({ page }) => {
  const token = uniqueToken('success');

  await fillValid(page, `We have a rooftop for a new site. ${token}`);
  await page.getByRole('button', { name: form.submit }).click();

  await expect(page.getByText(form.success).first()).toBeVisible();
  await expect(field(page, form.name)).toHaveValue('');

  const mine = sentMail().filter(mail => mail.text.includes(token));
  expect(mine).toHaveLength(1);
  expect(mine[0]?.reply_to).toBe('ada@example.com');
  expect(mine[0]?.to).toBe('E2E inbox <inbox@example.com>');
});

test('when the provider fails, the visitor is told where to write instead, and keeps the message', async ({ page }) => {
  const message = `Please call me back. E2E_PROVIDER_DOWN ${uniqueToken('outage')}`;

  await fillValid(page, message);
  await page.getByRole('button', { name: form.submit }).click();

  await expect(page.getByRole('alert').filter({ hasText: 'inbox@example.com' })).toBeVisible();
  await expect(field(page, form.message)).toHaveValue(message);
});

test('the English form answers in English', async ({ page }) => {
  await page.goto('/en/contact');
  await page.locator('form').evaluate((element: HTMLFormElement) => {
    element.noValidate = true;
  });
  await page.getByRole('button', { name: en.contact.form.submit }).click();

  await expect(field(page, en.contact.form.name)).toHaveAccessibleDescription(en.validation['name.min']);
});
