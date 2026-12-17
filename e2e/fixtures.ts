import { readFile } from "node:fs/promises";
import { test as base, expect, type BrowserContext, type Page } from "@playwright/test";
import { sessionFile, type Account, DEMO_PASSWORD } from "./accounts";

/** The confirmation scenarios of the mock server (ADR-014). */
export type Scenario = "success" | "network_error" | "insufficient_funds" | "timeout" | "unknown";

type Fixtures = {
  /** Fails the test on any CSP violation or uncaught page error (ADR-029). */
  guard: void;
  /**
   * Opens the home page with the account's session saved by auth.setup.ts. For tests
   * whose subject is not the login itself (ADR-030).
   */
  signIn: (account?: Account) => Promise<void>;
  /** Signs in through the real login form: a new session, which the test may end. */
  signInWithForm: (identifier?: string) => Promise<void>;
  /**
   * Forces the outcome of the next sends: one scenario per POST /api/transfers, the
   * last one repeating. Injects the header the server honours in tests (ADR-014).
   */
  forceScenarios: (...scenarios: Scenario[]) => Promise<void>;
};

export const test = base.extend<Fixtures>({
  guard: [
    async ({ page }, provide) => {
      const problems: string[] = [];
      await page.exposeBinding("__reportCspViolation", (_source, text: string) => {
        problems.push(`CSP: ${text}`);
      });
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (event) => {
          const report = (window as unknown as Record<string, (text: string) => void>)
            .__reportCspViolation;
          report?.(
            `${event.violatedDirective} blocked ${event.blockedURI || "inline"} at ${event.sourceFile}:${event.lineNumber}:${event.columnNumber} sample=${event.sample}`,
          );
        });
      });
      page.on("pageerror", (error) => problems.push(`Page error: ${error.message}`));
      await provide();
      expect(problems, "no CSP violations nor uncaught errors").toEqual([]);
    },
    { auto: true },
  ],

  signIn: async ({ page }, provide, testInfo) => {
    await provide(async (account = "ana.lopez@wallet.test") => {
      const saved = JSON.parse(
        await readFile(sessionFile(testInfo.project.name, account), "utf8"),
      ) as { cookies: Parameters<BrowserContext["addCookies"]>[0] };
      await page.context().addCookies(saved.cookies);
      await page.goto("/home");
      await expect(page).toHaveURL(/\/home$/);
    });
  },

  signInWithForm: async ({ page }, provide) => {
    await provide(async (identifier = "ana.lopez@wallet.test") => {
      await page.goto("/login");
      await page.getByLabel("Correo o celular").fill(identifier);
      await page.getByLabel("Contraseña").fill(DEMO_PASSWORD);
      await page.getByRole("button", { name: "Entrar" }).click();
      await expect(page).toHaveURL(/\/home$/);
    });
  },

  forceScenarios: async ({ page }, provide) => {
    await provide(async (...scenarios) => {
      let sent = 0;
      await page.route("**/api/transfers", async (route) => {
        if (route.request().method() !== "POST") return route.continue();
        const scenario = scenarios[Math.min(sent++, scenarios.length - 1)] ?? "success";
        await route.continue({
          headers: { ...route.request().headers(), "x-mock-scenario": scenario },
        });
      });
    });
  },
});

export { expect };

/** The balance the API reports for the signed-in account, in cents. */
export async function apiBalance(page: Page): Promise<number> {
  const response = await page.request.get("/api/me");
  expect(response.ok()).toBe(true);
  return ((await response.json()) as { balance: number }).balance;
}

/** How the app writes an amount: `$12,480.50`. */
export function mxn(cents: number): string {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cents / 100);
}

/** From the home page to the review step: amount, a saved contact, "Continuar". */
export async function fillTransfer(page: Page, amount: string, contact: string): Promise<void> {
  await page.getByRole("link", { name: "Enviar dinero" }).click();
  await page.getByLabel("¿Cuánto quieres enviar?").fill(amount);
  await page.getByRole("radio", { name: new RegExp(contact) }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page).toHaveURL(/\/transfer\/review$/);
}
