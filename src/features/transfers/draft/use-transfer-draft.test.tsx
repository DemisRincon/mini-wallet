import { beforeEach, describe, expect, it } from "@jest/globals";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { TransferDraftProvider } from "./transfer-draft-provider";
import { DRAFT_STORAGE_KEY } from "./transfer-draft-store";
import { useTransferDraft, useTransferDraftHydrated } from "./use-transfer-draft";

function providerFor(ownerId: string) {
  return function DraftWrapper({ children }: { children: ReactNode }) {
    return <TransferDraftProvider ownerId={ownerId}>{children}</TransferDraftProvider>;
  };
}

function save(ownerId: string, amount: string) {
  sessionStorage.setItem(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      state: { ownerId, amount, contactId: "ct_demo_1", idempotencyKey: "k" },
      version: 1,
    }),
  );
}

function Probe() {
  const hydrated = useTransferDraftHydrated();
  const amount = useTransferDraft((s) => s.amount);
  return <p>{hydrated ? `listo:${amount}` : "cargando"}</p>;
}

beforeEach(() => sessionStorage.clear());

describe("TransferDraftProvider and useTransferDraft", () => {
  it("reads and updates the draft", () => {
    const { result } = renderHook(
      () => ({
        amount: useTransferDraft((s) => s.amount),
        setAmount: useTransferDraft((s) => s.setAmount),
      }),
      { wrapper: providerFor("usr_demo") },
    );
    act(() => result.current.setAmount("99.5"));
    expect(result.current.amount).toBe("99.5");
  });

  it("restores the owner's saved draft, then reports hydration", async () => {
    save("usr_demo", "10");
    render(<Probe />, { wrapper: providerFor("usr_demo") });
    expect(screen.getByText("cargando")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("listo:10")).toBeInTheDocument());
  });

  it("never shows a draft that someone else started in this tab", async () => {
    save("usr_empty", "10");
    render(<Probe />, { wrapper: providerFor("usr_demo") });
    await waitFor(() => expect(screen.getByText("listo:")).toBeInTheDocument());
  });

  it("keeps edits made before rehydration finishes for the same owner", async () => {
    const { result } = renderHook(
      () => ({
        hydrated: useTransferDraftHydrated(),
        amount: useTransferDraft((s) => s.amount),
        setAmount: useTransferDraft((s) => s.setAmount),
      }),
      { wrapper: providerFor("usr_demo") },
    );
    act(() => result.current.setAmount("20"));
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    expect(result.current.amount).toBe("20");
  });

  it("fails loudly when used outside the provider", () => {
    expect(() => renderHook(() => useTransferDraft((s) => s.amount))).toThrow(
      "inside TransferDraftProvider",
    );
  });
});
