"use client";

import { useEffect, useRef, useState } from "react";
import { formatMXN } from "@/domain/money/money";
import type { Cents } from "@/domain/money/money.types";
import { Button } from "@/shared/ui/button";
import { ButtonLink } from "@/shared/ui/button-link";
import { OfflineNotice } from "@/shared/ui/offline-notice";
import type { TransferDto } from "../contracts";
import type { ScenarioChoice, TransferRequest } from "../submission.types";
import { useTransferSubmission } from "../use-transfer-submission";
import { ScenarioSelect } from "./scenario-select";
import { TransferResult } from "./transfer-result";

type TransferConfirmationProps = {
  request: TransferRequest;
  /** Current balance from the server, shown when the bank says there is not enough. */
  balance: Cents;
  onSucceeded: (transfer: TransferDto) => void;
};

/**
 * "Enviar" and what follows it. While sending, the button shows a spinner and ignores
 * clicks (ADR-027); after a few seconds it says the wait is longer than usual. A
 * failure replaces the buttons with its screen, and focus moves there so keyboard
 * and screen reader users land on the explanation.
 */
export function TransferConfirmation({ request, balance, onSucceeded }: TransferConfirmationProps) {
  const [scenario, setScenario] = useState<ScenarioChoice>("random");
  const { state, submit, verify } = useTransferSubmission(request, { scenario });
  const resultRef = useRef<HTMLDivElement>(null);
  const failure = state.status === "failed" ? state.failure : null;

  useEffect(() => {
    if (state.status === "succeeded") onSucceeded(state.transfer);
  }, [state, onSucceeded]);

  useEffect(() => {
    if (failure) resultRef.current?.focus();
  }, [failure]);

  const busy = state.status === "submitting" || state.status === "verifying";
  const slow = state.status === "submitting" && state.slow;

  return (
    <div className="flex flex-col gap-4">
      <OfflineNotice>Revisa tu internet antes de enviar.</OfflineNotice>
      {failure ? (
        <div ref={resultRef} tabIndex={-1} className="outline-none">
          <TransferResult failure={failure} balance={balance} onRetry={submit} onVerify={verify} />
        </div>
      ) : (
        <>
          <ScenarioSelect value={scenario} onChange={setScenario} disabled={busy} />
          <Button size="lg" fullWidth loading={busy} onClick={submit}>
            {state.status === "verifying"
              ? "Verificando…"
              : busy
                ? "Enviando…"
                : `Enviar ${formatMXN(request.amount)}`}
          </Button>
          {busy ? null : (
            <ButtonLink href="/transfer" variant="secondary" size="lg" fullWidth>
              Editar datos
            </ButtonLink>
          )}
        </>
      )}
      <p role="status" className="text-center text-caption text-text-muted">
        {slow ? "Está tardando más de lo normal. No cierres esta pantalla." : ""}
      </p>
    </div>
  );
}
