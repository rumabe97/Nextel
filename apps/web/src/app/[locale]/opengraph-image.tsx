import { isLocale } from 'i18n/config';

import { renderShareImage } from 'lib/ShareImage';
import { shareCardFor, shareImageMetadata } from 'lib/shareCard';

// The home page's share image, one per language (audit 0001, F-07); Next adds og:image with
// its URL, size, type and alt to the home page's head, and the pages under [slug] have their
// own beside them. An image route sits under no layout, so the build never learns which
// languages to draw it for: each image is drawn on its first request and served from Next's
// cache after that. The pages themselves stay prerendered.
export function generateImageMetadata({ params }: { params: { locale: string } }) {
  return isLocale(params.locale) ? shareImageMetadata('home', params.locale) : [];
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return isLocale(locale) ? renderShareImage(shareCardFor('home', locale)) : new Response(null, { status: 404 });
}
