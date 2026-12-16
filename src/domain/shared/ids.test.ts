import { describe, expect, it } from "@jest/globals";
import { parseContactId, parseIdempotencyKey, parseTransferId, parseUserId } from "./ids";
import type { ContactId, UserId } from "./ids.types";

describe("entity ids", () => {
  it.each([
    ["usr_1", parseUserId],
    ["ct_ana-01", parseContactId],
    ["tr_2026_0001", parseTransferId],
  ])("accepts a well-formed id (%s)", (raw, parse) => {
    expect(parse(raw)).toEqual({ ok: true, value: raw });
  });

  it("trims surrounding whitespace", () => {
    expect(parseUserId("  usr_1  ")).toEqual({ ok: true, value: "usr_1" });
  });

  it.each([[""], ["   "], ["usr 1"], ["usr/1"], ["a".repeat(65)]])(
    "rejects a malformed id (%j)",
    (raw) => {
      expect(parseUserId(raw)).toEqual({ ok: false, error: "INVALID_ID" });
    },
  );

  it("does not let one kind of id be used as another (compile-time check)", () => {
    const parsedContact = parseContactId("ct_1");
    if (!parsedContact.ok) throw new Error("expected a valid id");
    const contactId: ContactId = parsedContact.value;

    // @ts-expect-error: a ContactId is not a UserId, even though both are strings at runtime.
    const _userId: UserId = contactId;
    // @ts-expect-error: a plain string is not a UserId; it must go through parseUserId.
    const _fromString: UserId = "usr_1";

    expect(contactId).toBe("ct_1");
  });
});

describe("idempotency key", () => {
  it("accepts a UUID v4 (the format produced by crypto.randomUUID)", () => {
    const key = "3f1c2b9e-8a7d-4c6b-9e5f-1a2b3c4d5e6f";
    expect(parseIdempotencyKey(key)).toEqual({ ok: true, value: key });
  });

  it("normalizes uppercase UUIDs to lowercase", () => {
    expect(parseIdempotencyKey("3F1C2B9E-8A7D-4C6B-9E5F-1A2B3C4D5E6F")).toEqual({
      ok: true,
      value: "3f1c2b9e-8a7d-4c6b-9e5f-1a2b3c4d5e6f",
    });
  });

  it.each([[""], ["not-a-uuid"], ["3f1c2b9e-8a7d-1c6b-9e5f-1a2b3c4d5e6f"]])(
    "rejects anything that is not a UUID v4 (%j)",
    (raw) => {
      expect(parseIdempotencyKey(raw)).toEqual({ ok: false, error: "INVALID_IDEMPOTENCY_KEY" });
    },
  );
});
