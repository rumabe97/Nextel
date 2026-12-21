import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, vi } from 'vitest';

// No test may reach the network. The contact form's only I/O is a `fetch` to the Resend API;
// any spec that needs it replaces `fetch` with its own double. Anything that gets here
// anyway fails loudly instead of sending a real e-mail.
function refuseNetwork(input: RequestInfo | URL): Promise<Response> {
  const url = input instanceof Request ? input.url : String(input);

  return Promise.reject(new Error(`A test tried to reach the network: ${url}`));
}

// The mail settings are server-only and never committed. Each spec that needs them sets
// fake values; none inherits a real key from the shell that started the run.
const MAIL_SETTINGS = ['RESEND_API_KEY', 'CONTACT_EMAIL_TO', 'CONTACT_EMAIL_FROM'] as const;

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(refuseNetwork));

  for (const name of MAIL_SETTINGS) {
    vi.stubEnv(name, '');
  }
});

afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();

  // Only the DOM specs have a document to clean.
  if (typeof document !== 'undefined') {
    const { cleanup } = await import('@testing-library/react');
    cleanup();
  }
});
