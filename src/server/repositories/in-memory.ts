import "server-only";
import { randomUUID } from "node:crypto";
import type { Contact } from "@/domain/contact.types";
import type { Identifier } from "@/domain/identity/identifier.types";
import { add, subtract } from "@/domain/money/money";
import { parseContactId, parseTransferId } from "@/domain/shared/ids";
import type { UserId } from "@/domain/shared/ids.types";
import { err, ok } from "@/domain/shared/result";
import type { Transaction } from "@/domain/transaction.types";
import type { MockDb, TransferRecord, UserRecord } from "@/server/db/mock-db.types";
import type {
  ContactRepository,
  TransferRepository,
  UserRepository,
  WalletRepository,
  SessionRepository,
} from "./ports.types";

const sameIdentifier = (a: Identifier, b: Identifier) => a.kind === b.kind && a.value === b.value;

function account(record: UserRecord) {
  return { user: record.user, simulate: { ...record.simulate } };
}

function byIdentifier(db: MockDb, identifier: Identifier): UserRecord | undefined {
  for (const record of db.users.values()) {
    if (record.loginIdentifiers.some((i) => sameIdentifier(i, identifier))) return record;
  }
  return undefined;
}

function requireUser(db: MockDb, id: UserId): UserRecord {
  const record = db.users.get(id);
  // Callers pass ids that come from a verified session or a saved contact.
  if (!record) throw new Error(`Unknown account ${id}`);
  return record;
}

const encodeCursor = (id: string) => Buffer.from(id, "utf8").toString("base64url");
const decodeCursor = (cursor: string) => Buffer.from(cursor, "base64url").toString("utf8");

export function inMemoryRepositories(db: MockDb) {
  const users: UserRepository = {
    findById: async (id) => {
      const record = db.users.get(id);
      return record ? account(record) : null;
    },
    findByIdentifier: async (identifier) => {
      const record = byIdentifier(db, identifier);
      return record ? account(record) : null;
    },
    findCredentials: async (identifier) => {
      const record = byIdentifier(db, identifier);
      return record ? { account: account(record), passwordHash: record.passwordHash } : null;
    },
  };

  const wallet: WalletRepository = {
    getBalance: async (userId) => requireUser(db, userId).balance,
    listTransactions: async (userId, { cursor, limit }) => {
      const all = db.transactions.get(userId) ?? [];
      let start = 0;
      if (cursor) {
        const index = all.findIndex((t) => t.id === decodeCursor(cursor));
        if (index === -1) return err("INVALID_CURSOR");
        start = index + 1;
      }
      const items = all.slice(start, start + limit);
      const last = items.at(-1);
      const hasMore = start + limit < all.length;
      return ok({ items, nextCursor: hasMore && last ? encodeCursor(last.id) : null });
    },
  };

  const contacts: ContactRepository = {
    list: async (ownerId) => [...(db.contacts.get(ownerId) ?? [])],
    findById: async (ownerId, contactId) =>
      db.contacts.get(ownerId)?.find((c) => c.id === contactId) ?? null,
    add: async (ownerId, input) => {
      const parsedId = parseContactId(`ct_${randomUUID().replaceAll("-", "")}`);
      if (!parsedId.ok) throw new Error("Invalid contact id");
      const contact: Contact = { ...input, id: parsedId.value };
      db.contacts.set(ownerId, [...(db.contacts.get(ownerId) ?? []), contact]);
      return contact;
    },
  };

  const transfers: TransferRepository = {
    findByKey: async (senderId, key) => db.transfers.get(`${senderId}:${key}`) ?? null,
    findByTransactionId: async (senderId, id) => {
      for (const record of db.transfers.values()) {
        if (record.senderId === senderId && record.transactionId === id) return record;
      }
      return null;
    },
    // No `await` inside: in a single-threaded runtime this block is a transaction.
    settle: async ({ senderId, recipient, amount, key, now }) => {
      const storageKey = `${senderId}:${key}`;
      const existing = db.transfers.get(storageKey);
      if (existing) {
        const same = existing.recipient.id === recipient.id && existing.amount === amount;
        return same ? ok({ record: existing, replayed: true }) : err("KEY_REUSED");
      }

      const sender = requireUser(db, senderId);
      const receiver = requireUser(db, recipient.userId);
      const debited = subtract(sender.balance, amount);
      if (!debited.ok) return err("INSUFFICIENT_FUNDS");
      const credited = add(receiver.balance, amount);
      if (!credited.ok) throw new Error("Recipient balance overflow");

      const parsedTxId = parseTransferId(`tr_${randomUUID().replaceAll("-", "")}`);
      if (!parsedTxId.ok) throw new Error("Invalid transfer id");
      const createdAt = now.toISOString();
      const base = { id: parsedTxId.value, amount, status: "completed" as const, createdAt };
      const outgoing: Transaction = {
        ...base,
        direction: "outgoing",
        counterparty: { name: recipient.name, identifier: recipient.identifier },
      };
      const incoming: Transaction = {
        ...base,
        direction: "incoming",
        counterparty: { name: sender.user.name, identifier: sender.user.identifier },
      };

      sender.balance = debited.value;
      receiver.balance = credited.value;
      db.transactions.set(sender.user.id, [
        outgoing,
        ...(db.transactions.get(sender.user.id) ?? []),
      ]);
      db.transactions.set(receiver.user.id, [
        incoming,
        ...(db.transactions.get(receiver.user.id) ?? []),
      ]);

      const record: TransferRecord = {
        key,
        senderId,
        recipient,
        amount,
        status: "completed",
        transactionId: parsedTxId.value,
        createdAt,
        balanceAfter: debited.value,
      };
      db.transfers.set(storageKey, record);
      return ok({ record, replayed: false });
    },
  };

  const sessions: SessionRepository = {
    async create(sid, { userId, issuedAt }) {
      db.sessions.set(sid, { userId, issuedAt: issuedAt.toISOString(), revokedAt: null });
    },
    async isRevoked(sid) {
      return (db.sessions.get(sid)?.revokedAt ?? null) !== null;
    },
    async revoke(sid, { userId, issuedAt }, at) {
      const known = db.sessions.get(sid);
      if (known) {
        known.revokedAt ??= at.toISOString();
        return;
      }
      db.sessions.set(sid, {
        userId,
        issuedAt: issuedAt.toISOString(),
        revokedAt: at.toISOString(),
      });
    },
  };

  return { users, wallet, contacts, transfers, sessions };
}

export type Repositories = ReturnType<typeof inMemoryRepositories>;
