/**
 * When this browser last reached the server with the session. Every page request
 * (the proxy) and every authorized API call (`withSession`) moves the idle expiry
 * forward (ADR-022, G4), so this is the browser's best estimate of when the session
 * will end. It only drives a warning: the server always decides.
 */
let last = Date.now();
const listeners = new Set<() => void>();

export function touchSession(at: number = Date.now()): void {
  last = at;
  for (const listener of listeners) listener();
}

export function lastSessionActivity(): number {
  return last;
}

export function subscribeSessionActivity(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
