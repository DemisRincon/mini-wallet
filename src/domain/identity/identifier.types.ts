import type { Brand } from "../shared/brand.types";

export type Email = Brand<string, "Email">;

/** 10-digit Mexican national number, without country code: "5512345678". */
export type MxPhone = Brand<string, "MxPhone">;

export type Identifier =
  | { readonly kind: "email"; readonly value: Email }
  | { readonly kind: "phone"; readonly value: MxPhone };

export type IdentifierError = "IDENTIFIER_REQUIRED" | "INVALID_EMAIL" | "INVALID_PHONE";
