import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  // The workspace seed's tooling: standalone scripts run by path (gate, hooks, skills) and
  // the vendored design skill. Nothing imports them, by design.
  ignore: ['.claude/**', 'design/**', 'scripts/**'],
  ignoreExportsUsedInFile: true,
  workspaces: {
    'apps/*': {
      entry: ['eslint.config.js']
    },
    'configurations/eslint': {
      entry: ['base.js', 'node.js', 'next.js', 'react-internal.js', 'monk.js']
    },
    'packages/core': {
      // Only controllers are public. Entities and repositories are internal implementation
      // details — knip reaches them by following the import chain from controllers.
      entry: ['src/controllers/*/index.ts'],
      // Test-only support (`#test/*`, object mothers for the specs). `--production` leaves the
      // specs out of the graph, so nothing it can see imports these; they are not dead.
      ignore: ['src/test/**']
    },
    'packages/*': {
      entry: ['eslint.config.js', 'turbo/generators/config.ts']
    }
  }
};

export default config;
