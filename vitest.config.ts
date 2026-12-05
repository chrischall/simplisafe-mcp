import { defineFleetConfig } from '@chrischall/mcp-utils/test/vitest';

// Excludes .claude/** (agent worktrees) along with vitest's defaults.
export default defineFleetConfig({
  // Isolates the token cache in a temp dir and fails the suite if anything
  // reached the real ~/.simplisafe-mcp — see tests/_setup.ts.
  setupFiles: ['./tests/_setup.ts'],
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
});
