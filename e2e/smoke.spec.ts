import { expect, test } from "./fixtures";

test("the login page loads and signs in", async ({ page, signIn }) => {
  await signIn();
  await expect(page.getByRole("heading", { name: "Saldo disponible" })).toBeVisible();
});
