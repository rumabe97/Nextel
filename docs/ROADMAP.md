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
7. **Production domain unconfirmed**: `BASE_URL` in `apps/web/src/lib/siteUrl.ts` is a
   placeholder, so canonicals, hreflang, the sitemap and robots point at it.
8. **Not yet measured**: mobile Lighthouse ≥ 90 on every page, pages complete without script
   (the reveal and page-transition animations), nothing overflowing at 320px and 200% zoom,
   the design review against `design/README.md`, and an accessibility audit.
9. **Design tokens live in two places**: the repository's in `packages/ui/src/styles/` and the
   seed's in `design/tokens/`. Decide which one the review skill and the contrast check read.
10. **The site is dark-only** where the seed's rule asks for both schemes — keep it as a
    recorded decision or plan the light scheme.
11. **Seed documents that still speak of surfaces this repository does not have** (an API, a
    database, mobile, a local API in `/local-probe`, `REVIEW.md` § Data): read past them, or
    trim them in a seed update.
