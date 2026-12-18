/**
 * `_meta.mint` hints (the mcp-host context-groups contract): which canonical
 * group a tool belongs to, what kind of ask it answers, and the everyday words
 * its name and description lack. Inert data to any other client.
 *
 * Group `home`, with two canonical reads: "what's new" is the base station's
 * event log (`simplisafe_get_events`), and "what is the state of things now"
 * is the alarm and the door locks (`simplisafe_get_system`). That one is the
 * system read rather than simplisafe_list_locks because the alarm state lives
 * on the system record, and rather than simplisafe_list_systems because it
 * already takes a `sid`. Nothing here is due or scheduled, so there is no
 * whats-due or whats-on read.
 *
 * No `subject`: the systems ARE listable, but `sid` is optional on the
 * common one-system account, and the only labels a system carries are its
 * location fields — usually an empty `locationName`, so in practice the street
 * address or city — which would put the person's address into every tool
 * listing. Listing them at start would also spend a refresh-token exchange on
 * every boot, before anything was asked. A multi-system account names `sid`,
 * except on the status read's brief view, which answers for every system and
 * tells them apart by sid, never by location.
 * No `when`: the log takes a start (`from_timestamp`, Unix seconds), never a
 * range, and the status read answers for now.
 */
import { mintMeta } from '@chrischall/mcp-utils/mint';

/** The `_meta` builder for this server's one group. */
export const homeMeta = mintMeta('home');

/** A read: state, settings, devices. */
export const LOOKUP_META = homeMeta('lookup');

/** The canonical "anything new at home?" read. */
export const EVENTS_META = homeMeta('whats-new', {
  canonical: true,
  aliases: ['alarm', 'security', 'security system', 'activity', 'doors', 'sensors', 'simplisafe'],
});

/** The canonical "is the alarm on, are the doors locked?" read. */
export const STATUS_META = homeMeta('whats-status', {
  canonical: true,
  aliases: ['alarm', 'security system', 'armed', 'locks', 'door locks', 'doors', 'locked', 'simplisafe'],
});

/** Arm / disarm. */
export const ALARM_META = homeMeta('turn-on-off', {
  aliases: ['alarm', 'arm', 'disarm', 'security system', 'away mode', 'home mode'],
});

/** Lock / unlock. */
export const LOCK_META = homeMeta('turn-on-off', {
  aliases: ['lock', 'unlock', 'door lock', 'deadbolt', 'smart lock'],
});
