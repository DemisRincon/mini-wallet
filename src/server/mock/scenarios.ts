import "server-only";
import { SCENARIOS, type Scenario } from "@/features/transfers/contracts";
import type { ScenarioPicker } from "./scenarios.types";

// The list is part of the API contract, so the client can offer the same choices.
export { SCENARIOS, type Scenario };

export const alwaysSucceed: ScenarioPicker = () => "success";

export const isScenario = (value: string): value is Scenario =>
  (SCENARIOS as readonly string[]).includes(value);

/** ADR-014: success most of the time, so the demo is usable, and every failure reachable. */
export const DEFAULT_WEIGHTS: Record<Scenario, number> = {
  success: 60,
  network_error: 10,
  insufficient_funds: 10,
  timeout: 10,
  unknown: 10,
};

/**
 * Weighted draw. `random` returns a number in [0, 1) like `Math.random`; it is a
 * parameter so tests can pin every outcome.
 */
export function weightedPicker(
  random: () => number,
  weights: Record<Scenario, number> = DEFAULT_WEIGHTS,
): ScenarioPicker {
  const total = SCENARIOS.reduce((sum, scenario) => sum + weights[scenario], 0);
  return () => {
    let remaining = random() * total;
    for (const scenario of SCENARIOS) {
      remaining -= weights[scenario];
      if (remaining < 0) return scenario;
    }
    return "success"; // only reachable if random() returned 1 or more
  };
}
