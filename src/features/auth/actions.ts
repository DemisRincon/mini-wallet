"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/server/auth/session";
import { getServices } from "@/server/container";
import { loginErrorMessages } from "./messages";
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

  let userId;
  try {
    const result = await getServices().auth.authenticate(parsed.data.identifier);
    if (!result.ok)
      return { status: "error", attempt, values, formError: loginErrorMessages[result.error] };
    userId = result.value.id;
    await createSession(userId);
  } catch (error) {
    console.error("[auth] login failed", error);
    return { status: "error", attempt, values, formError: loginErrorMessages.UNEXPECTED };
  }

  // Outside the try: redirect() works by throwing.
  redirect((safeReturnTo(formData.get("returnTo")) ?? "/home") as Route);
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
