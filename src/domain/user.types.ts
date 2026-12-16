import type { Identifier } from "./identity/identifier.types";
import type { UserId } from "./shared/ids.types";

export type User = {
  readonly id: UserId;
  readonly name: string;
  readonly identifier: Identifier;
};
