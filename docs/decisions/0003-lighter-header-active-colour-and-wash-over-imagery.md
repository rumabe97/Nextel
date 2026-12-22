# 0003 — Draw the header's brand words in step 11 over a faint wash while it is over imagery

- **Status**: accepted
- **Date**: 2026-12-22
- **Decided by**: the owner (option (a), 2026-12-22: "brand-11 for the active header item plus
  the faint dark wash under the header where it is transparent")

## Context

`0002` brought every text/background pair on the site to WCAG AA except one, which it left for
the owner (D-03 in `docs/reference/audits/0001-site-quality-2026-12-21.md`): in the desktop
header, which is transparent over each page's opening photograph, the current page and the
current language are drawn in Primary `#2793C1`, and at 1280 px they read 3.85:1 over the home
hero and 3.6:1 over the contact page's corner glow. They need 4.5.

The owner first chose the lighter colour alone (option 2 in `0002`). Before changing anything,
the header was measured at **every width from 1024 to 1920 px in 32 px steps**, on all 12 pages,
rather than at 1280 only — the photographs are cropped differently at every width. Each word is
measured as the 10th-percentile ratio of its colour against the pixels inside its own ink box
(production build, the machine's Chrome, the hero's poster frame with reduced motion). That
showed the problem was larger than the 1280 numbers said, and that the colour alone cannot
solve it:

| Header words, worst width | Primary (before) | Step 11 alone | Step 11 + wash |
| --- | --- | --- | --- |
| Current language on `/es` (1056) | 2.18 | 3.79 | passes |
| Current language on `/en` (1056) | 2.23 | 3.87 | passes |
| "Inicio" on `/es` (1664) | 2.33 | 4.05 | passes |
| "Home" on `/en` (1216) | 2.40 | 4.17 | passes |
| The inactive language, grey `#B0B0B0`, on `/en` (1056) · `/es` (1024) | 3.50 · 3.58 | 3.50 · 3.58 (not brand-coloured) | 4.62 · 4.71 |
| Header items under 4.5, all pages, 1024–1920 | 12 of 84 | 6 of 84 | **0 of 84** |

Step 12 (`#D5EEF8`), the lightest of the ramp, did pass every brand-coloured word, but the grey
inactive language — a finding the width sweep added — still failed at 3.50: no change of the
brand colour reaches it. A dark wash with Primary kept the current item at 3.46–4.13 even at
0.6 opacity.

## Decision

1. **The header's brand-coloured words use `--color-brand-on-image`**, step 11 (`#6DC2E3`): the
   current and hovered nav item, the open Services trigger and the current language, at every
   width the desktop header shows, whatever lies behind it. The drawer is left as it was: it is a
   flat panel where Primary reads 5.2:1, and its current page is Primary too. The current item stays distinct by more than colour:
   it is bold (700) against the others' light (300), as before. Primary keeps the underline bar
   under a hovered item and the dropdown's highlighted row, which sit on no photograph.
2. **The transparent desktop header (from 64rem) carries `--gradient-header-wash`**: the page colour `#131313` at
   `--header-wash-alpha` (27 %) over the top 70 % of the bar, fading to nothing at its lower
   edge so it draws no band. It is the weakest wash that holds every header word over every page
   with a margin: at 25 % the worst word reads 4.55 (a 0.05 margin), at 27 % 4.62, at 20 % two
   words fail (4.30, 4.38). The scrolled header keeps its own glass and drops the wash; the phone header, which holds
   no words (logo and menu button) and already passed, is left as it was.

The worst header word per page, 1024–1920 px, before → after:

| Page | Before (word, width) | After (word, width) |
| --- | --- | --- |
| `/es` | 2.18 (current language, 1056) | 4.71 (inactive language, 1024) |
| `/en` | 2.23 (current language, 1056) | 4.62 (inactive language, 1056) |
| `/en/contact` · `/es/contacto` | 3.27 (1920) · 3.31 (1824), current language | 6.20 · 6.20, inactive language |
| `/en/about-us` · `/es/sobre-nosotros` | 3.61 (1920) · 3.76 (1824), current language | 6.77 · 6.61, inactive language |
| `/en/why-nextel` · `/es/por-que-nextel` | 4.31 · 4.31, current language | 7.42 · 7.42, inactive language |
| `/en/privacy-policy` · `/es/politica-de-privacidad` | 4.90 · 4.95, current language | 8.16 · 8.10, inactive language |
| `/en/services` · `/es/servicios` | 5.33 · 5.33, current item (1024) | 8.57 · 8.57, inactive language |

After the change the weakest word on every page is the grey inactive language; every
brand-coloured word reads higher.

## Alternatives considered

- **Step 11 alone** (the owner's first choice): measured above; six words stay under 4.5,
  down to 3.79.
- **Step 12, or any lighter brand colour**: passes the brand words but not the grey inactive
  language, which is not brand-coloured; and step 12 reads as near-white, losing the brand.
- **A wash with Primary kept**: the current item still reads 3.46–4.13 at 0.6 opacity, a wash
  dark enough to change the hero's look.
- **The contact page's corner glow fainter** (option 1 in `0002`): fixes one page; the home hero
  is the worse case.

## Consequences

- Brand-coloured words over imagery use `--color-brand-on-image`, never Primary
  (`.claude/rules/css-tokens.md`); anything drawn over a photograph is measured across
  1024–1920 px, not at one width.
- `apps/web/e2e/contrast.spec.ts` checks every desktop header word on every page at 1024, 1056,
  1216, 1280, 1664 and 1920 px; it fails on the build before this change at all six widths.
- **The Figma file should be updated to match**: the header's current item and language in
  `#6DC2E3` and the wash under the transparent header.
- Widths between the 32 px steps, video frames of the hero other than its poster, and real
  screens were not measured.
