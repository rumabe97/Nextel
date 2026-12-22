import styles from './PillLink.module.css';

import { Link } from 'ui/components/Link';

import { Icon } from 'components/Icon';

import type { ReactNode } from 'react';

export interface PillLinkProps {
  children: ReactNode;
  className?: string;
  href: string;
}

// The one call to action a section ends on: white text on `--color-brand-fill` (5.49:1,
// docs/decisions/0002) with the trailing arrow. Shared by the Why page's closing block and
// the 404, so the two can never drift into different buttons.
export function PillLink({ children, className, href }: PillLinkProps) {
  return (
    <Link className={[styles.pill, className].filter(Boolean).join(' ')} href={href}>
      {children}
      <Icon className={styles.icon} name="arrowRight" />
    </Link>
  );
}
