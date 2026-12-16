import "server-only";
import { seed } from "./seed";
import type { MockDb } from "./mock-db.types";

/**
 * In-memory database (ADR-005). Stored on `globalThis` so that `next dev` hot reloads
 * do not wipe the demo data between edits. On Vercel each serverless instance has its
 * own copy and data resets on cold starts: acceptable for a mock, documented in the
 * README. Repositories are the only code that touches it.
 */
const globalForDb = globalThis as typeof globalThis & { __miniWalletDb?: MockDb };

export function getDb(): MockDb {
  globalForDb.__miniWalletDb ??= seed(new Date());
  return globalForDb.__miniWalletDb;
}

/** Replaces the data with a fresh seed. For tests and for a future "reset demo" action. */
export function resetDb(now: Date = new Date()): MockDb {
  globalForDb.__miniWalletDb = seed(now);
  return globalForDb.__miniWalletDb;
}
