import type { Identifier } from "./identity/identifier.types";
import type { ContactId, UserId } from "./shared/ids.types";

/** A saved recipient. `userId` is the wallet account the money goes to. */
export type Contact = {
  readonly id: ContactId;
  readonly userId: UserId;
  readonly name: string;
  readonly identifier: Identifier;
};
