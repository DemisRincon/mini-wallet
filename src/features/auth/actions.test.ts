/** @jest-environment node */
import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

type CookieCall = { name: string; value?: string; options?: Record<string, unknown> };
const cookieCalls: CookieCall[] = [];
jest.mock("next/headers", () => ({
  cookies: async () => ({
    set: (name: string, value: string, options: Record<string, unknown>) =>
      cookieCalls.push({ name, value, options }),
    delete: (name: string) => cookieCalls.push({ name }),
  }),
}));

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
  resetDb();
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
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
      actions.login(initialLoginState, form({ identifier: "demo@wallet.test" })),
    );

    expect(result.redirectedTo).toBe("/home");
    expect(cookieCalls).toEqual([
      {
        name: "mw_session",
        value: expect.stringMatching(/^usr_demo\.\d+\.[\w-]+$/),
        options: expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" }),
      },
    ]);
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
        form({ identifier: "demo@wallet.test", returnTo: "/transfer" }),
      ),
    );
    const evil = await run(
      actions.login(
        initialLoginState,
        form({ identifier: "demo@wallet.test", returnTo: "https://evil.example" }),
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
    ["nadie@wallet.test", "No encontramos tu cuenta"],
    ["down@wallet.test", "No pudimos iniciar sesión"],
  ])("returns a form error for %s", async (identifier, title) => {
    const { state } = await run(actions.login(initialLoginState, form({ identifier })));

    expect(state).toMatchObject({ status: "error", formError: { title } });
    expect(cookieCalls).toEqual([]);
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
        actions.login(initialLoginState, form({ identifier: "demo@wallet.test" })),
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
});
