import { describe, it, expect } from 'vitest';
import { annotationProblems, listRegisteredTools, type ListedTool } from '@chrischall/mcp-utils/test';
import { client } from '../src/client.js';
import { registerSystemTools } from '../src/tools/systems.js';
import { registerDeviceTools } from '../src/tools/devices.js';
import { registerEventTools } from '../src/tools/events.js';
import { registerAlarmTools } from '../src/tools/alarm.js';
import { registerLockTools } from '../src/tools/locks.js';
import { registerUtilityTools } from '../src/tools/utilities.js';

/**
 * Fleet annotation rules, read off the SERVED tools/list rather than a
 * hand-kept list: `destructiveHint` defaults to TRUE whenever readOnlyHint is
 * false, and `openWorldHint` defaults to true, so a forgotten hint and a
 * considered one are indistinguishable on the wire — the shared rules make
 * every tool choose.
 */
const served = (): Promise<ListedTool[]> =>
  listRegisteredTools(
    [
      registerSystemTools,
      registerDeviceTools,
      registerEventTools,
      registerAlarmTools,
      registerLockTools,
      registerUtilityTools,
    ].map((register) => (server: Parameters<typeof register>[0]) => register(server, client)),
  );

describe('tool annotations', () => {
  it('covers the full surface (guards against a registrar being dropped here)', async () => {
    expect(await served()).toHaveLength(10);
  });

  it('follows the fleet annotation rules', async () => {
    expect(annotationProblems(await served())).toEqual([]);
  });

  it('marks every tool open-world (each one calls the SimpliSafe API)', async () => {
    const notOpen = (await served()).filter((t) => t.annotations?.openWorldHint !== true).map((t) => t.name);
    expect(notOpen).toEqual([]);
  });

  it('pins the destructive set', async () => {
    // set_alarm_state can disarm and set_lock_state can unlock — both reduce
    // security. get_pins spills live alarm codes into the conversation, which
    // no tool here can take back.
    const destructive = (await served())
      .filter((t) => t.annotations?.readOnlyHint === false && t.annotations?.destructiveHint === true)
      .map((t) => t.name)
      .sort();
    expect(destructive).toEqual([
      'simplisafe_get_pins',
      'simplisafe_set_alarm_state',
      'simplisafe_set_lock_state',
    ]);
  });
});
