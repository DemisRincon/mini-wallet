import { expect, fillTransfer, test } from "./fixtures";

// Runs in the browser: the selector travels as an argument, not a closure.
const animationOf = (el: Element, selector: string) => {
  const node = el.matches(selector) ? el : (el.querySelector(selector) ?? el);
  const style = getComputedStyle(node);
  return `${style.animationName} ${style.animationDuration}`;
};

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`step and success motion with prefers-reduced-motion: ${reducedMotion}`, async ({
    page,
    signIn,
    forceScenarios,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await signIn();
    await fillTransfer(page, "10", "Luis Pérez");
    const step = page.locator(".animate-step-in").filter({ visible: true });
    await forceScenarios("success");
    await page.getByRole("button", { name: /^Enviar \$/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Comprobante" })).toBeVisible();
    const check = page.locator("svg.animate-check-pop").filter({ visible: true });

    if (reducedMotion === "reduce") {
      // Gentler, not none: a short fade, no movement, no drawing.
      await expect.poll(() => step.evaluate(animationOf, ".animate-step-in")).toBe("fade-in 0.15s");
      await expect.poll(() => check.evaluate(animationOf, "svg")).toBe("fade-in 0.15s");
      await expect.poll(() => check.evaluate(animationOf, "path")).toBe("none 0s");
    } else {
      await expect.poll(() => step.evaluate(animationOf, ".animate-step-in")).toBe("step-in 0.25s");
      await expect.poll(() => check.evaluate(animationOf, "path")).toBe("check-draw 0.3s");
    }
  });
}
