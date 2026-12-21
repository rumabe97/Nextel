import { describe, expect, it, vi } from 'vitest';

import { composeRefs } from './composeRefs';

import type { RefObject } from 'react';

function objectRef<T>(): RefObject<T | null> {
  return { current: null };
}

describe('composeRefs', () => {
  it('hands the node to every object ref and every callback ref', () => {
    const node = document.createElement('div');
    const first = objectRef<HTMLDivElement>();
    const second = vi.fn();

    composeRefs<HTMLDivElement>(first, second)(node);

    expect(first.current).toBe(node);
    expect(second).toHaveBeenCalledWith(node);
  });

  it('skips undefined and null refs without throwing', () => {
    const node = document.createElement('div');
    const kept = objectRef<HTMLDivElement>();

    expect(() => composeRefs<HTMLDivElement>(undefined, null, kept)(node)).not.toThrow();
    expect(kept.current).toBe(node);
  });

  it('returns no cleanup when no callback ref returns one, so React 18 does not warn', () => {
    const node = document.createElement('div');

    expect(composeRefs<HTMLDivElement>(objectRef<HTMLDivElement>(), () => undefined)(node)).toBeUndefined();
  });

  it('returns a cleanup that runs each callback cleanup and clears the refs that had none', () => {
    const node = document.createElement('div');
    const cleanup = vi.fn();
    const withCleanup = vi.fn(() => cleanup);
    const plainCallback = vi.fn();
    const object = objectRef<HTMLDivElement>();

    const dispose = composeRefs<HTMLDivElement>(withCleanup, plainCallback, object)(node);

    expect(typeof dispose).toBe('function');

    if (typeof dispose !== 'function') {
      return;
    }

    dispose();

    expect(cleanup).toHaveBeenCalledTimes(1);
    // A ref with no cleanup of its own is told the node is gone, the way React does it.
    expect(plainCallback).toHaveBeenLastCalledWith(null);
    expect(object.current).toBeNull();
    // The callback that owned a cleanup is not called again with null.
    expect(withCleanup).toHaveBeenCalledTimes(1);
  });
});
