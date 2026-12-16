import "server-only";
import type { Cents } from "@/domain/money/money";
import type { ContactId, IdempotencyKey, UserId } from "@/domain/shared/ids";
import { err, ok, type Result } from "@/domain/shared/result";
import type { TransferFailure, TransferRuleViolation } from "@/domain/transfer/errors";
import { validateTransfer } from "@/domain/transfer/rules";
import type { TransferRecord } from "@/server/db/types";
import type { Delay } from "@/server/mock/latency";
import type { ScenarioPicker } from "@/server/mock/scenarios";
import type {
  ContactRepository,
  TransferRepository,
  UserRepository,
  WalletRepository,
} from "@/server/repositories/ports";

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

export function createTransfersService(deps: {
  users: UserRepository;
  wallet: WalletRepository;
  contacts: ContactRepository;
  transfers: TransferRepository;
  delay: Delay;
  now: () => Date;
  pickScenario: ScenarioPicker;
}) {
  return {
    async send(input: SendTransferInput): Promise<Result<SendTransferOk, SendTransferError>> {
      // A retry of a finished transfer answers from the stored record (ADR-012).
      const previous = await deps.transfers.findByKey(input.senderId, input.key);
      if (previous) {
        const same = previous.recipient.id === input.contactId && previous.amount === input.amount;
        return same
          ? ok({ record: previous, replayed: true, slow: false })
          : err({ kind: "KEY_REUSED" });
      }

      const sender = await deps.users.findById(input.senderId);
      const recipient = await deps.contacts.findById(input.senderId, input.contactId);
      if (!sender || !recipient) return err({ kind: "RECIPIENT_NOT_FOUND" });

      // The same rules as the form (ADR-003): the client is never trusted with money.
      const balance = await deps.wallet.getBalance(input.senderId);
      const valid = validateTransfer({
        sender: sender.user,
        balance,
        recipient,
        amount: input.amount,
      });
      if (!valid.ok) return err({ kind: "RULES", violations: valid.error });

      await deps.delay();
      const scenario = deps.pickScenario();
      switch (scenario) {
        case "network_error":
          // Nothing happened on the server: the same key can be retried safely.
          return err({ kind: "FAILURE", failure: "NETWORK_ERROR" });
        case "unknown":
          return err({ kind: "FAILURE", failure: "UNKNOWN" });
        case "insufficient_funds":
          return err({ kind: "FAILURE", failure: "INSUFFICIENT_FUNDS" });
        case "success":
        case "timeout": {
          const settled = await deps.transfers.settle({
            senderId: input.senderId,
            recipient,
            amount: valid.value.amount,
            key: input.key,
            now: deps.now(),
          });
          if (!settled.ok) {
            return settled.error === "KEY_REUSED"
              ? err({ kind: "KEY_REUSED" })
              : err({ kind: "FAILURE", failure: "INSUFFICIENT_FUNDS" }); // balance changed meanwhile
          }
          return ok({ ...settled.value, slow: scenario === "timeout" });
        }
      }
    },

    /** Lets the client find out how a timed-out transfer ended before retrying. */
    async status(
      senderId: UserId,
      key: IdempotencyKey,
    ): Promise<Result<TransferRecord | null, never>> {
      await deps.delay();
      return ok(await deps.transfers.findByKey(senderId, key));
    },
  };
}
