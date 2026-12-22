import { resolveSlug } from 'i18n/config';

import { renderShareImage } from 'lib/ShareImage';
import { shareCardFor, shareImageMetadata } from 'lib/shareCard';

interface SlugParams {
  locale: string;
  slug: string;
}

// Every page below the home page has the same card as the home page with its own title on it
// (audit 0001, F-07). Drawn on first request and cached, as the home page's is (see there). An
// address that names no page gets no image: its metadata lists none, and Next answers 404.
export function generateImageMetadata({ params }: { params: SlugParams }) {
  const resolved = resolveSlug(params.locale, params.slug);

  return resolved ? shareImageMetadata(resolved.page, resolved.locale) : [];
}

export default async function Image({ params }: { params: Promise<SlugParams> }) {
  const { locale, slug } = await params;
  const resolved = resolveSlug(locale, slug);

  return resolved ? renderShareImage(shareCardFor(resolved.page, resolved.locale)) : new Response(null, { status: 404 });
}
