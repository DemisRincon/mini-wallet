/**
 * Whether this document has shown the signed-in area. Module state lives as long as
 * the document: client-side navigations keep it, and loading a new document resets it.
 */
let signedIn = false;

export function markSignedIn(): void {
  signedIn = true;
}

export function wasSignedIn(): boolean {
  return signedIn;
}

/** Loads the current URL as a new document, replacing this history entry. */
export function reloadDocument(): void {
  window.location.replace(window.location.href);
}
