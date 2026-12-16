import type { Cents } from "@/domain/money/money.types";
import type { UserId } from "@/domain/shared/ids.types";
import type { ContactDto } from "@/features/contacts/contracts";

export type TransferFormData = {
  /** The signed-in person's own account id: owner of the draft and sender in the rules. */
  senderId: UserId;
  balance: Cents;
  /** Saved recipients, as the API shows them: the account behind each stays here (ADR-007). */
  contacts: ContactDto[];
};
