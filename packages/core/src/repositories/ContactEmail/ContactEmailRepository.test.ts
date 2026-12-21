import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DatabaseOperationError } from 'core/entities/Error';
import { makeContactSubmission } from '#test/fixtures';
import { ContactEmailRepository } from './ContactEmailRepository';

// Mock fetch — repo tests never hit the real Resend API.
const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

describe('ContactEmailRepository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('RESEND_API_KEY', 're_test_key');
    vi.stubEnv('CONTACT_EMAIL_TO', 'inbox@nextel.com');
    vi.stubEnv('CONTACT_EMAIL_FROM', 'Nextel Advisors <web@nextel.com>');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('POSTs the rendered template to Resend with reply_to set to the visitor', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 });
    const input = makeContactSubmission();

    await ContactEmailRepository.send(input);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, options] = fetchMock.mock.calls[0] as [string, { body: string; headers: Record<string, string>; method: string }];
    expect(url).toBe('https://api.resend.com/emails');
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer re_test_key');

    const body: unknown = JSON.parse(options.body);
    expect(body).toMatchObject({
      from: 'Nextel Advisors <web@nextel.com>',
      reply_to: input.email,
      subject: `Nuevo mensaje de contacto — ${input.name}`,
      to: 'inbox@nextel.com'
    });
  });

  it('escapes HTML in user input before it reaches the template', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 });

    await ContactEmailRepository.send(makeContactSubmission({ message: '<script>alert(1)</script> nos interesa el servicio' }));

    const [, options] = fetchMock.mock.calls[0] as [string, { body: string }];
    const body: unknown = JSON.parse(options.body);

    if (typeof body !== 'object' || body === null || !('html' in body) || typeof body.html !== 'string') {
      throw new Error('Expected an html field in the request body');
    }

    expect(body.html).not.toContain('<script>');
    expect(body.html).toContain('&lt;script&gt;');
  });

  it('omits the phone row when phone is absent', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 });

    await ContactEmailRepository.send(makeContactSubmission({ phone: undefined }));

    const [, options] = fetchMock.mock.calls[0] as [string, { body: string }];
    expect(options.body).not.toContain('Teléfono');
  });

  it('throws DatabaseOperationError when the service is not configured', async () => {
    vi.stubEnv('RESEND_API_KEY', '');

    await expect(ContactEmailRepository.send(makeContactSubmission())).rejects.toThrow(DatabaseOperationError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws DatabaseOperationError when Resend rejects the message', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 422, text: async () => '' });

    await expect(ContactEmailRepository.send(makeContactSubmission())).rejects.toThrow(DatabaseOperationError);
  });

  // The three below cover failures that only ever show up on a deployed site: the local
  // .env is hand-edited, the hosted one is pasted into a dashboard.
  it("carries Resend's own explanation into the error, so a rejection is diagnosable from logs", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 403, text: async () => 'The domain is not verified' });

    await expect(ContactEmailRepository.send(makeContactSubmission())).rejects.toThrow(/The domain is not verified/);
  });

  // Audit 0001, F-16: the explanation is logged, and Resend's own messages can quote an
  // address ("You can only send testing emails to your own email address (…)"). Logs may not
  // hold one (security invariants), so every address in it is masked.
  it('masks any e-mail address in that explanation before it can reach a log', async () => {
    const body = JSON.stringify({
      message: 'You can only send testing emails to your own email address (owner@example.com). To send to visitor+tag@example.org, verify a domain.',
      name: 'validation_error',
      statusCode: 403
    });
    fetchMock.mockResolvedValueOnce({ ok: false, status: 403, text: async () => body });

    const error: unknown = await ContactEmailRepository.send(makeContactSubmission()).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(DatabaseOperationError);
    const message = error instanceof Error ? error.message : '';
    expect(message).toMatch(/HTTP 403/);
    expect(message).toMatch(/validation_error/);
    expect(message).toMatch(/verify a domain/);
    expect(message).not.toMatch(/@/);
  });

  it('names the variables that are missing rather than listing all three', async () => {
    vi.stubEnv('CONTACT_EMAIL_FROM', '');

    await expect(ContactEmailRepository.send(makeContactSubmission())).rejects.toThrow(/missing: CONTACT_EMAIL_FROM$/);
  });

  it('trims env values so a pasted trailing newline cannot corrupt the auth header', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test_key\n');
    vi.stubEnv('CONTACT_EMAIL_TO', ' inbox@nextel.com ');
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 });

    await ContactEmailRepository.send(makeContactSubmission());

    const [, options] = fetchMock.mock.calls[0] as [string, { body: string; headers: Record<string, string> }];
    expect(options.headers.Authorization).toBe('Bearer re_test_key');
    expect(JSON.parse(options.body)).toMatchObject({ to: 'inbox@nextel.com' });
  });

  it('throws DatabaseOperationError when the network call itself fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('ECONNREFUSED'));

    await expect(ContactEmailRepository.send(makeContactSubmission())).rejects.toThrow(DatabaseOperationError);
  });
});
