import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, fillTransfer, test } from "./fixtures";

/** WCAG 2.2 AA, the level the design system targets (ADR-016). */
async function expectAccessible(page: Page, screen: string) {
  // After a client navigation Next sets the <title> a moment after the URL changes;
  // WebKit in CI once ran axe in between ("document-title"). Every page has a title.
  await expect(page).toHaveTitle(/Mini Wallet/);
  // axe judges the resting page: mid-fade (ADR-032) a semi-transparent text fails
  // contrast it passes at rest. CI once measured the receipt's status pill mid-way.
  // Infinite ones (spinner, skeleton pulse) never finish; a cancelled one is done too.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const summary = violations.map(
    (violation) =>
      `${violation.id} (${violation.impact}): ${violation.nodes
        .map((node) => node.target.join(" "))
        .join(", ")}`,
  );
  expect(summary, `axe violations on ${screen}`).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`every screen in ${colorScheme} mode`, () => {
    test.use({ colorScheme });

    test("login, with and without an error", async ({ page }) => {
      await page.goto("/login");
      await expectAccessible(page, "login");
      await page.getByRole("button", { name: "Entrar" }).click();
      await expect(page.getByText("Ingresa tu correo o tu número de celular.")).toBeVisible();
      await expectAccessible(page, "login with an error");
    });

    test("home, transfer form, review, result and receipt", async ({
      page,
      signIn,
      forceScenarios,
    }) => {
      await signIn();
      await expectAccessible(page, "home");

      await page.getByRole("link", { name: "Enviar dinero" }).click();
      await expect(page.getByLabel("¿Cuánto quieres enviar?")).toBeVisible();
      await expectAccessible(page, "transfer form");
      await page.getByRole("button", { name: "Continuar" }).click();
      await expect(page.getByText("Elige a quién le vas a enviar dinero.")).toBeVisible();
      await expectAccessible(page, "transfer form with errors");

      await page.goto("/home");
      await fillTransfer(page, "10", "Valeria Torres");
      await expectAccessible(page, "review");

      await forceScenarios("unknown", "success");
      await page.getByRole("button", { name: /^Enviar \$/ }).click();
      await expect(page.getByText("No pudimos completar la transferencia")).toBeVisible();
      await expectAccessible(page, "failed send");

      await page.getByRole("link", { name: "Volver al inicio" }).click();
      await fillTransfer(page, "10", "Valeria Torres");
      await page.getByRole("button", { name: /^Enviar \$/ }).click();
      await expect(page.getByRole("heading", { name: "Comprobante" })).toBeVisible();
      await expectAccessible(page, "receipt");
    });

    test("the not-found pages", async ({ page, signIn }) => {
      await page.goto("/no-existe");
      await expectAccessible(page, "not found");
      await signIn();
      await page.goto("/transfer/receipt/tr_00000000000000000000000000000000");
      await expect(page.getByText("No encontramos este comprobante")).toBeVisible();
      await expectAccessible(page, "receipt not found");
    });

    test("home without movements", async ({ page, signIn }) => {
      await signIn("mariana.ortiz@wallet.test");
      await expect(page.getByText("Aún no tienes movimientos")).toBeVisible();
      await expectAccessible(page, "empty home");
    });

    test("home whose sections fail", async ({ page, signIn }) => {
      await signIn("elena.ruiz@wallet.test");
      await expect(page.getByText("No pudimos cargar tus movimientos")).toBeVisible();
      await expectAccessible(page, "failing home");
    });
  });
}
