"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { formatMXN } from "@/domain/money/money";
import { NewContactForm } from "@/features/contacts/components/new-contact-form";
import { RecipientPicker } from "@/features/contacts/components/recipient-picker";
import type { TransferFormData } from "@/server/queries/transfer.types";
import { AmountInput } from "@/shared/ui/amount-input";
import { Button } from "@/shared/ui/button";
import { useTransferDraft } from "../draft/use-transfer-draft";
import { checkTransferForm, shouldShowAmountProblem } from "../transfer-form";

export const TRANSFER_FORM_ID = "transfer-form";

/**
 * Step 1 of the flow. Everything chosen goes to the draft store (ADR-025), and the
 * domain rules run on every change (ADR-003): limit and balance problems show while
 * typing, the rest after leaving the field or pressing "Continuar".
 *
 * "Continuar" is never disabled: a disabled button cannot say what is missing and
 * cannot be focused. Pressing it shows every problem and moves focus to the first.
 */
export function TransferForm({ senderId, balance, contacts: initialContacts }: TransferFormData) {
  const amount = useTransferDraft((s) => s.amount);
  const contactId = useTransferDraft((s) => s.contactId);
  const setAmount = useTransferDraft((s) => s.setAmount);
  const setRecipient = useTransferDraft((s) => s.setRecipient);
  const reset = useTransferDraft((s) => s.reset);
  const router = useRouter();
  const [amountTouched, setAmountTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // Next keeps this page in <Activity> after leaving it. Errors shown for the last
  // attempt must not greet the person when they come back (for example, to a fresh
  // form after a completed transfer): forget them when the page is hidden.
  useLayoutEffect(
    () => () => {
      setAmountTouched(false);
      setSubmitted(false);
    },
    [],
  );
  const amountRef = useRef<HTMLInputElement>(null);
  const recipientRef = useRef<HTMLFieldSetElement>(null);
  // Grows when someone new is saved; the server list is read again on the next visit.
  const [contacts, setContacts] = useState(initialContacts);

  // A saved draft may point to a contact that no longer exists (demo data reset).
  const selected = contacts.some((c) => c.id === contactId) ? contactId : null;
  const check = checkTransferForm({ senderId, balance, amount, contactId: selected });
  const amountProblem =
    !check.ok &&
    check.amount &&
    shouldShowAmountProblem(check.amount.code, amountTouched || submitted)
      ? check.amount.message
      : undefined;
  const recipientProblem = submitted && !check.ok ? check.recipient?.message : undefined;

  return (
    <div className="flex flex-col gap-6">
      <form
        id={TRANSFER_FORM_ID}
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (check.ok) {
            router.push("/transfer/review");
            return;
          }
          if (check.amount) amountRef.current?.focus();
          else recipientRef.current?.focus();
        }}
      >
        <AmountInput
          ref={amountRef}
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
        <RecipientPicker
          ref={recipientRef}
          contacts={contacts}
          value={selected}
          onChange={setRecipient}
          error={recipientProblem}
        />
      </form>

      <NewContactForm
        onSaved={(contact) => {
          setContacts((current) => [...current, contact]);
          setRecipient(contact.id);
        }}
      />

      <div className="flex flex-col gap-2">
        <Button type="submit" form={TRANSFER_FORM_ID} size="lg" fullWidth>
          Continuar
        </Button>
        <Button
          type="button"
          variant="ghost"
          fullWidth
          onClick={() => {
            reset();
            router.push("/home");
          }}
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}
