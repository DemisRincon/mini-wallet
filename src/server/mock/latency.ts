import "server-only";
import { env } from "@/server/env";
import type { Delay } from "./latency.types";

/** Simulated network latency (MOCK_LATENCY_MS). Injected into services so tests pass a no-op. */
export function createLatency(ms: number = env.MOCK_LATENCY_MS): Delay {
  return () => (ms === 0 ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms)));
}

export const noDelay: Delay = () => Promise.resolve();
