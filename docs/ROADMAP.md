# Roadmap

> **Purpose**: what comes next, in order, and why. **Audience**: the owner and agents.
> **Committed**: yes. **Maintained by**: agents draft, owner orders. Started at the seed's
> adoption (2026-12-21); each item becomes a project through `/plan-project`.

## Conformance work — what the repository does not yet meet

Measured when the workspace seed was adopted (`docs/decisions/0001-adopt-workspace-seed.md`).
Most important first.

1. **Known vulnerabilities: 2 moderate** (were 118, with remote code execution in the
   installed Next.js; closed on 2026-12-21 by updating every dependency inside its declared
   major). The two left are `minimatch` 9 under the lint tooling, with no patched release in
   that major: listed in `gate.allowRed`.
2. **Eight majors behind** (eslint 10, TypeScript 7, Vitest 5, jsdom, `@types/node`,
   `@testing-library/jest-dom`, `@stylistic/eslint-plugin`, `@vitest/coverage-istanbul`), and
   the toolchain: `packageManager` pins pnpm 9.0.0, which ignores scoped overrides for implicit
   peers and `auditConfig`, and `engines.node` says `>=18` where Next.js 16 needs 20. One
   project: move pnpm and Node first, then the majors one at a time; settle the eslint pin in
   `up:latest` there.
3. *(done 2026-12-21)* Text not in English: the one line of `README.md` was translated.
4. **`packages/ui` coverage below its own thresholds**: lines 90.51% (93%), functions 93.54%
   (94%), statements 90.7% (91%). Out of `gate.full` until it holds.
5. **Dead code** (`pnpm deadcode`): `packages/core/eslint.config.js`,
   `packages/core/src/test/fixtures.ts`, `packages/ui/test/setup.ts` reported unused (likely knip
   entry configuration rather than dead files), the unused dependency
   `@radix-ui/react-primitive` and the unused exported type `Side` in
   `packages/ui/src/components/Dropdown/Dropdown.tsx`. Out of `gate.full` until it is clean.
6. **No tests in `apps/web`** and no end-to-end suite: the contact form, the locale proxy and
   the slug mapping are unproven in a browser. `ci.e2e` is empty; the `tests` agent owns nothing.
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
