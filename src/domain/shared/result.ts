/**
 * Expected failures are values, not exceptions (ADR-010). A function that can fail
 * in a known way returns `Result<T, E>`, where `E` is a closed union of error codes,
 * so TypeScript forces every caller to handle each case. Exceptions are reserved for
 * bugs and broken invariants.
 */
export type Ok<T> = { readonly ok: true; readonly value: T };
export type Err<E> = { readonly ok: false; readonly error: E };
export type Result<T, E> = Ok<T> | Err<E>;

export const ok = <T>(value: T): Ok<T> => ({ ok: true, value });

export const err = <E>(error: E): Err<E> => ({ ok: false, error });
