# 0002 — Depart from the Figma source for contrast, touch targets and translated copy

- **Status**: accepted
- **Date**: 2026-12-22
- **Decided by**: the owner ("do all three: the translations, the contrast, and moving the
  elements", 2026-12-22)

## Context

The site is built from the Figma file `dnaQwodte48movtUQnH9oX` (canvas "Main site"), and the
standing rule is that the screen looks like the source unless a decision changes it
(`AGENTS.md` § What somebody sees). The site-quality audit of 2026-12-21
(`docs/reference/audits/0001-site-quality-2026-12-21.md`) measured three things the source, or
the first build of it, could not keep without a visible change, and the previous pass was told
not to make one:

- **Copy**: Spanish words written into shared components showed on the English pages ("Ver …",
  "Contactar", "Escribir a …"), and the notification region kept a library's English name on the
  Spanish pages.
- **Contrast**: white on Primary `#2793C1` is 3.48:1, under WCAG AA's 4.5:1 for text (D-01,
  F-09); text over the contact page's skyline photograph fell to 2.3–3.6:1 (D-02); a full
  re-measure found the footer's gradient and the home hero's watermark under their floors too.
- **Targets**: three kinds of target stayed under 44 × 44 px under a finger because reaching it
  meant moving something drawn (F-03, F-05).

## Decision

The site departs from the Figma source in these three respects, with the smallest visible change
each needs, measured rather than guessed (production build, Chrome, 320, 390 and 1280 px, both
languages; text over an image is the 10th-percentile ratio of the words' colour against the
pixels behind them):

1. **Every word comes from the dictionaries.** Moved: the service cards' link name
   (`home.services.cardLink`), the services cards' call (`services.contact`, "Contactar" →
   "Contact us"), the team's icon names (`about.team.email`, `.linkedin`, `.instagram`), and the
   notification region and its close button (`common.notifications`,
   `common.closeNotification`).
2. **Every text/background pair reaches WCAG AA** (4.5:1 text, 3:1 large text and a control's
   boundary), through tokens:

   | Pair | Before | After |
   | --- | --- | --- |
   | White on the fill under the skip link, the contact submit, the Why call to action, the services tabs: `--color-brand-fill` = `#1E7191` (was Primary `#2793C1`) | 3.48 | 5.49 |
   | The same controls hovered or focused: `--color-brand-fill-hover` = `#1A5A72` (was `#37A3D1`) | 2.87 | 7.64 |
   | Footer gradient starts on `--color-brand-fill` (was Primary): links at 85 % white | 3.91–4.43 | 5.27 or more |
   | The same: tagline at 82 % white · column titles · e-mail | 3.26–3.71 · 4.22 · 4.39 | 4.66 or more · 6.14 · 6.40 |
   | Contact overlay (top quarter neutral, darker petrol band): `h1` in Primary (large) | 2.34–2.90 | 4.37 or more |
   | The same: eyebrow in Primary · field labels in `#B0B0B0` | 2.64–3.99 · 3.04–4.34 | 4.68 · 4.79 or more |
   | Contact field underline, 35 % → 42 % white (a control's boundary) | 2.15–3.07 | 3.25 or more |
   | Home hero: the N watermark 0.35 → 0.27, behind the thin headline words (large) | 2.67–3.0 | 3.07 or more |

   Primary itself is unchanged wherever it is not under text — links, eyebrows and accents on the
   dark surface (5.33:1), rules, glows, borders and icons.
3. **Every target reaches 44 × 44 px under a coarse pointer**, moving elements only where the
   room was not there, and nothing with a mouse:

   | Target | Before | After | What moved |
   | --- | --- | --- | --- |
   | Drawer language link ES | 33 × 45 | 44 × 45 | the separator and EN, 7 px right |
   | Team mail icons | 32 × 44 | 44 × 44 | nothing drawn (the row's gap opens to 28 px between icons; each card has one) |
   | Footer column links | 42–122 × 34 | 45–122 × 44 | the list's pitch, 36 → 44 px (the footer is 32 px taller) |
   | Desktop header links and the Services trigger, on a touch screen ≥ 64rem | × 22–24 | × 44 | nothing drawn |
   | Desktop header language link ES, same | 42 × 44 | 44 × 44 | ES, 4 px left |

**The Figma file should be updated to match**, so the source of truth stays one: the fill token
and its hover, the footer gradient's first stop, the contact overlay, the hero watermark's
opacity, the footer list's pitch on touch and the English labels.

## Alternatives considered

- **Repaint Primary everywhere** to `#1E7191`: the brand colour would change where it already
  passes (as text on the dark surface it is 5.33:1); only fills under text needed it.
- **A lighter hover** (Primary or `#37A3D1`, as before): white on either is under 4.5:1.
- **Hide the contact photograph's glows** to pass its Primary text: the corner glow is in the
  design and the overlay alone was enough for everything but the header (below).
- **Keep the 24 px floor** where 44 needed a move: the owner chose to move the elements.

## Consequences

- A component never writes copy; `apps/web/src/i18n/literals.test.ts` fails on a word in markup.
- A new fill that carries white text uses `--color-brand-fill`, never Primary.
- Left for a later decision, because no overlay or token fixes it without changing the design's
  header over imagery: in the desktop header, the active page in Primary over the home hero reads
  3.85:1 (`/es`, "Inicio"; 4.40 in English) and the active language over the contact page's corner
  glow 3.6:1 — Primary text on a Primary glow. Options measured: the corner glow at 0.15 opacity
  instead of 0.57, the header's active colour over imagery at step 11 (`#6DC2E3`), or a scrim
  under the header. **Decided in [`0003`](./0003-lighter-header-active-colour-and-wash-over-imagery.md)**
  (step 11 plus a faint wash), after a sweep across 1024–1920 px showed the colour alone could not pass.
- The audit's re-measure (2026-12-22, this change) holds the numbers above; the end-to-end
  `contrast.spec.ts`, `targets.spec.ts` and `translations.spec.ts` keep them.
