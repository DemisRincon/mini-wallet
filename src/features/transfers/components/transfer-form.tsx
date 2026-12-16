"use client";

import { useState } from "react";
import { formatMXN } from "@/domain/money/money";
import { NewContactForm } from "@/features/contacts/components/new-contact-form";
import { RecipientPicker } from "@/features/contacts/components/recipient-picker";
import type { TransferFormData } from "@/server/queries/transfer.types";
import { AmountInput } from "@/shared/ui/amount-input";
import { useTransferDraft } from "../draft/use-transfer-draft";
import { checkTransferForm, shouldShowAmountProblem } from "../transfer-form";

export const TRANSFER_FORM_ID = "transfer-form";

/**
 * Step 1 of the flow. Everything chosen goes to the draft store (ADR-025), and the
 * domain rules run on every change (ADR-003): limit and balance problems show while
 * typing, the rest after leaving the field.
 */
export function TransferForm({ senderId, balance, contacts: initialContacts }: TransferFormData) {
  const amount = useTransferDraft((s) => s.amount);
  const contactId = useTransferDraft((s) => s.contactId);
  const setAmount = useTransferDraft((s) => s.setAmount);
  const setRecipient = useTransferDraft((s) => s.setRecipient);
  const [amountTouched, setAmountTouched] = useState(false);
  // Grows when someone new is saved; the server list is read again on the next visit.
  const [contacts, setContacts] = useState(initialContacts);

  // A saved draft may point to a contact that no longer exists (demo data reset).
  const selected = contacts.some((c) => c.id === contactId) ? contactId : null;
  const check = checkTransferForm({ senderId, balance, amount, contactId: selected });
  const amountProblem =
    !check.ok && check.amount && shouldShowAmountProblem(check.amount.code, amountTouched)
      ? check.amount.message
      : undefined;

  return (
    <div className="flex flex-col gap-6">
      <form
        id={TRANSFER_FORM_ID}
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => event.preventDefault()}
      >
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
        <RecipientPicker contacts={contacts} value={selected} onChange={setRecipient} />
      </form>

      <NewContactForm
        onSaved={(contact) => {
          setContacts((current) => [...current, contact]);
          setRecipient(contact.id);
        }}
      />
    </div>
  );
}
