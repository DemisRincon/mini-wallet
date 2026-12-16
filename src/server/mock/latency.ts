import "server-only";
import { env } from "@/server/env";

export type Delay = () => Promise<void>;

/** Simulated network latency (MOCK_LATENCY_MS). Injected into services so tests pass a no-op. */
export function createLatency(ms: number = env.MOCK_LATENCY_MS): Delay {
  return () => (ms === 0 ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms)));
}

export const noDelay: Delay = () => Promise.resolve();
