import { z } from "zod";

/**
 * Contracts of the wallet endpoints (ADR-007, ADR-008): the server builds its
 * responses with these types and the client parses what it receives with the same
 * schemas, so both sides cannot drift apart without a type or test failing.
 */
export const identifierDto = z.object({ kind: z.enum(["email", "phone"]), value: z.string() });

export const meResponseSchema = z.object({
  user: z.object({ name: z.string(), identifier: identifierDto }),
  /** Cents (ADR-010). */
  balance: z.number().int().nonnegative(),
});
export type MeResponse = z.infer<typeof meResponseSchema>;

export const transactionDto = z.object({
  id: z.string(),
  direction: z.enum(["incoming", "outgoing"]),
  amount: z.number().int().positive(),
  status: z.enum(["completed", "pending", "failed"]),
  createdAt: z.iso.datetime(),
  counterparty: z.object({ name: z.string(), identifier: identifierDto }),
});
export type TransactionDto = z.infer<typeof transactionDto>;

export const TRANSACTIONS_PAGE_SIZE = 20;

export const transactionsQuerySchema = z.object({
  cursor: z.string().min(1).max(256).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(TRANSACTIONS_PAGE_SIZE),
});

export const transactionsResponseSchema = z.object({
  items: z.array(transactionDto),
  nextCursor: z.string().nullable(),
});
export type TransactionsResponse = z.infer<typeof transactionsResponseSchema>;
