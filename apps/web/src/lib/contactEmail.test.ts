import { describe, expect, it, vi } from 'vitest';

import { getContactEmail } from './contactEmail';

describe('getContactEmail', () => {
  it('falls back to an address on the company’s own domain', () => {
    expect(getContactEmail()).toMatch(/@nexteladv\.es$/);
  });

  it('shows the fallback address when the inbox is not configured, never "undefined"', () => {
    expect(getContactEmail()).toBe('Administracion@nexteladv.es');

    vi.stubEnv('CONTACT_EMAIL_TO', '   ');
    expect(getContactEmail()).toBe('Administracion@nexteladv.es');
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
