import type { Contact } from "@/domain/contact.types";
import type { Identifier } from "@/domain/identity/identifier";
import type { Cents } from "@/domain/money/money";
import type { UserId } from "@/domain/shared/ids";
import type { Transaction } from "@/domain/transaction.types";
import type { User } from "@/domain/user.types";

export type UserRecord = {
  user: User;
  /** Every identifier this account can sign in with (email and/or phone). */
  loginIdentifiers: Identifier[];
  balance: Cents;
  /** Demo switches to reach states that are hard to provoke (plan §Fase 4). */
  simulate: { homeFailure: boolean };
};

export type MockDb = {
  users: Map<UserId, UserRecord>;
  contacts: Map<UserId, Contact[]>;
  /** Per account, newest first. */
  transactions: Map<UserId, Transaction[]>;
};
