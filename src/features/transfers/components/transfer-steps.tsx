import { Stepper } from "@/shared/ui/stepper";

/** The three steps of the flow; short labels so they fit side by side at 375px. */
export const TRANSFER_STEPS = ["Datos", "Revisar", "Comprobante"] as const;

export function TransferSteps({ current }: { current: 0 | 1 | 2 }) {
  return <Stepper label="Pasos del envío" steps={TRANSFER_STEPS} current={current} />;
}
