// Asks production the questions a person would, the minute a deploy finishes and every hour.
//
// Usage: node scripts/smoke.mjs                 WEB_URL overrides the origin
//   exit 0 — every answer is right;  exit 1 — at least one is not, each named.
//
// CI proves the code; this proves the deployment: that the site is up, that every page is
// there in both languages, that an address which is not a page says so, and that what a
// crawler and a shared link read is served. `.github/workflows/production.yml` runs it and
// opens an issue on a wrong answer.
//
// Nothing here writes, submits the contact form, or needs a secret.
const WEB = (process.env.WEB_URL || 'https://nextel-web-dev.vercel.app').replace(/\/$/, '');
const TIMEOUT_MS = 20_000;

const PAGES = {
  en: ['', '/about-us', '/services', '/why-nextel', '/contact', '/privacy-policy'],
  es: ['', '/sobre-nosotros', '/servicios', '/por-que-nextel', '/contacto', '/politica-de-privacidad'] // english-ok: the Spanish pages' addresses
};

const failures = [];
let asked = 0;

async function ask(name, url, check) {
  asked += 1;

  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const body = await response.text();
    const wrong = await check(response, body);

    if (wrong) failures.push(`${name} — ${wrong}  (${url})`);
  } catch (error) {
    failures.push(`${name} — no answer: ${error.message}  (${url})`);
  }
}

const is = status => response => (response.status === status ? null : `expected ${status}, got ${response.status}`);
const marked = lang => body => (new RegExp(`<html\\b[^>]*\\blang="${lang}"`).test(body) ? null : `the page is not marked lang="${lang}"`);
const page = lang => (response, body) => is(200)(response) || marked(lang)(body) || (/<h1[\s>]/.test(body) ? null : 'the page has no h1');

await Promise.all([
  // Every page, in both languages.
  ...Object.entries(PAGES).flatMap(([lang, paths]) => paths.map(path => ask(`page /${lang}${path}`, `${WEB}/${lang}${path}`, page(lang)))),

  // The bare address sends a visitor to a language.
  ask('/ redirects to a language', `${WEB}/`, response =>
    [307, 308].includes(response.status) && /\/(es|en)$/.test(response.headers.get('location') || '') ? null : `expected a redirect to /es or /en, got ${response.status}`
  ),

  // An address that is not a page says so, in its language, and asks not to be indexed.
  ...['es', 'en'].map(lang =>
    ask(`an unknown address under /${lang} is the site's own 404`, `${WEB}/${lang}/smoke-no-such-page`, (response, body) =>
      is(404)(response) || marked(lang)(body) || (/<meta name="robots" content="noindex/.test(body) ? null : 'the 404 does not say noindex')
    )
  ),
  ask('a slug from the other language is a 404', `${WEB}/en/sobre-nosotros`, is(404)),

  // What a crawler reads.
  ask('sitemap', `${WEB}/sitemap.xml`, (response, body) =>
    is(200)(response) || (body.includes('/es/contacto') && body.includes('/en/contact') ? null : 'the contact pages are not in it')
  ),
  ask('robots', `${WEB}/robots.txt`, (response, body) => is(200)(response) || (/Sitemap:\s*https?:\/\/\S+\/sitemap\.xml/.test(body) ? null : 'it names no sitemap')),

  // What a shared link shows: the home page names an image, and the image is served.
  ask('the share image of /es', `${WEB}/es`, async (response, body) => {
    const address = body.match(/property="og:image" content="([^"]+)"/)?.[1];

    if (!address) return 'the page names no og:image';

    const image = await fetch(address.replaceAll('&amp;', '&'), { signal: AbortSignal.timeout(TIMEOUT_MS) });

    await image.arrayBuffer();

    if (image.status !== 200) return `the image answered ${image.status}  (${address})`;

    return (image.headers.get('content-type') || '').startsWith('image/') ? null : `the image is served as ${image.headers.get('content-type')}`;
  })
]);

if (failures.length > 0) {
  console.error(`[smoke] ${failures.length} of ${asked} answers are wrong:\n`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`[smoke] ${asked} of ${asked} answers are right — ${WEB}`);
