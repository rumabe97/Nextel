import { Fragment } from 'react';

import { notFound } from 'next/navigation';

import { getDictionary } from 'i18n/getDictionary';
import { Home } from 'views/Home';
import { isLocale } from 'i18n/config';

import { absoluteUrl, languageAlternates, openGraphFor, twitterFor } from 'lib/siteUrl';
import { getContactEmail } from 'lib/contactEmail';
import { organizationJsonLd, toJsonLdScript } from 'lib/structuredData';

import type { Metadata } from 'next';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const dictionary = getDictionary(locale);
  const card = { description: dictionary.home.ogDescription, title: dictionary.home.title };

  return {
    alternates: { canonical: absoluteUrl('home', locale), languages: languageAlternates('home') },
    description: dictionary.home.description,
    openGraph: openGraphFor('home', locale, card),
    // The home page owns the site's default title verbatim rather than through the template.
    title: { absolute: dictionary.home.title },
    twitter: twitterFor(card)
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const organization = organizationJsonLd(locale, { description: dictionary.home.description, email: getContactEmail() });

  return (
    <Fragment>
      {/* Structured data for the company, from what the page and its footer already show. */}
      <script dangerouslySetInnerHTML={{ __html: toJsonLdScript(organization) }} type="application/ld+json" />
      <Home dictionary={dictionary} locale={locale} />
    </Fragment>
  );
}
