import { Fragment } from 'react';

import { splitByLanguage } from 'i18n/foreignPhrases';

import type { Locale } from 'i18n/config';

export interface LangTextProps {
  /** The page's language: phrases the copy keeps in another are marked with theirs. */
  locale: Locale;
  text: string;
}

// Keys from a running character offset, as in RichText: unique even when a word repeats.
function keyed(text: string, locale: Locale) {
  let offset = 0;

  return splitByLanguage(text, locale).map(run => {
    const key = `${offset}-${run.text}`;

    offset += run.text.length;

    return { ...run, key };
  });
}

// Renders copy with each foreign phrase in a `<span lang>`, so a screen reader reads "Site
// Management" with an English voice on a Spanish page. Nothing is drawn differently.
export function LangText({ locale, text }: LangTextProps) {
  return (
    <Fragment>
      {keyed(text, locale).map(run =>
        run.lang ? (
          <span key={run.key} lang={run.lang}>
            {run.text}
          </span>
        ) : (
          <Fragment key={run.key}>{run.text}</Fragment>
        )
      )}
    </Fragment>
  );
}
