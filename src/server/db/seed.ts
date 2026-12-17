import "server-only";
import type { Contact } from "@/domain/contact.types";
import { parseIdentifier } from "@/domain/identity/identifier";
import type { Identifier } from "@/domain/identity/identifier.types";
import { toCents } from "@/domain/money/money";
import type { Cents } from "@/domain/money/money.types";
import { parseContactId, parseTransferId, parseUserId } from "@/domain/shared/ids";
import type { UserId } from "@/domain/shared/ids.types";
import type { Result } from "@/domain/shared/result.types";
import type { Transaction, TransactionStatus } from "@/domain/transaction.types";
import type { MockDb, UserRecord } from "./mock-db.types";

/** Seed values are literals written here: if one is invalid it is a bug, so throw. */
function must<T>(result: Result<T, unknown>, what: string): T {
  if (!result.ok) throw new Error(`Invalid seed ${what}`);
  return result.value;
}
const id = (raw: string): UserId => must(parseUserId(raw), `user id ${raw}`);
const identifier = (raw: string): Identifier => must(parseIdentifier(raw), `identifier ${raw}`);
const cents = (raw: number): Cents => must(toCents(raw), `amount ${raw}`);

/**
 * Hash of the shared demo password, `Demo1234!`, which the login page shows to
 * reviewers (ADR-034). Hashed once with server/auth/password.ts and pasted here, so
 * starting the server does not spend a scrypt per account.
 */
const DEMO_PASSWORD_HASH =
  "scrypt$16384$8$1$xvaOSl3wXg9o_kLWRWcjkg$7MgwqIMFKCh4yNWb9C7fh-PX00tAbB-PvvROaDv2QtM";

type SeedAccount = {
  id: string;
  name: string;
  email: string;
  phone: string;
  balance: number;
  homeFailure?: boolean;
  loginFailure?: boolean;
};

/**
 * Demo accounts. Balances are the starting point of the demo and are not derived
 * from the history; transfers made during the demo keep both in sync.
 */
const ACCOUNTS: SeedAccount[] = [
  {
    id: "usr_demo",
    name: "Ana López",
    email: "ana.lopez@wallet.test",
    phone: "5512345678",
    balance: 1_248_050,
  },
  {
    id: "usr_empty",
    name: "Mariana Ortiz",
    email: "mariana.ortiz@wallet.test",
    phone: "5523456789",
    balance: 50_000,
  },
  {
    id: "usr_broke",
    name: "Carlos Méndez",
    email: "carlos.mendez@wallet.test",
    phone: "5578901234",
    balance: 8_550,
  },
  {
    id: "usr_error",
    name: "Elena Ruiz",
    email: "elena.ruiz@wallet.test",
    phone: "5589012345",
    balance: 300_000,
    homeFailure: true,
  },
  {
    id: "usr_down",
    name: "Jorge Salas",
    email: "jorge.salas@wallet.test",
    phone: "5590123456",
    balance: 100_000,
    loginFailure: true,
  },
  // Recipients: real accounts, because transfers are internal (ADR-020, S8).
  {
    id: "usr_luis",
    name: "Luis Pérez",
    email: "luis.perez@wallet.test",
    phone: "5534567890",
    balance: 230_000,
  },
  {
    id: "usr_sofia",
    name: "Sofía Ramírez",
    email: "sofia.ramirez@wallet.test",
    phone: "5545678901",
    balance: 415_075,
  },
  {
    id: "usr_diego",
    name: "Diego Cruz",
    email: "diego.cruz@wallet.test",
    phone: "5556789012",
    balance: 98_000,
  },
  {
    id: "usr_valeria",
    name: "Valeria Torres",
    email: "valeria.torres@wallet.test",
    phone: "5567890123",
    balance: 610_000,
  },
];

const CONTACTS: Record<string, string[]> = {
  usr_demo: ["usr_luis", "usr_sofia", "usr_diego", "usr_valeria"],
  usr_empty: ["usr_luis", "usr_sofia"],
  usr_broke: ["usr_diego", "usr_demo"],
  usr_error: ["usr_luis"],
};

