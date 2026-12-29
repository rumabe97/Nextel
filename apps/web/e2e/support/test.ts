import { test as base } from '@playwright/test';

// The logo intro (docs/decisions/0005) covers every page but the 404 for about 3.3 s on each
// load. A spec that is about the page underneath imports `test` from here and gets it taken off;
// intro.spec.ts is the one that does not, and holds the intro to what it promises.
//
// A constructed stylesheet, so that nothing is added to the document the specs read, and no
// motion preference is changed to get there.
export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.addInitScript(() => {
      const sheet = new CSSStyleSheet();

      sheet.replaceSync('[data-intro] { display: none !important; }');
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    });
    await provide(context);
  }
});

export { expect } from '@playwright/test';
