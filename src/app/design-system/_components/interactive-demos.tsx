"use client";

import { useState } from "react";
import { toast } from "sonner";
import { amountErrorMessages, transferViolationMessages } from "@/domain/messages";
import { formatMXN, parseAmount } from "@/domain/money/money";
import { TRANSFER_LIMIT } from "@/domain/transfer/rules";
import { AmountInput } from "@/shared/ui/amount-input";
import { Button } from "@/shared/ui/button";
import { ErrorState } from "@/shared/ui/error-state";

/** The real amount pipeline: mask → parseAmount → business limit → Spanish message. */
export function AmountDemo() {
  const [raw, setRaw] = useState("");
  const parsed = raw === "" ? null : parseAmount(raw);

  let error: string | undefined;
  let hint = "Prueba pegar 1.234,56 o escribir más de $50,000.";
  if (parsed && !parsed.ok) error = amountErrorMessages[parsed.error];
  else if (parsed && parsed.value === 0) error = transferViolationMessages.AMOUNT_NOT_POSITIVE;
  else if (parsed && parsed.value > TRANSFER_LIMIT)
    error = transferViolationMessages.AMOUNT_ABOVE_LIMIT;
  else if (parsed) hint = `Son ${formatMXN(parsed.value)}.`;

  return (
    <AmountInput
      label="Monto (interactivo)"
      value={raw}
      onValueChange={setRaw}
      error={error}
      hint={error ? undefined : hint}
    />
  );
}

export function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1500);
      }}
    >
      {loading ? "Enviando…" : "Probar envío"}
    </Button>
  );
}

export function RetryDemo() {
  const [retrying, setRetrying] = useState(false);
  return (
    <ErrorState
      description="No pudimos cargar tus movimientos."
      retrying={retrying}
      onRetry={() => {
        setRetrying(true);
        setTimeout(() => setRetrying(false), 1500);
      }}
    />
  );
}

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => toast.success("Enviaste $250.00 a Luis Pérez")}
      >
        Toast de éxito
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => toast("Copiamos el folio del comprobante")}
      >
        Toast neutral
      </Button>
    </div>
  );
}
