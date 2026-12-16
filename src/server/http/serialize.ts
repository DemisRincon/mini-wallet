import "server-only";
import type { Contact } from "@/domain/contact.types";
import type { Transaction } from "@/domain/transaction.types";
import type { ContactDto } from "@/features/contacts/contracts";
import type { TransactionDto } from "@/features/wallet/contracts";

/** Domain → contract. Only what the client needs leaves the server. */
export const toTransactionDto = (t: Transaction): TransactionDto => ({
  id: t.id,
  direction: t.direction,
  amount: t.amount,
  status: t.status,
  createdAt: t.createdAt,
  counterparty: { name: t.counterparty.name, identifier: t.counterparty.identifier },
});

export const toContactDto = (c: Contact): ContactDto => ({
  id: c.id,
  name: c.name,
  identifier: c.identifier,
});
