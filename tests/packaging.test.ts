// Publish-time invariants that otherwise only fail once a tag exists: the
// package.json `files`/`bin`, plugin.json's `mcpServers` (the key Claude Code
// actually reads — a bare `mcp` key is ignored), .mcp.json's `npx` launch,
// server.json's registry limits and schema, the mcpb manifest schema, the
// manifest's tool roster, and the release-please version files.
import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import {
  checkManifestRoster,
  checkPackaging,
  checkReleaseFiles,
  listRegisteredTools,
} from '@chrischall/mcp-utils/test';
import { client } from '../src/client.js';
import { registerSystemTools } from '../src/tools/systems.js';
import { registerDeviceTools } from '../src/tools/devices.js';
import { registerEventTools } from '../src/tools/events.js';
import { registerAlarmTools } from '../src/tools/alarm.js';
import { registerLockTools } from '../src/tools/locks.js';
import { registerUtilityTools } from '../src/tools/utilities.js';

const root = join(import.meta.dirname, '..');

describe('packaging', () => {
  it('package.json, plugin.json, .mcp.json, server.json and manifest.json are publishable', () => {
    expect(checkPackaging({ root })).toEqual([]);
  });

  it('every version-bearing file is registered with release-please and in sync', () => {
    expect(checkReleaseFiles({ root, versionFiles: ['src/version.ts'] })).toEqual([]);
  });

  it('manifest.json and the README name exactly the served tools', async () => {
    const registered = await listRegisteredTools(
      [
        registerSystemTools,
        registerDeviceTools,
        registerEventTools,
        registerAlarmTools,
        registerLockTools,
        registerUtilityTools,
      ].map((register) => (server: Parameters<typeof register>[0]) => register(server, client)),
    );
    expect(checkManifestRoster({ root, registered, readme: true, prefix: 'simplisafe' })).toEqual([]);
  });
});
