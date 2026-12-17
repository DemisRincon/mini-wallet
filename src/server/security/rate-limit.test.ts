import { describe, expect, it } from "@jest/globals";
import { minutesText } from "./limits";
import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter (sliding window)", () => {
  it("allows up to the limit inside the window, then says when to retry", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: 1000 });
    expect([0, 100, 200].map((t) => limiter.hit("ip", t).allowed)).toEqual([true, true, true]);
    expect(limiter.hit("ip", 300)).toEqual({ allowed: false, retryAfterMs: 700 });
  });

  it("slides: an event leaves the window exactly windowMs after it happened", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    limiter.hit("ip", 0);
    limiter.hit("ip", 500);
    expect(limiter.check("ip", 999).allowed).toBe(false);
    expect(limiter.check("ip", 1000).allowed).toBe(true);
    // A burst at the edge of a fixed window would pass twice the limit; this does not.
    limiter.hit("ip", 1000);
    expect(limiter.hit("ip", 1001)).toEqual({ allowed: false, retryAfterMs: 499 });
  });

  it("does not count blocked attempts, so waiting is enough to get in", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    limiter.hit("ip", 0);
    for (let t = 1; t < 1000; t += 100) limiter.hit("ip", t);
    expect(limiter.hit("ip", 1000).allowed).toBe(true);
  });

  it("keeps keys apart and can forget one", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    limiter.record("a", 0);
    expect(limiter.check("a", 1).allowed).toBe(false);
    expect(limiter.check("b", 1).allowed).toBe(true);
    limiter.reset("a");
    expect(limiter.check("a", 2).allowed).toBe(true);
  });

  it("check does not count; record always counts", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    limiter.check("a", 0);
    limiter.check("a", 0);
    expect(limiter.check("a", 0).allowed).toBe(true);
    limiter.record("a", 0);
    expect(limiter.check("a", 0).allowed).toBe(false);
  });
});

describe("minutesText", () => {
  it.each([
    [1, "1 minuto"],
    [60_000, "1 minuto"],
    [60_001, "2 minutos"],
    [15 * 60_000, "15 minutos"],
  ])("%i ms → %s", (ms, text) => {
    expect(minutesText(ms)).toBe(text);
  });

  it("drops keys that went idle, so one-off keys do not pile up (ADR-037)", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: 1_000 });
    for (let i = 0; i < 50; i += 1) limiter.record(`one-off-${i}`, 0);
    expect(limiter.size()).toBe(50);

    limiter.record("later", 1_500);
    expect(limiter.size()).toBe(1);
  });

  it("keeps a key that still has events inside its window", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: 1_000 });
    limiter.record("recent", 900);
    limiter.record("other", 1_500);
    expect(limiter.check("recent", 1_500)).toEqual({ allowed: true });
    expect(limiter.size()).toBe(2);
  });
});
