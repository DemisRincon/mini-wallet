declare const brand: unique symbol;

/**
 * Nominal type on top of a structural one (ADR-009). `Brand<string, "UserId">` is a
 * string at runtime, but the compiler refuses to mix it with a plain string or with
 * another brand. Values only get a brand through a parsing function that validates
 * them, so holding a branded value means it has already been checked.
 */
export type Brand<T, Name extends string> = T & { readonly [brand]: Name };
