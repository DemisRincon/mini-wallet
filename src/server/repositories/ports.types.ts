import type { Contact } from "@/domain/contact.types";
import type { Identifier } from "@/domain/identity/identifier.types";
import type { Cents } from "@/domain/money/money.types";
import type { ContactId, IdempotencyKey, UserId, TransferId } from "@/domain/shared/ids.types";
import type { Result } from "@/domain/shared/result.types";
import type { Transaction } from "@/domain/transaction.types";
import type { User } from "@/domain/user.types";
import type { TransferRecord } from "@/server/db/mock-db.types";

/**
 * Ports (ADR-005): what the services need from storage, expressed as business
 * intent. Today they are backed by the in-memory mock; a real database would
 * implement the same types without touching services or route handlers.
 */
export type Account = { user: User; simulate: { homeFailure: boolean; loginFailure: boolean } };

export type Page<T> = { items: T[]; nextCursor: string | null };

export type UserRepository = {
  findById(id: UserId): Promise<Account | null>;
  findByIdentifier(identifier: Identifier): Promise<Account | null>;
  /** Only for sign-in: the account and its password hash (ADR-034). */
  findCredentials(
    identifier: Identifier,
  ): Promise<{ account: Account; passwordHash: string } | null>;
};

export type WalletRepository = {
  getBalance(userId: UserId): Promise<Cents>;
  listTransactions(
    userId: UserId,
    page: { cursor?: string | null; limit: number },
  ): Promise<Result<Page<Transaction>, "INVALID_CURSOR">>;
};

export type ContactRepository = {
  list(ownerId: UserId): Promise<Contact[]>;
  findById(ownerId: UserId, contactId: ContactId): Promise<Contact | null>;
  add(ownerId: UserId, contact: Omit<Contact, "id">): Promise<Contact>;
};

export type TransferRepository = {
  findByKey(senderId: UserId, key: IdempotencyKey): Promise<TransferRecord | null>;
  /** Only among the sender's own transfers: someone else's folio is simply not found. */
  findByTransactionId(senderId: UserId, id: TransferId): Promise<TransferRecord | null>;
  /**
   * Atomic: checks the key, re-checks the balance, debits, credits, records both
   * movements and stores the outcome in one step. A key already used for the same
   * transfer returns the stored record instead of charging again.
   */
  settle(input: {
    senderId: UserId;
    recipient: Contact;
    amount: Cents;
    key: IdempotencyKey;
    now: Date;
  }): Promise<
    Result<{ record: TransferRecord; replayed: boolean }, "INSUFFICIENT_FUNDS" | "KEY_REUSED">
  >;
};

/**
 * Server-side sessions (ADR-022, G5): what makes a sign-out final. A revocation list,
 * not an allow list: the token's signature already proves the server issued it, so an
 * unknown id is fine, and only a revoked one is refused. This also keeps sessions
 * working on serverless instances that never saw the sign-in.
 */
export type SessionRepository = {
  create(sid: string, session: { userId: UserId; issuedAt: Date }): Promise<void>;
  /** Whether `sid` was revoked. */
  isRevoked(sid: string): Promise<boolean>;
  /**
   * Idempotent. An id this store never saw (after a restart, or a sign-in on another
   * instance) is stored as revoked too: the token is authentic, so without this entry
   * it would keep working until it expires (ADR-022, G5).
   */
  revoke(sid: string, session: { userId: UserId; issuedAt: Date }, at: Date): Promise<void>;
};
