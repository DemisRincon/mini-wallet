import { test as setup, expect } from "@playwright/test";
import { ACCOUNTS, sessionFile, DEMO_PASSWORD } from "./accounts";

// Signs in once per account through the real form and saves the session, so the
// specs do not each log in: the per-IP login limit (G2, 20 per minute) applies to the
// E2E server too (ADR-030).
for (const account of ACCOUNTS) {
  setup(`sign in as ${account}`, async ({ page }, testInfo) => {
    await page.goto("/login");
    await page.getByLabel("Correo o celular").fill(account);
    await page.getByLabel("Contraseña").fill(DEMO_PASSWORD);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.context().storageState({ path: sessionFile(testInfo.project.name, account) });
  });
}
