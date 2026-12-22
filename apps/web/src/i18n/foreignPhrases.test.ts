import { describe, expect, it } from 'vitest';

import { foreignLanguageOf, splitByLanguage } from './foreignPhrases';

// Audit 0001, F-14: English terms of the trade on the Spanish pages were read with Spanish rules.
describe('splitByLanguage', () => {
  it('marks each English term on a Spanish page as English, and leaves the rest unmarked', () => {
    expect(splitByLanguage('Proyectos de Site Management', 'es')).toEqual([{ text: 'Proyectos de ' }, { lang: 'en', text: 'Site Management' }]);
    expect(splitByLanguage('Nuestro expertise', 'es')).toEqual([{ text: 'Nuestro ' }, { lang: 'en', text: 'expertise' }]);
  });

  it('ignores case, and matches whole words only', () => {
    expect(splitByLanguage('Site management y expertises', 'es')).toEqual([{ lang: 'en', text: 'Site management' }, { text: ' y expertises' }]);
  });

  it('leaves copy with no foreign phrase whole', () => {
    expect(splitByLanguage('Contratación de nueva planta', 'es')).toEqual([{ text: 'Contratación de nueva planta' }]);
  });

  it('marks nothing on an English page, where these terms are the page’s own language', () => {
    expect(splitByLanguage('Site Management expertise', 'en')).toEqual([{ text: 'Site Management expertise' }]);
  });
});

describe('foreignLanguageOf', () => {
  it('names the language of a string that is one foreign phrase, and nothing otherwise', () => {
    expect(foreignLanguageOf('Site management ', 'es')).toBe('en');
    expect(foreignLanguageOf('Contratación de nueva planta', 'es')).toBeUndefined();
    expect(foreignLanguageOf('Site Management', 'en')).toBeUndefined();
  });
});
