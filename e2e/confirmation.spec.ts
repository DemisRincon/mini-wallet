import type { Page } from "@playwright/test";
import { apiBalance, expect, fillTransfer, mxn, test } from "./fixtures";

// The five outcomes of a send (ADR-014, ADR-027), forced one at a time.
test.describe("confirmation scenarios", () => {
  let before: number;
  test.beforeEach(async ({ page, signIn }) => {
    await signIn();
    before = await apiBalance(page);
  });

  const send = (page: Page) => page.getByRole("button", { name: `Enviar ${mxn(5_000)}` }).click();

  test("network error: retrying is safe and charges once", async ({ page, forceScenarios }) => {
    await forceScenarios("network_error", "success");
    await fillTransfer(page, "50", "Sofía Ramírez");
    await send(page);

    await expect(page.getByText("Se perdió la conexión")).toBeVisible();
    expect(await apiBalance(page)).toBe(before);

    await page.getByRole("button", { name: "Reintentar" }).click();
    await expect(page).toHaveURL(/\/transfer\/receipt\//);
    expect(await apiBalance(page)).toBe(before - 5_000);
  });

  test("insufficient funds: nothing is charged and the amount can be edited", async ({
    page,
    forceScenarios,
  }) => {
    await forceScenarios("insufficient_funds");
    await fillTransfer(page, "50", "Sofía Ramírez");
    await send(page);

    await expect(page.getByText("No tienes saldo suficiente")).toBeVisible();
    expect(await apiBalance(page)).toBe(before);
    await page.getByRole("link", { name: "Editar monto" }).click();
    await expect(page).toHaveURL(/\/transfer$/);
  });

  test("timeout: checking the status finds the transfer that did go through", async ({
    page,
    forceScenarios,
  }) => {
    await forceScenarios("timeout");
    await fillTransfer(page, "50", "Sofía Ramírez");
    await send(page);

    await expect(page.getByText("La operación tardó demasiado")).toBeVisible();
    await page.getByRole("button", { name: "Verificar estado" }).click();
    await expect(page).toHaveURL(/\/transfer\/receipt\//);
    expect(await apiBalance(page)).toBe(before - 5_000);
  });

  test("unknown error: a support code and nothing charged", async ({ page, forceScenarios }) => {
    await forceScenarios("unknown");
    await fillTransfer(page, "50", "Sofía Ramírez");
    await send(page);

    await expect(page.getByText("No pudimos completar la transferencia")).toBeVisible();
    await expect(page.getByText(/comparte este código con soporte/)).toBeVisible();
    expect(await apiBalance(page)).toBe(before);
  });
});

// ADR-035: the reviewer picks the outcome on the page itself, with any account.
test("the picker on the review step forces a network error, and the retry goes through", async ({
  page,
  signIn,
}) => {
  await signIn();
  const before = await apiBalance(page);
  await page.goto("/transfer");
  await page.getByLabel("¿Cuánto quieres enviar?").fill("20");
  await page.getByRole("radio", { name: /Sofía Ramírez/ }).check();
  await page.getByRole("button", { name: "Continuar" }).click();

  await page
    .getByRole("combobox", { name: "Resultado de la prueba" })
    .selectOption({ label: "Error de red (el reintento funciona)" });
  await page.getByRole("button", { name: `Enviar ${mxn(2_000)}` }).click();
  await expect(page.getByText("Se perdió la conexión")).toBeVisible();
  expect(await apiBalance(page)).toBe(before);

  await page.getByRole("button", { name: "Reintentar" }).click();
  await expect(page).toHaveURL(/\/transfer\/receipt\//);
  expect(await apiBalance(page)).toBe(before - 2_000);
});
