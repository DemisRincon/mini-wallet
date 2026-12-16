import { afterEach, describe, expect, it } from "@jest/globals";
import { act, render, screen } from "@testing-library/react";
import { OfflineNotice } from "./offline-notice";

function goOnline(online: boolean) {
  Object.defineProperty(navigator, "onLine", { value: online, configurable: true });
  act(() => {
    window.dispatchEvent(new Event(online ? "online" : "offline"));
  });
}

afterEach(() => {
  goOnline(true);
});

describe("OfflineNotice", () => {
  it("appears only while the browser is offline", () => {
    render(<OfflineNotice>Revisa tu internet.</OfflineNotice>);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    goOnline(false);
    expect(screen.getByRole("alert")).toHaveTextContent("Estás sin conexiónRevisa tu internet.");
    goOnline(true);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
