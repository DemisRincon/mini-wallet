import "server-only";

/** The confirmation outcomes the challenge asks for (ADR-014). */
export const SCENARIOS = [
  "success",
  "network_error",
  "insufficient_funds",
  "timeout",
  "unknown",
] as const;
export type Scenario = (typeof SCENARIOS)[number];

/** Strategy that decides how a transfer ends. Injected so tests and E2E are deterministic. */
export type ScenarioPicker = () => Scenario;

export const alwaysSucceed: ScenarioPicker = () => "success";
