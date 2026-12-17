export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterMs: number };

/** Sliding-window counter per key (an IP, an identifier, a user). The clock is a parameter. */
export type RateLimiter = {
  /** Whether one more event would be allowed, without counting it. */
  check(key: string, now: number): RateLimitResult;
  /** Counts one event. */
  record(key: string, now: number): void;
  /** `check` and, when allowed, `record`. */
  hit(key: string, now: number): RateLimitResult;
  /** Forgets a key, e.g. failed logins after a successful one. */
  reset(key: string): void;
  /** How many keys are held in memory: lets tests see idle keys go away. */
  size(): number;
};
