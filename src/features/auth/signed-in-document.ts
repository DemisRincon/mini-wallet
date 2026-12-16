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

/** Ends the session in the browser: a new document on the login page, which explains why. */
export function goToSessionEnded(): void {
  // A full load on purpose: a client navigation would keep the private pages in <Activity>.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/login?reason=expired");
}
