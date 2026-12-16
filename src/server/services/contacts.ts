import "server-only";
import type { Contact } from "@/domain/contact.types";
import type { Identifier } from "@/domain/identity/identifier";
import type { UserId } from "@/domain/shared/ids";
import { err, ok, type Result } from "@/domain/shared/result";
import type { Delay } from "@/server/mock/latency";
import type { ContactRepository, UserRepository } from "@/server/repositories/ports";

export type AddContactError = "RECIPIENT_NOT_FOUND" | "SELF_CONTACT" | "CONTACT_EXISTS";

export function createContactsService(deps: {
  users: UserRepository;
  contacts: ContactRepository;
  delay: Delay;
}) {
  return {
    async list(ownerId: UserId): Promise<Result<Contact[], never>> {
      await deps.delay();
      return ok(await deps.contacts.list(ownerId));
    },

    /** Saves another wallet account as a contact. The name defaults to the account's name. */
    async add(
      ownerId: UserId,
      input: { identifier: Identifier; name?: string },
    ): Promise<Result<Contact, AddContactError>> {
      await deps.delay();
      const target = await deps.users.findByIdentifier(input.identifier);
      if (!target) return err("RECIPIENT_NOT_FOUND");
      if (target.user.id === ownerId) return err("SELF_CONTACT");

      const existing = await deps.contacts.list(ownerId);
      // Same account, even if saved with another identifier (email vs phone).
      if (existing.some((c) => c.userId === target.user.id)) return err("CONTACT_EXISTS");

      return ok(
        await deps.contacts.add(ownerId, {
          userId: target.user.id,
          name: input.name?.trim() || target.user.name,
          identifier: input.identifier,
        }),
      );
    },
  };
}
