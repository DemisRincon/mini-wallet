import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@/test/axe";
import { SectionErrorFallback } from "./section-error-fallback";

describe("SectionErrorFallback", () => {
  it("announces the failure and retries on demand, without exposing the error", async () => {
    const onRetry = jest.fn();
    const { container } = render(
      <SectionErrorFallback title="No pudimos cargar tu saldo" onRetry={onRetry} />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar tu saldo");
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    await expectNoAxeViolations(container);
  });
});
