# Architecture

> **Purpose**: the shape of the system and the invariants every change keeps. **Audience**:
> agents and the owner. **Committed**: yes. **Maintained by**: agents, in the same change that
> makes it untrue. Written at the seed's adoption (2026-12-21) from the code; lines marked
> *(inferred)* were not verified.

## Shape

```
browser ──► apps/web (Next.js 16 App Router, statically generated per locale)
               │  proxy.ts: picks the locale for "/" and unprefixed paths
               │  server action submitContact
               ▼
            packages/core  controllers → repositories ──► Resend REST API (mail)
            packages/ui    React components + design tokens (CSS Modules)
```

- **One surface**: `apps/web`. Pages under `src/app/[locale]/` and `[locale]/[slug]/` are
  prerendered with `generateStaticParams` (SSG); `robots.txt`, `sitemap.xml` and the icon are
  static. The Proxy (Next.js 16's middleware) runs on every request for locale routing.
- **`packages/core`**: Zod entities, static repository objects that own all external I/O, and
  controllers with the rules. The app imports controllers only.
- **`packages/ui`**: the component library (Radix-based wrappers) and the four-file token
  system in `src/styles/`. The app overrides tokens in `apps/web/src/styles/variables.css`.
- **i18n**: `apps/web/src/i18n/` — `config.ts` (locales, localised slugs, locale negotiation),
  one dictionary per language, `getDictionary.ts`.
- **Hosting**: Vercel *(inferred from the privacy policy and `next.config.js`)*.

## Invariants

1. **No personal data is stored.** A contact submission lives only in the request and the mail.
2. **The Resend key and mail settings are server-only** — never `NEXT_PUBLIC_`, never sent to
   the browser. `CONTACT_EMAIL_TO` is also the public address shown on the site, read on the
   server and passed down as a prop.
3. **Every form input is validated in `core`** before anything leaves the server.
4. **Nothing internal reaches a response, and no log carries a submission or an address.**
5. **Every page exists in both languages**, with the same slug mapping feeding hreflang, the
   sitemap and the language switcher (`i18n/config.ts`).
6. **The canonical origin is one constant** (`apps/web/src/lib/siteUrl.ts`, `BASE_URL`) — at
   adoption still a placeholder until the production domain is confirmed.
