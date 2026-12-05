import { withCallSignal } from '@chrischall/mcp-utils';

/*
 * The confirm gate itself is mcp-utils' `confirmWrite`, called on every
 * invocation of the sensitive tools (arm/disarm, lock/unlock, reveal PINs).
 *
 * The stakes here are higher than in most of the fleet. These calls act on a
 * physical security system: disarming leaves a house unprotected, arming an
 * occupied house can trip a siren and a monitoring-center dispatch, and
 * unlocking opens a real door. A hallucinated or mis-parsed tool call must not
 * do any of that silently, so the gate is unconditional — there is no
 * "trusted" path that skips it. Each caller does its reads BEFORE the gate, so
 * the preview and the bound payload always reflect the system as it is now.
 *
 * This module keeps the post-write helpers those tools share.
 */

/**
 * Detail text for a confirmed write whose post-write re-read failed.
 *
 * The command was already sent and may well have taken effect, so the result
 * must say so unambiguously — a tool error here would read as "the unlock /
 * disarm failed" and invite a retry or a wrong report to the user.
 */
export function unverifiedDetail(err: unknown, reReadTool: string): string {
  const reason = err instanceof Error ? err.message : String(err);
  return (
    `The command WAS sent and accepted, but re-reading the state to verify it failed: ${reason}. ` +
    `Do NOT assume it failed and do not simply retry — check the current state with ${reReadTool}.`
  );
}

/**
 * Run one post-write re-read under `verifyAfterWrite`'s per-read signal.
 *
 * The signal fires at the verification deadline or on the caller's
 * cancellation. Making it the ambient call signal lets the API client abort
 * the in-flight request; racing it as well bounds a read that ignores it.
 */
export function readUnder<T>(signal: AbortSignal, read: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
    withCallSignal(signal, read).then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (err: unknown) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });
}

/**
 * Detail for a verification that produced no answer: the deadline passed or
 * the caller cancelled before any re-read came back.
 */
export function noAnswerDetail(outcome: 'timeout' | 'cancelled', reReadTool: string): string {
  const why =
    outcome === 'cancelled'
      ? 'the request was cancelled before the state could be re-read'
      : 're-reading the state did not answer before the verification deadline';
  return (
    `The command WAS sent and accepted, but ${why}. ` +
    `Do NOT assume it failed and do not simply retry — check the current state with ${reReadTool}.`
  );
}
