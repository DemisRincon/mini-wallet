import { describe, expect, it } from "@jest/globals";
import { identifierSchema, parseIdentifier } from "./identifier";

describe("parseIdentifier — email", () => {
  it.each([
    ["ana@example.com", "ana@example.com"],
    ["  Ana.Lopez@Example.COM ", "ana.lopez@example.com"],
    ["ana+wallet@sub.example.mx", "ana+wallet@sub.example.mx"],
  ])("accepts %j and normalizes it to %j", (raw, value) => {
    expect(parseIdentifier(raw)).toEqual({ ok: true, value: { kind: "email", value } });
  });

  it.each([
    ["ana@"],
    ["@example.com"],
    ["ana@example"],
    ["ana @example.com"],
    ["ana@@example.com"],
    ["ana"], // anything that is not only digits and separators is treated as an email
    ["55 1234 567a"],
  ])("rejects the malformed email %j", (raw) => {
    expect(parseIdentifier(raw)).toEqual({ ok: false, error: "INVALID_EMAIL" });
  });

  it("rejects an email longer than 254 characters", () => {
    const raw = `${"a".repeat(64)}@${"b".repeat(186)}.com`;
    expect(raw.length).toBe(255);
    expect(parseIdentifier(raw)).toEqual({ ok: false, error: "INVALID_EMAIL" });
  });
});

describe("parseIdentifier — Mexican phone", () => {
  it.each([
    ["5512345678"],
    ["55 1234 5678"],
    ["55-1234-5678"],
    ["(55) 1234-5678"],
    ["+52 55 1234 5678"],
    ["+525512345678"],
    ["  55.1234.5678  "],
  ])("accepts %j as 5512345678", (raw) => {
    expect(parseIdentifier(raw)).toEqual({
      ok: true,
      value: { kind: "phone", value: "5512345678" },
    });
  });

  it.each([
    ["551234567"], // 9 digits
    ["55123456789"], // 11 digits
    ["0512345678"], // Mexican numbers never start with 0 or 1
    ["1512345678"],
    ["+1 555 123 4567"], // another country
    ["52 55 1234 5678"], // country code without "+" is ambiguous
    ["+52"],
  ])("rejects %j", (raw) => {
    expect(parseIdentifier(raw)).toEqual({ ok: false, error: "INVALID_PHONE" });
  });
});

describe("parseIdentifier — empty", () => {
  it.each([[""], ["   "]])("requires a value (%j)", (raw) => {
    expect(parseIdentifier(raw)).toEqual({ ok: false, error: "IDENTIFIER_REQUIRED" });
  });
});

describe("identifierSchema (Zod, for forms and API boundaries)", () => {
  it("outputs the normalized identifier", () => {
    expect(identifierSchema.parse(" +52 (55) 1234-5678 ")).toEqual({
      kind: "phone",
      value: "5512345678",
    });
  });

  it.each([
    ["", "Ingresa tu correo o tu número de celular."],
    ["ana@", "Escribe un correo válido, por ejemplo nombre@correo.com."],
    ["55 1234", "Escribe un celular de 10 dígitos, por ejemplo 55 1234 5678."],
  ])("explains in Spanish why %j is invalid", (raw, message) => {
    const result = identifierSchema.safeParse(raw);

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([
      expect.objectContaining({ message, params: { code: expect.any(String) } }),
    ]);
  });

  it("rejects values that are not strings", () => {
    expect(identifierSchema.safeParse(5512345678).success).toBe(false);
  });
});
