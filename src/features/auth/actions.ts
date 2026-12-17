"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { audit, pseudonym } from "@/server/audit/audit";
import { createSession, deleteSession } from "@/server/auth/session";
import { getServices } from "@/server/container";
import { getLimits, minutesText } from "@/server/security/limits";
import { loginErrorMessages, tooManyAttemptsMessage } from "./messages";
import { safeReturnTo } from "./return-to";
import { loginSchema } from "./schemas";
import type { LoginState } from "./auth.types";

/** Every sign-in attempt shares one per-IP bucket (G11). */
const SHARED_BUCKET = "shared";

/**
 * Sign-in Server Action (ADR-004): works without JavaScript and is used by the form
 * through `useActionState`. Next.js rejects Server Action calls whose Origin is not
 * this site, so it is not reachable cross-site.
 */
export async function login(previous: LoginState, formData: FormData): Promise<LoginState> {
  const typed = String(formData.get("identifier") ?? "");
  const password = String(formData.get("password") ?? "");
  // The password is never sent back: the field starts empty after a failed attempt.
  const values = { identifier: typed };
  const attempt = previous.attempt + 1;

  const parsed = loginSchema.safeParse({ identifier: typed, password });
  if (!parsed.success) {
    const message = (field: "identifier" | "password") =>
      parsed.error.issues.find((issue) => issue.path[0] === field)?.message;
    return {
      status: "error",
      attempt,
      values,
      fieldErrors: { identifier: message("identifier"), password: message("password") },
    };
  }

  // Rate limits (ADR-022, G2): one shared bucket for bursts, per identifier for guessing
  // one account. Checked before the lookup, so a blocked attempt learns nothing.
  // `x-forwarded-for` is not used: without a trusted proxy the client writes it, and a
  // new value on every attempt would escape the limit (G11).
  const now = Date.now();
  const limits = getLimits();
  const identifierKey = `${parsed.data.identifier.kind}:${parsed.data.identifier.value}`;
  const blocked = [
    limits.loginPerIp.hit(SHARED_BUCKET, now),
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
    const result = await getServices().auth.authenticate(
      parsed.data.identifier,
      parsed.data.password,
    );
    if (!result.ok) {
      // A wrong password counts toward the per-identifier limit (G2, ADR-034).
      if (result.error === "INVALID_CREDENTIALS") {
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
