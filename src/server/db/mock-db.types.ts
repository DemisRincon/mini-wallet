import type { Contact } from "@/domain/contact.types";
import type { Identifier } from "@/domain/identity/identifier.types";
import type { Cents } from "@/domain/money/money.types";
import type { IdempotencyKey, TransferId, UserId } from "@/domain/shared/ids.types";
import type { Transaction } from "@/domain/transaction.types";
import type { User } from "@/domain/user.types";

export type UserRecord = {
  user: User;
  /** Every identifier this account can sign in with (email and/or phone). */
  loginIdentifiers: Identifier[];
  balance: Cents;
  /** scrypt hash (server/auth/password.ts); the password itself is never stored (ADR-034). */
  passwordHash: string;
  /** Demo switches to reach states that are hard to provoke (plan §Fase 4). */
  simulate: { homeFailure: boolean; loginFailure: boolean };
};

export type MockDb = {
  users: Map<UserId, UserRecord>;
  contacts: Map<UserId, Contact[]>;
  /** Per account, newest first. */
  transactions: Map<UserId, Transaction[]>;
  /** Keyed by `${senderId}:${idempotencyKey}`. */
  transfers: Map<string, TransferRecord>;
  /** Server-side session registry, keyed by session id (ADR-022, G5). */
  sessions: Map<string, SessionRecord>;
};

/** Outcome stored per (sender, idempotency key): the record that makes retries safe (ADR-012). */
export type TransferRecord = {
  key: IdempotencyKey;
  senderId: UserId;
  recipient: Contact;
  amount: Cents;
  status: "completed";
  transactionId: TransferId;
  createdAt: string;
  balanceAfter: Cents;
};

/** One sign-in. Revoking it makes its token useless even before it expires. */
export type SessionRecord = {
  userId: UserId;
  issuedAt: string;
  revokedAt: string | null;
};
