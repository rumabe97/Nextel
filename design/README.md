# The design system

> **Purpose**: what every surface that somebody sees is built from and reviewed against —
> the tokens, the themes, and the review that decides whether a screen is finished.
> **Audience**: `frontend`, `mobile`, `accessibility`, and the kickoff. **Committed**: yes.
> **Maintained by**: agents draft, the owner approves.

Two things live here, and they do different jobs.

| Directory | What it is | Its job |
| --- | --- | --- |
| `apple-web-design/` | The owner's design skill: principles, component guidance, a CSS library with tokens, an accessibility checklist and a review protocol, built on Apple's Human Interface Guidelines adapted to the web | **The judge.** Every change to what somebody sees is reviewed with it |
| `tokens/` | The token layer a product is actually built on: a raw palette, semantic variables, a reset, utility classes, motion — and an example of five themes | **The material.** Components read semantic tokens and nothing else |

The skill is usually also installed globally on the owner's machine
(`~/.claude/skills/apple-web-design`); this copy is what makes the workspace complete on
any machine and in any agent's worktree. When both exist they must be the same version:
`design/apple-web-design/CHANGELOG.md` says which this is.

## The rules

1. **Tokens only.** No hard-coded colour, size, radius, shadow or duration. A component
   never names a palette step (`--color-gray-*`) or a theme: it reads the semantic layer
   (`--background-01`, `--foreground-02`, `--color-brand-fill`, `--space-04`…).
2. **Every theme defines every token**, as a value; both schemes and forced colours keep
   working; a contrast check runs over every declared text/background pair.
3. **Nothing overflows or is clipped** — any width from 320px, any theme, any language,
   200% zoom. One hit fails the change.
4. **No two buttons stacked in one card or row**; one primary action per view.
5. **A control is 44px tall under `(pointer: coarse)`**, measured by what a finger hits.
6. **When a design sheet exists, the screen looks like the sheet**, except where a later
   decision changed it.
7. Semantic HTML first; the framework's official styling mechanism (scoped styles or CSS
   modules); no utility-class framework unless the owner chose one at kickoff — and then
   its theme is generated **from these tokens**, never beside them.

## The token files

| File | Holds | Rule |
| --- | --- | --- |
| `tokens/colors.css` | The raw palette, one `:root` block, every colour as `light-dark()` | Never referenced by a component or an app |
| `tokens/variables.css` | Semantic tokens: spacing, type scale, radii, sizes, surfaces, text, borders, states, shadows, motion, z-index, the brand scale | The only variables components reference |
| `tokens/base.css` | The shared reset | Imported once per app |
| `tokens/classnames.css`, `tokens/motion.css` | Shared utility classes and motion utilities | Optional |
| `tokens/app-variables.example.css` | An app's overrides of what does not change with a theme: type scale, rhythm, corners | A starting point |
| `tokens/themes.example.css` | Five themes as `data-theme` blocks, plus automatic and forced-colours blocks | An example of the shape; a product derives its own |

Import order in an app: palette → semantic tokens → reset → utilities → motion → the app's
globals → the app's overrides → the themes (last).

## Installing — what `/kickoff-workspace` does

- **Web**: the token files go into the shared UI package (or the web surface when there is
  only one), imported in the order above, through the framework's official global-style
  entry. A theme switch stores its choice under one key, set before first paint by an
  inline script; that key goes in `workspace.config.json` § design.
- **Branding**: an app without themes remaps the brand scale in its overrides and gets dark
  mode from the palette; an app with themes gives every colour token a value in every
  theme block. A brand colour and a mood from the owner are turned into themes whose every
  pair passes contrast — then the owner chooses among them, looking at real screens.
- **Mobile**: the same tokens, generated, never retyped — one source, one script, one
  output per platform (a TypeScript theme object for React Native, a `ThemeData` and
  extensions for Flutter, a Compose theme, an asset catalogue for SwiftUI), with the
  platform's own type scale and its dynamic text size respected. Spacing and radii keep
  their names so a design note means the same thing on every surface.
- **A design source** (a file, a URL, sheets): its values become token values; its
  components become components that read tokens. A value in the design with no token gets
  a token, not a literal.

## Review — every change to what somebody sees

1. Build it against the tokens; state every state — empty, loading, error, disabled, long
   content, the longest language.
2. **Review with the `apple-web-design` skill** (REVIEW mode on what you touched; AUDIT
   for a whole screen): its protocol, its anti-pattern list, its accessibility checklist.
   Findings are P0–P3 with evidence.
3. **Fix every P0 and P1 in the same change.** A P2 is fixed or written down with a reason.
4. **Look at it**: `/local-probe` at 320, 390 and 1280px, light and dark, every theme and
   language — and compare to the design sheet when there is one.
5. The verdict (PASS / WARN / FAIL, and what was not seen) goes in the hand-back and in the
   pull request's `## Checked`.

Without the skill on a machine, the review is the same list read from
`apple-web-design/references/review-protocol.md` — never skipped.

## Mobile

The principles carry over — purpose, hierarchy, restraint, tokens, accessibility as
quality — and the platform's own guidelines decide the rest: Apple's HIG on iOS, Material
on Android, each with its native navigation, controls and gestures. A mobile screen is
reviewed against `docs/reference/standards/mobile.md` and on a real device before it is
called done.
