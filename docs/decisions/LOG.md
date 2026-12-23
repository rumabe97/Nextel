# Decisions log

> **Purpose**: dated one-line decisions below the bar of a full record — who decided, what,
> and why in a clause. A decision that constrains future work gets its own
> `NNNN-slug.md` (copy `TEMPLATE.md`) and a line here pointing at it. **Audience**: agents
> and the owner. **Committed**: yes. **Maintained by**: agents, as decisions land; newest last.

<!-- - YYYY-MM-DD — (owner) What was decided, because why. → 0001 when it has a record. -->

- 2026-12-21 — (owner) Adopt the workspace seed at 2224bfa, scoped to what fits a web; dependencies updated in a separate pull request. → [0001](./0001-adopt-workspace-seed.md)
- 2026-12-21 — (owner: "update everything possible") Toolchain on pnpm 12 and Node 24; jsdom 31, Vitest 5 with its coverage plugin, jest-dom 8, `@types/node` 26 and the stylistic plugin 6 taken. Held, in `update.ignoreDeps` and `.github/dependabot.yml`: **eslint 10 and `@eslint/js` 10** because `eslint-plugin-react` 7.37.5 (latest) declares eslint `^9.7` at most (lifted when it declares 10; the eslint pin in `up:latest` is gone, replaced by this hold); **TypeScript 7** because typescript-eslint 8.76.0 (latest) declares typescript `<6.1.0` (lifted when its range includes 7). → [0001](./0001-adopt-workspace-seed.md)
- 2026-12-22 — (owner: "do all three: the translations, the contrast, and moving the elements") The site departs from the Figma source: every word from the dictionaries, every text/background pair at WCAG AA through a white-text fill token (`#1E7191`), and every target 44 × 44 px under a finger, moving elements where needed. → [0002](./0002-depart-from-figma-for-contrast-targets-and-copy.md)
- 2026-12-22 — (owner: option (a)) The desktop header's brand-coloured words use step 11 (`#6DC2E3`, `--color-brand-on-image`) and the transparent header carries a 27 % page-colour wash fading at its lower edge (`--gradient-header-wash`); the lighter colour alone was measured across 1024–1920 px and left six words under 4.5. → [0003](./0003-lighter-header-active-colour-and-wash-over-imagery.md)
- 2026-12-22 — (owner: may they be made without new artwork? yes, from what the site has) The site's 404 and its share images are composed from the existing logo, tokens, type, glow and components, because the Figma source has neither; the Figma file should gain both. → [0004](./0004-compose-the-404-and-share-image-from-the-existing-design.md)
- 2026-12-22 — (owner: "put the temporary Vercel one") `BASE_URL` is `https://nextel-web-dev.vercel.app` until the production domain exists, replacing a placeholder on a domain that belongs to somebody else; canonicals, hreflang, the sitemap, robots, structured data and share images follow from that one line.
- 2026-12-23 — (owner: "yes, do it") The end-to-end suite also runs in Firefox and in WebKit at desktop and iPhone size — WebKit on CI only, behind `E2E_WEBKIT=1`, because its system libraries take root to install — and the contact address shown when `CONTACT_EMAIL_TO` is unset is the company's own inbox, no longer one on somebody else's domain.
- 2026-12-23 — The header wash of `0003` is 33 %, not 27 %: the first run of the suite in WebKit measured the grey inactive language at 4.35:1 over the home image at 1056 px (4.49 at 30 %), where Chromium read 4.62. The owner's choice (colour plus wash) is unchanged; the value is still the weakest that passes, now in every engine the suite runs.
- 2026-12-23 — (owner: "yes, do it") `scripts/smoke.mjs` exists, so the production watch can be switched on; it stays off until the owner sets the repository variable `SMOKE=on`.
