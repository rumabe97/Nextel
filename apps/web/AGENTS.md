# apps/web AGENTS.md

Main web application. Rules here are more specific than root `AGENTS.md` — both apply.

---

> **Status: scaffolded.** The Nextel Advisors marketing site is built out — seven routes, a
> shared `Header`/`Footer`, and one server action (`src/views/Contact/_actions/submitContact.ts`)
> writing through `core/controllers/ContactSubmission`. Use the contact route as the worked
> reference for the Forms and Server-actions sections below; it follows them literally.
>
> **The Proxy is the language router.** `src/proxy.ts` (Next 16's `proxy` file convention,
> formerly `middleware`) redirects, with a 307, every path without a language segment to the
> visitor's language: the `NEXT_LOCALE` cookie first, then `Accept-Language`, then Spanish
> (`i18n/config.ts`, `resolvePreferredLocale`). Its matcher skips `_next/` and anything with a
> dot, so files in `public/`, `robots.txt` and `sitemap.xml` are served, not redirected. Its
> spec is `src/proxy.test.ts`; the end-to-end `pages.spec.ts` checks the redirects. There is no
> session to refresh: the site has no login. A path that has a language passes through with one
> request header added, `x-nextel-locale`, for the single reader that has no params:
> `app/global-not-found.tsx`.
>
> **An address that matches no route gets the site's own 404** (`app/global-not-found.tsx`,
> behind `experimental.globalNotFound`): `SiteDocument` — the same `lang`, skip link, header and
> footer the `[locale]` layout draws — around `views/NotFound`, in the language of the address,
> Spanish when none is known; status 404, `noindex`. `[locale]/layout.tsx` and
> `[locale]/[slug]/page.tsx` set `dynamicParams = false`, so an unknown language or page is
> unmatched and lands there. A `not-found.tsx` under `[locale]` is never reached for such an
> address — that was audit 0001, F-04 — so there is none. `docs/decisions/0004`.
>
> **Every page has its own share image** (`[locale]/opengraph-image.tsx`,
> `[locale]/[slug]/opengraph-image.tsx`, drawn by `lib/ShareImage.tsx` from `lib/shareCard.ts`):
> 1200 × 630, the logo, the page's title or the home tagline, one glow. Satori reads no
> stylesheet and no WOFF2, so its colours are copies of tokens (held by `shareCard.test.ts`) and
> its Roboto weights are TTF files in `assets/share/` (provenance in its README). Image routes sit
> under no layout, so they are drawn on first request and cached, not prerendered.
>
> **User-facing copy is in Spanish and English**, from `src/i18n/dictionaries/`; a key in one
> dictionary is in the other. Code, comments and identifiers stay English.
>
> **Source of truth for the design** is the Figma file `dnaQwodte48movtUQnH9oX`, canvas
> "Main site". Note that its `05_Por qué Nextel` frame was never designed — the
> `/por-que-nextel` route is built from the "Presentación TelCo - Nextel" deck instead, so
> don't "correct" it against that frame.

## Stack

- Next.js 16 App Router, `src/` layout
- Absolute imports via `tsconfig.json` `paths` (no `baseUrl`, no `@` prefix):
  - `components/*` → `./src/components/*`
  - `hooks/*` → `./src/hooks/*`
  - `lib/*` → `./src/lib/*`
  - `styles/*` → `./src/styles/*` (used for `import 'styles/globals.css'` / `import 'styles/variables.css'` in `layout.tsx`)
- No utility class frameworks — Module CSS only

## Proxy (replaces Middleware in Next.js v16)

Next.js v16 renamed `middleware.ts` → `proxy.ts`; the exported function is `proxy`, not
`middleware`. With the `src/` layout the file is `src/proxy.ts` — this app's is the language
router described at the top of this file. A change to it keeps three things true: a path with
a language segment passes through, changed only by the `x-nextel-locale` request header the
404 reads, any other path gets a 307 to the same path under
the visitor's language, and the matcher never catches a file (anything with a dot) or
`_next/`. `src/proxy.test.ts` holds each of them.

## Directory layout

