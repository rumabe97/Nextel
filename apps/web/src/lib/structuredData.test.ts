import { describe, expect, it } from 'vitest';

import { BASE_URL } from 'lib/siteUrl';

import { organizationJsonLd, toJsonLdScript } from './structuredData';

describe('organizationJsonLd', () => {
  it('describes the company with what the page shows, at the page’s own address', () => {
    expect(organizationJsonLd('en', { description: 'Telecom consultancy.', email: 'hello@example.com' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      description: 'Telecom consultancy.',
      email: 'hello@example.com',
      name: 'Nextel Advisors',
      url: `${BASE_URL}/en`
    });
  });
});

describe('toJsonLdScript', () => {
  it('escapes < so a value can never close the script element', () => {
    expect(toJsonLdScript({ name: '</script><script>alert(1)</script>' })).not.toContain('<');
    expect(JSON.parse(toJsonLdScript({ name: '<b>' }))).toEqual({ name: '<b>' });
  });
});
