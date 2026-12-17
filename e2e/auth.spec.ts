import { DEMO_PASSWORD } from "./accounts";
import { expect, test } from "./fixtures";

test.describe("login", () => {
  test("validates the identifier before sending anything", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("Ingresa tu correo o tu número de celular.")).toBeVisible();

    await page.getByLabel("Correo o celular").fill("nombre@");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("Escribe un correo válido", { exact: false })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("does not say whether an account exists", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo o celular").fill("nadie@wallet.test");
    await page.getByLabel("Contraseña").fill(DEMO_PASSWORD);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("No pudimos iniciar sesión con esos datos")).toBeVisible();
  });

  test("rejects a wrong password with the same message, and empties it", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo o celular").fill("ana.lopez@wallet.test");
    await page.getByLabel("Contraseña").fill("otra-contraseña");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("No pudimos iniciar sesión con esos datos")).toBeVisible();
    await expect(page.getByLabel("Contraseña")).toHaveValue("");
    await expect(page.getByLabel("Contraseña")).toBeFocused();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("explains a simulated service failure", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo o celular").fill("jorge.salas@wallet.test");
    await page.getByLabel("Contraseña").fill(DEMO_PASSWORD);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("No pudimos iniciar sesión", { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("signs in by phone and keeps the session after a reload", async ({
    page,
    signInWithForm,
  }) => {
    await signInWithForm("55 1234 5678");
    await expect(page.getByRole("heading", { name: /Hola, Ana/ })).toBeVisible();
    await page.reload();
    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByRole("heading", { name: /Hola, Ana/ })).toBeVisible();
  });
});

test.describe("protected pages", () => {
  test("send a signed-out visit to login, then back where it was going", async ({ page }) => {
    await page.goto("/transfer");
    await expect(page).toHaveURL(/\/login\?returnTo=%2Ftransfer$/);
    await page.getByLabel("Correo o celular").fill("ana.lopez@wallet.test");
    await page.getByLabel("Contraseña").fill(DEMO_PASSWORD);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/transfer$/);
    await expect(page.getByLabel("¿Cuánto quieres enviar?")).toBeVisible();
  });

  test("logout ends the session: back and a direct visit both land on login", async ({
    page,
    signInWithForm,
  }) => {
    await signInWithForm();
    // Marks this document: after logout the login page loads itself again as a new
    // document (G7), and the marker disappears with the old one.
    await page.evaluate(() => Object.assign(window, { __signedInDocument: true }));
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.waitForFunction(() => !("__signedInDocument" in window));
    await expect(page.getByLabel("Correo o celular")).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByLabel("Correo o celular")).toBeVisible();
    await expect(page.getByText("Saldo disponible")).toHaveCount(0);

    await page.goto("/home");
    await expect(page).toHaveURL(/\/login\?returnTo=%2Fhome$/);
  });
});
