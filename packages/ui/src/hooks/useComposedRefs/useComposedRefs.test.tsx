import { render } from '@testing-library/react';
import { useEffect, useRef, useState } from 'react';

import { describe, expect, it, vi } from 'vitest';

import userEvent from '@testing-library/user-event';

import { useComposedRefs } from './useComposedRefs';

import type { RefCallback } from 'react';

interface ProbeProps {
  onNode: RefCallback<HTMLButtonElement>;
  onRender: (node: HTMLButtonElement | null) => void;
}

function Probe({ onNode, onRender }: ProbeProps) {
  const local = useRef<HTMLButtonElement | null>(null);
  const [count, setCount] = useState(0);
  const composed = useComposedRefs(local, onNode);

  useEffect(() => {
    onRender(local.current);
  });

  return (
    <button onClick={() => setCount(value => value + 1)} ref={composed} type="button">
      Clicked {count}
    </button>
  );
}

describe('useComposedRefs', () => {
  it('fills a local ref and a forwarded callback ref with the same node', () => {
    const onNode = vi.fn();
    const seen: Array<HTMLButtonElement | null> = [];
    const { rerender } = render(<Probe onNode={onNode} onRender={node => seen.push(node)} />);
    rerender(<Probe onNode={onNode} onRender={node => seen.push(node)} />);

    const button = document.querySelector('button');
    expect(onNode).toHaveBeenCalledWith(button);
    expect(seen.at(-1)).toBe(button);
  });

  it('keeps the same callback across renders, so a callback ref is not detached and re-attached on every render', async () => {
    const user = userEvent.setup();
    const onNode = vi.fn();
    const { getByRole } = render(<Probe onNode={onNode} onRender={() => undefined} />);

    await user.click(getByRole('button'));
    await user.click(getByRole('button'));

    expect(getByRole('button')).toHaveTextContent('Clicked 2');
    // Attached once; never called with null in between.
    expect(onNode).toHaveBeenCalledTimes(1);
  });
});
