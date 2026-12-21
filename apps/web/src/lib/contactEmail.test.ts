import { describe, expect, it, vi } from 'vitest';

import { getContactEmail } from './contactEmail';

describe('getContactEmail', () => {
  it('shows the fallback address when the inbox is not configured, never "undefined"', () => {
    expect(getContactEmail()).toBe('info@nextel.com');

    vi.stubEnv('CONTACT_EMAIL_TO', '   ');
    expect(getContactEmail()).toBe('info@nextel.com');
  });

  it('shows the configured inbox, trimmed of what a dashboard paste leaves behind', () => {
    vi.stubEnv('CONTACT_EMAIL_TO', ' hola@example.com\n');

    expect(getContactEmail()).toBe('hola@example.com');
  });

  it('unwraps the bare address from a display-name form, which a mailto cannot use', () => {
    vi.stubEnv('CONTACT_EMAIL_TO', 'Nextel Advisors < hola@example.com >');

    expect(getContactEmail()).toBe('hola@example.com');
  });
});
