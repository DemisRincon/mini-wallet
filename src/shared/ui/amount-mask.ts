/**
 * Input mask for amounts in pesos (es-MX, ADR-020 S3). The raw value is what the
 * field reports ("1234.5"); the formatted value is what it shows ("1,234.5").
 * Turning the raw value into cents is the domain's job (`parseAmount`).
 */

const ALLOWED = /^[\d.,$\s]*$/;
const NOISE = /[$,\s]/g;

/**
 * The raw value after an edit, or `previous` when the edit is rejected. An edit is
 * rejected, not corrected, whenever correcting it could change the amount: pasting
 * "1.234,56" must not become $1.23.
 */
export function nextAmountInput(previous: string, typed: string): string {
  if (!ALLOWED.test(typed)) return previous;

  const compact = typed.replace(NOISE, "");
  if (compact === "") return "";

  const [integer = "", fraction, ...rest] = compact.split(".");
  if (rest.length > 0) return previous;
  if (fraction !== undefined && fraction.length > 2) return previous;

  const pesos = integer.replace(/^0+(?=\d)/, "") || "0";
  return fraction === undefined ? pesos : `${pesos}.${fraction}`;
}

/** Adds thousands separators to a raw value for display. */
export function formatAmountInput(raw: string): string {
  if (raw === "") return "";
  const [integer = "", fraction] = raw.split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

/** Digits and the decimal point carry meaning; commas are only display. */
export function countSignificant(text: string): number {
  return text.replace(/[^\d.]/g, "").length;
}

/** Position right after the `count`-th significant character of `formatted`. */
export function caretAfterSignificant(formatted: string, count: number): number {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/[\d.]/.test(formatted.charAt(i)) && ++seen === count) return i + 1;
  }
  return formatted.length;
}
