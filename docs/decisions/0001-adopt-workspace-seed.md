# 0001 — Adopt the workspace seed

- **Status**: accepted
- **Date**: 2026-12-21
- **Decided by**: the owner

## Context

The repository existed before the workspace seed: one Next.js site, two packages, its own
`AGENTS.md`, no CI, no agents. The seed brings the rules, the agent team, the gate, CI and the
English and leak checks.

## Decision

Adopt the seed at commit `2224bfaed9ac366c803184ae1581600a7ae3786c`, through
`scripts/seed-adopt.mjs` and the `/adopt-workspace` skill, in one change that installs the rules
and measures the repository against them without rewriting its code.

- **Kept**: agents `frontend`, `seo`, `accessibility`, `quality-reviewer`, `invariant-reviewer`,
  `architect`, `tests` (owning nothing until there is a suite); the skills `plan-project`,
  `execute-project`, `team`, `local-probe`, `release` and the Spec Kit ones; the web, SEO,
  accessibility, performance, clean-code, testing, security-invariant and stacks standards.
- **Left out**, because the site has no API, no database, no mobile app, no paid plans and no
  measurable core: agents `backend`, `mobile`, `migration-reviewer`, `legal`, `marketing`,
  `domain-evaluator` and their effort variants. The API, data and mobile standards stay as
  reference: other seed documents link to them, and they cost nothing unread.
- **The repository's own wins** for `turbo.json`, `pnpm-workspace.yaml`, the Prettier
  configuration (the seed's `.prettierrc.json` was dropped: the root `package.json` `prettier`
  key already configures it) and the scripts `dev`, `format`, `format:fix`, `build`, `lint`,
  `test`, `ts:check`. The seed's launcher is reachable as `pnpm start`.
- **Dependencies are not updated in this change**; a separate pull request did it first,
  because the audit found a critical advisory in the installed Next.js (118 findings → 2).
- Before this change was opened, `pnpm seed:update` brought the seed's next commit
  (`73bfa20`): known-red gate steps, and variants generated only for the agents that exist.

## Gate steps left out for now

- 2026-12-21 — `test:coverage` was out of `gate.full` (`pnpm test` ran instead): `packages/ui`
  was below its own thresholds (lines 90.51/93, functions 93.54/94, statements 90.7/91).
  **Back in the same day**: tests lifted `packages/ui` to 94.61/98.15/94.79 and its thresholds
  were raised to 94/97/94; `apps/web` gained its own suite and thresholds.
- 2026-12-21 — `deadcode` (knip) was out of `gate.full`: five findings in the repository's own
  code (`docs/ROADMAP.md` item 5). **Back in the same day**: the unused dependency, type and
  barrel re-exports were removed and knip was told why `packages/core/src/test/` is not dead.
- 2026-12-21 — `ci.e2e` was empty. **Set the same day**: it builds `apps/web` and runs the
  Playwright suite in `apps/web/e2e/` (`end-to-end` job, pull requests only).
- 2026-12-21 — `audit` was listed in `gate.allowRed` until the toolchain moved to pnpm 12, which
  honours `audit.ignore` in `pnpm-workspace.yaml`; the two `minimatch` 9 advisories are ignored there
  and the step passes.
- The `english` step is green: the one line of `README.md` that was in Spanish was translated.

## Conflicts between the repository's rules and the seed's — open, for the owner

1. **Dependencies** *(settled 2026-12-21)*: the eslint pin in `up:latest` is gone. eslint 10 and
   TypeScript 7 are held because their plugins' peer ranges exclude them, recorded with the
   lifting events in `docs/decisions/LOG.md`.
2. **Colour schemes** — *settled by the owner, 2026-12-21*: the design comes from Figma and
   it wins. It is dark-only, so the site is; nothing asks it for a light scheme.
3. **Design tokens** — *settled by the owner, 2026-12-21*: the repository's
   (`packages/ui/src/styles/`), written from the Figma file, are the design system. The
   seed's `design/tokens/` were removed from this repository; the seed's review skill
   (`design/apple-web-design/`) stays as the judge of craft and accessibility, measured
   against the Figma source.
4. **Toolchain** *(settled 2026-12-21)*: pnpm 12 and `engines.node` `>=24`.
5. **Coverage thresholds are ratchets** in the seed *(settled 2026-12-21)*: `packages/ui` is over
   its own again and they were raised; `apps/web` has its own.

Settled while merging, because the repository's text was untrue: "all user-facing copy is in
Spanish" became "bilingual, Spanish by default" (the site has an English dictionary); the
Drizzle and Supabase documentation tables were dropped (no database, no auth).

## Consequences

`pnpm seed:update` brings later seed changes from this commit on. The edits made here to seed
files (`effort-variants.mjs`, `ownership.json`, `.worktreeinclude`, `docs/reference/deployment.md`)
are what an update has to merge around. The repository's own `knip.config.ts` now ignores the
seed's tooling (`.claude/`, `design/`, `scripts/`), which nothing imports by design. The gate ends green with its one known-red step printed, so the `pre-push` hook
(`pnpm hooks:install`) is safe to enable. The conformance gap is `docs/ROADMAP.md`.
