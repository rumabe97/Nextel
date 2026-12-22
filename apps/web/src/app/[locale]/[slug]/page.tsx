import { notFound } from 'next/navigation';

import { About } from 'views/About';
import { Contact } from 'views/Contact';
import { getDictionary } from 'i18n/getDictionary';
import { Legal } from 'views/Legal';
import { LOCALES, resolveSlug, slugsFor } from 'i18n/config';
import { Services } from 'views/Services';
import { Why } from 'views/Why';

import { absoluteUrl, languageAlternates, openGraphFor, twitterFor } from 'lib/siteUrl';

import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

// One route for every page below the locale root. The slug is resolved through the shared
// map in i18n/config, so adding a language means adding its column there — no new folders,
// and no chance of the Spanish and English trees drifting apart.
//
// dynamicParams:false means anything not enumerated below is a 404 rather than an attempted
// render, which keeps a typo'd URL from ever returning a soft-200 to a crawler. Such an
// address matches no route, and app/global-not-found answers it.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap(locale => slugsFor(locale).map(({ slug }) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = resolveSlug(locale, slug);

  if (!resolved) {
    return {};
  }

  const dictionary = getDictionary(resolved.locale);
  const copy = dictionary[resolved.page];
  const card = { description: copy.description, title: `${copy.title} | Nextel Advisors` };

  return {
    alternates: { canonical: absoluteUrl(resolved.page, resolved.locale), languages: languageAlternates(resolved.page) },
    description: copy.description,
    openGraph: openGraphFor(resolved.page, resolved.locale, card),
    title: copy.title,
    twitter: twitterFor(card)
  };
}

export default async function LocalisedPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const resolved = resolveSlug(locale, slug);

  if (!resolved) {
    notFound();
  }

  const dictionary = getDictionary(resolved.locale);

  switch (resolved.page) {
    case 'about':
      return <About dictionary={dictionary} />;
    case 'services':
      return <Services dictionary={dictionary} locale={resolved.locale} />;
    case 'why':
      return <Why dictionary={dictionary} locale={resolved.locale} />;
    case 'contact':
      return <Contact dictionary={dictionary} locale={resolved.locale} />;
    default:
      return <Legal copy={dictionary.privacy} />;
  }
}
