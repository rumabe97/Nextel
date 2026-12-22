/** @vitest-environment jsdom */
import { act, render, screen } from '@testing-library/react';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HeroTagline } from './HeroTagline';

// jsdom has no layout, so the browser's answers are supplied here: a 40px headline whose
// widest row measures `rowWidth`, a 40rem media query that can be flipped, and a
// ResizeObserver that records what it was asked to watch. The fitted width is read back from
// the `--tagline-fit` custom property the component writes.

// The watermark is decorative and irrelevant here; next/image needs a loader jsdom lacks.
vi.mock('next/image', () => ({ default: () => null }));

const FONT_SIZE = 40;
const COLUMN_SLACK = 1.09;

let rowWidth = 400;
let indentListeners: (() => void)[] = [];
let observed: Element[] = [];

const TAGLINE = { first: 'Connecting', fourth: 'tomorrow', second: 'today,', third: 'driving' };

function fitted() {
  return Number(screen.getByRole('heading').parentElement?.style.getPropertyValue('--tagline-fit'));
}

beforeEach(() => {
  rowWidth = 400;
  indentListeners = [];
  observed = [];

  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect() {}
      observe(element: Element) {
        observed.push(element);
      }
      unobserve() {}
    }
  );
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      addEventListener: (_type: string, listener: () => void) => indentListeners.push(listener),
      matches: false,
      removeEventListener: () => undefined
    }))
  );

  const realGetComputedStyle = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation(element => {
    const metrics: Record<string, string> = { fontSize: `${FONT_SIZE}px`, marginLeft: '0px' };

    // A proxy, so everything else (the visibility testing-library asks for) is jsdom's own.
    return new Proxy(realGetComputedStyle(element), {
      get: (target, property) => {
        if (typeof property === 'string' && property in metrics) {
          return metrics[property];
        }

        const value: unknown = Reflect.get(target, property, target);

        if (typeof value !== 'function') {
          return value;
        }

        return (...args: unknown[]): unknown => {
          const result: unknown = Reflect.apply(value, target, args);

          return result;
        };
      }
    });
  });
  Range.prototype.getBoundingClientRect = () => DOMRect.fromRect({ height: 40, width: rowWidth });
});

describe('HeroTagline', () => {
  it('fits the headline to its widest row', () => {
    render(<HeroTagline tagline={TAGLINE} />);

    expect(fitted()).toBeCloseTo((400 / FONT_SIZE) * COLUMN_SLACK);
  });

  // Audit 0001, F-10: a width measured for the layout before a resize must not survive it.
  it('measures again when the 40rem breakpoint moves the last row’s indent', () => {
    render(<HeroTagline tagline={TAGLINE} />);

    rowWidth = 520;
    act(() => {
      for (const listener of indentListeners) {
        listener();
      }
    });

    expect(fitted()).toBeCloseTo((520 / FONT_SIZE) * COLUMN_SLACK);
  });

  it('watches the box it is fitted to as well as itself', () => {
    render(<HeroTagline tagline={TAGLINE} />);
    const heading = screen.getByRole('heading');

    expect(observed).toContain(heading);
    expect(observed).toContain(heading.parentElement);
  });
});
