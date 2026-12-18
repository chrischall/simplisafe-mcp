import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  expectMintHintContract,
  listRegisteredTools,
  mintHintReport,
  type ListedTool,
} from '@chrischall/mcp-utils/test';
import { createTestHarness, subscriptionFixture } from './helpers.js';
import { client } from '../src/client.js';
import { registerSystemTools } from '../src/tools/systems.js';
import { registerDeviceTools } from '../src/tools/devices.js';
import { registerEventTools } from '../src/tools/events.js';
import { registerAlarmTools } from '../src/tools/alarm.js';
import { registerLockTools } from '../src/tools/locks.js';
import { registerUtilityTools } from '../src/tools/utilities.js';

/**
 * Context-group hints (`_meta.mint`, the mcp-host context-groups contract),
 * read off the SERVED tools/list — what a host sees — so a new tool cannot
 * skip the decision. The contract rules are the fleet kit's; the intent table
 * below is this server's decision.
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

/** The tools per declared intent — this table is the assertion. */
const EXPECTED_BY_INTENT: Record<string, string[]> = {
  lookup: [
    'simplisafe_get_pins',
    'simplisafe_get_settings',
    'simplisafe_list_locks',
    'simplisafe_list_sensors',
    'simplisafe_list_systems',
  ],
  'whats-new': ['simplisafe_get_events'],
  'whats-status': ['simplisafe_get_system'],
  'turn-on-off': ['simplisafe_set_alarm_state', 'simplisafe_set_lock_state'],
};

const sortedGroups = (byIntent: Record<string, string[]>) =>
  Object.fromEntries(Object.entries(byIntent).map(([k, v]) => [k, [...v].sort()]));

describe('_meta.mint on tools/list', () => {
  it('every tool but the healthcheck carries a valid home hint', async () => {
    expectMintHintContract(await served(), { prefix: 'simplisafe', domain: 'home' });
  });

  it('declares the expected intent for every tool', async () => {
    expect(sortedGroups(mintHintReport(await served(), { prefix: 'simplisafe' }).byIntent)).toEqual(
      EXPECTED_BY_INTENT,
    );
  });

  it('marks one canonical read per intent: the event log answers whats-new, the system whats-status', async () => {
    expect([...mintHintReport(await served(), { prefix: 'simplisafe' }).canonical].sort()).toEqual([
      'simplisafe_get_events',
      'simplisafe_get_system',
    ]);
  });

  it('the status read offers view: brief, needs no argument, and names no subject or range', async () => {
    const system = (await served()).find((t) => t.name === 'simplisafe_get_system')!;
    const schema = system.inputSchema as { properties: Record<string, { enum?: string[] }>; required?: string[] };
    expect(schema.properties.view?.enum).toEqual(['full', 'brief']);
    expect(schema.required ?? []).toEqual([]);
    expect(system.annotations?.readOnlyHint).toBe(true);
    expect(system._meta?.mint).toEqual({
      domain: 'home',
      intent: 'whats-status',
      canonical: true,
      aliases: ['alarm', 'security system', 'armed', 'locks', 'door locks', 'doors', 'locked', 'simplisafe'],
    });
  });

  it('the canonical read offers view: brief and names no subject or range it cannot honour', async () => {
    const events = (await served()).find((t) => t.name === 'simplisafe_get_events')!;
    const props = events.inputSchema?.properties as Record<string, { enum?: string[] }> | undefined;
    expect(props?.view?.enum).toEqual(['full', 'brief']);
    // No subject: see src/tools/hints.ts. No `when`: the log takes a start, never a range.
    expect(events._meta?.mint).toEqual({
      domain: 'home',
      intent: 'whats-new',
      canonical: true,
      aliases: ['alarm', 'security', 'security system', 'activity', 'doors', 'sensors', 'simplisafe'],
    });
  });

  it('the arm/disarm and lock writes carry the words a person says', async () => {
    const tools = await served();
    const aliasesOf = (n: string) =>
      (tools.find((t) => t.name === n)?._meta?.mint as { aliases?: string[] } | undefined)?.aliases;
    expect(aliasesOf('simplisafe_set_alarm_state')).toEqual(['alarm', 'arm', 'disarm', 'security system', 'away mode', 'home mode']);
    expect(aliasesOf('simplisafe_set_lock_state')).toEqual(['lock', 'unlock', 'door lock', 'deadbolt', 'smart lock']);
  });
});

