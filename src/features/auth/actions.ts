"use server";

import type { Route } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { audit, pseudonym } from "@/server/audit/audit";
import { createSession, deleteSession } from "@/server/auth/session";
import { getServices } from "@/server/container";
import { getLimits, minutesText } from "@/server/security/limits";
import { loginErrorMessages, tooManyAttemptsMessage } from "./messages";
import { safeReturnTo } from "./return-to";
import { loginSchema } from "./schemas";
import type { LoginState } from "./auth.types";

/**
 * Sign-in Server Action (ADR-004): works without JavaScript and is used by the form
 * through `useActionState`. Next.js rejects Server Action calls whose Origin is not
 * this site, so it is not reachable cross-site.
 */
export async function login(previous: LoginState, formData: FormData): Promise<LoginState> {
  const typed = String(formData.get("identifier") ?? "");
  const values = { identifier: typed };
  const attempt = previous.attempt + 1;

  const parsed = loginSchema.safeParse({ identifier: typed });
  if (!parsed.success) {
    return {
      status: "error",
      attempt,
      values,
      fieldErrors: { identifier: parsed.error.issues[0]?.message },
    };
  }

  // Rate limits (ADR-022, G2): per IP for bursts, per identifier for guessing one
  // account from many IPs. Checked before the lookup, so a blocked attempt learns nothing.
  const now = Date.now();
  const limits = getLimits();
  const identifierKey = `${parsed.data.identifier.kind}:${parsed.data.identifier.value}`;
  const blocked = [
    limits.loginPerIp.hit(await clientIp(), now),
    limits.loginFailuresPerIdentifier.check(identifierKey, now),
  ].find((result) => !result.allowed);
  if (blocked && !blocked.allowed) {
    audit({ type: "auth.login_blocked", subject: await pseudonym(identifierKey) });
    return {
      status: "error",
      attempt,
      values,
      formError: tooManyAttemptsMessage(minutesText(blocked.retryAfterMs)),
    };
  }

  let userId;
  try {
    const result = await getServices().auth.authenticate(parsed.data.identifier);
    if (!result.ok) {
      if (result.error === "ACCOUNT_NOT_FOUND") {
        limits.loginFailuresPerIdentifier.record(identifierKey, now);
      }
      audit({
        type: "auth.login_failed",
        reason: result.error,
        subject: await pseudonym(identifierKey),
      });
      return { status: "error", attempt, values, formError: loginErrorMessages[result.error] };
    }
    limits.loginFailuresPerIdentifier.reset(identifierKey);
    userId = result.value.id;
    await createSession(userId);
    audit({ type: "auth.login_succeeded", userId });
  } catch (error) {
    console.error("[auth] login failed", error);
    audit({
      type: "auth.login_failed",
      reason: "UNEXPECTED",
      subject: await pseudonym(identifierKey),
    });
    return { status: "error", attempt, values, formError: loginErrorMessages.UNEXPECTED };
  }

  // Outside the try: redirect() works by throwing.
  redirect((safeReturnTo(formData.get("returnTo")) ?? "/home") as Route);
}

export async function logout(): Promise<void> {
  audit({ type: "auth.logout", userId: await deleteSession() });
  redirect("/login");
}

/**
 * The client address for rate limiting. On Vercel, `x-forwarded-for` is set by the
 * platform and its first entry is the real client; elsewhere every request shares
 * one bucket, which only makes the limit stricter.
 */
async function clientIp(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}