```
src/
  app/          — Next.js App Router pages, layouts, and server actions
  components/   — app-specific components (not shared with other apps)
  hooks/        — app-specific hooks
  lib/          — app-specific utilities
  styles/       — globals.css, variables.css
```

Before building a component here, check `packages/ui` first. If a component is reused in 2+ apps, it belongs in `packages/ui`, not here.

## Using core

Business logic lives in `packages/core`. Import controllers directly — never import repositories or entities from an app except for type-only imports.

```ts
// Server Component — fetch data directly
import { UserController } from 'core/controllers/User';

export default async function ProfilePage({ params }: { params: { id: string } }) {
  const user = await UserController.getUser({ id: params.id });
  return <Profile user={user} />;
}

// Server action — handle mutations
import { UserController } from 'core/controllers/User';
import { ConflictError, NotFoundError } from 'core/entities/Error';

export async function createUserAction(input: CreateUser) {
  try {
    return await UserController.createUser(input);
  } catch (error) {
    if (error instanceof ConflictError) return { error: 'Email already in use' };
    if (error instanceof NotFoundError) return { error: 'Not found' };
    throw error; // unexpected — let Next.js handle it
  }
}
```

**App boundaries (server actions and route handlers) are the only place that should `try/catch` domain errors.** Server Components can let errors propagate to the nearest `error.tsx`.

## Adding pages

Pages live in `src/app/`. Each route segment is a folder with a `page.tsx`:

```
src/app/
  page.tsx              — /
  about/
    page.tsx            — /about
  dashboard/
    layout.tsx          — shared layout for dashboard routes
    page.tsx            — /dashboard
    [id]/
      page.tsx          — /dashboard/:id
```

- Layouts (`layout.tsx`) handle shared UI — nav, sidebars, auth wrappers.
- Pages (`page.tsx`) are async Server Components by default — fetch data directly using core controllers.
- Add `'use client'` only when you need browser APIs, event handlers, or React state.

## Server vs. Client Components

