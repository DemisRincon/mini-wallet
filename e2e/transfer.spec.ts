import { apiBalance, expect, fillTransfer, mxn, test } from "./fixtures";

test("sends money: review, receipt, and the balance goes down once", async ({
  page,
  signIn,
  forceScenarios,
}) => {
  await signIn();
  const before = await apiBalance(page);
  await forceScenarios("success");

  await fillTransfer(page, "125.50", "Luis Pérez");
  // Pages left behind stay in the DOM, hidden, inside <Activity> (ADR-028).
  await expect(page.getByText("Luis Pérez").filter({ visible: true })).toBeVisible();
  await page.getByRole("button", { name: `Enviar ${mxn(12_550)}` }).click();

  await expect(page).toHaveURL(/\/transfer\/receipt\/tr_[0-9a-f]+$/);
  await expect(page.getByRole("heading", { name: "Comprobante" })).toBeVisible();
  await expect(page.getByText(mxn(12_550)).first()).toBeVisible();
  expect(await apiBalance(page)).toBe(before - 12_550);

  await page.goto("/home");
  await expect(page.getByText(mxn(before - 12_550)).first()).toBeVisible();
});

test.describe("business rules, checked before anything is sent", () => {
  test.beforeEach(async ({ page, signIn }) => {
    await signIn();
    await page.getByRole("link", { name: "Enviar dinero" }).click();
  });

  test("the amount must be greater than zero", async ({ page }) => {
    await page.getByLabel("¿Cuánto quieres enviar?").fill("0");
    await page.getByRole("radio", { name: /Luis Pérez/ }).check();
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByText("El monto debe ser mayor a $0.00.")).toBeVisible();
    await expect(page).toHaveURL(/\/transfer$/);
  });

  test("the amount cannot exceed the balance", async ({ page }) => {
    await page.getByLabel("¿Cuánto quieres enviar?").fill("20000");
    await page.getByRole("radio", { name: /Luis Pérez/ }).check();
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByText("No tienes saldo suficiente para este envío.")).toBeVisible();
    await expect(page).toHaveURL(/\/transfer$/);
  });

  test("a recipient is required", async ({ page }) => {
    await page.getByLabel("¿Cuánto quieres enviar?").fill("100");
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByText("Elige a quién le vas a enviar dinero.")).toBeVisible();
    await expect(page).toHaveURL(/\/transfer$/);
  });
});

test("a new contact is saved, chosen, and still there after a reload", async ({ page, signIn }) => {
  await signIn("mariana.ortiz@wallet.test");
  await page.getByRole("link", { name: "Hacer mi primera transferencia" }).click();
  await page.getByRole("button", { name: "Agregar a alguien nuevo" }).click();
  // The login page is still in the DOM, hidden in <Activity>, with a field of the same label.
  await page
    .getByLabel("Correo o celular")
    .filter({ visible: true })
    .fill("diego.cruz@wallet.test");
  await page.getByLabel("Nombre (opcional)").fill("Diego");
  await page.getByRole("button", { name: "Guardar y elegir" }).click();

  await expect(page.getByText("Guardamos a Diego en tus contactos")).toBeVisible();
  await expect(page.getByRole("radio", { name: /Diego/ })).toBeChecked();

  await page.reload();
  await expect(page.getByRole("radio", { name: /Diego/ })).toBeVisible();
});
