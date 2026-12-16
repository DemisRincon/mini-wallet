import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { createLatency, noDelay } from "./latency";

afterEach(() => {
  jest.useRealTimers();
});

describe("simulated latency", () => {
  it("waits the configured milliseconds", async () => {
    jest.useFakeTimers();
    let done = false;
    const waiting = createLatency(600)().then(() => {
      done = true;
    });

    await jest.advanceTimersByTimeAsync(599);
    expect(done).toBe(false);
    await jest.advanceTimersByTimeAsync(1);
    await waiting;
    expect(done).toBe(true);
  });

  it("resolves immediately with 0 ms or the no-op delay", async () => {
    await expect(createLatency(0)()).resolves.toBeUndefined();
    await expect(noDelay()).resolves.toBeUndefined();
  });
});
