# End-to-end suite — `apps/web/e2e/`

> **Purpose**: what the browser suite proves about the site, how to run it, and what it
> cannot see. **Audience**: the `tests` agent (sole owner of this directory) and anyone asking
> it for a case. **Committed**: yes. **Maintained by**: the `tests` agent, in the same change
> that makes any line here untrue.

Playwright (`@playwright/test`) against a **production build** of `apps/web`, served by
`next start` on port **3107** — never the dev server, never port 3000. Every spec runs in each
project: `desktop` (Chrome, 1280 × 800) and `mobile` (Chrome emulating a Pixel 7, touch,
412 px), because the header is a different component on each side of 64rem, and `firefox`
(1280 × 800).

## What each suite proves

| Spec                   | Proves                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intro.spec.ts`        | The logo intro (`docs/decisions/0005`), met as a visitor meets it: it covers `/es` and `/en` on load, hidden from assistive technology, ends by itself no sooner than 3.3 s and leaves the DOM; the server's HTML has the page's heading outside it. Neither 404 has it, on load or in the server's HTML. It does not come back on client navigation or on a language switch, in the same document, and does on reload. A key, and a tap or click, end it before it could end alone. Under reduced motion it is not drawn. Without JavaScript it still ends and the page is usable. At 320, 390 and 1280 px it adds no scroll width (with the root's clipping lifted) and its logo is inside the window (not the phone project).                                                                                                                                                                                                                                                                                                                                                                                                                |
| `pages.spec.ts`        | Every page in both languages answers 200, carries `lang` of its language, has exactly one visible `h1`, a title and one `main`. `/` redirects (307) to Spanish for a visitor who states no language and to English for an English browser; an unprefixed Spanish path lands on its page. Each page's meta description is the one its dictionary gives it, and English terms on the Spanish services page carry `lang="en"`. A slug from the other language and an unknown page are 404, and every kind of unknown address — an unknown page, the other language's slug, a deeper path, a file-like address — gets the site's own 404 in the server's HTML: `lang` of the address's language (Spanish when none is known), header, one `main`, footer, title, `noindex`, one `h1`, a link home and one to contact; an unprefixed one is redirected first. The 404 is not in the sitemap. Each page carries `og:image` 1200 × 630 with its alt and the large X card, and every page's image answers 200 as a 1200 × 630 PNG, one per page and language. `robots.txt`, the sitemap and files in `public/` are served, not redirected by the Proxy. |
| `language.spec.ts`     | On every page, the switcher (header on desktop, drawer on a phone) lands on the **same page** in the other language. The choice is remembered: a later visit to `/` goes to it even though the browser asks for Spanish. Each page links its translations with `hreflang`, itself and `x-default`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `contact.spec.ts`      | The browser's own checks stop an empty form and nothing is sent. With those switched off, the server refuses each bad field with its message tied to the field (`aria-invalid`, accessible description) and keeps what was typed. A valid message is sent **once**, to the configured inbox, with the visitor as reply address, and the form says so and empties. A provider failure shows the alert with the address to write to, and the message survives. The English form answers in English.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `keyboard.spec.ts`     | Keyboard only: the first Tab is the skip link and it works; the main navigation and the services menu are reached and operated; on a phone the menu button is reached, the drawer it opens takes focus and keeps it, and Escape closes it and gives focus back; the contact form is filled and sent without a pointer. Focus is visible at every stop (the focused control differs from itself unfocused).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `reflow.spec.ts`       | With the browser's own text size at 200 % (`Page.setFontSizes`, which moves `rem` media queries as a reader's setting does), at 320 and 390 px, on every page and in the open drawer: no box that carries text or is a control runs past the viewport or is cut off by an ancestor that clips. Measured per element (`support/overflow.ts`), because `html` and `body` clip horizontal overflow and the document's own width always reads clean. Then the home headline in each language, resized in one tab through every width from 320 to 1440 px in steps of 16, up and back down: its rows fit after every step. Desktop project only; the spec sets its widths, and measures with reduced motion so a reveal still sliding in is not read as overflow.                                                                                                                                                                                                                                                                                                                                                                                    |
| `targets.spec.ts`      | On the phone project, with `(pointer: coarse)` confirmed: what a finger can actually hit, found by asking the browser which element is under each point outward from a target's centre — so a hit area grown by a pseudo-element counts, and any part a neighbour covers does not. The drawer's language links, the team's mail icons and the footer's column links reach 44 × 44 px; so do the desktop header's links and languages on a touch screen 1280 px wide (`docs/decisions/0002`), and the 404's way home and its link to contact in both languages.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `contrast.spec.ts`     | WCAG AA contrast (`docs/decisions/0002`): axe's `color-contrast` rule finds nothing on any page; each fill that carries white text (skip link, services tabs, contact submit, Why call to action) is 4.5:1 at rest, hovered and focused; and the words over the contact page's photograph and the footer's gradient pass against the pixels behind them — the text made transparent, its ink box screenshot, the 10th-percentile ratio checked; and every word of the desktop header passes the same way over each page's image at 1024, 1056, 1216, 1280, 1664 and 1920 px (`0003`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `translations.spec.ts` | Every page carries no word of the other language — in its text or in the attributes a screen reader or tooltip reads (`aria-label`, `alt`, `title`, `placeholder`) — and the words once hard-coded in components are there in both languages.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `motion.spec.ts`       | With `prefers-reduced-motion: reduce`, on every page after scrolling it end to end: no animation is running, nothing under a reveal is left transparent, and the hero video is never loaded. Checked to fail without the preference (49 animations running on the home page).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

No case is marked `test.fail()`. The two known defects once pinned that way, both recorded in
`docs/reference/audits/0001-site-quality-2026-12-21.md`, are fixed and their cases assert the
fix: the phone drawer's focus (2026-12-21) and Next's bare 404 for an unknown page (F-04,
2026-12-22).

**The intro is taken off everywhere else.** It covers every page but the 404 for about 3.3 s on
each load, so every
other spec imports `test` and `expect` from `support/test.ts`, not from `@playwright/test`: the
fixture adds a constructed stylesheet that hides `[data-intro]`, changing neither the document
nor the visitor's motion preference. A new spec about a page does the same. Only `intro.spec.ts`
imports Playwright's own.

**The 404 in every sweep.** `support/site.ts` lists one unknown address per language
(`NOT_FOUND_PAGES`); `SWEPT_PATHS` is every page plus those, and it is what the reflow, contrast
(axe and the header sweep), translation and motion sweeps visit. `targets.spec.ts` holds its two
links to 44 × 44 px, and `contrast.spec.ts` its pill to 4.5:1 in every state.

## No mail leaves the machine

The server is started with `NODE_OPTIONS=--import e2e/support/mail-stub.mjs`, which replaces
its `fetch` before Next.js loads: a POST to `api.resend.com` is written to a JSON-lines log
(`E2E_MAIL_LOG`, by default in the system temp directory) and answered 200 — or 503 when the
message contains `E2E_PROVIDER_DOWN` — and any other request to a host that is not this
machine is refused. `playwright.config.ts` also sets fake `RESEND_API_KEY`,
`CONTACT_EMAIL_TO` and `CONTACT_EMAIL_FROM`, so a developer's own `.env` is never what the
server reads. Addresses are on `example.com`.

## Run it

```bash
pnpm --filter web build            # the suite serves .next/ — build first, every time the app changes
pnpm --filter web e2e              # Chrome at desktop and phone size, and Firefox; one worker
pnpm --filter web e2e contact      # one spec
pnpm --filter web e2e --project=mobile
```

Locally the two Chrome projects use the machine's Google Chrome (`channel: 'chrome'`);
elsewhere, set `E2E_BROWSER_CHANNEL=chromium` after
`pnpm --filter web exec playwright install chromium`. The `firefox` project needs
`pnpm --filter web exec playwright install firefox` once. The two WebKit projects, `safari`
and `iphone`, exist only with `E2E_WEBKIT=1`: WebKit needs system libraries that take root
to install on Linux, so by default it runs on CI alone. The 200 % text sweep runs in
Chromium only — the reader's text size is set through its protocol. Port: `E2E_PORT`. Failure traces land in
`e2e/.results/` (ignored by git); open one with `pnpm --filter web exec playwright show-trace <zip>`.

**One run at a time**, and nothing else heavy beside it: the suite starts its own server and
a browser, and refuses to reuse a server already on its port (that one would not have the
mail stub loaded).

## How CI differs

The `end-to-end` job runs `ci.e2e` from `workspace.config.json`: it installs Playwright's
Chromium, Firefox and WebKit with their system libraries, builds the app, and runs the suite
with `E2E_BROWSER_CHANNEL=chromium E2E_WEBKIT=1` — all five projects. One retry on CI; none
locally. The build there has no mail settings, so the address printed on pages is the
fallback, the company's own inbox; no spec depends on it.

## Open oddities

- The suite has no database and creates nothing, so there is nothing to clean up; the mail
  log is append-only and each spec finds its own message by a unique token.
- The production build bakes `CONTACT_EMAIL_TO` from the build environment into the static
  pages, so locally the footer shows whatever your `.env` says while the server action uses
  the fake inbox.
