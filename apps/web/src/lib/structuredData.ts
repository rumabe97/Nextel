import { absoluteUrl } from 'lib/siteUrl';

import type { Locale } from 'i18n/config';

export interface OrganizationFacts {
  description: string;
  email: string;
}

/**
 * The company as search engines read it: schema.org `Organization`, from facts the page
 * itself shows (the footer's address, the home page's own description), so it claims nothing
 * a visitor cannot see. Audit 0001, F-13.
 */
export function organizationJsonLd(locale: Locale, facts: OrganizationFacts) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    description: facts.description,
    email: facts.email,
    name: 'Nextel Advisors',
    url: absoluteUrl('home', locale)
  };
}

/** Serialised for a `<script type="application/ld+json">`, with `<` escaped so no value can
 *  close the script element (the Next.js JSON-LD guide's own advice). */
export function toJsonLdScript(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
