import {
  createContactBodySchema,
  type ContactDto,
  type ContactsResponse,
} from "@/features/contacts/contracts";
import { audit } from "@/server/audit/audit";
import { getServices } from "@/server/container";
import {
  handle,
  readJson,
  sameOrigin,
  validationProblem,
  withSession,
  withUserRateLimit,
} from "@/server/http/handler";
import { problem } from "@/server/http/problem";
import { toContactDto } from "@/server/http/serialize";

/** Saved recipients of the signed-in user. */
export const GET = handle(
  withSession(async ({ userId }) => {
    const contacts = await getServices().contacts.list(userId);
    return Response.json({ items: contacts.map(toContactDto) } satisfies ContactsResponse);
  }),
);

/** Saves another wallet account as a contact: `{ identifier, name? }`. */
export const POST = handle(
  sameOrigin(
    withSession(
      withUserRateLimit("contactsPerUser", async ({ request, userId, requestId }) => {
        const body = createContactBodySchema.safeParse(await readJson(request));
        if (!body.success) return validationProblem(body.error, requestId);

        const added = await getServices().contacts.add(userId, body.data);
        if (!added.ok) {
          audit({ type: "contact.rejected", userId, code: added.error }, requestId);
          return problem(added.error, { requestId });
        }
        audit({ type: "contact.added", userId, contactId: added.value.id }, requestId);
        return Response.json(toContactDto(added.value) satisfies ContactDto, { status: 201 });
      }),
    ),
  ),
);