See the canonical rule in [root AGENTS.md](../../AGENTS.md#server-vs-client-components--the-most-important-nextjs-app-router-rule). All of it applies here verbatim — not duplicated to avoid drift.

App-specific notes:

- `src/app/**/page.tsx` and `layout.tsx` are Server Components by default. Don't put `'use client'` on them; extract the interactive leaf into a sibling file.
- Forms in this app combine a Server Component page + a `'use client'` form component that calls `useActionState` — see the Forms section below for the canonical pattern.

## Server actions

Place actions in `src/app/actions/` or co-locate them in the relevant route folder as `actions.ts`.

```ts
'use server';

import { UserController } from 'core/controllers/User';

export async function createUser(input: CreateUser) {
  return UserController.createUser(input);
}
```

## Forms

This app uses **native `<form>` + React 19 `useActionState` + server actions**. There is no `Form` wrapper component in the DS, and we do not use a client-side form library (no react-hook-form, no Radix Form). The whole pattern is server-action-first: validation happens on the server, errors come back as state, and per-field errors are threaded into each `Input`'s `error` prop.

### The canonical pattern

**Action** — returns `{ values?, errors? }` for the form to re-render with:

```ts
// src/app/(public)/register/_actions/register.ts
'use server';

import { UserController } from 'core/controllers/User';

interface RegisterState {
  errors?: { email?: string; password?: string; _form?: string };
  values?: { email?: string };
}

export async function registerAction(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');

  const errors: NonNullable<RegisterState['errors']> = {};
  if (!email.includes('@')) errors.email = 'Enter a valid email address.';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (Object.keys(errors).length) return { errors, values: { email } };

  try {
    await UserController.createUser({ email, password });
    // …redirect on success
  } catch (error) {
    return { errors: { _form: 'Something went wrong. Try again.' }, values: { email } };
  }
  return {};
}
```

**Form component** — client component that wires `useActionState` into the DS Inputs:

```tsx
// src/app/(public)/register/RegisterForm.tsx
'use client';

import { useActionState } from 'react';
import { Input } from 'ui/components/Input';
import { Button } from 'ui/components/Button';
import { VStack } from 'ui/components/VStack';
import { registerAction } from './_actions/register';

export function RegisterForm() {
  const [state, action, isPending] = useActionState(registerAction, {});

  return (
    <form>
      <VStack gap="04">
        <Input defaultValue={state.values?.email} error={state.errors?.email} label="Email" name="email" required type="email" />
        <Input error={state.errors?.password} label="Password" name="password" required type="password" />
        {state.errors?._form && <p role="alert">{state.errors._form}</p>}
        <Button formAction={action} type="submit" disabled={isPending}>
          {isPending ? 'Submitting…' : 'Register'}
        </Button>
      </VStack>
    </form>
  );
}
```

### Rules

1. **Action returns `{ values?, errors? }`** — `values` lets the form re-render with the user's input preserved; `errors` is keyed by field name so each Input picks its own error from `state.errors?.<name>`.
2. **`<form>` is the native element.** No DS Form wrapper. The form's layout (gap between fields, button placement) is the consuming component's responsibility — use VStack or a CSS module for it.
3. **Use `<Button formAction={action}>`** to bind the action to a specific submit button. This also works for multi-action forms (Save vs. Save & Continue).
4. **Disable the submit while pending.** `isPending` from `useActionState`. Don't disable Inputs — users may want to fix something while the submit is in flight.
5. **Form-level errors** (e.g. "server error") go in a `role="alert"` paragraph, separate from per-field errors.
6. **Validation on the server is the source of truth.** Native `required` / `type="email"` / `pattern` are progressive enhancement — they catch trivial mistakes before the round-trip, but the server still validates.
7. **Don't reach for `react-hook-form`, `zod-form-data`, or Radix Form** unless you have a real need the canonical pattern can't meet. The canonical pattern handles 90% of forms with zero extra dependencies.

### Where validation logic lives

- **Server actions** validate input and shape the error response (above).
- **Heavy validation rules** (regex, business rules) live in `packages/core/controllers/*` so they're reusable. The action calls the controller, the controller throws a domain error, the action catches and maps to `errors`.
- **Native HTML attributes** (`required`, `type`, `pattern`, `minLength`) are a free first line of defense — use them.

## Styles

This app imports tokens in this order (defined in `src/app/layout.tsx`):

1. `ui/styles/colors` — palette primitives
2. `ui/styles/variables` — semantic tokens
3. `ui/styles/base` — shared CSS reset (do not duplicate its rules in `globals.css`)
4. `ui/styles/classnames` — shared utility classes
5. `styles/globals.css` — app-specific global styles only
6. `styles/variables.css` — app-level token overrides (must be last)

`src/styles/variables.css` is where all branding and token overrides go. To change the accent color, remap `--color-brand-01`–`--color-brand-12` to any palette scale. Never reference palette tokens (`--color-gray-*`, `--color-blue-*`, etc.) directly.

`src/styles/globals.css` is for app-specific styles only — the shared reset already lives in `ui/styles/base`.

## Environment variables

- Server-only vars: no `NEXT_PUBLIC_` prefix.
- Client-exposed vars: `NEXT_PUBLIC_` prefix — treat as public, never put secrets here.
- Declare expected env vars in `turbo.json` under `globalEnv` or task `env` so Turborepo can cache correctly.

## Testing

Two suites, two owners (`docs/reference/standards/testing.md` § 1):

- **Unit specs** (`pnpm --filter web test`, `test:coverage`) sit beside the code and are the
  code owner's: the locale Proxy, `i18n/config`, the dictionaries' shape, `siteUrl`, the sitemap
  and robots, navigation, the language switcher, and the contact form and its server action.
  Vitest, `node` by default; a component spec opts into the DOM with a
  `/** @vitest-environment jsdom */` docblock. `test/setup.ts` replaces `fetch` with one that
  refuses, and blanks the mail settings, so no spec can send a real e-mail — a spec that needs
  the Resend call stubs `fetch` itself and asserts on the request.
- **End-to-end** (`e2e/`, Playwright against a production build) belongs to the `tests` agent;
  its README says what each suite proves and how to run it.
- **Static Server Components** (pure markup) get no unit spec; the end-to-end suite renders
  every page.
- The coverage thresholds in `vitest.config.ts` are ratchets over the files it lists.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
