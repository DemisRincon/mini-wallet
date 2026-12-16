import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ok, err } from "@/domain/shared/result";
import { touchSession } from "@/shared/api/session-activity";
import { expectNoAxeViolations } from "@/test/axe";
import type * as Warning from "./session-timeout-warning";

let pathname = "/home";
jest.mock("next/navigation", () => ({ usePathname: () => pathname }));
jest.mock("../actions", () => ({ logout: jest.fn() }));
const goToSessionEnded = jest.fn();
jest.mock("../signed-in-document", () => ({ goToSessionEnded: () => goToSessionEnded() }));
const requestJson = jest.fn<(...args: unknown[]) => Promise<unknown>>();
jest.mock("@/shared/api/client", () => ({
  requestJson: (...args: never[]) => requestJson(...args),
}));

let SessionTimeoutWarning: typeof Warning.SessionTimeoutWarning;
beforeAll(async () => {
  ({ SessionTimeoutWarning } = await import("./session-timeout-warning"));
});

const IDLE = 15 * 60_000;
beforeEach(() => {
  jest.useFakeTimers({ now: 0 });
  touchSession(0);
  pathname = "/home";
  goToSessionEnded.mockReset();
  requestJson.mockReset();
});
afterEach(() => {
  jest.useRealTimers();
});

const advance = (ms: number) =>
  act(() => {
    jest.advanceTimersByTime(ms);
  });

describe("SessionTimeoutWarning", () => {
  it("stays hidden until two minutes before the idle expiry, then counts down", async () => {
    render(<SessionTimeoutWarning idleMs={IDLE} />);
    advance(12 * 60_000 + 59_000);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    advance(1_000);
    const dialog = screen.getByRole("alertdialog", { name: "Tu sesión está por terminar" });
    expect(dialog).toHaveAccessibleDescription(
      "Por seguridad, la cerraremos en 2:00 si no hay actividad.",
    );
    expect(screen.getByRole("button", { name: "Seguir en la sesión" })).toHaveFocus();
    advance(5_000);
    expect(dialog).toHaveTextContent("1:55");
    jest.useRealTimers();
    await expectNoAxeViolations(dialog);
  });

  it("goes to the login page when the time is up", () => {
    render(<SessionTimeoutWarning idleMs={IDLE} />);
    advance(IDLE - 1_000);
    expect(goToSessionEnded).not.toHaveBeenCalled();
    advance(1_000);
    expect(goToSessionEnded).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("restarts the countdown when the person navigates", () => {
    const { rerender } = render(<SessionTimeoutWarning idleMs={IDLE} />);
    advance(14 * 60_000);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    pathname = "/transfer";
    rerender(<SessionTimeoutWarning idleMs={IDLE} />);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("asks the server to keep the session when the person stays", async () => {
    // requestJson records the contact itself; the mock does the same.
    requestJson.mockImplementation(async () => {
      touchSession(Date.now());
      return ok({});
    });
    render(<SessionTimeoutWarning idleMs={IDLE} />);
    advance(14 * 60_000);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Seguir en la sesión" }));
    });
    expect(requestJson).toHaveBeenCalledWith("/api/me", expect.anything());
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("goes to the login page if the server says the session already ended", async () => {
    requestJson.mockResolvedValue(
      err({ code: "UNAUTHORIZED", title: "x", status: 401, retryable: false }),
    );
    render(<SessionTimeoutWarning idleMs={IDLE} />);
    advance(14 * 60_000);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Seguir en la sesión" }));
    });
    expect(goToSessionEnded).toHaveBeenCalledTimes(1);
  });
});
