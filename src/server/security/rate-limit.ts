import type { RateLimiter, RateLimitResult } from "./rate-limit.types";

/**
 * Sliding window log: keeps the timestamps of the last `limit` events per key, so
 * a burst at the edge of a fixed window cannot double the limit. Memory is bounded
 * by `limit` per key, and once per window the keys whose events all passed are
 * dropped, so keys that are never seen again do not pile up (ADR-037).
 *
 * In memory, like the mock DB: on serverless each instance counts on its own. A real
 * deployment keeps these counters in a shared store such as Redis (ADR-022, G2).
 */
export function createRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}): RateLimiter {
  const events = new Map<string, number[]>();
  let lastSweep = -Infinity;

  /** Drops idle keys. Runs at most once per window, so it costs O(keys) per window. */
  const sweep = (now: number) => {
    if (now - lastSweep < windowMs) return;
    lastSweep = now;
    for (const [key, times] of events) {
      if ((times.at(-1) ?? -Infinity) <= now - windowMs) events.delete(key);
    }
  };

  const recent = (key: string, now: number) => {
    const kept = (events.get(key) ?? []).filter((time) => time > now - windowMs);
    if (kept.length === 0) events.delete(key);
    else events.set(key, kept);
    return kept;
  };

  const check = (key: string, now: number): RateLimitResult => {
    const kept = recent(key, now);
    if (kept.length < limit) return { allowed: true };
    // The oldest event in the window leaves it first.
    return { allowed: false, retryAfterMs: (kept[0] ?? now) + windowMs - now };
  };

  const record = (key: string, now: number) => {
    sweep(now);
    events.set(key, [...recent(key, now), now].slice(-limit));
  };

  return {
    check,
    record,
    hit(key, now) {
      const result = check(key, now);
      if (result.allowed) record(key, now);
      return result;
    },
    reset(key) {
      events.delete(key);
    },
    size: () => events.size,
  };
}
