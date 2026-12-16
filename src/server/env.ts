import "server-only";
import { z } from "zod";

/**
 * Server environment, parsed once at the boundary (ADR-008): `process.env` is
 * untrusted `string | undefined` input; everything else in the app reads the typed
 * `env` object. `server-only` keeps these values out of client bundles (ADR-006).
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** Artificial latency added by the mock services, in milliseconds. */
  MOCK_LATENCY_MS: z.coerce.number().int().min(0).max(10_000).default(600),
  /**
   * Allows forcing a confirmation scenario with the `x-mock-scenario` header
   * (ADR-014). Enable only in development, CI and Vercel Preview; never in Production.
   */
  MOCK_SCENARIOS_OVERRIDE: z.stringbool().default(false),
  /**
   * "1" on Vercel, set by the platform. Only there is `x-forwarded-for` trustworthy
   * for the per-IP login limit (server/security/client-ip.ts).
   */
  VERCEL: z.stringbool().default(false),
  /**
   * Key that signs the session cookie (HMAC-SHA256). Required in production, where
   * Vercel injects it; development and tests fall back to a fixed, public key.
   */
  SESSION_SECRET: z.string().min(32).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    // Fail fast with every problem listed, instead of a confusing error later on.
    throw new Error(`Invalid server environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const env: ServerEnv = parseServerEnv(process.env);
