import { z } from "zod";
import { contactDto } from "@/features/contacts/contracts";

/** Contracts of the transfers endpoints (ADR-007, ADR-012). */
export const IDEMPOTENCY_HEADER = "Idempotency-Key";
/** Set to "true" on a response that repeats the stored outcome of an earlier request. */
export const REPLAYED_HEADER = "Idempotent-Replayed";
/** Picks the confirmation outcome; without it the outcome is drawn (ADR-014, ADR-035). */
export const SCENARIO_HEADER = "x-mock-scenario";
/** The confirmation outcomes the challenge asks for: the only values the header accepts. */
export const SCENARIOS = [
  "success",
  "network_error",
  "insufficient_funds",
  "timeout",
  "unknown",
] as const;
export type Scenario = (typeof SCENARIOS)[number];

export const createTransferBodySchema = z.object({
  contactId: z.string().min(1, "Elige a quién enviar."),
  /** Cents (ADR-010): the client parses the typed text with `parseAmount`. */
  amount: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
});
export type CreateTransferBody = z.infer<typeof createTransferBodySchema>;

export const transferDto = z.object({
  idempotencyKey: z.string(),
  transactionId: z.string(),
  status: z.literal("completed"),
  amount: z.number().int().positive(),
  recipient: contactDto,
  createdAt: z.iso.datetime(),
  /** The sender's balance right after this transfer, in cents. */
  balanceAfter: z.number().int().nonnegative(),
});
export type TransferDto = z.infer<typeof transferDto>;
