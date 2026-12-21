// Loaded into the production server the end-to-end suite starts (`node --import`), before
// Next.js. It replaces the server's `fetch` so the contact form's call to the Resend API is
// answered here and never leaves the machine:
//
// - a POST to api.resend.com is written, one JSON line per message, to E2E_MAIL_LOG and
//   answered 200 — or 503 when the message contains E2E_PROVIDER_DOWN, so a spec can prove
//   what a visitor sees when the provider fails;
// - any other request to a host that is not this machine is refused, so a real send cannot
//   happen by some other road.
//
// Next.js wraps the global fetch when it starts; it wraps this one, so every server-side call
// still ends here.
import { appendFileSync } from 'node:fs';

const LOG = process.env.E2E_MAIL_LOG;
const PROVIDER_DOWN = 'E2E_PROVIDER_DOWN';
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

if (!LOG) {
  throw new Error('[e2e mail stub] E2E_MAIL_LOG is not set; refusing to start a server that could send mail.');
}

const realFetch = globalThis.fetch;

globalThis.fetch = async function stubbedFetch(input, init) {
  const url = new URL(input instanceof Request ? input.url : String(input));

  if (url.hostname === 'api.resend.com') {
    const body = typeof init?.body === 'string' ? init.body : '';

    if (body.includes(PROVIDER_DOWN)) {
      return new Response('{"message":"stubbed outage"}', { headers: { 'content-type': 'application/json' }, status: 503 });
    }

    appendFileSync(LOG, `${body}\n`);

    return new Response('{"id":"e2e-stub"}', { headers: { 'content-type': 'application/json' }, status: 200 });
  }

  if (!LOCAL_HOSTS.has(url.hostname)) {
    throw new TypeError(`[e2e mail stub] refused a request to ${url.hostname}`);
  }

  return realFetch(input, init);
};
