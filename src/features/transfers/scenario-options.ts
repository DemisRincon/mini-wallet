import type { ScenarioChoice } from "./submission.types";

/**
 * What the reviewer can pick on step 2 (ADR-035). The labels say what happens next,
 * so each failure screen can be reached on purpose, with any account.
 */
export const SCENARIO_OPTIONS: readonly { value: ScenarioChoice; label: string }[] = [
  { value: "random", label: "Aleatorio (como lo pide el reto)" },
  { value: "success", label: "Éxito" },
  { value: "network_error", label: "Error de red (el reintento funciona)" },
  { value: "insufficient_funds", label: "Fondos insuficientes" },
  { value: "timeout", label: "Tiempo agotado (el envío sí se hizo)" },
  { value: "unknown", label: "Error desconocido" },
];

export const isScenarioChoice = (value: string): value is ScenarioChoice =>
  SCENARIO_OPTIONS.some((option) => option.value === value);
