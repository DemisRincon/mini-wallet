import type { Cents } from "@/domain/money/money.types";
import type { ContactId, IdempotencyKey, UserId } from "@/domain/shared/ids.types";
import type { TransferFailure } from "@/domain/transfer/errors";
import type { TransferRuleViolation } from "@/domain/transfer/transfer.types";
import type { TransferRecord } from "@/server/db/mock-db.types";

export type SendTransferInput = {
  senderId: UserId;
  contactId: ContactId;
  amount: Cents;
  key: IdempotencyKey;
};

export type SendTransferError =
  | { kind: "RECIPIENT_NOT_FOUND" }
  | { kind: "KEY_REUSED" }
  | { kind: "RULES"; violations: TransferRuleViolation[] }
  | { kind: "FAILURE"; failure: TransferFailure };

/** `slow`: the transfer completed but the response must arrive late (timeout scenario). */
export type SendTransferOk = { record: TransferRecord; replayed: boolean; slow: boolean };
