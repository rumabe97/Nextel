import { describe, expect, it } from 'vitest';
import { fill, getDictionary } from 'i18n/getDictionary';
import { LOCALES } from 'i18n/config';

import { en } from './en';
import { es } from './es';

// The type system already refuses a key missing from English. What it cannot see: an extra
// key, a list with a different number of entries (a card that exists in one language only),
// an empty string, or a placeholder or bold marker lost in translation.

interface Leaf {
  path: string;
  value: string;
}

function leaves(node: unknown, path = ''): Leaf[] {
  if (typeof node === 'string') {
    return [{ path, value: node }];
  }

  if (Array.isArray(node)) {
    return node.flatMap((child, index) => leaves(child, `${path}[${index}]`));
  }

  if (node !== null && typeof node === 'object') {
    return Object.entries(node).flatMap(([key, child]) => leaves(child, path ? `${path}.${key}` : key));
  }

  return [{ path, value: String(node) }];
}

const PAGES = ['home', 'about', 'services', 'why', 'contact', 'privacy'] as const;

const spanish = leaves(es);
const english = leaves(en);

function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).sort();
}

function boldRuns(text: string): number {
  return (text.match(/\*\*/g) ?? []).length;
}

describe('the dictionaries', () => {
  it('hold the same keys, in lists of the same length, in both languages', () => {
    expect(english.map(leaf => leaf.path)).toEqual(spanish.map(leaf => leaf.path));
  });

  it('have no empty text in either language', () => {
    const empty = [...spanish, ...english].filter(leaf => leaf.value.trim() === '').map(leaf => leaf.path);

    expect(empty).toEqual([]);
  });

  it('keep every placeholder and every bold marker through the translation', () => {
    const byPath = new Map(english.map(leaf => [leaf.path, leaf.value]));

    for (const { path, value } of spanish) {
      const translated = byPath.get(path) ?? '';

      expect(placeholders(translated), path).toEqual(placeholders(value));
      expect(boldRuns(translated), path).toBe(boldRuns(value));
      // An unclosed `**` would print the asterisks on the page.
      expect(boldRuns(value) % 2, path).toBe(0);
    }
  });

  it('give every page a title, unique within its language', () => {
    for (const locale of LOCALES) {
      const titles = PAGES.map(page => getDictionary(locale)[page].title);

      expect(titles.every(title => title.trim() !== '')).toBe(true);
      expect(new Set(titles).size).toBe(titles.length);
    }
  });

  it('give every page its own description, unique within its language', () => {
    // KNOWN GAP, recorded in docs/reference/audits/0001-site-quality-2026-12-21.md: the
    // privacy policy has no description, so its page inherits the home page's. Remove it from
    // this list when the copy is written, and this test holds it from then on.
    const withoutOwnDescription: readonly string[] = ['privacy'];

    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale);
      const descriptions = PAGES.filter(page => !withoutOwnDescription.includes(page)).map(page => {
        const copy = dictionary[page];

        return 'description' in copy ? copy.description : '';
      });

      expect(descriptions.every(description => description.trim() !== '')).toBe(true);
      expect(new Set(descriptions).size).toBe(descriptions.length);
    }
  });

  it('are served by language', () => {
    expect(getDictionary('es')).toBe(es);
    expect(getDictionary('en')).toBe(en);
  });
});

describe('fill', () => {
  it('replaces each named placeholder', () => {
    expect(fill('Write to {email} or call {phone}.', { email: 'a@example.com', phone: '600' })).toBe('Write to a@example.com or call 600.');
  });

  it('leaves a placeholder it has no value for as it was, rather than printing "undefined"', () => {
    expect(fill('Write to {email}.', {})).toBe('Write to {email}.');
  });
});
