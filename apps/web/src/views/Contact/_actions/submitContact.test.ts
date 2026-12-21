import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDictionary } from 'i18n/getDictionary';

import { submitContactAction } from './submitContact';

// The action runs for real, through core's controller and the Resend repository. Only the
// network is replaced: `fetch` is a double that records the request and answers as Resend
// would, so nothing in this file can send an e-mail. The setup file refuses any other call.

const RESEND_URL = 'https://api.resend.com/emails';

interface Fields {
  email?: string;
  message?: string;
  name?: string;
  phone?: string;
}

const VALID: Required<Fields> = {
  email: 'ada@example.com',
  message: 'We have a rooftop for a new site and would like advice.',
  name: 'Ada Lovelace',
  phone: '+34 600 000 000'
};

function form(fields: Fields): FormData {
  const data = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    data.set(key, value);
  }

  return data;
}

function resendAnswers(response: Response) {
  const double = vi.fn<typeof fetch>(() => Promise.resolve(response));
  vi.stubGlobal('fetch', double);

  return double;
}

function configureMail() {
  vi.stubEnv('RESEND_API_KEY', 're_test_not_a_real_key');
  vi.stubEnv('CONTACT_EMAIL_TO', 'Nextel inbox <inbox@example.com>');
  vi.stubEnv('CONTACT_EMAIL_FROM', 'Web <web@example.com>');
}

describe('submitContactAction', () => {
  beforeEach(() => {
    // The generic failure path logs for the operator; keep the test output readable.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('sends one message to Resend and reports success, keeping nothing of the form', async () => {
    configureMail();
    const fetchDouble = resendAnswers(new Response('{"id":"1"}', { status: 200 }));

    const state = await submitContactAction('es', {}, form(VALID));

    expect(state).toEqual({ success: true });
    expect(fetchDouble).toHaveBeenCalledTimes(1);

    const [url, init] = fetchDouble.mock.calls[0] ?? [];
    expect(url).toBe(RESEND_URL);
    expect(init?.method).toBe('POST');

    const body: unknown = JSON.parse(String(init?.body));
    expect(body).toMatchObject({ from: 'Web <web@example.com>', reply_to: VALID.email, to: 'Nextel inbox <inbox@example.com>' });
  });

  it('treats an empty phone as no phone at all', async () => {
    configureMail();
    const fetchDouble = resendAnswers(new Response('{}', { status: 200 }));

    const state = await submitContactAction('en', {}, form({ ...VALID, phone: '' }));

    expect(state).toEqual({ success: true });
    expect(String(fetchDouble.mock.calls[0]?.[1]?.body)).not.toContain('+34');
  });

  it.each([
    ['name', { name: 'A' }, 'name.min'],
    ['name', { name: 'A'.repeat(121) }, 'name.max'],
    ['email', { email: 'not-an-address' }, 'email.invalid'],
    ['email', { email: '   ' }, 'email.invalid'],
    ['message', { message: 'Too short' }, 'message.min'],
    ['message', { message: 'x'.repeat(2001) }, 'message.max'],
    ['phone', { phone: '1'.repeat(41) }, 'phone.max']
  ] as const)('refuses a bad %s (%j) in the visitor’s language, keeps what they typed, and sends nothing', async (field, override, code) => {
    configureMail();
    const fetchDouble = resendAnswers(new Response('{}', { status: 200 }));
    const submitted = { ...VALID, ...override };

    for (const locale of ['es', 'en'] as const) {
      const state = await submitContactAction(locale, {}, form(submitted));

      expect(state.success).toBeUndefined();
      expect(state.errors?.[field]).toBe(getDictionary(locale).validation[code]);
      expect(state.values).toEqual(submitted);
    }

    expect(fetchDouble).not.toHaveBeenCalled();
  });

  it('reports every bad field at once', async () => {
    const state = await submitContactAction('en', {}, form({}));

    expect(state.errors).toMatchObject({
      email: getDictionary('en').validation['email.invalid'],
      message: getDictionary('en').validation['message.min'],
      name: getDictionary('en').validation['name.min']
    });
    expect(state.errors?.phone).toBeUndefined();
  });

  it('accepts what is valid once trimmed, rather than blaming the visitor for a pasted space', async () => {
    configureMail();
    resendAnswers(new Response('{}', { status: 200 }));

    const state = await submitContactAction('es', {}, form({ ...VALID, email: '  ada@example.com  ' }));

    expect(state).toEqual({ success: true });
  });

  it('gives a form-level message with the address to write to when mail is not configured, and calls nobody', async () => {
    vi.stubEnv('CONTACT_EMAIL_TO', 'inbox@example.com');
    const fetchDouble = resendAnswers(new Response('{}', { status: 200 }));

    const state = await submitContactAction('en', {}, form(VALID));

    expect(fetchDouble).not.toHaveBeenCalled();
    expect(state.errors?._form).toContain('inbox@example.com');
    expect(state.values).toEqual(VALID);
  });

  it.each([
    ['refuses the message', () => resendAnswers(new Response('{"message":"The domain is not verified"}', { status: 403 }))],
    [
      'cannot be reached',
      () => {
        const double = vi.fn<typeof fetch>(() => Promise.reject(new TypeError('fetch failed')));
        vi.stubGlobal('fetch', double);

        return double;
      }
    ]
  ])('when the provider %s, the visitor gets the generic message and none of the provider’s words', async (_case, arrange) => {
    configureMail();
    arrange();

    const state = await submitContactAction('es', {}, form(VALID));

    expect(state.errors?._form).toBe(getDictionary('es').contact.form.genericError.replace('{email}', 'inbox@example.com'));
    expect(JSON.stringify(state)).not.toMatch(/domain is not verified|fetch failed|HTTP|re_test/);
    expect(state.values).toEqual(VALID);
  });
});
