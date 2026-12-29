import { useEffect, useRef, useState } from 'react';

import styles from './LogoIntro.module.css';

import { hasNavigated } from 'components/PageTransition/navigationState';

import type { AnimationEvent, ReactNode } from 'react';

export interface CurtainProps {
  children: ReactNode;
}

type CurtainState = 'gone' | 'leaving' | 'playing';

// The only part of the intro that needs script, and the intro does not need it to end: the
// stylesheet plays it and hides it. This adds what CSS cannot do alone. It does not play again
// when the visitor changes language, which rebuilds the layout inside the same document; a key,
// a tap or the wheel cuts it short; and once it is over its markup leaves the page.
export function Curtain({ children }: CurtainProps) {
  const [state, setState] = useState<CurtainState>(() => (hasNavigated() ? 'gone' : 'playing'));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state !== 'playing') {
      return;
    }

    // On a slow connection the stylesheet can finish before this script arrives. Fading out what
    // is already hidden would bring it back over the page, in the way of the tap that did it.
    const handleSkip = () => {
      const isOver = !ref.current || getComputedStyle(ref.current).visibility === 'hidden';

      setState(isOver ? 'gone' : 'leaving');
    };

    window.addEventListener('keydown', handleSkip);
    window.addEventListener('pointerdown', handleSkip);
    window.addEventListener('wheel', handleSkip, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleSkip);
      window.removeEventListener('pointerdown', handleSkip);
      window.removeEventListener('wheel', handleSkip);
    };
  }, [state]);

  // The artwork's own animations bubble up here too; only the curtain's own one is the end.
  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setState('gone');
    }
  };

  if (state === 'gone') {
    return null;
  }

  return (
    <div
      aria-hidden={true}
      className={state === 'leaving' ? `${styles.intro} ${styles.skipped}` : styles.intro}
      data-intro=""
      onAnimationEnd={handleAnimationEnd}
      ref={ref}
    >
      {children}
    </div>
  );
}
