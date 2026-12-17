import { afterEach, describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { env } from "@/server/env";
import { expectNoAxeViolations } from "@/test/axe";
import { KNOWN_ISSUES_URL } from "../messages";
import { KnownIssueBanner } from "./known-issue-banner";

const mutableEnv = env as { VERCEL: boolean };
const before = mutableEnv.VERCEL;
afterEach(() => {
  mutableEnv.VERCEL = before;
});

describe("KnownIssueBanner (ADR-036)", () => {
  it("renders nothing locally, where the data is shared", () => {
    mutableEnv.VERCEL = false;
    const { container } = render(<KnownIssueBanner />);
    expect(container).toBeEmptyDOMElement();
  });

  it("on Vercel, warns that screens can disagree, without interrupting", async () => {
    mutableEnv.VERCEL = true;
    const { container } = render(<KnownIssueBanner />);

    const banner = screen.getByRole("status");
    expect(banner).toHaveTextContent("Error conocido de esta demo");
    expect(banner).toHaveTextContent("el saldo o el comprobante pueden no coincidir");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todos los errores conocidos" })).toHaveAttribute(
      "href",
      KNOWN_ISSUES_URL,
    );
    await expectNoAxeViolations(container);
  });
});
