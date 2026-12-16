import { z } from "zod";
import { identifierErrorMessages } from "../messages";
import type { Brand } from "../shared/brand.types";
import { err, ok, type Result } from "../shared/result";

export type Email = Brand<string, "Email">;
/** 10-digit Mexican national number, without country code: "5512345678". */
export type MxPhone = Brand<string, "MxPhone">;

export type Identifier =
  | { readonly kind: "email"; readonly value: Email }
  | { readonly kind: "phone"; readonly value: MxPhone };

export type IdentifierError = "IDENTIFIER_REQUIRED" | "INVALID_EMAIL" | "INVALID_PHONE";

const MAX_EMAIL_LENGTH = 254; // RFC 5321
const PHONE_CHARACTERS = /^[\d\s().+-]+$/;
const PHONE_SEPARATORS = /[\s().-]/g;
const MX_COUNTRY_CODE = "+52";
// Mexican numbers have 10 digits and never start with 0 or 1.
const MX_NATIONAL_NUMBER = /^[2-9]\d{9}$/;
const emailFormat = z.email();

/**
 * Login identifier: an email or a Mexican mobile number (ADR-020, S4–S7), the two ways people sign in
 * to Mexican wallets. Input made only of digits and phone separators is a phone;
 * anything else is treated as an email, which is what the person most likely meant.
 */
export function parseIdentifier(raw: string): Result<Identifier, IdentifierError> {
  const input = raw.trim();
  if (input === "") return err("IDENTIFIER_REQUIRED");

  return PHONE_CHARACTERS.test(input) ? parsePhone(input) : parseEmail(input);
}

function parseEmail(input: string): Result<Identifier, IdentifierError> {
  const value = input.toLowerCase();
  if (value.length > MAX_EMAIL_LENGTH || !emailFormat.safeParse(value).success) {
    return err("INVALID_EMAIL");
  }
  return ok({ kind: "email", value: value as Email });
}

function parsePhone(input: string): Result<Identifier, IdentifierError> {
  const compact = input.replace(PHONE_SEPARATORS, "");
  const national = compact.startsWith(MX_COUNTRY_CODE)
    ? compact.slice(MX_COUNTRY_CODE.length)
    : compact;
  if (!MX_NATIONAL_NUMBER.test(national)) return err("INVALID_PHONE");
  return ok({ kind: "phone", value: national as MxPhone });
}

/** Same rules as a Zod schema, with Spanish messages, for forms and API boundaries. */
export const identifierSchema = z.string().transform((raw, ctx) => {
  const result = parseIdentifier(raw);
  if (result.ok) return result.value;

  ctx.addIssue({
    code: "custom",
    message: identifierErrorMessages[result.error],
    params: { code: result.error },
  });
  return z.NEVER;
});
