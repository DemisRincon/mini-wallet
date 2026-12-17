/** @jest-environment node */
import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

type CookieCall = { name: string; value?: string; options?: Record<string, unknown> };
const cookieCalls: CookieCall[] = [];
let clientIp = "203.0.113.10";
jest.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": `${clientIp}, 10.0.0.1` }),
  cookies: async () => ({
    get: (name: string) => {
      const last = cookieCalls.findLast((call) => call.name === name);
      return last?.value ? { name, value: last.value } : undefined;
    },
    set: (name: string, value: string, options: Record<string, unknown>) =>
      cookieCalls.push({ name, value, options }),
    delete: (name: string) => cookieCalls.push({ name }),
  }),
}));

import { sessionSecret } from "@/server/auth/session-cookie";
import { verifySessionToken } from "@/server/auth/session-token";
import { getServices } from "@/server/container";
import { resetDb } from "@/server/db/mock-db";
import { initialLoginState } from "./schemas";
import type { LoginState } from "./auth.types";
import type * as Actions from "./actions";

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let actions: typeof Actions;
beforeAll(async () => {
  actions = await import("./actions");
});
beforeEach(() => {
  cookieCalls.length = 0;
  clientIp = "203.0.113.10";
  resetDb();
});

/** The demo password unless the test sets another (ADR-034). */
const form = (fields: Record<string, string>) => {
  const data = new FormData();
  data.set("password", "Demo1234!");
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

/** `redirect()` throws; returns its target, or the state when it did not redirect. */
async function run(
  promise: Promise<unknown>,
): Promise<{ redirectedTo?: string; state?: LoginState }> {
  try {
    return { state: (await promise) as LoginState };
  } catch (error) {
    const digest = (error as { digest?: string }).digest;
    if (!digest?.startsWith("NEXT_REDIRECT")) throw error;
    return { redirectedTo: digest.split(";")[2] };
  }
}

describe("login action", () => {
  it("signs in by email: writes the session cookie and goes to /home", async () => {
    const result = await run(
      actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })),
    );

    expect(result.redirectedTo).toBe("/home");
    expect(cookieCalls).toEqual([
      {
        name: "mw_session",
        value: expect.stringMatching(/^usr_demo\.[\w-]{22}\.\d+\.\d+\.[\w-]+$/),
        options: expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" }),
      },
    ]);
  });

  it("a new sign-in revokes the session the browser already had (G5)", async () => {
    await run(actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })));
    const first = await verifySessionToken(cookieCalls[0]?.value, sessionSecret());
    if (!first) throw new Error("no first session");
    expect(await getServices().auth.isSessionActive(first.sid)).toBe(true);

    await run(actions.login(initialLoginState, form({ identifier: "+52 55 1234 5678" })));
    expect(await getServices().auth.isSessionActive(first.sid)).toBe(false);
  });

  it("signs in by phone too", async () => {
    const result = await run(
      actions.login(initialLoginState, form({ identifier: "+52 55 1234 5678" })),
    );
    expect(result.redirectedTo).toBe("/home");
  });

  it("goes back to a safe returnTo and ignores an unsafe one", async () => {
    const back = await run(
      actions.login(
        initialLoginState,
        form({ identifier: "ana.lopez@wallet.test", returnTo: "/transfer" }),
      ),
    );
    const evil = await run(
      actions.login(
        initialLoginState,
        form({ identifier: "ana.lopez@wallet.test", returnTo: "https://evil.example" }),
      ),
    );

    expect(back.redirectedTo).toBe("/transfer");
    expect(evil.redirectedTo).toBe("/home");
  });

  it.each([
    ["", "Ingresa tu correo"],
    ["ana@", "correo válido"],
    ["5512", "10 dígitos"],
  ])("returns a field error for %p without touching cookies", async (identifier, message) => {
    const { state } = await run(actions.login(initialLoginState, form({ identifier })));

    expect(state).toMatchObject({ status: "error", attempt: 1, values: { identifier } });
    expect(state?.status === "error" && state.fieldErrors?.identifier).toContain(message);
    expect(cookieCalls).toEqual([]);
  });

  it.each([
    ["nadie@wallet.test", "No pudimos iniciar sesión con esos datos"],
    ["jorge.salas@wallet.test", "No pudimos iniciar sesión"],
  ])("returns a form error for %s", async (identifier, title) => {
    const { state } = await run(actions.login(initialLoginState, form({ identifier })));

    expect(state).toMatchObject({ status: "error", formError: { title } });
    expect(cookieCalls).toEqual([]);
  });

  it("asks for the password before looking anything up", async () => {
    const { state } = await run(
      actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test", password: "" })),
    );
    expect(state).toMatchObject({
      status: "error",
      fieldErrors: { password: "Escribe tu contraseña." },
    });
    expect(cookieCalls).toEqual([]);
  });

  it("rejects a wrong password with the same message as an unknown account (G3)", async () => {
    const wrong = await run(
      actions.login(
        initialLoginState,
        form({ identifier: "ana.lopez@wallet.test", password: "demo1234!" }),
      ),
    );
    const unknown = await run(
      actions.login(initialLoginState, form({ identifier: "nadie@wallet.test" })),
    );
    expect(wrong.state).toMatchObject({
      status: "error",
      formError: { title: "No pudimos iniciar sesión con esos datos" },
    });
    expect(wrong.state?.status === "error" && wrong.state.formError).toEqual(
      unknown.state?.status === "error" && unknown.state.formError,
    );
    expect(cookieCalls).toEqual([]);
  });

  it("never sends the password back in the state", async () => {
    const { state } = await run(
      actions.login(
        initialLoginState,
        form({ identifier: "ana.lopez@wallet.test", password: "secreto-123" }),
      ),
    );
    expect(JSON.stringify(state)).not.toContain("secreto-123");
  });

  it("locks an existing account for 15 minutes after 5 wrong passwords (G2)", async () => {
    for (let i = 0; i < 5; i++) {
      clientIp = `198.51.100.${i}`;
      await run(
        actions.login(
          initialLoginState,
          form({ identifier: "ana.lopez@wallet.test", password: "x" }),
        ),
      );
    }
    const { state } = await run(
      actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })),
    );
    expect(state).toMatchObject({ formError: { title: "Demasiados intentos" } });
    expect(cookieCalls).toEqual([]);
  });

  it("does not reveal whether an account exists (G3)", async () => {
    const { state } = await run(
      actions.login(initialLoginState, form({ identifier: "nadie@wallet.test" })),
    );
    const text = JSON.stringify(state);
    expect(text).not.toMatch(/no existe|no encontramos|no está registrad/i);
  });

  it("blocks an identifier after 5 failed attempts, even from other IPs (G2)", async () => {
    for (let i = 0; i < 5; i++) {
      clientIp = `198.51.100.${i}`;
      await run(actions.login(initialLoginState, form({ identifier: "nadie@wallet.test" })));
    }
    clientIp = "198.51.100.99";
    const { state } = await run(
      actions.login(initialLoginState, form({ identifier: "nadie@wallet.test" })),
    );
    expect(state).toMatchObject({
      status: "error",
      formError: {
        title: "Demasiados intentos",
        description: expect.stringContaining("15 minutos"),
      },
    });
  });

  it("forgets failed attempts after a successful login", async () => {
    // The phone and the email of the demo account are different identifiers;
    // a success resets the one that was used.
    for (let i = 0; i < 4; i++) {
      await run(actions.login(initialLoginState, form({ identifier: "nadie@wallet.test" })));
    }
    expect(
      (await run(actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" }))))
        .redirectedTo,
    ).toBe("/home");
    const fifth = await run(
      actions.login(initialLoginState, form({ identifier: "nadie@wallet.test" })),
    );
    expect(fifth.state).toMatchObject({
      formError: { title: "No pudimos iniciar sesión con esos datos" },
    });
  });

  it("limits attempts per IP, before looking up the account (G2)", async () => {
    for (let i = 0; i < 20; i++) {
      await run(actions.login(initialLoginState, form({ identifier: `user${i}@wallet.test` })));
    }
    cookieCalls.length = 0;
    const { state } = await run(
      actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })),
    );
    expect(state).toMatchObject({ formError: { title: "Demasiados intentos" } });
    expect(cookieCalls).toEqual([]);
  });

  it("off Vercel, a forged x-forwarded-for does not escape the per-IP limit (G11)", async () => {
    for (let i = 0; i < 20; i++) {
      clientIp = `198.51.100.${i}`;
      await run(actions.login(initialLoginState, form({ identifier: `user${i}@wallet.test` })));
    }
    clientIp = "198.51.100.200";
    const { state } = await run(
      actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })),
    );
    expect(state).toMatchObject({ formError: { title: "Demasiados intentos" } });
  });

  it("on Vercel, where the platform sets x-forwarded-for, each client has its own limit", async () => {
    const { env } = await import("@/server/env");
    const mutable = env as { VERCEL: boolean };
    mutable.VERCEL = true;
    try {
      for (let i = 0; i < 20; i++) {
        await run(actions.login(initialLoginState, form({ identifier: `user${i}@wallet.test` })));
      }
      clientIp = "198.51.100.200";
      const { redirectedTo } = await run(
        actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })),
      );
      expect(redirectedTo).toBe("/home");
    } finally {
      mutable.VERCEL = false;
    }
  });

  it("counts attempts so the form can tell answers apart", async () => {
    const first = (await run(actions.login(initialLoginState, form({ identifier: "x" })))).state;
    const second = first && (await run(actions.login(first, form({ identifier: "x" })))).state;
    expect(second?.attempt).toBe(2);
  });

  it("answers a generic error if signing the session fails (production without SESSION_SECRET)", async () => {
    const { env } = await import("@/server/env");
    const mutable = env as { NODE_ENV: string; SESSION_SECRET?: string };
    const before = { ...mutable };
    mutable.NODE_ENV = "production";
    mutable.SESSION_SECRET = undefined;
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      const { state } = await run(
        actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })),
      );
      expect(state).toMatchObject({ status: "error", formError: { title: "Algo salió mal" } });
      expect(error).toHaveBeenCalled();
      expect(cookieCalls).toEqual([]);
    } finally {
      Object.assign(mutable, before);
    }
  });
});

