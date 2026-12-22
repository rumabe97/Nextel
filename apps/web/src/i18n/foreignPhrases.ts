import type { Locale } from './config';

// Phrases the copy of one language keeps in another, so a screen reader can switch voice for
// them (WCAG 3.1.2, accessibility.md § 2: "a phrase in another language is marked"). The
// Spanish site keeps two English terms of the trade. Brand names are not phrases: "Nextel
// Advisors" is read the same in any voice.
const FOREIGN_PHRASES: Record<Locale, readonly { lang: Locale; phrase: string }[]> = {
  en: [],
  es: [
    { lang: 'en', phrase: 'Site Management' },
    { lang: 'en', phrase: 'expertise' }
  ]
};

export interface TextRun {
  /** Set only on a run in a language other than the page's. */
  lang?: Locale;
  text: string;
}

function escape(phrase: string) {
  return phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function languageOf(text: string, locale: Locale): Locale | undefined {
  return FOREIGN_PHRASES[locale].find(entry => entry.phrase.toLowerCase() === text.toLowerCase())?.lang;
}

/**
 * Splits copy into runs, each foreign phrase its own run carrying its language. Matching
 * ignores case ("Site management" in a card title is the same term) and whole words only.
 */
export function splitByLanguage(text: string, locale: Locale): TextRun[] {
  const phrases = FOREIGN_PHRASES[locale];

  if (phrases.length === 0) {
    return [{ text }];
  }

  const pattern = new RegExp(`\\b(${phrases.map(entry => escape(entry.phrase)).join('|')})\\b`, 'giu');

  return text
    .split(pattern)
    .filter(segment => segment !== '')
    .map(segment => {
      const lang = languageOf(segment, locale);

      return lang ? { lang, text: segment } : { text: segment };
    });
}

/** The language of a whole string, when the whole string is one foreign phrase. */
export function foreignLanguageOf(text: string, locale: Locale): Locale | undefined {
  return languageOf(text.trim(), locale);
}
