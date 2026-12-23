# Deployment

> **Purpose**: where the site runs, which variable it needs, how a change reaches production and
> how to undo it. **Audience**: agents. **Committed**: yes. **Maintained by**: agents draft, owner
> approves. Written at the seed's adoption (2026-12-21); every line marked **hypothesis** was
> inferred, not read from the host, and waits for the owner to confirm.
>
> **Never write a secret value, a connection string or a credential here.** Names, places and
> consequences only. Update this file in the same change that invalidates it.

## 1. Hosting

| Surface | What it is | Host | Deployed from |
| --- | --- | --- | --- |
| Web (`apps/web`) | Next.js 16, statically generated pages + one server action + the Proxy | Vercel — **hypothesis** (the privacy policy names Vercel Inc. as host; `next.config.js` tunes Vercel's caching) | `main` — **hypothesis** (Vercel's Git integration) |
| Mail | Resend REST API | Resend | n/a |

No database, no API, no storage. **Confirmed** on 2026-12-21: a merge into `main` produces one
production deployment reported to GitHub, served at the address in `workspace.config.json`
§ `production.pages` (a `*.vercel.app` address — the final domain is still the owner's to set).

## 2. Environment variables

### 2.1 Web (`apps/web`) — server-only

| Variable | Public to the browser? | Where it is set | What breaks without it |
| --- | --- | --- | --- |
| `RESEND_API_KEY` | no | Vercel project settings, production scope | the contact form cannot send |
| `CONTACT_EMAIL_TO` | no (but its value is **shown on the site** — footer, mobile menu, legal pages) | same | the form cannot send; the page shows the built-in fallback address |
| `CONTACT_EMAIL_FROM` | no | same; must be a sender on a domain verified in Resend | the form cannot send |

Template: `apps/web/.env.example`. Listed in `turbo.json` § `globalEnv`. `CONTACT_EMAIL_TO` is
read at build time for the static pages: changing it needs a redeploy.

### 2.2 CI

None. The build runs without the variables (the public address falls back) and nothing in CI
sends mail.

## 3. How production is reached

- **Only a green pull request** — once the owner sets the ruleset on `main` with the required
  checks `checks` and `end-to-end` (`workspace.config.json` § `ci.required`). Not set at adoption.
- Agents never deploy by hand and never write to production.
- Dependency updates: Dependabot (`.github/dependabot.yml`). Auto-merge of green patch and minor
  updates (`.github/workflows/dependabot-automerge.yml`) is OFF until the owner sets the repository
  variable `AUTOMERGE=on`; majors always wait for a person.

## 4. What each deploy does — **hypothesis**

```
1. pnpm install, next build (static pages for both locales)
2. publish the new version
```

## 5. Post-deploy smoke check

`scripts/smoke.mjs` asks production what a visitor, a crawler and a shared link would: the
twelve pages in their language, the redirect from `/`, the site's own 404 for an address that
is not a page, the sitemap, `robots.txt` and the home page's share image. It writes nothing and
needs no secret; run it by hand with `node scripts/smoke.mjs`.

`.github/workflows/production.yml` runs it after every production deployment and every hour,
and opens one issue on a wrong answer — **once the owner sets the repository variable
`SMOKE=on`** (Settings → Secrets and variables → Actions → Variables). `WEB_URL` is optional:
without it the script asks the Vercel address, and it is the variable to set when the domain
exists. No `API_URL`: there is no API.

## 6. Rollback

**The owner's act**: promote the previous deployment from Vercel's dashboard. Nothing to undo in
data — the site stores none.

## 7. Go-live checklist — the owner's

- [ ] Production domain confirmed; `BASE_URL` in `apps/web/src/lib/siteUrl.ts` set to it.
- [ ] The three variables of § 2.1 set in production; a test submission reaches the inbox.
- [ ] `CONTACT_EMAIL_FROM` on a domain verified in Resend.
- [ ] Ruleset on `main` with the required checks; secret scanning and push protection on.
- [x] `workspace.config.json` § `production`: `deployments` and `pages` filled (2026-12-21, with the host's own address; update `pages` with the final domain).
- [ ] Privacy policy reviewed by the owner (it names Vercel and Resend as processors).
