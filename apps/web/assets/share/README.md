# Share image assets — `apps/web/assets/share/`

> **Purpose**: what these files are, where they came from, and why they are here rather than
> reused from the pages. **Audience**: whoever changes the share image or the site's type.
> **Committed**: yes. **Maintained by**: the `frontend` agent, in the same change that
> replaces a file here.

Read by `src/lib/ShareImage.tsx`, which draws every page's Open Graph image with `ImageResponse`
(Satori). Satori reads TTF, OTF and WOFF fonts and PNG, JPEG, GIF and SVG images; the pages use
WOFF2 fonts (next/font) and a WebP logo, which it cannot read. So the same material is kept
here in formats it can. Nothing here is new design: the same family and weights the site loads,
and the header's own logo.

| File | What it is | Source |
| --- | --- | --- |
| `Roboto-Light.ttf` | Roboto 300 | Google Fonts, `fonts.gstatic.com/s/roboto/v51/…`, the TTF the Fonts CSS API serves for `family=Roboto:wght@300` |
| `Roboto-Bold.ttf` | Roboto 700 | the same, `wght@700` |
| `Roboto-Black.ttf` | Roboto 900 | the same, `wght@900` |
| `logo-lockup.png` | the header lockup, 489 × 206 | `public/images/logo-lockup.webp`, converted losslessly to PNG with sharp |

**Captured** 2026-12-22, by an HTTP request to `fonts.googleapis.com/css2` with a user agent that
is served TTF, then each listed file downloaded. The pages get their Roboto from next/font at
build time, which may be a later revision of the same family; a difference would show only in
the share image, never on a page.

**Licence**: Roboto is published by Google under the SIL Open Font License 1.1, which allows
bundling and redistribution with software. The logo is the client's own mark, already served by
this site.