/** Deterministic history: [counterparty, direction, pesos×100, status]. */
const DEMO_HISTORY: [string, Transaction["direction"], number, TransactionStatus][] = [
  ["usr_luis", "outgoing", 25_000, "completed"],
  ["usr_sofia", "incoming", 120_000, "completed"],
  ["usr_diego", "outgoing", 15_050, "pending"],
  ["usr_valeria", "incoming", 50_000, "completed"],
  ["usr_luis", "outgoing", 8_990, "failed"],
  ["usr_sofia", "outgoing", 34_500, "completed"],
  ["usr_diego", "incoming", 20_000, "completed"],
  ["usr_valeria", "outgoing", 12_000, "completed"],
  ["usr_luis", "incoming", 75_000, "completed"],
  ["usr_sofia", "outgoing", 5_000, "completed"],
  ["usr_diego", "outgoing", 43_210, "completed"],
  ["usr_valeria", "incoming", 9_900, "completed"],
];

const BROKE_HISTORY: typeof DEMO_HISTORY = [
  ["usr_diego", "outgoing", 120_000, "completed"],
  ["usr_demo", "incoming", 10_000, "completed"],
];

function history(
  ownerId: string,
  rows: typeof DEMO_HISTORY,
  repeat: number,
  byId: Map<string, SeedAccount>,
  now: Date,
): Transaction[] {
  const HOURS = 3_600_000;
  return Array.from({ length: rows.length * repeat }, (_, index) => {
    const row = rows[index % rows.length];
    if (!row) throw new Error("Empty seed history");
    const [counterpartyId, direction, amount, status] = row;
    const counterparty = byId.get(counterpartyId);
    if (!counterparty) throw new Error(`Unknown seed account ${counterpartyId}`);
    const base = {
      id: must(
        parseTransferId(`tr_${ownerId}_${String(index + 1).padStart(3, "0")}`),
        "transfer id",
      ),
      amount: cents(amount),
      status,
      // Every ~7 hours back from now: the first ones read as "Hoy" and "Ayer".
      createdAt: new Date(now.getTime() - (index * 7 + 1) * HOURS).toISOString(),
      counterparty: { name: counterparty.name, identifier: identifier(counterparty.phone) },
    };
    return direction === "incoming" ? { ...base, direction } : { ...base, direction };
  });
}

/** Fresh demo data. `now` anchors the dates so the history always looks recent. */
export function seed(now: Date): MockDb {
  const byId = new Map(ACCOUNTS.map((account) => [account.id, account]));
  const db: MockDb = {
    users: new Map(),
    contacts: new Map(),
    transactions: new Map(),
    transfers: new Map(),
    sessions: new Map(),
  };

  for (const account of ACCOUNTS) {
    const record: UserRecord = {
      user: { id: id(account.id), name: account.name, identifier: identifier(account.email) },
      loginIdentifiers: [identifier(account.email), identifier(account.phone)],
      balance: cents(account.balance),
      passwordHash: DEMO_PASSWORD_HASH,
      simulate: {
        homeFailure: account.homeFailure ?? false,
        loginFailure: account.loginFailure ?? false,
      },
    };
    db.users.set(record.user.id, record);

    const contacts: Contact[] = (CONTACTS[account.id] ?? []).map((contactUserId, index) => {
      const target = byId.get(contactUserId);
      if (!target) throw new Error(`Unknown seed contact ${contactUserId}`);
      return {
        id: must(parseContactId(`ct_${account.id.replace("usr_", "")}_${index + 1}`), "contact id"),
        userId: id(contactUserId),
        name: target.name,
        identifier: identifier(target.phone),
      };
    });
    db.contacts.set(record.user.id, contacts);

    const rows =
      account.id === "usr_demo" ? DEMO_HISTORY : account.id === "usr_broke" ? BROKE_HISTORY : [];
    db.transactions.set(
      record.user.id,
      history(account.id, rows, account.id === "usr_demo" ? 2 : 1, byId, now),
    );
  }

  return db;
}
