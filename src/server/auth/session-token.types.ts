import type { UserId } from "@/domain/shared/ids.types";

/** What a valid session token proves. Times are epoch milliseconds. */
export type SessionClaims = {
  userId: UserId;
  /** Random session id: lets the server revoke this session (ADR-022, G5). */
  sid: string;
  /** Sign-in time: the absolute limit counts from here. */
  issuedAt: number;
  /** Idle expiry: renewed on activity, never past `issuedAt + SESSION_MAX_MS`. */
  expiresAt: number;
};
