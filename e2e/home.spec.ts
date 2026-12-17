import { apiBalance, expect, mxn, test } from "./fixtures";

test("shows the balance the API reports and the latest movements", async ({ page, signIn }) => {
  await signIn();
  await expect(page.getByRole("heading", { name: "Saldo disponible" })).toBeVisible();
  await expect(page.getByText(mxn(await apiBalance(page))).first()).toBeVisible();
  await expect(page.getByText("Luis Pérez").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Enviar dinero" })).toBeVisible();
});

test("wallet pages are never stored by a cache (ADR-037)", async ({ page, signIn }) => {
  await signIn();
  for (const path of ["/home", "/transfer"]) {
    const response = await page.goto(path);
    const cacheControl = response?.headers()["cache-control"] ?? "";
    expect(cacheControl).toContain("no-store");
    expect(cacheControl).toContain("private");
    expect(cacheControl).not.toContain("public");
  }
});

test("an account without movements sees the empty state and a way to start", async ({
  page,
  signIn,
}) => {
  await signIn("mariana.ortiz@wallet.test");
  await expect(page.getByText("Aún no tienes movimientos")).toBeVisible();
  await expect(page.getByRole("link", { name: "Hacer mi primera transferencia" })).toBeVisible();
});

test("a failing home shows each section's error with a retry", async ({ page, signIn }) => {
  await signIn("elena.ruiz@wallet.test");
  await expect(page.getByText("No pudimos cargar tu saldo")).toBeVisible();
  await expect(page.getByText("No pudimos cargar tus movimientos")).toBeVisible();

  // The account always fails: retrying asks again and shows the error again.
  await page.getByRole("button", { name: "Reintentar" }).first().click();
  await expect(page.getByText("No pudimos cargar tu saldo")).toBeVisible();
  // The rest of the page still works.
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
});