describe('simplisafe_get_events view: brief', () => {
  const resolveSpy = vi.spyOn(client, 'resolveSystem');
  const requestSpy = vi.spyOn(client, 'request');

  const event = (id: number, info: string, sensorName?: string, eventType = 'activity') => ({
    eventId: id,
    eventTimestamp: 1785238087 - id,
    eventType,
    sensorName,
    info,
  });

  beforeEach(() => {
    resolveSpy.mockReset().mockResolvedValue({ sid: 7858153, systemVersion: 3, raw: subscriptionFixture() });
    requestSpy.mockReset();
  });
  afterEach(() => {
    resolveSpy.mockReset();
    requestSpy.mockReset();
  });

  async function brief(args: Record<string, unknown> = {}) {
    const h = await createTestHarness((server) => registerEventTools(server, client));
    try {
      const result = await h.callTool('simplisafe_get_events', { view: 'brief', ...args });
      const text = (result as { content: { text: string }[] }).content[0]!.text;
      return JSON.parse(text) as { untrusted_content: boolean; note: string; data: string[] };
    } finally {
      await h.close();
    }
  }

  it('answers one line per event inside the untrusted-data envelope', async () => {
    requestSpy.mockResolvedValue({
      events: [event(1, 'Doorlock Unlocked', 'Front Door'), event(2, 'Alarm triggered', undefined, 'alarm')],
    } as never);
    const out = await brief();
    expect(out.untrusted_content).toBe(true);
    expect(out.note).toMatch(/SimpliSafe/);
    expect(out.data).toEqual([
      `Front Door: Doorlock Unlocked — ${new Date((1785238087 - 1) * 1000).toISOString()} — activity`,
      `Alarm triggered — ${new Date((1785238087 - 2) * 1000).toISOString()} — alarm`,
    ]);
  });

  it('keeps every line within 120 characters, shortening the title', async () => {
    requestSpy.mockResolvedValue({ events: [event(1, 'x'.repeat(300), 'Garage')] } as never);
    const [line] = (await brief()).data;
    expect(line!.length).toBeLessThanOrEqual(120);
    expect(line).toMatch(/^Garage: x+… — .+ — activity$/);
  });

  it('cuts the line as a WHOLE, the event type too when a long one would overflow', async () => {
    requestSpy.mockResolvedValue({
      events: [event(1, 'Doorlock Unlocked', 'Front Door', 't'.repeat(200))],
    } as never);
    const [line] = (await brief()).data;
    expect(line!.length).toBeLessThanOrEqual(120);
    expect(line).toMatch(/^Front Door: Doorlock Un… — .+ — t+…$/);
  });

  it('escapes a title that starts with "-- " so the item never reads as a note', async () => {
    requestSpy.mockResolvedValue({ events: [{ eventId: 9, info: '-- none' }] } as never);
    expect((await brief()).data).toEqual(['\\-- none — no date — event']);
  });

  it('escapes a title that starts with a backslash', async () => {
    requestSpy.mockResolvedValue({ events: [{ eventId: 9, sensorName: '\\Hall', info: 'Open' }] } as never);
    expect((await brief()).data).toEqual(['\\\\Hall: Open — no date — event']);
  });

  it('says "no date" for an event without a timestamp', async () => {
    requestSpy.mockResolvedValue({ events: [{ eventId: 9, info: 'Sensor error' }] } as never);
    expect((await brief()).data).toEqual(['Sensor error — no date — event']);
  });

  it('answers "-- none" for an empty log', async () => {
    requestSpy.mockResolvedValue({ events: [] } as never);
    expect((await brief()).data).toEqual(['-- none']);
  });

  it('answers "-- none" when the type filter leaves nothing', async () => {
    requestSpy.mockResolvedValue({ events: [event(1, 'Doorlock Unlocked', 'Front Door')] } as never);
    expect((await brief({ event_type: 'alarm' })).data).toEqual(['-- none']);
  });

  it('adds "-- more" when the page came back full, so a partial log is never silent', async () => {
    requestSpy.mockResolvedValue({ events: [event(1, 'a'), event(2, 'b')] } as never);
    const out = await brief({ num_events: 2 });
    expect(out.data).toHaveLength(3);
    expect(out.data[2]).toBe('-- more');
  });

  it('says "-- more", not "-- none", when the filter empties a full page', async () => {
    requestSpy.mockResolvedValue({ events: [event(1, 'a'), event(2, 'b')] } as never);
    expect((await brief({ num_events: 2, event_type: 'alarm' })).data).toEqual(['-- more']);
  });

  it('adds "-- more" on a full default page of 50', async () => {
    requestSpy.mockResolvedValue({ events: Array.from({ length: 50 }, (_, i) => event(i + 1, `e${i}`)) } as never);
    const out = await brief();
    expect(out.data).toHaveLength(51);
    expect(out.data.at(-1)).toBe('-- more');
  });

  it('leaves the full view unchanged', async () => {
    requestSpy.mockResolvedValue({ events: [event(1, 'Doorlock Unlocked', 'Front Door')] } as never);
    const h = await createTestHarness((server) => registerEventTools(server, client));
    try {
      const result = await h.callTool('simplisafe_get_events', {});
      const parsed = JSON.parse((result as { content: { text: string }[] }).content[0]!.text);
      expect(parsed).toMatchObject({ sid: 7858153, count: 1 });
      expect(parsed.events[0]).toMatchObject({ info: 'Doorlock Unlocked', sensorName: 'Front Door' });
    } finally {
      await h.close();
    }
  });
});
