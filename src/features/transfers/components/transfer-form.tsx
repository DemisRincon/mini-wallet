"use client";

import { useState } from "react";
import { formatMXN } from "@/domain/money/money";
import type { TransferFormData } from "@/server/queries/transfer.types";
import { AmountInput } from "@/shared/ui/amount-input";
import { useTransferDraft } from "../draft/use-transfer-draft";
import { checkTransferForm, shouldShowAmountProblem } from "../transfer-form";

/**
 * Step 1 of the flow. Everything typed goes to the draft store (ADR-025), and the
 * domain rules run on every change (ADR-003): limit and balance problems show while
 * typing, the rest after leaving the field.
 */
export function TransferForm({ senderId, balance }: TransferFormData) {
  const amount = useTransferDraft((s) => s.amount);
  const contactId = useTransferDraft((s) => s.contactId);
  const setAmount = useTransferDraft((s) => s.setAmount);
  const [amountTouched, setAmountTouched] = useState(false);

  const check = checkTransferForm({ senderId, balance, amount, contactId });
  const amountProblem =
    !check.ok && check.amount && shouldShowAmountProblem(check.amount.code, amountTouched)
      ? check.amount.message
      : undefined;

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={(event) => event.preventDefault()}>
      <AmountInput
        name="amount"
        label="¿Cuánto quieres enviar?"
        hint={`Saldo disponible: ${formatMXN(balance)}`}
        value={amount}
        onValueChange={setAmount}
        onBlur={() => {
          if (amount) setAmountTouched(true);
        }}
        error={amountProblem}
        required
      />
    </form>
  );
}
