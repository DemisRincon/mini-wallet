import { describe, expect, it } from "@jest/globals";
import { safeReturnTo } from "./return-to";

describe("safeReturnTo", () => {
  it.each([
    ["/home", "/home"],
    ["/transfer?contact=ct_demo_1", "/transfer?contact=ct_demo_1"],
    ["/transfer/../home", "/home"],
    ["/home#movimientos", "/home#movimientos"],
  ])("keeps the same-site path %s", (raw, expected) => {
    expect(safeReturnTo(raw)).toBe(expected);
  });

  it.each([
    ["an absolute URL", "https://evil.example/home"],
    ["a protocol-relative URL", "//evil.example"],
    ["a dot segment that normalizes to //host", "/.//evil.example"],
    ["a parent segment that normalizes to //host", "/a/..//evil.example"],
    ["a backslash trick", "/\\evil.example"],
    ["a javascript: URL", "javascript:alert(1)"],
    ["a tab inside the host", "/\t/evil.example"],
    ["a newline", "/home\n"],
    ["a relative path", "home"],
    ["the login page itself", "/login?returnTo=/home"],
    ["an API route", "/api/me"],
    ["an empty value", ""],
    ["something that is not text", 42],
    ["null", null],
    ["a very long value", `/${"a".repeat(600)}`],
  ])("rejects %s", (_, raw) => {
    expect(safeReturnTo(raw)).toBeNull();
  });
});
