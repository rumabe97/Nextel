import { headers } from 'next/headers';

import 'ui/styles/colors';
import 'ui/styles/variables';
import 'ui/styles/base';
import 'ui/styles/classnames';

import 'styles/globals.css';
import 'styles/variables.css';

import { DEFAULT_LOCALE, isLocale, LOCALE_HEADER } from 'i18n/config';
import { getDictionary } from 'i18n/getDictionary';
import { NotFound } from 'views/NotFound';

import { SiteDocument } from 'components/SiteDocument';

import type { Locale } from 'i18n/config';
import type { Metadata } from 'next';

// Every address that matches no route lands here (audit 0001, F-04): an unknown page under a
// language, a slug from the other language, anything deeper than /<language>/<page>, and the
// file-like addresses the Proxy lets through without a language. Next renders this file with
// no layout at all, which is why it draws the whole document through SiteDocument and imports
// the global stylesheets itself, in the layout's order.
//
// It has no params either. The Proxy tells it the address's language in a request header;
// an address the Proxy never saw (one that looks like a file) is answered in Spanish, the
// site's default. Reading a header makes this render per request — a 404 is never
// prerendered — and touches no page, which all stay static.
async function requestedLocale(): Promise<Locale> {
  const fromProxy = (await headers()).get(LOCALE_HEADER) ?? undefined;

  return isLocale(fromProxy) ? fromProxy : DEFAULT_LOCALE;
}

export async function generateMetadata(): Promise<Metadata> {
  const { notFound } = getDictionary(await requestedLocale());

  // `noindex` is stated here: with a global not-found, Next adds its own only in the browser,
  // and the HTML a crawler is sent carried none. No description: a page nobody should land on
  // from a search has nothing to be described by.
  return { robots: { follow: false, index: false }, title: `${notFound.title} | Nextel Advisors` };
}

export default async function GlobalNotFound() {
  const locale = await requestedLocale();
  const dictionary = getDictionary(locale);

  return (
    <SiteDocument dictionary={dictionary} locale={locale}>
      <NotFound dictionary={dictionary} locale={locale} />
    </SiteDocument>
  );
}
