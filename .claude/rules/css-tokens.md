---
paths:
  - '**/*.css'
  - 'apps/web/src/**'
  - 'packages/ui/src/**'
---

# CSS conventions and branding

Moved here from the root `AGENTS.md` when the workspace seed was adopted (2026-12-21). The
token catalogue itself is the source of truth; read it before writing CSS.

Four-file token system. **Never hardcode colors, sizes, or shadows — always use a token.**

**`packages/ui/src/styles/colors.css`** — raw palette (primitives). Never reference directly in components or apps.

- Single `:root` block with `color-scheme: light dark` at the top.
- Every color uses `light-dark(light-value, dark-value)` — no `@media` queries in this file.
- Neutral scale: `--color-gray-01` … `--color-gray-12` + alpha variants.
- Color scales: `--color-blue-*`, `--color-green-*`, `--color-red-*`, `--color-amber-*`
- Constants: `--color-black`, `--color-white`

**`packages/ui/src/styles/variables.css`** — semantic tokens. The only variables components and apps should reference.

| Category    | Tokens                                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| Spacing     | `--space-01` … `--space-12` (4px base: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px)                                  |
| Font size   | `--font-size-01` … `--font-size-12` (11px → 60px scale)                                                                 |
| Line height | `--line-height-01` … `--line-height-06` (1 → 2)                                                                         |
| Font weight | `--font-weight-regular` (400), `--font-weight-medium` (500), `--font-weight-semibold` (600), `--font-weight-bold` (700) |
| Radius      | `--radius-01` (4px) … `--radius-05` (16px), `--radius-full` (9999px)                                                    |
| Sizing      | `--height-xs` (20px), `--height-s` (24px), `--height-m` (32px), `--height-l` (40px), `--height-xl` (48px)               |
| Surfaces    | `--background-01`, `--background-02`, `--background-highlight`                                                          |
| Text        | `--foreground-01`, `--foreground-02`, `--foreground-03`, `--foreground-disabled`                                        |
| Borders     | `--border-01`                                                                                                           |
| Interactive | `--color-hover`, `--color-highlighted`, `--color-selected`, `--color-glass`, `--color-overlay`, `--color-switch`        |
| States      | `--color-success`, `--color-error`, `--color-warning`                                                                   |
| Shadows     | `--shadow-s`, `--shadow-m`, `--shadow-l`, `--shadow-focus`                                                              |
| Motion      | `--duration-fast` (0.15s), `--duration-normal` (0.2s), `--duration-slow` (0.35s), `--ease-default`, `--ease-spring`     |
| Z-index     | `--z-base`, `--z-dropdown`, `--z-overlay`, `--z-modal`, `--z-toast`, `--z-tooltip`                                      |
| Brand       | `--color-brand-01` … `--color-brand-12` (defaults to blue — see branding below)                                         |

**`packages/ui/src/styles/base.css`** — shared CSS reset (box-sizing, body defaults, font-smoothing, heading/paragraph defaults). Imported by every app; do not duplicate this content in `globals.css`.

**`apps/*/src/styles/variables.css`** — app-level overrides. Override any semantic token here. Never reference palette tokens (`--color-gray-*`) directly from an app.

**Import order in app layouts (must follow this order):**

1. `ui/styles/colors` — palette primitives
2. `ui/styles/variables` — semantic tokens
3. `ui/styles/base` — shared CSS reset
4. `ui/styles/classnames` — shared utility classes
5. `styles/globals.css` — app-specific global styles
6. `styles/variables.css` — app-level token overrides (must come last)

No utility class frameworks (no Tailwind). Module CSS only.

## Branding

**This project's brand tokens live in [`apps/web/src/styles/variables.css`](../../apps/web/src/styles/variables.css)** — the Nextel palette (Primary `#2793C1`, petrol `#12455B`, `#131313` surfaces), the dark-only `color-scheme`, the type scale, and app-specific extras (`--color-petrol`, `--content-width`, `--section-gap`, `--tracking-eyebrow`, the gradients). Fonts are wired in `apps/web/src/lib/fonts.ts` (Roboto for headings via `--font-heading`, Rubik for body via `--main-font`).

A fill that carries white text — a button, a tab, a badge — uses `--color-brand-fill` (`#1E7191`,
5.49:1 under white) and `--color-brand-fill-hover` (`#1A5A72`) for its hover and focus, never
Primary, which carries white at only 3.48:1 (`docs/decisions/0002`). Primary stays for links,
accents, rules and glows on the dark surface.

Brand-coloured words that can sit over a photograph — the header's current and hovered item, the
current language in the desktop header — use `--color-brand-on-image` (step 11, `#6DC2E3`), never Primary, which fell
to 2.18:1 over the hero at some widths. The transparent header carries
`--gradient-header-wash` (the page colour at `--header-wash-alpha`, fading out at its lower
edge) so its words hold 4.5:1 over any page's image (`docs/decisions/0003`). Anything new drawn
over imagery is measured across 1024–1920 px, not at one width: the crop changes with the width.

Change branding there, never in `packages/ui`. The generic mechanism:

```css
/* Change brand accent from blue to green */
:root {
  --color-brand-01: var(--color-green-01);
  /* … through --color-brand-12 */
  --color-brand-12: var(--color-green-12);
}

/* Change spacing density */
:root {
  --space-04: 0.75rem; /* tighten the base unit */
}

/* Change radius style — e.g. sharp corners everywhere */
:root {
  --radius-full: 4px;
  --radius-01: 0;
}
```

You can also override `--background-01`, `--foreground-01`, `--border-01` etc. to change the surface/text palette. **Never reference `--color-gray-*` or any palette token directly** — always go through the semantic layer so dark mode keeps working automatically.

## Per-instance style overrides

Every component accepts `className`. Compose additional styles via a CSS Module:

```tsx
import styles from './MyPage.module.css';

<Button className={styles.heroButton} variant="primary">
  Get started
</Button>;
```

For a component that needs a fundamentally different look, create a new component in the app — don't fight specificity.
