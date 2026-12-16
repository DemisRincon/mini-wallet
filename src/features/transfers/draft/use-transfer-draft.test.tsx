import { describe, expect, it } from "@jest/globals";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { TransferDraftProvider } from "./transfer-draft-provider";
import { DRAFT_STORAGE_KEY } from "./transfer-draft-store";
import { useTransferDraft, useTransferDraftHydrated } from "./use-transfer-draft";

const wrapper = ({ children }: { children: ReactNode }) => (
  <TransferDraftProvider>{children}</TransferDraftProvider>
);

describe("useTransferDraft", () => {
  it("reads and updates the draft through the provider", () => {
    const { result } = renderHook(
      () => ({
        amount: useTransferDraft((s) => s.amount),
        setAmount: useTransferDraft((s) => s.setAmount),
      }),
      { wrapper },
    );
    act(() => result.current.setAmount("99.5"));
    expect(result.current.amount).toBe("99.5");
  });

  it("reports hydration after reading the saved draft", async () => {
    sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        state: { ownerId: "usr_demo", amount: "10", contactId: null, idempotencyKey: "k" },
        version: 1,
      }),
    );
    function Probe() {
      const hydrated = useTransferDraftHydrated();
      const amount = useTransferDraft((s) => s.amount);
      return <p>{hydrated ? `listo:${amount}` : "cargando"}</p>;
    }
    render(<Probe />, { wrapper });
    await waitFor(() => expect(screen.getByText("listo:10")).toBeInTheDocument());
  });

  it("fails loudly when used outside the provider", () => {
    expect(() => renderHook(() => useTransferDraft((s) => s.amount))).toThrow(
      "inside TransferDraftProvider",
    );
  });
});
