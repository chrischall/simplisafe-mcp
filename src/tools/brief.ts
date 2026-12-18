/**
 * The system read's `view: "brief"`: the alarm and every door lock as they are
 * now, one line each (`Front Door — no date — locked`), for a host composing a
 * spoken answer. Nothing else: no events, sensors, cameras, PINs or places.
 *
 * What cannot be known — an offline system or lock, a state this server does
 * not recognise, a failed read — is an `-- error:` note, never the last state
 * seen. Someone will decide from this whether to go and check the door.
 */
import { NO_DATE, briefFlat, briefLine, briefResult } from '@chrischall/mcp-utils';
import type { SimpliSafeClient, SimpliSafeSystemSummary } from '../client.js';
import { lockStateName, normalizeSystem } from '../normalize.js';

const WHO_WROTE = 'Lock names are typed by whoever set up the system.';

/**
 * `alarmState` as a person says it. `ENTRY_DELAY` and `ALARM_COUNT` (a sensor
 * opened and the siren is counting down) come from the reference client's enum
 * and have not been seen live. Anything absent here is reported as unread.
 */
const ALARM_WORDS: Record<string, string> = {
  OFF: 'disarmed',
  HOME: 'armed home',
  AWAY: 'armed away',
  HOME_COUNT: 'arming home',
  AWAY_COUNT: 'arming away',
  ENTRY_DELAY: 'entry delay',
  ALARM_COUNT: 'entry delay',
  ALARM: 'triggered',
};

/** A slow lock poll gives way after this, so it cannot hold up the alarm state. */
const LOCK_READ_MS = 12_000;

/** `work`, or a rejection once `ms` have passed. */
function within<T>(ms: number, work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('too slow')), ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

interface Reading {
  lines: string[];
  errors: string[];
}

const line = (title: string, status: string): string => briefLine({ title, date: NO_DATE, status });

/**
 * The door locks of one system. Polled FRESH, as simplisafe_list_locks does by
 * default: the cached payload can be minutes old, carries nothing that says so,
 * and has reported a jammed lock as cleanly unlocked. The poll is a GET that
 * asks the base station for its devices' state; it moves no lock.
 */
async function readLocks(client: SimpliSafeClient, sid: number, prefix: string): Promise<Reading> {
  const res = await client.request<{ sensors?: Record<string, unknown>[] }>(
    'GET',
    `/ss3/subscriptions/${sid}/sensors`,
    { query: { forceUpdate: 'true' } },
  );
  if (!Array.isArray(res?.sensors)) throw new Error('no device list');

  const out: Reading = { lines: [], errors: [] };
  for (const lock of res.sensors.filter((s) => Number(s.type) === 16)) {
    const name = briefFlat(lock.name) ?? 'Unnamed lock';
    const offline = (lock.flags as Record<string, unknown> | undefined)?.offline;
    const state = lockStateName(lock.status as Record<string, unknown> | undefined);
    // The name goes last, so cutting a long one never cuts the meaning.
    if (offline) out.errors.push(`state unknown, the lock is offline: ${name}`);
    else if (state === 'unknown') out.errors.push(`state unknown, the lock reports none: ${name}`);
    else out.lines.push(line(prefix + name, state));
  }
  return out;
}

async function readOne(client: SimpliSafeClient, system: SimpliSafeSystemSummary, prefix: string): Promise<Reading> {
  const { alarmState, isAlarming, isOffline } = normalizeSystem(system.raw);
  if (isOffline) {
    return { lines: [], errors: ['the system is offline, so the alarm and lock states are unknown'] };
  }

  const out: Reading = { lines: [], errors: [] };
  const word = isAlarming ? 'triggered' : ALARM_WORDS[alarmState ?? ''];
  if (word) out.lines.push(line(prefix ? `${prefix}alarm` : 'Alarm', word));
  else out.errors.push('could not read the alarm state');

  if (system.systemVersion !== 3) {
    out.errors.push('door locks can only be read on a SimpliSafe 3 system');
    return out;
  }
  try {
    const locks = await within(LOCK_READ_MS, readLocks(client, system.sid, prefix));
    out.lines.push(...locks.lines);
    out.errors.push(...locks.errors);
  } catch {
    // The alarm state is already known; a failed or slow lock read must not lose it.
    out.errors.push('could not read the door locks, so their states are unknown');
  }
  return out;
}

/**
 * Every system when `sid` is absent — unlike the other views, where several
 * systems make it required: nothing here acts on a system, so there is no wrong
 * one to pick. Several are told apart by sid, never by location, whose label is
 * usually the street address.
 */
export async function briefSystems(client: SimpliSafeClient, sid: number | undefined) {
  const systems = sid === undefined ? await client.listSystems() : [await client.resolveSystem(sid)];
  const several = systems.length > 1;
  const readings = await Promise.all(
    systems.map(async (system) => {
      const { lines, errors } = await readOne(client, system, several ? `System ${system.sid} ` : '');
      return { lines, errors: several ? errors.map((e) => `system ${system.sid}: ${e}`) : errors };
    }),
  );
  return briefResult(
    readings.flatMap((r) => r.lines),
    { errors: readings.flatMap((r) => r.errors), whoWrote: WHO_WROTE },
  );
}
