import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest';
import { registerSystemTools } from '../../src/tools/systems.js';
import { client } from '../../src/client.js';
import { createTestHarness, subscriptionFixture, lockSensorFixture, entrySensorFixture } from '../helpers.js';
import { parseToolResult } from '@chrischall/mcp-utils/test';

// simplisafe_get_system, view: "brief" — the canonical "what is the state of
// things at home right now?" read: the alarm and every door lock.
const listSpy = vi.spyOn(client, 'listSubscriptions');
const requestSpy = vi.spyOn(client, 'request');
const writeSpy = vi.spyOn(client, 'write');

const harness = await createTestHarness((server) => registerSystemTools(server, client));

beforeEach(() => {
  listSpy.mockReset();
  requestSpy.mockReset().mockResolvedValue({ sensors: [] } as never);
  writeSpy.mockReset();
});
afterAll(() => harness.close());

/** A subscription with fields of its `location` and `location.system` replaced. */
function subscription(
  base: Parameters<typeof subscriptionFixture>[0],
  system: Record<string, unknown> = {},
  location: Record<string, unknown> = {},
) {
  const sub = subscriptionFixture(base);
  const loc = sub.location as Record<string, unknown>;
  Object.assign(loc, location);
  Object.assign(loc.system as Record<string, unknown>, system);
  return sub;
}

const withLocks = (...sensors: Record<string, unknown>[]) => requestSpy.mockResolvedValue({ sensors } as never);

async function brief(args: Record<string, unknown> = {}) {
  const result = await harness.callTool('simplisafe_get_system', { view: 'brief', ...args });
  return parseToolResult(result) as { untrusted_content: boolean; note: string; data: string[] };
}

