import type { Page } from '@playwright/test';

export interface OverflowHit {
  element: string;
  reason: string;
  text: string;
}

/**
 * Sets the browser's own default font size, as a reader who enlarges text does. Only this
 * moves `rem` media queries; a font-size injected on `html` does not (accessibility.md § 4).
 * Chrome only — both projects run Chrome.
 */
export async function setTextSize(page: Page, px: number) {
  const session = await page.context().newCDPSession(page);

  await session.send('Page.setFontSizes', { fontSizes: { fixed: Math.round((px * 13) / 16), standard: px } });
}

/** Scrolls end to end so every reveal has played, then back to the top. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(200, window.innerHeight / 2);

    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
}

/**
 * Every box that carries text or is a control, measured against the viewport and against every
 * ancestor that clips. `html` and `body` clip horizontal overflow, so the document's own scroll
 * width is always 0 and proves nothing (accessibility.md § 1): this looks at each element.
 * Decorative subtrees (`aria-hidden`) and visually hidden text (1 × 1, and anything inside it) are not content.
 */
export function findOverflow(page: Page, root = 'body'): Promise<OverflowHit[]> {
  return page.evaluate(selector => {
    const viewport = document.documentElement.clientWidth;
    const clips = (style: CSSStyleDeclaration) => [style.overflowX, style.overflowY].some(value => value !== 'visible');
    const describe = (element: Element) => {
      const name = typeof element.className === 'string' ? element.className.split(' ')[0] : '';

      return `${element.tagName.toLowerCase()}${name ? `.${name}` : ''}`;
    };
    const hits: { element: string; reason: string; text: string }[] = [];
    const scope = document.querySelector(selector);

    for (const element of scope ? scope.querySelectorAll('*') : []) {
      if (element.closest('[aria-hidden="true"]')) {
        continue;
      }

      // Inside visually hidden text (a 1 × 1 clipped box): read, never drawn.
      let hidden = false;

      for (let ancestor = element.parentElement; ancestor && ancestor !== document.body; ancestor = ancestor.parentElement) {
        const outer = ancestor.getBoundingClientRect();

        if (outer.width <= 1 && outer.height <= 1) {
          hidden = true;
          break;
        }
      }

      if (hidden) {
        continue;
      }

      const style = getComputedStyle(element);
      const interactive = element.matches('a, button, input, select, textarea, label, summary');
      const hasText = [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== '');
      const box = element.getBoundingClientRect();

      if (style.display === 'none' || style.visibility === 'hidden' || (!interactive && !hasText) || box.width <= 1 || box.height <= 1) {
        continue;
      }

      let reason = '';

      if (box.right > viewport + 1) {
        reason = `right edge ${Math.round(box.right)} past ${viewport}`;
      } else if (box.left < -1) {
        reason = `left edge ${Math.round(box.left)}`;
      } else {
        for (let ancestor = element.parentElement; ancestor && ancestor !== document.body; ancestor = ancestor.parentElement) {
          const ancestorStyle = getComputedStyle(ancestor);

          if (!clips(ancestorStyle)) {
            continue;
          }

          const outer = ancestor.getBoundingClientRect();
          const scrollsVertically = ['auto', 'scroll'].includes(ancestorStyle.overflowY);
          const outside = box.right > outer.right + 1 || box.left < outer.left - 1;
          const below = box.bottom > outer.bottom + 1 || box.top < outer.top - 1;

          if (outside || (below && !scrollsVertically)) {
            reason = `clipped by ${describe(ancestor)}`;
            break;
          }
        }
      }

      if (!reason && clips(style) && !['auto', 'scroll'].includes(style.overflowX) && element.scrollWidth > element.clientWidth + 1) {
        reason = `content ${element.scrollWidth} wider than its box ${element.clientWidth}`;
      }

      if (reason) {
        hits.push({ element: describe(element), reason, text: (element.textContent ?? '').trim().slice(0, 40) });
      }
    }

    return hits;
  }, root);
}
