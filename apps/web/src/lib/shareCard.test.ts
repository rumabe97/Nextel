import { describe, expect, it } from 'vitest';
import { getDictionary } from 'i18n/getDictionary';
import { join } from 'node:path';
import { LOCALES, PAGE_KEYS } from 'i18n/config';
import { readFileSync } from 'node:fs';

import { SHARE_COLOURS, shareCardFor, shareImageMetadata } from './shareCard';

// Audit 0001, F-07: no page had a share image.
describe('shareCardFor', () => {
  it("draws the home page's tagline in the hero's rows and weights", () => {
    expect(shareCardFor('home', 'es')).toEqual({
      alt: 'Nextel Advisors: Conectamos hoy, impulsamos el mañana',
      headline: [
        [{ text: 'Conectamos', weight: 900 }],
        [
          { text: 'hoy,', weight: 900 },
          { text: 'impulsamos', weight: 300 }
        ],
        [{ text: 'el mañana', weight: 300 }]
      ]
    });
    expect(shareCardFor('home', 'en').alt).toBe('Nextel Advisors: Connecting today, driving tomorrow');
  });

  it('gives every other page its own title over the tagline, in its own language', () => {
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale);

      for (const page of PAGE_KEYS.filter(key => key !== 'home')) {
        const card = shareCardFor(page, locale);

        expect(card.headline).toEqual([[{ text: dictionary[page].title, weight: 700 }]]);
        expect(card.subline).toBe(shareCardFor('home', locale).alt.replace('Nextel Advisors: ', ''));
        expect(card.alt).toBe(`Nextel Advisors: ${dictionary[page].title}`);
      }
    }
  });
});

describe('shareImageMetadata', () => {
  it("lists one 1200 × 630 PNG per page, with the card's alt", () => {
    expect(shareImageMetadata('about', 'en')).toEqual([
      { id: 'card', alt: 'Nextel Advisors: About Us', contentType: 'image/png', size: { height: 630, width: 1200 } }
    ]);
  });
});

describe('SHARE_COLOURS', () => {
  // Satori reads no stylesheet; the image's colours are copies, and this keeps them copies.
  const variables = readFileSync(join(import.meta.dirname, '../styles/variables.css'), 'utf8');
  const token = (name: string) => new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(variables)?.[1]?.toLowerCase();

  it.each([
    ['accent', 'color-brand-09'],
    ['background', 'background-01'],
    ['text', 'foreground-01'],
    ['textSecondary', 'foreground-02']
  ] as const)('%s is --%s', (key, name) => {
    expect(SHARE_COLOURS[key]).toBe(token(name));
  });
});
