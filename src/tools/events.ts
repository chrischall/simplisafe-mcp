import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/server';
import {
  BRIEF_MORE,
  PositiveInt,
  briefLine as fleetBriefLine,
  briefResult,
  minifiedResult,
  toolAnnotations,
} from '@chrischall/mcp-utils';
import type { SimpliSafeClient } from '../client.js';
import { normalizeEvent, type NormalizedEvent } from '../normalize.js';
import { EVENTS_META } from './hints.js';

/** The upstream page size when `num_events` is not given (and its ceiling). */
const DEFAULT_NUM_EVENTS = 50;

/** Who wrote the text a brief line carries, for the untrusted-data envelope's note. */
const WHO_WROTE =
  'Event descriptions are written by SimpliSafe and sensor names by whoever set up the system.';

/**
 * One `view: "brief"` line: `title — <ISO time | no date> — <event type>`, cut
 * to at most 120 characters as a WHOLE by the fleet's `briefLine` (title
 * first, down to its 24-char floor, then the event type). The title is the
 * sensor name and the event text (`Front Door: Doorlock Unlocked`), whichever
 * exist; a title starting with `-- ` or `\` is escaped with one leading `\`,
 * so a sensor name can never read as a note. The date slot carries the full
 * ISO instant, as this tool always has, not just the calendar date.
 */
export function briefLine(e: NormalizedEvent): string {
  const text = e.info ?? e.messageSubject ?? e.sensorTypeName ?? '(event)';
  return fleetBriefLine({
    title: e.sensorName ? `${e.sensorName}: ${text}` : text,
    date: e.isoTime || undefined,
    status: e.eventType || 'event',
  });
}

export function registerEventTools(server: McpServer, client: SimpliSafeClient): void {
  server.registerTool(
    'simplisafe_get_events',
    {
      description:
        'Get recent events recorded by the base station — arm/disarm, sensor opens, lock and ' +
        'unlock, alarms, errors — newest first. Each event carries an ISO timestamp alongside ' +
        'the raw epoch seconds.',
      _meta: EVENTS_META,
      annotations: toolAnnotations({ readOnly: true, openWorld: true }),
      inputSchema: z.object({
        sid: PositiveInt.optional().describe(
          'System id. Optional when the account has exactly one system; required when it has several.',
        ),
        // 50 is a HARD upstream ceiling, verified by bisection against the live
        // API: 50 succeeds, 51 and above return 400 InvalidParameter. Bounding
        // it here turns a confusing upstream 400 into a clear schema error.
        num_events: PositiveInt.max(50)
          .optional()
          .describe(
            'How many events to return, 1-50 (SimpliSafe rejects more than 50). Defaults to 50.',
          ),
        from_timestamp: PositiveInt.optional().describe(
          'Only events at or after this Unix timestamp (seconds).',
        ),
        event_type: z
          .string()
          .optional()
          .describe('Only return events with this eventType, e.g. "activity" or "alarm".'),
        view: z
          .enum(['full', 'brief'])
          .optional()
          .describe(
            '"full" (default) returns the events as records; "brief" returns one line per event — ' +
              '"<sensor>: <event> — <ISO time> — <event type>" — as the untrusted-data envelope\'s ' +
              '`data`, with "-- none" for no events and "-- more" when the page came back full.',
          ),
      }),
    },
    async ({ sid, num_events, from_timestamp, event_type, view }) => {
      const system = await client.resolveSystem(sid);

      // Note the route: events live under the version-neutral
      // /subscriptions/{sid}/events, NOT under the ss3/ prefix the other
      // system routes use.
      const res = await client.request<{ events?: Record<string, unknown>[] }>(
        'GET',
        `/subscriptions/${system.sid}/events`,
        {
          query: {
            numEvents: num_events,
            fromTimestamp: from_timestamp,
          },
        },
      );

      const raw = res.events ?? [];
      let events = raw.map(normalizeEvent);
      if (event_type) {
        const want = event_type.toLowerCase();
        events = events.filter((e) => e.eventType?.toLowerCase() === want);
      }

      if (view === 'brief') {
        const lines = events.map(briefLine);
        // A full page means older events may exist past it; SimpliSafe reports
        // no total, so the note says "more" rather than "N of M". "-- none" is
        // said only when nothing lies past the page either, so the "more" note
        // goes in with the lines rather than through briefResult's `more`
        // (which would emit "-- none" before it when a filter empties a full page).
        if (raw.length >= (num_events ?? DEFAULT_NUM_EVENTS)) lines.push(BRIEF_MORE);
        return briefResult(lines, { whoWrote: WHO_WROTE });
      }

      return minifiedResult({ sid: system.sid, count: events.length, events });
    },
  );
}

export const EVENT_TOOL_NAMES = ['simplisafe_get_events'] as const;
