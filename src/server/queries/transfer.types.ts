import type { Cents } from "@/domain/money/money.types";
import type { UserId } from "@/domain/shared/ids.types";

export type TransferFormData = {
  /** The signed-in person's own account id: owner of the draft and sender in the rules. */
  senderId: UserId;
  balance: Cents;
};
