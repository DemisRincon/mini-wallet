import { describe, expect, it } from "@jest/globals";
import { isScenario, weightedPicker, type Scenario } from "./scenarios";

describe("weighted scenario picker", () => {
  it.each([
    [0, "success"],
    [0.5999, "success"],
    [0.6, "network_error"],
    [0.7, "insufficient_funds"],
    [0.8, "timeout"],
    [0.9, "unknown"],
    [0.9999, "unknown"],
  ] as const)("maps %d to %s with the default 60/10/10/10/10 weights", (value, scenario) => {
    expect(weightedPicker(() => value)()).toBe(scenario);
  });

  it("follows custom weights and never picks a scenario with weight 0", () => {
    const pick = weightedPicker(() => 0.99, {
      success: 1,
      network_error: 0,
      insufficient_funds: 0,
      timeout: 0,
      unknown: 0,
    });
    expect(pick()).toBe("success");
  });

  it("falls back to success if the generator misbehaves", () => {
    expect(weightedPicker(() => 1)()).toBe("success");
  });

  it("produces roughly the configured shares over many draws", () => {
    let seed = 42;
    const random = () => (seed = (seed * 1_103_515_245 + 12_345) % 2 ** 31) / 2 ** 31; // fixed LCG
    const pick = weightedPicker(random);
    const counts: Partial<Record<Scenario, number>> = {};
    for (let i = 0; i < 10_000; i += 1) {
      const scenario = pick();
      counts[scenario] = (counts[scenario] ?? 0) + 1;
    }
    expect(counts.success).toBeGreaterThan(5_700);
    expect(counts.success).toBeLessThan(6_300);
    expect(counts.timeout).toBeGreaterThan(800);
  });

  it("recognises scenario names", () => {
    expect(isScenario("timeout")).toBe(true);
    expect(isScenario("explode")).toBe(false);
  });
});
