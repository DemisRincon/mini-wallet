import { beforeEach, describe, expect, it } from "@jest/globals";
import { createTransferDraftStore, DRAFT_STORAGE_KEY } from "./transfer-draft-store";

function keys() {
  let n = 0;
  return () => `key-${++n}`;
}

beforeEach(() => sessionStorage.clear());

describe("transfer draft store", () => {
  it("starts empty, with a key, for whoever claims it", () => {
    const store = createTransferDraftStore({ newKey: keys() });
    store.getState().start("usr_demo");
    expect(store.getState()).toMatchObject({
      ownerId: "usr_demo",
      amount: "",
      contactId: null,
      idempotencyKey: "key-2",
    });
  });

  it("keeps the draft when the same person comes back, and starts over for someone else", () => {
    const store = createTransferDraftStore({ newKey: keys() });
    store.getState().start("usr_demo");
    store.getState().setAmount("250");
    store.getState().start("usr_demo");
    expect(store.getState().amount).toBe("250");

    store.getState().start("usr_empty");
    expect(store.getState()).toMatchObject({ ownerId: "usr_empty", amount: "", contactId: null });
  });

  it("changes the idempotency key only when the transfer itself changes (ADR-012)", () => {
    const store = createTransferDraftStore({ newKey: keys() });
    const key = () => store.getState().idempotencyKey;
    store.getState().start("usr_demo");

    store.getState().setAmount("250");
    const afterAmount = key();
    store.getState().setAmount("250");
    expect(key()).toBe(afterAmount);

    store.getState().setRecipient("ct_demo_1");
    const afterRecipient = key();
    expect(afterRecipient).not.toBe(afterAmount);
    store.getState().setRecipient("ct_demo_1");
    expect(key()).toBe(afterRecipient);
  });

  it("reset clears the transfer but keeps the owner", () => {
    const store = createTransferDraftStore({ newKey: keys() });
    store.getState().start("usr_demo");
    store.getState().setAmount("250");
    store.getState().setRecipient("ct_demo_1");
    store.getState().reset();
    expect(store.getState()).toMatchObject({ ownerId: "usr_demo", amount: "", contactId: null });
  });

  it("saves only the data, never names or balances, and restores it on rehydrate", async () => {
    const first = createTransferDraftStore({ newKey: keys() });
    first.getState().start("usr_demo");
    first.getState().setAmount("1234.5");
    first.getState().setRecipient("ct_demo_1");

    const saved = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? "{}");
    expect(Object.keys(saved.state).sort()).toEqual([
      "amount",
      "contactId",
      "idempotencyKey",
      "ownerId",
    ]);

    const second = createTransferDraftStore({ newKey: keys() });
    expect(second.getState().amount).toBe("");
    await second.persist.rehydrate();
    expect(second.getState()).toMatchObject({ amount: "1234.5", contactId: "ct_demo_1" });
  });
});
