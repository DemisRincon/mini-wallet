import { describe, expect, it } from "@jest/globals";
import type { Contact } from "../contact.types";
import { parseIdentifier } from "../identity/identifier";
import type { Identifier } from "../identity/identifier.types";
import { toCents } from "../money/money";
import type { Cents } from "../money/money.types";
import { parseContactId, parseUserId } from "../shared/ids";
import type { UserId } from "../shared/ids.types";
import type { User } from "../user.types";
import { TRANSFER_LIMIT, transferRules, validateTransfer } from "./rules";
import type { TransferDraft, TransferRule, ValidTransfer } from "./transfer.types";

function unwrap<T>(result: { ok: true; value: T } | { ok: false }): T {
  if (!result.ok) throw new Error("invalid fixture");
  return result.value;
}
const cents = (n: number): Cents => unwrap(toCents(n));
const userId = (raw: string): UserId => unwrap(parseUserId(raw));
const identifier = (raw: string): Identifier => unwrap(parseIdentifier(raw));

const sender: User = {
  id: userId("usr_ana"),
  name: "Ana López",
  identifier: identifier("ana@example.com"),
};
const luis: Contact = {
  id: unwrap(parseContactId("ct_luis")),
  userId: userId("usr_luis"),
  name: "Luis Pérez",
  identifier: identifier("55 1234 5678"),
};

function draft(overrides: Partial<TransferDraft> = {}): TransferDraft {
  return { sender, balance: cents(100_000), recipient: luis, amount: cents(25_000), ...overrides };
}

describe("validateTransfer — the three rules of the challenge", () => {
  it("accepts a valid transfer", () => {
    expect(validateTransfer(draft())).toEqual({
      ok: true,
      value: { senderId: sender.id, recipient: luis, amount: 25_000 },
    });
  });

  it.each([[0]])("rejects an amount that is not greater than zero (%d)", (amount) => {
    expect(validateTransfer(draft({ amount: cents(amount) }))).toEqual({
      ok: false,
      error: ["AMOUNT_NOT_POSITIVE"],
    });
  });

  it("accepts spending exactly the whole balance", () => {
    const result = validateTransfer(draft({ balance: cents(100_000), amount: cents(100_000) }));
    expect(result.ok).toBe(true);
  });

  it("rejects one cent more than the balance", () => {
    expect(validateTransfer(draft({ balance: cents(100_000), amount: cents(100_001) }))).toEqual({
      ok: false,
      error: ["INSUFFICIENT_BALANCE"],
    });
  });

  it("requires a recipient", () => {
    expect(validateTransfer(draft({ recipient: null }))).toEqual({
      ok: false,
      error: ["RECIPIENT_REQUIRED"],
    });
  });
});

describe("validateTransfer — extra rules", () => {
  it("rejects sending money to yourself", () => {
    const self: Contact = { ...luis, userId: sender.id };
    expect(validateTransfer(draft({ recipient: self }))).toEqual({
      ok: false,
      error: ["SELF_TRANSFER"],
    });
  });

  it("accepts exactly the per-transfer limit and rejects one cent more", () => {
    const rich = cents(TRANSFER_LIMIT * 2);
    expect(validateTransfer(draft({ balance: rich, amount: cents(TRANSFER_LIMIT) })).ok).toBe(true);
    expect(validateTransfer(draft({ balance: rich, amount: cents(TRANSFER_LIMIT + 1) }))).toEqual({
      ok: false,
      error: ["AMOUNT_ABOVE_LIMIT"],
    });
  });

  it("the limit is $50,000.00 MXN", () => {
    expect(TRANSFER_LIMIT).toBe(5_000_000);
  });
});

describe("validateTransfer — in the browser, which only knows the contact's id", () => {
  const byId = { id: luis.id };

  it("applies the same amount, balance and recipient rules", () => {
    const ok = validateTransfer({ ...draft(), recipient: byId });
    expect(ok.ok && ok.value.recipient).toEqual(byId);
    expect(validateTransfer({ ...draft(), recipient: byId, amount: cents(100_001) })).toEqual({
      ok: false,
      error: ["INSUFFICIENT_BALANCE"],
    });
    expect(validateTransfer({ ...draft(), recipient: null })).toEqual({
      ok: false,
      error: ["RECIPIENT_REQUIRED"],
    });
  });

  it("leaves the self-transfer check to the server, which knows the account", () => {
    const self = { id: luis.id };
    expect(
      validateTransfer({ ...draft(), sender: { ...sender, id: luis.userId }, recipient: self }).ok,
    ).toBe(true);
  });
});

describe("validateTransfer — reporting", () => {
  it("reports every violation at once, in a stable order, so a form can show them all", () => {
    expect(
      validateTransfer(draft({ recipient: null, balance: cents(0), amount: cents(0) })),
    ).toEqual({ ok: false, error: ["RECIPIENT_REQUIRED", "AMOUNT_NOT_POSITIVE"] });

    expect(
      validateTransfer(draft({ balance: cents(10), amount: cents(TRANSFER_LIMIT + 1) })),
    ).toEqual({ ok: false, error: ["AMOUNT_ABOVE_LIMIT", "INSUFFICIENT_BALANCE"] });
  });

  it("is extensible: a new rule is one more function in the list", () => {
    const noTransfersToLuis: TransferRule = (d) =>
      d.recipient?.id === luis.id ? "SELF_TRANSFER" : null;

    expect(validateTransfer(draft(), [...transferRules, noTransfersToLuis])).toEqual({
      ok: false,
      error: ["SELF_TRANSFER"],
    });
    expect(validateTransfer(draft(), [])).toEqual(validateTransfer(draft()));
  });

  it("never accepts a transfer without a recipient, even with a custom rule list", () => {
    expect(validateTransfer(draft({ recipient: null }), [])).toEqual({
      ok: false,
      error: ["RECIPIENT_REQUIRED"],
    });
  });

  it("a ValidTransfer can only come from validateTransfer (compile-time check)", () => {
    const forged = { senderId: sender.id, recipient: luis, amount: cents(1) };
    // @ts-expect-error: the brand proves the rules ran; a plain object is not enough.
    const _valid: ValidTransfer = forged;
    expect(forged.amount).toBe(1);
  });
});
