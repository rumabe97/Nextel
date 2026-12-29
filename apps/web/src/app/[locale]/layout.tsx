import { notFound } from 'next/navigation';

import 'ui/styles/colors';
import 'ui/styles/variables';
import 'ui/styles/base';
import 'ui/styles/classnames';

import 'styles/globals.css';
import 'styles/variables.css';

import { getDictionary } from 'i18n/getDictionary';
import { isLocale, LOCALES } from 'i18n/config';

import { LogoIntro } from 'components/LogoIntro';
import { SiteDocument } from 'components/SiteDocument';

import { BASE_URL } from 'lib/siteUrl';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

// The root layout lives inside the [locale] segment: every page on the site is language
// scoped, so there is no route above this one that would need an <html> of its own.
export function generateStaticParams() {
  return LOCALES.map(locale => ({ locale }));
}

// Only the languages above exist. Anything else in this position — /favicon.ico, /wp-login.php,
// whatever the Proxy does not redirect because it looks like a file — matches no route, and an
// unmatched address is answered by app/global-not-found: the site's own 404, in Spanish.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dictionary = getDictionary(isLocale(locale) ? locale : 'es');

  return {
    description: dictionary.home.description,
    // Lets every page express canonicals and hreflang as absolute URLs from one origin.
    metadataBase: new URL(BASE_URL),
    openGraph: {
      description: dictionary.home.ogDescription,
      locale: locale === 'en' ? 'en_GB' : 'es_ES',
      siteName: 'Nextel Advisors',
      title: dictionary.home.title,
      type: 'website'
    },
    title: { default: dictionary.home.title, template: '%s | Nextel Advisors' }
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <SiteDocument dictionary={getDictionary(locale)} intro={<LogoIntro />} locale={locale}>
      {children}
    </SiteDocument>
  );
}