describe("logout action", () => {
  it("deletes the session cookie and goes to /login", async () => {
    const result = await run(actions.logout());
    expect(cookieCalls).toEqual([{ name: "mw_session" }]);
    expect(result.redirectedTo).toBe("/login");
  });

  it("revokes the session on the server, so a copied cookie stops working (G5)", async () => {
    await run(actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })));
    const token = cookieCalls[0]?.value ?? "";
    const claims = await verifySessionToken(token, sessionSecret());
    expect(claims && (await getServices().auth.isSessionActive(claims.sid))).toBe(true);

    await run(actions.logout());

    expect(claims && (await getServices().auth.isSessionActive(claims.sid))).toBe(false);
  });
});

describe("audit log of sign-in and sign-out (G8)", () => {
  let lines: string[];
  beforeEach(() => {
    lines = [];
    jest.spyOn(console, "info").mockImplementation((line: unknown) => {
      lines.push(String(line));
    });
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });
  const types = () => lines.map((line) => (JSON.parse(line) as { audit: { type: string } }).audit);

  it("records a sign-in by user id and a sign-out of that user", async () => {
    await run(actions.login(initialLoginState, form({ identifier: "ana.lopez@wallet.test" })));
    await run(actions.logout());
    expect(types()).toEqual([
      expect.objectContaining({ type: "auth.login_succeeded", userId: "usr_demo" }),
      expect.objectContaining({ type: "auth.logout", userId: "usr_demo" }),
    ]);
  });

  it("records failed and blocked attempts by a pseudonym, never by what was typed", async () => {
    for (let i = 0; i < 6; i++) {
      clientIp = `198.51.100.${i}`;
      await run(actions.login(initialLoginState, form({ identifier: "nadie@wallet.test" })));
    }
    const entries = types() as { type: string; subject?: string }[];
    expect(entries.map((entry) => entry.type)).toEqual([
      ...Array<string>(5).fill("auth.login_failed"),
      "auth.login_blocked",
    ]);
    // The same subject every time, so attempts against one account can be linked.
    expect(new Set(entries.map((entry) => entry.subject)).size).toBe(1);
    expect(lines.join("\n")).not.toContain("nadie");
  });
});
