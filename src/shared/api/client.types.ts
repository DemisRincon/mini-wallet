import type { ProblemCode } from "./problem";

/** Why a request failed, already normalized: the UI only switches on `code`. */
export type ApiFailure = {
  code: ProblemCode;
  /** For people, in es-MX: the server's title or the client's own for transport errors. */
  title: string;
  /** HTTP status, or null when no response arrived (network, timeout). */
  status: number | null;
  retryable: boolean;
  /** Seconds from `Retry-After` on a 429. */
  retryAfterSeconds?: number;
  /** Field or rule errors from a 400 or 422. */
  errors?: { path?: string; code: string; message: string }[];
  requestId?: string;
};

export type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  headers?: Record<string, string>;
  /** Gives up after this many ms and reports TIMEOUT. Default 10 s. */
  timeoutMs?: number;
};
