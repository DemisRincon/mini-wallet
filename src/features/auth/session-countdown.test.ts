import { describe, expect, it } from "@jest/globals";
import { formatCountdown } from "./session-countdown";

describe("formatCountdown", () => {
  it.each([
    [120_000, "2:00"],
    [65_000, "1:05"],
    [59_001, "1:00"],
    [1, "0:01"],
    [0, "0:00"],
    [-5_000, "0:00"],
  ])("%i ms → %s", (ms, text) => {
    expect(formatCountdown(ms)).toBe(text);
  });
});
