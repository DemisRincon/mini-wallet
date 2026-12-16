import "server-only";
import { getDb } from "@/server/db/mock-db";
import type { MockDb } from "@/server/db/mock-db.types";
import { createLatency } from "@/server/mock/latency";
import type { Delay } from "@/server/mock/latency.types";
import { alwaysSucceed } from "@/server/mock/scenarios";
import type { ScenarioPicker } from "@/server/mock/scenarios.types";
import { inMemoryRepositories } from "@/server/repositories/in-memory";
import { createAuthService } from "@/server/services/auth";
import { createContactsService } from "@/server/services/contacts";
import { createTransfersService } from "@/server/services/transfers";
import { createWalletService } from "@/server/services/wallet";

type Dependencies = { db: MockDb; delay: Delay; now: () => Date; pickScenario?: ScenarioPicker };

/** Composition root (ADR-005): the only place that knows which implementations are used. */
export function createServices({ db, delay, now, pickScenario = alwaysSucceed }: Dependencies) {
  const repos = inMemoryRepositories(db);
  return {
    auth: createAuthService({ users: repos.users, sessions: repos.sessions, delay }),
    wallet: createWalletService({ users: repos.users, wallet: repos.wallet, delay }),
    contacts: createContactsService({ users: repos.users, contacts: repos.contacts, delay }),
    transfers: createTransfersService({ ...repos, delay, now, pickScenario }),
  };
}

export type Services = ReturnType<typeof createServices>;

/** Services wired to the shared mock database, for route handlers and server actions. */
export function getServices(options: { pickScenario?: ScenarioPicker } = {}): Services {
  return createServices({ db: getDb(), delay: createLatency(), now: () => new Date(), ...options });
}
