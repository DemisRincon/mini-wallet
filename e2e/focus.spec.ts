import { expect, fillTransfer, test } from "./fixtures";

// After a client navigation the activated element is gone; focus must not fall back
// to <body> but land on the new page's title (WCAG 2.4.3, PageHeading).
test("each step puts the focus on its title, also when going back", async ({
  page,
  signIn,
  forceScenarios,
}) => {
  await signIn();
  const title = (name: string | RegExp) => page.getByRole("heading", { level: 1, name });

  await page.getByRole("link", { name: "Enviar dinero" }).press("Enter");
  await expect(title("Enviar dinero")).toBeFocused();

  await page.goto("/home");
  await fillTransfer(page, "10", "Luis Pérez");
  await expect(title("Revisa tu envío")).toBeFocused();

  await page.goBack();
  await expect(title("Enviar dinero")).toBeFocused();
  await page.getByRole("button", { name: "Continuar" }).press("Enter");
  await expect(title("Revisa tu envío")).toBeFocused();

  await forceScenarios("success");
  await page.getByRole("button", { name: /^Enviar \$/ }).press("Enter");
  await expect(title("Comprobante")).toBeFocused();
});

test("a fresh document keeps the browser's own starting point", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { level: 1, name: "Inicia sesión" })).not.toBeFocused();
});
