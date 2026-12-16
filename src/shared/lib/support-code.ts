/**
 * A short code the person can read to support, from a request id or an error digest:
 * short enough to read over the phone, long enough to find the request in the logs.
 */
export const supportCode = (id: string) => id.replaceAll("-", "").slice(0, 8).toUpperCase();
