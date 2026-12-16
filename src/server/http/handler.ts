import "server-only";
import type { NextRequest } from "next/server";
import type { z } from "zod";
import { readSession } from "@/server/auth/session";
import { audit } from "@/server/audit/audit";
import { renewedSessionHeader } from "@/server/auth/session-cookie";
import { getLimits, minutesText, type Limits } from "@/server/security/limits";
import { problem } from "./problem";
import type { AuthedContext, RequestContext, Step } from "./handler.types";

const REQUEST_ID = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * Wraps every Route Handler: assigns a request id (reusing a well-formed incoming
 * one so traces can be joined), turns unexpected errors into a 500 problem without
 * leaking details, and marks responses as private and uncacheable.
 */
export function handle<P = Record<string, never>>(step: Step<RequestContext<P>>) {
  return async (request: NextRequest, context: { params: Promise<P> }): Promise<Response> => {
    const incoming = request.headers.get("x-request-id");
    const requestId = incoming && REQUEST_ID.test(incoming) ? incoming : crypto.randomUUID();

    let response: Response;
    try {
      response = await step({ request, requestId, params: context.params });
    } catch (error) {
      console.error(
        `[api] ${request.method} ${request.nextUrl.pathname} failed (${requestId})`,
        error,
      );
      response = problem("UNEXPECTED", { requestId });
    }
    response.headers.set("x-request-id", requestId);
    response.headers.set("cache-control", "private, no-store");
    return response;
  };
}

/**
 * 401 problem unless the request carries a live, unrevoked session (ADR-006: checked
 * on every call). An authorized call is activity, so the idle expiry is renewed
 * (ADR-022, G4).
 */
export function withSession<P>(step: Step<AuthedContext<P>>): Step<RequestContext<P>> {
  return async (context) => {
    const now = new Date();
    const session = await readSession(context.request, now);
    if (!session) return problem("UNAUTHORIZED", { requestId: context.requestId });
    const response = await step({ ...context, userId: session.userId });
    response.headers.append(
      "set-cookie",
      await renewedSessionHeader(session, now, context.request.headers.get("host")),
    );
    return response;
  };
}

/**
 * 429 problem with Retry-After when the signed-in user exceeds a limit (ADR-022, G2).
 * Runs before the step, so a flood is turned away before any work or charge.
 */
export function withUserRateLimit<P>(
  limit: keyof Pick<Limits, "transfersPerUser" | "contactsPerUser">,
  step: Step<AuthedContext<P>>,
): Step<AuthedContext<P>> {
  return async (context) => {
    const result = getLimits()[limit].hit(context.userId, Date.now());
    if (result.allowed) return step(context);
    audit({ type: "rate_limited", userId: context.userId, limit }, context.requestId);
    return problem("RATE_LIMITED", {
      requestId: context.requestId,
      detail: `Espera ${minutesText(result.retryAfterMs)} antes de intentarlo de nuevo.`,
      retryAfterSeconds: result.retryAfterMs / 1000,
    });
  };
}

/**
 * Mutations only from this site's own pages: the browser always sends `Origin` with
 * a POST, and another site cannot forge it. Defense in depth on top of SameSite=Lax.
 */
export function sameOrigin<C extends RequestContext<unknown>>(step: Step<C>): Step<C> {
  return async (context) => {
    if (context.request.headers.get("origin") !== context.request.nextUrl.origin) {
      return problem("FORBIDDEN_ORIGIN", { requestId: context.requestId });
    }
    return step(context);
  };
}

/** Turns Zod issues into the `errors` field of a 400 problem. */
export function validationProblem(error: z.ZodError, requestId: string): Response {
  return problem("VALIDATION_ERROR", {
    requestId,
    errors: error.issues.map((issue) => ({
      path: issue.path.join(".") || undefined,
      code:
        issue.code === "custom" && typeof issue.params?.code === "string"
          ? issue.params.code
          : issue.code,
      message: issue.message,
    })),
  });
}

/** Reads a JSON body; `undefined` when it is missing or not JSON, so the schema reports it. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
