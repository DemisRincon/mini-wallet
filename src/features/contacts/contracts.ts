import { z } from "zod";
import { identifierSchema } from "@/domain/identity/identifier";
import { identifierDto } from "@/features/wallet/contracts";

/** Contracts of the contacts endpoints (ADR-007). The account id behind a contact stays on the server. */
export const contactDto = z.object({ id: z.string(), name: z.string(), identifier: identifierDto });
export type ContactDto = z.infer<typeof contactDto>;

export const contactsResponseSchema = z.object({ items: z.array(contactDto) });
export type ContactsResponse = z.infer<typeof contactsResponseSchema>;

export const CONTACT_NAME_MAX = 60;

/** The same identifier rules as the login form (domain); the name defaults to the account's name. */
export const createContactBodySchema = z.object({
  identifier: identifierSchema,
  name: z.string().trim().max(CONTACT_NAME_MAX, "Usa como máximo 60 caracteres.").optional(),
});
