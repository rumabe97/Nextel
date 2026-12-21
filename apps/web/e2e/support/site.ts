import { existsSync, readFileSync } from 'node:fs';

import { LOCALES, PAGE_KEYS, pathFor } from '../../src/i18n/config';
import { MAIL_LOG } from '../../playwright.config';

import type { Locale, PageKey } from '../../src/i18n/config';

export interface SitePage {
  locale: Locale;
  page: PageKey;
  path: string;
}

/** Every page of the site in every language, from the same slug map the app routes by. */
export const SITE_PAGES: SitePage[] = LOCALES.flatMap(locale => PAGE_KEYS.map(page => ({ locale, page, path: pathFor(page, locale) })));

export interface SentMail {
  from: string;
  reply_to: string;
  subject: string;
  text: string;
  to: string;
}

function isSentMail(value: unknown): value is SentMail {
  return typeof value === 'object' && value !== null && 'reply_to' in value && 'text' in value;
}

/** What the stubbed provider was asked to send during this run. */
export function sentMail(): SentMail[] {
  if (!existsSync(MAIL_LOG)) {
    return [];
  }

  return readFileSync(MAIL_LOG, 'utf8')
    .split('\n')
    .filter(line => line.trim() !== '')
    .map((line): unknown => JSON.parse(line))
    .filter(isSentMail);
}
