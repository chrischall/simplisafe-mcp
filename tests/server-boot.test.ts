// Boot the REAL built artifacts and run the MCP handshake against them: the npm
// bin (dist/index.js) with node_modules, and the .mcpb bundle copied alone into
// a temp dir with NO node_modules — the two failures unit tests cannot see (an
// eager import of an esbuild `--external`, a wrong bin path).
import { join } from 'node:path';
import { defineServerBootSuite } from '@chrischall/mcp-utils/test';

defineServerBootSuite({
  root: join(import.meta.dirname, '..'),
  // A floor, not an exact count: index.test.ts owns the exact roster.
  minTools: 10,
  mustInclude: ['simplisafe_healthcheck', 'simplisafe_set_alarm_state'],
  // The deferred-config-error contract: boot and list tools with no credential.
  blankEnv: ['SIMPLISAFE_REFRESH_TOKEN'],
  env: { SIMPLISAFE_TOKEN_CACHE: 'false' },
});
