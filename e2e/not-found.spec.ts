import { expect, test } from "./fixtures";

test("an unknown address explains itself in Spanish and leads home", async ({ page }) => {
  const response = await page.goto("/no-existe");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Página no encontrada · Mini Wallet");
  // Exactly one: the layout's default must not stay next to it.
  await expect(page.locator("title")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { level: 1, name: "No encontramos esta página" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/home");
});

test("the design system page is a 404 in production", async ({ page }) => {
  await page.goto("/design-system");
  await expect(page).toHaveTitle("Página no encontrada · Mini Wallet");
  await expect(
    page.getByRole("heading", { level: 1, name: "No encontramos esta página" }),
  ).toBeVisible();
});

test("an unknown or foreign receipt gets the same answer, without details", async ({
  page,
  signIn,
}) => {
  await signIn();
  await page.goto("/transfer/receipt/tr_00000000000000000000000000000000");
  await expect(page.getByRole("heading", { level: 1, name: "Comprobante" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "No encontramos este comprobante" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Ver mis movimientos" }).click();
  await expect(page).toHaveURL(/\/home$/);
});
