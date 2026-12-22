import Image from 'next/image';

import styles from './ExpertiseCard.module.css';

import { Link } from 'ui/components/Link';

import { CheckList } from 'components/CheckList';
import { Icon } from 'components/Icon';

import { blurred } from 'lib/blurData';

import type { BlurredImage } from 'lib/blurData';
import type { CheckListItem } from 'components/CheckList';

export interface ExpertiseCardProps {
  /** Anchor id so the header dropdown can deep-link to this card. */
  id: string;
  /** The contact page in the page's language. A bare `/contact` was redirected to
   *  `/es/contact`, which does not exist: the Spanish slug is `contacto`. */
  contactHref: string;
  /** The call to action's words, in the page's language. */
  contactLabel: string;
  /** Photograph washed into the card's right side. Typed to the set that has a blur
   *  placeholder generated, so a new photo cannot ship without one. */
  image: BlurredImage;
  items: CheckListItem[];
  /** Bold second half of the title, e.g. "NUEVA PLANTA" in "Contratación de NUEVA PLANTA". */
  titleAccent: string;
  /** The title's language, when the whole title is a phrase kept in another language
   *  ("Site management" on the Spanish page). */
  titleLang?: string;
  /** Light first half of the title. */
  titleLead: string;
}

// The service detail card from `04_Nuestros Servicios`: a brand-blue tab breaking out of
// the top edge of a petrol-washed panel that holds the checklist.
export function ExpertiseCard({ id, contactHref, contactLabel, image, items, titleAccent, titleLang, titleLead }: ExpertiseCardProps) {
  return (
    <article className={styles.card} id={id}>
      <h3 className={styles.tab} lang={titleLang}>
        <span className={styles.tabLead}>{titleLead}</span> <span className={styles.tabAccent}>{titleAccent}</span>
      </h3>

      <div className={styles.panel}>
        <Image alt="" className={styles.image} height={697} sizes="(max-width: 64rem) 100vw, 1286px" width={1286} {...blurred(image)} />

        <div className={styles.content}>
          <CheckList items={items} tone="light" />

          <Link className={styles.cta} href={contactHref}>
            {contactLabel}
            <Icon className={styles.ctaIcon} name="arrowUpRight" />
          </Link>
        </div>
      </div>
    </article>
  );
}
