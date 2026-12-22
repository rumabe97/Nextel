# Roadmap

> **Purpose**: what comes next, in order, and why. **Audience**: the owner and agents.
> **Committed**: yes. **Maintained by**: agents draft, owner orders. Started at the seed's
> adoption (2026-12-21); each item becomes a project through `/plan-project`.

## Conformance work — what the repository does not yet meet

Measured when the workspace seed was adopted (`docs/decisions/0001-adopt-workspace-seed.md`).
Most important first.

1. *(done 2026-12-21)* Known vulnerabilities: none open. 118 were closed by updating every
   dependency inside its declared major; the two `minimatch` 9 advisories with no patched release
   are ignored through `audit.ignore` in `pnpm-workspace.yaml` (pnpm 12 honours it), and
   `gate.allowRed` is empty.
2. *(done 2026-12-21, two held)* Toolchain on pnpm 12 and Node 24; jsdom 31, Vitest 5 and its
   coverage plugin, jest-dom 8, `@types/node` 26 and the stylistic plugin 6 taken. **Held**:
   eslint 10 (`eslint-plugin-react` declares eslint `^9.7` at most) and TypeScript 7
   (typescript-eslint declares `<6.1.0`) — reasons and lifting events in `docs/decisions/LOG.md`.
3. *(done 2026-12-21)* Text not in English: the one line of `README.md` was translated.
4. *(done 2026-12-21)* `packages/ui` coverage: lines 90.51 → 94.61, functions 93.54 → 98.15,
   statements 90.7 → 94.79, branches 80.91 → 83.95; thresholds raised to 94/97/94/83.
   `test:coverage` is back in `gate.full`.
5. *(done 2026-12-21)* Dead code: the unused `@radix-ui/react-primitive`, the `Side` type and the
   web app's unused props re-exports removed; knip told why `packages/core/src/test/` and
   `apps/web/e2e/support/` are not dead. `deadcode` is back in `gate.full`.
6. *(done 2026-12-21)* `apps/web` has unit specs (Proxy, language rules, dictionaries, sitemap
   and robots, contact form and action) and a Playwright suite in `apps/web/e2e/` against the
   production build, run by CI's `end-to-end` job through `ci.e2e`; the `tests` agent owns it.
7. **Production domain unconfirmed**: `BASE_URL` in `apps/web/src/lib/siteUrl.ts` is, since
   2026-12-22, the address Vercel serves the site at — temporary, the owner's choice — so
   canonicals, hreflang, the sitemap, robots and the share images name a host the site is
   really on. The one line changes again when the domain exists.
8. *(measured 2026-12-21)* Lighthouse mobile, overflow at every width and at 200 % text,
   pages without script, axe and a read-through: `docs/reference/audits/0001-site-quality-2026-12-21.md`.
   The design review against the Figma source is still not done. What it found to fix is
   the next section.
9. *(settled by the owner, 2026-12-21)* The design is the Figma file: its tokens
   (`packages/ui/src/styles/`) are the design system and the seed's were removed.
10. *(settled by the owner, 2026-12-21)* The site is dark-only because the design is.
11. **Seed documents that still speak of surfaces this repository does not have** (an API, a
    database, mobile, a local API in `/local-probe`, `REVIEW.md` § Data): read past them, or
    trim them in a seed update.

## From the site-quality audit of 2026-12-21 — P0 and P1

`docs/reference/audits/0001-site-quality-2026-12-21.md` has the measurements, the files and the
smallest change for each. **(a)** is the implementation's to fix; **(b)** is the Figma design's,
for the owner to decide — nobody restyles it on their own.

- **At launch (a)** — `BASE_URL` is the temporary Vercel address (2026-12-22; before, a
  placeholder on somebody else's domain): it becomes the production domain when there is one
  (item 7).
- *(fixed 2026-12-22, `f802a2d`)* **P1 (a) F-01** — at 200 % text, content is cut off on every page at 320 and 390 px: the
  footer (an unbreakable e-mail address in `1fr` tracks), the contact section, the Why stats,
  the About team grid (`minmax(14rem, …)`), the home positioning block, the services tab
  headings, the drawer's e-mail link.
- *(fixed 2026-12-22, `9c3c199`)* **P1 (a) F-02** — the phone drawer opened from the keyboard does not take focus (vaul's
  `autoFocus` is off in `packages/ui`'s Drawer).
- *(fixed 2026-12-22, `77551d3`; the drawer's ES link reaches 33 × 45 px)* **P1 (a) F-03** — touch targets under 24 px: the drawer's language links (39 × 16, 21 × 16)
  and the team members' mail icons (16 × 16).
- *(fixed 2026-12-22, `c1bb34d`, the owner's decision `0002`)* **P1 (b) D-01** — white on Primary `#2793C1` is 3.48:1 under text smaller than 24 px: the
  contact submit, the services tab lead, the Why CTA. Now on `--color-brand-fill` (`#1E7191`), 5.49:1.
- *(fixed 2026-12-22, `c1bb34d`, `0002`)* **P1 (b) D-02** — text over the contact skyline photograph: the `h1` and eyebrow in Primary,
  the required asterisks and the field labels fall under their contrast minimum. A stronger overlay.

### Section (a), the rest — 2026-12-22

On branch `audit-implementation-fixes`; each finding's own line in the audit names its commit.
Fixed: F-05 (targets to 44 px, the footer column links to 34), F-06, F-07 (no `og:image` yet),
F-08, F-10 (hardened, not reproduced), F-11 (in part), F-12, F-13, F-14, F-15, F-16, and the
stale Proxy note in `apps/web/AGENTS.md`. At the normal text size nothing drawn moved: 72
screenshots pixel-identical to `origin/main`.

Left, each for the owner:

- *(fixed 2026-12-22, `a6f83fc`, composed from the existing design, `0004`)* **F-04** — the site's own 404 needs a design.
- *(fixed 2026-12-22, `c1bb34d`)* **F-09** — the skip link's fill: `#1E7191`, 5.49:1.
- *(fixed 2026-12-22, `a6f83fc`, composed from the existing design, `0004`)* **F-07** — an `og:image` needs artwork. Its URLs wait on the production domain (item 7).
- *(fixed 2026-12-22, `59c7528`)* **Found while fixing, not in the audit** — Spanish left hard-coded in shared components on
  the English pages: the service cards' link label ("Ver …"), the services card button
  ("Contactar"; its link, which led Spanish visitors to a 404, is fixed in the same branch), and the team icons' names ("Escribir a …",
  "… en LinkedIn"). All from the dictionaries now.

### The owner's three visible changes — 2026-12-22

The owner chose to depart from the Figma source (`docs/decisions/0002`), on branch
`translations-contrast-targets`: every word from the dictionaries (`59c7528`); every
text/background pair at WCAG AA through a white-text fill token, the footer gradient, the contact
overlay and the hero watermark (`c1bb34d`); every target 44 × 44 px under a finger, moving the
drawer's EN 7 px and opening the footer links to a 44 px pitch (`71ffaee`). Measured in the
audit's re-measure section.

Left, each for the owner:

- ~~**D-03, the desktop header over imagery**~~ — decided in `0003` and done on branch
  `header-active-contrast`: the header's brand words in step 11 over a 27 % wash under the
  transparent header; every header word on every page reads 4.5:1 or more at 1024–1920 px
  (worst 4.62, was 2.18).
- **The Figma file** should be updated to match `0002` and `0003`, so the source stays one.