describe('simplisafe_get_system, view: brief', () => {
  it('answers the alarm and each door lock with no other argument, and nothing else', async () => {
    listSpy.mockResolvedValue([subscriptionFixture({ alarmState: 'OFF' })]);
    withLocks(
      lockSensorFixture({ name: 'Front Door', lockState: 1 }),
      entrySensorFixture({ name: 'Kitchen Window' }),
      lockSensorFixture({ name: 'Mudroom', lockState: 2 }),
      lockSensorFixture({ name: 'Garage', lockState: 1, lockJamState: 1 }),
    );
    expect(await brief()).toEqual({
      untrusted_content: true,
      note: expect.stringMatching(/^Lock names are typed by whoever set up the system\./),
      data: [
        'Alarm — no date — disarmed',
        'Front Door — no date — locked',
        'Mudroom — no date — unlocked',
        'Garage — no date — jammed',
      ],
    });
  });

  it.each([
    ['OFF', 'disarmed'],
    ['HOME', 'armed home'],
    ['AWAY', 'armed away'],
    ['HOME_COUNT', 'arming home'],
    ['AWAY_COUNT', 'arming away'],
    ['ENTRY_DELAY', 'entry delay'],
    ['ALARM_COUNT', 'entry delay'],
    ['ALARM', 'triggered'],
  ])('says %s as "%s"', async (alarmState, word) => {
    listSpy.mockResolvedValue([subscriptionFixture({ alarmState })]);
    expect((await brief()).data).toEqual([`Alarm — no date — ${word}`]);
  });

  it('says triggered while the system reports it is alarming, whatever mode it is in', async () => {
    listSpy.mockResolvedValue([subscription({ alarmState: 'AWAY' }, { isAlarming: true })]);
    expect((await brief()).data).toEqual(['Alarm — no date — triggered']);
  });

  it.each([['TEST'], [undefined]])('never guesses an alarm state it does not know (%s)', async (alarmState) => {
    listSpy.mockResolvedValue([subscription({}, { alarmState })]);
    withLocks(lockSensorFixture({ name: 'Front Door', lockState: 1 }));
    expect((await brief()).data).toEqual([
      'Front Door — no date — locked',
      '-- error: could not read the alarm state',
    ]);
  });

  it('reads the locks fresh, because the cached reading can be minutes old, and writes nothing', async () => {
    listSpy.mockResolvedValue([subscriptionFixture({ sid: 111 })]);
    await brief();
    expect(requestSpy.mock.calls).toEqual([
      ['GET', '/ss3/subscriptions/111/sensors', { query: { forceUpdate: 'true' } }],
    ]);
    expect(writeSpy).not.toHaveBeenCalled();
  });

  it('never repeats the last state of a lock that is offline or reports none', async () => {
    listSpy.mockResolvedValue([subscriptionFixture()]);
    withLocks(
      { ...lockSensorFixture({ name: 'Front Door', lockState: 1 }), flags: { offline: true } },
      lockSensorFixture({ name: 'Mudroom', lockState: 0 }),
      { type: 16, name: 'Garage' },
    );
    expect((await brief()).data).toEqual([
      'Alarm — no date — disarmed',
      '-- error: state unknown, the lock is offline: Front Door',
      '-- error: state unknown, the lock reports none: Mudroom',
      '-- error: state unknown, the lock reports none: Garage',
    ]);
  });

  it('gives up on a lock read that never answers, and still says the alarm state', async () => {
    vi.useFakeTimers();
    try {
      listSpy.mockResolvedValue([subscriptionFixture({ alarmState: 'AWAY' })]);
      requestSpy.mockImplementation((() => new Promise(() => {})) as never);
      const answer = brief();
      await vi.advanceTimersByTimeAsync(12_000);
      expect((await answer).data).toEqual([
        'Alarm — no date — armed away',
        '-- error: could not read the door locks, so their states are unknown',
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('knows nothing about a system that is offline, and does not ask it for its locks', async () => {
    listSpy.mockResolvedValue([subscription({ alarmState: 'HOME' }, { isOffline: true })]);
    expect((await brief()).data).toEqual([
      '-- error: the system is offline, so the alarm and lock states are unknown',
    ]);
    expect(requestSpy).not.toHaveBeenCalled();
  });

  it.each([
    ['the lock read fails', () => requestSpy.mockRejectedValue(new Error('upstream said 12 Example Street'))],
    ['the answer has no device list', () => requestSpy.mockResolvedValue({} as never)],
  ])('still gives the alarm state when %s, and says the locks are unknown', async (_name, arrange) => {
    listSpy.mockResolvedValue([subscriptionFixture({ alarmState: 'AWAY' })]);
    arrange();
    expect((await brief()).data).toEqual([
      'Alarm — no date — armed away',
      '-- error: could not read the door locks, so their states are unknown',
    ]);
  });

  it('gives the alarm state of a system whose locks this server cannot read', async () => {
    listSpy.mockResolvedValue([subscriptionFixture({ version: 2, alarmState: 'HOME' })]);
    expect((await brief()).data).toEqual([
      'Alarm — no date — armed home',
      '-- error: door locks can only be read on a SimpliSafe 3 system',
    ]);
    expect(requestSpy).not.toHaveBeenCalled();
  });

  it('answers for every system, by its number and never by its location', async () => {
    const place = { locationName: 'Lake House', street1: '12 Example Street', city: 'Testville' };
    listSpy.mockResolvedValue([
      subscription({ sid: 111, alarmState: 'AWAY' }, {}, place),
      subscription({ sid: 222, alarmState: 'OFF' }, {}, place),
      subscription({ sid: 333 }, { isOffline: true }, place),
    ]);
    requestSpy.mockImplementation((async (_method: string, path: string) => {
      if (path.includes('/222/')) throw new Error('timeout');
      return { sensors: [lockSensorFixture({ name: 'Front Door', lockState: 1 }), lockSensorFixture({ name: 'Back', lockState: 0 })] };
    }) as never);
    const out = await brief();
    expect(out.data).toEqual([
      'System 111 alarm — no date — armed away',
      'System 111 Front Door — no date — locked',
      'System 222 alarm — no date — disarmed',
      '-- error: system 111: state unknown, the lock reports none: Back',
      '-- error: system 222: could not read the door locks, so their states are unknown',
      '-- error: system 333: the system is offline, so the alarm and lock states are unknown',
    ]);
    expect(JSON.stringify(out)).not.toMatch(/Lake|Example|Testville/);
  });

  it('answers for the one system named by sid', async () => {
    listSpy.mockResolvedValue([subscriptionFixture({ sid: 111 }), subscriptionFixture({ sid: 222, alarmState: 'HOME' })]);
    expect((await brief({ sid: 222 })).data).toEqual(['Alarm — no date — armed home']);
  });

  it('keeps a typed name on one line of at most 120 characters and never lets it pose as a note', async () => {
    listSpy.mockResolvedValue([subscriptionFixture()]);
    withLocks(
      lockSensorFixture({ name: '-- none', lockState: 1 }),
      lockSensorFixture({ name: `Side\n${'x'.repeat(200)}`, lockState: 2 }),
      lockSensorFixture({ name: '', lockState: 1 }),
      lockSensorFixture({ name: 'y'.repeat(200), lockState: 0 }),
    );
    const { data } = await brief();
    expect(data[1]).toBe('\\-- none — no date — locked');
    expect(data[2]).toMatch(/^Side x+… — no date — unlocked$/);
    expect(data[3]).toBe('Unnamed lock — no date — locked');
    expect(data[4]).toMatch(/^-- error: state unknown, the lock reports none: y+…$/);
    expect(Math.max(...data.map((l) => l.length))).toBe(120);
  });

  it('is an error, not an empty answer, when the account has no system', async () => {
    listSpy.mockResolvedValue([]);
    const result = await harness.callTool('simplisafe_get_system', { view: 'brief' });
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result)).toMatch(/No active SimpliSafe systems/);
  });

  it('leaves the full view unchanged: one system, no lock read, sid required with several', async () => {
    listSpy.mockResolvedValue([subscriptionFixture({ sid: 111, alarmState: 'HOME' })]);
    const absent = parseToolResult(await harness.callTool('simplisafe_get_system'));
    const full = parseToolResult(await harness.callTool('simplisafe_get_system', { view: 'full' }));
    expect(absent).toMatchObject({ sid: 111, alarmState: 'HOME', messages: [] });
    expect(full).toEqual(absent);
    expect(requestSpy).not.toHaveBeenCalled();

    listSpy.mockResolvedValue([subscriptionFixture({ sid: 111 }), subscriptionFixture({ sid: 222 })]);
    expect(JSON.stringify(await harness.callTool('simplisafe_get_system'))).toMatch(/`sid` is required/);
  });
});
