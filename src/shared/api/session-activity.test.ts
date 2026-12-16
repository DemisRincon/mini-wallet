import { describe, expect, it, jest } from "@jest/globals";
import { lastSessionActivity, subscribeSessionActivity, touchSession } from "./session-activity";

describe("session activity", () => {
  it("records the last contact and tells subscribers", () => {
    const listener = jest.fn();
    const unsubscribe = subscribeSessionActivity(listener);
    touchSession(1_000);
    expect(lastSessionActivity()).toBe(1_000);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    touchSession(2_000);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
