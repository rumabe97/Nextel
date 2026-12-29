import { Toaster } from 'ui/components/Toaster';

import { Footer } from 'components/Footer';
import { Header } from 'components/Header';
import { RouteExit } from 'components/PageTransition';

import { body, heading } from 'lib/fonts';

import type { Dictionary } from 'i18n/dictionaries/es';
import type { Locale } from 'i18n/config';
import type { ReactNode } from 'react';

export interface SiteDocumentProps {
  children: ReactNode;
  dictionary: Dictionary;
  /** What plays over the page while it loads. The pages pass the logo intro; the 404 nothing. */
  intro?: ReactNode;
  locale: Locale;
}

// The whole document around a page: `lang`, the skip link, the header, `main`, the footer.
// Two files render it — the [locale] layout for every page, and app/global-not-found for an
// address that matched no route, which Next renders without any layout — so the 404 is the
// same site and not a copy that drifts from it. Each caller imports the global stylesheets
// itself, in the order the layout always has. The one difference is the logo intro, which the
// 404 does not play (docs/decisions/0005).
export function SiteDocument({ children, dictionary, intro, locale }: SiteDocumentProps) {
  return (
    // `lang` is what tells search engines and screen readers which language this document is
    // in — it is the single most important i18n attribute on the page.
    //
    // suppressHydrationWarning on these two elements only: browser extensions (dark-mode
    // themers in particular) rewrite <html>/<body> attributes before React hydrates, which
    // React reports as a mismatch it "won't patch up". Both render deterministic, static
    // attributes here, so there is no real mismatch this can mask — and the flag covers just
    // the element it sits on, never its subtree.
    <html data-scroll-behavior="smooth" lang={locale} suppressHydrationWarning={true}>
      <body className={`${body.variable} ${heading.variable}`} suppressHydrationWarning={true}>
        {intro}
        {/* No <noscript> escape hatch for the scroll reveals, and none needed: they hide
            nothing in this HTML. The offset is applied on the client and only to elements
            already below the fold, so a visitor with scripting off is served the finished
            page. See components/Reveal for the reasoning. */}
        <a className="skipLink" href="#contenido">
          {dictionary.common.skipToContent}
        </a>
        <RouteExit />
        <Header dictionary={dictionary} locale={locale} />
        <main id="contenido">{children}</main>
        <Footer dictionary={dictionary} locale={locale} />
        <Toaster containerAriaLabel={dictionary.common.notifications} toastOptions={{ closeButtonAriaLabel: dictionary.common.closeNotification }} />
      </body>
    </html>
  );
}
