import { describe, expect, it } from "@jest/globals";
import {
  caretAfterSignificant,
  countSignificant,
  formatAmountInput,
  nextAmountInput,
} from "./amount-mask";

describe("nextAmountInput (what the field accepts while typing or pasting)", () => {
  it.each([
    ["", "1", "1"],
    ["1", "12", "12"],
    ["1,234", "1,2345", "12345"], // grouping commas are ignored, they are recomputed
    ["12", "12.", "12."],
    ["12.", "12.5", "12.5"],
    ["12.5", "12.50", "12.50"],
    ["", ".", "0."],
    ["", "0", "0"],
    ["0", "05", "5"],
    ["0", "0.", "0."],
    ["", "$1,500.75", "1500.75"], // pasted with currency symbol and grouping
    ["", " 250 ", "250"],
    ["12", "", ""],
  ])("from %j, typing %j gives %j", (previous, typed, expected) => {
    expect(nextAmountInput(previous, typed)).toBe(expected);
  });

  it.each([
    ["12.50", "12.505"], // a third decimal is ignored
    ["", "1.234,56"], // European format: truncating would silently change the amount
    ["12.5", "12.5."],
    ["12", "12a"],
    ["", "abc"],
    ["", "-5"],
    ["", "1e5"],
  ])("from %j, rejects %j and keeps the previous value", (previous, typed) => {
    expect(nextAmountInput(previous, typed)).toBe(previous);
  });
});

describe("formatAmountInput (what the field shows)", () => {
  it.each([
    ["", ""],
    ["0", "0"],
    ["1234", "1,234"],
    ["1234567.5", "1,234,567.5"],
    ["1234.", "1,234."],
    ["0.05", "0.05"],
  ])("shows %j as %j", (raw, shown) => {
    expect(formatAmountInput(raw)).toBe(shown);
  });
});

describe("caret helpers", () => {
  it("counts only digits and the decimal point", () => {
    expect(countSignificant("$1,234.5")).toBe(6);
  });

  it.each([
    ["1,234", 0, 0],
    ["1,234", 1, 1],
    ["1,234", 2, 3], // skips the comma
    ["1,234", 9, 5], // more than available: end of the text
  ])("in %j, after %d significant characters the caret goes to %d", (text, count, caret) => {
    expect(caretAfterSignificant(text, count)).toBe(caret);
  });
});
