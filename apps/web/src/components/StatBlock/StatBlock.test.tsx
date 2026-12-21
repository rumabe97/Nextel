/** @vitest-environment jsdom */
import { render, screen } from '@testing-library/react';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { StatBlock } from './StatBlock';

// The counter rewinds a figure that starts below the fold and counts it up when it scrolls in.
// Here the block is placed far below the fold and the observer never fires, so the count is
// held at its first frame: exactly what a screen reader meets when it reads ahead of the scroll.

const STATS = [
  { caption: 'años de experiencia', value: '5+' },
  { caption: 'en el sector', value: 'Equipo' }
];

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false }))
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      disconnect() {}
      observe() {}
      unobserve() {}
    }
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(DOMRect.fromRect({ height: 100, width: 300, x: 0, y: 5000 }));
});

describe('StatBlock', () => {
  it('rewinds a figure below the fold so it can count up', () => {
    render(<StatBlock stats={STATS} />);

    expect(screen.getByText('0+')).toHaveAttribute('aria-hidden', 'true');
  });

  // Audit 0001, F-08: the counter used to be the only text, so reading ahead announced "0+".
  it('gives assistive technology the final figure while the count is still at zero', () => {
    render(<StatBlock stats={STATS} />);

    const final = screen.getByText('5+');

    expect(final.closest('[aria-hidden="true"]')).toBeNull();
    expect(final.closest('dt')).toHaveTextContent('0+5+');
  });

  it('leaves a worded stat as it is', () => {
    render(<StatBlock stats={STATS} />);

    expect(screen.getAllByText('Equipo').some(node => node.closest('[aria-hidden="true"]') === null)).toBe(true);
  });
});
