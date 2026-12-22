import styles from './NotFound.module.css';

import { Link } from 'ui/components/Link';
import { pathFor } from 'i18n/config';

import { Glow } from 'components/Glow';
import { PageSection } from 'components/PageSection';
import { PillLink } from 'components/PillLink';
import { SectionHeading } from 'components/SectionHeading';

import type { Dictionary } from 'i18n/dictionaries/es';
import type { Locale } from 'i18n/config';

export interface NotFoundProps {
  dictionary: Dictionary;
  locale: Locale;
}

// The site's 404 (audit 0001, F-04), composed only from what the other pages already use —
// a glow, a ghosted numeral, the section heading, the call-to-action pill — because the Figma
// source has no 404 (docs/decisions/0004).
export function NotFound({ dictionary, locale }: NotFoundProps) {
  const { notFound } = dictionary;

  return (
    <PageSection>
      <Glow className={styles.glow} opacity={0.22} size={440} />

      {/* Ornament, in the site's own language of oversized ghosted numerals. It says nothing
          a screen reader needs — the heading below already explains the page. */}
      <span aria-hidden={true} className={styles.mark}>
        404
      </span>

      <SectionHeading as="h1" className={styles.heading} eyebrow={notFound.eyebrow} lead={notFound.lead}>
        {notFound.heading}
      </SectionHeading>

      {/* One way forward and one way to a person. The second is a plain link on purpose: two
          pills in one row would be two buttons competing for the same glance. */}
      <div className={styles.actions}>
        <PillLink href={pathFor('home', locale)}>{notFound.back}</PillLink>
        <Link className={styles.contact} href={pathFor('contact', locale)} inline={true}>
          {notFound.contact}
        </Link>
      </div>
    </PageSection>
  );
}
