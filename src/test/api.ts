import { NextRequest } from "next/server";
import { parseUserId } from "@/domain/shared/ids";
import { createSessionToken, SESSION_COOKIE } from "@/server/auth/session-token";
import { sessionSecret } from "@/server/auth/session-cookie";
import { getServices } from "@/server/container";

export const ORIGIN = "http://localhost:3000";
const noParams = { params: Promise.resolve({}) };

type Handler<P> = (request: NextRequest, context: { params: Promise<P> }) => Promise<Response>;

/**
 * A session cookie for a seed account, signed with the same key the server uses and
 * registered like a real sign-in (call it after `resetDb`). `register: false` gives
 * an authentic token the server never issued a session for.
 */
export async function sessionFor(
  rawUserId: string,
  options: { now?: Date; register?: boolean } = {},
): Promise<string> {
  const userId = parseUserId(rawUserId);
  if (!userId.ok) throw new Error(`Invalid user id ${rawUserId}`);
  const now = options.now ?? new Date();
  const { token, claims } = await createSessionToken(userId.value, {
    now,
    secret: sessionSecret(),
  });
  if (options.register !== false) {
    await getServices().auth.startSession(claims.sid, userId.value, now);
  }
  return `${SESSION_COOKIE}=${token}`;
}

/** Calls a Route Handler the way Next does, with a real Request. */
export function call<P = Record<string, never>>(
  handler: Handler<P>,
  path: string,
  init: {
    method?: string;
    cookie?: string;
    body?: unknown;
    headers?: Record<string, string>;
    params?: P;
  } = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.cookie) headers.set("cookie", init.cookie);
  if (init.body !== undefined) {
    headers.set("content-type", "application/json");
    if (!headers.has("origin")) headers.set("origin", ORIGIN);
  }
  const request = new NextRequest(new URL(path, ORIGIN), {
    method: init.method ?? "GET",
    headers,
    body:
      init.body === undefined
        ? undefined
        : typeof init.body === "string"
          ? init.body
          : JSON.stringify(init.body),
  });
  const context = init.params
    ? { params: Promise.resolve(init.params) }
    : (noParams as { params: Promise<P> });
  return handler(request, context);
}
