---
paths:
  - 'apps/web/**'
  - 'packages/ui/src/**'
  - 'packages/core/src/**'
---

# Next.js, React and TypeScript in this repository

Moved here from the root `AGENTS.md` when the workspace seed was adopted (2026-12-21).

## Server vs. Client Components — the most important Next.js App Router rule

**`'use client'` marks a boundary. Every component below that boundary in the tree becomes a Client Component, even if it has no client-side code.** Push the boundary as deep as possible — to the smallest leaf that actually needs browser APIs, event handlers, or React state.

**Wrong — the whole page becomes client-side just because one button needs `onClick`:**

```tsx
'use client'; // ❌ forces ServerRenderedList and HeavyChart to re-render on the client

export default function Page() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ServerRenderedList /> {/* now a client component — loses SSR benefits */}
      <HeavyChart /> {/* same */}
      <button onClick={() => setOpen(true)}>Open</button>
    </>
  );
}
```

**Right — extract the interactive leaf, keep the page as a Server Component:**

```tsx
// Page.tsx — no 'use client', runs on the server
export default function Page() {
  return (
    <>
      <ServerRenderedList />
      <HeavyChart />
      <OpenButton /> {/* only this leaf is a client component */}
    </>
  );
}

// OpenButton.tsx
('use client');
export function OpenButton() {
  const [open, setOpen] = useState(false);
  return <button onClick={() => setOpen(true)}>Open</button>;
}
```

**Rules to follow every time:**

1. Default to Server Components. Only add `'use client'` when the component itself needs `useState`, `useEffect`, `useRef`, event handlers, or browser-only APIs.
2. If a large component needs a small interactive piece, extract that piece into its own file and put `'use client'` there — not on the parent.
3. Never put `'use client'` on a page, layout, or any component that renders other components that don't need it.
4. Server Components can import and render Client Components — that is the correct pattern. Client Components cannot render Server Components as children (they can only receive them as `children` props).

## Official documentation

**Always fetch the relevant doc page before writing code that touches these packages.** Training data has a cutoff — these packages move fast and APIs change between major versions. When in doubt, fetch first.

### Next.js (currently v16)

| What                            | URL                                                                      |
| ------------------------------- | ------------------------------------------------------------------------ |
| Entry point                     | https://nextjs.org/docs/app/getting-started                              |
| Server & Client Components      | https://nextjs.org/docs/app/getting-started/server-and-client-components |
| Fetching data                   | https://nextjs.org/docs/app/getting-started/fetching-data                |
| Server Actions & mutations      | https://nextjs.org/docs/app/getting-started/mutating-data                |
| Caching (`use cache` directive) | https://nextjs.org/docs/app/getting-started/caching                      |
| Routing & layouts               | https://nextjs.org/docs/app/getting-started/layouts-and-pages            |
| Route handlers                  | https://nextjs.org/docs/app/getting-started/route-handlers               |
| Proxy (was: Middleware)         | https://nextjs.org/docs/app/building-your-application/routing/proxy      |

**Breaking changes in v16 most likely to trip you up:**

- `middleware.ts` is renamed to `proxy.ts`. The exported function is `proxy(request)`, not `middleware`. There is a codemod: `npx @next/codemod@canary middleware-to-proxy .`
- Caching model changed: use the `use cache` directive + `cacheLife()` + `cacheTag()`. Old patterns (`unstable_cache`, ISR via `revalidate`) still work but are legacy.

### React (currently v19)

| What                      | URL                                                       |
| ------------------------- | --------------------------------------------------------- |
| All hooks reference       | https://react.dev/reference/react                         |
| `useActionState`          | https://react.dev/reference/react/useActionState          |
| `useOptimistic`           | https://react.dev/reference/react/useOptimistic           |
| `use` (Promise / Context) | https://react.dev/reference/react/use                     |
| `useTransition`           | https://react.dev/reference/react/useTransition           |
| `useFormStatus`           | https://react.dev/reference/react-dom/hooks/useFormStatus |

**New in React 19 most likely to trip you up:**

- `useActionState` replaces the old `useFormState` pattern — use it for server action state and pending indicators.
- `useOptimistic` for instant UI feedback before server confirms — must be called inside `startTransition`.
- `use(promise)` can read a promise or Context anywhere in a component, including inside loops and conditionals.

### TypeScript

| What               | URL                                                                      |
| ------------------ | ------------------------------------------------------------------------ |
| tsconfig reference | https://www.typescriptlang.org/tsconfig/                                 |
| Release notes      | https://www.typescriptlang.org/docs/handbook/release-notes/overview.html |

### MDN — JavaScript & Web APIs

| What                 | URL                                                               |
| -------------------- | ----------------------------------------------------------------- |
| JavaScript reference | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference |
| Web APIs             | https://developer.mozilla.org/en-US/docs/Web/API                  |
