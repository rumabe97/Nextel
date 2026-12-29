# 0005 — Play the logo film as SVG and CSS on every page load

> **Purpose**: one decision record (ADR). Captures the WHY that chat sessions lose.
> **Audience**: future agents and humans. **Committed**: yes. **Maintained by**: agents; a
> changed decision is a new record that supersedes this one.

- **Status**: accepted
- **Date**: 2026-12-29
- **Decided by**: the owner, on 2026-12-29: the brand's logo film plays whenever somebody enters
  the site, by address or by reload, on any route; drawn with CSS and HTML and not as a video,
  because of what a video would cost in search; and identical to the film. The same day, after
  the architect's report: one and a half times the film's speed, and not on the 404

## Context

The film is a 1920 × 1080 QuickTime file of 159 MB, 30 frames a second, with a transparent
background. At the kickoff the site was to have no splash screen; this reverses that.

## Decision

`apps/web/src/components/LogoIntro` redraws the film as inline SVG animated by CSS, over a page
that is complete and painted underneath. The `[locale]` layout hands it to `SiteDocument`, so
every page has it. It lasts 3.1 s and a 0.3 s fade.

- **One and a half times the film's speed.** Every time is counted in the film's frames and
  `--frame` is a forty-fifth of a second instead of a thirtieth: the same motion, 3.3 s instead
  of 5, because the wait is what the intro costs a visitor.
- **Not on the 404.** Somebody who followed a dead link is not made to wait for a page that has
  nothing for them; `app/global-not-found` passes no intro.

- **Once per document.** Route changes and the language switch do not replay it.
- **It can be cut short** by a key, a tap or the wheel. Without script it still ends by itself.
- **Not drawn at all** under `prefers-reduced-motion`. Hidden from assistive technology.
- **The film's facts**, measured from its frames: three dashes on each piece of the N, 0–60, while
  it grows from 75 %; a finer echo at 1.12 × 1.09; a shadow made of repeated outlines leading
  away from a light, where the nearer copy wins; the shrink into the solid N, 62–112; the wordmark
  uncovered at a constant speed, 80–134. The wordmark is the brand manual's vector, not a font.
- **The ground is the page's own colour**, which the film leaves transparent.

## Verification

Chrome was stepped to 18 frames and each compared with the film's, pixel by pixel, around the logo:
the mean difference is at most 2 levels of 255, nearly all of it along edges, and at most 2 levels
anywhere in the glow. Firefox gives the same on the four frames compared. WebKit was not compared.

One difference is deliberate. The film's outline wavers by up to half a pixel against the solid N
that replaces it; here both are the same shape at the same scale, so their sides stay parallel.

Its cost in search and speed: `docs/reference/architecture/0001-logo-intro-seo-2026-12-29.md`.

## Alternatives considered

- **The video** — megabytes on every first visit, and a candidate for the largest paint.
- **A web font for the wordmark** — another download, and only an approximation of the lettering.
- **Once per session** — the owner asked for every load.

## Consequences

- A visitor who touches nothing sees the page 3.3 seconds later. No lab metric shows that.
- The largest paint is measured under the intro because browsers do not test for covered elements.
  That is today's behaviour, not a guarantee. The artwork stays SVG paths: an image, a video or
  real text in it could become the largest paint itself.
- The pace is one line, `--frame` in `LogoIntro.module.css`. The comparison with the film was
  made frame by frame, so it does not depend on the pace.
