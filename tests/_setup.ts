// Suite-wide guard: no test may touch the developer's real token cache.
//
// `createTokenCache` resolves its path from MCP_DATA_DIR/HOME, so any test with
// SIMPLISAFE_REFRESH_TOKEN set would read and write
// ~/.simplisafe-mcp/token.json — non-hermetic, order-dependent, and able to
// leave a real file behind.
//
// Three guards, and the third is the one that actually holds:
//   1. The cache is OFF by default, so the ordinary suite never constructs one.
//   2. Its path is pinned into a temp dir, so a test that turns the cache ON to
//      exercise it still cannot reach $HOME.
//   3. A tripwire that FAILS the suite if the real home directory was touched
//      (and removes a dir the suite created, so a caught regression leaves
//      nothing behind).
//
// The first two work through process.env, which is not sufficient on its own: a
// client reading an INJECTED env bypasses them, and the path resolver then falls
// back to os.homedir(), which no environment variable can redirect — so the
// third guard asserts the outcome rather than the mechanism.
import { join } from 'node:path';
import { installHomeLeakGuard, isolateStateDir } from '@chrischall/mcp-utils/test';

const { realHome } = isolateStateDir({
  prefix: 'simplisafe-test-cache-',
  env: {
    SIMPLISAFE_TOKEN_CACHE: 'false',
    SIMPLISAFE_TOKEN_FILE: (dir) => join(dir, 'token.json'),
  },
});
installHomeLeakGuard({ home: realHome, stateDirs: ['.simplisafe-mcp'], removeCreated: true });
