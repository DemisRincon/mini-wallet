import type { Identifier } from "./identity/identifier";
import type { UserId } from "./shared/ids";

export type User = {
  readonly id: UserId;
  readonly name: string;
  readonly identifier: Identifier;
};
