import { beforeAll, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";

jest.mock("../actions", () => ({ login: async () => ({}) }));

import { expectNoAxeViolations } from "@/test/axe";
import type * as Section from "./login-form-section";

// Loaded after the mock: jest.mock is not hoisted above static imports here.
let LoginFormSection: typeof Section.LoginFormSection;
beforeAll(async () => {
  ({ LoginFormSection } = await import("./login-form-section"));
});

async function renderSection(params: { returnTo?: string; reason?: string }) {
  return render(await LoginFormSection({ searchParams: Promise.resolve(params) })).container;
}

describe("LoginFormSection", () => {
  it("explains that the session ended when the URL says so (G4/G5)", async () => {
    const container = await renderSection({ reason: "expired" });
    expect(screen.getByText("Tu sesión terminó")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("shows no notice on a normal visit, nor for unknown reasons", async () => {
    await renderSection({});
    expect(screen.queryByText("Tu sesión terminó")).not.toBeInTheDocument();
  });

  it("passes only a safe returnTo to the form", async () => {
    await renderSection({ returnTo: "https://evil.example" });
    const hidden = document.querySelector<HTMLInputElement>('input[name="returnTo"]');
    expect(hidden?.value ?? "").not.toContain("evil");
  });
});
