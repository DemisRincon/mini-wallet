"use client";

import { useId } from "react";
import { cn } from "@/shared/lib/cn";
import { isScenarioChoice, SCENARIO_OPTIONS } from "../scenario-options";
import type { ScenarioChoice } from "../submission.types";

type ScenarioSelectProps = {
  value: ScenarioChoice;
  onChange: (value: ScenarioChoice) => void;
  disabled?: boolean;
};

/**
 * Lets whoever reviews the challenge pick how the confirmation ends (ADR-035). A native
 * select: keyboard and screen readers work without extra code. It only changes how the
 * reviewer's own transfer ends; the server accepts nothing outside the closed list.
 */
export function ScenarioSelect({ value, onChange, disabled }: ScenarioSelectProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-dashed border-border-strong p-3">
      <label htmlFor={id} className="text-caption font-medium text-text">
        Resultado de la prueba
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        aria-describedby={hintId}
        onChange={(event) => {
          if (isScenarioChoice(event.target.value)) onChange(event.target.value);
        }}
        className={cn(
          "h-11 rounded-md border border-border-strong bg-surface px-3 text-body text-text",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {SCENARIO_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <p id={hintId} className="text-caption text-text-muted">
        Solo para revisar el reto: elige cómo responde el servidor a este envío.
      </p>
    </div>
  );
}
