import type { Identifier } from "./identity/identifier";
import type { ContactId, UserId } from "./shared/ids";

/** A saved recipient. `userId` is the wallet account the money goes to. */
export type Contact = {
  readonly id: ContactId;
  readonly userId: UserId;
  readonly name: string;
  readonly identifier: Identifier;
};
