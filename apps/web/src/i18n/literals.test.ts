import { describe, expect, it } from 'vitest';
import { join, relative } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

// Every word a visitor reads or hears comes from the dictionaries, so the English pages never
// carry Spanish ("Ver", "Contactar", "Escribir a" once did) and the Spanish pages never carry
// English. This reads the source of every component and view and fails on words written into
// the markup: text between tags, and the attributes a screen reader or a tooltip reads out.
// What is the same in every language is listed below, on purpose and nowhere else.

const SOURCE = join(import.meta.dirname, '..');
const SCANNED = ['components', 'views', 'app'];

/** Read out, shown as a tooltip, or shown in place of an image. */
const SPOKEN_ATTRIBUTES = new Set(['alt', 'aria-description', 'aria-label', 'aria-roledescription', 'aria-valuetext', 'placeholder', 'title']);

/** Proper names, identical in both languages. */
const SAME_IN_EVERY_LANGUAGE = new Set(['Nextel Advisors']);

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return sourceFiles(path);
    }

    return entry.name.endsWith('.tsx') && !entry.name.includes('.test.') ? [path] : [];
  });
}

function hasWords(text: string): boolean {
  return /\p{L}{2,}/u.test(text);
}

/** The literal words in an attribute's value: a string, or the fixed parts of a template. */
function literalParts(initializer: ts.JsxAttributeValue): string[] {
  const value = ts.isJsxExpression(initializer) ? initializer.expression : initializer;

  if (value === undefined) {
    return [];
  }

  if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) {
    return [value.text];
  }

  if (ts.isTemplateExpression(value)) {
    return [value.head.text, ...value.templateSpans.map(span => span.literal.text)];
  }

  return [];
}

function literalsIn(path: string): string[] {
  const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const where = (node: ts.Node) => `${relative(SOURCE, path)}:${file.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;

  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) {
      const text = node.text.trim();

      if (hasWords(text) && !SAME_IN_EVERY_LANGUAGE.has(text)) {
        found.push(`${where(node)} text "${text}"`);
      }
    }

    if (ts.isJsxAttribute(node) && node.initializer && SPOKEN_ATTRIBUTES.has(node.name.getText())) {
      for (const part of literalParts(node.initializer)) {
        if (hasWords(part) && !SAME_IN_EVERY_LANGUAGE.has(part.trim())) {
          found.push(`${where(node)} ${node.name.getText()} "${part.trim()}"`);
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(file);

  return found;
}

describe('the words on the page', () => {
  const files = SCANNED.flatMap(directory => sourceFiles(join(SOURCE, directory)));

  it('reads the components, views and routes', () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it('are never written into the markup: they come from the dictionaries', () => {
    expect(files.flatMap(literalsIn)).toEqual([]);
  });
});
