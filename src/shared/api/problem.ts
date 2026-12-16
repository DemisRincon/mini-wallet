import { z } from "zod";

/**
 * Error contract of the API (ADR-013, RFC 9457), shared by server and client. `code`
 * is the closed union the UI switches on; `title` and `detail` are for people.
 */
export const PROBLEM_CODES = [
  "VALIDATION_ERROR",
  "INVALID_CURSOR",
  "UNAUTHORIZED",
  "FORBIDDEN_ORIGIN",
  "RATE_LIMITED",
  "NOT_FOUND",
  "RECIPIENT_NOT_FOUND",
  "SELF_CONTACT",
  "CONTACT_EXISTS",
  "BUSINESS_RULE",
  "IDEMPOTENCY_KEY_REUSED",
  "INSUFFICIENT_FUNDS",
  "NETWORK_ERROR",
  "TIMEOUT",
  "UNKNOWN",
  "SERVICE_UNAVAILABLE",
  "UNEXPECTED",
] as const;
export type ProblemCode = (typeof PROBLEM_CODES)[number];

export const problemSchema = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  code: z.enum(PROBLEM_CODES),
  retryable: z.boolean(),
  requestId: z.string(),
  /** Field or rule errors, for 400 and 422 responses. */
  errors: z
    .array(z.object({ path: z.string().optional(), code: z.string(), message: z.string() }))
    .optional(),
});
export type Problem = z.infer<typeof problemSchema>;
