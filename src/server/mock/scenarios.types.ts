import type { Scenario } from "./scenarios";

/** Strategy that decides how a transfer ends. Injected so tests and E2E are deterministic. */
export type ScenarioPicker = () => Scenario;
